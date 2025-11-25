import { config } from '../config.js';

/**
 * Health parameter input
 */
export interface HealthParameter {
  name: string;
  value: number;
  unit?: string;
}

/**
 * Normalized parameter with score
 */
export interface NormalizedParameter {
  name: string;
  value: number;
  normalizedScore: number; // 0-100
  method: string;
}

/**
 * System health score breakdown
 */
export interface SystemScore {
  system: string;
  structureScore: number;
  functionScore: number;
  riskScore: number;
  overallScore: number;
}

/**
 * Complete health score result
 */
export interface HealthScoreResult {
  compositeScore: number; // 0-100
  objectiveScore: number;
  subjectiveScore: number;
  systemScores: SystemScore[];
  parameters: NormalizedParameter[];
  interpretation: string;
}

/**
 * Normalize a parameter using z-score method
 * This is a simplified implementation - in production, you would load
 * normalization parameters from the knowledge base
 */
function normalizeParameter(param: HealthParameter): NormalizedParameter {
  // Simplified normalization - maps common parameters
  // In production, this would load from PARAMETER_NORMALIZATION_SPECIFICATIONS_MVP.md

  const normalizationRules: {
    [key: string]: { mean: number; std: number; min: number; max: number };
  } = {
    // Blood pressure
    sbp: { mean: 120, std: 15, min: 90, max: 140 },
    dbp: { mean: 80, std: 10, min: 60, max: 90 },

    // Glucose
    'blood glucose': { mean: 95, std: 10, min: 70, max: 100 },
    'fasting glucose': { mean: 95, std: 10, min: 70, max: 100 },
    hba1c: { mean: 5.4, std: 0.5, min: 4.0, max: 5.7 },

    // Lipids
    'total cholesterol': { mean: 180, std: 30, min: 125, max: 200 },
    ldl: { mean: 100, std: 30, min: 50, max: 100 },
    hdl: { mean: 55, std: 15, min: 40, max: 100 },
    triglycerides: { mean: 100, std: 40, min: 50, max: 150 },

    // Kidney function
    creatinine: { mean: 0.9, std: 0.2, min: 0.6, max: 1.2 },
    bun: { mean: 14, std: 5, min: 7, max: 20 },

    // Liver function
    alt: { mean: 25, std: 10, min: 10, max: 40 },
    ast: { mean: 25, std: 10, min: 10, max: 40 }
  };

  const paramNameLower = param.name.toLowerCase();
  const rule = normalizationRules[paramNameLower];

  if (!rule) {
    // Default scoring if parameter not found
    return {
      name: param.name,
      value: param.value,
      normalizedScore: 50,
      method: 'default'
    };
  }

  // Z-score normalization
  const zScore = (param.value - rule.mean) / rule.std;

  // Convert z-score to 0-100 scale (higher is better)
  // Negative z-score (below mean) = higher score
  // Positive z-score (above mean) = lower score
  let score = 50 - zScore * 10;

  // Clamp to 0-100
  score = Math.max(0, Math.min(100, score));

  return {
    name: param.name,
    value: param.value,
    normalizedScore: Math.round(score),
    method: 'z-score'
  };
}

/**
 * Calculate system score from parameters
 * Simplified - assumes equal weighting across parameters in each system
 */
function calculateSystemScore(
  system: string,
  parameters: NormalizedParameter[]
): SystemScore {
  // In production, this would load domain assignments from
  // PARAMETER_WEIGHT_MATRIX_TEMPLATES.md

  const avgScore =
    parameters.length > 0
      ? parameters.reduce((sum, p) => sum + p.normalizedScore, 0) / parameters.length
      : 50;

  // Simplified - use same score for all domains
  const structureScore = avgScore;
  const functionScore = avgScore;
  const riskScore = avgScore;

  // Calculate overall system score using domain weights
  const weights = config.healthScoring.domainWeights;
  const overallScore =
    structureScore * weights.structure +
    functionScore * weights.function +
    riskScore * weights.risk;

  return {
    system,
    structureScore: Math.round(structureScore),
    functionScore: Math.round(functionScore),
    riskScore: Math.round(riskScore),
    overallScore: Math.round(overallScore)
  };
}

/**
 * Interpret composite health score
 */
function interpretScore(score: number): string {
  if (score >= 90) return 'Excellent - Optimal health parameters';
  if (score >= 80) return 'Very Good - Above average health status';
  if (score >= 70) return 'Good - Satisfactory health parameters';
  if (score >= 60) return 'Fair - Some parameters need attention';
  if (score >= 50) return 'Below Average - Multiple parameters need improvement';
  return 'Poor - Significant health concerns, medical attention recommended';
}

/**
 * Calculate complete health score
 */
export function calculateHealthScore(
  parameters: HealthParameter[],
  lifestyleScore?: number
): HealthScoreResult {
  // Normalize all parameters
  const normalized = parameters.map(p => normalizeParameter(p));

  // Group parameters by system (simplified mapping)
  const systemMap: { [system: string]: NormalizedParameter[] } = {
    cardiovascular: [],
    neurological: [],
    respiratory: [],
    metabolic: [],
    renal: [],
    immune: [],
    musculoskeletal: [],
    reproductive: []
  };

  // Simple mapping based on parameter names
  for (const param of normalized) {
    const nameLower = param.name.toLowerCase();

    if (nameLower.includes('bp') || nameLower.includes('blood pressure') ||
        nameLower.includes('cholesterol') || nameLower.includes('ldl') ||
        nameLower.includes('hdl') || nameLower.includes('triglyceride')) {
      systemMap.cardiovascular.push(param);
    } else if (nameLower.includes('glucose') || nameLower.includes('hba1c') ||
               nameLower.includes('alt') || nameLower.includes('ast')) {
      systemMap.metabolic.push(param);
    } else if (nameLower.includes('creatinine') || nameLower.includes('bun')) {
      systemMap.renal.push(param);
    } else {
      // Default to cardiovascular if unclear
      systemMap.cardiovascular.push(param);
    }
  }

  // Calculate system scores
  const systemScores = Object.entries(systemMap)
    .filter(([_, params]) => params.length > 0)
    .map(([system, params]) => calculateSystemScore(system, params));

  // Calculate objective score (weighted average of system scores)
  const weights = config.healthScoring.systemWeights;
  let objectiveScore = 0;
  let totalWeight = 0;

  for (const systemScore of systemScores) {
    const weight = weights[systemScore.system as keyof typeof weights] || 0;
    objectiveScore += systemScore.overallScore * weight;
    totalWeight += weight;
  }

  objectiveScore = totalWeight > 0 ? objectiveScore / totalWeight : 50;

  // Use lifestyle score or default
  const subjectiveScore = lifestyleScore || 50;

  // Calculate composite score
  const compositeWeights = config.healthScoring.compositeWeights;
  const compositeScore =
    objectiveScore * compositeWeights.objective +
    subjectiveScore * compositeWeights.subjective;

  return {
    compositeScore: Math.round(compositeScore),
    objectiveScore: Math.round(objectiveScore),
    subjectiveScore: Math.round(subjectiveScore),
    systemScores,
    parameters: normalized,
    interpretation: interpretScore(compositeScore)
  };
}
