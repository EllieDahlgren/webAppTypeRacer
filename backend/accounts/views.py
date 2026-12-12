import secrets

from django.core.cache import cache
from rest_framework import generics
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Profile
from .serializers import MeSerializer, RegisterSerializer


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]


class MeView(APIView):
    def get(self, request):
        Profile.objects.get_or_create(user=request.user)
        return Response(MeSerializer(request.user).data)


class WsTicketView(APIView):
    def post(self, request):
        ticket = secrets.token_urlsafe(32)
        cache.set(f"wsticket:{ticket}", request.user.id, timeout=30)
        return Response({"ticket": ticket})
