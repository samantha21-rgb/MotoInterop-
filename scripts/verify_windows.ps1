$ErrorActionPreference = 'Continue'
$Root = Split-Path -Parent $PSScriptRoot
$Backend = Join-Path $Root 'backend'
$Frontend = Join-Path $Root 'frontend'
$Py = Join-Path $Backend '.venv\Scripts\python.exe'
$Report = Join-Path $Root 'VERIFICATION_REPORT.txt'
"MotoInterop Lab verification — $(Get-Date -Format o)" | Set-Content $Report
function Run-Check($Label, $Work) {
  "`n[$Label]" | Tee-Object -FilePath $Report -Append
  & $Work 2>&1 | Tee-Object -FilePath $Report -Append
  "Exit code: $LASTEXITCODE" | Tee-Object -FilePath $Report -Append
}
Push-Location $Backend
Run-Check 'Django system check' { & $Py manage.py check }
Run-Check 'Backend tests' { & $Py manage.py test }
Run-Check 'Migration drift check' { & $Py manage.py makemigrations --check --dry-run }
Pop-Location
Push-Location $Frontend
Run-Check 'Frontend production build' { npm run build }
Pop-Location
Write-Host "Verification report written to $Report" -ForegroundColor Cyan
