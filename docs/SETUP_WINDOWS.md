# Windows setup

Use the single automated setup script from the project root:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
./scripts/setup_windows.ps1
```

The script creates `backend/.venv`, installs the Python requirements, applies the committed Django migration, checks migration drift, seeds the synthetic demo profiles and EPRA evidence-register entries, installs frontend packages and runs the Vite production build.

Start the backend in terminal 1:

```powershell
./scripts/start_backend.ps1
```

Start the frontend in terminal 2:

```powershell
./scripts/start_frontend.ps1
```

Open `http://localhost:5173`. The API runs at `http://127.0.0.1:8000/api/`.

After setup, run:

```powershell
./scripts/verify_windows.ps1
```

The report is saved to `VERIFICATION_REPORT.txt`. Resolve all failed checks before presenting the build. The demo username/password are documented in `START_HERE.md`; rotate the password before sharing.
