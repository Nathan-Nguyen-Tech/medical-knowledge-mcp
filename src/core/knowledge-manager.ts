import fs from 'fs/promises';
import { config } from '../config.js';
import {
  FileMetadata,
  scanKnowledgeBase
} from '../utils/file-scanner.js';
import {
  KnowledgeMap,
  generateKnowledgeMap,
  knowledgeMapToMarkdown,
  generateMapSummary
} from '../utils/markdown-parser.js';
import { getFileByPath } from '../utils/search-engine.js';

/**
 * Manages the knowledge base scanning, caching, and access
 */
export class KnowledgeBaseManager {
  private knowledgeMap: KnowledgeMap | null = null;
  private files: FileMetadata[] = [];
  private isScanning: boolean = false;
  private lastScanTime: Date | null = null;

  /**
   * Initialize the knowledge base manager
   */
  async initialize(): Promise<void> {
    console.error('[KnowledgeManager] Initializing...');
    await this.scan();
    console.error('[KnowledgeManager] Ready');
  }

  /**
   * Scan the knowledge base folders
   */
  private async scan(): Promise<void> {
    if (this.isScanning) {
      console.error('[KnowledgeManager] Scan already in progress, skipping');
      return;
    }

    this.isScanning = true;

    try {
      console.error('[KnowledgeManager] Scanning knowledge base...');
      const startTime = Date.now();

      // Scan all configured folders
      this.files = await scanKnowledgeBase(
        config.knowledgeBase.path,
        config.knowledgeBase.folders,
        config.knowledgeBase.summaryMaxWords
      );

      // Generate knowledge map
      this.knowledgeMap = generateKnowledgeMap(this.files);
      this.lastScanTime = new Date();

      const duration = Date.now() - startTime;
      const summary = generateMapSummary(this.knowledgeMap);

      console.error(`[KnowledgeManager] Scan complete in ${duration}ms: ${summary}`);
    } catch (error) {
      console.error('[KnowledgeManager] Scan failed:', error);
      throw error;
    } finally {
      this.isScanning = false;
    }
  }

  /**
   * Refresh the knowledge base (re-scan)
   */
  async refresh(): Promise<KnowledgeMap> {
    console.error('[KnowledgeManager] Refreshing knowledge base...');
    await this.scan();

    if (!this.knowledgeMap) {
      throw new Error('Knowledge map not available after refresh');
    }

    return this.knowledgeMap;
  }

  /**
   * Get the current knowledge map
   */
  async getKnowledgeMap(): Promise<KnowledgeMap> {
    if (!this.knowledgeMap) {
      await this.scan();
    }

    if (!this.knowledgeMap) {
      throw new Error('Knowledge map not available');
    }

    return this.knowledgeMap;
  }

  /**
   * Get knowledge map as markdown text
   */
  async getMarkdownIndex(): Promise<string> {
    const map = await this.getKnowledgeMap();
    return knowledgeMapToMarkdown(map);
  }

  /**
   * Get all files
   */
  async getAllFiles(): Promise<FileMetadata[]> {
    if (this.files.length === 0) {
      await this.scan();
    }
    return this.files;
  }

  /**
   * Get file content by relative path
   */
  async getFileContent(relativePath: string): Promise<string> {
    const file = getFileByPath(this.files, relativePath);

    if (!file) {
      throw new Error(`File not found: ${relativePath}`);
    }

    try {
      return await fs.readFile(file.path, 'utf-8');
    } catch (error) {
      throw new Error(`Failed to read file ${relativePath}: ${error}`);
    }
  }

  /**
   * Get files filtered by folder
   */
  async getFilesByFolder(folderName: string): Promise<FileMetadata[]> {
    const allFiles = await this.getAllFiles();
    return allFiles.filter(f => f.folder === folderName);
  }

  /**
   * Get last scan time
   */
  getLastScanTime(): Date | null {
    return this.lastScanTime;
  }

  /**
   * Check if currently scanning
   */
  isCurrentlyScanning(): boolean {
    return this.isScanning;
  }
}
