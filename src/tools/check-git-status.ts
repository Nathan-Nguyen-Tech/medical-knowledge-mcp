import { z } from 'zod';
import path from 'path';
import { config } from '../config.js';
import { GitOperations } from '../utils/git-operations.js';

/**
 * Schema for check_git_status tool
 */
export const checkGitStatusSchema = z.object({
  repo: z
    .enum(['knowledge-base', 'mcp-server', 'both'])
    .optional()
    .default('both')
    .describe('Which repository to check (default: both)')
});

export type CheckGitStatusArgs = z.infer<typeof checkGitStatusSchema>;

/**
 * Handle check_git_status tool call
 */
export async function handleCheckGitStatus(args: CheckGitStatusArgs) {
  try {
    const gitOps = new GitOperations();
    const output: string[] = [];

    output.push('# Git Status Report');
    output.push('');

    // Check knowledge base repo
    if (args.repo === 'knowledge-base' || args.repo === 'both') {
      output.push('## MD-Knowledge-Base (Knowledge Base Content)');
      output.push('');

      const kbPath = config.knowledgeBase.path;

      try {
        const isRepo = await gitOps.isGitRepo(kbPath);

        if (!isRepo) {
          output.push('❌ **Not a Git repository**');
          output.push('');
        } else {
          const status = await gitOps.getStatus(kbPath);

          output.push(`- **Branch:** ${status.branch}`);
          output.push(
            `- **Status:** ${status.clean ? '✓ Clean' : '⚠ Has uncommitted changes'}`
          );
          output.push(`- **Remote:** ${status.remote}`);
          if (status.remoteUrl) {
            output.push(`- **Remote URL:** ${status.remoteUrl}`);
          }

          // Behind/ahead info
          if (status.commitsBehind > 0) {
            output.push(
              `- **Behind remote:** ⚠ ${status.commitsBehind} commit${
                status.commitsBehind > 1 ? 's' : ''
              } (updates available!)`
            );
          } else {
            output.push('- **Behind remote:** ✓ Up to date');
          }

          if (status.commitsAhead > 0) {
            output.push(
              `- **Ahead of remote:** ${status.commitsAhead} commit${
                status.commitsAhead > 1 ? 's' : ''
              } (not pushed)`
            );
          }

          // Last commit
          output.push('- **Last commit:**');
          output.push(`  - Hash: \`${status.lastCommit.hash}\``);
          output.push(`  - Message: "${status.lastCommit.message}"`);
          output.push(`  - Author: ${status.lastCommit.author}`);
          output.push(`  - Time: ${status.lastCommit.relativeTime}`);
        }
      } catch (error) {
        output.push(`❌ **Error:** ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      output.push('');
      output.push('---');
      output.push('');
    }

    // Check MCP server repo
    if (args.repo === 'mcp-server' || args.repo === 'both') {
      output.push('## medical-knowledge-mcp (MCP Server Code)');
      output.push('');

      const mcpPath = process.cwd();

      try {
        const isRepo = await gitOps.isGitRepo(mcpPath);

        if (!isRepo) {
          output.push('❌ **Not a Git repository**');
          output.push('');
        } else {
          const status = await gitOps.getStatus(mcpPath);

          output.push(`- **Branch:** ${status.branch}`);
          output.push(
            `- **Status:** ${status.clean ? '✓ Clean' : '⚠ Has uncommitted changes'}`
          );
          output.push(`- **Remote:** ${status.remote}`);
          if (status.remoteUrl) {
            output.push(`- **Remote URL:** ${status.remoteUrl}`);
          }

          // Behind/ahead info
          if (status.commitsBehind > 0) {
            output.push(
              `- **Behind remote:** ⚠ ${status.commitsBehind} commit${
                status.commitsBehind > 1 ? 's' : ''
              } (updates available!)`
            );
          } else {
            output.push('- **Behind remote:** ✓ Up to date');
          }

          if (status.commitsAhead > 0) {
            output.push(
              `- **Ahead of remote:** ${status.commitsAhead} commit${
                status.commitsAhead > 1 ? 's' : ''
              } (not pushed)`
            );
          }

          // Last commit
          output.push('- **Last commit:**');
          output.push(`  - Hash: \`${status.lastCommit.hash}\``);
          output.push(`  - Message: "${status.lastCommit.message}"`);
          output.push(`  - Author: ${status.lastCommit.author}`);
          output.push(`  - Time: ${status.lastCommit.relativeTime}`);
        }
      } catch (error) {
        output.push(`❌ **Error:** ${error instanceof Error ? error.message : 'Unknown error'}`);
      }

      output.push('');
    }

    // Summary
    output.push('---');
    output.push('');
    output.push('## Quick Actions');
    output.push('');
    output.push('- To pull updates: Use `pull_git_updates` tool');
    output.push('- To sync all repos: Use `sync_repositories` tool');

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
          text: `Error checking Git status: ${
            error instanceof Error ? error.message : 'Unknown error'
          }`
        }
      ],
      isError: true
    };
  }
}
