# Build status — consolidated working project

## Implemented in source
- Authentication, personal workspaces and workspace team roles
- Component catalogue, filtering and 2–5 profile comparison
- Field-level source evidence with owner review workflow
- Controlled field schema and explicit unit conversion utility
- 14-check compatibility screening, saved history and result snapshots
- Interface contract creation, revision history and profile snapshots
- CSV file retention, SHA-256 digest and schema-quality profiling
- Demo CAN frame validation and saved simulation history
- Compliance evidence register and initial EPRA reference entries
- Responsive UI navigation and screens for the core modules
- Initial Django migration, Windows setup/run/verification scripts

## Verification completed in this build environment
- Python AST syntax parse: passed
- Python compileall: passed
- Catalogue schema unit tests: 4 passed
- Compatibility and CAN simulator tests: 5 passed
- ZIP integrity is to be checked when the final package is assembled

## Verification not completed here
This build environment has no network access for installing Django/DRF or npm packages. Therefore Django system checks, migration-state checks against a live Django installation, API integration tests, and the Vite production build have not been run here. Run `scripts/setup_windows.ps1` followed by `scripts/verify_windows.ps1` on the Windows development machine and fix any reported failures before treating the build as locally verified.

## Not claimed as complete
No physical CAN hardware, OEM-specific protocol, hardware-in-the-loop test, accredited lab test, type approval, homologation, production deployment, payment processing, subscription billing, external customer identity verification, audit logging or independent security assessment is included.

## Data status
No third-party dataset file is bundled. The data source register records identified sources and their constraints. In particular, UNEP catalogue commercial reuse requires prior written permission according to the resource terms. The Nairobi Mendeley dataset is appropriate for operational/economic analysis, not component connector or battery specification proof.


## Integrated mobility ecosystem build pass — 7 December 2026

Added to source in this pass:
- Account role profile and persistence for stakeholder categories, account type, registration profile data and service preferences.
- Role-specific website navigation for customer, driver and selected business roles.
- Customer booking request flow for rides, parcel delivery and motorcycle delivery.
- Driver profile onboarding, approval status, online availability, booking acceptance, arrival, trip start and completion workflow.
- Booking-scoped GPS pings and customer location polling; location access is restricted to booking participants or staff.
- Customer-facing driver contact links (call, SMS and WhatsApp) when a driver phone is available.
- OTP challenges with hashed codes, five-minute expiry, attempt limits and phone verification/pickup/completion purposes.
- Charging and swap station registration/listing.
- Support ticket and emergency incident intake.
- Wallet transaction ledger and Daraja STK Push initiation/callback processing, idempotency key, and provider status query before wallet confirmation.
- Finance offer/application, marketplace listing, digital battery passport and service-record data models and APIs.
- SMS delivery adapter for Africa's Talking, transactional email configuration, Meta WhatsApp Cloud API template delivery adapter, in-app notification records and channel preference fields.
- Role-aware Copilot preview and new customer, driver, wallet, support, marketplace, finance, battery passport and service pages.

Verification in this environment:
- `pytest -q verification`: 18 passed.
- Python `compileall`: passed.
- TypeScript transpile diagnostics for App.jsx, main.jsx and api.js: 0 diagnostics.
- Vite production build: NOT run because npm dependency installation timed out and Vite is not installed in this build environment.
- Django runtime checks/migrations/API integration tests: NOT run because Django is not installed in this build environment.
- Browser tests and Windows PowerShell scripts: NOT run.

Important integration boundaries:
- Daraja requires valid credentials and a publicly reachable HTTPS callback URL. Never use the browser redirect as payment proof. Refunds, reversal operations and full reconciliation remain future release work.
- Africa's Talking requires an approved account, API key and sender configuration. Debug mode logs demo OTP/SMS to the backend terminal; production never returns OTPs in the API response.
- WhatsApp requires Meta Cloud API credentials, a verified business number and an approved template. Delivery is consent-gated.
- Email requires SMTP credentials for real delivery. Debug defaults to console email.
- Map display uses OpenStreetMap embed tiles. Road routing, turn-by-turn navigation, route distance and reliable ETA need a selected routing provider and configuration. The customer screen labels straight-line distance as an estimate.
- Driver location sharing requires browser GPS permission and only runs during an assigned active booking.
- Driver approval is required before accepting trips. Admin review/approval workflows and full operational dispatch controls remain incomplete.
- Finance applications are enquiries only; lenders make credit decisions and set their own terms.
- Marketplace and station entries are not automatically verified. Do not treat user-submitted listings as approved.
- Copilot is currently a role-aware fixed-guidance preview, not a connected generative AI service.
- This is a substantial development foundation, not a production-ready transport, payment, safety or certified engineering service.
