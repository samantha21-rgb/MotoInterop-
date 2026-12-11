from django.core.management.base import BaseCommand
from django.contrib.auth.models import User
from api.models import *
class Command(BaseCommand):
    help="Create a clearly synthetic MotoInterop demo workspace and component profiles."
    def handle(self,*args,**opts):
        user,_=User.objects.get_or_create(username="moto_builder_2026",defaults={"email":"demo@example.invalid"})
        if not user.has_usable_password(): user.set_password("MotoInteropDemo2026!")
        user.set_password("MotoInteropDemo2026!"); user.save()
        ws,_=Workspace.objects.get_or_create(owner=user,name="MotoInterop Demonstration Workspace")
        demo=[
        ("Urban 72 Demo A","VEHICLE",{"nominal_voltage_v":72,"required_continuous_a":45,"required_peak_a":90,"allowed_chemistries":["LFP","NMC"],"connector":"CHOGORI_X1","pinout":"PINOUT_A","mounting_interface":"CASE_A","battery_bay_mm":{"length":360,"width":220,"height":150}}),
        ("Pack 72 Demo A","BATTERY",{"voltage_min_v":60,"voltage_max_v":84,"continuous_discharge_a":60,"peak_discharge_a":120,"chemistry":"LFP","connector":"CHOGORI_X1","pinout":"PINOUT_A","mounting_interface":"CASE_A","dimensions_mm":{"length":340,"width":200,"height":130},"required_charge_current_a":20,"bms_protocol":"CAN_DEMO_V1","required_bms_signals":["pack_voltage","pack_current","state_of_charge","fault_code"]}),
        ("Dual-Port Swap Station Demo A","STATION",{"voltage_min_v":60,"voltage_max_v":84,"max_charge_current_a":30,"supported_chemistries":["LFP","NMC"],"connector":"CHOGORI_X1","protocol":"CAN_DEMO_V1","supported_bms_signals":["pack_voltage","pack_current","state_of_charge","fault_code"]})]
        for name,typ,spec in demo:
            TechnicalProfile.objects.get_or_create(workspace=ws,name=name,component_type=typ,defaults={"specifications":spec,"evidence_level":"SYNTHETIC_DEMO","created_by":user,"manufacturer":"MotoInterop Demo"})
        self.stdout.write(self.style.SUCCESS("Demo account and synthetic profiles ready. Change the demo password before sharing."))
