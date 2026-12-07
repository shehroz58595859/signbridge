from django.urls import path

from . import views
from .auth import (
    register,
    login,
    current_user,
)

from rest_framework_simplejwt.views import (
    TokenRefreshView,
)

urlpatterns = [

    # ---------------------------
    # AI Recognition
    # ---------------------------

    path("recognize/", views.recognize, name="recognize"),

    path(
        "apply-suggestion/",
        views.apply_suggestion,
        name="apply_suggestion"
    ),

    path(
        "clear/",
        views.clear_sentence,
        name="clear_sentence"
    ),

    path(
        "translate/",
        views.translate_text,
        name="translate_text"
    ),

    path(
        "speak/",
        views.speak_text,
        name="speak_text"
    ),

    # ---------------------------
    # Authentication
    # ---------------------------

    path("register/", register, name="register"),

    path("login/", login, name="login"),

    path(
        "token/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh"
    ),

    path(
        "user/",
        current_user,
        name="current_user"
    ),
    path("profile/", views.profile_view, name="profile"),
    path("history/", views.history, name="history"),
    path("settings/", views.settings_view, name="settings"),
]