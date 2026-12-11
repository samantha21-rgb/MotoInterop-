
from django.conf import settings
from django.db import models


class MarketplaceListing(models.Model):
    TYPES=[("MOTORCYCLE","Electric motorcycle"),("BATTERY","Battery pack"),("PART","Spare part"),("SERVICE","Service")]
    owner=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.PROTECT,related_name="mobility_marketplace_listings")
    listing_type=models.CharField(max_length=16,choices=TYPES)
    title=models.CharField(max_length=180)
    description=models.TextField(blank=True)
    price_kes=models.DecimalField(max_digits=12,decimal_places=2,null=True,blank=True)
    specifications=models.JSONField(default=dict,blank=True)
    is_active=models.BooleanField(default=True)
    is_verified=models.BooleanField(default=False)
    created_at=models.DateTimeField(auto_now_add=True)
    updated_at=models.DateTimeField(auto_now=True)


class FinanceOffer(models.Model):
    PRODUCT_TYPES=[("HIRE_PURCHASE","Hire purchase"),("LOAN","Asset / vehicle loan"),("LEASING","Leasing"),("FLEET_FINANCE","Fleet financing")]
    TARGETS=[("INDIVIDUAL","Individual"),("BUSINESS","Business / fleet"),("BOTH","Both")]
    provider=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.PROTECT,related_name="mobility_finance_offers")
    title=models.CharField(max_length=180)
    product_type=models.CharField(max_length=20,choices=PRODUCT_TYPES)
    target_market=models.CharField(max_length=12,choices=TARGETS,default="BOTH")
    description=models.TextField(blank=True)
    deposit_percent=models.DecimalField(max_digits=5,decimal_places=2,null=True,blank=True)
    annual_interest_percent=models.DecimalField(max_digits=5,decimal_places=2,null=True,blank=True)
    term_months=models.PositiveSmallIntegerField(null=True,blank=True)
    minimum_amount_kes=models.DecimalField(max_digits=12,decimal_places=2,null=True,blank=True)
    maximum_amount_kes=models.DecimalField(max_digits=12,decimal_places=2,null=True,blank=True)
    terms_url=models.URLField(blank=True)
    is_active=models.BooleanField(default=True)
    created_at=models.DateTimeField(auto_now_add=True)


class FinanceApplication(models.Model):
    STATUSES=[("SUBMITTED","Submitted"),("UNDER_REVIEW","Under review"),("MORE_INFO","More information required"),("APPROVED","Approved by provider"),("DECLINED","Declined by provider"),("WITHDRAWN","Withdrawn")]
    applicant=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.PROTECT,related_name="mobility_finance_applications")
    offer=models.ForeignKey(FinanceOffer,on_delete=models.PROTECT,related_name="applications")
    asset_description=models.CharField(max_length=255)
    requested_amount_kes=models.DecimalField(max_digits=12,decimal_places=2)
    deposit_kes=models.DecimalField(max_digits=12,decimal_places=2,default=0)
    applicant_type=models.CharField(max_length=12,choices=[("INDIVIDUAL","Individual"),("BUSINESS","Business")])
    consent_to_contact=models.BooleanField(default=False)
    status=models.CharField(max_length=16,choices=STATUSES,default="SUBMITTED")
    provider_notes=models.TextField(blank=True)
    created_at=models.DateTimeField(auto_now_add=True)
    updated_at=models.DateTimeField(auto_now=True)


class BatteryPassport(models.Model):
    STATUS=[("ACTIVE","Active"),("SERVICE","Under service"),("RETIRED","Retired"),("UNKNOWN","Unknown")]
    serial_number=models.CharField(max_length=100,unique=True)
    manufacturer=models.CharField(max_length=180)
    model=models.CharField(max_length=160,blank=True)
    chemistry=models.CharField(max_length=80,blank=True)
    nominal_voltage_v=models.DecimalField(max_digits=8,decimal_places=2,null=True,blank=True)
    capacity_kwh=models.DecimalField(max_digits=8,decimal_places=3,null=True,blank=True)
    state_of_health_percent=models.DecimalField(max_digits=5,decimal_places=2,null=True,blank=True)
    manufacture_date=models.DateField(null=True,blank=True)
    current_owner=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.PROTECT,related_name="mobility_battery_passports")
    status=models.CharField(max_length=12,choices=STATUS,default="ACTIVE")
    specifications=models.JSONField(default=dict,blank=True)
    source_name=models.CharField(max_length=180,blank=True)
    source_url=models.URLField(blank=True)
    created_at=models.DateTimeField(auto_now_add=True)
    updated_at=models.DateTimeField(auto_now=True)


class ServiceRecord(models.Model):
    STATUSES=[("REQUESTED","Requested"),("BOOKED","Booked"),("IN_PROGRESS","In progress"),("COMPLETED","Completed"),("CANCELLED","Cancelled")]
    owner=models.ForeignKey(settings.AUTH_USER_MODEL,on_delete=models.PROTECT,related_name="mobility_service_records")
    battery=models.ForeignKey(BatteryPassport,on_delete=models.PROTECT,related_name="service_records",null=True,blank=True)
    motorcycle_description=models.CharField(max_length=180,blank=True)
    service_centre=models.CharField(max_length=180,blank=True)
    description=models.TextField()
    status=models.CharField(max_length=16,choices=STATUSES,default="REQUESTED")
    scheduled_for=models.DateTimeField(null=True,blank=True)
    completed_at=models.DateTimeField(null=True,blank=True)
    created_at=models.DateTimeField(auto_now_add=True)
