from unittest import mock

from channels.db import database_sync_to_async
from channels.routing import URLRouter
from channels.testing import WebsocketCommunicator
from django.contrib.auth.models import AnonymousUser, User
from django.test import TransactionTestCase

from .models import Passage, Race, RaceResult
from .routing import websocket_urlpatterns

PASSWORD = "Str0ngPass!234"


class RaceConsumerTests(TransactionTestCase):
    def setUp(self):
        self.passage = Passage.objects.create(text="hi there")
        self.alice = User.objects.create_user("alice", "alice@example.com", PASSWORD)
        self.bob = User.objects.create_user("bob", "bob@example.com", PASSWORD)
        self.race = Race.objects.create(passage=self.passage)
        RaceResult.objects.create(
            race=self.race, user=self.alice
        )  # creator joins first

    async def open_socket(self, user):
        communicator = WebsocketCommunicator(
            URLRouter(websocket_urlpatterns), f"/ws/race/{self.race.id}/"
        )
        communicator.scope["user"] = user
        connected, _ = await communicator.connect()
        return connected, communicator

    async def test_anonymous_user_is_rejected(self):
        connected, _ = await self.open_socket(AnonymousUser())
        self.assertFalse(connected)

    async def test_non_player_is_rejected(self):
        connected, _ = await self.open_socket(self.bob)
        self.assertFalse(connected)

    async def test_full_race_saves_result(self):
        with mock.patch("race.consumers.COUNTDOWN_SECONDS", 0):
            connected, ws = await self.open_socket(self.alice)
            self.assertTrue(connected)
            self.assertEqual((await ws.receive_json_from())["type"], "welcome")
            self.assertEqual((await ws.receive_json_from())["type"], "joined")

            await ws.send_json_to({"type": "start"})
            self.assertEqual((await ws.receive_json_from())["type"], "start")

            await ws.send_json_to({"type": "progress", "typed": "hi there"})
            self.assertEqual((await ws.receive_json_from())["type"], "progress")
            finish = await ws.receive_json_from()
            self.assertEqual(finish["type"], "finish")
            self.assertEqual(finish["place"], 1)
            self.assertEqual((await ws.receive_json_from())["type"], "race_finished")
            await ws.disconnect()

        result = await database_sync_to_async(RaceResult.objects.get)(
            race=self.race, user=self.alice
        )
        self.assertIsNotNone(result.finished_at)
        race = await database_sync_to_async(Race.objects.get)(pk=self.race.pk)
        self.assertEqual(race.status, Race.Status.FINISHED)
