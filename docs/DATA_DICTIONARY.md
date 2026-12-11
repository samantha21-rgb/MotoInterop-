# Initial specification dictionary

## Vehicle profile
`nominal_voltage_v`, `required_continuous_a`, `required_peak_a`, `allowed_chemistries` (array), `connector`, `pinout`, `mounting_interface`, `battery_bay_mm` (`length`, `width`, `height`).

## Battery profile
`voltage_min_v`, `voltage_max_v`, `continuous_discharge_a`, `peak_discharge_a`, `chemistry`, `connector`, `pinout`, `mounting_interface`, `dimensions_mm` (`length`, `width`, `height`), `required_charge_current_a`, `bms_protocol`, `required_bms_signals` (array).

## Station profile
`voltage_min_v`, `voltage_max_v`, `max_charge_current_a`, `supported_chemistries` (array), `connector`, `protocol`, `supported_bms_signals` (array).

## Dataset mapping
Do not assume external datasets use these names. Create explicit source-to-canonical mappings, units conversions, missing-value policies and validation reports before profiles are generated.
