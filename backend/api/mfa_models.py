
import uuid

from django.conf import settings
from django.db import models


class MFADevice(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="mfa_device",
    )

    secret_encrypted = models.TextField()
    is_confirmed = models.BooleanField(default=False)

    last_used_step = models.BigIntegerField(
        null=True,
        blank=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)
    confirmed_at = models.DateTimeField(null=True, blank=True)

    def __str__(self):
        return f"MFA device for {self.user_id}"


class MFARecoveryCode(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="mfa_recovery_codes",
    )

    code_hash = models.CharField(max_length=128)
    used_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(
                fields=["user", "used_at"],
                name="mfa_recovery_user_used_idx",
            ),
        ]

    def __str__(self):
        return f"MFA recovery code for user {self.user_id}"


class MFAChallenge(models.Model):
    id = models.UUIDField(
        primary_key=True,
        default=uuid.uuid4,
        editable=False,
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="mfa_challenges",
    )

    expires_at = models.DateTimeField()
    consumed_at = models.DateTimeField(
        null=True,
        blank=True,
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(
                fields=["user", "expires_at"],
                name="mfa_challenge_user_exp_idx",
            ),
        ]

    def __str__(self):
        return f"MFA challenge for user {self.user_id}"
