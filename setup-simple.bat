@echo off
REM Medical Knowledge MCP Server Simple Setup Script for Windows
REM For users who already have Git installed
REM Faster setup without Git download

setlocal enabledelayedexpansion

echo ==================================================
echo   Medical Knowledge MCP Server Setup (Simple)
echo ==================================================
echo.

REM Configuration - UPDATE THESE WITH YOUR ACTUAL REPO URLS
set KB_REPO_URL=https://github.com/Nathan-Nguyen-Tech/MD-Knowledge-Base.git
set MCP_REPO_URL=https://github.com/Nathan-Nguyen-Tech/medical-knowledge-mcp.git

REM Check if Git is installed
echo Checking for Git...
git --version >nul 2>&1
if errorlevel 1 (
  echo ERROR: Git is not installed
  echo.
  echo Please either:
  echo 1. Use setup.bat instead (auto-installs Git)
  echo 2. Install Git from: https://git-scm.com/download/win
  echo.
  pause
  exit /b 1
)

echo Git found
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
