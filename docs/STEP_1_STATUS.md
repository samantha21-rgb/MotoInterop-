# Step 1 — Engineering Intelligence: implementation status

## Implemented in this build
- Search and filters for accessible technical profiles by text, component class, manufacturer and evidence classification.
- Field-level `ProfileEvidence` records with source title, publisher, URL, licence, retrieval date, source version/hash, field path, value, unit, evidence type and review state.
- Evidence creation defaults to `UNREVIEWED`; adding a source does not certify a value.
- Comparison endpoint for 2–5 accessible profiles. It compares recorded JSON fields literally and explicitly does not normalize units or infer compatibility.
- Catalogue UI with search, filters, selection-based comparison and evidence capture.
- Catalogue documentation and focused API tests.
- Repairs to malformed Python/URL source text discovered in the existing package.

## Verification status
- Python source compilation: passed (`python -m compileall -q backend`).
- Automated Django tests: not run in this build environment because Django/DRF dependencies are not installed and package installation could not reach the package index.
- Frontend production build: not run because npm dependencies could not be installed in this build environment; `vite` was unavailable.
- Database migration: generate locally with `python manage.py makemigrations api` and apply with `python manage.py migrate`. This repository previously had no generated migration files; the new model must be included in the generated initial migration.

## Before treating Step 1 as accepted
1. Install dependencies using `backend/requirements.txt` and `frontend/package.json`.
2. Generate/apply migrations.
3. Run `python manage.py test api.tests`.
4. Run `npm run build`.
5. Test profile search, compare two profiles, create evidence, and verify that evidence remains `UNREVIEWED` by default.

## Not yet implemented
- A normalized technical ontology with validated units and controlled vocabularies.
- Unit conversion and engineering equivalence checks.
- Manufacturer/model entity resolution and duplicate detection.
- Evidence review permissions, immutable audit events and conflict-resolution workflow.
- Real-world component catalogue population from licensed sources. Existing demonstration profiles remain synthetic.
