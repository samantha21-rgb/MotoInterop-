import json
import os

from unittest.mock import MagicMock, patch

from api.views_mobility import get_sms_delivery_status

from rest_framework.test import APITestCase
from rest_framework import status as http_status

from django.contrib.auth import get_user_model
from django.test import TestCase, SimpleTestCase

from api.account_models import UserAccount
from api.mobility_models import NotificationMessage
from api.views_mobility import (
    normalize_kenyan_phone,
    deliver_sms,
    dispatch_user_message,
)

User = get_user_model()


class KenyanPhoneNormalizationTests(SimpleTestCase):

    def test_normalizes_local_number(self):
        self.assertEqual(
            normalize_kenyan_phone("0712345678"),
            "254712345678",
        )

    def test_normalizes_international_number(self):
        self.assertEqual(
            normalize_kenyan_phone("+254712345678"),
            "254712345678",
        )

    def test_rejects_invalid_number(self):
        with self.assertRaises(ValueError):
            normalize_kenyan_phone("12345")


class HashSMSSendingTests(SimpleTestCase):

    @patch.dict(os.environ, {
        "HASHBACK_SMS_API_KEY": "test-api-key",
        "HASHBACK_SMS_API_URL": "https://api.hashback.co.ke",
    })
    @patch("api.views_mobility.urllib.request.urlopen")
    def test_sends_correct_hashsms_request(self, mock_urlopen):

        mock_response = MagicMock()
        mock_response.status = 201
        mock_response.read.return_value = json.dumps({
            "success": True,
            "id": "hashsms-test-001",
            "status": "sent",
        }).encode()

        mock_urlopen.return_value.__enter__.return_value = mock_response

        result = deliver_sms(
            "0712345678",
            "MotoInterop test message",
        )

        request = mock_urlopen.call_args.args[0]
        payload = json.loads(request.data.decode())

        self.assertEqual(
            request.full_url,
            "https://api.hashback.co.ke/sms/send",
        )
        self.assertEqual(
            request.get_header("Authorization"),
            "Bearer test-api-key",
        )
        self.assertEqual(
            payload["to"],
            "254712345678",
        )
        self.assertEqual(
            payload["message"],
            "MotoInterop test message",
        )
        self.assertNotIn("sender_id", payload)
        self.assertEqual(result["id"], "hashsms-test-001")

    @patch.dict(os.environ, {"HASHBACK_SMS_API_KEY": ""})
    def test_missing_api_key_is_rejected(self):
        with self.assertRaises(RuntimeError):
            deliver_sms("0712345678", "Test message")


class HashSMSNotificationTests(TestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="hashsms_test_user",
            email="hashsms@example.com",
            password="StrongPass123!",
        )

        self.account = UserAccount.objects.create(
            user=self.user,
            role="ENGINEER",
            phone_number="0712345678",
            sms_opt_in=True,
        )

    @patch(
        "api.views_mobility.deliver_sms",
        return_value={
            "success": True,
            "id": "hashsms-notification-001",
        },
    )
    def test_general_sms_notification_saves_provider_reference(
        self,
        mock_delivery,
    ):
        notification = dispatch_user_message(
            self.user,
            "SMS",
            "Account notification",
            "Your MotoInterop account has been updated.",
        )

        self.assertIsNotNone(notification)
        self.assertEqual(notification.status, "SENT")
        self.assertEqual(
            notification.provider_reference,
            "hashsms-notification-001",
        )

        mock_delivery.assert_called_once()

    @patch(
        "api.views_mobility.deliver_sms",
        side_effect=RuntimeError("Simulated provider failure"),
    )
    def test_failed_sms_is_recorded(self, mock_delivery):
        notification = dispatch_user_message(
            self.user,
            "SMS",
            "Test notification",
            "Test message",
        )

        self.assertEqual(notification.status, "FAILED")
        self.assertEqual(notification.provider_reference, "")

    @patch("api.views_mobility.deliver_sms")
    def test_sms_opt_out_prevents_provider_call(self, mock_delivery):
        self.account.sms_opt_in = False
        self.account.save(update_fields=["sms_opt_in"])

        result = dispatch_user_message(
            self.user,
            "SMS",
            "Test",
            "Test message",
        )

        self.assertIsNone(result)
        mock_delivery.assert_not_called()


class HashSMSStatusLookupTests(SimpleTestCase):

    @patch.dict(os.environ, {
        "HASHBACK_SMS_API_KEY": "test-api-key",
        "HASHBACK_SMS_API_URL": "https://api.hashback.co.ke",
    })
    @patch("api.views_mobility.urllib.request.urlopen")
    def test_status_lookup_uses_message_id(self, mock_urlopen):

        mock_response = MagicMock()
        mock_response.status = 200
        mock_response.read.return_value = json.dumps({
            "success": True,
            "status": "delivered",
        }).encode()

        mock_urlopen.return_value.__enter__.return_value = mock_response

        result = get_sms_delivery_status("hashsms-test-001")

        request = mock_urlopen.call_args.args[0]

        self.assertEqual(
            request.full_url,
            "https://api.hashback.co.ke/sms/status?id=hashsms-test-001",
        )

        self.assertEqual(
            request.get_header("Authorization"),
            "Bearer test-api-key",
        )

        self.assertEqual(result["status"], "delivered")

    @patch.dict(os.environ, {"HASHBACK_SMS_API_KEY": ""})
    def test_status_lookup_rejects_missing_api_key(self):

        with self.assertRaises(RuntimeError):
            get_sms_delivery_status("hashsms-test-001")


class HashSMSDeliveryStatusAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="status_owner",
            email="status@example.com",
            password="StrongPass123!",
        )

        self.other_user = User.objects.create_user(
            username="status_other",
            email="other@example.com",
            password="StrongPass123!",
        )

        self.notification = NotificationMessage.objects.create(
            recipient=self.user,
            channel="SMS",
            subject="Phone verification",
            body="Test OTP",
            status="SENT",
            provider_reference="hashsms-status-001",
        )

        self.url = (
            f"/api/mobility/notifications/"
            f"{self.notification.id}/delivery-status/"
        )

    @patch(
        "api.views_mobility.get_sms_delivery_status",
        return_value={
            "success": True,
            "status": "delivered",
        },
    )
    def test_owner_can_retrieve_delivery_status(self, mock_lookup):
        self.client.force_authenticate(self.user)

        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            http_status.HTTP_200_OK,
        )

        self.assertEqual(
            response.data["provider_reference"],
            "hashsms-status-001",
        )

        mock_lookup.assert_called_once_with("hashsms-status-001")

    @patch("api.views_mobility.get_sms_delivery_status")
    def test_other_user_cannot_retrieve_delivery_status(self, mock_lookup):
        self.client.force_authenticate(self.other_user)

        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            http_status.HTTP_404_NOT_FOUND,
        )

        mock_lookup.assert_not_called()

    @patch("api.views_mobility.get_sms_delivery_status")
    def test_notification_without_provider_reference_returns_conflict(
        self,
        mock_lookup,
    ):
        self.notification.provider_reference = ""
        self.notification.save(update_fields=["provider_reference"])

        self.client.force_authenticate(self.user)

        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            http_status.HTTP_409_CONFLICT,
        )

        mock_lookup.assert_not_called()
