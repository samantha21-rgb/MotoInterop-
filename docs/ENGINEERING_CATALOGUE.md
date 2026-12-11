# Engineering Intelligence — Component Catalogue

## Purpose
The catalogue is the source-of-record layer used by compatibility screening, interface contracts, simulation and reporting. It stores component identity, versioned profile metadata, structured specifications and traceable evidence records.

## Component classes
- `VEHICLE`: electric motorcycle / two-wheeler.
- `BATTERY`: removable or fixed battery pack.
- `STATION`: charging or battery-swapping station.

## Specification conventions
Store numeric values with explicit units in the key name where practical (`nominal_voltage_v`, `continuous_discharge_a`, `dimensions_mm`). Nested values should retain their dimensional labels. Do not compare values in different units until an explicit conversion layer has normalized them. Unknown values must be omitted or represented as null; do not infer them from a model name or a related component.

## Evidence model
Each `ProfileEvidence` record may attach to a whole profile or a specific JSON field path. Capture:
- source title, publisher and URL;
- evidence type (manufacturer, dataset, regulator, laboratory, user supplied, synthetic);
- field path, value and unit where applicable;
- licence / permission terms and retrieval date;
- source version and source hash where available;
- review state (`UNREVIEWED`, `REVIEWED`, `CONFLICTED`, `REJECTED`).

A source being recorded is not equivalent to the source being verified. The initial API creates records as `UNREVIEWED`. Conflicting source values should be retained as separate records rather than silently overwritten. Do not label a value `LAB_MEASURED` unless an actual test record supports it.

## API
- `GET /api/profiles/` — list profiles in accessible workspaces.
- `GET /api/profiles/?q=ampersand&type=VEHICLE&manufacturer=...&evidence=...` — search and filter.
- `POST /api/profiles/` — create a profile.
- `GET /api/profiles/{id}/evidence/` — list source evidence.
- `POST /api/profiles/{id}/evidence/` — add a source record.
- `POST /api/profiles/compare/` — compare 2–5 profiles by recorded JSON keys.

Comparison is intentionally literal: it displays values as stored and does not claim unit equivalence, physical fit, electrical compatibility or safety. The controlled schema and conservative conversion utility are available at `/api/catalogue/schema/`; the current compare endpoint still does not normalize arbitrary user-defined JSON values.

## Evidence status vocabulary
- `MANUFACTURER_PUBLISHED`: published by the manufacturer; not independently validated.
- `DATASET_DERIVED`: derived from an identified dataset; preserve dataset licence and transformation details.
- `LAB_MEASURED`: supported by a traceable test record and test method.
- `SYNTHETIC_DEMO`: generated for demonstration; never treat as a real component.
- `UNVERIFIED`: provenance or verification is insufficient.

## Access control
List, search, compare and evidence operations must be scoped to the authenticated user's accessible workspaces. Do not expose a profile merely because its numeric database ID is known.

## Known limitations
- Specifications remain flexible JSON; the controlled field vocabulary is a starting schema, not a complete engineering ontology.
- Unit conversion is implemented only for a limited set of explicitly supported dimensions; arbitrary fields are not normalized.
- Evidence review is owner-authorized but does not yet have immutable audit-event history.
- Manufacturer/model entity resolution and semantic dataset mapping are not yet implemented.
- No claim of certification or physical validation is made by the catalogue.
