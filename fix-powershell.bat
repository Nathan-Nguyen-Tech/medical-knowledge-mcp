@echo off
REM Script to fix PowerShell execution policy issues
REM Run this if setup.bat fails with PowerShell errors

echo =========================================
echo  PowerShell Execution Policy Fix
echo =========================================
echo.

echo This script will enable PowerShell scripts for the current user.
echo This is safe and only affects your user account.
echo.

echo Attempting to fix PowerShell execution policy...
echo.

REM Try to fix without admin
powershell -NoProfile -Command "try { Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned -Force; Write-Host 'SUCCESS: PowerShell execution policy updated'; exit 0 } catch { Write-Host 'FAILED: Could not update policy'; Write-Host $_.Exception.Message; exit 1 }"

if %ERRORLEVEL% EQU 0 (
  echo.
  echo =========================================
  echo  Fix Applied Successfully!
  echo =========================================
  echo.
  echo You can now run setup.bat
  echo.
) else (
  echo.
  echo =========================================
  echo  Fix Failed
  echo =========================================
  echo.
  echo Please try one of these options:
  echo.
  echo 1. Run this script as Administrator:
  echo    - Right-click fix-powershell.bat
  echo    - Select "Run as administrator"
  echo.
  echo 2. Fix manually:
  echo    - Open PowerShell as Administrator
  echo    - Run: Set-ExecutionPolicy RemoteSigned -Scope CurrentUser -Force
  echo.
  echo 3. Skip Git download entirely:
  echo    - Install Git from: https://git-scm.com/download/win
  echo    - Use setup-simple.bat instead
  echo.
)

pause
