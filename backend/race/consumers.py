from datetime import datetime, timedelta

from channels.db import database_sync_to_async
from channels.generic.websocket import AsyncJsonWebsocketConsumer
from django.db import transaction
from django.utils import timezone

from accounts.models import Profile

from .engine import compute_progress
from .models import Race, RaceResult

COUNTDOWN_SECONDS = 3


class EchoConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        await self.accept()

    async def receive_json(self, content, **kwargs):
        await self.send_json({"echo": content})


class RaceConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.user = self.scope["user"]
        self.race_id = int(self.scope["url_route"]["kwargs"]["race_id"])
        self.group = f"race_{self.race_id}"
        self.joined_group = False

        if not self.user.is_authenticated:
            await self.close(code=4401)
            return

        race = await self.load_race()
        if race is None:  # race missing, or this user isn't a player in it
            await self.close(code=4403)
            return

        self.passage = race["passage"]
        self.status = race["status"]
        self.started_at = race["started_at"]
        self.finished = race["finished"]

        await self.channel_layer.group_add(self.group, self.channel_name)
        self.joined_group = True
        await self.accept()

        await self.send_json(
            {
                "type": "welcome",
                "status": self.status,
                "passage_length": len(self.passage),
                "started_at": self.started_at.isoformat() if self.started_at else None,
            }
        )
        await self.broadcast(
            {"type": "joined", "user_id": self.user.id, "username": self.user.username}
        )

    async def disconnect(self, code):
        if self.joined_group:
            await self.channel_layer.group_discard(self.group, self.channel_name)
            await self.broadcast(
                {
                    "type": "left",
                    "user_id": self.user.id,
                    "username": self.user.username,
                }
            )

    async def receive_json(self, content, **kwargs):
        try:
            message_type = content.get("type") if isinstance(content, dict) else None
            if message_type == "start":
                await self.handle_start()
            elif message_type == "progress":
                await self.handle_progress(content)
            else:
                await self.send_error("bad_message", "Unknown message type.")
        except Exception:
            await self.send_error("server_error", "Something went wrong on the server.")

    async def handle_start(self):
        code, started_at = await self.mark_running()
        if code == "forbidden":
            await self.send_error(
                "forbidden", "Only the player who created the race can start it."
            )
        elif code == "already_started":
            await self.send_error("already_started", "This race has already started.")
        else:
            await self.channel_layer.group_send(
                self.group,
                {
                    "type": "race.start",
                    "started_at": started_at.isoformat(),
                    "countdown": COUNTDOWN_SECONDS,
                },
            )

    async def handle_progress(self, content):
        if self.status != Race.Status.RUNNING or self.started_at is None:
            await self.send_error("not_running", "The race is not running.")
            return
        if self.finished:
            return  # already crossed the line; ignore stragglers
        if timezone.now() < self.started_at:
            await self.send_error("too_early", "The countdown is not over yet.")
            return
        typed = content.get("typed")
        if not isinstance(typed, str):
            await self.send_error("bad_message", "'typed' must be a string.")
            return

        elapsed = (timezone.now() - self.started_at).total_seconds()
        stats = compute_progress(self.passage, typed, elapsed)
        await self.broadcast(
            {
                "type": "progress",
                "user_id": self.user.id,
                "username": self.user.username,
                **stats,
            }
        )

        if stats["finished"]:
            outcome = await self.save_result(stats["wpm"], stats["accuracy"])
            if outcome is None:
                return
            self.finished = True
            await self.broadcast(
                {
                    "type": "finish",
                    "user_id": self.user.id,
                    "username": self.user.username,
                    "wpm": stats["wpm"],
                    "accuracy": stats["accuracy"],
                    "place": outcome["place"],
                }
            )
            if outcome["all_done"]:
                await self.channel_layer.group_send(self.group, {"type": "race.over"})

    # ---- helpers ----
    async def broadcast(self, payload):
        await self.channel_layer.group_send(
            self.group, {"type": "race.message", "payload": payload}
        )

    async def send_error(self, code, message):
        await self.send_json({"type": "error", "code": code, "message": message})

    # ---- handlers for group messages (name = event type with "." -> "_") ----
    async def race_message(self, event):
        await self.send_json(event["payload"])

    async def race_start(self, event):
        self.status = Race.Status.RUNNING
        self.started_at = datetime.fromisoformat(event["started_at"])
        await self.send_json(
            {
                "type": "start",
                "started_at": event["started_at"],
                "countdown": event["countdown"],
            }
        )

    async def race_over(self, event):
        self.status = Race.Status.FINISHED
        await self.send_json({"type": "race_finished"})

    # ---- database access ----
    @database_sync_to_async
    def load_race(self):
        try:
            race = Race.objects.select_related("passage").get(pk=self.race_id)
        except Race.DoesNotExist:
            return None
        result = RaceResult.objects.filter(race=race, user=self.user).first()
        if result is None:
            return None
        return {
            "passage": race.passage.text,
            "status": race.status,
            "started_at": race.started_at,
            "finished": result.finished_at is not None,
        }

    @database_sync_to_async
    def mark_running(self):
        with transaction.atomic():
            race = Race.objects.select_for_update().get(pk=self.race_id)
            first = race.results.order_by("id").first()  # the creator joined first
            if first is None or first.user_id != self.user.id:
                return "forbidden", None
            if race.status != Race.Status.WAITING:
                return "already_started", None
            race.status = Race.Status.RUNNING
            race.started_at = timezone.now() + timedelta(seconds=COUNTDOWN_SECONDS)
            race.save(update_fields=["status", "started_at"])
            return "ok", race.started_at

    @database_sync_to_async
    def save_result(self, wpm, accuracy):
        with transaction.atomic():
            race = Race.objects.select_for_update().get(pk=self.race_id)
            result = RaceResult.objects.select_for_update().get(
                race=race, user=self.user
            )
            if result.finished_at is not None:
                return None  # already saved
            place = (
                RaceResult.objects.filter(race=race, finished_at__isnull=False).count()
                + 1
            )

            result.wpm = wpm
            result.accuracy = accuracy
            result.finished_at = timezone.now()
            result.save(update_fields=["wpm", "accuracy", "finished_at"])

            profile, _ = Profile.objects.get_or_create(user=self.user)
            if wpm > profile.best_wpm:
                profile.best_wpm = wpm
                profile.save(update_fields=["best_wpm"])

            all_done = not RaceResult.objects.filter(
                race=race, finished_at__isnull=True
            ).exists()
            if all_done:
                race.status = Race.Status.FINISHED
                race.save(update_fields=["status"])
            return {"place": place, "all_done": all_done}
