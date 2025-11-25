; Medical Knowledge MCP Server - Inno Setup Installer Script
; This creates a professional Windows installer that auto-installs all dependencies

#define MyAppName "Medical Knowledge MCP Server"
#define MyAppVersion "1.2.0"
#define MyAppPublisher "Medical Knowledge Team"
#define MyAppURL "https://github.com/Nathan-Nguyen-Tech/medical-knowledge-mcp"
#define MyAppExeName "Medical Knowledge MCP.exe"

[Setup]
; NOTE: The value of AppId uniquely identifies this application.
AppId={{8A7B9C6D-5E4F-3A2B-1C9D-8E7F6A5B4C3D}
AppName={#MyAppName}
AppVersion={#MyAppVersion}
AppPublisher={#MyAppPublisher}
AppPublisherURL={#MyAppURL}
AppSupportURL={#MyAppURL}
AppUpdatesURL={#MyAppURL}
DefaultDirName={autopf}\{#MyAppName}
DefaultGroupName={#MyAppName}
AllowNoIcons=yes
LicenseFile=resources\license.txt
; OutputDir where the installer will be created
OutputDir=..\output
OutputBaseFilename=MedicalKnowledgeMCP-Setup-{#MyAppVersion}
; SetupIconFile=resources\icon.ico
Compression=lzma
SolidCompression=yes
WizardStyle=modern
PrivilegesRequired=lowest
; Install to user folder, no admin needed
UsedUserAreasWarning=no

[Languages]
Name: "english"; MessagesFile: "compiler:Default.isl"

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked

[Files]
; Documentation
Source: "..\HUONG-DAN-CAI-DAT.md"; DestDir: "{app}\docs"; Flags: ignoreversion
Source: "..\QUICK-START.md"; DestDir: "{app}\docs"; Flags: ignoreversion
Source: "..\GIT-COMMANDS.md"; DestDir: "{app}\docs"; Flags: ignoreversion
Source: "..\README.md"; DestDir: "{app}\docs"; Flags: ignoreversion

[Icons]
Name: "{group}\{#MyAppName}"; Filename: "{app}"
Name: "{group}\Documentation"; Filename: "{app}\docs"
Name: "{group}\{cm:UninstallProgram,{#MyAppName}}"; Filename: "{uninstallexe}"
Name: "{autodesktop}\{#MyAppName}"; Filename: "{app}"; Tasks: desktopicon

[Code]
var
  ProgressPage: TOutputProgressWizardPage;
  ResultPage: TOutputMsgWizardPage;
  NodeJSInstalled, GitInstalled: Boolean;
  InstallPath: String;

// Check if Node.js is installed
function IsNodeJSInstalled: Boolean;
var
  ResultCode: Integer;
begin
  Result := Exec('cmd.exe', '/c node --version', '', SW_HIDE, ewWaitUntilTerminated, ResultCode) and (ResultCode = 0);
end;

// Check if Git is installed
function IsGitInstalled: Boolean;
var
  ResultCode: Integer;
begin
  Result := Exec('cmd.exe', '/c git --version', '', SW_HIDE, ewWaitUntilTerminated, ResultCode) and (ResultCode = 0);
end;

// Download and install Node.js
function InstallNodeJS: Boolean;
var
  ResultCode: Integer;
  NodeInstallerPath: String;
begin
  Result := False;

  ProgressPage.SetText('Downloading Node.js...', '');
  ProgressPage.SetProgress(0, 100);

  NodeInstallerPath := ExpandConstant('{tmp}\nodejs-installer.msi');

  // Download Node.js LTS (v20.x)
  if Exec('powershell.exe',
    '-NoProfile -ExecutionPolicy Bypass -Command "' +
    'Invoke-WebRequest -Uri ''https://nodejs.org/dist/v20.11.0/node-v20.11.0-x64.msi'' ' +
    '-OutFile ''' + NodeInstallerPath + ''' -UseBasicParsing"',
    '', SW_HIDE, ewWaitUntilTerminated, ResultCode) and (ResultCode = 0) then
  begin
    ProgressPage.SetText('Installing Node.js...', 'This may take a few minutes');
    ProgressPage.SetProgress(50, 100);

    // Install Node.js silently
    if Exec('msiexec.exe', '/i "' + NodeInstallerPath + '" /qn /norestart', '', SW_HIDE, ewWaitUntilTerminated, ResultCode) and (ResultCode = 0) then
    begin
      ProgressPage.SetProgress(100, 100);
      Result := True;
    end;
  end;
end;

// Download and install Git
function InstallGit: Boolean;
var
  ResultCode: Integer;
  GitInstallerPath: String;
begin
  Result := False;

  ProgressPage.SetText('Downloading Git...', '');
  ProgressPage.SetProgress(0, 100);

  GitInstallerPath := ExpandConstant('{tmp}\git-installer.exe');

  // Download Git for Windows
  if Exec('powershell.exe',
    '-NoProfile -ExecutionPolicy Bypass -Command "' +
    'Invoke-WebRequest -Uri ''https://github.com/git-for-windows/git/releases/download/v2.47.1.windows.1/Git-2.47.1-64-bit.exe'' ' +
    '-OutFile ''' + GitInstallerPath + ''' -UseBasicParsing"',
    '', SW_HIDE, ewWaitUntilTerminated, ResultCode) and (ResultCode = 0) then
  begin
    ProgressPage.SetText('Installing Git...', 'This may take a few minutes');
    ProgressPage.SetProgress(50, 100);

    // Install Git silently with default options
    if Exec(GitInstallerPath, '/VERYSILENT /NORESTART /COMPONENTS="icons,ext\shellhere,assoc,assoc_sh"', '', SW_HIDE, ewWaitUntilTerminated, ResultCode) and (ResultCode = 0) then
    begin
      ProgressPage.SetProgress(100, 100);
      Result := True;
    end;
  end;
end;

// Helper function to escape backslashes for JSON
function EscapeBackslashes(const Path: String): String;
var
  i: Integer;
begin
  Result := '';
  for i := 1 to Length(Path) do
  begin
    if Path[i] = '\' then
      Result := Result + '\\'
    else
      Result := Result + Path[i];
  end;
end;

// Clone repositories and setup
function CloneAndSetup: Boolean;
var
  ResultCode: Integer;
  InstallDir: String;
  ConfigPath: String;
  ConfigContent: AnsiString;
  MCPPath: String;
  KBPath: String;
begin
  Result := False;
  InstallDir := ExpandConstant('{userappdata}\MD Knowledge Base');

  ProgressPage.SetText('Creating directory...', InstallDir);
  ProgressPage.SetProgress(10, 100);

  // Create installation directory
  if not DirExists(InstallDir) then
    CreateDir(InstallDir);

  // Clone Knowledge Base
  if not DirExists(InstallDir + '\MD-Knowledge-Base') then
  begin
    ProgressPage.SetText('Cloning Knowledge Base repository...', 'This may take a few minutes');
    ProgressPage.SetProgress(20, 100);

    if not Exec('git', 'clone https://github.com/Nathan-Nguyen-Tech/MD-Knowledge-Base.git "' + InstallDir + '\MD-Knowledge-Base"', '', SW_HIDE, ewWaitUntilTerminated, ResultCode) or (ResultCode <> 0) then
      Exit;
  end;

  // Clone MCP Server
  if not DirExists(InstallDir + '\medical-knowledge-mcp') then
  begin
    ProgressPage.SetText('Cloning MCP Server repository...', 'This may take a few minutes');
    ProgressPage.SetProgress(40, 100);

    if not Exec('git', 'clone https://github.com/Nathan-Nguyen-Tech/medical-knowledge-mcp.git "' + InstallDir + '\medical-knowledge-mcp"', '', SW_HIDE, ewWaitUntilTerminated, ResultCode) or (ResultCode <> 0) then
      Exit;
  end;

  // Install dependencies
  ProgressPage.SetText('Installing dependencies...', 'Running npm install');
  ProgressPage.SetProgress(60, 100);

  SetCurrentDir(InstallDir + '\medical-knowledge-mcp');
  if not Exec('cmd.exe', '/c npm install', InstallDir + '\medical-knowledge-mcp', SW_HIDE, ewWaitUntilTerminated, ResultCode) or (ResultCode <> 0) then
    Exit;

  // Build
  ProgressPage.SetText('Building MCP Server...', 'Running npm run build');
  ProgressPage.SetProgress(80, 100);

  if not Exec('cmd.exe', '/c npm run build', InstallDir + '\medical-knowledge-mcp', SW_HIDE, ewWaitUntilTerminated, ResultCode) or (ResultCode <> 0) then
    Exit;

  // Create Claude Desktop config
  ProgressPage.SetText('Configuring Claude Desktop...', 'Creating config file');
  ProgressPage.SetProgress(90, 100);

  ConfigPath := ExpandConstant('{userappdata}\Claude\claude_desktop_config.json');

  // Backup existing config
  if FileExists(ConfigPath) then
    FileCopy(ConfigPath, ConfigPath + '.backup', False);

  // Prepare paths - escape backslashes for JSON
  MCPPath := EscapeBackslashes(InstallDir + '\medical-knowledge-mcp\build\index.js');
  KBPath := EscapeBackslashes(InstallDir + '\MD-Knowledge-Base');

  // Create config content
  ConfigContent := '{' + #13#10;
  ConfigContent := ConfigContent + '  "mcpServers": {' + #13#10;
  ConfigContent := ConfigContent + '    "medical-knowledge": {' + #13#10;
  ConfigContent := ConfigContent + '      "command": "node",' + #13#10;
  ConfigContent := ConfigContent + '      "args": ["' + MCPPath + '"],' + #13#10;
  ConfigContent := ConfigContent + '      "env": {' + #13#10;
  ConfigContent := ConfigContent + '        "KNOWLEDGE_BASE_PATH": "' + KBPath + '"' + #13#10;
  ConfigContent := ConfigContent + '      }' + #13#10;
  ConfigContent := ConfigContent + '    }' + #13#10;
  ConfigContent := ConfigContent + '  }' + #13#10;
  ConfigContent := ConfigContent + '}';

  // Save config
  SaveStringToFile(ConfigPath, ConfigContent, False);

  ProgressPage.SetProgress(100, 100);
  Result := True;
end;

procedure InitializeWizard;
begin
  // Create custom progress page
  ProgressPage := CreateOutputProgressPage('Installing Dependencies', 'Please wait while Setup installs required dependencies...');

  // Create result page
  ResultPage := CreateOutputMsgPage(wpFinished,
    'Installation Complete',
    'Medical Knowledge MCP Server has been installed successfully.',
    'Next steps:' + #13#10 +
    '1. Restart Claude Desktop (Quit completely, then reopen)' + #13#10 +
    '2. Look for MCP icon (🔌) in bottom-right corner' + #13#10 +
    '3. Try asking: "How many files in knowledge base?"' + #13#10 + #13#10 +
    'Documentation is available in the docs folder.' + #13#10 + #13#10 +
    'Click Finish to exit Setup.');
end;

function PrepareToInstall(var NeedsRestart: Boolean): String;
var
  NodeInstallSuccess, GitInstallSuccess: Boolean;
begin
  Result := '';

  ProgressPage.Show;
  try
    // Check Node.js
    ProgressPage.SetText('Checking Node.js...', '');
    NodeJSInstalled := IsNodeJSInstalled;

    if not NodeJSInstalled then
    begin
      if MsgBox('Node.js is not installed. Do you want to install it now?', mbConfirmation, MB_YESNO) = IDYES then
      begin
        NodeInstallSuccess := InstallNodeJS;
        if not NodeInstallSuccess then
        begin
          Result := 'Failed to install Node.js. Please install it manually from https://nodejs.org/';
          Exit;
        end;
      end
      else
      begin
        Result := 'Node.js is required. Please install it manually and run this installer again.';
        Exit;
      end;
    end;

    // Check Git
    ProgressPage.SetText('Checking Git...', '');
    GitInstalled := IsGitInstalled;

    if not GitInstalled then
    begin
      if MsgBox('Git is not installed. Do you want to install it now?', mbConfirmation, MB_YESNO) = IDYES then
      begin
        GitInstallSuccess := InstallGit;
        if not GitInstallSuccess then
        begin
          Result := 'Failed to install Git. Please install it manually from https://git-scm.com/';
          Exit;
        end;
      end
      else
      begin
        Result := 'Git is required. Please install it manually and run this installer again.';
        Exit;
      end;
    end;

    // Clone and setup
    ProgressPage.SetText('Setting up Medical Knowledge MCP Server...', '');
    if not CloneAndSetup then
    begin
      Result := 'Failed to setup MCP Server. Please check the logs.';
      Exit;
    end;

  finally
    ProgressPage.Hide;
  end;
end;

[Run]
; Nothing to run here, everything is done in PrepareToInstall

[UninstallDelete]
Type: filesandordirs; Name: "{userappdata}\MD Knowledge Base"
Type: files; Name: "{userappdata}\Claude\claude_desktop_config.json.backup"
