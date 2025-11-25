import { KnowledgeBaseManager } from '../core/knowledge-manager.js';

/**
 * URI for the knowledge map resource
 */
export const KNOWLEDGE_MAP_URI = 'medical:///knowledge-map';

/**
 * Create knowledge map resource definition
 */
export function createKnowledgeMapResource() {
  return {
    uri: KNOWLEDGE_MAP_URI,
    name: 'Medical Knowledge Base - Complete Index',
    description: 'Hierarchical index of all medical knowledge files with summaries. This resource is automatically loaded and provides an overview of the entire knowledge base.',
    mimeType: 'text/markdown'
  };
}

/**
 * Read knowledge map resource content
 */
export async function readKnowledgeMapResource(manager: KnowledgeBaseManager) {
  const markdown = await manager.getMarkdownIndex();

  return {
    contents: [
      {
        uri: KNOWLEDGE_MAP_URI,
        mimeType: 'text/markdown',
        text: markdown
      }
    ]
  };
}
