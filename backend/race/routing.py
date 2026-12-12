from django.urls import re_path

from .consumers import EchoConsumer, RaceConsumer

websocket_urlpatterns = [
    re_path(r"^ws/echo/$", EchoConsumer.as_asgi()),
    re_path(r"^ws/race/(?P<race_id>\d+)/$", RaceConsumer.as_asgi()),
]
