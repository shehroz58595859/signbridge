from django.db import models
from django.contrib.auth.models import User


class Profile(models.Model):

    # Connect Profile with Django User
    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="profile"
    )

    # Profile picture
    profile_picture = models.ImageField(
        upload_to="profiles/",
        blank=True,
        null=True
    )

    # Phone number
    phone = models.CharField(
        max_length=20,
        blank=True
    )

    # Address
    address = models.CharField(
        max_length=255,
        blank=True
    )

    # Short biography
    bio = models.TextField(
        blank=True
    )

    # Date of birth
    date_of_birth = models.DateField(
        blank=True,
        null=True
    )

    # Automatically store when profile is created
    created_at = models.DateTimeField(
        auto_now_add=True
    )

    # Automatically update whenever profile changes
    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.user.username


class RecognitionHistory(models.Model):

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="recognition_history"
    )

    recognized_text = models.TextField()

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    def __str__(self):
        return f"{self.user.username} - {self.recognized_text[:50]}"


class UserSettings(models.Model):

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name="settings"
    )

    # Speech settings
    speech_enabled = models.BooleanField(
        default=True
    )

    speech_language = models.CharField(
        max_length=10,
        default="en-US"
    )

    # Recognition settings
    confidence_threshold = models.IntegerField(
        default=70
    )

    recognition_interval = models.IntegerField(
        default=400
    )

    # Appearance
    dark_mode = models.BooleanField(
        default=False
    )

    # Dates
    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return f"{self.user.username} Settings"