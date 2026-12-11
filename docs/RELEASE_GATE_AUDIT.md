# MotoInterop release gate — source audit

Audit performed: 7 December 2026
Source archive: MotoInterop_Project(1).zip

This document distinguishes source-level implementation from successful runtime verification.
A screen, route, or placeholder is not evidence that an integration is operational.

## Source-level hardening completed in this pass
- Repaired the early unconditional `return True` in `WorkspaceWritePermission`'s
  `compare` branch. The branch now validates the submitted IDs and checks write
  membership for every profile's workspace.
- Added a scoped anonymous registration throttle (5 requests/hour).
- Added configurable production security settings. Production mode now refuses
  the known development secret and requires an adequate secret and allowed hosts.
- Added the missing `Settings` icon import used by the platform administrator UI.
- Preserved the existing modules, data, scripts, and documentation.

## Verification performed in this build environment
- ZIP integrity of uploaded source: passed.
- `pytest -q verification`: 13 passed (includes 4 source-level regression checks).
- Python `compileall` is required after this audit; see release report below.
- Django runtime checks and migrations: NOT run (Django is not installed here).
- Frontend production build: NOT run (frontend npm dependencies are not installed).
- Browser end-to-end tests: NOT run.
- Windows PowerShell scripts: NOT run on Windows.

## Feature status — do not misrepresent

| Feature | Source status | Remaining proof / dependency |
|---|---|---|
| Core React screens | Present | Install dependencies, Vite build, browser E2E |
| Django REST API and models | Present | Django checks, migrations, API integration tests |
| Workspace roles | Helpers and membership model present | Complete endpoint-by-endpoint authorization audit and tests |
| Compatibility screening | 14-check engine present | Engineering validation against authorized real component data |
| Interface contracts | Versioned revisions present | Approval workflow, signatures and exports |
| Dataset profiling | CSV retention/profiling present | Semantic mapping and verified field import |
| BMS/CAN | Demonstration JSON frame validator only | Physical CAN adapter, authorized OEM protocol data, HIL tests |
| CAPTCHA | Not verified as integrated | Provider site key/secret, frontend widget and server verification |
| Password reset | Not present in verified source | Email provider, token flow, frontend integration and tests |
| M-Pesa Daraja | NOT IMPLEMENTED in this source | Product/payment requirements, Daraja app credentials, callback URL, sandbox tests |
| GPS/maps | Not implemented as an operational feature | Mapping provider, device/location source, privacy and consent design |
| Notifications | Not implemented as a complete delivery service | Email/SMS/push provider and delivery tests |
| Production deployment | Not complete | Hosting, PostgreSQL, object storage, TLS, secrets, backups, monitoring |
| Security assurance | Not complete | Full permission tests, dependency audit, penetration/security review |

## Daraja integration release gates

Do not enable payment collection until the product owner has defined what is being
paid for (for example, subscription, service booking, or invoice), amount rules,
refund/reversal handling, reconciliation and support ownership. The implementation
must use server-side OAuth token acquisition, server-side STK Push initiation,
validated callback processing, idempotent transaction state transitions, durable
transaction records, timeout/retry handling, and secret management. Never trust
the browser's payment-success redirect as proof of payment. Use Daraja sandbox
credentials and a publicly reachable HTTPS callback endpoint before production.

Required environment values when Daraja implementation is added:
- DARAJA_ENVIRONMENT (sandbox or production)
- DARAJA_CONSUMER_KEY
- DARAJA_CONSUMER_SECRET
- DARAJA_SHORTCODE
- DARAJA_PASSKEY
- DARAJA_CALLBACK_URL

No credentials are included in this archive.

## Release decision

This archive is a source-hardened development handoff, NOT a fully completed,
production-ready MotoInterop release. The user's requested real-environment testing
must not begin as a payment-enabled or safety-certified product. Complete the
runtime checks and the feature gates above first.


## Follow-on integrated ecosystem source pass — 7 December 2026

A subsequent source pass added the mobility and communications foundation documented in `INTEGRATED_BUILD_REPORT.md` and `PROJECT_STATUS.md`. This supersedes the earlier feature matrix for source-presence claims, but does not change the runtime-verification limitations.

New source-level foundations include customer/driver bookings, role profiles, booking-scoped GPS, OTP, stations, support, wallet/Daraja STK, SMS/email/WhatsApp adapters, notifications/preferences, marketplace, finance applications, battery passports and service records.

Latest checks:
- `pytest -q verification`: 18 passed.
- Python `compileall`: passed.
- JSX/JS transpile diagnostics: zero.
- Django runtime/migration/API tests: not run; Django unavailable in build environment.
- Vite production build: not run; npm dependency installation timed out.
- Browser and Windows tests: not run.

Do not interpret the new source modules as live provider integrations. Provider credentials, callback exposure, operational approvals, routing/ETA, complete role authorization, refunds/reconciliation, audit events and external pilot validation remain required.
