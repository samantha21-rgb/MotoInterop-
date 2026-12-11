$ErrorActionPreference = 'Stop'
$Root = Split-Path -Parent $PSScriptRoot
Set-Location (Join-Path $Root 'backend')
& .\.venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
