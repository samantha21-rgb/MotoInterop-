# Compatibility engine: 14 checks

1. Vehicle nominal voltage lies within battery operating range.
2. Battery continuous discharge rating meets vehicle continuous demand.
3. Battery peak discharge rating meets vehicle peak demand.
4. Vehicle permits battery chemistry.
5. Vehicle and battery connector match.
6. Vehicle and battery pinout match.
7. Vehicle and battery mounting interface match.
8. Battery dimensions fit vehicle battery bay.
9. Station voltage range covers battery voltage range.
10. Station maximum charge current meets battery charge-current requirement.
11. Station supports battery chemistry.
12. Station connector matches battery connector.
13. Station protocol matches battery BMS protocol.
14. Station supports every required BMS signal.

Statuses:
- PASS: supplied values satisfy the rule.
- FAIL: supplied values contradict the rule.
- UNKNOWN: required evidence is missing or cannot be evaluated.

Overall outcome:
- SCREENING_FAIL if one or more checks fail.
- REVIEW_REQUIRED if none fail but one or more are unknown.
- SCREENING_PASS only if all checks pass.

This is a transparent first-pass rule set. It does not currently model thermal limits, cell-level behaviour, transient bus timing, isolation, fault response, environmental ratings, mechanical fatigue, charging curves, connector certification or legal standards compliance.
