/**
 * Medical prompts for common workflows
 */

export const medicalPrompts = [
  {
    name: 'explain_health_system',
    description: 'Explain how a specific health system is assessed using the 8-system framework',
    arguments: [
      {
        name: 'system',
        description:
          'Health system to explain (cardiovascular, neurological, respiratory, metabolic, renal, musculoskeletal, immune, reproductive)',
        required: true
      }
    ]
  },
  {
    name: 'analyze_parameters',
    description:
      'Analyze health parameters and provide detailed interpretation using the scoring framework',
    arguments: [
      {
        name: 'parameters',
        description: 'Comma-separated list of parameters with values (e.g., "HbA1c: 7.2, SBP: 140")',
        required: true
      },
      {
        name: 'age',
        description: 'Patient age (optional)',
        required: false
      }
    ]
  },
  {
    name: 'manage_condition',
    description:
      'Provide comprehensive condition management approach using SMART cards and Performance Medicine protocols',
    arguments: [
      {
        name: 'condition',
        description: 'Medical condition to manage (e.g., "type 2 diabetes", "hypertension")',
        required: true
      },
      {
        name: 'patient_age',
        description: 'Patient age for life-stage appropriate recommendations (optional)',
        required: false
      }
    ]
  }
];

/**
 * Generate prompt content based on template and arguments
 */
export function getPromptContent(promptName: string, args: Record<string, string>): string {
  switch (promptName) {
    case 'explain_health_system':
      return generateExplainSystemPrompt(args.system);

    case 'analyze_parameters':
      return generateAnalyzeParametersPrompt(args.parameters, args.age);

    case 'manage_condition':
      return generateManageConditionPrompt(args.condition, args.patient_age);

    default:
      throw new Error(`Unknown prompt: ${promptName}`);
  }
}

/**
 * Generate "explain health system" prompt
 */
function generateExplainSystemPrompt(system: string): string {
  return `Based on the knowledge base, provide a comprehensive explanation of how the ${system} system is assessed in the health framework.

Please cover:

1. **System Overview**: What the ${system} system includes (organs, structures)

2. **Assessment Framework**: How it fits into the 8×3 health matrix:
   - Structure domain: What anatomical/structural parameters are measured
   - Function domain: What functional parameters are measured
   - Risk domain: What risk markers are evaluated

3. **Key Parameters**: List the main parameters used to assess ${system} health (from the 150 MVP parameters)

4. **Scoring Methodology**: How parameters are normalized and aggregated into system scores

5. **Clinical Significance**: Why ${system} health matters and how it impacts overall health

Use the knowledge base files to provide accurate, evidence-based information.`;
}

/**
 * Generate "analyze parameters" prompt
 */
function generateAnalyzeParametersPrompt(parameters: string, age?: string): string {
  const ageContext = age ? `\nPatient age: ${age} years` : '';

  return `Analyze the following health parameters using the scoring framework from the knowledge base:

${parameters}${ageContext}

Please provide:

1. **Parameter Interpretation**: For each parameter, explain:
   - What it measures
   - Whether the value is optimal, normal, or concerning
   - How it compares to population norms

2. **Normalized Scores**: Calculate normalized scores (0-100) for each parameter using the appropriate normalization method (z-score, percentile, or clinical cutoffs) as defined in the knowledge base

3. **System Assessment**: Identify which health systems these parameters relate to and provide system-level interpretation

4. **Overall Health Score**: If enough parameters are provided, calculate an approximate composite health score

5. **Recommendations**: Suggest:
   - Additional parameters that should be measured
   - Relevant SMART cards for intervention
   - Areas requiring attention or follow-up

Use the PARAMETER_NORMALIZATION_SPECIFICATIONS and COMPOSITE_SCORING documents from the knowledge base.`;
}

/**
 * Generate "manage condition" prompt
 */
function generateManageConditionPrompt(condition: string, patientAge?: string): string {
  const ageContext = patientAge ? `\nPatient is ${patientAge} years old.` : '';

  return `Provide a comprehensive condition management approach for: ${condition}${ageContext}

Using the knowledge base (Performance Medicine protocols and SMART card library), please provide:

1. **Condition Overview**: Brief explanation of ${condition} and its health impacts

2. **Assessment Requirements**:
   - Key parameters to monitor (from the 150 MVP parameters)
   - Recommended lab tests and imaging
   - Functional assessments needed

3. **SMART Card Interventions**:
   - Relevant medication cards
   - Recommended lab/test cards for monitoring
   - Behavioral cards (nutrition, movement, recovery)
   - Appropriate micro-learning content

4. **Performance Medicine Approach**:
   - How to optimize Capacity (functional performance today)
   - How to improve Resilience (recovery ability)
   - How to enhance Flexibility (adaptability)

5. **Care Plan Structure**:${
    patientAge
      ? `
   - Life stage considerations (based on age ${patientAge})`
      : ''
  }
   - Short-term goals (3 months)
   - Long-term goals (1 year)
   - Monitoring schedule
   - Success metrics

6. **Integration with Health Matrix**: Explain how ${condition} affects the 8 health systems and which domains (Structure/Function/Risk) are most impacted

Reference specific files from the knowledge base to support recommendations.`;
}
