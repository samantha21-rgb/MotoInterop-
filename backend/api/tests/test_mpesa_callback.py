from decimal import Decimal
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework.test import APIRequestFactory

from api.mobility_models import (
    MpesaPayment,
    NotificationMessage,
    WalletTransaction,
)
from api.views_mobility import MpesaCallbackView


class MpesaCallbackTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="callback-test-user",
            email="callback-test@example.com",
            password="test-password-123",
        )
        self.factory = APIRequestFactory()
        self.wallet = WalletTransaction.objects.create(
            user=self.user,
            transaction_type="TOPUP",
            amount=Decimal("250.00"),
            status="PENDING",
            provider="MPESA",
        )
        self.payment = MpesaPayment.objects.create(
            wallet_transaction=self.wallet,
            user=self.user,
            phone_number="254712345678",
            amount=Decimal("250.00"),
            checkout_request_id="ws_CO_TEST_001",
            merchant_request_id="merchant-test-001",
            status="PENDING",
        )

    def callback_payload(self, result_code="0", metadata=None):
        callback = {
            "MerchantRequestID": "merchant-test-001",
            "CheckoutRequestID": "ws_CO_TEST_001",
            "ResultCode": result_code,
            "ResultDesc": "The service request is processed successfully.",
        }
        if metadata is not None:
            callback["CallbackMetadata"] = {"Item": metadata}
        return {"Body": {"stkCallback": callback}}

    def post_callback(self, payload):
        request = self.factory.post(
            "/api/mobility/payments/mpesa/callback/",
            payload,
            format="json",
        )
        return MpesaCallbackView.as_view()(request)

    def valid_metadata(self):
        return [
            {"Name": "Amount", "Value": 250.00},
            {"Name": "MpesaReceiptNumber", "Value": "QAB12CDE34"},
            {"Name": "PhoneNumber", "Value": 254712345678},
        ]
    @patch.dict("os.environ", {
        "DARAJA_CONSUMER_KEY": "test-consumer-key",
        "DARAJA_CONSUMER_SECRET": "test-consumer-secret",
        "DARAJA_SHORTCODE": "174379",
        "DARAJA_PASSKEY": "test-passkey",
    })
    @patch("api.views_mobility._daraja_base_url", return_value="https://sandbox.safaricom.co.ke")
    @patch("api.views_mobility._daraja_access_token", return_value="test-access-token")
    @patch("api.views_mobility.daraja_request", return_value={"ResultCode": "0", "ResultDesc": "Success"})
    def test_verified_success_callback_confirms_wallet_once(
        self, mock_daraja_request, mock_token, mock_base_url
    ):
        response = self.post_callback(
            self.callback_payload("0", self.valid_metadata())
        )

        self.payment.refresh_from_db()
        self.wallet.refresh_from_db()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.payment.status, "CONFIRMED")
        self.assertEqual(self.payment.mpesa_receipt_number, "QAB12CDE34")
        self.assertEqual(self.wallet.status, "CONFIRMED")
        self.assertEqual(self.wallet.provider_reference, "QAB12CDE34")
        self.assertEqual(
            NotificationMessage.objects.filter(
                deduplication_key="mpesa:ws_CO_TEST_001:confirmed"
            ).count(),
            1,
        )
    @patch.dict("os.environ", {
        "DARAJA_CONSUMER_KEY": "test-consumer-key",
        "DARAJA_CONSUMER_SECRET": "test-consumer-secret",
        "DARAJA_SHORTCODE": "174379",
        "DARAJA_PASSKEY": "test-passkey",
    })
    @patch("api.views_mobility._daraja_base_url", return_value="https://sandbox.safaricom.co.ke")
    @patch("api.views_mobility._daraja_access_token", return_value="test-access-token")
    @patch("api.views_mobility.daraja_request", return_value={"ResultCode": "0", "ResultDesc": "Success"})
    def test_duplicate_success_callback_does_not_duplicate_credit_or_notification(
        self, mock_daraja_request, mock_token, mock_base_url
    ):
        payload = self.callback_payload("0", self.valid_metadata())

        first_response = self.post_callback(payload)
        second_response = self.post_callback(payload)

        self.payment.refresh_from_db()
        self.wallet.refresh_from_db()

        self.assertEqual(first_response.status_code, 200)
        self.assertEqual(second_response.status_code, 200)
        self.assertEqual(self.payment.status, "CONFIRMED")
        self.assertEqual(self.wallet.status, "CONFIRMED")
        self.assertEqual(mock_daraja_request.call_count, 1)
        self.assertEqual(
            NotificationMessage.objects.filter(
                deduplication_key="mpesa:ws_CO_TEST_001:confirmed"
            ).count(),
            1,
        )

    def test_success_callback_with_mismatched_metadata_never_credits_wallet(self):
        bad_metadata = [
            {"Name": "Amount", "Value": 999.00},
            {"Name": "MpesaReceiptNumber", "Value": "QAB12CDE34"},
            {"Name": "PhoneNumber", "Value": 254712345678},
        ]

        response = self.post_callback(
            self.callback_payload("0", bad_metadata)
        )

        self.payment.refresh_from_db()
        self.wallet.refresh_from_db()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.payment.status, "UNKNOWN")
        self.assertEqual(self.wallet.status, "PENDING")

    def test_unknown_checkout_id_is_acknowledged_without_wallet_changes(self):
        payload = self.callback_payload("0", self.valid_metadata())
        payload["Body"]["stkCallback"]["CheckoutRequestID"] = "unknown-checkout"

        response = self.post_callback(payload)

        self.wallet.refresh_from_db()
        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.wallet.status, "PENDING")
        self.assertEqual(NotificationMessage.objects.count(), 0)

    def test_unverified_failure_callback_cannot_mark_payment_failed(self):
        # This is a security regression test. The callback body is public input;
        # a failure must be independently confirmed with Daraja before it can
        # move a stored payment into a terminal FAILED state.
        response = self.post_callback(
            self.callback_payload("1032", metadata=None)
        )

        self.payment.refresh_from_db()
        self.wallet.refresh_from_db()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(self.payment.status, "PENDING")
        self.assertEqual(self.wallet.status, "PENDING")
        self.assertEqual(NotificationMessage.objects.count(), 0)
