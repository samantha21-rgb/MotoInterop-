$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
$Backend = Join-Path $Root 'backend'
$Frontend = Join-Path $Root 'frontend'
$Database = Join-Path $Backend 'db.sqlite3'
$DatabaseBackup = Join-Path $Backend 'db.sqlite3.before_mobility_migration.bak'
if (!(Test-Path $Database) -and (Test-Path $DatabaseBackup)) {
  Copy-Item $DatabaseBackup $Database
  Write-Host 'Restored the bundled database backup, including its existing administrator account.' -ForegroundColor Yellow
}
Write-Host 'MotoInterop Lab — first-time setup' -ForegroundColor Cyan
py -3.13 --version
if ($LASTEXITCODE -ne 0) { throw 'Python 3.13 not found. Install Python 3.13 and enable the Python launcher.' }
node --version
if ($LASTEXITCODE -ne 0) { throw 'Node.js not found. Install Node.js 20 LTS or later.' }
npm --version
if ($LASTEXITCODE -ne 0) { throw 'npm not found. Reinstall Node.js with npm.' }
if (!(Test-Path (Join-Path $Backend '.venv'))) { py -3.13 -m venv (Join-Path $Backend '.venv') }
& (Join-Path $Backend '.venv\Scripts\python.exe') -m pip install --upgrade pip
& (Join-Path $Backend '.venv\Scripts\python.exe') -m pip install -r (Join-Path $Backend 'requirements.txt')
Push-Location $Backend
try {
  & (Join-Path $Backend '.venv\Scripts\python.exe') manage.py migrate
  if ($LASTEXITCODE -ne 0) { throw 'Django database migration failed.' }
  & (Join-Path $Backend '.venv\Scripts\python.exe') manage.py makemigrations --check --dry-run
  if ($LASTEXITCODE -ne 0) { throw 'Model/migration consistency check failed.' }
  & (Join-Path $Backend '.venv\Scripts\python.exe') manage.py seed_demo
  if ($LASTEXITCODE -ne 0) { throw 'Demo seed failed.' }
  & (Join-Path $Backend '.venv\Scripts\python.exe') manage.py seed_regulatory
  if ($LASTEXITCODE -ne 0) { throw 'Regulatory evidence seed failed.' }
} finally { Pop-Location }
Push-Location $Frontend
try { npm install; if ($LASTEXITCODE -ne 0) { throw 'npm dependency installation failed.' }; npm run build; if ($LASTEXITCODE -ne 0) { throw 'Frontend production build failed.' } } finally { Pop-Location }
Write-Host 'Setup completed. Start the backend and frontend in two terminals.' -ForegroundColor Green
