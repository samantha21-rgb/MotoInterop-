# MotoInterop Lab — consolidated build manifest

Build label: Integrated Incubation Build 0.9.0
Build date: 25 November 2026

## Included
- Django REST backend, initial database migration and seed commands
- React/Vite frontend with Overview, Component Catalogue, Compatibility Lab, Analysis History, Interface Contracts, Dataset Centre, BMS/CAN Simulator, Compliance Evidence Register and Workspace Team screens
- Workspace roles: OWNER / ENGINEER / VIEWER
- Technical catalogue schema and limited explicit unit conversions
- Field-level source evidence, owner review workflow and metadata completeness score
- 14-check PASS / FAIL / UNKNOWN compatibility engine
- Versioned interface contract revisions and profile snapshots
- CSV file retention, SHA-256 digest, missing-value profiling and duplicate-row detection
- Demonstration CAN frame validation
- EPRA evidence-register seed command
- Candidate dataset source register and competitor research note
- Windows setup, run and verification scripts; CI workflow; technical documentation

## Checks actually run in the build environment
- Python source AST parse: PASS
- Python `compileall`: PASS
- Catalogue schema unit tests: 4/4 PASS
- Compatibility/CAN simulation tests: 5/5 PASS
- TypeScript transpile diagnostics for App.jsx, main.jsx, api.js and vite.config.js: 0 diagnostics
- ZIP integrity: run at final packaging

## Checks not run in the build environment
- Django `manage.py check`, database migration execution, migration drift check and Django API integration tests (Django packages could not be installed because this environment has no package-network access)
- npm dependency installation and Vite production build (npm package installation timed out in this environment)
- Browser-based end-to-end UI tests
- Windows-specific PowerShell execution

Run `scripts/setup_windows.ps1` and `scripts/verify_windows.ps1` on the target Windows machine. The verification report is a required release gate.

## Deliberately not represented as included
- No downloaded third-party source dataset file; candidate sources and licence restrictions are documented.
- No actual manufacturer model catalogue populated from verified spec sheets.
- No licensed real motorcycle photographs; image provenance is pending.
- No physical CAN hardware, OEM protocol decoder, hardware-in-the-loop tests or accredited lab reports.
- No safety certification, homologation, OEM approval or production deployment.
- No payment processing, subscription billing, audit-event history, production MFA or independent security audit.


## Integrated ecosystem extension — 7 December 2026
- Role-aware website workspaces for customer, driver and selected business roles
- Mobility booking and trip lifecycle API; driver onboarding and approval state
- Booking-scoped GPS pings and customer live-location polling
- OTP challenge and verification APIs; Africa's Talking SMS adapter
- Charging/swap station directory; support and emergency ticket intake
- Wallet ledger and Daraja STK Push/callback/status-query foundation
- Email, SMS, WhatsApp template and in-app notification adapters/preferences
- Marketplace listings, finance offers/applications, battery passports and service records
- Role-aware Copilot guidance preview
- New verification checks: total 18 source tests pass; Python compileall passes; JSX transpile diagnostics zero

## External integrations and runtime verification still required
- Django runtime checks and migrations not run in this environment (Django unavailable).
- Vite production build not run (npm install timed out).
- Daraja/Africa's Talking/Meta/SMTP credentials not included.
- Live road routing/ETA provider not selected; map embed and straight-line distance estimate only.
- Copilot LLM provider not connected; fixed role-aware preview only.
- Browser end-to-end and Windows verification remain mandatory.
