import { z } from 'zod';
import { KnowledgeBaseManager } from '../core/knowledge-manager.js';

/**
 * Schema for refresh_knowledge_base tool
 */
export const refreshKnowledgeSchema = z.object({});

export type RefreshKnowledgeArgs = z.infer<typeof refreshKnowledgeSchema>;

/**
 * Handle refresh_knowledge_base tool call
 */
export async function handleRefreshKnowledge(
  args: RefreshKnowledgeArgs,
  manager: KnowledgeBaseManager
) {
  try {
    const beforeCount = (await manager.getAllFiles()).length;
    const beforeTime = manager.getLastScanTime();

    console.error('[RefreshTool] Manual refresh requested');

    // Trigger refresh
    const map = await manager.refresh();

    const afterCount = map.totalFiles;
    const afterTime = manager.getLastScanTime();

    const output = [
      '# Knowledge Base Refresh Complete',
      '',
      '## Results',
      `- **Previous scan:** ${beforeTime?.toISOString() || 'Never'}`,
      `- **Current scan:** ${afterTime?.toISOString() || 'Unknown'}`,
      `- **Files before:** ${beforeCount}`,
      `- **Files after:** ${afterCount}`,
      `- **Change:** ${afterCount - beforeCount >= 0 ? '+' : ''}${afterCount - beforeCount}`,
      '',
      '## Folders Scanned',
      ''
    ];

    for (const [folderName, folderData] of Object.entries(map.folders)) {
      output.push(`- **${folderName}:** ${folderData.fileCount} files`);
    }

    output.push('');
    output.push('---');
    output.push('');
    output.push('The knowledge map has been updated and all resources are now current.');

    return {
      content: [
        {
          type: 'text' as const,
          text: output.join('\n')
        }
      ]
    };
  } catch (error) {
    return {
      content: [
        {
          type: 'text' as const,
          text: `Error refreshing knowledge base: ${
            error instanceof Error ? error.message : 'Unknown error'
          }`
        }
      ],
      isError: true
    };
  }
}
