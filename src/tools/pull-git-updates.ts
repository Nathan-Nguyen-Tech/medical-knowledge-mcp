import { z } from 'zod';
import { config } from '../config.js';
import { GitOperations } from '../utils/git-operations.js';
import { KnowledgeBaseManager } from '../core/knowledge-manager.js';

/**
 * Schema for pull_git_updates tool
 */
export const pullGitUpdatesSchema = z.object({
  repo: z
    .enum(['knowledge-base', 'mcp-server', 'both'])
    .optional()
    .default('both')
    .describe('Which repository to pull (default: both)'),
  autoRefresh: z
    .boolean()
    .optional()
    .default(true)
    .describe('Auto-refresh knowledge base after pulling knowledge-base repo (default: true)')
});

export type PullGitUpdatesArgs = z.infer<typeof pullGitUpdatesSchema>;

/**
 * Handle pull_git_updates tool call
 */
export async function handlePullGitUpdates(
  args: PullGitUpdatesArgs,
  manager: KnowledgeBaseManager
) {
  try {
    const gitOps = new GitOperations();
    const output: string[] = [];

    output.push('# Git Pull Report');
    output.push('');

    let totalFileChanges = 0;
    let totalCommitsPulled = 0;
    let needsServerRestart = false;

    // Pull knowledge base repo
    if (args.repo === 'knowledge-base' || args.repo === 'both') {
      output.push('## MD-Knowledge-Base (Knowledge Base Content)');
      output.push('');

      const kbPath = config.knowledgeBase.path;

      try {
        const isRepo = await gitOps.isGitRepo(kbPath);

        if (!isRepo) {
          output.push('❌ **Not a Git repository** - Cannot pull');
          output.push('');
        } else {
          // Get status first
          const statusBefore = await gitOps.getStatus(kbPath);

          // Pre-checks
          output.push('### Pre-Pull Checks');
          output.push('');

          if (statusBefore.hasUncommittedChanges) {
            output.push('❌ **Cannot pull:** Working directory has uncommitted changes');
            output.push('');
            output.push('**Please commit or stash your changes first:**');
            output.push('```bash');
            output.push(`cd "${kbPath}"`);
            output.push('git status');
            output.push('# Then either:');
            output.push('# git add . && git commit -m "Your message"');
            output.push('# OR');
            output.push('# git stash');
            output.push('```');
            output.push('');
          } else if (statusBefore.commitsBehind === 0) {
            output.push('✓ **Already up to date** - No updates available');
            output.push('');
          } else {
            output.push(`✓ Working directory clean`);
            output.push(`✓ Current branch: ${statusBefore.branch}`);
            output.push(
              `✓ ${statusBefore.commitsBehind} commit${
                statusBefore.commitsBehind > 1 ? 's' : ''
              } to pull`
            );
            output.push('');

            // Perform pull
            output.push('### Pulling Updates...');
            output.push('');

            const pullResult = await gitOps.pull(kbPath, 'ff-only');

            if (pullResult.success) {
              output.push(`✓ **Pull successful** (${pullResult.fastForward ? 'fast-forward' : 'merge'})`);
              output.push('');

              if (pullResult.commitsPulled > 0) {
                totalCommitsPulled += pullResult.commitsPulled;

                output.push('### Changes:');
                output.push(`- Commits pulled: ${pullResult.commitsPulled}`);
                output.push(`- Files changed: ${pullResult.filesChanged.length}`);
                output.push('');

                if (pullResult.filesChanged.length > 0) {
                  totalFileChanges += pullResult.filesChanged.length;

                  output.push('**Modified files:**');
                  const grouped = {
                    added: pullResult.filesChanged.filter(f => f.type === 'added'),
                    modified: pullResult.filesChanged.filter(f => f.type === 'modified'),
                    deleted: pullResult.filesChanged.filter(f => f.type === 'deleted')
                  };

                  if (grouped.added.length > 0) {
                    output.push(`- **Added (${grouped.added.length}):**`);
                    grouped.added.slice(0, 10).forEach(f => {
                      output.push(`  - ✨ ${f.path}`);
                    });
                    if (grouped.added.length > 10) {
                      output.push(`  - ... and ${grouped.added.length - 10} more`);
                    }
                  }

                  if (grouped.modified.length > 0) {
                    output.push(`- **Modified (${grouped.modified.length}):**`);
                    grouped.modified.slice(0, 10).forEach(f => {
                      output.push(`  - 📝 ${f.path}`);
                    });
                    if (grouped.modified.length > 10) {
                      output.push(`  - ... and ${grouped.modified.length - 10} more`);
                    }
                  }

                  if (grouped.deleted.length > 0) {
                    output.push(`- **Deleted (${grouped.deleted.length}):**`);
                    grouped.deleted.slice(0, 10).forEach(f => {
                      output.push(`  - ❌ ${f.path}`);
                    });
                    if (grouped.deleted.length > 10) {
                      output.push(`  - ... and ${grouped.deleted.length - 10} more`);
                    }
                  }

                  output.push('');

                  // Auto-refresh knowledge base
                  if (args.autoRefresh) {
                    output.push('### Refreshing Knowledge Base...');
                    output.push('');

                    const filesBefore = (await manager.getAllFiles()).length;
                    await manager.refresh();
                    const filesAfter = (await manager.getAllFiles()).length;

                    output.push('✓ **Knowledge base refreshed**');
                    output.push(`- Files before: ${filesBefore}`);
                    output.push(`- Files after: ${filesAfter}`);
                    output.push(`- Change: ${filesAfter >= filesBefore ? '+' : ''}${filesAfter - filesBefore}`);
                    output.push('');
                  }
                }
              }
            } else {
              output.push(`❌ **Pull failed:** ${pullResult.message}`);
              output.push('');
            }
          }
        }
      } catch (error) {
        output.push(`❌ **Error:** ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      output.push('');
      output.push('---');
      output.push('');
    }

    // Pull MCP server repo
    if (args.repo === 'mcp-server' || args.repo === 'both') {
      output.push('## medical-knowledge-mcp (MCP Server Code)');
      output.push('');

      const mcpPath = process.cwd();

      try {
        const isRepo = await gitOps.isGitRepo(mcpPath);

        if (!isRepo) {
          output.push('❌ **Not a Git repository** - Cannot pull');
          output.push('');
        } else {
          const statusBefore = await gitOps.getStatus(mcpPath);

          if (statusBefore.hasUncommittedChanges) {
            output.push('❌ **Cannot pull:** Working directory has uncommitted changes');
            output.push('');
          } else if (statusBefore.commitsBehind === 0) {
            output.push('✓ **Already up to date** - No updates available');
            output.push('');
          } else {
            output.push(`✓ ${statusBefore.commitsBehind} commit${statusBefore.commitsBehind > 1 ? 's' : ''} to pull`);
            output.push('');

            const pullResult = await gitOps.pull(mcpPath, 'ff-only');

            if (pullResult.success) {
              output.push('✓ **Pull successful**');
              output.push('');

              if (pullResult.commitsPulled > 0) {
                totalCommitsPulled += pullResult.commitsPulled;
                output.push(`- Commits pulled: ${pullResult.commitsPulled}`);
                output.push(`- Files changed: ${pullResult.filesChanged.length}`);
                output.push('');

                // Check if needs rebuild
                const needsRebuild = pullResult.filesChanged.some(
                  f => f.path.startsWith('src/') || f.path === 'package.json'
                );

                if (needsRebuild) {
                  needsServerRestart = true;
                  output.push('⚠ **Server rebuild required**');
                  output.push('');
                  output.push('**To apply updates:**');
                  output.push('```bash');
                  output.push(`cd "${mcpPath}"`);
                  output.push('npm run build');
                  output.push('# Then restart Claude Desktop');
                  output.push('```');
                  output.push('');
                }
              }
            } else {
              output.push(`❌ **Pull failed:** ${pullResult.message}`);
              output.push('');
            }
          }
        }
      } catch (error) {
        output.push(`❌ **Error:** ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      output.push('');
    }

    // Summary
    output.push('---');
    output.push('');
    output.push('## Summary');
    output.push('');
    output.push(`- **Total commits pulled:** ${totalCommitsPulled}`);
    output.push(`- **Total files changed:** ${totalFileChanges}`);
    output.push(`- **Server restart needed:** ${needsServerRestart ? '⚠ Yes' : '✓ No'}`);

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
          text: `Error pulling updates: ${error instanceof Error ? error.message : 'Unknown error'}`
        }
      ],
      isError: true
    };
  }
}
