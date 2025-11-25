import path from 'path';

export const config = {
  knowledgeBase: {
    // Default path, can be overridden by environment variable
    path: process.env.KNOWLEDGE_BASE_PATH ||
          path.resolve('..', 'MD-Knowledge-Base'),

    // Three main folders to scan
    folders: [
      'CMO - HEALTH OVERVIEW',
      'CMO - PERFORMANCE MEDICINE',
      'CMO - SMART SYSTEM'
    ],

    // File watching strategy
    watchEnabled: true,
    watchDebounce: 2000, // 2 seconds debounce to avoid spam
    watchIgnore: [
      '**/node_modules/**',
      '**/.git/**',
      '**/build/**',
      '**/*.tmp',
      '**/.DS_Store'
    ],

    // Cache settings
    cacheEnabled: true,

    // Summary generation
    summaryMaxWords: 200, // Extract first 200 words as summary

    // Logging
    logFile: './mcp-server.log',
    verboseLogging: false
  },

  server: {
    name: 'medical-knowledge-mcp-server',
    version: '1.1.0',
    description: 'MCP server for Medical Knowledge Base with real-time file watching and Git integration'
  },

  // Git configuration
  git: {
    // Knowledge base repository
    knowledgeBaseRepo: {
      get path() { return config.knowledgeBase.path; },
      remote: 'origin',
      branch: 'main'
    },

    // MCP server repository
    mcpServerRepo: {
      path: process.cwd(),
      remote: 'origin',
      branch: 'main'
    },

    // Pull strategy
    pullStrategy: 'ff-only' as 'ff-only' | 'merge', // Only fast-forward pulls for safety
    autoRefresh: true // Auto-refresh knowledge map after pulling knowledge base
  },

  // Health scoring configuration
  healthScoring: {
    // System criticality weights (must sum to 1.0)
    systemWeights: {
      cardiovascular: 0.20,
      neurological: 0.18,
      respiratory: 0.15,
      metabolic: 0.15,
      renal: 0.12,
      immune: 0.10,
      musculoskeletal: 0.05,
      reproductive: 0.05
    },

    // Domain weights within each system (Structure/Function/Risk)
    domainWeights: {
      structure: 0.25,
      function: 0.50,
      risk: 0.25
    },

    // Composite score weights
    compositeWeights: {
      objective: 0.70, // Objective health component
      subjective: 0.30  // Lifestyle/subjective component
    }
  }
};

export type Config = typeof config;
