import hashlib
import hmac
import json
import os

from unittest.mock import patch

from api.mobility_models import WhatsAppInboundMessage

from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from api.account_models import UserAccount
from api.mobility_models import WhatsAppInboundMessage


User = get_user_model()


class WhatsAppWebhookTests(APITestCase):

    def setUp(self):
        self.url = "/api/webhooks/whatsapp/"
        self.app_secret = "test-meta-app-secret"
        self.verify_token = "test-webhook-token"

        self.user = User.objects.create_user(
            username="whatsapp_test_user",
            email="whatsapp@example.com",
            password="StrongPass123!",
        )

        self.account = UserAccount.objects.create(
            user=self.user,
            role="ENGINEER",
            phone_number="0712345678",
        )

        self.payload = {
            "object": "whatsapp_business_account",
            "entry": [
                {
                    "id": "1566648735282939",
                    "changes": [
                        {
                            "field": "messages",
                            "value": {
                                "messaging_product": "whatsapp",
                                "metadata": {
                                    "phone_number_id": "1583758648144599",
                                },
                                "contacts": [
                                    {
                                        "profile": {
                                            "name": "Test WhatsApp User"
                                        },
                                        "wa_id": "254712345678",
                                    }
                                ],
                                "messages": [
                                    {
                                        "from": "254712345678",
                                        "id": "wamid.test-message-001",
                                        "timestamp": "1798701761",
                                        "type": "text",
                                        "text": {
                                            "body": "Hello MotoInterop"
                                        },
                                    }
                                ],
                            },
                        }
                    ],
                }
            ],
        }

    def post_signed_payload(self, payload=None, valid_signature=True):
        body = json.dumps(
            payload if payload is not None else self.payload,
            separators=(",", ":"),
        )

        digest = hmac.new(
            self.app_secret.encode(),
            body.encode(),
            hashlib.sha256,
        ).hexdigest()

        signature = f"sha256={digest}"

        if not valid_signature:
            signature = "sha256=invalid-signature"

        with patch.dict(
            os.environ,
            {"META_APP_SECRET": self.app_secret},
        ):
            return self.client.generic(
                "POST",
                self.url,
                body,
                content_type="application/json",
                HTTP_X_HUB_SIGNATURE_256=signature,
            )

    def test_meta_webhook_verification_challenge(self):
        with patch.dict(
            os.environ,
            {"META_WEBHOOK_VERIFY_TOKEN": self.verify_token},
        ):
            response = self.client.get(
                self.url,
                {
                    "hub.mode": "subscribe",
                    "hub.verify_token": self.verify_token,
                    "hub.challenge": "challenge-12345",
                },
            )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.content.decode(), "challenge-12345")

    def test_invalid_webhook_verification_token_is_rejected(self):
        with patch.dict(
            os.environ,
            {"META_WEBHOOK_VERIFY_TOKEN": self.verify_token},
        ):
            response = self.client.get(
                self.url,
                {
                    "hub.mode": "subscribe",
                    "hub.verify_token": "wrong-token",
                    "hub.challenge": "challenge-12345",
                },
            )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_invalid_post_signature_is_rejected(self):
        response = self.post_signed_payload(valid_signature=False)

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(
            WhatsAppInboundMessage.objects.count(),
            0,
        )

    def test_valid_incoming_message_is_saved(self):
        response = self.post_signed_payload()

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(
            response.data["status"],
            "received",
        )

        message = WhatsAppInboundMessage.objects.get(
            provider_message_id="wamid.test-message-001"
        )

        self.assertEqual(message.sender_wa_id, "254712345678")
        self.assertEqual(message.sender_name, "Test WhatsApp User")
        self.assertEqual(message.phone_number_id, "1583758648144599")
        self.assertEqual(message.message_type, "TEXT")
        self.assertEqual(message.text_body, "Hello MotoInterop")
        self.assertEqual(message.user, self.user)

    def test_duplicate_message_is_not_saved_twice(self):
        first_response = self.post_signed_payload()
        second_response = self.post_signed_payload()

        self.assertEqual(first_response.status_code, status.HTTP_200_OK)
        self.assertEqual(second_response.status_code, status.HTTP_200_OK)

        self.assertEqual(
            WhatsAppInboundMessage.objects.filter(
                provider_message_id="wamid.test-message-001"
            ).count(),
            1,
        )

class WhatsAppInboxTests(APITestCase):

    def setUp(self):
        self.user = User.objects.create_user(
            username="inbox_owner",
            email="inbox@example.com",
            password="StrongPass123!",
        )

        self.other_user = User.objects.create_user(
            username="inbox_other",
            email="otherinbox@example.com",
            password="StrongPass123!",
        )

        self.account = UserAccount.objects.create(
            user=self.user,
            role="ENGINEER",
            phone_number="0712345678",
        )

        self.message = WhatsAppInboundMessage.objects.create(
            provider_message_id="wamid.inbox-001",
            sender_wa_id="254712345678",
            sender_name="Test Contact",
            phone_number_id="1583758648144599",
            message_type="TEXT",
            text_body="Hello MotoInterop",
            user=self.user,
        )

        WhatsAppInboundMessage.objects.create(
            provider_message_id="wamid.inbox-002",
            sender_wa_id="254700000000",
            text_body="Another user's message",
            user=self.other_user,
        )

        self.url = "/api/mobility/whatsapp/inbox/"

    def test_user_can_retrieve_own_inbox(self):
        self.client.force_authenticate(self.user)

        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["messages"][0]["text"],
            "Hello MotoInterop",
        )

    def test_user_cannot_see_another_users_messages(self):
        self.client.force_authenticate(self.other_user)

        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["count"], 1)
        self.assertEqual(
            response.data["messages"][0]["text"],
            "Another user's message",
        )

    def test_unauthenticated_user_cannot_access_inbox(self):
        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED,
        )
