"""Controlled technical vocabulary and conservative unit normalization.

Only explicitly supported conversions are performed. Unknown fields/units remain
un-normalized and must not be used to assert engineering equivalence.
"""
from decimal import Decimal, InvalidOperation

FIELD_SCHEMA = {
    "nominal_voltage_v": {"label": "Nominal voltage", "dimension": "voltage", "unit": "V", "component_types": ["VEHICLE", "BATTERY", "STATION"]},
    "voltage_min_v": {"label": "Minimum operating voltage", "dimension": "voltage", "unit": "V", "component_types": ["BATTERY", "STATION"]},
    "voltage_max_v": {"label": "Maximum operating voltage", "dimension": "voltage", "unit": "V", "component_types": ["BATTERY", "STATION"]},
    "continuous_current_a": {"label": "Continuous current", "dimension": "current", "unit": "A", "component_types": ["VEHICLE", "BATTERY", "STATION"]},
    "peak_current_a": {"label": "Peak current", "dimension": "current", "unit": "A", "component_types": ["VEHICLE", "BATTERY"]},
    "max_charge_current_a": {"label": "Maximum charge current", "dimension": "current", "unit": "A", "component_types": ["BATTERY", "STATION"]},
    "capacity_kwh": {"label": "Energy capacity", "dimension": "energy", "unit": "kWh", "component_types": ["BATTERY"]},
    "capacity_ah": {"label": "Rated capacity", "dimension": "capacity", "unit": "Ah", "component_types": ["BATTERY"]},
    "mass_kg": {"label": "Mass", "dimension": "mass", "unit": "kg", "component_types": ["VEHICLE", "BATTERY", "STATION"]},
    "length_mm": {"label": "Length", "dimension": "length", "unit": "mm", "component_types": ["VEHICLE", "BATTERY", "STATION"]},
    "width_mm": {"label": "Width", "dimension": "length", "unit": "mm", "component_types": ["VEHICLE", "BATTERY", "STATION"]},
    "height_mm": {"label": "Height", "dimension": "length", "unit": "mm", "component_types": ["VEHICLE", "BATTERY", "STATION"]},
    "range_km": {"label": "Declared range", "dimension": "distance", "unit": "km", "component_types": ["VEHICLE"]},
    "power_kw": {"label": "Rated power", "dimension": "power", "unit": "kW", "component_types": ["VEHICLE", "STATION"]},
    "chemistry": {"label": "Cell chemistry", "dimension": "categorical", "unit": "", "component_types": ["BATTERY", "STATION"]},
    "connector": {"label": "Connector family", "dimension": "categorical", "unit": "", "component_types": ["VEHICLE", "BATTERY", "STATION"]},
    "pinout": {"label": "Electrical pinout", "dimension": "categorical", "unit": "", "component_types": ["VEHICLE", "BATTERY", "STATION"]},
    "bms_protocol": {"label": "BMS communication protocol", "dimension": "categorical", "unit": "", "component_types": ["BATTERY", "STATION"]},
}

_FACTORS = {
    "voltage": {"v": Decimal("1"), "mv": Decimal("0.001")},
    "current": {"a": Decimal("1"), "ma": Decimal("0.001")},
    "energy": {"wh": Decimal("0.001"), "kwh": Decimal("1")},
    "mass": {"g": Decimal("0.001"), "kg": Decimal("1")},
    "length": {"mm": Decimal("1"), "cm": Decimal("10"), "m": Decimal("1000")},
    "distance": {"m": Decimal("0.001"), "km": Decimal("1")},
    "power": {"w": Decimal("0.001"), "kw": Decimal("1")},
    "capacity": {"ah": Decimal("1"), "mah": Decimal("0.001")},
}

def normalize_value(value, unit, dimension):
    if dimension == "categorical":
        return {"value": value, "unit": "", "normalized": True}
    table = _FACTORS.get(dimension)
    if not table or not isinstance(unit, str) or unit.strip().lower() not in table:
        return {"value": value, "unit": unit or "", "normalized": False, "reason": "Unsupported unit or dimension"}
    try:
        number = Decimal(str(value))
    except (InvalidOperation, ValueError, TypeError):
        return {"value": value, "unit": unit, "normalized": False, "reason": "Value is not numeric"}
    canonical = FIELD_SCHEMA_UNIT.get(dimension, "")
    converted = number * table[unit.strip().lower()]
    return {"value": float(converted), "unit": canonical, "normalized": True}

FIELD_SCHEMA_UNIT = {"voltage":"V", "current":"A", "energy":"kWh", "capacity":"Ah", "mass":"kg", "length":"mm", "distance":"km", "power":"kW"}

def evidence_quality(profile):
    """Transparent metadata score, not a probability that specifications are true."""
    records = list(profile.evidence_records.all())
    if not records:
        return {"score": 0, "label": "NO EVIDENCE", "records": 0, "reviewed": 0, "conflicted": 0,
                "disclaimer": "Metadata completeness only; not a verification or safety score."}
    reviewed = sum(r.review_state == "REVIEWED" for r in records)
    conflicted = sum(r.review_state == "CONFLICTED" for r in records)
    rejected = sum(r.review_state == "REJECTED" for r in records)
    sourced = sum(bool(r.source_title and r.publisher) for r in records)
    linked = sum(bool(r.source_url) for r in records)
    score = round(100 * (0.35 * reviewed / len(records) + 0.25 * sourced / len(records) + 0.20 * linked / len(records) + 0.20 * (1 - (conflicted + rejected) / len(records))))
    label = "STRONG METADATA" if score >= 80 else "PARTIAL METADATA" if score >= 40 else "WEAK METADATA"
    return {"score": max(0, min(100, score)), "label": label, "records": len(records), "reviewed": reviewed,
            "conflicted": conflicted, "disclaimer": "Metadata completeness only; not a probability of correctness, certification or safety approval."}
