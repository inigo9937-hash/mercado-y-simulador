export type InitiativeType = 'commercial' | 'public' | 'social' | 'other';
export type ServiceModality = 'fixed' | 'mobile' | 'online' | 'home' | 'distributed' | 'other';
export type TransportRelevance = 'unassessed' | 'essential' | 'important' | 'secondary' | 'none';
export type SwotPart = 'strengths' | 'weaknesses' | 'opportunities' | 'threats';
export type SwotPriority = 'high' | 'medium' | 'low';
export type EvidenceKind = 'secondary' | 'interview' | 'survey' | 'behavior' | 'pilot' | 'expert';
export type Recommendation = 'research' | 'pilot' | 'launch' | 'revise' | 'pause';
export type EvidenceStrength = 'low' | 'medium' | 'high';

export interface ObjectiveItem {
  id: string;
  goal: string;
  action: string;
}

export interface SwotItem {
  id: string;
  text: string;
  priority: SwotPriority;
  source: string;
}

export type SwotMap = Record<SwotPart, SwotItem[]>;

export interface AlternativeItem {
  id: string;
  name: string;
  tradeoff: string;
  provider: string;
  source: string;
}

export interface EvidenceItem {
  id: string;
  kind: EvidenceKind;
  finding: string;
  date: string;
  sample: string;
  source: string;
  limits: string;
  assumption: string;
}

export interface StudyForm {
  'project-name': string;
  'initiative-type': InitiativeType;
  geography: string;
  'general-objective': string;
  period: string;
  'target-group': string;
  problem: string;
  'decision-question': string;
  outcome: string;
  'outcome-unit': string;
  'service-modality': ServiceModality;
  'service-location': string;
  'transport-relevance': TransportRelevance;
  'transport-access': string;
  'transport-evidence': string;
  'population-low': string;
  'population-mid': string;
  'population-high': string;
  'population-source': string;
  'need-low': string;
  'need-mid': string;
  'need-high': string;
  'need-source': string;
  'reach-low': string;
  'reach-mid': string;
  'reach-high': string;
  'reach-source': string;
  'uptake-low': string;
  'uptake-mid': string;
  'uptake-high': string;
  'uptake-source': string;
  'interviews-goal': string;
  'interviews-done': string;
  'interviews-gap': string;
  'survey-goal': string;
  'survey-done': string;
  'survey-method': string;
  'test-offered': string;
  'test-completed': string;
  'test-action': string;
  'next-test': string;
  'evidence-strength': EvidenceStrength;
  'review-date': string;
  'decision-basis': string;
  'decision-gate': string;
}

export interface StudyData {
  form: StudyForm;
  recommendation: Recommendation;
  objectives: ObjectiveItem[];
  swot: SwotMap;
  alternatives: AlternativeItem[];
  evidence: EvidenceItem[];
}

export interface SerializedStudyV1 {
  app: 'estudio-mercado-necesidades';
  version: 1;
  savedAt: string;
  form: Record<string, string>;
  recommendation: Recommendation;
  objectives: Array<{ goal: string; action: string }>;
  swot: Record<SwotPart, Array<{ text: string; priority: SwotPriority; source: string }>>;
  alternatives: Array<{ name: string; tradeoff: string; provider: string; source: string }>;
  evidence: Array<{
    kind: EvidenceKind;
    finding: string;
    date: string;
    sample: string;
    source: string;
    limits: string;
    assumption: string;
  }>;
}

export interface DemandComputation {
  status: 'unestimated' | 'incomplete' | 'invalid' | 'ready';
  low: string;
  mid: string;
  high: string;
  errors: string[];
  notice: string;
}
