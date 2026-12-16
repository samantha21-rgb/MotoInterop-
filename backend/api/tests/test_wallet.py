from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIRequestFactory, force_authenticate
from django.test import TestCase

from api.mobility_models import WalletTransaction
from api.views_mobility import WalletView


class WalletViewTests(TestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="wallet-test-user",
            email="wallet-test@example.com",
            password="test-password-123",
        )
        self.factory = APIRequestFactory()

    def create_transaction(
        self,
        transaction_type,
        amount,
        status="CONFIRMED",
        created_at=None,
    ):
        transaction = WalletTransaction.objects.create(
            user=self.user,
            transaction_type=transaction_type,
            amount=Decimal(str(amount)),
            status=status,
            provider="TEST",
        )
        if created_at is not None:
            WalletTransaction.objects.filter(pk=transaction.pk).update(
                created_at=created_at
            )
        return transaction

    def get_wallet_response(self):
        request = self.factory.get("/api/mobility/wallet/")
        force_authenticate(request, user=self.user)
        return WalletView.as_view()(request)

    def test_confirmed_transaction_types_calculate_correct_balance(self):
        self.create_transaction("TOPUP", "1000.00")
        self.create_transaction("REFUND", "100.00")
        self.create_transaction("PAYMENT", "250.00")
        self.create_transaction("PAYOUT", "50.00")

        response = self.get_wallet_response()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["currency"], "KES")
        self.assertEqual(response.data["balance"], Decimal("800.00"))

    def test_pending_failed_and_reversed_transactions_do_not_change_balance(self):
        self.create_transaction("TOPUP", "500.00", status="CONFIRMED")
        self.create_transaction("TOPUP", "300.00", status="PENDING")
        self.create_transaction("REFUND", "100.00", status="FAILED")
        self.create_transaction("PAYMENT", "50.00", status="REVERSED")

        response = self.get_wallet_response()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["balance"], Decimal("500.00"))

    def test_old_confirmed_transaction_counts_outside_latest_100_history(self):
        old_time = timezone.now() - timedelta(days=30)
        old_transaction = self.create_transaction(
            "TOPUP",
            "750.00",
            status="CONFIRMED",
            created_at=old_time,
        )

        for index in range(100):
            self.create_transaction(
                "PAYMENT",
                "1.00",
                status="FAILED",
                created_at=old_time + timedelta(minutes=index + 1),
            )

        response = self.get_wallet_response()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["balance"], Decimal("750.00"))
        self.assertEqual(len(response.data["transactions"]), 100)

        history_references = {
            item["reference"] for item in response.data["transactions"]
        }
        self.assertNotIn(old_transaction.reference, history_references)

    def test_wallet_history_is_limited_to_latest_100_transactions(self):
        for index in range(105):
            self.create_transaction(
                "TOPUP",
                "1.00",
                status="CONFIRMED",
                created_at=timezone.now() + timedelta(seconds=index),
            )

        response = self.get_wallet_response()

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data["transactions"]), 100)
        self.assertEqual(response.data["balance"], Decimal("105.00"))

    def test_unauthenticated_user_cannot_access_wallet(self):
        request = self.factory.get("/api/mobility/wallet/")

        response = WalletView.as_view()(request)

        self.assertIn(response.status_code, (401, 403))
