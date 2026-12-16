
import base64
from datetime import datetime
from zoneinfo import ZoneInfo

import os
from unittest.mock import patch

from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from rest_framework import status

from api.mobility_models import WalletTransaction, MpesaPayment


class MpesaPaymentTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="mpesa_customer",
            password="StrongPass123!"
        )

        self.other_user = User.objects.create_user(
            username="other_customer",
            password="StrongPass123!"
        )

        self.url = "/api/mobility/payments/mpesa/stk/"

        self.client.force_authenticate(self.user)

        self.credentials = {
            "DARAJA_CONSUMER_KEY": "test_consumer",
            "DARAJA_CONSUMER_SECRET": "test_secret",
            "DARAJA_SHORTCODE": "174379",
            "DARAJA_PASSKEY": "test_passkey",
            "DARAJA_CALLBACK_URL": "https://example.com/api/mobility/payments/mpesa/callback/",
            "DARAJA_ENVIRONMENT": "sandbox",
        }

    @patch.dict(os.environ, {}, clear=True)
    def test_unauthenticated_user_cannot_initiate_payment(self):
        self.client.force_authenticate(user=None)

        response = self.client.post(
            self.url,
            {
                "phone_number": "254712345678",
                "amount": 100,
                "idempotency_key": "unauth-test"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    @patch.dict(os.environ, {}, clear=True)
    def test_missing_daraja_configuration_returns_503(self):
        response = self.client.post(
            self.url,
            {
                "phone_number": "254712345678",
                "amount": 100,
                "idempotency_key": "missing-config"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_503_SERVICE_UNAVAILABLE)

    @patch.dict(os.environ, {
        "DARAJA_CONSUMER_KEY": "test_consumer",
        "DARAJA_CONSUMER_SECRET": "test_secret",
        "DARAJA_SHORTCODE": "174379",
        "DARAJA_PASSKEY": "test_passkey",
        "DARAJA_CALLBACK_URL": "https://example.com/callback/",
        "DARAJA_ENVIRONMENT": "sandbox",
    })
    def test_invalid_phone_number_is_rejected(self):
        response = self.client.post(
            self.url,
            {
                "phone_number": "12345",
                "amount": 100,
                "idempotency_key": "invalid-phone"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    @patch.dict(os.environ, {
        "DARAJA_CONSUMER_KEY": "test_consumer",
        "DARAJA_CONSUMER_SECRET": "test_secret",
        "DARAJA_SHORTCODE": "174379",
        "DARAJA_PASSKEY": "test_passkey",
        "DARAJA_CALLBACK_URL": "https://example.com/callback/",
        "DARAJA_ENVIRONMENT": "sandbox",
    })
    def test_decimal_amount_is_rejected(self):
        response = self.client.post(
            self.url,
            {
                "phone_number": "254712345678",
                "amount": "100.50",
                "idempotency_key": "decimal-amount"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    @patch.dict(os.environ, {
        "DARAJA_CONSUMER_KEY": "test_consumer",
        "DARAJA_CONSUMER_SECRET": "test_secret",
        "DARAJA_SHORTCODE": "174379",
        "DARAJA_PASSKEY": "test_passkey",
        "DARAJA_CALLBACK_URL": "https://example.com/callback/",
        "DARAJA_ENVIRONMENT": "sandbox",
    })
    def test_missing_idempotency_key_is_rejected(self):
        response = self.client.post(
            self.url,
            {
                "phone_number": "254712345678",
                "amount": 100
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    @patch.dict(os.environ, {
        "DARAJA_CONSUMER_KEY": "test_consumer",
        "DARAJA_CONSUMER_SECRET": "test_secret",
        "DARAJA_SHORTCODE": "174379",
        "DARAJA_PASSKEY": "test_passkey",
        "DARAJA_CALLBACK_URL": "https://example.com/callback/",
        "DARAJA_ENVIRONMENT": "sandbox",
    })
    def test_amount_above_limit_is_rejected(self):
        response = self.client.post(
            self.url,
            {
                "phone_number": "254712345678",
                "amount": 250001,
                "idempotency_key": "above-limit"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    @patch.dict(os.environ, {
        "DARAJA_CONSUMER_KEY": "test_consumer",
        "DARAJA_CONSUMER_SECRET": "test_secret",
        "DARAJA_SHORTCODE": "174379",
        "DARAJA_PASSKEY": "test_passkey",
        "DARAJA_CALLBACK_URL": "https://example.com/callback/",
        "DARAJA_ENVIRONMENT": "sandbox",
    })
    def test_successful_stk_request_creates_pending_records(self):
        with patch(
            "api.views_mobility.daraja_request",
            side_effect=[
                {"access_token": "test_access_token"},
                {
                    "ResponseCode": "0",
                    "MerchantRequestID": "merchant-test-001",
                    "CheckoutRequestID": "checkout-test-001",
                    "ResponseDescription": "Success"
                }
            ]
        ):
            response = self.client.post(
                self.url,
                {
                    "phone_number": "0712345678",
                    "amount": 100,
                    "idempotency_key": "successful-payment"
                },
                format="json"
            )

        self.assertEqual(response.status_code, status.HTTP_202_ACCEPTED)

        wallet = WalletTransaction.objects.get(
            idempotency_key="successful-payment"
        )

        payment = MpesaPayment.objects.get(
            wallet_transaction=wallet
        )

        self.assertEqual(wallet.user, self.user)
        self.assertEqual(wallet.amount, 100)
        self.assertEqual(wallet.status, "PENDING")
        self.assertEqual(payment.status, "PENDING")
        self.assertEqual(payment.checkout_request_id, "checkout-test-001")
        self.assertEqual(payment.phone_number, "254712345678")

    
    @patch.dict(os.environ, {
        "DARAJA_CONSUMER_KEY": "test_consumer",
        "DARAJA_CONSUMER_SECRET": "test_secret",
        "DARAJA_SHORTCODE": "174379",
        "DARAJA_PASSKEY": "test_passkey",
        "DARAJA_CALLBACK_URL": "https://example.com/callback/",
        "DARAJA_ENVIRONMENT": "sandbox",
    })
    def test_idempotency_key_cannot_expose_another_users_transaction(self):
        WalletTransaction.objects.create(
            user=self.other_user,
            transaction_type="TOPUP",
            amount=100,
            status="PENDING",
            provider="MPESA",
            idempotency_key="another-users-key"
        )

        response = self.client.post(
            self.url,
            {
                "phone_number": "254712345678",
                "amount": 100,
                "idempotency_key": "another-users-key"
            },
            format="json"
        )

        self.assertEqual(response.status_code, status.HTTP_409_CONFLICT)

        self.assertEqual(
            WalletTransaction.objects.filter(
                idempotency_key="another-users-key"
            ).count(),
            1
        )


    def test_stk_push_sends_correct_paybill_request_to_daraja(self):
        fixed_time = datetime(
            2026, 12, 11, 14, 30, 45,
            tzinfo=ZoneInfo("Africa/Nairobi"),
        )
        expected_timestamp = "20261211143045"

        expected_password = base64.b64encode(
            f"174379test_passkey{expected_timestamp}".encode("utf-8")
        ).decode("ascii")

        with (
            patch.dict(os.environ, self.credentials, clear=True),
            patch(
                "api.views_mobility.timezone.localtime",
                return_value=fixed_time,
            ),
            patch(
                "api.views_mobility.daraja_request",
                side_effect=[
                    {"access_token": "test_access_token"},
                    {
                        "ResponseCode": "0",
                        "MerchantRequestID": "merchant-contract-001",
                        "CheckoutRequestID": "checkout-contract-001",
                        "ResponseDescription": "Success",
                    },
                ],
            ) as mock_request,
        ):
            response = self.client.post(
                self.url,
                {
                    "phone_number": "0712345678",
                    "amount": 100,
                    "idempotency_key": "paybill-contract-test",
                },
                format="json",
            )

        self.assertEqual(response.status_code, status.HTTP_202_ACCEPTED)
        self.assertEqual(mock_request.call_count, 2)

        # Verify OAuth request.
        oauth_call = mock_request.call_args_list[0]
        self.assertEqual(
            oauth_call.args[0],
            "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
        )
        self.assertEqual(
            oauth_call.kwargs["headers"]["Authorization"],
            "Basic " + base64.b64encode(
                b"test_consumer:test_secret"
            ).decode("ascii"),
        )

        # Verify STK Push request.
        stk_call = mock_request.call_args_list[1]
        self.assertEqual(
            stk_call.args[0],
            "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
        )

        payload = stk_call.args[1]

        self.assertEqual(
            payload,
            {
                "BusinessShortCode": "174379",
                "Password": expected_password,
                "Timestamp": expected_timestamp,
                "TransactionType": "CustomerPayBillOnline",
                "Amount": 100,
                "PartyA": "254712345678",
                "PartyB": "174379",
                "PhoneNumber": "254712345678",
                "CallBackURL": self.credentials["DARAJA_CALLBACK_URL"],
                "AccountReference": "MotoInterop",
                "TransactionDesc": "MotoInterop wallet top-up",
            },
        )

        self.assertEqual(
            stk_call.args[2]["Authorization"],
            "Bearer test_access_token",
        )


    @patch.dict(os.environ, {
        "DARAJA_CONSUMER_KEY": "test_consumer",
        "DARAJA_CONSUMER_SECRET": "test_secret",
        "DARAJA_SHORTCODE": "174379",
        "DARAJA_PASSKEY": "test_passkey",
        "DARAJA_CALLBACK_URL": "https://example.com/callback/",
        "DARAJA_ENVIRONMENT": "sandbox",
    })
    def test_definite_daraja_rejection_marks_payment_failed(self):
        with patch(
            "api.views_mobility.daraja_request",
            side_effect=[
                {"access_token": "test_access_token"},
                {
                    "ResponseCode": "1",
                    "ResponseDescription": "Rejected",
                },
            ],
        ):
            response = self.client.post(
                self.url,
                {
                    "phone_number": "0712345678",
                    "amount": 100,
                    "idempotency_key": "definite-rejection",
                },
                format="json",
            )

        wallet = WalletTransaction.objects.get(
            idempotency_key="definite-rejection"
        )
        payment = MpesaPayment.objects.get(wallet_transaction=wallet)

        self.assertEqual(response.status_code, status.HTTP_502_BAD_GATEWAY)
        self.assertEqual(payment.status, "FAILED")
        self.assertEqual(wallet.status, "FAILED")

    @patch.dict(os.environ, {
        "DARAJA_CONSUMER_KEY": "test_consumer",
        "DARAJA_CONSUMER_SECRET": "test_secret",
        "DARAJA_SHORTCODE": "174379",
        "DARAJA_PASSKEY": "test_passkey",
        "DARAJA_CALLBACK_URL": "https://example.com/callback/",
        "DARAJA_ENVIRONMENT": "sandbox",
    })
    def test_network_failure_keeps_payment_unknown(self):
        with patch(
            "api.views_mobility.daraja_request",
            side_effect=[
                {"access_token": "test_access_token"},
                TimeoutError("Simulated network timeout"),
            ],
        ):
            response = self.client.post(
                self.url,
                {
                    "phone_number": "0712345678",
                    "amount": 100,
                    "idempotency_key": "network-timeout",
                },
                format="json",
            )

        wallet = WalletTransaction.objects.get(
            idempotency_key="network-timeout"
        )
        payment = MpesaPayment.objects.get(wallet_transaction=wallet)

        self.assertEqual(response.status_code, status.HTTP_502_BAD_GATEWAY)
        self.assertEqual(payment.status, "UNKNOWN")
        self.assertEqual(wallet.status, "PENDING")
       