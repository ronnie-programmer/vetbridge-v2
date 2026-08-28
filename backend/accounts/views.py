from datetime import timedelta

from django.conf import settings
from django.core.mail import send_mail
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken

from .models import EmailConfirmationToken, User
from .serializers import RegisterSerializer

# how long the confirmation link works for
TOKEN_EXPIRES_DAYS = 3


class RegisterView(APIView):
    """POST /api/auth/register/ - make a new account (inactive until confirmed)."""

    permission_classes = [AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # make the token and email the link out
        confirmation = EmailConfirmationToken.objects.create(user=user)
        link = settings.FRONTEND_URL + '/confirm/' + str(confirmation.token)
        print('confirmation link:', link)  # so I can grab it while testing

        send_mail(
            subject='Confirm your VetBridge account',
            message='Click to confirm your account: ' + link,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
        )

        return Response(
            {'message': 'Account created. Check your email to confirm before logging in.'},
            status=status.HTTP_201_CREATED,
        )


class ConfirmEmailView(APIView):
    """POST /api/auth/confirm/ - turn the account on using the emailed token."""

    permission_classes = [AllowAny]

    def post(self, request):
        token = request.data.get('token')
        if not token:
            return Response({'error': 'token is required'}, status=status.HTTP_400_BAD_REQUEST)

        # a bad or mistyped token blows up the UUID lookup, so catch everything
        # here and just say the link is bad instead of returning a 500
        try:
            confirmation = EmailConfirmationToken.objects.get(token=token)
        except Exception:
            return Response(
                {'error': 'invalid or expired confirmation link'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # links stop working after a few days
        expires_at = confirmation.created_at + timedelta(days=TOKEN_EXPIRES_DAYS)
        if timezone.now() > expires_at:
            return Response(
                {'error': 'this confirmation link has expired - register again to get a new one'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = confirmation.user
        user.is_active = True
        user.save()
        return Response({'message': 'account confirmed, you can now log in'})


class LogoutView(APIView):
    """POST /api/auth/logout/ - blacklist the refresh token so it can't be reused."""

    def post(self, request):
        refresh = request.data.get('refresh')
        if not refresh:
            return Response(
                {'error': 'refresh token is required'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            token = RefreshToken(refresh)
            token.blacklist()
        except Exception:
            return Response(
                {'error': 'invalid or already-expired refresh token'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(status=status.HTTP_204_NO_CONTENT)
