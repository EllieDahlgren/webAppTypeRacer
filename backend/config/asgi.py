import os

from django.core.asgi import get_asgi_application

from accounts.ws_auth import TicketAuthMiddleware

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.settings")
django_asgi_app = get_asgi_application()

from channels.routing import ProtocolTypeRouter, URLRouter

from race.routing import websocket_urlpatterns

application = ProtocolTypeRouter(
    {
        "http": django_asgi_app,
        "websocket": TicketAuthMiddleware(URLRouter(websocket_urlpatterns)),
    }
)
