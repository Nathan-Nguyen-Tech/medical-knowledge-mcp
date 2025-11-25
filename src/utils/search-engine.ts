import { FileMetadata } from './file-scanner.js';
import fs from 'fs/promises';

/**
 * Search result with context
 */
export interface SearchResult {
  file: FileMetadata;
  matches: SearchMatch[];
  relevanceScore: number;
}

/**
 * Individual search match within a file
 */
export interface SearchMatch {
  line: number;
  content: string;
  context: string; // Surrounding lines
}

/**
 * Search files by query string
 */
export async function searchFiles(
  files: FileMetadata[],
  query: string,
  maxResults: number = 10
): Promise<SearchResult[]> {
  const results: SearchResult[] = [];
  const queryLower = query.toLowerCase();
  const queryWords = queryLower.split(/\s+/).filter(w => w.length > 2);

  for (const file of files) {
    try {
      const content = await fs.readFile(file.path, 'utf-8');
      const lines = content.split('\n');
      const matches: SearchMatch[] = [];

      // Search for matches line by line
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const lineLower = line.toLowerCase();

        if (lineLower.includes(queryLower)) {
          // Extract context (3 lines before and after)
          const contextStart = Math.max(0, i - 3);
          const contextEnd = Math.min(lines.length, i + 4);
          const contextLines = lines.slice(contextStart, contextEnd);

          matches.push({
            line: i + 1,
            content: line.trim(),
            context: contextLines.join('\n')
          });
        }
      }

      if (matches.length > 0) {
        // Calculate relevance score
        let score = matches.length;

        // Bonus for title match
        if (file.title.toLowerCase().includes(queryLower)) {
          score += 10;
        }

        // Bonus for multiple query words found
        const fileContentLower = content.toLowerCase();
        for (const word of queryWords) {
          if (fileContentLower.includes(word)) {
            score += 2;
          }
        }

        results.push({
          file,
          matches: matches.slice(0, 5), // Top 5 matches per file
          relevanceScore: score
        });
      }
    } catch (error) {
      console.error(`Error searching file ${file.path}:`, error);
    }
  }

  // Sort by relevance and return top results
  return results
    .sort((a, b) => b.relevanceScore - a.relevanceScore)
    .slice(0, maxResults);
}

/**
 * Find files by name pattern
 */
export function findFilesByName(
  files: FileMetadata[],
  pattern: string
): FileMetadata[] {
  const patternLower = pattern.toLowerCase();

  return files.filter(file =>
    file.fileName.toLowerCase().includes(patternLower) ||
    file.title.toLowerCase().includes(patternLower)
  );
}

/**
 * Get file by exact relative path
 */
export function getFileByPath(
  files: FileMetadata[],
  relativePath: string
): FileMetadata | undefined {
  return files.find(f => f.relativePath === relativePath);
}

/**
 * Format search results as markdown
 */
export function formatSearchResults(results: SearchResult[]): string {
  if (results.length === 0) {
    return 'No results found.';
  }

  const lines: string[] = [];
  lines.push(`# Search Results (${results.length} files)`);
  lines.push('');

  for (const result of results) {
    lines.push(`## ${result.file.title}`);
    lines.push(`**File:** \`${result.file.relativePath}\``);
    lines.push(`**Relevance Score:** ${result.relevanceScore}`);
    lines.push('');

    lines.push('### Matches:');
    for (const match of result.matches) {
      lines.push(`**Line ${match.line}:**`);
      lines.push('```');
      lines.push(match.context);
      lines.push('```');
      lines.push('');
    }

    lines.push('---');
    lines.push('');
  }

  return lines.join('\n');
}
