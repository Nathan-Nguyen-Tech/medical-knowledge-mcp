# Changelog

All notable changes to this project will be documented in this file.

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
