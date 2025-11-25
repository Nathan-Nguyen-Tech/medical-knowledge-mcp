import chokidar, { FSWatcher } from 'chokidar';
import path from 'path';
import { config } from '../config.js';
import { KnowledgeBaseManager } from './knowledge-manager.js';
import { debounce } from '../utils/debounce.js';

/**
 * Watches knowledge base folders for file changes
 * and triggers automatic refresh
 */
export class FileWatcherService {
  private watcher: FSWatcher | null = null;
  private knowledgeManager: KnowledgeBaseManager;
  private onChangeCallback?: () => void;

  constructor(knowledgeManager: KnowledgeBaseManager) {
    this.knowledgeManager = knowledgeManager;
  }

  /**
   * Start watching the knowledge base folders
   */
  start(onChange?: () => void): void {
    if (this.watcher) {
      console.error('[FileWatcher] Already running');
      return;
    }

    if (onChange) {
      this.onChangeCallback = onChange;
    }

    // Get full paths to watch
    const watchPaths = config.knowledgeBase.folders.map(folder =>
      path.join(config.knowledgeBase.path, folder)
    );

    console.error(`[FileWatcher] Starting to watch ${watchPaths.length} folders`);

    // Create watcher
    this.watcher = chokidar.watch(watchPaths, {
      ignored: config.knowledgeBase.watchIgnore,
      persistent: true,
      ignoreInitial: true, // Don't trigger on initial scan
      awaitWriteFinish: {
        stabilityThreshold: 500, // Wait for file to stabilize
        pollInterval: 100
      },
      depth: 10 // Watch up to 10 levels deep
    });

    // Create debounced refresh handler
    const debouncedRefresh = debounce(
      () => this.handleFileChange(),
      config.knowledgeBase.watchDebounce
    );

    // Listen to file system events
    this.watcher
      .on('add', (filePath) => {
        if (filePath.endsWith('.md')) {
          console.error(`[FileWatcher] File added: ${path.basename(filePath)}`);
          debouncedRefresh();
        }
      })
      .on('change', (filePath) => {
        if (filePath.endsWith('.md')) {
          console.error(`[FileWatcher] File changed: ${path.basename(filePath)}`);
          debouncedRefresh();
        }
      })
      .on('unlink', (filePath) => {
        if (filePath.endsWith('.md')) {
          console.error(`[FileWatcher] File deleted: ${path.basename(filePath)}`);
          debouncedRefresh();
        }
      })
      .on('error', (error) => {
        console.error('[FileWatcher] Error:', error);
      })
      .on('ready', () => {
        console.error('[FileWatcher] Initial scan complete, now watching for changes');
      });
  }

  /**
   * Handle file change event
   */
  private async handleFileChange(): Promise<void> {
    try {
      console.error('[FileWatcher] Refreshing knowledge base...');
      const startTime = Date.now();

      await this.knowledgeManager.refresh();

      const duration = Date.now() - startTime;
      console.error(`[FileWatcher] Refresh complete in ${duration}ms`);

      // Notify callback if provided
      if (this.onChangeCallback) {
        this.onChangeCallback();
      }
    } catch (error) {
      console.error('[FileWatcher] Refresh failed:', error);
    }
  }

  /**
   * Stop watching
   */
  async stop(): Promise<void> {
    if (this.watcher) {
      console.error('[FileWatcher] Stopping...');
      await this.watcher.close();
      this.watcher = null;
      console.error('[FileWatcher] Stopped');
    }
  }

  /**
   * Check if watcher is running
   */
  isRunning(): boolean {
    return this.watcher !== null;
  }
}
