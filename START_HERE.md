# MotoInterop Lab — local installation

This is the single consolidated MotoInterop Lab project. Extract this folder once and open the `MotoInterop_Lab` directory in VS Code.

## Prerequisites
- Windows 10/11
- Python 3.11–3.13 (use `py --version` to verify)
- Node.js 20 LTS or later and npm
- Internet access for the first dependency installation

## First run (PowerShell)
1. Open this folder in VS Code.
2. Run `Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass` in the VS Code terminal if PowerShell blocks local scripts.
3. Copy `backend/.env.example` to `backend/.env`; configure credentials only when you are ready to test the corresponding external integration. Keep real secrets out of the ZIP and source control.\n4. Run `./scripts/setup_windows.ps1`.
5. Run `./scripts/start_backend.ps1` in one terminal.
6. Run `./scripts/start_frontend.ps1` in a second terminal.
7. Open `http://localhost:5173`.

Demo login: `moto_builder_2026` / `MotoInteropDemo2026!`. This account is for local demonstration only. Change the password before sharing the application or exposing it to a network.

## First-run data
The setup script installs dependencies, creates the database schema, applies migrations and seeds clearly synthetic demo profiles. Do not treat demo specifications as manufacturer data.

## Verification
Run `./scripts/verify_windows.ps1` after setup. The verification report distinguishes automated checks from steps that require a physical vehicle, battery, CAN interface, accredited laboratory, regulator or OEM.

## Scope and limitations
- Compatibility results are desktop screening, not certification, homologation or safety approval.
- The CAN module validates a demonstration JSON frame; it does not connect to physical CAN hardware or implement an OEM-specific BMS protocol.
- Dataset upload currently registers and profiles CSV metadata; it does not silently convert arbitrary dataset rows into verified component specifications.
- The regulatory module is an evidence register, not a legal opinion or compliance determination.
- No production deployment, payment processing, external customer identity verification, hardware-in-the-loop testing or accredited testing is represented as complete.


## New connected mobility modules
The website now has customer and driver workspaces, booking/dispatch foundations, GPS tracking, OTP verification, station directory, wallet/Daraja STK push, support, marketplace, finance enquiries, battery passports and service records. See `docs/PROJECT_STATUS.md` for implementation status and external integration prerequisites. No mobile app is included.

Daraja, SMS and WhatsApp require credentials in `backend/.env`. Debug OTPs are printed to the backend terminal. The Copilot is currently a fixed-guidance preview, not an active AI provider.
