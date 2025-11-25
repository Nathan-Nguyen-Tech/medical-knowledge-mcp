# Changelog

All notable changes to this project will be documented in this file.

## [1.2.0] - 2025-11-25 (dev-an branch)

### Added
- **Windows Installer**: Professional one-click installer using Inno Setup
  - Automatically installs Node.js if not present
  - Automatically installs Git if not present
  - Clones both repositories automatically
  - Runs npm install and build automatically
  - Configures Claude Desktop automatically
  - Creates desktop and start menu shortcuts
  - Includes uninstaller
  - No administrator privileges required
- **Build system**: PowerShell script for easy installer building
- **Documentation**: Comprehensive BUILD-INSTALLER.md guide

### Changed
- Simplified installation process to single executable
- Improved user experience for non-technical users
- All installation steps now automated

## [1.1.1] - 2025-11-25

### Added
- **Auto-Git Installation**: setup.bat now automatically downloads and installs portable Git if not found
  - Downloads PortableGit (~50MB) on first run
  - Reuses existing portable Git installation if available
  - No manual Git installation required for end users
- **setup-simple.bat**: Lightweight setup script for users who already have Git installed
- **setup-test.bat**: Diagnostic tool to check environment (Git, Node.js, PowerShell)
- **fix-powershell.bat**: One-click fix for PowerShell execution policy issues
- **SETUP-GUIDE.md**: Comprehensive troubleshooting guide with 3 installation methods

### Changed
- Enhanced setup.bat with automatic Git detection and installation
- Improved download method: Uses bitsadmin (no PowerShell policy issues) with PowerShell fallback
- Better error handling and user-friendly error messages
- Improved user experience for non-technical users

### Fixed
- Resolved "git is not recognized" error for users without Git installed
- Resolved PowerShell execution policy blocking Git download
- Fixed script closing immediately without showing errors

## [1.1.0] - 2025-11-25

### Added
- **Git Integration**: Full Git operations support for staying up to date
  - `check_git_status` tool - Check status of both repositories
  - `pull_git_updates` tool - Pull latest changes from remote
  - `sync_repositories` tool - One-click sync for all repos
- Git utility functions in `src/utils/git-operations.ts`
- Git configuration section in `src/config.ts`
- Setup scripts for end users:
  - `setup.sh` (macOS/Linux)
  - `setup.bat` (Windows)
- Auto-refresh knowledge base after pulling knowledge base updates

### Changed
- Version bumped to 1.1.0
- Updated server description to include "Git integration"
- Now tracks 9 tools total (was 6)

### Documentation
- Added Git workflow documentation
- Setup instructions for cloning both repositories
- Usage guide for Git tools

## [1.0.1] - 2025-11-25

### Fixed
- **CRITICAL FIX**: Added `zodToJsonSchema` conversion for tool input schemas
  - Tools were not appearing in Claude Desktop because Zod schemas were being passed directly
  - Now properly converts Zod schemas to JSON Schema format that Claude Desktop expects
  - All 6 tools now properly visible and usable in Claude Desktop

### Changed
- Added `zod-to-json-schema` import in `src/index.ts`
- Wrapped all tool `inputSchema` with `zodToJsonSchema()` converter

## [1.0.0] - 2025-11-25

### Added
- Initial release
- Auto-loading knowledge map with 99 files
- Real-time file watching with chokidar
- 6 smart tools:
  - `get_file_content` - Read specific files
  - `search_files` - Search across knowledge base
  - `calculate_health_score` - Health scoring calculations
  - `recommend_smart_cards` - SMART card recommendations
  - `generate_care_plan` - Care plan generation
  - `refresh_knowledge_base` - Manual refresh
- 3 reusable prompts
- Resources system (knowledge map + individual files)
- Comprehensive Vietnamese documentation
