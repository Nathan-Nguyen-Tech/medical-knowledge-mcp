import { FileMetadata } from './file-scanner.js';

/**
 * Knowledge map structure organized by folders
 */
export interface KnowledgeMap {
  generatedAt: Date;
  totalFiles: number;
  folders: {
    [folderName: string]: {
      fileCount: number;
      files: FileMetadata[];
    };
  };
}

/**
 * Generate knowledge map from file metadata
 */
export function generateKnowledgeMap(files: FileMetadata[]): KnowledgeMap {
  const folders: KnowledgeMap['folders'] = {};

  for (const file of files) {
    if (!folders[file.folder]) {
      folders[file.folder] = {
        fileCount: 0,
        files: []
      };
    }

    folders[file.folder].files.push(file);
    folders[file.folder].fileCount++;
  }

  return {
    generatedAt: new Date(),
    totalFiles: files.length,
    folders
  };
}

/**
 * Convert knowledge map to markdown format for Claude
 */
export function knowledgeMapToMarkdown(map: KnowledgeMap): string {
  const lines: string[] = [];

  lines.push('# Medical Knowledge Base - Complete Index');
  lines.push('');
  lines.push(`*Last updated: ${map.generatedAt.toISOString()}*`);
  lines.push(`*Total files: ${map.totalFiles}*`);
  lines.push('');
  lines.push('---');
  lines.push('');

  // Sort folders alphabetically
  const folderNames = Object.keys(map.folders).sort();

  for (const folderName of folderNames) {
    const folderData = map.folders[folderName];

    lines.push(`## ${folderName} (${folderData.fileCount} files)`);
    lines.push('');

    // Group files by their subdirectory
    const filesBySubdir: { [subdir: string]: FileMetadata[] } = {};

    for (const file of folderData.files) {
      const parts = file.relativePath.split('/');
      const subdir = parts.length > 2 ? parts[1] : '_root';

      if (!filesBySubdir[subdir]) {
        filesBySubdir[subdir] = [];
      }
      filesBySubdir[subdir].push(file);
    }

    // Sort subdirectories
    const subdirs = Object.keys(filesBySubdir).sort();

    for (const subdir of subdirs) {
      if (subdir !== '_root') {
        lines.push(`### ${subdir}`);
        lines.push('');
      }

      const files = filesBySubdir[subdir].sort((a, b) =>
        a.fileName.localeCompare(b.fileName)
      );

      for (const file of files) {
        lines.push(`#### ${file.fileName}`);
        lines.push(`**Title:** ${file.title}`);
        lines.push('');
        lines.push(file.summary);
        lines.push('');

        if (file.topics.length > 0) {
          lines.push(`**Topics:** ${file.topics.slice(0, 5).join(', ')}`);
          lines.push('');
        }

        lines.push(`**Path:** \`${file.relativePath}\``);
        lines.push('');
        lines.push('---');
        lines.push('');
      }
    }
  }

  return lines.join('\n');
}

/**
 * Generate a concise summary for logging
 */
export function generateMapSummary(map: KnowledgeMap): string {
  const folderSummaries = Object.entries(map.folders)
    .map(([name, data]) => `${name}: ${data.fileCount} files`)
    .join(', ');

  return `Total ${map.totalFiles} files (${folderSummaries})`;
}
