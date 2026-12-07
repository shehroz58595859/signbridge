import json
import re
import secrets
import string
import threading
import urllib.request

import requests as http_requests

from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password, check_password
from django.core.mail import send_mail
from django.conf import settings
from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken

from .models import EmailOTP


ADMIN_NOTIFY_EMAIL = "shehrozkhan5859@gmail.com"


def _get_tokens(user):
    """Return access + refresh JWT tokens for a user."""
    refresh = RefreshToken.for_user(user)
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
    }


def _user_data(user):
    full_name = f"{user.first_name} {user.last_name}".strip() or user.username
    return {
        "id": user.id,
        "name": full_name,
        "email": user.email,
        "is_staff": user.is_staff,
        "is_superuser": user.is_superuser,
    }


def _is_valid_gmail(email):
    """Check if the email is a valid @gmail.com address."""
    pattern = r'^[a-zA-Z0-9._%+-]+@gmail\.com$'
    return bool(re.match(pattern, email.lower()))


def send_admin_registration_email(user_name, user_email):
    """
    Sends an email notification to shehrozkhan5859@gmail.com
    when a new user signs up. Runs in a background thread so it
    never blocks the HTTP response.
    """
    def _send():
        subject = f"New SignBridge Registration: {user_name}"
        message = (
            f"Hello Admin Shehroz,\n\n"
            f"A new user has created an account on SignBridge!\n\n"
            f"Full Name : {user_name}\n"
            f"Email     : {user_email}\n\n"
            f"Manage users in your Admin Dashboard:\n"
            f"http://127.0.0.1:8000/admin/auth/user/\n\n"
            f"Best regards,\n"
            f"SignBridge AI System"
        )
        try:
            send_mail(
                subject=subject,
                message=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[ADMIN_NOTIFY_EMAIL],
                fail_silently=False,
            )
            print(f"[Email] Sent new-user alert for {user_email}")
        except Exception as e:
            print(f"[Email Error] {e}")

    threading.Thread(target=_send, daemon=True).start()


def send_password_reset_email(user_name, user_email, new_password):
    """Sends the new temporary password to the user."""
    def _send():
        subject = "SignBridge — Password Reset"
        message = (
            f"Hello {user_name},\n\n"
            f"Your password has been reset.\n\n"
            f"New temporary password: {new_password}\n\n"
            f"Please log in and change it immediately.\n\n"
            f"SignBridge AI System"
        )
        try:
            send_mail(
                subject=subject,
                message=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user_email],
                fail_silently=False,
            )
            print(f"[Email] Sent password-reset email to {user_email}")
        except Exception as e:
            print(f"[Email Error] {e}")

    threading.Thread(target=_send, daemon=True).start()


def send_otp_email(user_name, user_email, otp_code):
    """Sends the 6-digit OTP verification code to the user's Gmail."""
    def _send():
        subject = "SignBridge — Verify Your Email"
        message = (
            f"Hello {user_name},\n\n"
            f"Your verification code for SignBridge is:\n\n"
            f"    {otp_code}\n\n"
            f"This code will expire in 10 minutes.\n\n"
            f"If you did not request this code, please ignore this email.\n\n"
            f"Best regards,\n"
            f"SignBridge AI System"
        )
        try:
            send_mail(
                subject=subject,
                message=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user_email],
                fail_silently=False,
            )
            print(f"[Email] Sent OTP {otp_code} to {user_email}")
        except Exception as e:
            print(f"[Email Error] {e}")

    threading.Thread(target=_send, daemon=True).start()


# ------------------------------------------------------------------
# SEND OTP — Step 1 of registration
# ------------------------------------------------------------------

@api_view(["POST"])
def send_otp(request):
    """
    POST /api/auth/send-otp/
    Body: { "name": "...", "email": "...", "password": "...", "confirm_password": "..." }

    Validates the registration data, generates a 6-digit OTP,
    stores it temporarily, and sends it to the user's Gmail.
    The actual user account is NOT created yet.
    """
    data = request.data

    name = (data.get("name") or data.get("username") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password", "")
    confirm_password = data.get("confirm_password") or data.get("password2") or ""

    # Validation
    if not name:
        return Response({"error": "Full Name is required."}, status=400)
    if not email:
        return Response({"error": "Email address is required."}, status=400)
    if not _is_valid_gmail(email):
        return Response(
            {"error": "Only Gmail addresses (@gmail.com) are allowed. Please use your real Gmail email."},
            status=400,
        )
    if not password:
        return Response({"error": "Password is required."}, status=400)
    if len(password) < 8:
        return Response({"error": "Password must be at least 8 characters."}, status=400)
    if confirm_password and password != confirm_password:
        return Response({"error": "Passwords do not match."}, status=400)

    # Check if email is already registered
    if User.objects.filter(email=email).exists():
        return Response({"error": "An account with this email already exists."}, status=400)

    try:
        # Clean up expired OTPs
        EmailOTP.cleanup_expired()

        # Hash the password for temporary storage
        password_hash = make_password(password)

        # Create the OTP record
        otp_record = EmailOTP.create_otp(
            email=email,
            name=name,
            password_hash=password_hash,
        )

        # Send OTP email
        send_otp_email(name, email, otp_record.otp_code)

        return Response({
            "success": True,
            "message": f"Verification code sent to {email}. Please check your Gmail inbox.",
        })

    except Exception as e:
        return Response({"error": f"Failed to send verification code: {str(e)}"}, status=500)


# ------------------------------------------------------------------
# VERIFY OTP — Step 2 of registration
# ------------------------------------------------------------------

@api_view(["POST"])
def verify_otp(request):
    """
    POST /api/auth/verify-otp/
    Body: { "email": "...", "otp_code": "..." }

    Verifies the OTP code. If valid, creates the user account
    and returns JWT tokens.
    """
    data = request.data

    email = (data.get("email") or "").strip().lower()
    otp_code = (data.get("otp_code") or "").strip()

    if not email or not otp_code:
        return Response({"error": "Email and verification code are required."}, status=400)

    try:
        otp_record = EmailOTP.objects.filter(
            email=email,
            is_verified=False,
        ).latest("created_at")
    except EmailOTP.DoesNotExist:
        return Response(
            {"error": "No verification code found for this email. Please request a new one."},
            status=400,
        )

    # Check expiry
    if otp_record.is_expired:
        otp_record.delete()
        return Response(
            {"error": "Verification code has expired. Please request a new one."},
            status=400,
        )

    # Check OTP
    if otp_record.otp_code != otp_code:
        return Response({"error": "Invalid verification code. Please try again."}, status=400)

    # Check if account was created in the meantime
    if User.objects.filter(email=email).exists():
        otp_record.delete()
        return Response({"error": "An account with this email already exists."}, status=400)

    try:
        # Create the actual user account
        name = otp_record.name
        parts = name.split()
        first_name = parts[0]
        last_name = " ".join(parts[1:]) if len(parts) > 1 else ""

        user = User(
            username=email,
            email=email,
            first_name=first_name,
            last_name=last_name,
        )
        user.password = otp_record.password_hash  # Already hashed
        user.save()

        # Mark OTP as verified and clean up
        otp_record.is_verified = True
        otp_record.save()

        # Send admin notification
        send_admin_registration_email(name, email)

        # Generate tokens
        tokens = _get_tokens(user)

        return Response({
            "success": True,
            "message": "Email verified! Account created successfully!",
            "user": _user_data(user),
            **tokens,
        }, status=201)

    except Exception as e:
        return Response({"error": f"Account creation failed: {str(e)}"}, status=500)


# ------------------------------------------------------------------
# REGISTER (legacy — now also enforces Gmail)
# ------------------------------------------------------------------

@api_view(["POST"])
def register_user(request):
    """
    POST /api/auth/register/
    Body: { "name": "...", "email": "...", "password": "...", "confirm_password": "..." }
    """
    data = request.data

    name = (data.get("name") or data.get("username") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password", "")
    confirm_password = data.get("confirm_password") or data.get("password2") or ""

    if not name:
        return Response({"error": "Full Name is required."}, status=400)
    if not email:
        return Response({"error": "Email address is required."}, status=400)
    if not _is_valid_gmail(email):
        return Response(
            {"error": "Only Gmail addresses (@gmail.com) are allowed."},
            status=400,
        )
    if not password:
        return Response({"error": "Password is required."}, status=400)
    if len(password) < 8:
        return Response({"error": "Password must be at least 8 characters."}, status=400)
    if confirm_password and password != confirm_password:
        return Response({"error": "Passwords do not match."}, status=400)

    if User.objects.filter(email=email).exists():
        return Response({"error": "An account with this email already exists."}, status=400)

    try:
        parts = name.split()
        first_name = parts[0]
        last_name = " ".join(parts[1:]) if len(parts) > 1 else ""

        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
            first_name=first_name,
            last_name=last_name,
        )

        send_admin_registration_email(name, email)
        tokens = _get_tokens(user)

        return Response({
            "success": True,
            "message": "Account created successfully!",
            "user": _user_data(user),
            **tokens,
        }, status=201)

    except Exception as e:
        return Response({"error": f"Registration failed: {str(e)}"}, status=500)


# ------------------------------------------------------------------
# LOGIN
# ------------------------------------------------------------------

@api_view(["POST"])
def login_user(request):
    """
    POST /api/auth/login/
    Body: { "username": "...", "password": "..." }
    """
    data = request.data
    username_or_email = (data.get("username") or data.get("email") or "").strip().lower()
    password = data.get("password", "")

    if not username_or_email or not password:
        return Response({"error": "Please provide both email and password."}, status=400)

    user = None
    try:
        user_obj = User.objects.get(email=username_or_email)
        if user_obj.check_password(password):
            user = user_obj
    except User.DoesNotExist:
        try:
            user_obj = User.objects.get(username=username_or_email)
            if user_obj.check_password(password):
                user = user_obj
        except User.DoesNotExist:
            pass

    if user is None:
        return Response({"error": "Invalid email or password."}, status=400)

    if not user.is_active:
        return Response({"error": "This account has been deactivated."}, status=403)

    tokens = _get_tokens(user)

    return Response({
        "success": True,
        "message": "Logged in successfully!",
        "user": _user_data(user),
        **tokens,
    })


# ------------------------------------------------------------------
# LOGOUT
# ------------------------------------------------------------------

@api_view(["POST"])
def logout_user(request):
    """
    POST /api/auth/logout/
    Body: { "refresh": "<refresh_token>" }
    """
    refresh_token = request.data.get("refresh")
    if refresh_token:
        try:
            token = RefreshToken(refresh_token)
            token.blacklist()
        except Exception:
            pass
    return Response({"success": True, "message": "Logged out successfully."})


# ------------------------------------------------------------------
# ME (current user)
# ------------------------------------------------------------------

@api_view(["GET"])
def get_current_user(request):
    """
    GET /api/auth/me/
    """
    if request.user and request.user.is_authenticated:
        return Response({
            "authenticated": True,
            "user": _user_data(request.user),
        })
    return Response({"authenticated": False, "user": None})


# ------------------------------------------------------------------
# FORGOT PASSWORD
# ------------------------------------------------------------------

@api_view(["POST"])
def forgot_password(request):
    """
    POST /api/auth/forgot-password/
    Body: { "email": "..." }
    """
    email = (request.data.get("email") or "").strip().lower()
    if not email:
        return Response({"error": "Email address is required."}, status=400)

    try:
        user = User.objects.get(email=email)
    except User.DoesNotExist:
        return Response({
            "success": True,
            "message": "If this email exists in our system, a reset link has been sent."
        })

    alphabet = string.ascii_letters + string.digits
    temp_password = "".join(secrets.choice(alphabet) for _ in range(12))

    user.set_password(temp_password)
    user.save()

    full_name = f"{user.first_name} {user.last_name}".strip() or user.username
    send_password_reset_email(full_name, email, temp_password)

    return Response({
        "success": True,
        "message": "A temporary password has been sent to your email address."
    })


# ------------------------------------------------------------------
# GOOGLE AUTH — Proper OAuth Token Verification
# ------------------------------------------------------------------

@api_view(["POST", "GET"])
def google_auth(request):
    """
    POST /api/auth/google/
    Body: { "access_token": "..." } or { "credential": "..." } or { "id_token": "..." }

    Authenticates or creates a user via verified Google OAuth data.

    Supports two flows:
    1. Implicit flow: Frontend sends access_token → we call Google's userinfo API
    2. ID token flow: Frontend sends credential/id_token → we verify with Google
    """
    access_token = request.data.get("access_token")
    id_token = request.data.get("id_token") or request.data.get("credential")

    email = None
    name = "Google User"

    # ── Flow 1: access_token (from useGoogleLogin implicit flow) ──
    if access_token:
        try:
            # Call Google's userinfo API with the access token
            resp = http_requests.get(
                "https://www.googleapis.com/oauth2/v3/userinfo",
                headers={"Authorization": f"Bearer {access_token}"},
                timeout=10,
            )

            if resp.status_code != 200:
                return Response(
                    {"error": "Invalid Google access token. Please try again."},
                    status=400,
                )

            google_data = resp.json()

            if not google_data.get("email_verified", False):
                return Response(
                    {"error": "Google email is not verified."},
                    status=400,
                )

            email = google_data["email"].lower()
            name = google_data.get("name", email.split("@")[0])

        except http_requests.RequestException as e:
            return Response(
                {"error": f"Failed to verify Google token: {str(e)}"},
                status=400,
            )

    # ── Flow 2: id_token / credential (from GoogleLogin component) ──
    elif id_token:
        try:
            from google.oauth2 import id_token as google_id_token
            from google.auth.transport import requests as google_requests

            # Verify the ID token with Google's servers
            idinfo = google_id_token.verify_oauth2_token(
                id_token,
                google_requests.Request(),
                settings.GOOGLE_CLIENT_ID,
            )

            email = idinfo["email"].lower()
            name = idinfo.get("name", email.split("@")[0])

        except ValueError as e:
            return Response(
                {"error": f"Invalid Google ID token: {str(e)}"},
                status=400,
            )
        except Exception as e:
            return Response(
                {"error": f"Google authentication failed: {str(e)}"},
                status=400,
            )

    else:
        return Response(
            {"error": "Google access_token or id_token is required. Please sign in with Google."},
            status=400,
        )

    # ── Find or create the user ──────────────────────────────
    user = User.objects.filter(email=email).first()
    if not user:
        user = User.objects.filter(username=email).first()

    created = False
    if not user:
        parts = name.split()
        first_name = parts[0] if parts else "Google"
        last_name = " ".join(parts[1:]) if len(parts) > 1 else "User"

        random_pwd = "".join(secrets.choice(string.ascii_letters + string.digits) for _ in range(16))
        user = User.objects.create_user(
            username=email,
            email=email,
            password=random_pwd,
            first_name=first_name,
            last_name=last_name
        )
        created = True
        send_admin_registration_email(name, email)

    tokens = _get_tokens(user)
    return Response({
        "success": True,
        "message": "Google authentication successful!",
        "user": _user_data(user),
        "created": created,
        **tokens
    })

