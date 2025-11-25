# Changelog

All notable changes to this project will be documented in this file.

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
