import { z } from 'zod';
import { KnowledgeBaseManager } from '../core/knowledge-manager.js';
import { searchFiles, formatSearchResults } from '../utils/search-engine.js';
import { config } from '../config.js';

/**
 * Schema for search_files tool
 */
export const searchFilesSchema = z.object({
  query: z
    .string()
    .min(2)
    .describe('Search query (keywords or phrase to find in files)'),
  folder: z
    .enum(['all', ...config.knowledgeBase.folders] as [string, ...string[]])
    .optional()
    .default('all')
    .describe('Folder to search in (default: all)'),
  maxResults: z
    .number()
    .optional()
    .default(10)
    .describe('Maximum number of results to return (default: 10)')
});

export type SearchFilesArgs = z.infer<typeof searchFilesSchema>;

/**
 * Handle search_files tool call
 */
export async function handleSearchFiles(
  args: SearchFilesArgs,
  manager: KnowledgeBaseManager
) {
  try {
    // Get files to search
    let files = await manager.getAllFiles();

    // Filter by folder if not 'all'
    if (args.folder && args.folder !== 'all') {
      files = files.filter(f => f.folder === args.folder);
    }

    // Perform search
    const results = await searchFiles(files, args.query, args.maxResults);

    if (results.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `No results found for "${args.query}"${
              args.folder && args.folder !== 'all' ? ` in ${args.folder}` : ''
            }`
          }
        ]
      };
    }

    // Format results
    const markdown = formatSearchResults(results);

    return {
      content: [
        {
          type: 'text' as const,
          text: markdown
        }
      ]
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text' as const,
          text: `Search error: ${error instanceof Error ? error.message : 'Unknown error'}`
        }
      ],
      isError: true
    };
  }
}
