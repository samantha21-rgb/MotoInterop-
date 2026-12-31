
import uuid
from django.conf import settings
from django.db import models
from django.utils import timezone


def mobility_ref(prefix):
    return f"{prefix}-{uuid.uuid4().hex[:12].upper()}"

def booking_ref(): return mobility_ref("MBK")
def support_ref(): return mobility_ref("SUP")
def wallet_ref(): return mobility_ref("WTX")


class MobilityStation(models.Model):
    STATION_TYPES = [("CHARGING", "Charging"), ("SWAP", "Battery swap"), ("BOTH", "Charging and swap")]
    name = models.CharField(max_length=160)
    station_type = models.CharField(max_length=12, choices=STATION_TYPES, default="BOTH")
    address = models.CharField(max_length=255, blank=True)
    latitude = models.DecimalField(max_digits=10, decimal_places=7)
    longitude = models.DecimalField(max_digits=10, decimal_places=7)
    operator = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="mobility_stations")
    is_verified = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    available_slots = models.PositiveIntegerField(default=0)
    price_per_kwh = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


class DriverProfile(models.Model):
    STATUS = [("PENDING", "Pending"), ("APPROVED", "Approved"), ("SUSPENDED", "Suspended")]
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="mobility_driver_profile")
    phone_number = models.CharField(max_length=24)
    display_name = models.CharField(max_length=120, blank=True)
    motorcycle_registration = models.CharField(max_length=40, blank=True)
    motorcycle_model = models.CharField(max_length=120, blank=True)
    verification_status = models.CharField(max_length=12, choices=STATUS, default="PENDING")
    is_online = models.BooleanField(default=False)
    is_available = models.BooleanField(default=False)
    last_latitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    last_longitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    last_location_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


class MobilityBooking(models.Model):
    TYPES = [("RIDE", "Ride"), ("DELIVERY", "Delivery"), ("BIKE_DELIVERY", "Motorcycle delivery")]
    STATUSES = [
        ("REQUESTED", "Requested"), ("ACCEPTED", "Accepted"), ("DRIVER_ARRIVING", "Driver arriving"),
        ("ARRIVED", "Driver arrived"), ("IN_PROGRESS", "In progress"), ("COMPLETED", "Completed"),
        ("CANCELLED", "Cancelled"),
    ]
    reference = models.CharField(max_length=32, unique=True, default=booking_ref)
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="mobility_customer_bookings")
    driver = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="mobility_driver_bookings", null=True, blank=True)
    booking_type = models.CharField(max_length=16, choices=TYPES, default="RIDE")
    status = models.CharField(max_length=20, choices=STATUSES, default="REQUESTED")
    pickup_label = models.CharField(max_length=255)
    pickup_latitude = models.DecimalField(max_digits=10, decimal_places=7)
    pickup_longitude = models.DecimalField(max_digits=10, decimal_places=7)
    destination_label = models.CharField(max_length=255)
    destination_latitude = models.DecimalField(max_digits=10, decimal_places=7)
    destination_longitude = models.DecimalField(max_digits=10, decimal_places=7)
    scheduled_for = models.DateTimeField(null=True, blank=True)
    ride_category = models.CharField(max_length=32, default="E_MOTO")
    payment_method = models.CharField(max_length=20, default="MPESA")
    passenger_count = models.PositiveSmallIntegerField(default=1)
    book_for_other = models.BooleanField(default=False)
    passenger_name = models.CharField(max_length=120, blank=True)
    passenger_phone = models.CharField(max_length=24, blank=True)
    ride_notes = models.TextField(blank=True)
    estimated_distance_km = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    estimated_fare = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    final_fare = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    pickup_otp_hash = models.CharField(max_length=128, blank=True)
    completion_otp_hash = models.CharField(max_length=128, blank=True)
    otp_expires_at = models.DateTimeField(null=True, blank=True)
    accepted_at = models.DateTimeField(null=True, blank=True)
    started_at = models.DateTimeField(null=True, blank=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


class TripRating(models.Model):
    booking = models.OneToOneField(MobilityBooking, on_delete=models.CASCADE, related_name="passenger_rating")
    customer = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="mobility_trip_ratings")
    score = models.PositiveSmallIntegerField()
    feedback = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]


class DriverLocationPing(models.Model):
    driver = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="mobility_location_pings")
    booking = models.ForeignKey(MobilityBooking, on_delete=models.CASCADE, related_name="location_pings")
    latitude = models.DecimalField(max_digits=10, decimal_places=7)
    longitude = models.DecimalField(max_digits=10, decimal_places=7)
    heading = models.DecimalField(max_digits=6, decimal_places=2, null=True, blank=True)
    speed_kph = models.DecimalField(max_digits=7, decimal_places=2, null=True, blank=True)
    recorded_at = models.DateTimeField(default=timezone.now)


class OTPChallenge(models.Model):
    PURPOSES = [("PHONE_VERIFY", "Phone verification"), ("PICKUP", "Pickup"), ("COMPLETION", "Trip completion"), ("LOGIN", "Login")]
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="mobility_otp_challenges")
    phone_number = models.CharField(max_length=24)
    purpose = models.CharField(max_length=20, choices=PURPOSES)
    code_hash = models.CharField(max_length=128)
    expires_at = models.DateTimeField()
    attempts = models.PositiveSmallIntegerField(default=0)
    consumed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)



class NotificationMessage(models.Model):
    CHANNELS = [
        ("SMS", "SMS"),
        ("EMAIL", "Email"),
        ("WHATSAPP", "WhatsApp"),
        ("IN_APP", "In-app")
    ]
    STATUSES = [
        ("QUEUED", "Queued"),
        ("SENT", "Sent to provider"),
        ("DELIVERED", "Delivered"),
        ("FAILED", "Failed"),
        ("REJECTED", "Rejected"),
        ("EXPIRED", "Expired"),
        ("BLACKLISTED", "Blacklisted"),
        ("DEMO", "Demo only"),
    ]

    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="mobility_notifications"
    )
    channel = models.CharField(max_length=12, choices=CHANNELS)
    subject = models.CharField(max_length=180, blank=True)
    body = models.TextField()
    status = models.CharField(
    max_length=12,
    choices=STATUSES,
    default="QUEUED",
)
    provider_reference = models.CharField(max_length=160, blank=True)

    deduplication_key = models.CharField(
        max_length=160,
        unique=True,
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)

class WhatsAppInboundMessage(models.Model):
    MESSAGE_TYPES = [
        ("TEXT", "Text"),
        ("IMAGE", "Image"),
        ("VIDEO", "Video"),
        ("AUDIO", "Audio"),
        ("DOCUMENT", "Document"),
        ("LOCATION", "Location"),
        ("CONTACTS", "Contacts"),
        ("INTERACTIVE", "Interactive"),
        ("OTHER", "Other"),
    ]

    provider_message_id = models.CharField(
        max_length=255,
        unique=True,
    )

    sender_wa_id = models.CharField(
        max_length=32,
        db_index=True,
    )

    sender_name = models.CharField(
        max_length=255,
        blank=True,
    )

    phone_number_id = models.CharField(
        max_length=64,
        blank=True,
    )

    message_type = models.CharField(
        max_length=32,
        choices=MESSAGE_TYPES,
        default="OTHER",
    )

    text_body = models.TextField(blank=True)

    media_id = models.CharField(
        max_length=255,
        blank=True,
    )

    provider_timestamp = models.DateTimeField(
        null=True,
        blank=True,
    )

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="whatsapp_inbound_messages",
    )

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.sender_wa_id} - {self.message_type}"

class SupportTicket(models.Model):
    CATEGORIES = [("ACCOUNT", "Account"), ("PAYMENT", "Payment"), ("RIDE", "Ride or delivery"), ("STATION", "Station"), ("SAFETY", "Safety or emergency"), ("TECHNICAL", "Technical")]
    STATUSES = [("OPEN", "Open"), ("IN_PROGRESS", "In progress"), ("RESOLVED", "Resolved"), ("CLOSED", "Closed")]
    reference = models.CharField(max_length=32, unique=True, default=support_ref)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="mobility_support_tickets")
    category = models.CharField(max_length=12, choices=CATEGORIES, default="ACCOUNT")
    subject = models.CharField(max_length=180)
    description = models.TextField()
    status = models.CharField(max_length=12, choices=STATUSES, default="OPEN")
    emergency = models.BooleanField(default=False)
    latitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    longitude = models.DecimalField(max_digits=10, decimal_places=7, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


class WalletTransaction(models.Model):
    TYPES = [("TOPUP", "Top up"), ("PAYMENT", "Payment"), ("REFUND", "Refund"), ("PAYOUT", "Payout")]
    STATUSES = [("PENDING", "Pending"), ("CONFIRMED", "Confirmed"), ("FAILED", "Failed"), ("REVERSED", "Reversed")]
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="mobility_wallet_transactions")
    reference = models.CharField(max_length=64, unique=True, default=wallet_ref)
    transaction_type = models.CharField(max_length=12, choices=TYPES)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=3, default="KES")
    status = models.CharField(max_length=12, choices=STATUSES, default="PENDING")
    provider = models.CharField(max_length=30, default="MPESA")
    provider_reference = models.CharField(max_length=120, blank=True)
    idempotency_key = models.CharField(max_length=100, unique=True, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)


class MpesaPayment(models.Model):
    STATUS=[("INITIATED","Initiated"),("PENDING","Pending"),("CONFIRMED","Confirmed"),("FAILED","Failed"),("UNKNOWN","Unknown")]
    wallet_transaction=models.OneToOneField(WalletTransaction,on_delete=models.PROTECT,related_name="mpesa_payment")
    user=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.PROTECT,related_name="mpesa_payments")
    phone_number=models.CharField(max_length=24)
    amount=models.DecimalField(max_digits=12,decimal_places=2)
    merchant_request_id=models.CharField(max_length=120,blank=True)
    checkout_request_id=models.CharField(max_length=120,blank=True,unique=True,null=True)
    status=models.CharField(max_length=12,choices=STATUS,default="INITIATED")
    result_code=models.CharField(max_length=20,blank=True)
    result_description=models.CharField(max_length=255,blank=True)
    mpesa_receipt_number=models.CharField(max_length=40,blank=True)
    callback_payload=models.JSONField(default=dict,blank=True)
    created_at=models.DateTimeField(auto_now_add=True)
    updated_at=models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["mpesa_receipt_number"],
                condition=~models.Q(mpesa_receipt_number=""),
                name="unique_nonempty_mpesa_receipt"
            )
        ]
