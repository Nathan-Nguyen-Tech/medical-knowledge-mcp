@echo off
REM Medical Knowledge MCP Server Setup Script for Windows
REM This script helps users clone and setup both repositories
REM Auto-installs portable Git if needed

setlocal enabledelayedexpansion

echo ==================================================
echo   Medical Knowledge MCP Server Setup
echo ==================================================
echo.

REM Configuration - UPDATE THESE WITH YOUR ACTUAL REPO URLS
set KB_REPO_URL=https://github.com/Nathan-Nguyen-Tech/MD-Knowledge-Base.git
set MCP_REPO_URL=https://github.com/Nathan-Nguyen-Tech/medical-knowledge-mcp.git

REM Portable Git configuration
set PORTABLE_GIT_URL=https://github.com/git-for-windows/git/releases/download/v2.47.1.windows.1/PortableGit-2.47.1-64-bit.7z.exe
set PORTABLE_GIT_DIR=%TEMP%\PortableGit

REM Check if Git is installed
echo Checking for Git...
where git >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
  echo Git not found. Installing portable Git...
  echo.

  REM Check if portable Git already exists
  if exist "%PORTABLE_GIT_DIR%\bin\git.exe" (
    echo Found existing portable Git installation
    set "PATH=%PORTABLE_GIT_DIR%\bin;%PATH%"
  ) else (
    echo Downloading portable Git (~50MB, one-time download)...
    echo This may take a few minutes...
    echo.

    REM Create temp directory if needed
    if not exist "%PORTABLE_GIT_DIR%" mkdir "%PORTABLE_GIT_DIR%"

    REM Download using bitsadmin (built-in Windows tool, no PowerShell needed)
    echo Downloading from GitHub...
    bitsadmin /transfer "GitDownload" /priority high "%PORTABLE_GIT_URL%" "%TEMP%\PortableGit.exe"

    REM If bitsadmin fails, try PowerShell as fallback
    if %ERRORLEVEL% NEQ 0 (
      echo Bitsadmin failed, trying PowerShell...
      powershell -NoProfile -ExecutionPolicy Bypass -Command "& {[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; $ProgressPreference = 'SilentlyContinue'; try { Invoke-WebRequest -Uri '%PORTABLE_GIT_URL%' -OutFile '%TEMP%\PortableGit.exe' -UseBasicParsing } catch { exit 1 }}"
    )

    if %ERRORLEVEL% NEQ 0 (
      echo.
      echo ERROR: Failed to download Git
      echo.
      echo Please try one of these options:
      echo 1. Install Git manually from: https://git-scm.com/download/win
      echo 2. Check your internet connection
      echo 3. Use setup-simple.bat if you already have Git
      echo.
      pause
      exit /b 1
    )

    echo Download complete. Extracting...

    REM Self-extracting archive
    "%TEMP%\PortableGit.exe" -o"%PORTABLE_GIT_DIR%" -y

    if %ERRORLEVEL% NEQ 0 (
      echo.
      echo ERROR: Failed to extract Git
      echo The downloaded file may be corrupted.
      echo.
      echo Please try:
      echo 1. Delete %TEMP%\PortableGit.exe and run again
      echo 2. Use setup-simple.bat after installing Git manually
      echo.
      pause
      exit /b 1
    )

    REM Cleanup
    if exist "%TEMP%\PortableGit.exe" del "%TEMP%\PortableGit.exe"
    echo Extraction complete
  )

  REM Add portable Git to PATH for this session
  set "PATH=%PORTABLE_GIT_DIR%\bin;%PATH%"
  echo Portable Git configured successfully
  echo.
) else (
  echo Git found:
  git --version
  echo.
)

echo.

REM Get install directory
if "%~1"=="" (
  set "INSTALL_DIR=%USERPROFILE%\MD Knowledge Base"
) else (
  set "INSTALL_DIR=%~1"
)

echo Installation directory: %INSTALL_DIR%
echo.

REM Create base directory
if not exist "%INSTALL_DIR%" mkdir "%INSTALL_DIR%"
cd /d "%INSTALL_DIR%"

REM Clone Knowledge Base
if not exist "MD-Knowledge-Base" (
  echo Cloning Knowledge Base...
  git clone "%KB_REPO_URL%" "MD-Knowledge-Base"
  if errorlevel 1 (
    echo ERROR: Failed to clone Knowledge Base
    pause
    exit /b 1
  )
  echo Knowledge Base cloned
) else (
  echo Knowledge Base already exists
)

echo.

REM Clone MCP Server
if not exist "medical-knowledge-mcp" (
  echo Cloning MCP Server...
  git clone "%MCP_REPO_URL%" "medical-knowledge-mcp"
  if errorlevel 1 (
    echo ERROR: Failed to clone MCP Server
    pause
    exit /b 1
  )
  echo MCP Server cloned
) else (
  echo MCP Server already exists
)

echo.

REM Install dependencies
echo Installing dependencies...
cd medical-knowledge-mcp
call npm install
if errorlevel 1 (
  echo ERROR: Failed to install dependencies
  pause
  exit /b 1
)

echo.

REM Build
echo Building MCP Server...
call npm run build
if errorlevel 1 (
  echo ERROR: Build failed
  pause
  exit /b 1
)

echo.

REM Generate Claude Desktop config
echo Generating Claude Desktop configuration...

set "MCP_PATH=%CD%\build\index.js"
set "KB_PATH=%CD%\..\MD-Knowledge-Base"

REM Convert paths to forward slashes and escape backslashes for JSON
set "MCP_PATH=%MCP_PATH:\=\\%"
set "KB_PATH=%KB_PATH:\=\\%"

(
echo {
echo   "mcpServers": {
echo     "medical-knowledge": {
echo       "command": "node",
echo       "args": [
echo         "%MCP_PATH%"
echo       ],
echo       "env": {
echo         "KNOWLEDGE_BASE_PATH": "%KB_PATH%"
echo       }
echo     }
echo   }
echo }
) > claude_desktop_config.json

echo Configuration generated: claude_desktop_config.json
echo.

REM Show next steps
echo ==================================================
echo   Setup Complete!
echo ==================================================
echo.
echo Next steps:
echo.
echo 1. Copy configuration to Claude Desktop:
echo    copy claude_desktop_config.json "%%APPDATA%%\Claude\claude_desktop_config.json"
echo.
echo 2. Restart Claude Desktop (Quit and reopen)
echo.
echo 3. Verify connection:
echo    - Look for MCP icon in bottom-right
echo    - Try: "How many files in knowledge base?"
echo.
echo 4. To update in the future:
echo    - In Claude: "Pull latest updates" or "Sync repositories"
echo.
echo ==================================================
echo.
pause
