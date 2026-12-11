# Engineering Intelligence — catalogue data contract

## Component classes
`VEHICLE`, `BATTERY`, and `STATION` are the current first-class component types. Profiles are workspace-scoped and version-labelled. A profile is not a manufacturer-approved digital twin unless its source and validation status justify that claim.

## Controlled technical vocabulary
The backend exposes `/api/catalogue/schema/`. The schema defines field labels, canonical units and applicable component types. Supported conversions are explicit: mV→V, mA→A, Wh→kWh, g→kg, cm/m→mm, m→km, W→kW and mAh→Ah. Unknown fields and unsupported units are preserved but not silently normalized. Categorical values are not converted.

## Evidence model
Each `ProfileEvidence` record is attached to a profile and may identify a JSON field path, source title, publisher, URL, licence, retrieval date, version and hash. New records default to `UNREVIEWED`. `REVIEWED` means a human reviewed the record; it does not certify a product. `CONFLICTED` and `REJECTED` remain visible for traceability.

The evidence metadata score is a completeness indicator based on recorded publisher/title, URL, review state and conflict/rejection state. It is explicitly not a probability of truth, engineering validation or safety score.

## Comparison semantics
`POST /api/profiles/compare/` accepts 2–5 accessible profile IDs. It returns the recorded values and does not infer engineering equivalence across different units or ambiguous fields. Use the schema endpoint before building normalized comparisons.

## Minimum profile evidence checklist
- Manufacturer and exact model/variant identity
- Document title, publisher and source URL
- Publication/revision date or source version
- Retrieval date and licence/permission basis
- Field path, value and unit for every technical assertion
- Evidence review state and reviewer notes
- Source hash where the original file is retained
- Explicit uncertainty where the source is silent or contradictory

## Data classes
- `MANUFACTURER`: manufacturer-issued publication; still needs review.
- `REGULATOR`: government/regulator publication; applicability still needs review.
- `LAB`: measured by a named lab; test method and calibration details should be retained.
- `DATASET`: third-party dataset; licence and variable definitions matter.
- `USER`: user-supplied information.
- `SYNTHETIC`: demonstration-only values; never present as real manufacturer specifications.

## Evidence classification guardrail
A profile may be created as `UNVERIFIED` or `SYNTHETIC_DEMO`. To set `MANUFACTURER_PUBLISHED`, `DATASET_DERIVED` or `LAB_MEASURED`, the profile must first have at least one matching evidence record that has been owner-reviewed. This classification describes the provenance category, not independent confirmation that every profile field is accurate.
