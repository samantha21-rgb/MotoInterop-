import sys
import unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "backend"))
from api.catalogue_schema import normalize_value, FIELD_SCHEMA

class CatalogueSchemaTests(unittest.TestCase):
    def test_voltage_millivolts_to_volts(self):
        self.assertEqual(normalize_value(72000, "mV", "voltage"), {"value": 72.0, "unit": "V", "normalized": True})
    def test_wh_to_kwh(self):
        self.assertEqual(normalize_value(1500, "Wh", "energy")["value"], 1.5)
    def test_unknown_unit_is_not_guessed(self):
        result = normalize_value(12, "horsepower", "power")
        self.assertFalse(result["normalized"])
    def test_schema_has_canonical_unit(self):
        self.assertEqual(FIELD_SCHEMA["nominal_voltage_v"]["unit"], "V")

if __name__ == "__main__":
    unittest.main()
