
import hashlib,  hmac, secrets, urllib.parse, urllib.request, urllib.error, base64, json, os
from datetime import timedelta, datetime, timezone as dt_timezone
from django.http import HttpResponse
from .account_models import UserAccount
from decimal import Decimal
from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import transaction, IntegrityError
from django.contrib.auth.hashers import make_password, check_password
from django.core.mail import send_mail
from django.utils import timezone
from rest_framework import serializers, status
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.throttling import UserRateThrottle
from .mobility_models import (MobilityStation, DriverProfile, MobilityBooking, DriverLocationPing,
                                 OTPChallenge, WhatsAppInboundMessage, NotificationMessage, SupportTicket, WalletTransaction, MpesaPayment, TripRating)



def normalize_kenyan_phone(phone):
    digits = "".join(
        character for character in str(phone)
        if character.isdigit()
    )

    if len(digits) == 10 and digits.startswith(("07", "01")):
        digits = "254" + digits[1:]

    if (
        len(digits) != 12
        or not digits.startswith(("2547", "2541"))
    ):
        raise ValueError("A valid Kenyan mobile number is required.")

    return digits


def deliver_sms(phone, message):
    api_key = os.getenv("HASHBACK_SMS_API_KEY", "").strip()

    if not api_key:
        raise RuntimeError("HashBack SMS API key is not configured.")

    base_url = os.getenv(
        "HASHBACK_SMS_API_URL",
        "https://api.hashback.co.ke",
    ).rstrip("/")

    url = f"{base_url}/sms/send"

    recipient = normalize_kenyan_phone(phone)

    payload = {
        "to": recipient,
        "message": str(message),
    }

    # Only specify a sender when an approved custom sender is configured.
    sender_id = os.getenv("HASHBACK_SMS_SENDER_ID", "").strip()

    if sender_id:
        payload["sender_id"] = sender_id

    request = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "Accept": "application/json",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            result = json.loads(
                response.read().decode("utf-8")
            )

            if response.status not in (200, 201):
                raise RuntimeError("HashBack SMS request was not accepted.")

    except urllib.error.HTTPError as error:
        error_body = error.read().decode("utf-8", "replace")
        raise RuntimeError(
            f"HashBack SMS rejected the request: HTTP {error.code}. "
            f"{error_body[:500]}"
        ) from error

    except urllib.error.URLError as error:
        raise RuntimeError(
            "Could not connect to HashBack SMS."
        ) from error

    if not result.get("success") or not result.get("id"):
        raise RuntimeError(
            result.get("message", "HashBack did not accept the SMS.")
        )

    return result


def get_sms_delivery_status(message_id):
    api_key = os.getenv("HASHBACK_SMS_API_KEY", "").strip()

    if not api_key:
        raise RuntimeError("HashBack SMS API key is not configured.")

    if not message_id:
        raise ValueError("A provider message ID is required.")

    base_url = os.getenv(
        "HASHBACK_SMS_API_URL",
        "https://api.hashback.co.ke",
    ).rstrip("/")

    query = urllib.parse.urlencode({"id": message_id})

    url = f"{base_url}/sms/status?{query}"

    request = urllib.request.Request(
        url,
        headers={
            "Authorization": f"Bearer {api_key}",
            "Accept": "application/json",
        },
        method="GET",
    )

    try:
        with urllib.request.urlopen(request, timeout=20) as response:
            result = json.loads(
                response.read().decode("utf-8")
            )

            if response.status != 200:
                raise RuntimeError(
                    "HashBack status lookup failed."
                )

            return result

    except urllib.error.HTTPError as error:
        error_body = error.read().decode("utf-8", "replace")
        raise RuntimeError(
            f"HashBack status lookup failed: HTTP {error.code}. "
            f"{error_body[:500]}"
        ) from error

    except urllib.error.URLError as error:
        raise RuntimeError(
            "Could not connect to HashBack status service."
        ) from error


class OTPThrottle(UserRateThrottle):
    rate = "10/hour"


class DriverProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = DriverProfile
        fields = ["id","phone_number","display_name","motorcycle_registration","motorcycle_model",
                  "verification_status","is_online","is_available","last_latitude","last_longitude","last_location_at"]
        read_only_fields = ["id","verification_status","last_latitude","last_longitude","last_location_at"]


class StationSerializer(serializers.ModelSerializer):
    class Meta:
        model = MobilityStation
        fields = ["id","name","station_type","address","latitude","longitude","is_verified",
                  "is_active","available_slots","price_per_kwh","created_at"]
        read_only_fields = ["id","is_verified","created_at"]


class BookingSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source="customer.username", read_only=True)
    driver_name = serializers.CharField(source="driver.username", read_only=True, allow_null=True)
    driver_phone = serializers.SerializerMethodField()
    customer_phone = serializers.SerializerMethodField()
    class Meta:
        model = MobilityBooking
        fields = ["id","reference","customer","customer_name","customer_phone","driver","driver_name","driver_phone","booking_type",
                  "status","pickup_label","pickup_latitude","pickup_longitude","destination_label",
                  "destination_latitude","destination_longitude","scheduled_for","ride_category","payment_method","passenger_count",
                  "book_for_other","passenger_name","passenger_phone","ride_notes","estimated_distance_km","estimated_fare",
                  "final_fare","accepted_at","started_at","completed_at","created_at","updated_at"]
        read_only_fields = ["id","reference","customer","driver","status","accepted_at","started_at","completed_at","created_at","updated_at"]
    def get_driver_phone(self,obj):
        profile = getattr(obj.driver, "mobility_driver_profile", None) if obj.driver_id else None
        return profile.phone_number if profile else None
    def get_customer_phone(self,obj):
        request=self.context.get("request")
        if not request or request.user.id not in [obj.customer_id,obj.driver_id] and not request.user.is_staff:
            return None
        account=getattr(obj.customer,"motointerop_account",None)
        return account.phone_number if account else None


class MobilityOverviewView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        return Response({
            "my_bookings": MobilityBooking.objects.filter(customer=request.user).count(),
            "driver_profile": DriverProfileSerializer(getattr(request.user,"mobility_driver_profile",None)).data if hasattr(request.user,"mobility_driver_profile") else None,
            "open_support": SupportTicket.objects.filter(user=request.user,status__in=["OPEN","IN_PROGRESS"]).count(),
            "stations": MobilityStation.objects.filter(is_active=True).count(),
        })


class StationListCreateView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        qs=MobilityStation.objects.filter(is_active=True)
        if request.query_params.get("verified")=="true": qs=qs.filter(is_verified=True)
        return Response(StationSerializer(qs.order_by("name")[:300],many=True).data)
    def post(self,request):
        data=request.data.copy()
        data["operator"]=request.user.id
        serializer=StationSerializer(data=data)
        serializer.is_valid(raise_exception=True)
        station=serializer.save(operator=request.user)
        return Response(StationSerializer(station).data,status=201)


class DriverProfileView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        try: profile=request.user.mobility_driver_profile
        except DriverProfile.DoesNotExist: return Response({"detail":"Driver profile not found."},status=404)
        return Response(DriverProfileSerializer(profile).data)
    def post(self,request):
        if hasattr(request.user,"mobility_driver_profile"):
            return Response({"detail":"Driver profile already exists."},status=400)
        serializer=DriverProfileSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        profile=serializer.save(user=request.user)
        return Response(DriverProfileSerializer(profile).data,status=201)
    def patch(self,request):
        try: profile=request.user.mobility_driver_profile
        except DriverProfile.DoesNotExist: return Response({"detail":"Create a driver profile first."},status=404)
        if request.data.get("is_online") and profile.verification_status!="APPROVED":
            return Response({"detail":"Your driver account must be approved before going online."},status=403)
        allowed={k:v for k,v in request.data.items() if k in {"phone_number","display_name","motorcycle_registration","motorcycle_model","is_online","is_available"}}
        serializer=DriverProfileSerializer(profile,data=allowed,partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class BookingListCreateView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        role = getattr(
            getattr(request.user, "motointerop_account", None),
            "role",
            ""
        )

        if role in {"DRIVER", "RIDER"} and hasattr(request.user, "mobility_driver_profile"):
            qs = (
                MobilityBooking.objects.filter(driver=request.user)
                | MobilityBooking.objects.filter(
                    driver__isnull=True,
                    status="REQUESTED"
                )
            )
        else:
            qs = MobilityBooking.objects.filter(customer=request.user)

        return Response(
            BookingSerializer(
                qs.distinct().order_by("-created_at")[:100],
                many=True,
                context={"request": request}
            ).data
        )

    def post(self, request):
        account = getattr(request.user, "motointerop_account", None)

        if not account or not account.phone_verified:
            return Response(
                {"detail": "Verify your mobile number before requesting a ride."},
                status=403
            )

        data = request.data.copy()

        # Passenger bookings are motorcycle rides only.
        if data.get("booking_type", "RIDE") != "RIDE":
            return Response(
                {"detail": "Passenger bookings are limited to motorcycle rides."},
                status=400
            )

        # Validate coordinates before saving.
        try:
            pickup_lat = Decimal(str(data["pickup_latitude"]))
            pickup_lon = Decimal(str(data["pickup_longitude"]))
            destination_lat = Decimal(str(data["destination_latitude"]))
            destination_lon = Decimal(str(data["destination_longitude"]))
        except (KeyError, TypeError, ValueError, ArithmeticError):
            return Response(
                {"detail": "Valid pickup and destination coordinates are required."},
                status=400
            )

        coordinates = [
            pickup_lat, pickup_lon, destination_lat, destination_lon
        ]

        if not (
            Decimal("-90") <= pickup_lat <= Decimal("90")
            and Decimal("-180") <= pickup_lon <= Decimal("180")
            and Decimal("-90") <= destination_lat <= Decimal("90")
            and Decimal("-180") <= destination_lon <= Decimal("180")
        ):
            return Response(
                {"detail": "One or more coordinates are outside valid ranges."},
                status=400
            )

        if not data.get("pickup_label") or not data.get("destination_label"):
            return Response(
                {"detail": "Pickup and destination names are required."},
                status=400
            )

        data["booking_type"] = "RIDE"
        data["ride_category"] = str(data.get("ride_category") or "E_MOTO")[:32]
        data["payment_method"] = str(data.get("payment_method") or "MPESA")[:20]
        if data["payment_method"] not in {"MPESA", "CASH", "WALLET"}:
            return Response({"detail": "Choose a supported payment method."}, status=400)
        try:
            passenger_count = int(data.get("passenger_count") or 1)
        except (TypeError, ValueError):
            return Response({"detail": "Passenger count must be a whole number."}, status=400)
        if passenger_count != 1:
            return Response({"detail": "Electric motorcycle bookings are limited to one passenger per motorcycle."}, status=400)
        data["passenger_count"] = passenger_count
        data["book_for_other"] = bool(data.get("book_for_other", False))
        if data["book_for_other"]:
            passenger_phone = str(data.get("passenger_phone") or "").replace(" ", "")
            if not passenger_phone or not str(data.get("passenger_name") or "").strip():
                return Response({"detail": "Passenger name and phone are required when booking for another person."}, status=400)
            if not (passenger_phone.startswith("+254") and len(passenger_phone) == 13 or passenger_phone.startswith("0") and len(passenger_phone) == 10):
                return Response({"detail": "Enter a valid Kenyan passenger phone number."}, status=400)
            data["passenger_phone"] = passenger_phone
        else:
            data["passenger_name"] = ""
            data["passenger_phone"] = ""
        scheduled_for = data.get("scheduled_for")
        if scheduled_for:
            from django.utils.dateparse import parse_datetime
            scheduled_dt = parse_datetime(str(scheduled_for))
            if not scheduled_dt:
                return Response({"detail": "Scheduled pickup must be a valid date and time."}, status=400)
            if timezone.is_naive(scheduled_dt):
                scheduled_dt = timezone.make_aware(scheduled_dt, timezone.get_current_timezone())
            if scheduled_dt <= timezone.now():
                return Response({"detail": "Scheduled pickup must be in the future."}, status=400)
            data["scheduled_for"] = scheduled_dt
        else:
            data["scheduled_for"] = None
        data["ride_notes"] = str(data.get("ride_notes") or "")[:1000]
        # Server-side indicative fare: road-distance factor plus category base/per-km.
        from math import radians, sin, cos, asin, sqrt
        dlat = radians(float(destination_lat - pickup_lat))
        dlon = radians(float(destination_lon - pickup_lon))
        hav = sin(dlat/2)**2 + cos(radians(float(pickup_lat))) * cos(radians(float(destination_lat))) * sin(dlon/2)**2
        straight_km = 6371 * 2 * asin(sqrt(min(1, hav)))
        road_km = straight_km * 1.25
        tariff = {
            "E_MOTO": (65, 28),
            "E_MOTO_COMFORT": (85, 34),
            "E_MOTO_RANGE": (95, 36),
            "E_MOTO_CARGO": (110, 40),
        }.get(data["ride_category"], (65, 28))
        data["estimated_distance_km"] = round(road_km, 2)
        data["estimated_fare"] = max(80, round((tariff[0] + road_km * tariff[1]) / 5) * 5)

        serializer = BookingSerializer(
            data=data,
            context={"request": request}
        )
        serializer.is_valid(raise_exception=True)

        booking = serializer.save(customer=request.user)

        return Response(
            BookingSerializer(
                booking,
                context={"request": request}
            ).data,
            status=201
        )

class BookingActionView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, booking_id, action):
        now = timezone.now()

        with transaction.atomic():
            try:
                booking = (
                    MobilityBooking.objects
                    .select_for_update()
                    .get(pk=booking_id)
                )
            except MobilityBooking.DoesNotExist:
                return Response(
                    {"detail": "Booking not found."},
                    status=404
                )

            if action == "accept":
                profile = (
                    DriverProfile.objects
                    .select_for_update()
                    .filter(user=request.user)
                    .first()
                )

                if (
                    not profile
                    or profile.verification_status != "APPROVED"
                    or not profile.is_online
                    or not profile.is_available
                ):
                    return Response(
                        {"detail": "An approved, online and available driver is required."},
                        status=403
                    )

                if booking.status != "REQUESTED" or booking.driver_id:
                    return Response(
                        {"detail": "This booking is no longer available."},
                        status=409
                    )

                booking.driver = request.user
                booking.status = "ACCEPTED"
                booking.accepted_at = now
                profile.is_available = False
                profile.save(update_fields=["is_available"])

            elif action == "arrived":
                if (
                    booking.driver_id != request.user.id
                    or booking.status != "ACCEPTED"
                ):
                    return Response(
                        {"detail": "Not permitted for this booking."},
                        status=403
                    )

                booking.status = "ARRIVED"

            elif action == "start":
                if (
                    booking.customer_id != request.user.id
                    or booking.status != "ARRIVED"
                ):
                    return Response(
                        {"detail": "Only the customer can confirm pickup."},
                        status=403
                    )

                code = str(request.data.get("otp", "")).strip()

                if (
                    not booking.pickup_otp_hash
                    or not booking.otp_expires_at
                    or booking.otp_expires_at <= now
                    or not check_password(code, booking.pickup_otp_hash)
                ):
                    return Response(
                        {"detail": "A valid booking-specific pickup OTP is required."},
                        status=400
                    )

                OTPChallenge.objects.filter(
                    user=booking.customer,
                    purpose="PICKUP",
                    code_hash=booking.pickup_otp_hash,
                    consumed_at__isnull=True
                ).update(consumed_at=now)

                booking.pickup_otp_hash = ""
                booking.status = "IN_PROGRESS"
                booking.started_at = now

            elif action == "complete":
                if (
                    booking.driver_id != request.user.id
                    or booking.status != "IN_PROGRESS"
                ):
                    return Response(
                        {"detail": "Not permitted for this booking."},
                        status=403
                    )

                code = str(request.data.get("otp", "")).strip()

                if (
                    not booking.completion_otp_hash
                    or not booking.otp_expires_at
                    or booking.otp_expires_at <= now
                    or not check_password(code, booking.completion_otp_hash)
                ):
                    return Response(
                        {"detail": "A valid booking-specific completion OTP is required."},
                        status=400
                    )

                OTPChallenge.objects.filter(
                    user=booking.customer,
                    purpose="COMPLETION",
                    code_hash=booking.completion_otp_hash,
                    consumed_at__isnull=True
                ).update(consumed_at=now)

                booking.completion_otp_hash = ""
                booking.status = "COMPLETED"
                booking.completed_at = now

                DriverProfile.objects.filter(
                    user_id=booking.driver_id
                ).update(is_available=True)

            elif action == "cancel":
                if request.user.id not in [
                    booking.customer_id,
                    booking.driver_id
                ]:
                    return Response(
                        {"detail": "Not permitted for this booking."},
                        status=403
                    )

                if booking.status in ["COMPLETED", "CANCELLED"]:
                    return Response(
                        {"detail": "This booking can no longer be cancelled."},
                        status=409
                    )

                booking.status = "CANCELLED"

                if booking.driver_id:
                    DriverProfile.objects.filter(
                        user_id=booking.driver_id
                    ).update(is_available=True)

            else:
                return Response(
                    {"detail": "Unsupported action."},
                    status=400
                )

            booking.save()

        message = (
            f"Booking {booking.reference} status is now "
            f"{booking.get_status_display()}."
        )

        dispatch_user_message(
            booking.customer,
            "IN_APP",
            "Booking update",
            message
        )

        return Response(
            BookingSerializer(
                booking,
                context={"request": request}
            ).data
        )

class DriverLocationView(APIView):
    permission_classes=[IsAuthenticated]
    def post(self,request,booking_id):
        try: booking=MobilityBooking.objects.get(pk=booking_id,driver=request.user,status__in=["ACCEPTED","ARRIVED","IN_PROGRESS"])
        except MobilityBooking.DoesNotExist: return Response({"detail":"No active booking assigned to this driver."},status=404)
        lat=request.data.get("latitude"); lon=request.data.get("longitude")
        try: lat=Decimal(str(lat)); lon=Decimal(str(lon))
        except Exception: return Response({"detail":"Valid latitude and longitude are required."},status=400)
        if not Decimal("-90")<=lat<=Decimal("90") or not Decimal("-180")<=lon<=Decimal("180"):
            return Response({"detail":"Coordinates are out of range."},status=400)
        ping=DriverLocationPing.objects.create(driver=request.user,booking=booking,latitude=lat,longitude=lon,
            heading=request.data.get("heading"),speed_kph=request.data.get("speed_kph"))
        profile=request.user.mobility_driver_profile
        profile.last_latitude=lat; profile.last_longitude=lon; profile.last_location_at=ping.recorded_at
        profile.save(update_fields=["last_latitude","last_longitude","last_location_at"])
        return Response({"recorded_at":ping.recorded_at},status=201)


class BookingLocationView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request,booking_id):
        try: booking=MobilityBooking.objects.get(pk=booking_id)
        except MobilityBooking.DoesNotExist: return Response({"detail":"Booking not found."},status=404)
        if request.user.id not in [booking.customer_id,booking.driver_id] and not request.user.is_staff:
            return Response({"detail":"Not authorised to view this location."},status=403)
        ping=booking.location_pings.order_by("-recorded_at").first()
        if not ping: return Response({"location":None,"message":"No live location has been shared yet."})
        return Response({"latitude":ping.latitude,"longitude":ping.longitude,"heading":ping.heading,
                         "speed_kph":ping.speed_kph,"recorded_at":ping.recorded_at})




class OTPRequestView(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [OTPThrottle]

    def post(self, request):
        purpose = str(
            request.data.get("purpose", "PHONE_VERIFY")
        ).upper()
        now = timezone.now()
        account = getattr(request.user, "motointerop_account", None)

        booking = None

        if purpose == "PHONE_VERIFY":
            phone = str(
                request.data.get("phone_number")
                or (account.phone_number if account else "")
            ).strip()

            if not phone or len(phone) > 24:
                return Response(
                    {"detail": "A valid phone number is required."},
                    status=400
                )

            message_subject = "Phone verification"
            message = (
                "Your MotoInterop verification code is {code}. "
                "It expires in five minutes."
            )

        elif purpose in {"PICKUP", "COMPLETION"}:
            try:
                booking = MobilityBooking.objects.get(
                    pk=request.data.get("booking_id")
                )
            except (
                MobilityBooking.DoesNotExist,
                TypeError,
                ValueError
            ):
                return Response(
                    {"detail": "Valid booking not found."},
                    status=404
                )

            if booking.customer_id != request.user.id:
                return Response(
                    {"detail": "Only the passenger can request this code."},
                    status=403
                )

            required_status = (
                "ARRIVED" if purpose == "PICKUP" else "IN_PROGRESS"
            )

            if booking.status != required_status:
                return Response(
                    {"detail": "The booking is not at the required stage."},
                    status=400
                )

            phone = str(
                account.phone_number if account else ""
            ).strip()

            if not account or not account.phone_verified or not phone:
                return Response(
                    {"detail": "A verified phone number is required."},
                    status=403
                )

            message_subject = (
                "Pickup verification" if purpose == "PICKUP"
                else "Ride completion verification"
            )
            message = (
                "Your MotoInterop {purpose} code is {code}. "
                "It expires in five minutes. "
                "Do not share it until the relevant journey stage."
            )

        else:
            return Response(
                {"detail": "Unsupported OTP purpose."},
                status=400
            )

        if purpose == "PHONE_VERIFY":
            OTPChallenge.objects.filter(
                user=request.user,
                purpose="PHONE_VERIFY",
                consumed_at__isnull=True,
            ).update(consumed_at=now)
        code = f"{secrets.randbelow(1000000):06d}"
        code_hash = make_password(code)
        expires_at = now + timedelta(minutes=5)

        challenge = OTPChallenge.objects.create(
            user=request.user,
            phone_number=phone,
            purpose=purpose,
            code_hash=code_hash,
            expires_at=expires_at
        )

        if booking:
            if purpose == "PICKUP":
                booking.pickup_otp_hash = code_hash
            else:
                booking.completion_otp_hash = code_hash

            booking.otp_expires_at = expires_at
            booking.save(
                update_fields=[
                    "pickup_otp_hash",
                    "completion_otp_hash",
                    "otp_expires_at",
                    "updated_at"
                ]
            )

        sms_message = message.format(
            code=code,
            purpose=purpose.lower()
        )

        try:
            delivery = deliver_sms(phone, sms_message)

            NotificationMessage.objects.create(
                recipient=request.user,
                channel="SMS",
                subject=message_subject,
                body="A security code was requested.",
                status="SENT",
                provider_reference=delivery["id"],
            )

        except Exception:
            challenge.consumed_at = timezone.now()
            challenge.save(update_fields=["consumed_at"])

            if booking:
                if purpose == "PICKUP":
                    booking.pickup_otp_hash = ""
                else:
                    booking.completion_otp_hash = ""

                booking.save(
                    update_fields=[
                        "pickup_otp_hash",
                        "completion_otp_hash",
                        "updated_at"
                    ]
                )

            return Response(
                {
                    "detail": (
                        "OTP delivery failed. Request a new code "
                        "after checking SMS configuration."
                    )
                },
                status=503
            )

        return Response(
            {
                "detail": (
                    "A verification code has been sent. "
                    "It expires in five minutes."
                )
            },
            status=202
        )


class OTPVerifyView(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [OTPThrottle]

    def post(self, request):
        code = str(request.data.get("code", "")).strip()
        purpose = str(
            request.data.get("purpose", "PHONE_VERIFY")
        ).upper()
        now = timezone.now()

        if not code:
            return Response(
                {"detail": "Verification code is required."},
                status=400
            )

        if purpose == "PHONE_VERIFY":
            with transaction.atomic():
                challenge = (
                    OTPChallenge.objects.select_for_update()
                    .filter(
                        user=request.user,
                        purpose=purpose,
                        consumed_at__isnull=True,
                        expires_at__gt=now
                    )
                    .order_by("-created_at")
                    .first()
                )

                if not challenge:
                    return Response(
                        {"detail": "No active code. Request a new one."},
                        status=400
                    )

                if challenge.attempts >= 5:
                    return Response(
                        {"detail": "Too many attempts. Request a new code."},
                        status=429
                    )

                challenge.attempts += 1

                if not check_password(code, challenge.code_hash):
                    challenge.save(update_fields=["attempts"])
                    return Response(
                        {"detail": "Incorrect verification code."},
                        status=400
                    )

                challenge.consumed_at = now
                challenge.save(
                    update_fields=["attempts", "consumed_at"]
                )

                account = getattr(
                    request.user, "motointerop_account", None
                )

                if account is None:
                    return Response(
                        {"detail": "Account profile not found."},
                        status=400
                    )

                account.phone_number = challenge.phone_number
                account.phone_verified = True
                account.is_verified = True

                account.save(
                    update_fields=[
                        "phone_number",
                        "phone_verified",
                        "is_verified",
                    ]
                )

            return Response({
                "verified": True,
                "purpose": purpose
            })

        if purpose not in {"PICKUP", "COMPLETION"}:
            return Response(
                {"detail": "Unsupported OTP purpose."},
                status=400
            )

        try:
            booking_id = request.data.get("booking_id")

            with transaction.atomic():
                booking = (
                    MobilityBooking.objects.select_for_update()
                    .get(pk=booking_id)
                )

                if booking.customer_id != request.user.id:
                    return Response(
                        {"detail": "Not authorised for this booking."},
                        status=403
                    )

                required_status = (
                    "ARRIVED" if purpose == "PICKUP"
                    else "IN_PROGRESS"
                )

                if booking.status != required_status:
                    return Response(
                        {"detail": "Booking is not at the required stage."},
                        status=400
                    )

                if not booking.otp_expires_at or booking.otp_expires_at <= now:
                    return Response(
                        {"detail": "Code expired. Request a new one."},
                        status=400
                    )

                stored_hash = (
                    booking.pickup_otp_hash
                    if purpose == "PICKUP"
                    else booking.completion_otp_hash
                )

                if not stored_hash:
                    return Response(
                        {"detail": "No active code. Request a new one."},
                        status=400
                    )

                challenge = (
                    OTPChallenge.objects.select_for_update()
                    .filter(
                        user=request.user,
                        purpose=purpose,
                        code_hash=stored_hash,
                        consumed_at__isnull=True,
                        expires_at__gt=now
                    )
                    .first()
                )

                if not challenge:
                    return Response(
                        {"detail": "No active code. Request a new one."},
                        status=400
                    )

                if challenge.attempts >= 5:
                    return Response(
                        {"detail": "Too many attempts. Request a new code."},
                        status=429
                    )

                challenge.attempts += 1
                challenge.save(update_fields=["attempts"])

                if not check_password(code, stored_hash):
                    return Response(
                        {"detail": "Incorrect verification code."},
                        status=400
                    )

                return Response({
                    "verified": True,
                    "purpose": purpose,
                    "booking_id": booking.id
                })

        except (
            MobilityBooking.DoesNotExist,
            TypeError,
            ValueError
        ):
            return Response(
                {"detail": "Valid booking not found."},
                status=404
            )

class SupportTicketView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        qs=SupportTicket.objects.all() if request.user.is_staff else SupportTicket.objects.filter(user=request.user)
        return Response([{"id":t.id,"reference":t.reference,"category":t.category,"subject":t.subject,"description":t.description,"status":t.status,"emergency":t.emergency,"created_at":t.created_at} for t in qs.order_by("-created_at")[:100]])
    def post(self,request):
        data=request.data
        ticket=SupportTicket.objects.create(user=request.user,category=data.get("category","ACCOUNT"),
            subject=data.get("subject","Support request"),description=data.get("description",""),
            emergency=bool(data.get("emergency",False)),latitude=data.get("latitude"),longitude=data.get("longitude"))
        return Response({"id":ticket.id,"reference":ticket.reference,"status":ticket.status},status=201)



def dispatch_user_message(user, channel, subject, body):
    account=getattr(user,"motointerop_account",None)
    status_value="QUEUED"; provider_ref=""
    if channel=="SMS" and (not account or not account.sms_opt_in or not account.phone_number): return None
    if channel=="EMAIL" and (not account or not account.email_opt_in or not user.email): return None
    if channel=="WHATSAPP" and (not account or not account.whatsapp_opt_in or not account.phone_number): return None
    try:
        if channel=="IN_APP":
            status_value="SENT"
        elif channel == "SMS":
            result = deliver_sms(account.phone_number, body)
            provider_ref = result["id"]
            status_value = "SENT"
        elif channel=="EMAIL":
            send_mail(subject,body,settings.DEFAULT_FROM_EMAIL,[user.email],fail_silently=False)
            status_value="SENT"
        elif channel=="WHATSAPP":
            token=os.getenv("META_WHATSAPP_TOKEN",""); phone_id=os.getenv("META_WHATSAPP_PHONE_NUMBER_ID","")
            template=os.getenv("META_WHATSAPP_TEMPLATE","")
            if not token or not phone_id or not template:
                status_value="FAILED"
            else:
                url=f"https://graph.facebook.com/{os.getenv('META_GRAPH_VERSION','v23.0')}/{phone_id}/messages"
                payload={"messaging_product":"whatsapp","to":account.phone_number,"type":"template",
                    "template":{"name":template,"language":{"code":os.getenv("META_WHATSAPP_TEMPLATE_LANGUAGE","en")},
                    "components":[{"type":"body","parameters":[{"type":"text","text":subject[:60]},{"type":"text","text":body[:900]}]}]}}
                req=urllib.request.Request(url,data=json.dumps(payload).encode(),headers={"Authorization":f"Bearer {token}","Content-Type":"application/json"})
                with urllib.request.urlopen(req,timeout=15) as response:
                    response_data=json.loads(response.read().decode())
                    provider_ref=(response_data.get("messages") or [{}])[0].get("id","")
                    status_value="SENT"
    except Exception:
        status_value="FAILED"
    return NotificationMessage.objects.create(recipient=user,channel=channel,subject=subject,body=body,
        status=status_value,provider_reference=provider_ref)


class NotificationPreferencesView(APIView):
    permission_classes = [IsAuthenticated]

    PREFERENCE_FIELDS = (
        "sms_opt_in",
        "email_opt_in",
        "whatsapp_opt_in",
    )

    def get(self, request):
        account = getattr(
            request.user,
            "motointerop_account",
            None,
        )

        if not account:
            return Response(
                {"detail": "Account profile not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        return Response({
            field: getattr(account, field)
            for field in self.PREFERENCE_FIELDS
        })

    def patch(self, request):
        account = getattr(
            request.user,
            "motointerop_account",
            None,
        )

        if not account:
            return Response(
                {"detail": "Account profile not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        updates = {}
        errors = {}

        for field in self.PREFERENCE_FIELDS:
            if field not in request.data:
                continue

            value = request.data[field]

            if not isinstance(value, bool):
                errors[field] = [
                    "Expected a boolean value: true or false."
                ]
            else:
                updates[field] = value

        if errors:
            return Response(
                errors,
                status=status.HTTP_400_BAD_REQUEST,
            )

        if updates:
            for field, value in updates.items():
                setattr(account, field, value)

            account.save(update_fields=list(updates.keys()))

        return self.get(request)


class NotificationListView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        qs=NotificationMessage.objects.filter(recipient=request.user).order_by("-created_at")[:100]
        return Response([{"id":n.id,"channel":n.channel,"subject":n.subject,"body":n.body,"status":n.status,"created_at":n.created_at} for n in qs])



def daraja_request(url, payload=None, headers=None):
    """Make a JSON request to Safaricom Daraja without exposing credentials."""
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    request = urllib.request.Request(
        url,
        data=data,
        headers=headers or {},
        method="POST" if payload is not None else "GET",
    )

    try:
        with urllib.request.urlopen(request, timeout=25) as response:
            raw = response.read().decode("utf-8")

    except urllib.error.HTTPError as exc:
        # Extract only safe, non-secret error fields for local diagnostics.
        raw_error = exc.read().decode("utf-8", "replace")
        try:
            error_data = json.loads(raw_error)
        except (TypeError, ValueError):
            error_data = {}

        error_code = str(error_data.get("errorCode", ""))[:80]
        error_message = str(error_data.get("errorMessage", ""))[:200]

        request_error = error_data.get("requestError", {})
        if isinstance(request_error, dict):
            service_error = request_error.get("serviceException", {})
            if isinstance(service_error, dict):
                error_message = str(
                    service_error.get("text")
                    or service_error.get("message")
                    or error_message
                )[:200]

        raise RuntimeError(
            f"Daraja returned HTTP {exc.code}; "
            f"code={error_code or 'unavailable'}; "
            f"message={error_message or 'unavailable'}"
        ) from None
    except urllib.error.URLError:
        raise RuntimeError("Daraja could not be reached.") from None

    try:
        result = json.loads(raw)
    except (TypeError, ValueError):
        raise RuntimeError("Daraja returned an invalid response.") from None

    if not isinstance(result, dict):
        raise RuntimeError("Daraja returned an unexpected response.")

    return result


def _daraja_base_url():
    environment = os.getenv("DARAJA_ENVIRONMENT", "sandbox").strip().lower()
    if environment == "sandbox":
        return "https://sandbox.safaricom.co.ke"
    if environment in {"production", "live"}:
        return "https://api.safaricom.co.ke"
    raise RuntimeError("DARAJA_ENVIRONMENT must be sandbox or production.")


def _daraja_access_token(base_url, consumer, secret):
    token_data = daraja_request(
        base_url + "/oauth/v1/generate?grant_type=client_credentials",
        headers={
            "Authorization": "Basic " + base64.b64encode(
                f"{consumer}:{secret}".encode("utf-8")
            ).decode("ascii")
        },
    )
    access_token = token_data.get("access_token")
    if not access_token:
        raise RuntimeError("Daraja did not return an access token.")
    return access_token


def _normalise_ke_phone(value):
    phone = str(value or "").strip().replace(" ", "").replace("-", "")
    if phone.startswith("+"):
        phone = phone[1:]
    if phone.startswith("0"):
        phone = "254" + phone[1:]
    return phone

class NotificationDeliveryStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, notification_id):
        notification = NotificationMessage.objects.filter(
            pk=notification_id,
            recipient=request.user,
            channel="SMS",
        ).first()

        if not notification:
            return Response(
                {"detail": "SMS notification not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if not notification.provider_reference:
            return Response(
                {"detail": "No provider message reference exists."},
                status=status.HTTP_409_CONFLICT,
            )

        try:
            provider_result = get_sms_delivery_status(
                notification.provider_reference
            )
        except Exception:
            return Response(
                {"detail": "Unable to retrieve SMS delivery status."},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        return Response({
            "notification_id": notification.id,
            "provider_reference": notification.provider_reference,
            "recorded_status": notification.status,
            "provider_response": provider_result,
        })


class MpesaSTKPushView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        consumer = os.getenv("DARAJA_CONSUMER_KEY", "").strip()
        secret = os.getenv("DARAJA_CONSUMER_SECRET", "").strip()
        shortcode = os.getenv("DARAJA_SHORTCODE", "").strip()
        passkey = os.getenv("DARAJA_PASSKEY", "").strip()
        callback_url = os.getenv("DARAJA_CALLBACK_URL", "").strip()

        if not all([consumer, secret, shortcode, passkey, callback_url]):
            return Response(
                {"detail": "Daraja is not configured. Check backend/.env."},
                status=503,
            )

        try:
            base_url = _daraja_base_url()
        except RuntimeError:
            return Response(
                {"detail": "DARAJA_ENVIRONMENT must be sandbox or production."},
                status=503,
            )

        if not settings.DEBUG and not callback_url.startswith("https://"):
            return Response(
                {"detail": "Production Daraja callback must use HTTPS."},
                status=400,
            )

        phone = _normalise_ke_phone(request.data.get("phone_number"))
        if (
            not phone.startswith("254")
            or len(phone) != 12
            or not phone.isdigit()
        ):
            return Response(
                {
                    "detail": (
                        "Enter a valid Kenyan mobile number, "
                        "for example 2547XXXXXXXX."
                    )
                },
                status=400,
            )

        try:
            amount_decimal = Decimal(str(request.data.get("amount")))
            if not amount_decimal.is_finite():
                raise ValueError
            if amount_decimal != amount_decimal.to_integral_value():
                raise ValueError
            amount_int = int(amount_decimal)
        except (ValueError, TypeError, ArithmeticError):
            return Response(
                {"detail": "Enter a valid whole-number KES amount."},
                status=400,
            )

        if amount_int < 1 or amount_int > 250000:
            return Response(
                {"detail": "Amount must be between KES 1 and KES 250,000."},
                status=400,
            )

        idempotency_key = str(
            request.headers.get("Idempotency-Key")
            or request.data.get("idempotency_key")
            or ""
        ).strip()

        if not idempotency_key or len(idempotency_key) > 100:
            return Response(
                {"detail": "A unique idempotency_key is required."},
                status=400,
            )

        # Replaying a key is allowed only for the same user, phone and amount.
        existing = WalletTransaction.objects.filter(
            idempotency_key=idempotency_key
        ).first()

        if existing:
            if existing.user_id != request.user.id:
                return Response(
                    {"detail": "This idempotency key cannot be used."},
                    status=409,
                )

            existing_payment = getattr(existing, "mpesa_payment", None)
            if (
                existing_payment is None
                or existing_payment.phone_number != phone
                or existing_payment.amount != Decimal(amount_int)
            ):
                return Response(
                    {
                        "detail": (
                            "This idempotency key was already used "
                            "for a different payment request."
                        )
                    },
                    status=409,
                )

            return Response(
                {
                    "reference": existing.reference,
                    "status": existing.status,
                    "checkout_request_id": existing_payment.checkout_request_id,
                },
                status=200,
            )

        # Persist the local pending transaction before contacting Daraja.
        # If the network outcome is ambiguous, the payment remains pending
        # for reconciliation rather than disappearing from our records.
        try:
            with transaction.atomic():
                wallet = WalletTransaction.objects.create(
                    user=request.user,
                    transaction_type="TOPUP",
                    amount=Decimal(amount_int),
                    status="PENDING",
                    provider="MPESA",
                    idempotency_key=idempotency_key,
                )
                payment = MpesaPayment.objects.create(
                    wallet_transaction=wallet,
                    user=request.user,
                    phone_number=phone,
                    amount=Decimal(amount_int),
                    status="PENDING",
                )
        except IntegrityError:
            # Another request may have won the idempotency-key race.
            existing = WalletTransaction.objects.filter(
                idempotency_key=idempotency_key
            ).first()
            if existing and existing.user_id == request.user.id:
                existing_payment = getattr(existing, "mpesa_payment", None)
                if (
                    existing_payment
                    and existing_payment.phone_number == phone
                    and existing_payment.amount == Decimal(amount_int)
                ):
                    return Response(
                        {
                            "reference": existing.reference,
                            "status": existing.status,
                            "checkout_request_id": (
                                existing_payment.checkout_request_id
                            ),
                        },
                        status=200,
                    )
            return Response(
                {"detail": "This idempotency key cannot be used."},
                status=409,
            )

        try:
            access_token = _daraja_access_token(
                base_url, consumer, secret
            )
            timestamp = timezone.localtime(timezone.now()).strftime("%Y%m%d%H%M%S")
            password = base64.b64encode(
                f"{shortcode}{passkey}{timestamp}".encode("utf-8")
            ).decode("ascii")

            payload = {
                "BusinessShortCode": shortcode,
                "Password": password,
                "Timestamp": timestamp,
                "TransactionType": "CustomerPayBillOnline",
                "Amount": amount_int,
                "PartyA": phone,
                "PartyB": shortcode,
                "PhoneNumber": phone,
                "CallBackURL": callback_url,
                "AccountReference": "MotoInterop",
                "TransactionDesc": "MotoInterop wallet top-up",
            }

            result = daraja_request(
                base_url + "/mpesa/stkpush/v1/processrequest",
                payload,
                {
                    "Authorization": f"Bearer {access_token}",
                    "Content-Type": "application/json",
                },
            )

            if str(result.get("ResponseCode")) != "0":
                with transaction.atomic():
                    payment.status = "FAILED"
                    payment.result_description = str(
                        result.get(
                            "ResponseDescription",
                            "Daraja rejected the STK request.",
                        )
                    )[:255]
                    payment.save(
                        update_fields=[
                            "status",
                            "result_description",
                            "updated_at",
                        ]
                    )
                    wallet.status = "FAILED"
                    wallet.save(update_fields=["status"])

                return Response(
                    {
                        "detail": (
                            result.get("ResponseDescription")
                            or "Daraja rejected the STK request."
                        )
                    },
                    status=502,
                )

            checkout_id = result.get("CheckoutRequestID")
            merchant_id = result.get("MerchantRequestID")

            if not checkout_id:
                payment.status = "UNKNOWN"
                payment.result_description = (
                    "Daraja accepted the request but returned no checkout ID. "
                    "Manual reconciliation is required."
                )
                payment.save(
                    update_fields=[
                        "status",
                        "result_description",
                        "updated_at",
                    ]
                )
                return Response(
                    {
                        "reference": wallet.reference,
                        "status": "UNKNOWN",
                        "detail": (
                            "Daraja response requires reconciliation."
                        ),
                    },
                    status=502,
                )

            payment.checkout_request_id = str(checkout_id)
            payment.merchant_request_id = str(merchant_id or "")
            payment.status = "PENDING"
            payment.save(
                update_fields=[
                    "checkout_request_id",
                    "merchant_request_id",
                    "status",
                    "updated_at",
                ]
            )

            return Response(
                {
                    "reference": wallet.reference,
                    "status": "PENDING",
                    "message": (
                        "STK push sent. Complete the prompt on your phone."
                    ),
                    "checkout_request_id": payment.checkout_request_id,
                },
                status=202,
            )


        except Exception as exc:
            print(
                f"[Daraja STK diagnostic] "
                f"{type(exc).__name__}: {str(exc)[:160]}"
            )
            # A timeout can occur after Daraja has accepted the request.
            # Do not mark it failed or create another request automatically.
            payment.status = "UNKNOWN"
            payment.result_description = (
                "Daraja outcome is uncertain; payment requires reconciliation."
            )
            payment.save(
                update_fields=[
                    "status",
                    "result_description",
                    "updated_at",
                ]
            )
            return Response(
                {
                    "reference": wallet.reference,
                    "status": "UNKNOWN",
                    "detail": (
                        "Daraja could not be reached or its response was "
                        "uncertain. Do not submit a new payment; reconcile "
                        "this reference first."
                    ),
                },
                status=502,
            )




class MpesaCallbackView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def _query_daraja(self, checkout_id):
        """Independently query Daraja for an STK transaction."""

        consumer = os.getenv("DARAJA_CONSUMER_KEY", "").strip()
        secret = os.getenv("DARAJA_CONSUMER_SECRET", "").strip()
        shortcode = os.getenv("DARAJA_SHORTCODE", "").strip()
        passkey = os.getenv("DARAJA_PASSKEY", "").strip()

        if not all([consumer, secret, shortcode, passkey]):
            raise RuntimeError("Daraja verification is not configured.")

        base_url = _daraja_base_url()
        access_token = _daraja_access_token(
            base_url, consumer, secret
        )

        timestamp = timezone.localtime(
            timezone.now()
        ).strftime("%Y%m%d%H%M%S")

        password = base64.b64encode(
            f"{shortcode}{passkey}{timestamp}".encode("utf-8")
        ).decode("ascii")

        return daraja_request(
            base_url + "/mpesa/stkpushquery/v1/query",
            {
                "BusinessShortCode": shortcode,
                "Password": password,
                "Timestamp": timestamp,
                "CheckoutRequestID": checkout_id,
            },
            {
                "Authorization": f"Bearer {access_token}",
                "Content-Type": "application/json",
            },
        )

    def post(self, request):
        payload = request.data if isinstance(request.data, dict) else {}

        body = payload.get("Body", {})
        callback = (
            body.get("stkCallback", {})
            if isinstance(body, dict)
            else {}
        )

        if not isinstance(callback, dict):
            return Response(
                {
                    "ResultCode": 1,
                    "ResultDesc": "Invalid callback structure",
                },
                status=400,
            )

        checkout_id = callback.get("CheckoutRequestID")

        if not checkout_id:
            return Response(
                {
                    "ResultCode": 1,
                    "ResultDesc": "Missing CheckoutRequestID",
                },
                status=400,
            )

        payment = MpesaPayment.objects.select_related(
            "wallet_transaction"
        ).filter(
            checkout_request_id=checkout_id
        ).first()

        if payment is None:
            return Response({
                "ResultCode": 0,
                "ResultDesc": "Acknowledged",
            })

        if payment.status in {"CONFIRMED", "FAILED"}:
            return Response({
                "ResultCode": 0,
                "ResultDesc": "Already processed",
            })

        callback_code = str(callback.get("ResultCode", ""))
        description = str(callback.get("ResultDesc", ""))[:255]

        new_status = "PENDING"
        receipt = ""

        # -------------------------------------------------
        # SUCCESS CALLBACK
        # -------------------------------------------------
        if callback_code == "0":

            metadata = callback.get("CallbackMetadata", {})
            items = (
                metadata.get("Item", [])
                if isinstance(metadata, dict)
                else []
            )

            values = {
                item.get("Name"): item.get("Value")
                for item in items
                if isinstance(item, dict) and item.get("Name")
            }

            try:
                callback_amount = Decimal(str(values["Amount"]))
                callback_phone = _normalise_ke_phone(
                    values["PhoneNumber"]
                )
                candidate_receipt = str(
                    values["MpesaReceiptNumber"]
                ).strip()

                metadata_valid = (
                    callback_amount == payment.amount
                    and callback_phone == payment.phone_number
                    and bool(candidate_receipt)
                    and len(candidate_receipt) <= 40
                    and candidate_receipt.isalnum()
                )

                if metadata_valid:
                    receipt = candidate_receipt

            except (
                KeyError,
                TypeError,
                ValueError,
                ArithmeticError,
            ):
                metadata_valid = False

            if not metadata_valid:
                new_status = "UNKNOWN"
                description = (
                    "Callback metadata did not match the stored payment."
                )

            else:
                try:
                    query_result = self._query_daraja(checkout_id)

                    if str(query_result.get("ResultCode")) == "0":
                        new_status = "CONFIRMED"
                        description = str(
                            query_result.get(
                                "ResultDesc",
                                "Payment verified by Daraja.",
                            )
                        )[:255]

                    else:
                        new_status = "PENDING"
                        description = str(
                            query_result.get(
                                "ResultDesc",
                                "Daraja has not confirmed payment yet.",
                            )
                        )[:255]

                except Exception:
                    new_status = "UNKNOWN"
                    description = (
                        "Daraja verification could not be completed."
                    )

        # -------------------------------------------------

        # -------------------------------------------------
        # FAILURE CALLBACK
        # -------------------------------------------------
        else:
            # A non-zero callback is not sufficient proof of final
            # payment failure. Keep the transaction pending until
            # an independently verified outcome is available.
            new_status = "PENDING"
            description = (
                "Failure callback received; payment remains pending "
                "until independently verified."
            )
            receipt = ""


        # -------------------------------------------------
        # ATOMIC WALLET AND PAYMENT UPDATE
        # -------------------------------------------------
        try:
            with transaction.atomic():

                payment = (
                    MpesaPayment.objects
                    .select_for_update()
                    .select_related("wallet_transaction")
                    .get(pk=payment.pk)
                )

                wallet = payment.wallet_transaction

                if payment.status in {"CONFIRMED", "FAILED"}:
                    return Response({
                        "ResultCode": 0,
                        "ResultDesc": "Already processed",
                    })

                # A confirmation must have both verified success
                # and a valid receipt.
                if new_status == "CONFIRMED" and not receipt:
                    new_status = "UNKNOWN"
                    description = (
                        "Verified success has no valid receipt. "
                        "Wallet was not credited."
                    )

                payment.callback_payload = payload
                payment.result_code = callback_code
                payment.result_description = description
                payment.status = new_status

                if new_status == "CONFIRMED":
                    payment.mpesa_receipt_number = receipt

                    wallet.status = "CONFIRMED"
                    wallet.provider_reference = receipt

                elif new_status == "FAILED":
                    wallet.status = "FAILED"

                else:
                    # Pending and unknown transactions never
                    # contribute to the wallet balance.
                    wallet.status = "PENDING"

                payment.save(
                    update_fields=[
                        "callback_payload",
                        "result_code",
                        "result_description",
                        "status",
                        "mpesa_receipt_number",
                        "updated_at",
                    ]
                )

                wallet.save(
                    update_fields=[
                        "status",
                        "provider_reference",
                    ]
                )

                # Notifications are deduplicated.
                if new_status in {"CONFIRMED", "FAILED"}:
                    NotificationMessage.objects.get_or_create(
                        deduplication_key=(
                            f"mpesa:{checkout_id}:{new_status.lower()}"
                        ),
                        defaults={
                            "recipient": payment.user,
                            "channel": "IN_APP",
                            "subject": (
                                f"M-Pesa payment {new_status.lower()}"
                            ),
                            "body": (
                                "Your wallet top-up has been confirmed."
                                if new_status == "CONFIRMED"
                                else "Your M-Pesa payment failed."
                            ),
                            "status": "SENT",
                        },
                    )

        except IntegrityError:
            # A duplicate receipt or another database constraint
            # must never result in a partial wallet credit.
            return Response({
                "ResultCode": 0,
                "ResultDesc": (
                    "Payment requires reconciliation; "
                    "wallet not credited."
                ),
            })

        return Response({
            "ResultCode": 0,
            "ResultDesc": "Accepted",
        })

class TripRatingView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request, booking_id):
        try:
            booking = MobilityBooking.objects.get(pk=booking_id, customer=request.user)
        except MobilityBooking.DoesNotExist:
            return Response({"detail": "Completed journey not found."}, status=404)
        if booking.status != "COMPLETED":
            return Response({"detail": "Only completed journeys can be rated."}, status=400)
        try:
            score = int(request.data.get("score"))
        except (TypeError, ValueError):
            return Response({"detail": "Choose a rating from 1 to 5 stars."}, status=400)
        if score < 1 or score > 5:
            return Response({"detail": "Choose a rating from 1 to 5 stars."}, status=400)
        if TripRating.objects.filter(booking=booking).exists():
            return Response({"detail": "This journey has already been rated."}, status=409)
        item = TripRating.objects.create(
            booking=booking,
            customer=request.user,
            score=score,
            feedback=str(request.data.get("feedback") or "")[:1000],
        )
        return Response({"id": item.id, "score": item.score, "created_at": item.created_at}, status=201)


class WalletView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        from django.db.models import Case, DecimalField, F, Sum, Value, When
        from django.db.models.functions import Coalesce

        money_field = DecimalField(max_digits=14, decimal_places=2)

        # Calculate the balance from every confirmed transaction.
        # Keep the 100-row limit only for the displayed transaction history.
        balance = WalletTransaction.objects.filter(
            user=request.user,
            status="CONFIRMED",
        ).aggregate(
            total=Coalesce(
                Sum(
                    Case(
                        When(
                            transaction_type__in=["TOPUP", "REFUND"],
                            then=F("amount"),
                        ),
                        When(
                            transaction_type__in=["PAYMENT", "PAYOUT"],
                            then=-F("amount"),
                        ),
                        default=Value(Decimal("0.00")),
                        output_field=money_field,
                    )
                ),
                Value(Decimal("0.00")),
                output_field=money_field,
            )
        )["total"]

        rows = WalletTransaction.objects.filter(
            user=request.user
        ).order_by("-created_at")[:100]

        transactions = [
            {
                "reference": item.reference,
                "type": item.transaction_type,
                "amount": item.amount,
                "status": item.status,
                "provider": item.provider,
                "created_at": item.created_at,
            }
            for item in rows
        ]

        return Response({
            "currency": "KES",
            "balance": balance,
            "transactions": transactions,
        })


from .ecosystem_models import MarketplaceListing, FinanceOffer, FinanceApplication, BatteryPassport, ServiceRecord


class MarketplaceView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        qs=MarketplaceListing.objects.filter(is_active=True)
        return Response([{"id":x.id,"listing_type":x.listing_type,"title":x.title,"description":x.description,"price_kes":x.price_kes,"specifications":x.specifications,"is_verified":x.is_verified,"owner":x.owner.username} for x in qs.order_by("-created_at")[:200]])
    def post(self,request):
        d=request.data
        x=MarketplaceListing.objects.create(owner=request.user,listing_type=d.get("listing_type","MOTORCYCLE"),
            title=d.get("title","").strip(),description=d.get("description",""),price_kes=d.get("price_kes") or None,
            specifications=d.get("specifications",{}) if isinstance(d.get("specifications",{}),dict) else {})
        return Response({"id":x.id,"title":x.title,"status":"PENDING_VERIFICATION"},status=201)


class FinanceOffersView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        qs=FinanceOffer.objects.filter(is_active=True)
        return Response([{"id":x.id,"title":x.title,"product_type":x.product_type,"target_market":x.target_market,
            "description":x.description,"deposit_percent":x.deposit_percent,"annual_interest_percent":x.annual_interest_percent,
            "term_months":x.term_months,"minimum_amount_kes":x.minimum_amount_kes,"maximum_amount_kes":x.maximum_amount_kes,
            "terms_url":x.terms_url,"provider":x.provider.username} for x in qs.order_by("-created_at")[:100]])
    def post(self,request):
        d=request.data
        x=FinanceOffer.objects.create(provider=request.user,title=d.get("title","").strip(),product_type=d.get("product_type","LOAN"),
            target_market=d.get("target_market","BOTH"),description=d.get("description",""),deposit_percent=d.get("deposit_percent") or None,
            annual_interest_percent=d.get("annual_interest_percent") or None,term_months=d.get("term_months") or None,
            minimum_amount_kes=d.get("minimum_amount_kes") or None,maximum_amount_kes=d.get("maximum_amount_kes") or None,
            terms_url=d.get("terms_url",""))
        return Response({"id":x.id,"title":x.title},status=201)


class FinanceApplicationsView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        qs=FinanceApplication.objects.filter(applicant=request.user)
        if request.user.is_staff: qs=FinanceApplication.objects.all()
        return Response([{"id":x.id,"offer":x.offer.title,"asset_description":x.asset_description,"requested_amount_kes":x.requested_amount_kes,
            "deposit_kes":x.deposit_kes,"status":x.status,"created_at":x.created_at} for x in qs.order_by("-created_at")[:100]])
    def post(self,request):
        d=request.data
        if not d.get("consent_to_contact"): return Response({"detail":"Consent to share this application with the financing provider is required."},status=400)
        try: offer=FinanceOffer.objects.get(pk=d.get("offer_id"),is_active=True)
        except FinanceOffer.DoesNotExist: return Response({"detail":"Finance offer not found."},status=404)
        x=FinanceApplication.objects.create(applicant=request.user,offer=offer,asset_description=d.get("asset_description",""),
            requested_amount_kes=d.get("requested_amount_kes"),deposit_kes=d.get("deposit_kes") or 0,
            applicant_type=d.get("applicant_type","INDIVIDUAL"),consent_to_contact=True)
        return Response({"id":x.id,"status":x.status,"message":"Application submitted to the listed financing provider. MotoInterop does not make credit decisions."},status=201)


class BatteryPassportView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        qs=BatteryPassport.objects.filter(current_owner=request.user)
        if request.user.is_staff: qs=BatteryPassport.objects.all()
        return Response([{"id":x.id,"serial_number":x.serial_number,"manufacturer":x.manufacturer,"model":x.model,"chemistry":x.chemistry,
            "nominal_voltage_v":x.nominal_voltage_v,"capacity_kwh":x.capacity_kwh,"state_of_health_percent":x.state_of_health_percent,
            "status":x.status,"source_name":x.source_name,"source_url":x.source_url,"specifications":x.specifications} for x in qs.order_by("-created_at")[:200]])
    def post(self,request):
        d=request.data
        x=BatteryPassport.objects.create(current_owner=request.user,serial_number=d.get("serial_number","").strip(),
            manufacturer=d.get("manufacturer","").strip(),model=d.get("model",""),chemistry=d.get("chemistry",""),
            nominal_voltage_v=d.get("nominal_voltage_v") or None,capacity_kwh=d.get("capacity_kwh") or None,
            state_of_health_percent=d.get("state_of_health_percent") or None,manufacture_date=d.get("manufacture_date") or None,
            specifications=d.get("specifications",{}) if isinstance(d.get("specifications",{}),dict) else {},
            source_name=d.get("source_name",""),source_url=d.get("source_url",""))
        return Response({"id":x.id,"serial_number":x.serial_number,"status":x.status},status=201)


class ServiceRecordsView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        qs=ServiceRecord.objects.filter(owner=request.user)
        return Response([{"id":x.id,"motorcycle_description":x.motorcycle_description,"service_centre":x.service_centre,
            "description":x.description,"status":x.status,"scheduled_for":x.scheduled_for,"battery_id":x.battery_id} for x in qs.order_by("-created_at")[:100]])
    def post(self,request):
        d=request.data
        battery=None
        if d.get("battery_id"):
            battery=BatteryPassport.objects.filter(pk=d["battery_id"],current_owner=request.user).first()
            if not battery: return Response({"detail":"Battery passport not found in your account."},status=404)
        x=ServiceRecord.objects.create(owner=request.user,battery=battery,motorcycle_description=d.get("motorcycle_description",""),
            service_centre=d.get("service_centre",""),description=d.get("description",""))
        return Response({"id":x.id,"status":x.status},status=201)



class MobilityAdminOverviewView(APIView):
    permission_classes=[IsAdminUser]
    def get(self,request):
        return Response({
            "users":get_user_model().objects.count(),
            "drivers_pending":DriverProfile.objects.filter(verification_status="PENDING").count(),
            "drivers_approved":DriverProfile.objects.filter(verification_status="APPROVED").count(),
            "stations_pending":MobilityStation.objects.filter(is_verified=False).count(),
            "listings_pending":MarketplaceListing.objects.filter(is_verified=False).count(),
            "bookings_open":MobilityBooking.objects.filter(status__in=["REQUESTED","ACCEPTED","ARRIVED","IN_PROGRESS"]).count(),
            "support_open":SupportTicket.objects.filter(status__in=["OPEN","IN_PROGRESS"]).count(),
            "finance_applications":FinanceApplication.objects.count(),
            "payments_pending":WalletTransaction.objects.filter(status="PENDING").count(),
            "notifications_failed":NotificationMessage.objects.filter(status="FAILED").count(),
        })


class MobilityAdminReviewView(APIView):
    permission_classes=[IsAdminUser]
    def post(self,request,kind,object_id):
        action=str(request.data.get("action","")).upper()
        if action not in {"APPROVE","REJECT"}: return Response({"detail":"Action must be APPROVE or REJECT."},status=400)
        if kind=="driver":
            try: obj=DriverProfile.objects.get(pk=object_id)
            except DriverProfile.DoesNotExist: return Response({"detail":"Driver not found."},status=404)
            obj.verification_status="APPROVED" if action=="APPROVE" else "SUSPENDED"; obj.save(update_fields=["verification_status"])
        elif kind=="station":
            try: obj=MobilityStation.objects.get(pk=object_id)
            except MobilityStation.DoesNotExist: return Response({"detail":"Station not found."},status=404)
            obj.is_verified=action=="APPROVE"; obj.save(update_fields=["is_verified"])
        elif kind=="listing":
            try: obj=MarketplaceListing.objects.get(pk=object_id)
            except MarketplaceListing.DoesNotExist: return Response({"detail":"Listing not found."},status=404)
            obj.is_verified=action=="APPROVE"; obj.is_active=action=="APPROVE"; obj.save(update_fields=["is_verified","is_active"])
        else: return Response({"detail":"Unsupported review type."},status=400)
        return Response({"id":obj.id,"kind":kind,"action":action})


def find_whatsapp_user(sender_wa_id):
    """
    Find a MotoInterop account matching a WhatsApp sender ID.
    Supports Kenyan local and international phone formats.
    """
    sender = str(sender_wa_id).strip()

    candidates = {sender, f"+{sender}"}

    if sender.startswith("254") and len(sender) == 12:
        candidates.add("0" + sender[3:])

    if sender.startswith("0") and len(sender) == 10:
        candidates.add("254" + sender[1:])

    account = (
        UserAccount.objects
        .select_related("user")
        .filter(phone_number__in=candidates)
        .first()
    )

    return account.user if account else None


def extract_whatsapp_message(message):
    """Extract supported incoming WhatsApp message content."""
    raw_type = message.get("type", "OTHER").upper()

    type_mapping = {
        "TEXT": "TEXT",
        "IMAGE": "IMAGE",
        "VIDEO": "VIDEO",
        "AUDIO": "AUDIO",
        "DOCUMENT": "DOCUMENT",
        "LOCATION": "LOCATION",
        "CONTACTS": "CONTACTS",
        "INTERACTIVE": "INTERACTIVE",
    }

    message_type = type_mapping.get(raw_type, "OTHER")

    text_body = ""
    media_id = ""

    if raw_type == "TEXT":
        text_body = message.get("text", {}).get("body", "")

    elif raw_type in {"IMAGE", "VIDEO", "AUDIO", "DOCUMENT"}:
        media_id = message.get(raw_type.lower(), {}).get("id", "")
        text_body = message.get(raw_type.lower(), {}).get("caption", "")

    elif raw_type == "LOCATION":
        location = message.get("location", {})
        text_body = json.dumps({
            "latitude": location.get("latitude"),
            "longitude": location.get("longitude"),
            "name": location.get("name"),
            "address": location.get("address"),
        })

    elif raw_type == "INTERACTIVE":
        interactive = message.get("interactive", {})

        reply = (
            interactive.get("button_reply")
            or interactive.get("list_reply")
            or {}
        )

        text_body = reply.get("title") or reply.get("id", "")

    elif raw_type == "CONTACTS":
        text_body = "Contact shared through WhatsApp."

    return message_type, text_body, media_id


class WhatsAppWebhookView(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request):
        mode = request.query_params.get("hub.mode", "")
        token = request.query_params.get("hub.verify_token", "")
        challenge = request.query_params.get("hub.challenge", "")

        expected_token = os.getenv(
            "META_WEBHOOK_VERIFY_TOKEN",
            "",
        )

        if (
            not expected_token
            or mode != "subscribe"
            or not token
            or not secrets.compare_digest(token, expected_token)
        ):
            return HttpResponse("Forbidden", status=403)

        return HttpResponse(
            challenge,
            content_type="text/plain",
            status=200,
        )

    def post(self, request):
        app_secret = os.getenv("META_APP_SECRET", "")

        if not app_secret:
            return Response(
                {"detail": "Webhook signature verification is not configured."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        signature = request.headers.get(
            "X-Hub-Signature-256",
            "",
        )

        expected_signature = (
            "sha256="
            + hmac.new(
                app_secret.encode("utf-8"),
                request.body,
                hashlib.sha256,
            ).hexdigest()
        )

        if not signature or not hmac.compare_digest(
            signature,
            expected_signature,
        ):
            return Response(
                {"detail": "Invalid webhook signature."},
                status=status.HTTP_403_FORBIDDEN,
            )

        try:
            payload = json.loads(request.body.decode("utf-8"))
        except (json.JSONDecodeError, UnicodeDecodeError):
            return Response(
                {"detail": "Invalid JSON payload."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if payload.get("object") != "whatsapp_business_account":
            return Response(
                {"status": "ignored"},
                status=status.HTTP_200_OK,
            )

        expected_waba_id = os.getenv(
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

                for change in entry.get("changes", []):
                    value = change.get("value", {})

                    if change.get("field") != "messages":
                        continue

                    metadata = value.get("metadata", {})
                    phone_number_id = metadata.get(
                        "phone_number_id", ""
                    )

                    if str(phone_number_id) != expected_phone_number_id:
                        continue

                    contacts = {
                        contact.get("wa_id"): contact.get(
                            "profile", {}
                        ).get("name", "")
                        for contact in value.get("contacts", [])
                    }

                    for message in value.get("messages", []):
                        message_id = message.get("id")
                        sender = message.get("from")

                        if not message_id or not sender:
                            continue

                        message_type, text_body, media_id = (
                            extract_whatsapp_message(message)
                        )

                        timestamp = message.get("timestamp")
                        provider_timestamp = None

                        if timestamp:
                            try:
                                provider_timestamp = datetime.fromtimestamp(
                                    int(timestamp),
                                    tz=dt_timezone.utc,
                                )
                            except (ValueError, TypeError, OverflowError):
                                provider_timestamp = None

                        WhatsAppInboundMessage.objects.get_or_create(
                            provider_message_id=message_id,
                            defaults={
                                "sender_wa_id": sender,
                                "sender_name": contacts.get(sender, ""),
                                "phone_number_id": phone_number_id,
                                "message_type": message_type,
                                "text_body": text_body,
                                "media_id": media_id,
                                "provider_timestamp": provider_timestamp,
                                "user": find_whatsapp_user(sender),
                            },
                        )

        return Response(
            {"status": "received"},
            status=status.HTTP_200_OK,
        )

class WhatsAppInboxView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        messages = (
            WhatsAppInboundMessage.objects
            .filter(user=request.user)
            .order_by("-created_at")[:100]
        )

        return Response({
            "count": len(messages),
            "messages": [
                {
                    "id": message.id,
                    "provider_message_id": message.provider_message_id,
                    "sender": message.sender_wa_id,
                    "sender_name": message.sender_name,
                    "message_type": message.message_type,
                    "text": message.text_body,
                    "media_id": message.media_id,
                    "received_at": message.provider_timestamp,
                    "created_at": message.created_at,
                }
                for message in messages
            ],
        })
