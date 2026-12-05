# Kalayantra Windows Installer (PowerShell)
$ErrorActionPreference = "Stop"

Write-Host "Installing Kalayantra Python dependencies..." -ForegroundColor Cyan
python -m pip install --upgrade pip
python -m pip install -r requirements.txt

if (Test-Path "web\package.json") {
    Write-Host "Building Kalayantra Web UI..." -ForegroundColor Cyan
    Push-Location web
    npm install --legacy-peer-deps
    npm run build
    Pop-Location
}

Write-Host "Launching Kalayantra..." -ForegroundColor Green
Start-Process pythonw -ArgumentList "standalone\kalayantra_launcher.py"

