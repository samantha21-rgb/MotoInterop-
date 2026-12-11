
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def test_mobility_api_routes_exist():
    urls = read("backend/api/urls.py")
    for route in [
        'mobility/bookings/', 'mobility/driver-profile/', 'mobility/stations/',
        'mobility/otp/request/', 'mobility/otp/verify/', 'mobility/support/',
        'mobility/payments/mpesa/stk/', 'mobility/payments/mpesa/callback/',
        'mobility/marketplace/', 'mobility/finance/offers/', 'mobility/finance/applications/',
        'mobility/battery-passports/', 'mobility/service-records/', 'mobility/admin/overview/',
    ]:
        assert route in urls


def test_otp_code_is_hashed_and_not_returned():
    source = read("backend/api/views_mobility.py")
    assert "make_password(code)" in source
    assert "check_password(code,challenge.code_hash)" in source
    assert '"code":code' not in source
    assert "expires_at=timezone.now()+timedelta(minutes=5)" in source


def test_live_location_is_booking_scoped():
    source = read("backend/api/views_mobility.py")
    assert "MobilityBooking.objects.get(pk=booking_id,driver=request.user" in source
    assert "request.user.id not in [booking.customer_id,booking.driver_id]" in source


def test_wallet_requires_daraja_callback_for_confirmation():
    source = read("backend/api/views_mobility.py")
    assert "DARAJA_CALLBACK_URL" in source
    assert 'wallet.status="CONFIRMED"' in source
    assert "stkpushquery" in source
    assert 'wallet.status="PENDING"' in source


def test_registration_persists_stakeholder_preferences():
    source = read("backend/api/views.py")
    assert "stakeholder_categories=request.data.get" in source
    assert "service_preferences=request.data.get" in source
