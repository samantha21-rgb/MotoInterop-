# Product roadmap

## Working core delivered in source
1. Workspace-based engineering platform and role model.
2. Component catalogue, technical field schema, evidence provenance and comparison.
3. 14-check compatibility screening with explainable PASS / FAIL / UNKNOWN.
4. Interface contract revisions and profile snapshots.
5. CSV retention, provenance hash and data-quality profiling.
6. Generic demonstration CAN frame validation.
7. Kenya-focused regulatory evidence register.

## Remaining engineering work before a serious partner pilot
1. Complete Django and frontend runtime verification on Windows; repair any integration defects.
2. Build semantic dataset-to-component mapping, unit validation and conflict resolution.
3. Add a review UI for field-level evidence and evidence provenance drill-down.
4. Expand component schemas: thermal limits, charge curves, environmental/IP rating, insulation/isolation, fault handling, mechanical tolerances and connector pin maps.
5. Implement protocol dictionaries, signal scaling, timeouts, fault injection and OEM-specific decoders only from licensed/authorized specifications.
6. Add contract approval lifecycle, revision diffs, signed review records and PDF/CSV reports.
7. Add detailed analytics, exportable engineering evidence packs and API keys/partner API.
8. Add audit events, invite workflows, password reset, rate limits, stronger production security and permission tests.
9. Move to PostgreSQL, object storage, backups, monitoring, CI and production deployment.
10. Obtain OEM/engineering partner data and independent physical validation through qualified labs.

## Explicit exclusions from current claims
No claim of OEM partnership, certification, production CAN integration, certified compatibility, safety approval or fully autonomous engineering validation.


## Additional requested integrations and release gates
- M-Pesa Daraja is not implemented in the current source. Define the billable
  product and payment lifecycle before implementing STK Push, callbacks,
  idempotent transaction records, reconciliation and refund handling.
- CAPTCHA, password reset, maps/GPS and end-to-end notifications are not
  represented as complete in this build. Implement and verify each with its
  required provider configuration.
- See `RELEASE_GATE_AUDIT.md` for the evidence-based release matrix.


## Integrated ecosystem work added in the 7 December build pass
The source now includes initial web workflows and data foundations for customer/driver bookings, GPS pings, OTP, support, station listings, wallet/Daraja STK, notification channel adapters/preferences, marketplace, finance offers/applications, battery passports and maintenance records. These are application foundations and require runtime verification, provider credentials, admin workflows, and operational policy before pilot use.

Remaining before a pilot:
1. Run Django migrations and full API integration tests on Windows; verify migration drift.
2. Install npm dependencies and run Vite build; browser-test each role and responsive view.
3. Add admin approval queues for drivers, stations, finance providers, sellers and identity documents.
4. Implement robust geocoding, road routing, ETA and map provider selection; review map-provider terms and pricing.
5. Complete WhatsApp inbound webhook, approved templates, email verification/password reset and communication centre analytics.
6. Add provider webhook reconciliation, Daraja reversals/refunds, settlement reports and financial audit ledger.
7. Complete role-specific permissions and test every endpoint; current role UI must not be treated as an access-control boundary.
8. Add finance provider status updates, application document workflows and business/fleet applications UI.
9. Add battery ownership transfer, QR passport access, service lifecycle events and validated SOH provenance.
10. Add AI provider integration with data permissions, citations/traceability, safety boundaries, cost controls and human escalation.
11. Add operational dispatch, driver availability/matching, fare calculation, cancellation/refund policy, ratings, SOS response and customer/driver dispute workflows.
12. Add PostgreSQL, object storage, secure secrets, monitoring, backups, deployment and independent security review.
