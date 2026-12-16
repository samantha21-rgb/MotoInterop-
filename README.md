# MotoInterop Lab

**Independent engineering interoperability and evidence workbench for electric two-wheelers and battery charging/swapping infrastructure.**

MotoInterop Lab organizes component technical profiles, source evidence, compatibility screening, versioned interface contracts, dataset provenance, demonstration BMS/CAN frame validation, and Kenya-focused compliance evidence records.

## Current modules
- JWT authentication and workspace ownership
- Workspace team membership with OWNER / ENGINEER / VIEWER roles
- Component catalogue for electric motorcycles, battery packs and charging/swap stations
- Controlled technical field vocabulary and conservative unit conversion utility
- Field-level evidence records, review states and metadata completeness score
- Side-by-side profile comparison (2–5 records)
- 14-rule compatibility screening with PASS / FAIL / UNKNOWN and persisted snapshots
- Versioned interface contracts and immutable profile snapshots per revision
- CSV retention, SHA-256 provenance, schema profiling, missing-value and duplicate-row checks
- Demonstration CAN frame validation and saved simulation history
- Compliance evidence register with initial EPRA source-backed seed entries
- Analysis history and responsive React/Vite application

## Installation
Read [`START_HERE.md`](START_HERE.md), then run `scripts/setup_windows.ps1` in PowerShell. Start the backend and frontend in separate terminals using the scripts in `scripts/`.

## Local demo account
- Username: `moto_builder_2026`
- Password: `MotoInteropDemo2026!`

This credential is intentionally for local demonstration only. Change it before sharing the application. Do not expose development settings or this account to the public internet.

## Release status\n\nSee [`docs/RELEASE_GATE_AUDIT.md`](docs/RELEASE_GATE_AUDIT.md) for the current evidence-based status. This is a development handoff, not a production-ready release. M-Pesa Daraja, CAPTCHA, password reset, operational GPS/maps, and complete notifications are not implemented or verified in this source.\n\n## Verification\n- Offline Python syntax checks and focused unit tests are in `verification/`.
- Django runtime/API tests and the Vite production build require dependencies to be installed on the target machine. Run `scripts/verify_windows.ps1` after setup and retain its report.
- A passing software test suite cannot establish physical electrical, mechanical, thermal or safety compatibility.

## Critical limitations
- Demo profiles are synthetic. Do not present them as manufacturer-issued specifications.
- Compatibility results are preliminary desktop screening, not certification, homologation, OEM approval or a substitute for physical tests.
- The CAN simulator validates a generic demonstration frame structure; it does not connect to hardware or decode an OEM-specific BMS protocol.
- Dataset ingestion retains and profiles CSVs; it does not automatically map arbitrary columns into verified component specifications.
- The compliance register organizes evidence; it is not a legal opinion, regulator determination or certification.
- Third-party datasets are not bundled unless their licence and commercial-use rights are confirmed. See `data/sources/DATA_SOURCE_REGISTER.csv`.
- Production deployment, external identity verification, payments, audit logging, monitoring, backups and independent security review remain future work.

## Structure
- `backend/` Django REST API and data models
- `frontend/` React/Vite application
- `data/` source register and controlled raw/processed data directories
- `docs/` architecture, engineering data contract, API, compliance and data workflows
- `scripts/` Windows setup, run and verification scripts
- `verification/` offline tests and source checks


## Connected mobility ecosystem modules

The website now includes initial role-aware customer and driver experiences, booking and trip lifecycle APIs, browser GPS sharing scoped to active bookings, charging/swap station directory, OTP verification, SMS/email/WhatsApp/in-app notification adapters, support tickets, wallet and Daraja STK Push foundation, marketplace listings, finance offers/applications, digital battery passports and maintenance records. Engineering interoperability modules remain included.

Start with `START_HERE.md`. Read `docs/PROJECT_STATUS.md` and `docs/ROADMAP.md` before enabling external services. Copy `backend/.env.example` to `backend/.env` and configure credentials locally; do not put secrets in the ZIP.

This is a development foundation, not a production-ready ride-hailing, payment, emergency-response or safety-certified service. Driver approval, operational dispatch, routing/ETA, refunds/reconciliation, full role-permission audits, provider verification and external service credentials remain release gates. The AI Copilot is currently a fixed-guidance preview.


## Existing administrator account recovery

The ZIP includes `backend/db.sqlite3.before_mobility_migration.bak`. On first setup,
the Windows setup script copies this backup to `backend/db.sqlite3` only when no
live database exists, then applies the pending Django migrations. The backup
contains an existing Django superuser account (`Samantha`). Django stores only a
password hash, not the original plaintext password, so this archive cannot reveal
the old password. If the original password is unavailable, reset it locally after
setup with:

```powershell
cd backend
.venv\Scripts\python.exe manage.py changepassword Samantha
```

Do not delete or replace an existing `db.sqlite3` when it contains current data.
Keep a separate backup before applying migrations.
