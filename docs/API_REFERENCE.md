# API quick reference

Base URL: `http://127.0.0.1:8000/api/`. Authenticated routes use `Authorization: Bearer <access_token>`.

- `POST auth/register/` — create account and workspace.
- `POST auth/token/` — obtain JWT.
- `POST auth/token/refresh/` — refresh JWT.
- `GET auth/me/` — current user.
- `GET workspaces/` — accessible workspaces.
- `GET dashboard/` — overview metrics.
- `GET/POST profiles/`; `GET/PUT/PATCH/DELETE profiles/{id}/`.
- `GET analyses/`; `POST analyses/run/`; `GET analyses/{id}/`.
- `GET/POST contracts/`; `GET/PUT/PATCH/DELETE contracts/{id}/`.
- `POST contracts/{id}/revisions/` — create next numbered revision.
- `POST contracts/{id}/validate/` — run screening against contract profiles.
- `POST datasets/import/` — multipart CSV metadata registration.

The dataset list endpoint and richer contract lifecycle endpoints are planned, not implemented.

## Engineering catalogue additions
- `GET /api/profiles/?q=<term>&type=<VEHICLE|BATTERY|STATION>&manufacturer=<name>&evidence=<level>` filters the accessible component catalogue.
- `GET /api/profiles/{id}/evidence/` returns source evidence for one accessible profile.
- `POST /api/profiles/{id}/evidence/` adds a source record. New records default to `UNREVIEWED`.
- `POST /api/profiles/compare/` accepts `{ "profile_ids": [1, 2] }` (2–5 accessible IDs) and returns a field-by-field comparison of recorded values. It does not normalize units or infer compatibility.

## Additional engineering intelligence endpoints
- `GET /api/catalogue/schema/` — controlled technical field vocabulary, canonical units and component applicability.
- `GET /api/catalogue/schema/?profile=<id>` — profile evidence metadata score and current specification object.
- `GET /api/simulations/` and `POST /api/simulations/` — saved demo CAN frame validation runs.
- `GET /api/compliance/evidence/?workspace=<id>` and `POST /api/compliance/evidence/` — workspace-scoped compliance evidence register.
- `GET /api/datasets/import/` — list accessible imported dataset records.
- `POST /api/datasets/import/` — retain and profile a CSV (20 MB / 500,000 row limit); requires multipart fields `file`, `workspace`, optional `source_url`, and `licence`.
- `GET /api/contracts/<id>/revisions/` — revision history (POST creates a new revision).

The catalogue evidence-quality score is metadata completeness only. The simulator validates a demonstration frame shape, not a manufacturer-specific CAN protocol or physical bus. Compliance records are not certification decisions.
- `GET /api/workspaces/<id>/members/` — list workspace owner and members.
- `POST /api/workspaces/<id>/members/` — workspace owner adds an already-registered user by username with `ENGINEER` or `VIEWER` role.
- `DELETE /api/workspaces/<id>/members/?user_id=<id>` — workspace owner removes a member.
- `POST /api/profiles/<profile_id>/evidence/<evidence_id>/review/` — workspace owner sets evidence review state (`REVIEWED`, `CONFLICTED`, `REJECTED`, `UNREVIEWED`) and reviewer notes.
