from decimal import Decimal, InvalidOperation
CHECKS=[
 ("voltage_range","Voltage operating range","battery.voltage_min_v <= vehicle.nominal_voltage_v <= battery.voltage_max_v"),
 ("continuous_current","Continuous discharge current","battery.continuous_discharge_a >= vehicle.required_continuous_a"),
 ("peak_current","Peak discharge current","battery.peak_discharge_a >= vehicle.required_peak_a"),
 ("chemistry","Battery chemistry","vehicle.allowed_chemistries includes battery.chemistry"),
 ("connector","Electrical connector","vehicle.connector == battery.connector"),
 ("pinout","Connector pinout","vehicle.pinout == battery.pinout"),
 ("mounting","Battery mounting interface","vehicle.mounting_interface == battery.mounting_interface"),
 ("envelope","Battery physical envelope","battery dimensions fit vehicle battery_bay"),
 ("station_voltage","Station voltage range","station.voltage range covers battery voltage"),
 ("station_current","Station charge current","station.max_charge_current_a >= battery.required_charge_current_a"),
 ("station_chemistry","Station chemistry support","station.supported_chemistries includes battery.chemistry"),
 ("station_connector","Station connector","station.connector == battery.connector"),
 ("protocol","BMS protocol","station.protocol == battery.bms_protocol"),
 ("bms_signals","BMS signal contract","required signals are supported by station"),
]
def get(obj,path,default=None):
    cur=obj
    for part in path.split("."):
        if not isinstance(cur,dict) or part not in cur: return default
        cur=cur[part]
    return cur
def numeric(v):
    try: return Decimal(str(v))
    except (InvalidOperation,TypeError): return None
def check(key,label,rule,condition,detail):
    status="UNKNOWN" if condition is None else ("PASS" if condition else "FAIL")
    return {"key":key,"name":label,"rule":rule,"status":status,"detail":detail}
def run_compatibility(vehicle,battery,station):
    v,b,s=vehicle.specifications,battery.specifications,station.specifications
    out=[]
    def compare_num(key,label,rule,a,bv,op,unit):
        x,y=numeric(a),numeric(bv)
        ok=None if x is None or y is None else (op(x,y))
        detail=f"Observed {a} {unit}; required {bv} {unit}" if a is not None and bv is not None else "Required technical evidence is missing."
        out.append(check(key,label,rule,ok,detail))
    compare_num("voltage_range","Voltage operating range","Battery range must contain vehicle nominal voltage",v.get("nominal_voltage_v"),b.get("voltage_min_v"),lambda x,y:x>=y,"V")
    # upper bound is folded into detail and result for clarity
    x=numeric(v.get("nominal_voltage_v")); lo=numeric(b.get("voltage_min_v")); hi=numeric(b.get("voltage_max_v"))
    out[-1]["status"]="UNKNOWN" if None in (x,lo,hi) else ("PASS" if lo<=x<=hi else "FAIL")
    out[-1]["detail"]=f"Vehicle nominal {x} V; battery range {lo}–{hi} V." if None not in (x,lo,hi) else "Nominal voltage or battery operating range missing."
    for key,label,rule,required,available in [
      ("continuous_current","Continuous discharge current","Battery continuous rating must meet vehicle demand","required_continuous_a","continuous_discharge_a"),
      ("peak_current","Peak discharge current","Battery peak rating must meet vehicle demand","required_peak_a","peak_discharge_a")]:
        req=v.get(required); av=b.get(available); x=numeric(av); y=numeric(req)
        out.append(check(key,label,rule,None if x is None or y is None else x>=y,f"Battery {av} A; vehicle requirement {req} A." if av is not None and req is not None else "Current rating evidence missing."))
    def same(key,label,rule,a,bv):
        out.append(check(key,label,rule,None if not a or not bv else a==bv,f"Vehicle: {a or 'not supplied'}; battery: {bv or 'not supplied'}."))
    allowed=v.get("allowed_chemistries")
    chem=b.get("chemistry")
    out.append(check("chemistry","Battery chemistry","Vehicle must permit battery chemistry",None if not allowed or not chem else chem in allowed,f"Battery chemistry: {chem or 'not supplied'}; permitted: {allowed or 'not supplied'}."))
    same("connector","Electrical connector","Vehicle and battery connector must match",v.get("connector"),b.get("connector"))
    same("pinout","Connector pinout","Electrical pin assignments must match",v.get("pinout"),b.get("pinout"))
    same("mounting","Battery mounting interface","Mechanical mounting interface must match",v.get("mounting_interface"),b.get("mounting_interface"))
    dims=b.get("dimensions_mm"); bay=v.get("battery_bay_mm")
    fits=None
    if isinstance(dims,dict) and isinstance(bay,dict):
        try: fits=all(float(dims[k])<=float(bay[k]) for k in ("length","width","height"))
        except (KeyError,ValueError,TypeError): fits=None
    out.append(check("envelope","Battery physical envelope","Battery dimensions must fit vehicle bay",fits,f"Battery: {dims or 'not supplied'}; bay: {bay or 'not supplied'} (mm)."))
    sv=s.get("voltage_min_v"); sh=s.get("voltage_max_v"); blo=b.get("voltage_min_v"); bhi=b.get("voltage_max_v")
    ok=None
    vals=[numeric(z) for z in (sv,sh,blo,bhi)]
    if all(z is not None for z in vals): ok=vals[0]<=vals[2] and vals[1]>=vals[3]
    out.append(check("station_voltage","Station voltage range","Station voltage range must cover battery operating range",ok,f"Station {sv}–{sh} V; battery {blo}–{bhi} V."))
    x=numeric(s.get("max_charge_current_a")); y=numeric(b.get("required_charge_current_a"))
    out.append(check("station_current","Station charge current","Station charge current must meet battery requirement",None if x is None or y is None else x>=y,f"Station max {x} A; battery required {y} A."))
    supported=s.get("supported_chemistries"); out.append(check("station_chemistry","Station chemistry support","Station must support battery chemistry",None if not supported or not chem else chem in supported,f"Battery: {chem or 'not supplied'}; station support: {supported or 'not supplied'}."))
    for key,label,rule,a,bv in [
      ("station_connector","Station connector","Station and battery connector must match",s.get("connector"),b.get("connector")),
      ("protocol","BMS protocol","Station protocol must match battery BMS protocol",s.get("protocol"),b.get("bms_protocol"))]:
        out.append(check(key,label,rule,None if not a or not bv else a==bv,f"Station: {a or 'not supplied'}; battery: {bv or 'not supplied'}."))
    required=b.get("required_bms_signals"); supported=s.get("supported_bms_signals")
    ok=None if not required or not supported else set(required).issubset(set(supported))
    missing=sorted(set(required or [])-set(supported or []))
    out.append(check("bms_signals","BMS signal contract","Station must support all required BMS signals",ok,f"Missing signals: {missing}" if required and supported else "Required or supported BMS signal list missing."))
    passed=sum(x["status"]=="PASS" for x in out); failed=sum(x["status"]=="FAIL" for x in out); unknown=len(out)-passed-failed
    outcome="SCREENING_FAIL" if failed else ("REVIEW_REQUIRED" if unknown else "SCREENING_PASS")
    return {"outcome":outcome,"passed":passed,"failed":failed,"unknown":unknown,"checks":out,
      "disclaimer":"Preliminary desktop screening only. Results depend on supplied data and are not a safety certification, homologation, OEM approval, or substitute for physical testing."}
