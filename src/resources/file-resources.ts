import { KnowledgeBaseManager } from '../core/knowledge-manager.js';
import {
  createKnowledgeMapResource,
  readKnowledgeMapResource,
  KNOWLEDGE_MAP_URI
} from './knowledge-map-resource.js';

/**
 * List all available resources (knowledge map + individual files)
 */
export async function listAllResources(manager: KnowledgeBaseManager) {
  const resources = [];

  // Add knowledge map as the first resource (most important)
  resources.push(createKnowledgeMapResource());

  // Add all individual markdown files
  const files = await manager.getAllFiles();

  for (const file of files) {
    resources.push({
      uri: `medical:///${file.relativePath}`,
      name: file.title,
      description: `${file.folder} - ${file.fileName}`,
      mimeType: 'text/markdown'
    });
  }

  return resources;
}

/**
 * Read a specific resource by URI
 */
export async function readResource(uri: string, manager: KnowledgeBaseManager) {
  // Handle knowledge map
  if (uri === KNOWLEDGE_MAP_URI) {
    return await readKnowledgeMapResource(manager);
  }

  // Handle individual files
  if (uri.startsWith('medical:///')) {
    const relativePath = uri.replace('medical:///', '');

    try {
      const content = await manager.getFileContent(relativePath);

      return {
        contents: [
          {
            uri: uri,
            mimeType: 'text/markdown',
            text: content
          }
        ]
      };
    } catch (error) {
      throw new Error(`Resource not found: ${uri}`);
    }
  }

  throw new Error(`Invalid resource URI: ${uri}`);
}
