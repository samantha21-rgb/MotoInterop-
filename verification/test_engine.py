import sys, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1] / 'backend'))
from types import SimpleNamespace
from api.compatibility import run_compatibility
from api.simulation import simulate_can_frame

class EngineTests(unittest.TestCase):
    def setUp(self):
        self.vehicle=SimpleNamespace(specifications={"nominal_voltage_v":72,"required_continuous_a":45,"required_peak_a":90,"allowed_chemistries":["LFP"],"connector":"X1","pinout":"A","mounting_interface":"M1","battery_bay_mm":{"length":360,"width":220,"height":150}})
        self.battery=SimpleNamespace(specifications={"voltage_min_v":60,"voltage_max_v":84,"continuous_discharge_a":60,"peak_discharge_a":120,"chemistry":"LFP","connector":"X1","pinout":"A","mounting_interface":"M1","dimensions_mm":{"length":340,"width":200,"height":130},"required_charge_current_a":20,"bms_protocol":"CAN1","required_bms_signals":["voltage","soc"]})
        self.station=SimpleNamespace(specifications={"voltage_min_v":60,"voltage_max_v":84,"max_charge_current_a":30,"supported_chemistries":["LFP"],"connector":"X1","protocol":"CAN1","supported_bms_signals":["voltage","soc"]})
    def test_all_14_checks_pass_when_complete(self):
        result=run_compatibility(self.vehicle,self.battery,self.station)
        self.assertEqual(len(result['checks']),14)
        self.assertEqual(result['outcome'],'SCREENING_PASS')
        self.assertEqual(result['passed'],14)
    def test_incompatible_connector_fails_screening(self):
        self.battery.specifications['connector']='X2'
        result=run_compatibility(self.vehicle,self.battery,self.station)
        self.assertEqual(result['outcome'],'SCREENING_FAIL')
        self.assertGreaterEqual(result['failed'],1)
    def test_missing_technical_evidence_requires_review(self):
        self.battery.specifications.pop('voltage_max_v')
        result=run_compatibility(self.vehicle,self.battery,self.station)
        self.assertEqual(result['outcome'],'REVIEW_REQUIRED')
        self.assertGreaterEqual(result['unknown'],1)
    def test_demo_can_frame_validation(self):
        result=simulate_can_frame({'arbitration_id':384,'dlc':8,'data':[1,2,3,4,5,6,7,8]})
        self.assertEqual(result['outcome'],'VALID')
    def test_invalid_can_frame_is_review(self):
        result=simulate_can_frame({'arbitration_id':5000,'dlc':9,'data':[300]})
        self.assertEqual(result['outcome'],'REVIEW')

if __name__ == '__main__': unittest.main()
