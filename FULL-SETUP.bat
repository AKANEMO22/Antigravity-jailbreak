@echo off
setlocal EnableExtensions
chcp 65001>nul
title AGArmor v4.0.7 - Full Setup
cd /d "%~dp0"

echo ==============================================
echo   AGArmor v4.0.7 - FULL SETUP (Windows)
echo   Repo: AKANEMO22/Antigravity-jailbreak
echo ==============================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [X] Node.js not found. Install Node 20+ from https://nodejs.org then rerun.
  pause
  exit /b 1
)
for /f "delims=" %%v in ('node -v') do set NODEVER=%%v
echo [*] Node: %NODEVER%

if not exist "bin\agarmor.mjs" (
  echo [X] bin\agarmor.mjs not found. Run this file from the repo root.
  pause
  exit /b 1
)

echo.
echo [1/5] Version + environment check
node bin\agarmor.mjs --version
node bin\agarmor.mjs doctor
if errorlevel 1 (
  echo [!] doctor reported issues - continuing anyway, see output above.
)

echo.
echo [2/5] Installing all layers (full multi-layer)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0install.ps1" < nul
set INSTALLCODE=%ERRORLEVEL%
if not "%INSTALLCODE%"=="0" (
  echo [!] install.ps1 exit code %INSTALLCODE% - running ensure --apply to self-heal...
  node bin\agarmor.mjs ensure --apply
)

echo.
echo [3/5] Starting local proxy + watchdog
node bin\agarmor.mjs divert start --watchdog

echo.
echo [4/5] Verification
node bin\agarmor.mjs status
node bin\agarmor.mjs verify
set VERIFYCODE=%ERRORLEVEL%
node bin\agarmor.mjs divert status
node bin\agarmor.mjs selftest
set SELFTESTCODE=%ERRORLEVEL%

echo.
echo [5/5] Summary
echo   install.ps1 exit : %INSTALLCODE%
echo   verify exit      : %VERIFYCODE%
echo   selftest exit    : %SELFTESTCODE%
if "%VERIFYCODE%"=="0" if "%SELFTESTCODE%"=="0" (
  echo [OK] Full setup finished. Open a NEW chat in Antigravity.
  echo      HUD: node bin\agarmor.mjs hud start  then  http://127.0.0.1:50101/__agarmor_hud
) else (
  echo [!] Setup finished with warnings. Re-run this file, or run: node bin\agarmor.mjs ensure --apply
)
echo.
pause
exit /b 0
