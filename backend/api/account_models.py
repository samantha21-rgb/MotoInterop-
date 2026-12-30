
from django.conf import settings
from django.db import models

class UserAccount(models.Model):
    ROLE_CHOICES = [
        ("CUSTOMER","Customer"),("DRIVER","Driver"),("FLEET_OPERATOR","Fleet operator"),
        ("MANUFACTURER","Manufacturer"),("BATTERY_SUPPLIER","Battery supplier"),
        ("STATION_OPERATOR","Station operator"),("DEALER","Dealer / distributor"),
        ("MECHANIC","Mechanic / service centre"),("DELIVERY_COMPANY","Delivery company"),
        ("FINANCIER","Financing partner"),("INSURER","Insurance provider"),
        ("RESEARCHER","Researcher / university"),("REGULATOR","Regulator"),
        ("ENGINEER","Engineer"),("PLATFORM_ADMIN","Platform administrator"),
    ]
    ACCOUNT_TYPES=[("INDIVIDUAL","Individual"),("ORGANISATION","Organisation")]
    user=models.OneToOneField(settings.AUTH_USER_MODEL,on_delete=models.CASCADE,related_name="motointerop_account")
    role=models.CharField(max_length=24,choices=ROLE_CHOICES,default="ENGINEER")
    account_type=models.CharField(max_length=16,choices=ACCOUNT_TYPES,default="INDIVIDUAL")
    phone_number=models.CharField(max_length=24,blank=True)
    organisation_name=models.CharField(max_length=180,blank=True)
    is_verified=models.BooleanField(default=False)
    email_verified=models.BooleanField(default=False)
    phone_verified=models.BooleanField(default=False)
    stakeholder_categories=models.JSONField(default=list,blank=True)
    profile_data=models.JSONField(default=dict,blank=True)
    profile_photo = models.ImageField(
    upload_to="profile_photos/",
    blank=True,
    null=True
)
    service_preferences=models.JSONField(default=list,blank=True)
    sms_opt_in=models.BooleanField(default=False)
    email_opt_in=models.BooleanField(default=False)
    whatsapp_opt_in=models.BooleanField(default=False)
    created_at=models.DateTimeField(auto_now_add=True)
