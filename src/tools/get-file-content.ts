import { z } from 'zod';
import { KnowledgeBaseManager } from '../core/knowledge-manager.js';
import { findFilesByName } from '../utils/search-engine.js';

/**
 * Schema for get_file_content tool
 */
export const getFileContentSchema = z.object({
  filename: z
    .string()
    .describe('File name to search for (e.g., "PROJECT_ARCHITECTURE.md" or just "architecture")'),
  folder: z
    .string()
    .optional()
    .describe('Optional: Folder name to narrow search (e.g., "CMO - HEALTH OVERVIEW")')
});

export type GetFileContentArgs = z.infer<typeof getFileContentSchema>;

/**
 * Handle get_file_content tool call
 */
export async function handleGetFileContent(
  args: GetFileContentArgs,
  manager: KnowledgeBaseManager
) {
  try {
    // Get all files
    let files = await manager.getAllFiles();

    // Filter by folder if specified
    if (args.folder) {
      files = files.filter(f => f.folder === args.folder);
    }

    // Find matching files
    const matches = findFilesByName(files, args.filename);

    if (matches.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `No files found matching "${args.filename}"${
              args.folder ? ` in folder "${args.folder}"` : ''
            }`
          }
        ]
      };
    }

    // If multiple matches, show list
    if (matches.length > 1) {
      const list = matches
        .map(f => `- ${f.title} (${f.relativePath})`)
        .join('\n');

      return {
        content: [
          {
            type: 'text' as const,
            text: `Multiple files found matching "${args.filename}":\n\n${list}\n\nPlease be more specific.`
          }
        ]
      };
    }

    // Get the file content
    const file = matches[0];
    const content = await manager.getFileContent(file.relativePath);

    return {
      content: [
        {
          type: 'text' as const,
          text: `# ${file.title}\n**File:** ${file.relativePath}\n\n---\n\n${content}`
        }
      ]
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text' as const,
          text: `Error retrieving file: ${error instanceof Error ? error.message : 'Unknown error'}`
        }
      ],
      isError: true
    };
  }
}
