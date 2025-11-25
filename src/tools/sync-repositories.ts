import { z } from 'zod';
import { config } from '../config.js';
import { GitOperations } from '../utils/git-operations.js';
import { KnowledgeBaseManager } from '../core/knowledge-manager.js';

/**
 * Schema for sync_repositories tool
 */
export const syncRepositoriesSchema = z.object({
  checkOnly: z
    .boolean()
    .optional()
    .default(false)
    .describe('Only check status without pulling (default: false)')
});

export type SyncRepositoriesArgs = z.infer<typeof syncRepositoriesSchema>;

/**
 * Handle sync_repositories tool call
 */
export async function handleSyncRepositories(
  args: SyncRepositoriesArgs,
  manager: KnowledgeBaseManager
) {
  try {
    const gitOps = new GitOperations();
    const output: string[] = [];

    output.push('# Repository Sync Report');
    output.push('');
    output.push(`**Mode:** ${args.checkOnly ? 'Check Only' : 'Check & Pull'}`);
    output.push('');
    output.push('---');
    output.push('');

    const kbPath = config.knowledgeBase.path;
    const mcpPath = process.cwd();

    let kbHasUpdates = false;
    let mcpHasUpdates = false;
    let totalChanges = 0;

    // Check knowledge base
    output.push('## 1️⃣ MD-Knowledge-Base (Knowledge Base Content)');
    output.push('');

    try {
      const isKbRepo = await gitOps.isGitRepo(kbPath);

      if (!isKbRepo) {
        output.push('❌ Not a Git repository');
      } else {
        const kbStatus = await gitOps.getStatus(kbPath);

        output.push(`- Branch: ${kbStatus.branch}`);
        output.push(`- Status: ${kbStatus.clean ? '✓ Clean' : '⚠ Uncommitted changes'}`);

        if (kbStatus.commitsBehind > 0) {
          kbHasUpdates = true;
          output.push(
            `- **Updates available:** 🔄 ${kbStatus.commitsBehind} commit${
              kbStatus.commitsBehind > 1 ? 's' : ''
            }`
          );
        } else {
          output.push('- Updates: ✓ Up to date');
        }

        output.push('');

        // Pull if not check-only and has updates
        if (!args.checkOnly && kbHasUpdates && kbStatus.clean) {
          output.push('### Pulling Updates...');
          output.push('');

          const pullResult = await gitOps.pull(kbPath, 'ff-only');

          if (pullResult.success && pullResult.commitsPulled > 0) {
            output.push(`✓ Pulled ${pullResult.commitsPulled} commit${pullResult.commitsPulled > 1 ? 's' : ''}`);
            output.push(`✓ ${pullResult.filesChanged.length} file${pullResult.filesChanged.length > 1 ? 's' : ''} changed`);
            output.push('');

            totalChanges += pullResult.filesChanged.length;

            // Show changes summary
            const added = pullResult.filesChanged.filter(f => f.type === 'added').length;
            const modified = pullResult.filesChanged.filter(f => f.type === 'modified').length;
            const deleted = pullResult.filesChanged.filter(f => f.type === 'deleted').length;

            if (added > 0) output.push(`  - ✨ ${added} added`);
            if (modified > 0) output.push(`  - 📝 ${modified} modified`);
            if (deleted > 0) output.push(`  - ❌ ${deleted} deleted`);
            output.push('');

            // Auto-refresh knowledge base
            output.push('### Refreshing Knowledge Base...');
            output.push('');

            const filesBefore = (await manager.getAllFiles()).length;
            await manager.refresh();
            const filesAfter = (await manager.getAllFiles()).length;

            output.push('✓ Knowledge map refreshed');
            output.push(`  - Was: ${filesBefore} files`);
            output.push(`  - Now: ${filesAfter} files`);
            output.push(`  - Change: ${filesAfter >= filesBefore ? '+' : ''}${filesAfter - filesBefore}`);
            output.push('');
          } else if (!pullResult.success) {
            output.push(`❌ Pull failed: ${pullResult.message}`);
            output.push('');
          }
        } else if (!args.checkOnly && kbHasUpdates && !kbStatus.clean) {
          output.push('⚠ **Cannot pull:** Uncommitted changes present');
          output.push('');
        }
      }
    } catch (error) {
      output.push(`❌ Error: ${error instanceof Error ? error.message : 'Unknown'}`);
      output.push('');
    }

    output.push('---');
    output.push('');

    // Check MCP server
    output.push('## 2️⃣ medical-knowledge-mcp (MCP Server Code)');
    output.push('');

    try {
      const isMcpRepo = await gitOps.isGitRepo(mcpPath);

      if (!isMcpRepo) {
        output.push('❌ Not a Git repository');
      } else {
        const mcpStatus = await gitOps.getStatus(mcpPath);

        output.push(`- Branch: ${mcpStatus.branch}`);
        output.push(`- Status: ${mcpStatus.clean ? '✓ Clean' : '⚠ Uncommitted changes'}`);

        if (mcpStatus.commitsBehind > 0) {
          mcpHasUpdates = true;
          output.push(
            `- **Updates available:** 🔄 ${mcpStatus.commitsBehind} commit${
              mcpStatus.commitsBehind > 1 ? 's' : ''
            }`
          );
        } else {
          output.push('- Updates: ✓ Up to date');
        }

        output.push('');

        // Pull if not check-only
        if (!args.checkOnly && mcpHasUpdates && mcpStatus.clean) {
          output.push('### Pulling Updates...');
          output.push('');

          const pullResult = await gitOps.pull(mcpPath, 'ff-only');

          if (pullResult.success && pullResult.commitsPulled > 0) {
            output.push(`✓ Pulled ${pullResult.commitsPulled} commit${pullResult.commitsPulled > 1 ? 's' : ''}`);
            output.push(`✓ ${pullResult.filesChanged.length} file${pullResult.filesChanged.length > 1 ? 's' : ''} changed`);
            output.push('');

            // Check if rebuild needed
            const srcChanged = pullResult.filesChanged.some(f => f.path.startsWith('src/'));
            const packageChanged = pullResult.filesChanged.some(f => f.path === 'package.json');

            if (srcChanged || packageChanged) {
              output.push('⚠ **Action required:** Server rebuild needed');
              output.push('');
              output.push('```bash');
              if (packageChanged) output.push('npm install');
              output.push('npm run build');
              output.push('```');
              output.push('');
              output.push('Then restart Claude Desktop to apply changes.');
              output.push('');
            }
          } else if (!pullResult.success) {
            output.push(`❌ Pull failed: ${pullResult.message}`);
            output.push('');
          }
        } else if (!args.checkOnly && mcpHasUpdates && !mcpStatus.clean) {
          output.push('⚠ **Cannot pull:** Uncommitted changes present');
          output.push('');
        }
      }
    } catch (error) {
      output.push(`❌ Error: ${error instanceof Error ? error.message : 'Unknown'}`);
      output.push('');
    }

    // Final summary
    output.push('---');
    output.push('');
    output.push('## 📊 Summary');
    output.push('');

    if (args.checkOnly) {
      output.push('**Check-only mode** - No changes were made');
      output.push('');
      if (kbHasUpdates || mcpHasUpdates) {
        output.push('**Updates available:**');
        if (kbHasUpdates) output.push('- ✅ Knowledge Base: Updates available');
        if (mcpHasUpdates) output.push('- ✅ MCP Server: Updates available');
        output.push('');
        output.push('Run without `checkOnly: true` to pull updates.');
      } else {
        output.push('✅ **All repositories up to date!**');
      }
    } else {
      if (!kbHasUpdates && !mcpHasUpdates) {
        output.push('✅ **All repositories already up to date!**');
      } else {
        output.push('**Sync Results:**');
        output.push(`- Knowledge Base: ${kbHasUpdates ? '✓ Updated' : '✓ No changes'}`);
        output.push(`- MCP Server: ${mcpHasUpdates ? '✓ Updated' : '✓ No changes'}`);

        if (totalChanges > 0) {
          output.push(`- Total files changed: ${totalChanges}`);
        }
      }
    }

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
          text: `Error syncing repositories: ${
            error instanceof Error ? error.message : 'Unknown error'
          }`
        }
      ],
      isError: true
    };
  }
}
