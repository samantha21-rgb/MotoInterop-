
import hashlib, secrets, urllib.parse, urllib.request, urllib.error, base64, json, os
from datetime import timedelta
from decimal import Decimal
from django.conf import settings
from django.contrib.auth import get_user_model
from django.db import transaction
from django.contrib.auth.hashers import make_password, check_password
from django.core.mail import send_mail
from django.utils import timezone
from rest_framework import serializers, status
from rest_framework.permissions import IsAuthenticated, AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.throttling import UserRateThrottle
from .mobility_models import (MobilityStation, DriverProfile, MobilityBooking, DriverLocationPing,
    OTPChallenge, NotificationMessage, SupportTicket, WalletTransaction, MpesaPayment)



def deliver_sms(phone, message):
    username = getattr(settings, "AT_USERNAME", "")
    api_key = getattr(settings, "AT_API_KEY", "")
    if not username or not api_key:
        if settings.DEBUG:
            print(f"[MotoInterop DEMO SMS] to={phone} message={message}")
            return "DEMO"
        raise RuntimeError("SMS provider is not configured.")
    endpoint = "https://api.sandbox.africastalking.com/version1/messaging" if getattr(settings,"AT_ENVIRONMENT","sandbox")=="sandbox" else "https://api.africastalking.com/version1/messaging"
    payload = urllib.parse.urlencode({"username":username,"to":phone,"message":message,
        **({"from":settings.AT_SENDER_ID} if getattr(settings,"AT_SENDER_ID","") else {})}).encode()
    req=urllib.request.Request(endpoint,data=payload,headers={"apiKey":api_key,"Accept":"application/json"})
    with urllib.request.urlopen(req,timeout=15) as response:
        return response.read().decode("utf-8","replace")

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
                  "destination_latitude","destination_longitude","estimated_distance_km","estimated_fare",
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
    permission_classes=[IsAuthenticated]
    def get(self,request):
        role = getattr(getattr(request.user,"motointerop_account",None),"role","")
        if role == "DRIVER":
            qs = MobilityBooking.objects.filter(driver=request.user) | MobilityBooking.objects.filter(driver__isnull=True,status="REQUESTED")
        else:
            qs=MobilityBooking.objects.filter(customer=request.user) | MobilityBooking.objects.filter(driver=request.user)
        return Response(BookingSerializer(qs.distinct().order_by("-created_at")[:100],many=True).data)
    def post(self,request):
        account=getattr(request.user,"motointerop_account",None)
        if not account or not account.is_verified:
            return Response({"detail":"Verify your mobile number before requesting a ride or delivery."},status=403)
        serializer=BookingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        booking=serializer.save(customer=request.user)
        return Response(BookingSerializer(booking).data,status=201)


class BookingActionView(APIView):
    permission_classes=[IsAuthenticated]
    def post(self,request,booking_id,action):
        try: booking=MobilityBooking.objects.get(pk=booking_id)
        except MobilityBooking.DoesNotExist: return Response({"detail":"Booking not found."},status=404)
        now=timezone.now()
        if action=="accept":
            profile=getattr(request.user,"mobility_driver_profile",None)
            if not profile or profile.verification_status!="APPROVED" or not profile.is_online:
                return Response({"detail":"An approved, online driver profile is required."},status=403)
            if booking.status!="REQUESTED" or booking.driver_id:
                return Response({"detail":"This booking is no longer available."},status=409)
            booking.driver=request.user; booking.status="ACCEPTED"; booking.accepted_at=now
        elif action=="arrived":
            if booking.driver_id!=request.user.id or booking.status!="ACCEPTED": return Response({"detail":"Not permitted for this booking."},status=403)
            booking.status="ARRIVED"
        elif action=="start":
            if booking.customer_id!=request.user.id or booking.status!="ARRIVED": return Response({"detail":"Only the customer can confirm pickup."},status=403)
            code=request.data.get("otp","")
            challenge=OTPChallenge.objects.filter(user=request.user,purpose="PICKUP",consumed_at__isnull=True,expires_at__gt=now).order_by("-created_at").first()
            if not challenge or not check_password(str(code),challenge.code_hash):
                return Response({"detail":"Valid pickup OTP required."},status=400)
            challenge.consumed_at=now; challenge.save(update_fields=["consumed_at"])
            booking.status="IN_PROGRESS"; booking.started_at=now
        elif action=="complete":
            if booking.driver_id!=request.user.id or booking.status!="IN_PROGRESS": return Response({"detail":"Not permitted for this booking."},status=403)
            code=request.data.get("otp","")
            challenge=OTPChallenge.objects.filter(user=booking.customer,purpose="COMPLETION",consumed_at__isnull=True,expires_at__gt=now).order_by("-created_at").first()
            if not challenge or not check_password(str(code),challenge.code_hash):
                return Response({"detail":"Customer completion OTP required."},status=400)
            challenge.consumed_at=now; challenge.save(update_fields=["consumed_at"])
            booking.status="COMPLETED"; booking.completed_at=now
        elif action=="cancel":
            if request.user.id not in [booking.customer_id,booking.driver_id] or booking.status in ["COMPLETED","CANCELLED"]:
                return Response({"detail":"Cancellation is not permitted."},status=403)
            booking.status="CANCELLED"
        else: return Response({"detail":"Unsupported action."},status=400)
        booking.save()
        message=f"Booking {booking.reference} status is now {booking.get_status_display()}."
        dispatch_user_message(booking.customer,"IN_APP","Booking update",message)
        dispatch_user_message(booking.customer,"SMS","MotoInterop booking update",message)
        dispatch_user_message(booking.customer,"EMAIL","MotoInterop booking update",message)
        dispatch_user_message(booking.customer,"WHATSAPP","MotoInterop booking update",message)
        return Response(BookingSerializer(booking).data)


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
    permission_classes=[IsAuthenticated]
    throttle_classes=[OTPThrottle]
    def post(self,request):
        phone=str(request.data.get("phone_number","")).strip()
        if not phone:
            account=getattr(request.user,"motointerop_account",None)
            phone=account.phone_number if account else ""
        purpose=str(request.data.get("purpose","PHONE_VERIFY")).upper()
        if not phone or len(phone)>24: return Response({"detail":"A valid phone number is required."},status=400)
        if purpose not in dict(OTPChallenge.PURPOSES): return Response({"detail":"Unsupported OTP purpose."},status=400)
        code=f"{secrets.randbelow(1000000):06d}"
        OTPChallenge.objects.create(user=request.user,phone_number=phone,purpose=purpose,code_hash=make_password(code),expires_at=timezone.now()+timedelta(minutes=5))
        # OTP is never returned to the browser. Deliver by SMS when Africa's Talking
        # credentials are configured; otherwise development uses a clearly labelled console demo.
        try:
            delivery = deliver_sms(phone, f"Your MotoInterop verification code is {code}. It expires in five minutes.")
            NotificationMessage.objects.create(recipient=request.user,channel="SMS",subject="Verification code",
                body="A verification code was requested.",status="DEMO" if delivery=="DEMO" else "SENT")
        except Exception:
            return Response({"detail":"OTP delivery is temporarily unavailable. Check SMS provider configuration."},status=503)
        return Response({"detail":"A verification code has been sent. It expires in five minutes."},status=202)


class OTPVerifyView(APIView):
    permission_classes=[IsAuthenticated]
    throttle_classes=[OTPThrottle]
    def post(self,request):
        code=str(request.data.get("code","")).strip()
        purpose=str(request.data.get("purpose","PHONE_VERIFY")).upper()
        challenge=OTPChallenge.objects.filter(user=request.user,purpose=purpose,consumed_at__isnull=True,expires_at__gt=timezone.now()).order_by("-created_at").first()
        if not challenge: return Response({"detail":"No active code. Request a new one."},status=400)
        if challenge.attempts>=5: return Response({"detail":"Too many attempts. Request a new code."},status=429)
        challenge.attempts+=1
        if not check_password(code,challenge.code_hash):
            challenge.save(update_fields=["attempts"]); return Response({"detail":"Incorrect verification code."},status=400)
        challenge.consumed_at=timezone.now(); challenge.save(update_fields=["attempts","consumed_at"])
        if purpose=="PHONE_VERIFY":
            account=getattr(request.user,"motointerop_account",None)
            if account:
                account.phone_number=challenge.phone_number
                account.is_verified=True
                account.save(update_fields=["phone_number","is_verified"])
        return Response({"verified":True,"purpose":purpose})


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
        elif channel=="SMS":
            result=deliver_sms(account.phone_number,body)
            status_value="DEMO" if result=="DEMO" else "SENT"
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
    permission_classes=[IsAuthenticated]
    def get(self,request):
        account=getattr(request.user,"motointerop_account",None)
        if not account: return Response({"detail":"Account profile not found."},status=404)
        return Response({"sms_opt_in":account.sms_opt_in,"email_opt_in":account.email_opt_in,"whatsapp_opt_in":account.whatsapp_opt_in})
    def patch(self,request):
        account=getattr(request.user,"motointerop_account",None)
        if not account: return Response({"detail":"Account profile not found."},status=404)
        for field in ["sms_opt_in","email_opt_in","whatsapp_opt_in"]:
            if field in request.data: setattr(account,field,bool(request.data[field]))
        account.save(update_fields=["sms_opt_in","email_opt_in","whatsapp_opt_in"])
        return self.get(request)


class NotificationListView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        qs=NotificationMessage.objects.filter(recipient=request.user).order_by("-created_at")[:100]
        return Response([{"id":n.id,"channel":n.channel,"subject":n.subject,"body":n.body,"status":n.status,"created_at":n.created_at} for n in qs])



def daraja_request(url, payload=None, headers=None):
    data=json.dumps(payload).encode() if payload is not None else None
    req=urllib.request.Request(url,data=data,headers=headers or {},method="POST" if payload is not None else "GET")
    with urllib.request.urlopen(req,timeout=25) as response:
        return json.loads(response.read().decode("utf-8"))


class MpesaSTKPushView(APIView):
    permission_classes=[IsAuthenticated]
    def post(self,request):
        consumer=os.getenv("DARAJA_CONSUMER_KEY",""); secret=os.getenv("DARAJA_CONSUMER_SECRET","")
        shortcode=os.getenv("DARAJA_SHORTCODE",""); passkey=os.getenv("DARAJA_PASSKEY","")
        callback=os.getenv("DARAJA_CALLBACK_URL",""); environment=os.getenv("DARAJA_ENVIRONMENT","sandbox")
        if not all([consumer,secret,shortcode,passkey,callback]):
            return Response({"detail":"Daraja is not configured. Add sandbox credentials and a public HTTPS callback URL to backend/.env."},status=503)
        if not settings.DEBUG and not callback.startswith("https://"):
            return Response({"detail":"Production Daraja callback must use HTTPS."},status=400)
        phone=str(request.data.get("phone_number","")).replace(" ","").replace("+","")
        if phone.startswith("0"): phone="254"+phone[1:]
        amount=request.data.get("amount")
        idem=str(request.headers.get("Idempotency-Key") or request.data.get("idempotency_key") or "").strip()
        if not phone.startswith("254") or len(phone)!=12 or not phone.isdigit():
            return Response({"detail":"Enter a valid Kenyan mobile number, for example 2547XXXXXXXX."},status=400)
        try: amount_int=int(Decimal(str(amount)))
        except Exception: return Response({"detail":"Enter a valid payment amount."},status=400)
        if amount_int<1 or amount_int>250000: return Response({"detail":"Amount must be between KES 1 and KES 250,000."},status=400)
        if not idem or len(idem)>100: return Response({"detail":"A unique idempotency_key is required."},status=400)
        existing=WalletTransaction.objects.filter(idempotency_key=idem).first()
        if existing:
            payment=getattr(existing,"mpesa_payment",None)
            return Response({"reference":existing.reference,"status":existing.status,"checkout_request_id":payment.checkout_request_id if payment else None},status=200)
        base="https://sandbox.safaricom.co.ke" if environment=="sandbox" else "https://api.safaricom.co.ke"
        try:
            token_data=daraja_request(base+"/oauth/v1/generate?grant_type=client_credentials",headers={"Authorization":"Basic "+base64.b64encode(f"{consumer}:{secret}".encode()).decode()})
            access=token_data["access_token"]
            timestamp=timezone.now().strftime("%Y%m%d%H%M%S")
            password=base64.b64encode(f"{shortcode}{passkey}{timestamp}".encode()).decode()
            payload={"BusinessShortCode":shortcode,"Password":password,"Timestamp":timestamp,
                "TransactionType":"CustomerPayBillOnline","Amount":amount_int,"PartyA":phone,"PartyB":shortcode,
                "PhoneNumber":phone,"CallBackURL":callback,"AccountReference":"MotoInterop",
                "TransactionDesc":"MotoInterop wallet top-up"}
            result=daraja_request(base+"/mpesa/stkpush/v1/processrequest",payload,{"Authorization":f"Bearer {access}","Content-Type":"application/json"})
            if result.get("ResponseCode") not in {"0",0}:
                return Response({"detail":result.get("ResponseDescription","Daraja rejected the STK request."),"provider_response":result},status=502)
            with transaction.atomic():
                wallet=WalletTransaction.objects.create(user=request.user,transaction_type="TOPUP",amount=Decimal(amount_int),
                    status="PENDING",provider="MPESA",idempotency_key=idem)
                payment=MpesaPayment.objects.create(wallet_transaction=wallet,user=request.user,phone_number=phone,
                    amount=Decimal(amount_int),merchant_request_id=result.get("MerchantRequestID",""),
                    checkout_request_id=result.get("CheckoutRequestID",""),status="PENDING")
            return Response({"reference":wallet.reference,"status":"PENDING","message":"STK push sent. Complete the prompt on your phone.","checkout_request_id":payment.checkout_request_id},status=202)
        except Exception as exc:
            return Response({"detail":"Daraja request failed. Check credentials, network access and callback configuration.","provider_error":str(exc)[:240]},status=502)


class MpesaCallbackView(APIView):
    permission_classes=[AllowAny]
    authentication_classes=[]
    def post(self,request):
        body=request.data.get("Body",{}) if isinstance(request.data,dict) else {}
        callback=body.get("stkCallback",{}) if isinstance(body,dict) else {}
        checkout=callback.get("CheckoutRequestID")
        if not checkout: return Response({"ResultCode":1,"ResultDesc":"Missing CheckoutRequestID"},status=400)
        try: payment=MpesaPayment.objects.select_related("wallet_transaction").get(checkout_request_id=checkout)
        except MpesaPayment.DoesNotExist: return Response({"ResultCode":0,"ResultDesc":"Acknowledged"})
        code=str(callback.get("ResultCode",""))
        payment.callback_payload=request.data if isinstance(request.data,dict) else {}
        payment.result_code=code
        payment.result_description=str(callback.get("ResultDesc",""))[:255]
        wallet=payment.wallet_transaction
        if code=="0":
            # Treat the callback as a notification, not sufficient proof on its own.
            # Confirm by querying Daraja before crediting the wallet.
            consumer=os.getenv("DARAJA_CONSUMER_KEY",""); secret=os.getenv("DARAJA_CONSUMER_SECRET","")
            shortcode=os.getenv("DARAJA_SHORTCODE",""); passkey=os.getenv("DARAJA_PASSKEY","")
            environment=os.getenv("DARAJA_ENVIRONMENT","sandbox")
            try:
                base="https://sandbox.safaricom.co.ke" if environment=="sandbox" else "https://api.safaricom.co.ke"
                token=daraja_request(base+"/oauth/v1/generate?grant_type=client_credentials",headers={"Authorization":"Basic "+base64.b64encode(f"{consumer}:{secret}".encode()).decode()})["access_token"]
                timestamp=timezone.now().strftime("%Y%m%d%H%M%S")
                password=base64.b64encode(f"{shortcode}{passkey}{timestamp}".encode()).decode()
                query=daraja_request(base+"/mpesa/stkpushquery/v1/query",{"BusinessShortCode":shortcode,"Password":password,
                    "Timestamp":timestamp,"CheckoutRequestID":checkout},{"Authorization":f"Bearer {token}","Content-Type":"application/json"})
                if str(query.get("ResultCode"))=="0":
                    metadata=callback.get("CallbackMetadata",{}).get("Item",[])
                    values={item.get("Name"):item.get("Value") for item in metadata if isinstance(item,dict)}
                    payment.status="CONFIRMED"; payment.mpesa_receipt_number=str(values.get("MpesaReceiptNumber",""))
                    wallet.status="CONFIRMED"; wallet.provider_reference=payment.mpesa_receipt_number
                else:
                    payment.status="PENDING"; wallet.status="PENDING"
                    payment.result_description=(str(query.get("ResultDesc","Awaiting Daraja confirmation"))[:255])
            except Exception:
                payment.status="UNKNOWN"; wallet.status="PENDING"
                payment.result_description="Callback received; provider status query could not be completed."
        else:
            payment.status="FAILED"; wallet.status="FAILED"
        payment.save()
        wallet.save(update_fields=["status","provider_reference"])
        NotificationMessage.objects.create(recipient=payment.user,channel="IN_APP",
            subject="M-Pesa payment "+payment.status.lower(),
            body=("Your wallet top-up has been confirmed." if payment.status=="CONFIRMED" else "Your M-Pesa payment status is "+payment.status.lower()+"."),
            status="SENT")
        return Response({"ResultCode":0,"ResultDesc":"Accepted"})


class WalletView(APIView):
    permission_classes=[IsAuthenticated]
    def get(self,request):
        rows=WalletTransaction.objects.filter(user=request.user).order_by("-created_at")[:100]
        balance=sum((x.amount if x.transaction_type in ["TOPUP","REFUND"] else -x.amount for x in rows if x.status=="CONFIRMED"),Decimal("0.00"))
        return Response({"currency":"KES","balance":balance,"transactions":[{"reference":x.reference,"type":x.transaction_type,"amount":x.amount,"status":x.status,"provider":x.provider,"created_at":x.created_at} for x in rows]})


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


