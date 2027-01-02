from pathlib import Path

path = Path("frontend/src/App.jsx")
source = path.read_text(encoding="utf-8-sig")

replacements = {
    "Africa's Talking adapter; sandbox credentials required":
    "HashSMS adapter integrated; API connection verified; live delivery requires wallet funding and an end-to-end send test.",

    "Meta Cloud API template and opt-in required":
    "Real inbound messages verified, stored and linked to user accounts; outbound business-initiated messaging remains restricted by Meta account and verification requirements.",
}

for old, new in replacements.items():
    count = source.count(old)
    if count != 1:
        raise SystemExit(
            f"Patch aborted: expected one occurrence of {old!r}, found {count}. "
            "No changes written."
        )

for old, new in replacements.items():
    source = source.replace(old, new, 1)

path.write_text(source, encoding="utf-8")
print("Communication Centre updated successfully.")
print("SMS: HashSMS integration reflected.")
print("WhatsApp: Verified inbound capability and outbound restriction reflected.")
