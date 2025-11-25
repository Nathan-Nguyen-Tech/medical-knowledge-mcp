import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';

const execAsync = promisify(exec);

/**
 * Git status information
 */
export interface GitStatus {
  isRepo: boolean;
  branch: string;
  clean: boolean;
  remote: string;
  remoteUrl: string;
  commitsBehind: number;
  commitsAhead: number;
  lastCommit: CommitInfo;
  hasUncommittedChanges: boolean;
}

/**
 * Commit information
 */
export interface CommitInfo {
  hash: string;
  message: string;
  author: string;
  date: string;
  relativeTime: string;
}

/**
 * File change information
 */
export interface FileChange {
  path: string;
  type: 'added' | 'modified' | 'deleted' | 'renamed';
  additions?: number;
  deletions?: number;
}

/**
 * Pull result
 */
export interface PullResult {
  success: boolean;
  message: string;
  filesChanged: FileChange[];
  commitsPulled: number;
  fastForward: boolean;
}

/**
 * Git operations utility class
 */
export class GitOperations {
  /**
   * Check if directory is a git repository
   */
  async isGitRepo(repoPath: string): Promise<boolean> {
    try {
      await execAsync('git rev-parse --git-dir', { cwd: repoPath });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Get current git status
   */
  async getStatus(repoPath: string): Promise<GitStatus> {
    const isRepo = await this.isGitRepo(repoPath);

    if (!isRepo) {
      throw new Error(`Not a git repository: ${repoPath}`);
    }

    // Get branch name
    const { stdout: branchOutput } = await execAsync('git branch --show-current', {
      cwd: repoPath
    });
    const branch = branchOutput.trim();

    // Check if working directory is clean
    const { stdout: statusOutput } = await execAsync('git status --porcelain', {
      cwd: repoPath
    });
    const clean = statusOutput.trim().length === 0;
    const hasUncommittedChanges = !clean;

    // Get remote info
    let remote = 'origin';
    let remoteUrl = '';
    try {
      const { stdout: remoteOutput } = await execAsync('git remote', { cwd: repoPath });
      const remotes = remoteOutput.trim().split('\n');
      if (remotes.length > 0) {
        remote = remotes[0];
      }

      const { stdout: urlOutput } = await execAsync(`git remote get-url ${remote}`, {
        cwd: repoPath
      });
      remoteUrl = urlOutput.trim();
    } catch {
      // No remote configured
    }

    // Fetch to get latest remote info (silently)
    try {
      await execAsync(`git fetch ${remote}`, { cwd: repoPath });
    } catch {
      // Ignore fetch errors
    }

    // Get commits behind/ahead
    let commitsBehind = 0;
    let commitsAhead = 0;
    try {
      const { stdout: behindOutput } = await execAsync(
        `git rev-list HEAD..${remote}/${branch} --count`,
        { cwd: repoPath }
      );
      commitsBehind = parseInt(behindOutput.trim(), 10) || 0;

      const { stdout: aheadOutput } = await execAsync(
        `git rev-list ${remote}/${branch}..HEAD --count`,
        { cwd: repoPath }
      );
      commitsAhead = parseInt(aheadOutput.trim(), 10) || 0;
    } catch {
      // Branch might not have upstream
    }

    // Get last commit info
    const lastCommit = await this.getLastCommit(repoPath);

    return {
      isRepo: true,
      branch,
      clean,
      remote,
      remoteUrl,
      commitsBehind,
      commitsAhead,
      lastCommit,
      hasUncommittedChanges
    };
  }

  /**
   * Get last commit information
   */
  async getLastCommit(repoPath: string): Promise<CommitInfo> {
    const { stdout } = await execAsync(
      'git log -1 --format="%H%n%s%n%an%n%ai%n%ar"',
      { cwd: repoPath }
    );

    const lines = stdout.trim().split('\n');

    return {
      hash: lines[0]?.substring(0, 7) || '',
      message: lines[1] || '',
      author: lines[2] || '',
      date: lines[3] || '',
      relativeTime: lines[4] || ''
    };
  }

  /**
   * Get list of changed files between commits
   */
  async getChangedFiles(
    repoPath: string,
    fromRef: string = 'HEAD',
    toRef?: string
  ): Promise<FileChange[]> {
    const ref = toRef ? `${fromRef}..${toRef}` : fromRef;

    const { stdout } = await execAsync(
      `git diff --name-status --no-renames ${ref}`,
      { cwd: repoPath }
    );

    const changes: FileChange[] = [];

    for (const line of stdout.trim().split('\n')) {
      if (!line) continue;

      const [status, ...pathParts] = line.split('\t');
      const filePath = pathParts.join('\t');

      let type: FileChange['type'] = 'modified';
      if (status === 'A') type = 'added';
      else if (status === 'D') type = 'deleted';
      else if (status === 'M') type = 'modified';
      else if (status.startsWith('R')) type = 'renamed';

      changes.push({ path: filePath, type });
    }

    return changes;
  }

  /**
   * Pull latest changes from remote
   */
  async pull(
    repoPath: string,
    strategy: 'ff-only' | 'merge' = 'ff-only'
  ): Promise<PullResult> {
    // Get status before pull
    const statusBefore = await this.getStatus(repoPath);

    if (statusBefore.hasUncommittedChanges) {
      return {
        success: false,
        message: 'Cannot pull: working directory has uncommitted changes',
        filesChanged: [],
        commitsPulled: 0,
        fastForward: false
      };
    }

    if (statusBefore.commitsBehind === 0) {
      return {
        success: true,
        message: 'Already up to date',
        filesChanged: [],
        commitsPulled: 0,
        fastForward: true
      };
    }

    // Get current HEAD for comparison
    const { stdout: headBefore } = await execAsync('git rev-parse HEAD', {
      cwd: repoPath
    });
    const commitBefore = headBefore.trim();

    // Pull with strategy
    const pullCmd =
      strategy === 'ff-only'
        ? `git pull --ff-only ${statusBefore.remote} ${statusBefore.branch}`
        : `git pull ${statusBefore.remote} ${statusBefore.branch}`;

    try {
      const { stdout: pullOutput } = await execAsync(pullCmd, { cwd: repoPath });

      // Get new HEAD
      const { stdout: headAfter } = await execAsync('git rev-parse HEAD', {
        cwd: repoPath
      });
      const commitAfter = headAfter.trim();

      // Get changed files
      const filesChanged =
        commitBefore !== commitAfter
          ? await this.getChangedFiles(repoPath, commitBefore, commitAfter)
          : [];

      // Count commits pulled
      const commitsPulled = statusBefore.commitsBehind;

      // Check if fast-forward
      const fastForward = pullOutput.includes('Fast-forward');

      return {
        success: true,
        message: pullOutput.trim(),
        filesChanged,
        commitsPulled,
        fastForward
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Pull failed',
        filesChanged: [],
        commitsPulled: 0,
        fastForward: false
      };
    }
  }

  /**
   * Fetch from remote
   */
  async fetch(repoPath: string): Promise<void> {
    const status = await this.getStatus(repoPath);
    await execAsync(`git fetch ${status.remote}`, { cwd: repoPath });
  }
}
