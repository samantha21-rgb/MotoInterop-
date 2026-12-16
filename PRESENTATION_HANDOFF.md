# MotoInterop — integrated presentation build

This is the integrated working project archive. It includes the original Django backend and the React/Vite frontend, with the first redesign pass integrated into the same project rather than delivered as separate patches.

## Frontend changes included
- New graphite / forest / electric-lime visual system across operational workspaces.
- Light green-and-white public landing-page treatment.
- Dedicated marketplace catalogue experience: listing search, category filtering, sorting, saved listings and comparison selection.
- Targeted visual refresh for Passenger, Super Admin, Station Operator, Fleet, Mechanic, Manufacturer and stakeholder workspace surfaces.
- Responsive layout adjustments for desktop and mobile.
- Superuser-aware redirect to the Super Admin control centre.
- Marketplace and Finance remain separate experiences.

## Start the project
1. Extract the archive.
2. Follow `START_HERE.md` for the Django backend.
3. In another terminal, open `frontend/`, run `npm install` if dependencies are not installed, then `npm run dev`.
4. Use the existing Django credentials and configured environment values.

## Presentation integrity
- Keep the backend, migrations, database and environment configuration from this archive together.
- Marketplace cards display actual API listings when the endpoint returns them. The fallback image is illustrative.
- A saved/compare selection is frontend interaction state; it is not a server-side cart or checkout.
- Finance applications are enquiries, not approvals.
- M-Pesa, GPS, dispatch, routing and other live functions depend on the configured services and credentials.
- Do not describe demo/simulation content as verified live activity.

## Validation status
The ZIP archive has been integrity-checked. This packaging pass does not claim a fresh production build, browser QA across every role, or live API/payment verification. Run those checks in the target environment before production deployment.
