# Jalankan dari PowerShell:  cd ke folder proyek, lalu:  .\jalankan.ps1
# Jika diblokir:  Set-ExecutionPolicy -Scope CurrentUser RemoteSigned

$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

$candidates = @(
    "$env:ProgramFiles\nodejs",
    "${env:ProgramFiles(x86)}\nodejs",
    "$env:LocalAppData\Programs\nodejs",
    "$env:USERPROFILE\AppData\Local\Programs\nodejs"
)

$nodeDir = $null
foreach ($d in $candidates) {
    if (Test-Path (Join-Path $d "node.exe")) {
        $nodeDir = $d
        break
    }
}

if (-not $nodeDir) {
    Write-Host "Node.js tidak ditemukan. Install dari https://nodejs.org" -ForegroundColor Red
    exit 1
}

$env:Path = "$nodeDir;$env:Path"
Write-Host "Node: $nodeDir" -ForegroundColor Cyan
& node -v
& npm.cmd -v
Write-Host ""

if (-not (Test-Path "node_modules")) {
    Write-Host "npm install..." -ForegroundColor Yellow
    & npm.cmd install
}

Write-Host "Menjalankan Vite (Ctrl+C berhenti)..." -ForegroundColor Green
& npm.cmd run dev
