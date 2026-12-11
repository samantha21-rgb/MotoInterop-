# Test and acceptance plan

## Functional
- Register, login, refresh token and authenticated `/auth/me/`.
- Create workspace and typed profiles.
- Reject invalid JSON specifications.
- Run all 14 compatibility checks.
- Confirm missing inputs yield UNKNOWN, not PASS.
- Confirm any FAIL yields SCREENING_FAIL.
- Confirm UNKNOWN without FAIL yields REVIEW_REQUIRED.
- Confirm all PASS yields SCREENING_PASS.
- Confirm analysis persists and appears in history.
- Download JSON report and compare with stored snapshot.
- Create contract; create sequential revisions; verify each revision snapshots selected profile values.
- Upload valid CSV metadata; reject non-CSV.

## Security and quality
- Verify users cannot access another user's workspace data.
- Add automated permission tests before production; current workspace membership policy needs hardening.
- Test malicious/oversized uploads, invalid JSON, unexpected types and SQL injection attempts.
- Set production secret, DEBUG=False, HTTPS, secure cookies, allowed hosts and PostgreSQL.
- Add audit logging, backup/restore and monitoring.

## Engineering validation
- Unit-test each compatibility rule with PASS, FAIL and UNKNOWN fixtures.
- Confirm units and conversion logic.
- Test boundary values and tolerance policies.
- Review results with qualified electrical, mechanical and battery engineers.
- Conduct physical testing and applicable standards/certification processes separately.
