# PowerShell script to build the installer

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Medical Knowledge MCP Installer Builder" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Find Inno Setup
$InnoSetupPaths = @(
    "C:\Program Files (x86)\Inno Setup 6\ISCC.exe",
    "C:\Program Files\Inno Setup 6\ISCC.exe",
    "C:\Program Files (x86)\Inno Setup 5\ISCC.exe"
)

$ISCC = $null
foreach ($path in $InnoSetupPaths) {
    if (Test-Path $path) {
        $ISCC = $path
        break
    }
}

if (-not $ISCC) {
    Write-Host "ERROR: Inno Setup not found!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Inno Setup from:" -ForegroundColor Yellow
    Write-Host "https://jrsoftware.org/isinfo.php" -ForegroundColor Yellow
    Write-Host ""
    pause
    exit 1
}

Write-Host "✓ Found Inno Setup: $ISCC" -ForegroundColor Green
Write-Host ""

# Check script file exists
$ScriptPath = Join-Path $PSScriptRoot "installer-script.iss"
if (-not (Test-Path $ScriptPath)) {
    Write-Host "ERROR: installer-script.iss not found!" -ForegroundColor Red
    Write-Host "Expected at: $ScriptPath" -ForegroundColor Yellow
    pause
    exit 1
}

Write-Host "✓ Found installer script" -ForegroundColor Green
Write-Host ""

# Check license file
$LicensePath = Join-Path $PSScriptRoot "resources\license.txt"
if (-not (Test-Path $LicensePath)) {
    Write-Host "WARNING: license.txt not found!" -ForegroundColor Yellow
    Write-Host "Expected at: $LicensePath" -ForegroundColor Yellow
    Write-Host ""
}

# Create output directory if not exists
$OutputDir = Join-Path (Split-Path $PSScriptRoot -Parent) "output"
if (-not (Test-Path $OutputDir)) {
    New-Item -ItemType Directory -Path $OutputDir -Force | Out-Null
    Write-Host "✓ Created output directory" -ForegroundColor Green
}

Write-Host "Building installer..." -ForegroundColor Cyan
Write-Host ""

# Build
$Process = Start-Process -FilePath $ISCC -ArgumentList "`"$ScriptPath`"" -Wait -NoNewWindow -PassThru

if ($Process.ExitCode -eq 0) {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Green
    Write-Host "  Build Successful!" -ForegroundColor Green
    Write-Host "========================================" -ForegroundColor Green
    Write-Host ""

    # Find the output file
    $OutputFile = Get-ChildItem -Path $OutputDir -Filter "MedicalKnowledgeMCP-Setup-*.exe" | Sort-Object LastWriteTime -Descending | Select-Object -First 1

    if ($OutputFile) {
        Write-Host "Installer created:" -ForegroundColor Green
        Write-Host $OutputFile.FullName -ForegroundColor Yellow
        Write-Host ""
        Write-Host "File size: $([math]::Round($OutputFile.Length / 1MB, 2)) MB" -ForegroundColor Cyan
        Write-Host ""

        # Calculate checksum
        Write-Host "Calculating SHA256 checksum..." -ForegroundColor Cyan
        $Hash = Get-FileHash $OutputFile.FullName -Algorithm SHA256
        Write-Host "SHA256: $($Hash.Hash)" -ForegroundColor Yellow
        Write-Host ""

        # Ask to open folder
        $Open = Read-Host "Open output folder? (Y/N)"
        if ($Open -eq 'Y' -or $Open -eq 'y') {
            Explorer.exe $OutputDir
        }
    }
} else {
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Red
    Write-Host "  Build Failed!" -ForegroundColor Red
    Write-Host "========================================" -ForegroundColor Red
    Write-Host ""
    Write-Host "Exit code: $($Process.ExitCode)" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Check the Inno Setup compiler output above for errors." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Press any key to exit..." -ForegroundColor Gray
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
