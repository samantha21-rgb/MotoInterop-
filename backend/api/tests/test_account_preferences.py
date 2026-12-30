from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from api.account_models import UserAccount


User = get_user_model()


class AccountPreferencesTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="preferences_test_user",
            email="preferences@example.com",
            password="StrongPass123!",
        )

        self.account = UserAccount.objects.create(
            user=self.user,
            role="ENGINEER",
        )

        self.client.force_authenticate(self.user)

        self.url = "/api/mobility/notifications/preferences/"

    def test_user_can_retrieve_notification_preferences(self):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["sms_opt_in"], False)
        self.assertEqual(response.data["email_opt_in"], False)
        self.assertEqual(response.data["whatsapp_opt_in"], False)

    def test_user_can_update_all_notification_preferences(self):
        response = self.client.patch(
            self.url,
            {
                "sms_opt_in": True,
                "email_opt_in": True,
                "whatsapp_opt_in": False,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.account.refresh_from_db()

        self.assertTrue(self.account.sms_opt_in)
        self.assertTrue(self.account.email_opt_in)
        self.assertFalse(self.account.whatsapp_opt_in)

    def test_partial_update_preserves_other_preferences(self):
        self.account.sms_opt_in = True
        self.account.email_opt_in = True
        self.account.whatsapp_opt_in = False
        self.account.save()

        response = self.client.patch(
            self.url,
            {"sms_opt_in": False},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.account.refresh_from_db()

        self.assertFalse(self.account.sms_opt_in)
        self.assertTrue(self.account.email_opt_in)
        self.assertFalse(self.account.whatsapp_opt_in)

    def test_string_boolean_values_are_rejected(self):
        response = self.client.patch(
            self.url,
            {"sms_opt_in": "false"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.account.refresh_from_db()
        self.assertFalse(self.account.sms_opt_in)

    def test_invalid_preference_prevents_partial_write(self):
        response = self.client.patch(
            self.url,
            {
                "sms_opt_in": True,
                "email_opt_in": "false",
            },
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.account.refresh_from_db()

        self.assertFalse(self.account.sms_opt_in)
        self.assertFalse(self.account.email_opt_in)
