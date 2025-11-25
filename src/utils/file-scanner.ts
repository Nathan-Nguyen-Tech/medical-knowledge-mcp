import fs from 'fs/promises';
import path from 'path';

/**
 * Metadata for a markdown file
 */
export interface FileMetadata {
  path: string;
  relativePath: string;
  folder: string;
  fileName: string;
  title: string;
  summary: string;
  topics: string[];
  size: number;
  lastModified: Date;
}

/**
 * Recursively find all markdown files in a directory
 */
export async function findMarkdownFiles(dir: string): Promise<string[]> {
  const files: string[] = [];

  try {
    const entries = await fs.readdir(dir, { withFileTypes: true });

    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        // Recursively search subdirectories
        const subFiles = await findMarkdownFiles(fullPath);
        files.push(...subFiles);
      } else if (entry.name.endsWith('.md')) {
        files.push(fullPath);
      }
    }
  } catch (error) {
    console.error(`Error scanning directory ${dir}:`, error);
  }

  return files;
}

/**
 * Extract metadata from a markdown file
 */
export async function extractFileMetadata(
  filePath: string,
  basePath: string,
  maxSummaryWords: number = 200
): Promise<FileMetadata> {
  const content = await fs.readFile(filePath, 'utf-8');
  const stats = await fs.stat(filePath);

  // Get relative path from base
  const relativePath = path.relative(basePath, filePath).replace(/\\/g, '/');

  // Get folder name (first part of relative path)
  const parts = relativePath.split('/');
  const folder = parts.length > 1 ? parts[0] : '';

  // Extract title from filename or first heading
  const fileName = path.basename(filePath);
  let title = fileName.replace(/\.md$/, '');

  const firstHeadingMatch = content.match(/^#\s+(.+)$/m);
  if (firstHeadingMatch) {
    title = firstHeadingMatch[1].trim();
  }

  // Extract summary (first N words, excluding headings and special chars)
  const cleanContent = content
    .replace(/^#{1,6}\s+.+$/gm, '') // Remove headings
    .replace(/```[\s\S]*?```/g, '') // Remove code blocks
    .replace(/\[([^\]]+)\]\([^\)]+\)/g, '$1') // Remove links, keep text
    .replace(/[*_~`]/g, '') // Remove markdown formatting
    .trim();

  const words = cleanContent.split(/\s+/).filter(w => w.length > 0);
  const summaryWords = words.slice(0, maxSummaryWords);
  const summary = summaryWords.join(' ') + (words.length > maxSummaryWords ? '...' : '');

  // Extract topics from headings
  const headings = content.match(/^#{1,6}\s+(.+)$/gm) || [];
  const topics = headings
    .map(h => h.replace(/^#{1,6}\s+/, '').trim())
    .slice(0, 10); // Top 10 topics

  return {
    path: filePath,
    relativePath,
    folder,
    fileName,
    title,
    summary,
    topics,
    size: stats.size,
    lastModified: stats.mtime
  };
}

/**
 * Scan all folders and extract metadata for all markdown files
 */
export async function scanKnowledgeBase(
  basePath: string,
  folders: string[],
  maxSummaryWords: number = 200
): Promise<FileMetadata[]> {
  const allFiles: FileMetadata[] = [];

  for (const folder of folders) {
    const folderPath = path.join(basePath, folder);

    try {
      // Check if folder exists
      await fs.access(folderPath);

      // Find all markdown files
      const mdFiles = await findMarkdownFiles(folderPath);

      // Extract metadata for each file
      for (const filePath of mdFiles) {
        const metadata = await extractFileMetadata(filePath, basePath, maxSummaryWords);
        allFiles.push(metadata);
      }

      console.error(`Scanned ${folder}: ${mdFiles.length} files`);
    } catch (error) {
      console.error(`Error scanning folder ${folder}:`, error);
    }
  }

  return allFiles;
}
