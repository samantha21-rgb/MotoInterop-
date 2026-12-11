# Real dataset acquisition and integration workflow

The project is ready for the next phase: source, assess, map, clean, import, test.

## Preferred source types
- Kaggle datasets: useful for exploratory EV specifications, battery datasets, charging infrastructure and market data. Check dataset-specific licence and source quality.
- Government open-data portals: transport registrations, charging infrastructure, energy statistics.
- Manufacturer/OEM technical sheets: best source for component-specific ratings, but check permission and version.
- Standards documents: use only legally obtained copies; standards may be copyrighted and paywalled.

## Required dataset register
For each dataset capture: title, publisher/uploader, canonical URL, retrieval date, licence, file hash, version, geography, time period, row grain, units, schema, missingness, known limitations and intended use.

## Pipeline
1. Save untouched files under `data/raw/<source_slug>/`.
2. Save a `SOURCE_NOTES.md` beside each dataset.
3. Inspect schema, duplicates, missing values, outliers and units.
4. Create a mapping file from source columns to canonical fields.
5. Validate ranges and relationships; preserve rejected rows with reasons.
6. Save cleaned outputs under `data/processed/`.
7. Import only records with traceable evidence.
8. Test known positive, negative and unknown compatibility cases.
9. Record dataset and transformation versions in the profile provenance.

The current CSV endpoint registers metadata and row count only. It does not yet persist uploaded raw file bytes or auto-map dataset columns into profiles.

## Current CSV ingestion implementation
The authenticated CSV importer accepts files up to 20 MB and 500,000 rows, requires UTF-8 and unique non-empty headers, retains the original upload under backend media storage, calculates a SHA-256 digest, stores the declared source URL/licence, records a 10-row preview, and profiles missing values by column and duplicate rows. The UI exposes the quality flags and truncated hash.

This is ingestion and profiling, not semantic mapping. It does not infer that a dataset column is a verified battery voltage, connector pinout, BMS signal or model-specific manufacturer specification. A reviewed mapping step is required before dataset values become catalogue claims. The raw file is not exposed as a public download URL by the API serializer.
