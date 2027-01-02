from pathlib import Path

path = Path("../backend/api/views_mobility.py")
source = path.read_text(encoding="utf-8-sig")

changes = [
(
'''        with transaction.atomic():
            for entry in payload.get("entry", []):
                for change in entry.get("changes", []):''',
'''        expected_waba_id = os.getenv(
            "META_WHATSAPP_BUSINESS_ACCOUNT_ID", ""
        )
        expected_phone_number_id = os.getenv(
            "META_WHATSAPP_PHONE_NUMBER_ID", ""
        )

        if not expected_waba_id or not expected_phone_number_id:
            return Response(
                {"detail": "WhatsApp account scope is not configured."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        with transaction.atomic():
            for entry in payload.get("entry", []):
                if str(entry.get("id", "")) != expected_waba_id:
                    continue

                for change in entry.get("changes", []):'''
),
(
'''                    phone_number_id = metadata.get(
                        "phone_number_id", ""
                    )

                    contacts = {''',
'''                    phone_number_id = metadata.get(
                        "phone_number_id", ""
                    )

                    if str(phone_number_id) != expected_phone_number_id:
                        continue

                    contacts = {'''
)
]

for old, new in changes:
    count = source.count(old)
    if count != 1:
        raise SystemExit(
            f"Patch aborted: expected one occurrence, found {count}. "
            "No changes were written."
        )

for old, new in changes:
    source = source.replace(old, new, 1)

path.write_text(source, encoding="utf-8")
print("WhatsApp account-scope validation added.")
print("Expected WABA ID is now enforced.")
print("Expected phone-number ID is now enforced.")
