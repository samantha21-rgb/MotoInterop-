from datetime import datetime, timezone
def simulate_can_frame(payload):
    findings=[]; warnings=[]
    if not isinstance(payload,dict): return {"outcome":"INVALID","findings":["Frame must be a JSON object."],"decoded":{}}
    aid=payload.get("arbitration_id"); data=payload.get("data"); dlc=payload.get("dlc",len(data) if isinstance(data,list) else None)
    if not isinstance(aid,int) or not 0<=aid<=0x7ff: findings.append("Invalid standard 11-bit CAN arbitration ID.")
    if not isinstance(data,list) or any(not isinstance(x,int) or x<0 or x>255 for x in data): findings.append("Data must contain byte values from 0 to 255.")
    if not isinstance(dlc,int) or not 0<=dlc<=8: findings.append("Classic CAN DLC must be between 0 and 8.")
    elif isinstance(data,list) and dlc!=len(data): findings.append("DLC does not match the number of bytes.")
    decoded={}
    if isinstance(data,list) and len(data)>=4 and all(isinstance(x,int) and 0<=x<=255 for x in data[:4]):
        decoded["raw_uint32"]=int.from_bytes(bytes(data[:4]),"big")
        decoded["illustrative_voltage_v"]=round(decoded["raw_uint32"]/1000,3)
        warnings.append("Illustrative decoder only: first four bytes interpreted as millivolts; not an OEM signal definition.")
    return {"outcome":"VALID" if not findings else "REVIEW","findings":findings,"warnings":warnings,"decoded":decoded,
            "timestamp_utc":datetime.now(timezone.utc).isoformat(),
            "disclaimer":"Simulation only. No physical CAN interface or vehicle was contacted."}
