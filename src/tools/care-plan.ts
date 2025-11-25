import { z } from 'zod';
import { KnowledgeBaseManager } from '../core/knowledge-manager.js';
import { searchFiles } from '../utils/search-engine.js';

/**
 * Schema for generate_care_plan tool
 */
export const carePlanSchema = z.object({
  patientAge: z.number().min(0).max(120).describe('Patient age in years'),
  conditions: z
    .array(z.string())
    .min(1)
    .describe('List of medical conditions (e.g., ["hypertension", "type 2 diabetes"])'),
  goals: z
    .array(z.string())
    .describe('Health goals (e.g., ["lower blood pressure", "improve mobility"])'),
  lifeStage: z
    .enum(['child', 'adolescent', 'adult', 'elder'])
    .optional()
    .describe('Life stage (auto-determined from age if not provided)')
});

export type CarePlanArgs = z.infer<typeof carePlanSchema>;

/**
 * Determine life stage from age
 */
function determineLifeStage(age: number): string {
  if (age < 13) return 'child';
  if (age < 18) return 'adolescent';
  if (age < 65) return 'adult';
  return 'elder';
}

/**
 * Handle generate_care_plan tool call
 */
export async function handleCarePlan(
  args: CarePlanArgs,
  manager: KnowledgeBaseManager
) {
  try {
    // Determine life stage
    const lifeStage = args.lifeStage || determineLifeStage(args.patientAge);

    // Get Performance Medicine files
    const perfMedFiles = await manager.getFilesByFolder('CMO - PERFORMANCE MEDICINE');

    // Search for care plan templates
    const templateSearch = await searchFiles(
      perfMedFiles,
      `care plan ${lifeStage}`,
      5
    );

    // Search for condition-specific protocols
    const conditionSearches = await Promise.all(
      args.conditions.map(condition => searchFiles(perfMedFiles, condition, 3))
    );

    // Build care plan
    const output = [
      '# Personalized Care Plan',
      '',
      '## Patient Profile',
      `- **Age:** ${args.patientAge} years`,
      `- **Life Stage:** ${lifeStage}`,
      `- **Conditions:** ${args.conditions.join(', ')}`,
      `- **Goals:** ${args.goals.join(', ')}`,
      '',
      '---',
      '',
      '## Care Plan Framework',
      '',
      'Based on Performance Medicine principles, this care plan focuses on three core capabilities:',
      '',
      '1. **Capacity** - What you can do today (functional performance)',
      '2. **Resilience** - How quickly you recover (bounce back from challenges)',
      '3. **Flexibility** - How well you adapt (to changing circumstances)',
      '',
      '---',
      ''
    ];

    // Add life stage considerations
    if (templateSearch.length > 0) {
      output.push('## Life Stage Considerations');
      output.push('');

      const template = templateSearch[0];
      output.push(template.file.summary);
      output.push('');
      output.push(`*For more details, see: ${template.file.relativePath}*`);
      output.push('');
      output.push('---');
      output.push('');
    }

    // Add condition-specific management
    output.push('## Condition Management');
    output.push('');

    for (let i = 0; i < args.conditions.length; i++) {
      const condition = args.conditions[i];
      const results = conditionSearches[i];

      output.push(`### ${condition}`);
      output.push('');

      if (results.length > 0) {
        const best = results[0];
        output.push(best.file.summary);
        output.push('');
        output.push(`*Reference: ${best.file.relativePath}*`);
      } else {
        output.push(`No specific protocols found. Consider consulting SMART card library.`);
      }

      output.push('');
    }

    output.push('---');
    output.push('');

    // Add health goals
    output.push('## Health Goals & Action Items');
    output.push('');

    for (const goal of args.goals) {
      output.push(`### Goal: ${goal}`);
      output.push('');
      output.push('**Recommended Actions:**');
      output.push('1. Establish baseline measurements');
      output.push('2. Identify relevant SMART cards (use `recommend_smart_cards` tool)');
      output.push('3. Create progressive intervention sequence');
      output.push('4. Set monitoring schedule');
      output.push('');
    }

    output.push('---');
    output.push('');

    // Add assessment recommendations
    output.push('## Comprehensive Assessment');
    output.push('');
    output.push('Based on the 8-system health matrix:');
    output.push('');
    output.push('1. **Cardiovascular** - Blood pressure, lipid panel, EKG');
    output.push('2. **Metabolic** - Fasting glucose, HbA1c, liver function');
    output.push('3. **Renal** - Creatinine, BUN, urinalysis');
    output.push('4. **Musculoskeletal** - Functional movement assessment');
    output.push('5. **Neurological** - Cognitive screening if indicated');
    output.push('6. **Respiratory** - Pulmonary function if indicated');
    output.push('7. **Immune** - Complete blood count');
    output.push('8. **Endocrine** - Thyroid function, relevant hormones');
    output.push('');
    output.push('---');
    output.push('');

    // Add monitoring schedule
    output.push('## Monitoring Schedule');
    output.push('');
    output.push('- **Weekly:** Self-monitoring (e.g., blood pressure, weight, symptoms)');
    output.push('- **Monthly:** Progress review and care plan adjustment');
    output.push('- **Quarterly:** Comprehensive lab work and functional assessments');
    output.push('- **Annually:** Complete health overview dashboard update');
    output.push('');
    output.push('---');
    output.push('');

    // Add next steps
    output.push('## Next Steps');
    output.push('');
    output.push('1. Review this care plan with healthcare provider');
    output.push('2. Use `recommend_smart_cards` to find specific interventions for each condition');
    output.push('3. Use `calculate_health_score` to establish baseline health metrics');
    output.push('4. Schedule initial assessments');
    output.push('5. Begin implementing SMART card interventions progressively');
    output.push('');
    output.push('---');
    output.push('');
    output.push('*This care plan is generated based on Performance Medicine framework and knowledge base content.*');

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
          text: `Error generating care plan: ${
            error instanceof Error ? error.message : 'Unknown error'
          }`
        }
      ],
      isError: true
    };
  }
}
