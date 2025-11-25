#!/usr/bin/env node

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema
} from '@modelcontextprotocol/sdk/types.js';
import { zodToJsonSchema } from 'zod-to-json-schema';

import { config } from './config.js';
import { KnowledgeBaseManager } from './core/knowledge-manager.js';
import { FileWatcherService } from './core/file-watcher.js';

// Resources
import { listAllResources, readResource } from './resources/file-resources.js';

// Tools
import { getFileContentSchema, handleGetFileContent } from './tools/get-file-content.js';
import { searchFilesSchema, handleSearchFiles } from './tools/search-files.js';
import { healthScoreSchema, handleHealthScore } from './tools/health-score.js';
import { smartCardsSchema, handleSmartCards } from './tools/smart-cards.js';
import { carePlanSchema, handleCarePlan } from './tools/care-plan.js';
import { refreshKnowledgeSchema, handleRefreshKnowledge } from './tools/refresh-knowledge.js';
import { checkGitStatusSchema, handleCheckGitStatus } from './tools/check-git-status.js';
import { pullGitUpdatesSchema, handlePullGitUpdates } from './tools/pull-git-updates.js';
import { syncRepositoriesSchema, handleSyncRepositories } from './tools/sync-repositories.js';

// Prompts
import { medicalPrompts, getPromptContent } from './prompts/medical-prompts.js';

/**
 * Main MCP Server
 */
class MedicalKnowledgeServer {
  private server: Server;
  private knowledgeManager: KnowledgeBaseManager;
  private fileWatcher: FileWatcherService;

  constructor() {
    this.server = new Server(
      {
        name: config.server.name,
        version: config.server.version
      },
      {
        capabilities: {
          tools: {},
          resources: {},
          prompts: {}
        }
      }
    );

    this.knowledgeManager = new KnowledgeBaseManager();
    this.fileWatcher = new FileWatcherService(this.knowledgeManager);

    this.setupHandlers();
  }

  /**
   * Setup request handlers
   */
  private setupHandlers() {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'get_file_content',
            description:
              'Get the complete content of a specific file by name. Useful when you need to read full documentation.',
            inputSchema: zodToJsonSchema(getFileContentSchema)
          },
          {
            name: 'search_files',
            description:
              'Search across all knowledge base files for specific keywords or phrases. Returns relevant excerpts with context.',
            inputSchema: zodToJsonSchema(searchFilesSchema)
          },
          {
            name: 'calculate_health_score',
            description:
              'Calculate comprehensive health scores based on patient parameters using the 8-system framework. Returns normalized scores, system breakdowns, and interpretation.',
            inputSchema: zodToJsonSchema(healthScoreSchema)
          },
          {
            name: 'recommend_smart_cards',
            description:
              'Find relevant SMART cards (medical and behavioral interventions) for a specific condition or health goal.',
            inputSchema: zodToJsonSchema(smartCardsSchema)
          },
          {
            name: 'generate_care_plan',
            description:
              'Generate a personalized care plan based on patient age, conditions, and goals using Performance Medicine framework.',
            inputSchema: zodToJsonSchema(carePlanSchema)
          },
          {
            name: 'refresh_knowledge_base',
            description:
              'Manually refresh the knowledge base to detect newly added files. Usually not needed as file watching is automatic.',
            inputSchema: zodToJsonSchema(refreshKnowledgeSchema)
          },
          {
            name: 'check_git_status',
            description:
              'Check Git status of repositories (knowledge base and/or MCP server). Shows current branch, uncommitted changes, and available updates.',
            inputSchema: zodToJsonSchema(checkGitStatusSchema)
          },
          {
            name: 'pull_git_updates',
            description:
              'Pull latest changes from Git remote for knowledge base and/or MCP server. Automatically refreshes knowledge map after pulling knowledge base.',
            inputSchema: zodToJsonSchema(pullGitUpdatesSchema)
          },
          {
            name: 'sync_repositories',
            description:
              'One-click sync: Check status and pull updates for all repositories. Can be used in check-only mode to see what updates are available.',
            inputSchema: zodToJsonSchema(syncRepositoriesSchema)
          }
        ]
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      try {
        switch (request.params.name) {
          case 'get_file_content':
            return await handleGetFileContent(
              getFileContentSchema.parse(request.params.arguments),
              this.knowledgeManager
            );

          case 'search_files':
            return await handleSearchFiles(
              searchFilesSchema.parse(request.params.arguments),
              this.knowledgeManager
            );

          case 'calculate_health_score':
            return await handleHealthScore(
              healthScoreSchema.parse(request.params.arguments),
              this.knowledgeManager
            );

          case 'recommend_smart_cards':
            return await handleSmartCards(
              smartCardsSchema.parse(request.params.arguments),
              this.knowledgeManager
            );

          case 'generate_care_plan':
            return await handleCarePlan(
              carePlanSchema.parse(request.params.arguments),
              this.knowledgeManager
            );

          case 'refresh_knowledge_base':
            return await handleRefreshKnowledge(
              refreshKnowledgeSchema.parse(request.params.arguments),
              this.knowledgeManager
            );

          case 'check_git_status':
            return await handleCheckGitStatus(
              checkGitStatusSchema.parse(request.params.arguments)
            );

          case 'pull_git_updates':
            return await handlePullGitUpdates(
              pullGitUpdatesSchema.parse(request.params.arguments),
              this.knowledgeManager
            );

          case 'sync_repositories':
            return await handleSyncRepositories(
              syncRepositoriesSchema.parse(request.params.arguments),
              this.knowledgeManager
            );

          default:
            throw new Error(`Unknown tool: ${request.params.name}`);
        }
      } catch (error) {
        console.error(`Tool execution error:`, error);
        return {
          content: [
            {
              type: 'text' as const,
              text: `Error: ${error instanceof Error ? error.message : 'Unknown error'}`
            }
          ],
          isError: true
        };
      }
    });

    // List available resources
    this.server.setRequestHandler(ListResourcesRequestSchema, async () => {
      try {
        const resources = await listAllResources(this.knowledgeManager);
        return { resources };
      } catch (error) {
        console.error('Error listing resources:', error);
        return { resources: [] };
      }
    });

    // Read specific resource
    this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      try {
        return await readResource(request.params.uri, this.knowledgeManager);
      } catch (error) {
        console.error('Error reading resource:', error);
        throw error;
      }
    });

    // List available prompts
    this.server.setRequestHandler(ListPromptsRequestSchema, async () => {
      return { prompts: medicalPrompts };
    });

    // Get prompt with arguments
    this.server.setRequestHandler(GetPromptRequestSchema, async (request) => {
      try {
        const content = getPromptContent(
          request.params.name,
          (request.params.arguments as Record<string, string>) || {}
        );

        return {
          messages: [
            {
              role: 'user' as const,
              content: {
                type: 'text' as const,
                text: content
              }
            }
          ]
        };
      } catch (error) {
        console.error('Error getting prompt:', error);
        throw error;
      }
    });
  }

  /**
   * Initialize and start the server
   */
  async start() {
    try {
      // 1. Initialize knowledge manager
      console.error('='.repeat(60));
      console.error(`${config.server.name} v${config.server.version}`);
      console.error('='.repeat(60));
      console.error('');

      await this.knowledgeManager.initialize();

      // 2. Start file watcher if enabled
      if (config.knowledgeBase.watchEnabled) {
        this.fileWatcher.start();
      } else {
        console.error('[FileWatcher] Disabled by configuration');
      }

      // 3. Connect server via stdio
      const transport = new StdioServerTransport();
      await this.server.connect(transport);

      console.error('');
      console.error('✓ Server running on stdio');
      console.error(`✓ Knowledge base: ${config.knowledgeBase.path}`);
      console.error(`✓ File watching: ${config.knowledgeBase.watchEnabled ? 'enabled' : 'disabled'}`);
      console.error('');
      console.error('Ready to serve medical knowledge!');
      console.error('='.repeat(60));

      // 4. Handle shutdown
      process.on('SIGINT', async () => {
        console.error('\n\nShutting down...');
        await this.fileWatcher.stop();
        process.exit(0);
      });

      process.on('SIGTERM', async () => {
        console.error('\n\nShutting down...');
        await this.fileWatcher.stop();
        process.exit(0);
      });
    } catch (error) {
      console.error('Failed to start server:', error);
      process.exit(1);
    }
  }
}

// Start the server
const server = new MedicalKnowledgeServer();
server.start().catch((error) => {
  console.error('Fatal error:', error);
  process.exit(1);
});
