import { z } from 'zod';
import { KnowledgeBaseManager } from '../core/knowledge-manager.js';
import {
  HealthParameter,
  calculateHealthScore
} from '../utils/health-calculator.js';

/**
 * Schema for calculate_health_score tool
 */
export const healthScoreSchema = z.object({
  parameters: z
    .array(
      z.object({
        name: z.string().describe('Parameter name (e.g., "Blood Glucose", "SBP", "LDL")'),
        value: z.number().describe('Measured value'),
        unit: z.string().optional().describe('Unit of measurement (optional)')
      })
    )
    .min(1)
    .describe('Array of health parameters to evaluate'),
  patientAge: z.number().optional().describe('Patient age (optional, for context)'),
  patientSex: z.enum(['M', 'F']).optional().describe('Patient sex (optional, for context)'),
  lifestyleScore: z
    .number()
    .min(0)
    .max(100)
    .optional()
    .describe('Lifestyle score 0-100 (optional, default: 50)')
});

export type HealthScoreArgs = z.infer<typeof healthScoreSchema>;

/**
 * Handle calculate_health_score tool call
 */
export async function handleHealthScore(
  args: HealthScoreArgs,
  manager: KnowledgeBaseManager
) {
  try {
    // Convert parameters
    const parameters: HealthParameter[] = args.parameters.map(p => ({
      name: p.name,
      value: p.value,
      unit: p.unit
    }));

    // Calculate health score
    const result = calculateHealthScore(parameters, args.lifestyleScore);

    // Format output
    const output = [
      '# Health Score Calculation Results',
      '',
      `## Composite Health Score: ${result.compositeScore}/100`,
      `**Interpretation:** ${result.interpretation}`,
      '',
      '---',
      '',
      '## Component Scores',
      `- **Objective Health Score:** ${result.objectiveScore}/100`,
      `- **Subjective/Lifestyle Score:** ${result.subjectiveScore}/100`,
      '',
      '---',
      '',
      '## System Scores'
    ];

    for (const system of result.systemScores) {
      output.push('');
      output.push(`### ${system.system.charAt(0).toUpperCase() + system.system.slice(1)}`);
      output.push(`- **Structure:** ${system.structureScore}/100`);
      output.push(`- **Function:** ${system.functionScore}/100`);
      output.push(`- **Risk:** ${system.riskScore}/100`);
      output.push(`- **Overall:** ${system.overallScore}/100`);
    }

    output.push('');
    output.push('---');
    output.push('');
    output.push('## Parameter Details');
    output.push('');

    for (const param of result.parameters) {
      output.push(
        `- **${param.name}:** ${param.value} → Score: ${param.normalizedScore}/100 (method: ${param.method})`
      );
    }

    output.push('');
    output.push('---');
    output.push('');
    output.push('## Notes');
    output.push(
      '- This calculation is based on the health scoring framework defined in the knowledge base'
    );
    output.push(
      '- Normalization uses z-score method with population means and standard deviations'
    );
    output.push(
      '- System scores use weighted aggregation: Structure (25%), Function (50%), Risk (25%)'
    );
    output.push(
      '- Composite score: Objective (70%) + Subjective/Lifestyle (30%)'
    );

    if (args.patientAge || args.patientSex) {
      output.push('');
      output.push('## Patient Context');
      if (args.patientAge) output.push(`- Age: ${args.patientAge}`);
      if (args.patientSex) output.push(`- Sex: ${args.patientSex}`);
    }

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
          text: `Error calculating health score: ${
            error instanceof Error ? error.message : 'Unknown error'
          }`
        }
      ],
      isError: true
    };
  }
}
