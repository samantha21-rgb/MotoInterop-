# MotoInterop — consolidated frontend handoff

This package contains the complete supplied MotoInterop project with the consolidated frontend applied.

## What is included
- Existing Django backend, database, migrations, API modules and verification suite are retained.
- Existing React/Vite application and its workspace catalogue/routes are retained.
- Consolidated public landing-page implementation and stylesheet are applied.
- Superuser-aware root routing sends Django superusers and SUPER_ADMIN users to `/admin`.
- Existing Marketplace and Finance remain separate routes/workspaces.
- Existing image assets and project documentation are retained.

## Run locally
1. Start the Django backend using the project's existing instructions in `START_HERE.md`.
2. In a second terminal, enter `frontend/`.
3. Install dependencies with `npm install` if needed.
4. Start the frontend with `npm run dev`.

## Important integration boundaries
This is a frontend consolidation, not a claim that every operational integration is production-live.
M-Pesa STK Push requires valid Daraja credentials and a publicly reachable HTTPS callback.
Any explicitly labelled demo/simulation flows remain simulations; finance enquiries are not loan approvals.
Live GPS, dispatch, routing, third-party integrations and backend persistence depend on their configured services.

## Validation
The archive is integrity-checked. A fresh production Vite build and end-to-end Django/API/browser test
were not run in this packaging step; run those in the target development environment before deployment.
