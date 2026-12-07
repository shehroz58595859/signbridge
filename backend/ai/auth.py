from django.contrib.auth.models import User
from rest_framework import status
from rest_framework.decorators import api_view
from rest_framework.response import Response

from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.permissions import IsAuthenticated
from rest_framework.decorators import permission_classes

def get_tokens_for_user(user):
    refresh = RefreshToken.for_user(user)

    return {
        "refresh": str(refresh),
        "access": str(refresh.access_token),
    }


@api_view(["POST"])
def register(request):

    username = request.data.get("username")
    email = request.data.get("email")
    password = request.data.get("password")

    if not username or not email or not password:
        return Response(
            {
                "error": "All fields are required."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(username=username).exists():
        return Response(
            {
                "error": "Username already exists."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    if User.objects.filter(email=email).exists():
        return Response(
            {
                "error": "Email already exists."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    user = User.objects.create_user(
        username=username,
        email=email,
        password=password
    )

    tokens = get_tokens_for_user(user)

    return Response(
        {
            "message": "Registration successful.",
            "user": {
                "id": user.id,
                "username": user.username,
                "email": user.email,
            },
            "access": tokens["access"],
            "refresh": tokens["refresh"],
        },
        status=status.HTTP_201_CREATED
    )


@api_view(["POST"])
def login(request):

    identifier = request.data.get("username")
    password = request.data.get("password")

    if not identifier or not password:
        return Response(
            {
                "error": "Username and password required."
            },
            status=status.HTTP_400_BAD_REQUEST
        )

    from django.contrib.auth import authenticate

    # Accept either a username or an email address in the same field.
    # If what was sent looks like a registered email, resolve it to
    # the matching username before calling authenticate(), since
    # Django's default auth backend checks against username.
    username = identifier

    if User.objects.filter(email__iexact=identifier).exists():
        matched_user = User.objects.get(email__iexact=identifier)
        username = matched_user.username

    user = authenticate(
        username=username,
        password=password
    )

    if user is None:
        return Response(
            {
                "error": "Invalid credentials."
            },
            status=status.HTTP_401_UNAUTHORIZED
        )

    tokens = get_tokens_for_user(user)

    return Response({
        "message": "Login successful.",
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
        },
        "access": tokens["access"],
        "refresh": tokens["refresh"],
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def current_user(request):

    user = request.user

    return Response({

        "id": user.id,

        "username": user.username,

        "email": user.email,

    })