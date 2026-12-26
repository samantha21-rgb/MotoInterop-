
import os
from datetime import timedelta

import pyotp
from cryptography.fernet import Fernet

from django.contrib.auth import get_user_model
from django.test import override_settings
from django.utils import timezone

from rest_framework.test import APITestCase
from rest_framework import status

from django.core import signing
from api.mfa_models import MFAChallenge

from api.mfa_models import MFADevice, MFARecoveryCode
from api.views import (
    encrypt_mfa_secret,
    generate_mfa_recovery_codes,
    save_mfa_recovery_codes,
)

User = get_user_model()


@override_settings(
    REST_FRAMEWORK={
        "DEFAULT_THROTTLE_CLASSES": [],
        "DEFAULT_THROTTLE_RATES": {
            "login": "1000/hour",
            "mfa_verify": "1000/hour",
            "mfa_enrolment": "1000/hour",
        },
    }
)
class MFATestCase(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="mfa_test_user",
            email="mfa@example.com",
            password="SecureTestPassword123!",
        )

        self.enrol_url = "/api/auth/mfa/enrol/"
        self.confirm_url = "/api/auth/mfa/confirm/"
        self.login_url = "/api/auth/token/"
        self.challenge_url = "/api/auth/mfa/challenge/"

    def authenticate_user(self):
        self.client.force_authenticate(user=self.user)

    def create_confirmed_device(self):
        secret = pyotp.random_base32()

        device = MFADevice.objects.create(
            user=self.user,
            secret_encrypted=encrypt_mfa_secret(secret),
            is_confirmed=True,
        )

        return device, secret

    def test_unauthenticated_user_cannot_enrol_mfa(self):
        response = self.client.post(self.enrol_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_authenticated_user_can_start_mfa_enrolment(self):
        self.authenticate_user()

        response = self.client.post(self.enrol_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK,
        )

        self.assertIn("secret", response.data)
        self.assertIn("provisioning_uri", response.data)

        device = MFADevice.objects.get(user=self.user)

        self.assertFalse(device.is_confirmed)
        self.assertNotEqual(
            device.secret_encrypted,
            response.data["secret"],
        )

    def test_recovery_codes_are_hashed(self):
        codes = generate_mfa_recovery_codes()

        self.assertEqual(len(codes), 10)

        save_mfa_recovery_codes(self.user, codes)

        stored_codes = MFARecoveryCode.objects.filter(
            user=self.user
        )

        self.assertEqual(stored_codes.count(), 10)

        self.assertNotEqual(
            stored_codes.first().code_hash,
            codes[0],
        )

    def test_login_without_mfa_returns_tokens(self):
        response = self.client.post(
            self.login_url,
            {
                "username": "mfa_test_user",
                "password": "SecureTestPassword123!",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_login_with_mfa_returns_challenge(self):
        self.create_confirmed_device()

        response = self.client.post(
            self.login_url,
            {
                "username": "mfa_test_user",
                "password": "SecureTestPassword123!",
            },
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["mfa_required"])
        self.assertIn("challenge", response.data)

    def test_valid_totp_completes_mfa_login(self):
        device, secret = self.create_confirmed_device()

        login_response = self.client.post(
            self.login_url,
            {
                "username": "mfa_test_user",
                "password": "SecureTestPassword123!",
            },
        )

        challenge = login_response.data["challenge"]
        code = pyotp.TOTP(secret).now()

        response = self.client.post(
            self.challenge_url,
            {
                "challenge": challenge,
                "code": code,
            },
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

        device.refresh_from_db()
        self.assertIsNotNone(device.last_used_step)

    def test_invalid_totp_is_rejected(self):
        self.create_confirmed_device()

        login_response = self.client.post(
            self.login_url,
            {
                "username": "mfa_test_user",
                "password": "SecureTestPassword123!",
            },
        )

        response = self.client.post(
            self.challenge_url,
            {
                "challenge": login_response.data["challenge"],
                "code": "000000",
            },
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_totp_cannot_be_reused(self):
        device, secret = self.create_confirmed_device()

        login_response = self.client.post(
            self.login_url,
            {
                "username": "mfa_test_user",
                "password": "SecureTestPassword123!",
            },
        )

        challenge = login_response.data["challenge"]
        code = pyotp.TOTP(secret).now()

        first_response = self.client.post(
            self.challenge_url,
            {"challenge": challenge, "code": code},
        )

        self.assertEqual(
            first_response.status_code,
            status.HTTP_200_OK,
        )

        second_response = self.client.post(
            self.challenge_url,
            {"challenge": challenge, "code": code},
        )

        self.assertEqual(
            second_response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_recovery_code_can_only_be_used_once(self):
        self.create_confirmed_device()

        recovery_codes = generate_mfa_recovery_codes()
        save_mfa_recovery_codes(self.user, recovery_codes)

        login_response = self.client.post(
            self.login_url,
            {
                "username": "mfa_test_user",
                "password": "SecureTestPassword123!",
            },
        )

        challenge = login_response.data["challenge"]
        recovery_code = recovery_codes[0]

        first_response = self.client.post(
            self.challenge_url,
            {
                "challenge": challenge,
                "code": recovery_code,
            },
        )

        self.assertEqual(
            first_response.status_code,
            status.HTTP_200_OK,
        )

        recovery_record = MFARecoveryCode.objects.get(
            user=self.user,
            used_at__isnull=False,
        )

        recovery_record.refresh_from_db()

        self.assertIsNotNone(recovery_record.used_at)

        second_response = self.client.post(
            self.challenge_url,
            {
                "challenge": challenge,
                "code": recovery_code,
            },
        )

        self.assertEqual(
            second_response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_challenge_cannot_be_reused_with_another_recovery_code(self):
        self.create_confirmed_device()

        recovery_codes = generate_mfa_recovery_codes()
        save_mfa_recovery_codes(self.user, recovery_codes)

        login_response = self.client.post(
            self.login_url,
            {
                "username": "mfa_test_user",
                "password": "SecureTestPassword123!",
            },
        )

        challenge = login_response.data["challenge"]

        first_response = self.client.post(
            self.challenge_url,
            {
                "challenge": challenge,
                "code": recovery_codes[0],
            },
        )

        self.assertEqual(first_response.status_code, status.HTTP_200_OK)

        second_response = self.client.post(
            self.challenge_url,
            {
                "challenge": challenge,
                "code": recovery_codes[1],
            },
        )

        self.assertEqual(
            second_response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )

    def test_expired_database_challenge_is_rejected(self):
        self.create_confirmed_device()

        recovery_codes = generate_mfa_recovery_codes()
        save_mfa_recovery_codes(self.user, recovery_codes)

        challenge_record = MFAChallenge.objects.create(
            user=self.user,
            expires_at=timezone.now() - timedelta(seconds=1),
        )

        challenge = signing.dumps(
            {
                "user_id": self.user.pk,
                "challenge_id": str(challenge_record.pk),
            },
            salt="motointerop.mfa.login",
        )

        response = self.client.post(
            self.challenge_url,
            {
                "challenge": challenge,
                "code": recovery_codes[0],
            },
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )
