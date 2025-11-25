import { z } from 'zod';
import { KnowledgeBaseManager } from '../core/knowledge-manager.js';
import { searchFiles } from '../utils/search-engine.js';

/**
 * Schema for recommend_smart_cards tool
 */
export const smartCardsSchema = z.object({
  condition: z
    .string()
    .min(2)
    .describe('Medical condition or health goal (e.g., "hypertension", "diabetes", "weight loss")'),
  cardTypes: z
    .array(
      z.enum([
        'medication',
        'lab',
        'imaging',
        'procedure',
        'referral',
        'nutrition',
        'movement',
        'recovery',
        'mind-body',
        'micro-learning'
      ])
    )
    .optional()
    .describe('Filter by specific card types (optional)'),
  maxCards: z
    .number()
    .optional()
    .default(10)
    .describe('Maximum number of cards to return (default: 10)')
});

export type SmartCardsArgs = z.infer<typeof smartCardsSchema>;

/**
 * Handle recommend_smart_cards tool call
 */
export async function handleSmartCards(
  args: SmartCardsArgs,
  manager: KnowledgeBaseManager
) {
  try {
    // Get files from SMART SYSTEM folder
    const smartSystemFiles = await manager.getFilesByFolder('CMO - SMART SYSTEM');

    // Filter to library files if card types specified
    let filesToSearch = smartSystemFiles;

    if (args.cardTypes && args.cardTypes.length > 0) {
      filesToSearch = smartSystemFiles.filter(f => {
        const fileName = f.fileName.toLowerCase();
        return args.cardTypes!.some(type => fileName.includes(type));
      });
    }

    // Search for condition
    const results = await searchFiles(filesToSearch, args.condition, args.maxCards);

    if (results.length === 0) {
      return {
        content: [
          {
            type: 'text' as const,
            text: `No SMART cards found for condition: "${args.condition}"`
          }
        ]
      };
    }

    // Format results
    const output = [
      `# SMART Cards for: ${args.condition}`,
      '',
      `Found ${results.length} relevant card(s)`,
      ''
    ];

    for (const result of results) {
      output.push('---');
      output.push('');
      output.push(`## ${result.file.title}`);
      output.push(`**File:** ${result.file.fileName}`);
      output.push(`**Category:** ${result.file.folder}`);
      output.push(`**Relevance Score:** ${result.relevanceScore}`);
      output.push('');
      output.push('**Summary:**');
      output.push(result.file.summary);
      output.push('');

      if (result.matches.length > 0) {
        output.push('**Relevant Sections:**');
        for (const match of result.matches.slice(0, 2)) {
          output.push('```');
          output.push(match.context);
          output.push('```');
          output.push('');
        }
      }
    }

    output.push('---');
    output.push('');
    output.push('## Next Steps');
    output.push(
      '- Review the card details above to understand the interventions'
    );
    output.push(
      '- Use `get_file_content` tool to read complete card specifications'
    );
    output.push(
      '- Consider both medical cards (medication, lab, imaging) and behavioral cards (nutrition, movement, recovery)'
    );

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
          text: `Error finding SMART cards: ${
            error instanceof Error ? error.message : 'Unknown error'
          }`
        }
      ],
      isError: true
    };
  }
}
