from django.urls import path
from . import views

urlpatterns = [
    path("register/", views.register_user, name="register"),
    path("login/", views.login_user, name="login"),
    path("logout/", views.logout_user, name="logout"),
    path("me/", views.get_current_user, name="me"),
    path("forgot-password/", views.forgot_password, name="forgot_password"),
    path("google/", views.google_auth, name="google_auth"),

    # Email OTP verification
    path("send-otp/", views.send_otp, name="send_otp"),
    path("verify-otp/", views.verify_otp, name="verify_otp"),
]
