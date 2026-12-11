# Architecture

React/Vite SPA → Django REST Framework → SQLite (development; PostgreSQL recommended for deployment).

## Domain modules
- Identity: Django users, JWT access/refresh tokens.
- Workspace: owner and membership model (membership roles are groundwork; fine-grained role enforcement remains a hardening task).
- TechnicalProfile: typed vehicle/battery/station records; specifications stored as JSON; source and evidence metadata.
- Compatibility: deterministic rules engine; every check emits status, rule and explanation.
- AnalysisRun: stores immutable result snapshot and selected component references.
- InterfaceContract: binds three profiles to an integration contract.
- InterfaceContractRevision: numbered revision with JSON requirements and profile snapshot.
- DatasetImport: records CSV import metadata.

## Evidence model
Each profile has `source_name`, `source_url`, `evidence_level`, and `specifications`. Preserve units in field names (e.g. `_v`, `_a`, `_mm`). Keep source records and transformations in the data folder. Do not silently substitute missing values.
