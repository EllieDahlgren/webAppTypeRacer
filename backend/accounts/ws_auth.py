from urllib.parse import parse_qs

from channels.db import database_sync_to_async
from channels.middleware import BaseMiddleware
from django.contrib.auth.models import AnonymousUser, User
from django.core.cache import cache


@database_sync_to_async
def get_user(user_id):
    try:
        return User.objects.get(pk=user_id)
    except User.DoesNotExist:
        return AnonymousUser()


class TicketAuthMiddleware(BaseMiddleware):
    async def __call__(self, scope, receive, send):
        scope["user"] = AnonymousUser()
        query = parse_qs(scope.get("query_string", b"").decode())
        ticket = (query.get("ticket") or [None])[0]
        if ticket:
            key = f"wsticket:{ticket}"
            user_id = await cache.aget(key)
            if user_id is not None:
                await cache.adelete(key)  # single use
                scope["user"] = await get_user(user_id)
        return await super().__call__(scope, receive, send)
