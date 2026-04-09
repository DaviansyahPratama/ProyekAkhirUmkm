@echo off
chcp 65001 >nul
cd /d "%~dp0"

set "NODE_DIR="

if exist "%ProgramFiles%\nodejs\node.exe" set "NODE_DIR=%ProgramFiles%\nodejs"
if not defined NODE_DIR if exist "%ProgramFiles(x86)%\nodejs\node.exe" set "NODE_DIR=%ProgramFiles(x86)%\nodejs"
if not defined NODE_DIR if exist "%LocalAppData%\Programs\nodejs\node.exe" set "NODE_DIR=%LocalAppData%\Programs\nodejs"

if not defined NODE_DIR (
  echo.
  echo [ERROR] node.exe tidak ditemukan di lokasi standar Windows.
  echo Pasang Node.js dari https://nodejs.org lalu jalankan lagi.
  echo.
  pause
  exit /b 1
)

set "PATH=%NODE_DIR%;%PATH%"

echo Pakai folder Node: %NODE_DIR%
"%NODE_DIR%\node.exe" -v
"%NODE_DIR%\npm.cmd" -v
echo.

if not exist "node_modules" (
  echo Menginstall dependensi...
  call "%NODE_DIR%\npm.cmd" install
  if errorlevel 1 (
    echo Gagal npm install.
    pause
    exit /b 1
  )
)

echo.
echo Server dev: buka http://localhost:5173  ^(atau URL di bawah^)
echo Tekan Ctrl+C untuk berhenti.
echo.
call "%NODE_DIR%\npm.cmd" run dev
pause
