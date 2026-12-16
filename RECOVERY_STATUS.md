# MotoInterop project recovery

This project was reconstructed from the latest complete MotoInterop archive retained in the ChatGPT conversation file library: `MotoInterop_Rider_App_Rebuilt.zip`.

## Included
- React + Vite frontend and Django REST backend
- Existing engineering interoperability workbench (component catalogue, profiles, evidence, comparison, compatibility screening, interface contracts, CAN demonstration simulator and compliance register)
- Passenger ride-hailing experience and booking lifecycle
- Rider dispatch console rebuild (online/offline, booking queue, accept/arrive/complete workflow, active trip map preview, GPS location-ping integration, trip history and earnings view)
- Super-admin experience and mobility administration foundations from the integrated project baseline
- Wallet and M-Pesa STK Push foundation, marketplace and finance module foundations
- Station directory, support, notification, battery passport and maintenance foundations
- Existing frontend image assets, attribution notes, maps/directions integrations, setup scripts, tests and technical documentation
- Existing SQLite pre-mobility-migration backup, retained as an optional recovery artifact

## Important data-set status
The project includes a dataset catalogue and source register, not the original third-party raw datasets. The source register explicitly marks the UNEP Global Electric 2 and 3 Wheeler Catalogue and Nairobi Motorcycle Transit Comparison Dataset as identified but not downloaded. The raw and processed data directories are placeholders. This recovery does not invent or silently substitute those source files.

Dataset acquisition references:
- UNEP Global Electric 2 and 3 Wheeler Catalogue: https://ckan.transport-data.org/dataset/global-electric-2-and-3-wheeler-catalogue . Confirm commercial-use permission before importing or redistributing.
- Nairobi Motorcycle Transit Comparison Dataset (2023): https://data.mendeley.com/datasets/nv3rkn24zv/1 . The source register records CC BY 4.0 and privacy-related coordinate omissions.
- Kenyan EPRA e-mobility guidance references are recorded in `data/sources/DATA_SOURCE_REGISTER.csv`.

## Maps and location
The recovered frontend contains OpenStreetMap-based location lookup/map preview and Google Maps directions/route links in the passenger and rider flows. This is not a bundled offline map tile dataset or production navigation service. Production routing/ETA and live cross-device tracking still require deployment configuration and verification.

## Setup
1. Extract the ZIP to a normal local folder.
2. Follow `START_HERE.md`.
3. Use `scripts/setup_windows.ps1` in PowerShell.
4. Configure backend settings using `backend/.env.example`; never put real API secrets in source control.
5. Run backend and frontend using the scripts in `scripts/`.
6. Run `scripts/verify_windows.ps1` and test passenger-to-rider dispatch using two separate accounts.

## Recovery integrity and limits
This archive was integrity-checked after packaging. It has not been fully reinstalled or browser-tested on the user's laptop. Treat it as a recovered development baseline, not a production-certified system. Do not overwrite any existing database without backing it up first.
