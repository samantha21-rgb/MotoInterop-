
import csv
import hashlib
import io

import json
import os
import logging

import secrets
import pyotp

from cryptography.fernet import Fernet, InvalidToken
from django.contrib.auth.hashers import make_password, check_password
from rest_framework_simplejwt.tokens import RefreshToken
from datetime import timedelta

from .mfa_models import MFADevice, MFARecoveryCode, MFAChallenge
from urllib.parse import urlencode
from urllib.request import Request, urlopen


from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.utils.http import urlsafe_base64_encode, urlsafe_base64_decode
from django.utils.encoding import force_bytes, force_str
from django.core.mail import send_mail
from django.core.validators import validate_email
from django.conf import settings
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from django.db.models import Count, Q
from django.utils import timezone
from django.core import signing
from django.contrib.auth import authenticate

from rest_framework import generics, status, viewsets, serializers
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.exceptions import PermissionDenied

from .models import (
    Workspace,
    Membership,
    TechnicalProfile,
    AnalysisRun,
    InterfaceContract,
    InterfaceContractRevision,
    DatasetImport,
    ProtocolSimulation,
    ComplianceEvidence,
    ProfileEvidence,
    UserAccount,
)

from .serializers import (
    UserSerializer,
    WorkspaceSerializer,
    ProfileSerializer,
    ProfileEvidenceSerializer,
    AnalysisSerializer,
    ContractSerializer,
    RevisionSerializer,
    DatasetSerializer,
)

from .compatibility import run_compatibility
from .access_control import has_permission

logger = logging.getLogger(__name__)

User = get_user_model()
def get_mfa_fernet():
    key = os.getenv("MFA_ENCRYPTION_KEY", "").strip()

    if not key:
        raise RuntimeError("MFA_ENCRYPTION_KEY is not configured.")

    return Fernet(key.encode())


def encrypt_mfa_secret(secret):
    return get_mfa_fernet().encrypt(
        secret.encode()
    ).decode()


def decrypt_mfa_secret(encrypted_secret):
    return get_mfa_fernet().decrypt(
        encrypted_secret.encode()
    ).decode()


def generate_mfa_recovery_codes(count=10):
    codes = []

    for _ in range(count):
        code = secrets.token_hex(5).upper()
        codes.append(code)

    return codes


def verify_mfa_totp(secret, code, last_used_step=None):
    from datetime import datetime, timezone as dt_timezone

    totp = pyotp.TOTP(secret)
    now = timezone.now()
    current_step = totp.timecode(now)

    previous_step = (
        last_used_step if last_used_step is not None else -1
    )

    for step in (
        current_step - 1,
        current_step,
        current_step + 1,
    ):
        if step <= previous_step:
            continue

        timestamp = datetime.fromtimestamp(
            step * totp.interval,
            tz=dt_timezone.utc,
        )

        if totp.verify(code, for_time=timestamp, valid_window=0):
            return step

    return None

    totp = pyotp.TOTP(secret)
    now = timezone.now()
    current_step = totp.timecode(now)

    for step in (current_step - 1, current_step, current_step + 1):
        if step <= (last_used_step if last_used_step is not None else -1):
            continue

        timestamp = step * totp.interval

        if totp.verify(code, for_time=timestamp, valid_window=0):
            return step

    return None


def save_mfa_recovery_codes(user, codes):
    MFARecoveryCode.objects.filter(user=user).delete()

    MFARecoveryCode.objects.bulk_create([
        MFARecoveryCode(
            user=user,
            code_hash=make_password(code),
        )
        for code in codes
    ])
from django.contrib.auth.tokens import PasswordResetTokenGenerator


class MFALoginView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"

    def post(self, request):
        identifier = str(
            request.data.get(User.USERNAME_FIELD, "")
        ).strip()
        password = request.data.get("password", "")

        if not identifier or not password:
            return Response(
                {"detail": "Username and password are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        credentials = {
            User.USERNAME_FIELD: identifier,
            "password": password,
        }

        user = authenticate(request, **credentials)

        if user is None:
            return Response(
                {"detail": "Invalid login credentials."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        if MFADevice.objects.filter(
            user=user,
            is_confirmed=True,
        ).exists():

            challenge_record = MFAChallenge.objects.create(
                user=user,
                expires_at=timezone.now() + timedelta(minutes=5),
            )

            challenge = signing.dumps(
                {
                    "user_id": user.pk,
                    "challenge_id": str(challenge_record.pk),
                },
                salt="motointerop.mfa.login",
            )

            return Response({
                "mfa_required": True,
                "challenge": challenge,
                "detail": "Enter your authenticator or recovery code.",
            })

        refresh = RefreshToken.for_user(user)

        return Response({
            "access": str(refresh.access_token),
            "refresh": str(refresh),
        })



class EmailVerificationTokenGenerator(PasswordResetTokenGenerator):
    key_salt = "motointerop.email_verification"


email_verification_token = EmailVerificationTokenGenerator()

def verify_turnstile(token, remote_ip=None):
    """
    Verify a Cloudflare Turnstile token with Cloudflare.
    Fail closed if configuration or verification is unavailable.
    """
    secret = os.getenv("TURNSTILE_SECRET_KEY", "").strip()
    expected_hostname = os.getenv(
        "TURNSTILE_EXPECTED_HOSTNAME", ""
    ).strip()

    if not secret or not expected_hostname or not token:
        return False

    try:
        payload = {
            "secret": secret,
            "response": token,
        }

        if remote_ip:
            payload["remoteip"] = remote_ip

        request = Request(
            "https://challenges.cloudflare.com/turnstile/v0/siteverify",
            data=urlencode(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/x-www-form-urlencoded"
            },
            method="POST",
        )

        with urlopen(request, timeout=10) as response:
            result = json.loads(response.read().decode("utf-8"))

        success = result.get("success") is True
        hostname = result.get("hostname")
        error_codes = result.get("error-codes", [])

        if not success:
            logger.warning(
                "Turnstile verification rejected. Error codes: %s",
                error_codes,
            )
            return False

        if hostname != expected_hostname:
            logger.warning(
                "Turnstile hostname mismatch. Expected: %s, Received: %s",
                expected_hostname,
                hostname,
            )
            return False

        return True

    except Exception as exc:
        logger.error(
            "Turnstile verification request failed. Exception type: %s",
            type(exc).__name__,
        )
        return False

MAX_DATASET_SIZE = 20 * 1024 * 1024
MAX_DATASET_ROWS = 500_000
MAX_DATASET_COLUMNS = 250


# ============================================================
# SHARED ACCESS AND VALIDATION HELPERS
# ============================================================

def accessible(user):
    """Return workspaces the authenticated user may access."""
    return (
        Workspace.objects.filter(owner=user)
        | Workspace.objects.filter(memberships__user=user)
    ).distinct()


def workspace_role(workspace, user):
    if workspace.owner_id == user.id:
        return "OWNER"

    membership = Membership.objects.filter(
        workspace=workspace,
        user=user,
    ).only("role").first()

    return membership.role if membership else None


def can_write_workspace(workspace, user):
    return has_permission(
        user,
        "workspace.write",
        workspace=workspace,
    )


def can_manage_workspace_members(workspace, user):
    return has_permission(
        user,
        "workspace.manage_members",
        workspace=workspace,
    )


def can_review_profile_evidence(workspace, user):
    return has_permission(
        user,
        "profile.review_evidence",
        workspace=workspace,
    )
def parse_positive_id(value, field_name):
    if isinstance(value, bool):
        raise serializers.ValidationError({
            field_name: "A positive integer is required."
        })

    try:
        identifier = int(value)
    except (TypeError, ValueError):
        raise serializers.ValidationError({
            field_name: "A positive integer is required."
        })

    if identifier <= 0:
        raise serializers.ValidationError({
            field_name: "A positive integer is required."
        })

    return identifier


def accessible_workspace_or_404(user, workspace_id):
    try:
        clean_id = parse_positive_id(workspace_id, "workspace")
    except serializers.ValidationError:
        return None

    return accessible(user).filter(pk=clean_id).first()


# ============================================================
# REGISTRATION AND USER PROFILE
# ============================================================

class RegisterView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "register"

    def post(self, request):
        # Cloudflare Turnstile verification
        captcha_token = request.data.get("captcha_token", "")

        if not isinstance(captcha_token, str) or not captcha_token.strip():
            return Response(
                {"detail": "Please complete the security verification."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not verify_turnstile(
            captcha_token,
            request.META.get("REMOTE_ADDR"),
        ):
            return Response(
                {"detail": "Security verification failed. Please try again."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        username = request.data.get("username", "")
        password = request.data.get("password", "")
        email = request.data.get("email", "")

        if not isinstance(email, str) or not email.strip():
            return Response(
                {"email": ["A valid email address is required."]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        email = email.strip().lower()

        try:
            validate_email(email)
        except DjangoValidationError:
            return Response(
                {"email": ["Enter a valid email address."]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if User.objects.filter(email__iexact=email).exists():
            return Response(
                {"email": ["An account with this email address already exists."]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not isinstance(username, str) or not isinstance(password, str):
            return Response(
                {"detail": "Invalid registration details."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        username = username.strip()

        if len(username) < 3:
            return Response(
                {"detail": "Username must contain at least 3 characters."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if len(username) > 150:
            return Response(
                {"detail": "Username is too long."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if len(password) < 8:
            return Response(
                {"detail": "Password must contain at least 8 characters."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if User.objects.filter(username__iexact=username).exists():
            return Response(
                {"detail": "Username already exists."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user_candidate = User(username=username, email=email)

        try:
            validate_password(password, user=user_candidate)
        except DjangoValidationError as exc:
            return Response(
                {"password": list(exc.messages)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            with transaction.atomic():
                user = User.objects.create_user(
                    username=username,
                    password=password,
                    email=email,
                    first_name=str(request.data.get("first_name", ""))[:150],
                    last_name=str(request.data.get("last_name", ""))[:150],
                    is_active=False,
                )

                workspace = Workspace.objects.create(
                    name=f"{username}'s workspace",
                    owner=user,
                )
                requested_role = str(request.data.get("role", "ENGINEER")).upper()
                allowed_roles = {choice[0] for choice in UserAccount.ROLE_CHOICES if choice[0] not in {"PLATFORM_ADMIN"}}
                account_role = requested_role if requested_role in allowed_roles else "ENGINEER"
                UserAccount.objects.create(
                    user=user,
                    role=account_role,
                    account_type="ORGANISATION" if str(request.data.get("account_type","")).upper() in {"ORGANISATION","ORGANIZATION"} else "INDIVIDUAL",
                    phone_number=str(request.data.get("phone_number",""))[:24],
                    organisation_name=str(request.data.get("organisation_name",""))[:180],
                    stakeholder_categories=request.data.get("stakeholder_categories",[]) if isinstance(request.data.get("stakeholder_categories",[]),list) else [],
                    profile_data=request.data.get("profile_data",{}) if isinstance(request.data.get("profile_data",{}),dict) else {},
                    service_preferences=request.data.get("service_preferences",[]) if isinstance(request.data.get("service_preferences",[]),list) else [],
                    sms_opt_in=bool(request.data.get("sms_opt_in",False)),
                    email_opt_in=bool(request.data.get("email_opt_in",False)),
                    whatsapp_opt_in=bool(request.data.get("whatsapp_opt_in",False)),
                )

        except Exception:
            return Response(
                {"detail": "Registration could not be completed."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        uid = urlsafe_base64_encode(force_bytes(user.pk))
        token = email_verification_token.make_token(user)

        verification_url = (
            f"{os.getenv('FRONTEND_URL', 'http://localhost:5173')}"
            f"/verify-email?uid={uid}&token={token}"
        )

        message = (
            f"Hello {user.first_name or user.username},\n\n"
            "Welcome to MotoInterop.\n\n"
            "Please verify your email address by opening this link:\n"
            f"{verification_url}\n\n"
            "This verification link expires after one hour and can only be used once.\n"
            "If you did not create this account, you can ignore this email."
        )

        try:
            send_mail(
                subject="MotoInterop - Verify Your Email",
                message=message,
                from_email=settings.DEFAULT_FROM_EMAIL,
                recipient_list=[user.email],
                fail_silently=False,
            )
        except Exception:
            import logging
            logging.getLogger(__name__).exception(
                "Registration verification email delivery failed."
            )

        return Response(
            {
                "user": UserSerializer(user).data,
                "workspace_id": workspace.id,
            },
            status=status.HTTP_201_CREATED,
        )

class MFAEnrollmentView(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "mfa_enrolment"

    def post(self, request):
        if MFADevice.objects.filter(
            user=request.user,
            is_confirmed=True,
        ).exists():
            return Response(
                {"detail": "MFA is already enabled for this account."},
                status=status.HTTP_409_CONFLICT,
            )

        secret = pyotp.random_base32()

        device, _ = MFADevice.objects.update_or_create(
            user=request.user,
            defaults={
                "secret_encrypted": encrypt_mfa_secret(secret),
                "is_confirmed": False,
                "last_used_step": None,
                "confirmed_at": None,
            },
        )

        totp = pyotp.TOTP(secret)

        provisioning_uri = totp.provisioning_uri(
            name=request.user.email or request.user.username,
            issuer_name="MotoInterop",
        )

        return Response({
            "detail": "Scan the QR code or enter the setup key in your authenticator app.",
            "secret": secret,
            "provisioning_uri": provisioning_uri,
        })


class MFAConfirmEnrollmentView(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "mfa_verify"

    def post(self, request):
        code = str(request.data.get("code", "")).strip()

        if not code.isdigit() or len(code) != 6:
            return Response(
                {"detail": "Enter a valid six-digit authenticator code."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            with transaction.atomic():
                device = MFADevice.objects.select_for_update().get(
                    user=request.user,
                    is_confirmed=False,
                )

                secret = decrypt_mfa_secret(device.secret_encrypted)
                totp = pyotp.TOTP(secret)

                now = timezone.now()
                current_step = totp.timecode(now)

                matching_step = next(
                    (
                        step for step in range(
                            current_step - 1,
                            current_step + 2,
                        )
                        if totp.verify(
                            code,
                            for_time=step * totp.interval,
                        )
                    ),
                    None,
                )

                if matching_step is None:
                    return Response(
                        {"detail": "Invalid or expired authenticator code."},
                        status=status.HTTP_400_BAD_REQUEST,
                    )

                device.is_confirmed = True
                device.last_used_step = matching_step
                device.confirmed_at = now
                device.save(update_fields=[
                    "is_confirmed",
                    "last_used_step",
                    "confirmed_at",
                ])

                recovery_codes = generate_mfa_recovery_codes()
                save_mfa_recovery_codes(request.user, recovery_codes)

        except MFADevice.DoesNotExist:
            return Response(
                {"detail": "Start MFA enrolment before confirming."},
                status=status.HTTP_404_NOT_FOUND,
            )

        return Response({
            "detail": "Multi-factor authentication enabled successfully.",
            "recovery_codes": recovery_codes,
        })



class MFALoginVerifyView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "mfa_verify"

    def post(self, request):
        challenge = str(request.data.get("challenge", "")).strip()
        code = str(request.data.get("code", "")).strip()

        if not challenge or not code:
            return Response(
                {"detail": "Authentication challenge and code are required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            payload = signing.loads(
                challenge,
                salt="motointerop.mfa.login",
                max_age=300,
            )

            user_id = payload["user_id"]
            challenge_id = payload["challenge_id"]

        except (signing.BadSignature, KeyError, TypeError):
            return Response(
                {"detail": "Authentication challenge is invalid or expired."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        try:
            with transaction.atomic():

                challenge_record = MFAChallenge.objects.select_for_update().get(
                    pk=challenge_id,
                    user_id=user_id,
                    consumed_at__isnull=True,
                    expires_at__gt=timezone.now(),
                )

                device = MFADevice.objects.select_for_update().get(
                    user_id=user_id,
                    is_confirmed=True,
                )

                if len(code) == 6 and code.isdigit():
                    secret = decrypt_mfa_secret(
                        device.secret_encrypted
                    )

                    matching_step = verify_mfa_totp(
                        secret,
                        code,
                        device.last_used_step,
                    )

                    if matching_step is None:
                        return Response(
                            {"detail": "Invalid or previously used authenticator code."},
                            status=status.HTTP_401_UNAUTHORIZED,
                        )

                    device.last_used_step = matching_step
                    device.save(update_fields=["last_used_step"])

                else:
                    recovery = None

                    for item in MFARecoveryCode.objects.select_for_update().filter(
                        user_id=user_id,
                        used_at__isnull=True,
                    ):
                        if check_password(code, item.code_hash):
                            recovery = item
                            break

                    if recovery is None:
                        return Response(
                            {"detail": "Invalid or already used recovery code."},
                            status=status.HTTP_401_UNAUTHORIZED,
                        )

                    recovery.used_at = timezone.now()
                    recovery.save(update_fields=["used_at"])

                user = User.objects.get(pk=user_id)

                if not user.is_active:
                    return Response(
                        {"detail": "This account is inactive."},
                        status=status.HTTP_401_UNAUTHORIZED,
                    )

                challenge_record.consumed_at = timezone.now()
                challenge_record.save(update_fields=["consumed_at"])

            refresh = RefreshToken.for_user(user)

            return Response({
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "detail": "Multi-factor authentication successful.",
            })

        except (MFAChallenge.DoesNotExist, MFADevice.DoesNotExist):
            return Response(
                {"detail": "Authentication challenge is invalid, expired, or already used."},
                status=status.HTTP_401_UNAUTHORIZED,
            )


class EmailVerificationRequestView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "email_verification"

    def post(self, request):
        email = request.data.get("email", "")

        if not isinstance(email, str) or not email.strip():
            return Response(
                {"detail": "If an unverified account exists for that address, a verification link will be sent."},
                status=status.HTTP_200_OK,
            )

        email = email.strip()

        users = User.objects.filter(
            email__iexact=email,
            is_active=False,
        )

        for user in users:
            account = getattr(user, "motointerop_account", None)

            if not account or account.email_verified:
                continue

            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = email_verification_token.make_token(user)

            verification_url = (
                f"{os.getenv('FRONTEND_URL', 'http://localhost:5173')}"
                f"/verify-email?uid={uid}&token={token}"
            )

            message = (
                f"Hello {user.first_name or user.username},\n\n"
                "Welcome to MotoInterop.\n\n"
                "Please verify your email address by opening this link:\n"
                f"{verification_url}\n\n"
                "This verification link expires after one hour and can only be used once.\n"
                "If you did not create this account, you can ignore this email."
            )

            try:
                send_mail(
                    subject="MotoInterop - Verify Your Email",
                    message=message,
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[user.email],
                    fail_silently=False,
                )
            except Exception:
                import logging
                logging.getLogger(__name__).exception(
                    "Email verification delivery failed."
                )

        return Response(
            {"detail": "If an unverified account exists for that address, a verification link will be sent."},
            status=status.HTTP_200_OK,
        )


class EmailVerificationConfirmView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "email_verification"

    def post(self, request):
        uid = request.data.get("uid", "")
        token = request.data.get("token", "")

        if not all(
            isinstance(value, str) and value
            for value in (uid, token)
        ):
            return Response(
                {"detail": "Invalid or expired verification link."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user_id = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(
                pk=user_id,
                is_active=False,
            )
        except (ValueError, TypeError, User.DoesNotExist):
            return Response(
                {"detail": "Invalid or expired verification link."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not email_verification_token.check_token(user, token):
            return Response(
                {"detail": "Invalid or expired verification link."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        account = getattr(user, "motointerop_account", None)

        if not account or account.email_verified:
            return Response(
                {"detail": "Invalid or expired verification link."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            account.email_verified = True
            account.save(update_fields=["email_verified"])

            user.is_active = True
            user.save(update_fields=["is_active"])

        return Response(
            {"detail": "Email verified successfully. You can now sign in."},
            status=status.HTTP_200_OK,
        )
class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "password_reset"

    def post(self, request):
        email = request.data.get("email", "")

        if not isinstance(email, str) or not email.strip():
            return Response(
                {"detail": "If an account exists for that address, a reset link will be sent."},
                status=status.HTTP_200_OK,
            )

        email = email.strip()

        users = User.objects.filter(
            email__iexact=email,
            is_active=True,
        )

        for user in users:
            uid = urlsafe_base64_encode(force_bytes(user.pk))
            token = default_token_generator.make_token(user)

            reset_url = (
                f"{os.getenv('FRONTEND_URL', 'http://localhost:5173')}"
                f"/reset-password?uid={uid}&token={token}"
            )

            message = (
                f"Hello {user.first_name or user.username},\n\n"
                "We received a request to reset your MotoInterop password.\n\n"
                f"Use this link to choose a new password:\n{reset_url}\n\n"
                "This link expires after a limited period and can only be used once.\n"
                "If you did not request this reset, you can ignore this email."
            )

            try:
                send_mail(
                    subject="MotoInterop — Password Reset",
                    message=message,
                    from_email=settings.DEFAULT_FROM_EMAIL,
                    recipient_list=[user.email],
                    fail_silently=False,
                )
            except Exception:
                import logging
                logging.getLogger(__name__).exception(
                    "Password reset email delivery failed."
                )

        return Response(
            {"detail": "If an account exists for that address, a reset link will be sent."},
            status=status.HTTP_200_OK,
        )


class PasswordResetConfirmView(APIView):
    permission_classes = [AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "password_reset_confirm"

    def post(self, request):
        uid = request.data.get("uid", "")
        token = request.data.get("token", "")
        password = request.data.get("password", "")

        if not all(isinstance(value, str) and value for value in (uid, token, password)):
            return Response(
                {"detail": "Invalid or expired password reset link."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user_id = force_str(urlsafe_base64_decode(uid))
            user = User.objects.get(pk=user_id, is_active=True)
        except (ValueError, TypeError, User.DoesNotExist):
            return Response(
                {"detail": "Invalid or expired password reset link."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not default_token_generator.check_token(user, token):
            return Response(
                {"detail": "Invalid or expired password reset link."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            validate_password(password, user=user)
        except DjangoValidationError as exc:
            return Response(
                {"password": list(exc.messages)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        from rest_framework_simplejwt.token_blacklist.models import (
            OutstandingToken,
            BlacklistedToken,
        )

        with transaction.atomic():
            user.set_password(password)
            user.save(update_fields=["password"])

            for outstanding in OutstandingToken.objects.filter(user=user):
                BlacklistedToken.objects.get_or_create(token=outstanding)

        return Response(
            {"detail": "Password reset successful. You can now sign in."},
            status=status.HTTP_200_OK,
        )



class MeView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def patch(self, request):
        user = request.user
        account = getattr(user, "motointerop_account", None)

        allowed_user_fields = {"first_name", "last_name", "email"}
        allowed_account_fields = {
            "phone_number",
            "organisation_name",
            "account_type",
            "stakeholder_categories",
            "profile_data",
            "service_preferences",
        }

        user_data = {
            key: value
            for key, value in request.data.items()
            if key in allowed_user_fields
        }

        account_data = {
            key: value
            for key, value in request.data.items()
            if key in allowed_account_fields
        }

        if "email" in user_data:
            email = user_data["email"]
            if not isinstance(email, str) or not email.strip():
                return Response(
                    {"email": ["A valid email address is required."]},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            email = email.strip().lower()
            try:
                validate_email(email)
            except DjangoValidationError:
                return Response(
                    {"email": ["Enter a valid email address."]},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if User.objects.filter(email__iexact=email).exclude(pk=user.pk).exists():
                return Response(
                    {"email": ["This email address is already in use."]},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            user_data["email"] = email

        if "phone_number" in account_data:
            value = account_data["phone_number"]
            if not isinstance(value, str) or len(value) > 24:
                return Response(
                    {"phone_number": ["Invalid phone number."]},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        if "account_type" in account_data:
            if account_data["account_type"] not in dict(UserAccount.ACCOUNT_TYPES):
                return Response(
                    {"account_type": ["Invalid account type."]},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        for field in ("stakeholder_categories", "service_preferences"):
            if field in account_data and not isinstance(account_data[field], list):
                return Response(
                    {field: ["Expected a list."]},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        if "profile_data" in account_data and not isinstance(
            account_data["profile_data"], dict
        ):
            return Response(
                {"profile_data": ["Expected an object."]},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            for field, value in user_data.items():
                setattr(user, field, value)
            if user_data:
                user.save(update_fields=list(user_data.keys()))

            if account_data:
                if account is None:
                    account = UserAccount.objects.create(user=user)
                for field, value in account_data.items():
                    setattr(account, field, value)
                account.save(update_fields=list(account_data.keys()))

        return Response(UserSerializer(user).data)



# ============================================================
# WORKSPACES
# ============================================================

class WorkspaceView(generics.ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    serializer_class = WorkspaceSerializer

    def get_queryset(self):
        return accessible(self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class WorkspaceMembersView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, workspace_id):
        workspace = accessible_workspace_or_404(
            request.user,
            workspace_id,
        )

        if workspace is None:
            return Response(
                {"detail": "Workspace not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        rows = [
            {
                "user_id": workspace.owner_id,
                "username": workspace.owner.username,
                "role": "OWNER",
                "department": "Workspace ownership",
                "phone_number": getattr(getattr(workspace.owner, "motointerop_account", None), "phone_number", ""),
                "organisation_name": getattr(getattr(workspace.owner, "motointerop_account", None), "organisation_name", ""),
            }
        ]

        memberships = workspace.memberships.select_related("user")

        rows.extend([
            {
                "user_id": membership.user_id,
                "username": membership.user.username,
                "role": membership.role,
                "department": (
                    membership.user.motointerop_account.get_role_display()
                    if hasattr(membership.user, "motointerop_account")
                    else membership.role.replace("_", " ").title()
                ),
                "phone_number": (
                    membership.user.motointerop_account.phone_number
                    if hasattr(membership.user, "motointerop_account") else ""
                ),
                "organisation_name": (
                    membership.user.motointerop_account.organisation_name
                    if hasattr(membership.user, "motointerop_account") else ""
                ),
            }
            for membership in memberships
        ])

        return Response(rows)

    def post(self, request, workspace_id):
        workspace = accessible_workspace_or_404(
            request.user,
            workspace_id,
        )

        if workspace is None:
            return Response(
                {"detail": "Workspace not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if not can_manage_workspace_members(workspace, request.user):
            return Response(
                {"detail": "Only the workspace owner can manage membership."},
                status=status.HTTP_403_FORBIDDEN,
            )

        username = request.data.get("username", "")
        role = request.data.get("role", "ENGINEER")

        if not isinstance(username, str):
            return Response(
                {"detail": "Invalid username."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        username = username.strip()

        if role not in ("ENGINEER", "VIEWER"):
            return Response(
                {"detail": "Role must be ENGINEER or VIEWER."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            user = User.objects.get(username=username)
        except User.DoesNotExist:
            return Response(
                {
                    "detail": (
                        "User does not exist. They must register before "
                        "being added."
                    )
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        if user.id == workspace.owner_id:
            return Response(
                {"detail": "The workspace owner is already the owner."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        membership, created = Membership.objects.update_or_create(
            workspace=workspace,
            user=user,
            defaults={"role": role},
        )

        return Response(
            {
                "user_id": user.id,
                "username": user.username,
                "role": membership.role,
                "created": created,
            },
            status=(
                status.HTTP_201_CREATED
                if created
                else status.HTTP_200_OK
            ),
        )

    def delete(self, request, workspace_id):
        workspace = accessible_workspace_or_404(
            request.user,
            workspace_id,
        )

        if workspace is None:
            return Response(
                {"detail": "Workspace not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if not can_manage_workspace_members(workspace, request.user):
            return Response(
                {"detail": "Only the workspace owner can manage membership."},
                status=status.HTTP_403_FORBIDDEN,
            )

        user_id = request.query_params.get("user_id")

        try:
            user_id = parse_positive_id(user_id, "user_id")
            membership = workspace.memberships.get(user_id=user_id)
        except (Membership.DoesNotExist, serializers.ValidationError):
            return Response(
                {"detail": "Membership not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        membership.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


# ============================================================
# COMPONENT CATALOGUE
# ============================================================

class ProfileViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = ProfileSerializer

    def get_queryset(self):
        queryset = TechnicalProfile.objects.filter(
            workspace__in=accessible(self.request.user)
        )

        params = self.request.query_params

        workspace_id = params.get("workspace")
        if workspace_id:
            queryset = queryset.filter(workspace_id=workspace_id)

        component_type = (
            params.get("type")
            or params.get("component_type")
        )

        if component_type:
            queryset = queryset.filter(
                component_type=component_type.upper()
            )

        manufacturer = params.get("manufacturer")
        if manufacturer:
            queryset = queryset.filter(
                manufacturer__icontains=manufacturer
            )

        evidence = params.get("evidence")
        if evidence:
            queryset = queryset.filter(
                evidence_level=evidence.upper()
            )

        profile_status = params.get("status")
        if profile_status:
            queryset = queryset.filter(
                status=profile_status.upper()
            )

        query = params.get("q")
        if query:
            queryset = queryset.filter(
                Q(name__icontains=query)
                | Q(manufacturer__icontains=query)
                | Q(model_code__icontains=query)
                | Q(reference__icontains=query)
            )

        return queryset.prefetch_related("evidence_records")

    def perform_create(self, serializer):
        workspace = accessible_workspace_or_404(
            self.request.user,
            self.request.data.get("workspace"),
        )

        if workspace is None:
            raise serializers.ValidationError({
                "workspace": "Select a workspace you can access."
            })

        if not can_write_workspace(workspace, self.request.user):
         raise PermissionDenied(
                "Workspace engineer or owner permission required."
            )

        serializer.save(
            workspace=workspace,
            created_by=self.request.user,
        )

    def perform_update(self, serializer):
        profile = self.get_object()

        if not can_write_workspace(profile.workspace, self.request.user):
          raise  PermissionDenied(
                "Workspace engineer or owner permission required."
            )

        serializer.save()

    def perform_destroy(self, instance):
        if not can_write_workspace(instance.workspace, self.request.user):
          raise  PermissionDenied(
                "Workspace engineer or owner permission required."
            )

        instance.delete()

    @action(
        detail=True,
        methods=["get", "post"],
        url_path="evidence",
    )
    def evidence(self, request, pk=None):
        profile = self.get_object()

        if request.method == "GET":
            records = profile.evidence_records.all()

            return Response(
                ProfileEvidenceSerializer(
                    records,
                    many=True,
                ).data
            )

        if not can_write_workspace(profile.workspace, request.user):
            return Response(
                {"detail": "Workspace engineer or owner permission required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        serializer = ProfileEvidenceSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        evidence = serializer.save(
            profile=profile,
            created_by=request.user,
        )

        return Response(
            ProfileEvidenceSerializer(evidence).data,
            status=status.HTTP_201_CREATED,
        )

    @action(
        detail=True,
        methods=["post"],
        url_path=r"evidence/(?P<evidence_id>[^/.]+)/review",
    )
    def review_evidence(self, request, pk=None, evidence_id=None):
        profile = self.get_object()

        if not can_review_profile_evidence(profile.workspace, request.user):
            return Response(
                {"detail": "Only a workspace owner may review evidence."},
                status=status.HTTP_403_FORBIDDEN,
            )

        try:
            evidence = profile.evidence_records.get(pk=evidence_id)
        except ProfileEvidence.DoesNotExist:
            return Response(
                {"detail": "Evidence record not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        review_state = request.data.get("review_state")

        allowed_states = {
            "REVIEWED",
            "CONFLICTED",
            "REJECTED",
            "UNREVIEWED",
        }

        if review_state not in allowed_states:
            return Response(
                {"detail": "Invalid review_state."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        reviewer_notes = request.data.get("reviewer_notes", "")

        if not isinstance(reviewer_notes, str):
            return Response(
                {"detail": "Reviewer notes must be text."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        evidence.review_state = review_state
        evidence.reviewer_notes = reviewer_notes

        if review_state == "UNREVIEWED":
            evidence.reviewed_by = None
            evidence.reviewed_at = None
        else:
            evidence.reviewed_by = request.user
            evidence.reviewed_at = timezone.now()

        evidence.save()

        return Response(ProfileEvidenceSerializer(evidence).data)

    @action(detail=False, methods=["post"])
    def compare(self, request):
        ids = request.data.get("profile_ids", [])

        if not isinstance(ids, list) or not 2 <= len(ids) <= 5:
            return Response(
                {"detail": "Supply between 2 and 5 profile_ids."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            clean_ids = [
                parse_positive_id(value, "profile_ids")
                for value in ids
            ]
        except serializers.ValidationError:
            return Response(
                {"detail": "profile_ids must contain positive integer IDs."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if len(set(clean_ids)) != len(clean_ids):
            return Response(
                {"detail": "Duplicate profile IDs are not allowed."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        profiles = list(
            self.get_queryset().filter(id__in=clean_ids)
        )

        if len(profiles) != len(clean_ids):
            return Response(
                {
                    "detail": (
                        "One or more profiles are unavailable "
                        "in your workspaces."
                    )
                },
                status=status.HTTP_404_NOT_FOUND,
            )

        profile_map = {profile.id: profile for profile in profiles}
        profiles = [profile_map[identifier] for identifier in clean_ids]

        keys = []

        for profile in profiles:
            for key in profile.specifications.keys():
                if key not in keys:
                    keys.append(key)

        rows = [
            {
                "field": key,
                "values": [
                    {
                        "profile_id": profile.id,
                        "profile": profile.name,
                        "value": profile.specifications.get(key),
                    }
                    for profile in profiles
                ],
            }
            for key in keys
        ]

        return Response({
            "profiles": [
                {
                    "id": profile.id,
                    "reference": profile.reference,
                    "name": profile.name,
                    "type": profile.component_type,
                    "manufacturer": profile.manufacturer,
                    "model_code": profile.model_code,
                    "evidence_level": profile.evidence_level,
                }
                for profile in profiles
            ],
            "fields": rows,
            "note": (
                "Values are compared as recorded. Unit normalization "
                "and engineering equivalence are not inferred."
            ),
        })


# ============================================================
# COMPATIBILITY ANALYSIS
# ============================================================

class AnalysisViewSet(viewsets.ReadOnlyModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = AnalysisSerializer

    def get_queryset(self):
        return (
            AnalysisRun.objects
            .filter(workspace__in=accessible(self.request.user))
            .select_related(
                "vehicle",
                "battery",
                "station",
                "workspace",
                "performed_by",
            )
        )

    @action(detail=False, methods=["post"])
    def run(self, request):
        required_fields = (
            "workspace",
            "vehicle",
            "battery",
            "station",
        )

        missing = [
            field for field in required_fields
            if field not in request.data
        ]

        if missing:
            return Response(
                {
                    "detail": "Missing required fields.",
                    "fields": missing,
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        identifiers = {}

        try:
            for field in required_fields:
                identifiers[field] = parse_positive_id(
                    request.data.get(field),
                    field,
                )
        except serializers.ValidationError as exc:
            return Response(
                exc.detail,
                status=status.HTTP_400_BAD_REQUEST,
            )

        workspace = accessible(request.user).filter(
            pk=identifiers["workspace"]
        ).first()

        if workspace is None:
            return Response(
                {"detail": "Workspace not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if not can_write_workspace(workspace, request.user):
            return Response(
                {"detail": "Workspace engineer or owner permission required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        requirements = {
            "vehicle": "VEHICLE",
            "battery": "BATTERY",
            "station": "STATION",
        }

        profiles = {}

        for field, expected_type in requirements.items():
            profile = TechnicalProfile.objects.filter(
                pk=identifiers[field],
                workspace=workspace,
            ).first()

            if profile is None:
                return Response(
                    {
                        "detail": (
                            f"{field.capitalize()} profile not found "
                            "in this workspace."
                        ),
                        "field": field,
                    },
                    status=status.HTTP_404_NOT_FOUND,
                )

            if profile.component_type != expected_type:
                return Response(
                    {
                        "detail": (
                            f"The selected {field} profile must have "
                            f"component type {expected_type}."
                        ),
                        "field": field,
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            if profile.status != "ACTIVE":
                return Response(
                    {
                        "detail": (
                            f"The selected {field} profile must be active."
                        ),
                        "field": field,
                    },
                    status=status.HTTP_400_BAD_REQUEST,
                )

            profiles[field] = profile

        with transaction.atomic():
            result = run_compatibility(
                profiles["vehicle"],
                profiles["battery"],
                profiles["station"],
            )

            analysis = AnalysisRun.objects.create(
                workspace=workspace,
                vehicle=profiles["vehicle"],
                battery=profiles["battery"],
                station=profiles["station"],
                outcome=result["outcome"],
                passed=result["passed"],
                failed=result["failed"],
                unknown=result["unknown"],
                result_snapshot=result,
                performed_by=request.user,
            )

        return Response(
            {
                "id": analysis.id,
                "reference": analysis.reference,
                **result,
            },
            status=status.HTTP_201_CREATED,
        )


# ============================================================
# INTERFACE CONTRACTS
# ============================================================

class ContractViewSet(viewsets.ModelViewSet):
    permission_classes = [IsAuthenticated]
    serializer_class = ContractSerializer

    def get_queryset(self):
        return (
            InterfaceContract.objects
            .filter(workspace__in=accessible(self.request.user))
            .select_related(
                "workspace",
                "vehicle",
                "battery",
                "station",
                "created_by",
            )
            .prefetch_related("revisions")
        )

    def _validate_components(self, workspace, data):
        requirements = {
            "vehicle": "VEHICLE",
            "battery": "BATTERY",
            "station": "STATION",
        }

        profiles = {}

        for field, expected_type in requirements.items():
            profile_id = data.get(field)

            if profile_id is None:
                continue

            clean_id = parse_positive_id(profile_id, field)

            profile = TechnicalProfile.objects.filter(
                pk=clean_id,
                workspace=workspace,
            ).first()

            if profile is None:
                raise serializers.ValidationError({
                    field: "Select a profile from this workspace."
                })

            if profile.component_type != expected_type:
                raise serializers.ValidationError({
                    field: f"Select a {expected_type} profile."
                })

            profiles[field] = profile

        return profiles

    def perform_create(self, serializer):
        workspace = accessible_workspace_or_404(
            self.request.user,
            self.request.data.get("workspace"),
        )

        if workspace is None:
            raise serializers.ValidationError({
                "workspace": "Select a workspace you can access."
            })

        if not can_write_workspace(workspace, self.request.user):
          raise   PermissionDenied(
                "Workspace engineer or owner permission required."
            )

        self._validate_components(workspace, self.request.data)

        serializer.save(
            workspace=workspace,
            created_by=self.request.user,
        )

    def perform_update(self, serializer):
        contract = self.get_object()

        if not can_write_workspace(contract.workspace, self.request.user):
          raise   PermissionDenied(
                "Workspace engineer or owner permission required."
            )

        data = {
            "vehicle": self.request.data.get(
                "vehicle", contract.vehicle_id
            ),
            "battery": self.request.data.get(
                "battery", contract.battery_id
            ),
            "station": self.request.data.get(
                "station", contract.station_id
            ),
        }

        self._validate_components(contract.workspace, data)
        serializer.save()

    def perform_destroy(self, instance):
        if not can_write_workspace(instance.workspace, self.request.user):
           raise   PermissionDenied(
                "Workspace engineer or owner permission required."
            )

        instance.delete()

    @action(detail=True, methods=["get", "post"])
    def revisions(self, request, pk=None):
        contract = self.get_object()

        if request.method == "GET":
            return Response(
                RevisionSerializer(
                    contract.revisions.all(),
                    many=True,
                ).data
            )

        if not can_write_workspace(contract.workspace, request.user):
            return Response(
                {"detail": "Workspace engineer or owner permission required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        requirements = request.data.get("requirements", {})
        notes = request.data.get("notes", "")

        if not isinstance(requirements, dict):
            return Response(
                {"detail": "requirements must be a JSON object."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not isinstance(notes, str):
            return Response(
                {"detail": "notes must be text."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            locked_contract = (
                InterfaceContract.objects
                .select_for_update()
                .get(pk=contract.pk)
            )

            latest_version = (
                locked_contract.revisions
                .order_by("-version")
                .values_list("version", flat=True)
                .first()
                or 0
            )

            snapshot = {
                "vehicle": {
                    "reference": locked_contract.vehicle.reference,
                    "name": locked_contract.vehicle.name,
                    "version": locked_contract.vehicle.version,
                    "specifications": locked_contract.vehicle.specifications,
                },
                "battery": {
                    "reference": locked_contract.battery.reference,
                    "name": locked_contract.battery.name,
                    "version": locked_contract.battery.version,
                    "specifications": locked_contract.battery.specifications,
                },
                "station": {
                    "reference": locked_contract.station.reference,
                    "name": locked_contract.station.name,
                    "version": locked_contract.station.version,
                    "specifications": locked_contract.station.specifications,
                },
            }

            revision = InterfaceContractRevision.objects.create(
                contract=locked_contract,
                version=latest_version + 1,
                requirements=requirements,
                profile_snapshot=snapshot,
                notes=notes,
                created_by=request.user,
            )

        return Response(
            RevisionSerializer(revision).data,
            status=status.HTTP_201_CREATED,
        )

    @action(detail=True, methods=["post"])
    def validate(self, request, pk=None):
        contract = self.get_object()

        if not has_permission(
            request.user,
            "contract.validate",
            workspace=contract.workspace,
        ):
            return Response(
                {"detail": "You do not have permission to validate this contract."},
                status=status.HTTP_403_FORBIDDEN,
            )

        result = run_compatibility(
            contract.vehicle,
            contract.battery,
            contract.station,
        )

        return Response({
            **result,
            "contract": contract.reference,
        })


# ============================================================
# DASHBOARD
# ============================================================

class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        workspaces = accessible(request.user)

        profiles = TechnicalProfile.objects.filter(
            workspace__in=workspaces
        )

        analyses = AnalysisRun.objects.filter(
            workspace__in=workspaces
        )

        contracts = InterfaceContract.objects.filter(
            workspace__in=workspaces
        )

        simulations = ProtocolSimulation.objects.filter(
            workspace__in=workspaces
        )

        compliance = ComplianceEvidence.objects.filter(
            workspace__in=workspaces
        )

        return Response({
            "workspaces": workspaces.count(),
            "profiles": profiles.count(),
            "analyses": analyses.count(),
            "contracts": contracts.count(),
            "simulations": simulations.count(),
            "compliance_entries": compliance.count(),

            "profile_types": list(
                profiles.values("component_type").annotate(
                    count=Count("id")
                )
            ),

            "analysis_outcomes": list(
                analyses.values("outcome").annotate(
                    count=Count("id")
                )
            ),

            "recent_analyses": AnalysisSerializer(
                analyses.select_related(
                    "vehicle",
                    "battery",
                    "station",
                )[:6],
                many=True,
            ).data,
        })


# ============================================================
# DATASET INGESTION AND PROFILING
# ============================================================

class DatasetUploadView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        queryset = DatasetImport.objects.filter(
            workspace__in=accessible(request.user)
        ).select_related("workspace", "uploaded_by")

        workspace_id = request.query_params.get("workspace")

        if workspace_id:
            try:
                workspace_id = parse_positive_id(
                    workspace_id,
                    "workspace",
                )
            except serializers.ValidationError:
                return Response(
                    {"detail": "Invalid workspace ID."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            queryset = queryset.filter(workspace_id=workspace_id)

        return Response(
            DatasetSerializer(queryset, many=True).data
        )

    def post(self, request):
        uploaded_file = request.FILES.get("file")
        workspace_id = request.data.get("workspace")

        if uploaded_file is None:
            return Response(
                {"detail": "Upload a CSV file."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if uploaded_file.size > MAX_DATASET_SIZE:
            return Response(
                {"detail": "CSV exceeds the 20 MB upload limit."},
                status=status.HTTP_413_REQUEST_ENTITY_TOO_LARGE,
            )

        if not uploaded_file.name.lower().endswith(".csv"):
            return Response(
                {"detail": "Only CSV datasets are supported."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        workspace = accessible_workspace_or_404(
            request.user,
            workspace_id,
        )

        if workspace is None:
            return Response(
                {"detail": "Workspace not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if not can_write_workspace(workspace, request.user):
            return Response(
                {"detail": "Workspace engineer or owner permission required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        try:
            raw = uploaded_file.read()

            digest = hashlib.sha256(raw).hexdigest()
            text = raw.decode("utf-8-sig")

            reader = csv.DictReader(io.StringIO(text))
            headers = reader.fieldnames or []

            if not headers:
                raise ValueError("Missing CSV headers.")

            if any(
                not isinstance(header, str) or not header.strip()
                for header in headers
            ):
                raise ValueError("Blank CSV header.")

            if len(headers) > MAX_DATASET_COLUMNS:
                raise ValueError("Too many columns.")

            if len(set(headers)) != len(headers):
                raise ValueError("Duplicate column names.")

            rows = []
            missing = {header: 0 for header in headers}
            seen_rows = set()
            duplicate_count = 0

            for row in reader:
                if len(rows) >= MAX_DATASET_ROWS:
                    raise ValueError("Too many rows.")

                if None in row:
                    raise ValueError("Inconsistent CSV row structure.")

                rows.append(row)

                for header in headers:
                    if row.get(header) in (None, ""):
                        missing[header] += 1

                fingerprint = tuple(
                    (header, str(row.get(header, "")))
                    for header in headers
                )

                if fingerprint in seen_rows:
                    duplicate_count += 1
                else:
                    seen_rows.add(fingerprint)

            sample = rows[:10]

        except (UnicodeDecodeError, csv.Error, ValueError):
            return Response(
                {
                    "detail": (
                        "Could not parse CSV. Check UTF-8 encoding, "
                        "unique column names, consistent rows, valid "
                        "headers and the 500,000-row limit."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        source_url = request.data.get("source_url", "")
        licence = request.data.get("licence", "")

        if not isinstance(source_url, str) or not isinstance(licence, str):
            return Response(
                {"detail": "Source URL and licence must be text."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        uploaded_file.seek(0)

        quality_report = {
            "missing_values_by_column": missing,
            "duplicate_rows_detected": duplicate_count,
            "sample_size": len(sample),
            "rows_scanned": len(rows),
            "file_sha256": digest,
        }

        try:
            with transaction.atomic():
                dataset = DatasetImport.objects.create(
                    workspace=workspace,
                    filename=uploaded_file.name,
                    row_count=len(rows),
                    column_names=headers,
                    status="PROFILED",
                    uploaded_by=request.user,
                    source_url=source_url,
                    licence=licence,
                    file_sha256=digest,
                    raw_file=uploaded_file,
                    sample_rows=sample,
                    quality_report=quality_report,
                    notes=(
                        "Original CSV retained with SHA-256 provenance. "
                        "Schema profiling only; row-to-component mapping "
                        "requires a separate reviewed workflow."
                    ),
                )

        except Exception:
            return Response(
                {"detail": "Dataset could not be stored."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        return Response(
            DatasetSerializer(dataset).data,
            status=status.HTTP_201_CREATED,
        )
