@echo off
REM Simple test script to debug setup issues

echo ==========================================
echo Setup Test Script
echo ==========================================
echo.

echo [1/5] Testing basic echo...
echo OK - Echo works
echo.

echo [2/5] Testing enabledelayedexpansion...
setlocal enabledelayedexpansion
if !errorlevel! == 0 (
  echo OK - enabledelayedexpansion works
) else (
  echo ERROR - enabledelayedexpansion failed
)
echo.

echo [3/5] Testing Git detection...
where git >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
  echo Git NOT found - Will need to download
) else (
  echo OK - Git found:
  git --version
)
echo.

echo [4/5] Testing PowerShell...
powershell -NoProfile -ExecutionPolicy Bypass -Command "Write-Host 'OK - PowerShell works'; exit 0"
if %ERRORLEVEL% NEQ 0 (
  echo ERROR - PowerShell failed
) else (
  echo OK - PowerShell works
)
echo.

echo [5/5] Testing Node.js...
where node >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
  echo WARNING - Node.js NOT found
  echo Please install from: https://nodejs.org/
) else (
  echo OK - Node.js found:
  node --version
)
echo.

echo ==========================================
echo Test Complete
echo ==========================================
echo.
echo If all tests show OK, you can run setup.bat
echo If any test failed, please fix that issue first.
echo.
pause
