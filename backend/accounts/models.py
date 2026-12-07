import random
from django.db import models
from django.utils import timezone
from datetime import timedelta


class EmailOTP(models.Model):
    """
    Temporary storage for email verification OTP codes.
    Stores the registration data until the user verifies their email.
    Automatically expires after 10 minutes.
    """

    email = models.EmailField()
    otp_code = models.CharField(max_length=6)

    # Store registration data temporarily until verified
    name = models.CharField(max_length=255)
    password_hash = models.CharField(max_length=255)

    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    is_verified = models.BooleanField(default=False)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Email OTP"
        verbose_name_plural = "Email OTPs"

    def __str__(self):
        return f"OTP for {self.email} — {'Verified' if self.is_verified else 'Pending'}"

    @property
    def is_expired(self):
        return timezone.now() > self.expires_at

    @classmethod
    def generate_otp(cls):
        """Generate a random 6-digit OTP code."""
        return str(random.randint(100000, 999999))

    @classmethod
    def create_otp(cls, email, name, password_hash):
        """
        Create a new OTP record for the given email.
        Deletes any previous OTP records for this email first.
        """
        # Clean up old records for this email
        cls.objects.filter(email=email).delete()

        otp_code = cls.generate_otp()
        expires_at = timezone.now() + timedelta(minutes=10)

        return cls.objects.create(
            email=email,
            otp_code=otp_code,
            name=name,
            password_hash=password_hash,
            expires_at=expires_at,
        )

    @classmethod
    def cleanup_expired(cls):
        """Delete all expired OTP records."""
        cls.objects.filter(expires_at__lt=timezone.now()).delete()
