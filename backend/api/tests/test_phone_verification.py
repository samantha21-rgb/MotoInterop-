from unittest.mock import patch
from django.core.cache import cache

from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import check_password
from rest_framework import status
from rest_framework.test import APITestCase

from api.account_models import UserAccount
from api.mobility_models import OTPChallenge, NotificationMessage


User = get_user_model()


class PhoneVerificationTests(APITestCase):

    def setUp(self):
        cache.clear()
        self.user = User.objects.create_user(
            username="phone_test_user",
            email="phone@example.com",
            password="StrongPass123!",
        )

        self.account = UserAccount.objects.create(
            user=self.user,
            role="ENGINEER",
            phone_number="",
        )

        self.client.force_authenticate(self.user)

        self.request_url = "/api/mobility/otp/request/"
        self.verify_url = "/api/mobility/otp/verify/"
        self.phone = "0712345678"
        self.test_code = "123456"

    def request_verification_code(self):
        with patch(
            "api.views_mobility.deliver_sms",
            return_value={
    "id": "hashsms-test-001",
    "success": True,
},
        ), patch(
            "api.views_mobility.secrets.randbelow",
            return_value=123456,
        ):
            return self.client.post(
                self.request_url,
                {
                    "purpose": "PHONE_VERIFY",
                    "phone_number": self.phone,
                },
                format="json",
            )

    def test_user_can_request_phone_verification_code(self):
        response = self.request_verification_code()

        self.assertEqual(
            response.status_code,
            status.HTTP_202_ACCEPTED,
        )

        challenge = OTPChallenge.objects.get(
            user=self.user,
            purpose="PHONE_VERIFY",
        )

        self.assertEqual(challenge.phone_number, self.phone)
        self.assertTrue(
            check_password(self.test_code, challenge.code_hash)
        )
        self.assertIsNone(challenge.consumed_at)

        notification = NotificationMessage.objects.get(
            recipient=self.user,
            channel="SMS",
            subject="Phone verification",
        )

        self.assertEqual(notification.status, "SENT")
        self.assertEqual(
            notification.provider_reference,
            "hashsms-test-001",
        )

    def test_user_can_verify_phone_number(self):
        request_response = self.request_verification_code()

        self.assertEqual(
            request_response.status_code,
            status.HTTP_202_ACCEPTED,
        )

        response = self.client.post(
            self.verify_url,
            {
                "purpose": "PHONE_VERIFY",
                "code": self.test_code,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data["verified"])

        self.account.refresh_from_db()

        self.assertEqual(self.account.phone_number, self.phone)
        self.assertTrue(self.account.phone_verified)
        self.assertTrue(self.account.is_verified)

        challenge = OTPChallenge.objects.get(
            user=self.user,
            purpose="PHONE_VERIFY",
        )

        self.assertIsNotNone(challenge.consumed_at)

    def test_incorrect_code_does_not_verify_phone(self):
        request_response = self.request_verification_code()

        self.assertEqual(
            request_response.status_code,
            status.HTTP_202_ACCEPTED,
        )

        response = self.client.post(
            self.verify_url,
            {
                "purpose": "PHONE_VERIFY",
                "code": "000000",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.account.refresh_from_db()

        self.assertFalse(self.account.phone_verified)
        self.assertFalse(self.account.is_verified)

        challenge = OTPChallenge.objects.get(
            user=self.user,
            purpose="PHONE_VERIFY",
        )

        self.assertEqual(challenge.attempts, 1)
        self.assertIsNone(challenge.consumed_at)

    def test_new_code_invalidates_previous_code(self):
        with patch(
            "api.views_mobility.deliver_sms",
            return_value={
    "id": "hashsms-test-001",
    "success": True,
},
        ), patch(
            "api.views_mobility.secrets.randbelow",
            side_effect=[123456, 654321],
        ):
            first_response = self.client.post(
                self.request_url,
                {
                    "purpose": "PHONE_VERIFY",
                    "phone_number": self.phone,
                },
                format="json",
            )

            second_response = self.client.post(
                self.request_url,
                {
                    "purpose": "PHONE_VERIFY",
                    "phone_number": self.phone,
                },
                format="json",
            )

        self.assertEqual(first_response.status_code, 202)
        self.assertEqual(second_response.status_code, 202)

        challenges = OTPChallenge.objects.filter(
            user=self.user,
            purpose="PHONE_VERIFY",
        )

        self.assertEqual(
            challenges.filter(consumed_at__isnull=True).count(),
            1,
        )

        old_challenge = challenges.get(
            consumed_at__isnull=False,
        )

        self.assertTrue(
            check_password("123456", old_challenge.code_hash)
        )

        old_code_response = self.client.post(
            self.verify_url,
            {
                "purpose": "PHONE_VERIFY",
                "code": "123456",
            },
            format="json",
        )

        self.assertEqual(
            old_code_response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        new_code_response = self.client.post(
            self.verify_url,
            {
                "purpose": "PHONE_VERIFY",
                "code": "654321",
            },
            format="json",
        )

        self.assertEqual(
            new_code_response.status_code,
            status.HTTP_200_OK,
        )

        self.account.refresh_from_db()
        self.assertTrue(self.account.phone_verified)

    def test_phone_change_invalidates_pending_verification_code(self):
        request_response = self.request_verification_code()

        self.assertEqual(
            request_response.status_code,
            status.HTTP_202_ACCEPTED,
        )

        challenge = OTPChallenge.objects.get(
            user=self.user,
            purpose="PHONE_VERIFY",
        )

        response = self.client.patch(
            "/api/auth/me/",
            {"phone_number": "0723456789"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        challenge.refresh_from_db()
        self.account.refresh_from_db()

        self.assertIsNotNone(challenge.consumed_at)
        self.assertEqual(self.account.phone_number, "0723456789")
        self.assertFalse(self.account.phone_verified)

        old_code_response = self.client.post(
            self.verify_url,
            {
                "purpose": "PHONE_VERIFY",
                "code": self.test_code,
            },
            format="json",
        )

        self.assertEqual(
            old_code_response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.account.refresh_from_db()
        self.assertEqual(self.account.phone_number, "0723456789")
        self.assertFalse(self.account.phone_verified)

