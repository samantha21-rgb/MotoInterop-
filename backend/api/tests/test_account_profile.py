from django.contrib.auth import get_user_model

from rest_framework import status
from rest_framework.test import APITestCase

from api.account_models import UserAccount


User = get_user_model()


class AccountProfileAPITests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="profile_test_user",
            email="profile@example.com",
            password="StrongPass123!",
            first_name="Test",
            last_name="User",
        )

        self.account = UserAccount.objects.create(
            user=self.user,
            role="ENGINEER",
            account_type="INDIVIDUAL",
            phone_number="0712345678",
        )

        self.client.force_authenticate(self.user)
        self.url = "/api/auth/me/"

    def test_user_can_retrieve_own_profile(self):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["username"], "profile_test_user")
        self.assertEqual(response.data["phone_number"], "0712345678")

    def test_user_can_update_personal_details(self):
        response = self.client.patch(
            self.url,
            {
                "first_name": "Updated",
                "last_name": "Account",
                "phone_number": "0723456789",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.user.refresh_from_db()
        self.account.refresh_from_db()

        self.assertEqual(self.user.first_name, "Updated")
        self.assertEqual(self.user.last_name, "Account")
        self.assertEqual(self.account.phone_number, "0723456789")

    def test_user_can_update_profile_data(self):
        profile_data = {
            "specialisation": "Electric mobility engineering",
            "experience": "Intermediate",
        }

        response = self.client.patch(
            self.url,
            {
                "profile_data": profile_data,
                "stakeholder_categories": ["ENGINEERING"],
                "service_preferences": ["COMPATIBILITY_TESTING"],
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.account.refresh_from_db()

        self.assertEqual(self.account.profile_data, profile_data)
        self.assertEqual(
            self.account.stakeholder_categories,
            ["ENGINEERING"],
        )
        self.assertEqual(
            self.account.service_preferences,
            ["COMPATIBILITY_TESTING"],
        )

    def test_user_cannot_change_role_or_verification_status(self):
        response = self.client.patch(
            self.url,
            {
                "role": "PLATFORM_ADMIN",
                "is_verified": True,
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        self.account.refresh_from_db()

        self.assertEqual(self.account.role, "ENGINEER")
        self.assertFalse(self.account.is_verified)

    def test_invalid_email_is_rejected(self):
        response = self.client.patch(
            self.url,
            {"email": "not-an-email"},
            format="json",
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST,
        )

        self.user.refresh_from_db()
        self.assertEqual(self.user.email, "profile@example.com")
