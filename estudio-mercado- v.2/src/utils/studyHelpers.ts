import type {
  AlternativeItem,
  DemandComputation,
  EvidenceItem,
  EvidenceKind,
  EvidenceStrength,
  InitiativeType,
  ObjectiveItem,
  Recommendation,
  SerializedStudyV1,
  ServiceModality,
  StudyData,
  StudyForm,
  SwotItem,
  SwotMap,
  SwotPart,
  SwotPriority,
  TransportRelevance,
} from '../types/study';

export const STORAGE_KEY = 'estudio-mercado.local.v1';
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

export const RECOMMENDATION_LABELS: Record<Recommendation, string> = {
  research: 'Investigar más',
  pilot: 'Hacer un piloto acotado',
  launch: 'Preparar lanzamiento',
  revise: 'Reformular',
  pause: 'Pausar',
};

export const TRANSPORT_LABELS: Record<TransportRelevance, string> = {
  unassessed: 'transporte por evaluar',
  essential: 'transporte esencial',
  important: 'transporte importante',
  secondary: 'transporte secundario',
  none: 'transporte no relevante',
};

export const SWOT_PRIORITY_LABELS: Record<SwotPriority, string> = {
  high: 'Alta · podría cambiar qué decides',
  medium: 'Media · conviene comprobar',
  low: 'Baja · aporta contexto',
};

type DemandNumericField =
  | 'population-low'
  | 'population-mid'
  | 'population-high'
  | 'need-low'
  | 'need-mid'
  | 'need-high'
  | 'reach-low'
  | 'reach-mid'
  | 'reach-high'
  | 'uptake-low'
  | 'uptake-mid'
  | 'uptake-high';

const DEMAND_NUMERIC_FIELDS: DemandNumericField[] = [
  'population-low',
  'population-mid',
  'population-high',
  'need-low',
  'need-mid',
  'need-high',
  'reach-low',
  'reach-mid',
  'reach-high',
  'uptake-low',
  'uptake-mid',
  'uptake-high',
];

const VALID_INITIATIVES: InitiativeType[] = ['commercial', 'public', 'social', 'other'];
const VALID_MODALITIES: ServiceModality[] = ['fixed', 'mobile', 'online', 'home', 'distributed', 'other'];
const VALID_TRANSPORT: TransportRelevance[] = ['unassessed', 'essential', 'important', 'secondary', 'none'];
const VALID_EVIDENCE_KINDS: EvidenceKind[] = ['secondary', 'interview', 'survey', 'behavior', 'pilot', 'expert'];
const VALID_RECOMMENDATIONS: Recommendation[] = ['research', 'pilot', 'launch', 'revise', 'pause'];
const VALID_STRENGTHS: EvidenceStrength[] = ['low', 'medium', 'high'];
const VALID_PRIORITIES: SwotPriority[] = ['high', 'medium', 'low'];

export function createId(prefix = 'item'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function escText(value: unknown, max = 500): string {
  return String(value ?? '').slice(0, max);
}

export function formatEsNumber(value: number): string {
  return Number(value).toLocaleString('es-ES', { maximumFractionDigits: 0 });
}

export function createEmptyObjective(): ObjectiveItem {
  return { id: createId('obj'), goal: '', action: '' };
}

export function createEmptySwotItem(priority: SwotPriority = 'medium'): SwotItem {
  return { id: createId('swot'), text: '', priority, source: '' };
}

export function createEmptyAlternative(): AlternativeItem {
  return { id: createId('alt'), name: '', tradeoff: '', provider: '', source: '' };
}

export function createEmptyEvidence(): EvidenceItem {
  return {
    id: createId('ev'),
    kind: 'secondary',
    finding: '',
    date: '',
    sample: '',
    source: '',
    limits: '',
    assumption: '',
  };
}

export function createInitialStudy(): StudyData {
  return {
    form: {
      'project-name': 'Nuevo proyecto',
      'initiative-type': 'commercial',
      geography: '',
      'general-objective': '',
      period: '',
      'target-group': '',
      problem: '',
      'decision-question': '',
      outcome: '',
      'outcome-unit': 'personas / año',
      'service-modality': 'fixed',
      'service-location': '',
      'transport-relevance': 'unassessed',
      'transport-access': '',
      'transport-evidence': '',
      'population-low': '',
      'population-mid': '',
      'population-high': '',
      'population-source': '',
      'need-low': '',
      'need-mid': '',
      'need-high': '',
      'need-source': '',
      'reach-low': '',
      'reach-mid': '',
      'reach-high': '',
      'reach-source': '',
      'uptake-low': '',
      'uptake-mid': '',
      'uptake-high': '',
      'uptake-source': '',
      'interviews-goal': '',
      'interviews-done': '',
      'interviews-gap': '',
      'survey-goal': '',
      'survey-done': '',
      'survey-method': '',
      'test-offered': '',
      'test-completed': '',
      'test-action': '',
      'next-test': '',
      'evidence-strength': 'low',
      'review-date': '',
      'decision-basis': '',
      'decision-gate': '',
    },
    recommendation: 'research',
    objectives: [createEmptyObjective()],
    swot: {
      strengths: [createEmptySwotItem('medium')],
      weaknesses: [createEmptySwotItem('medium')],
      opportunities: [createEmptySwotItem('medium')],
      threats: [createEmptySwotItem('medium')],
    },
    alternatives: [
      {
        id: createId('alt'),
        name: 'No cambiar / solución actual',
        tradeoff: '¿Qué ocurre si el grupo sigue resolviendo la necesidad como hasta ahora?',
        provider: '',
        source: '',
      },
    ],
    evidence: [],
  };
}

function parseTriple(values: [string, string, string], min: number, max: number): number[] | null {
  if (values.some((raw) => raw.trim() === '')) return null;
  const nums = values.map((raw) => Number(raw));
  if (!nums.every(Number.isFinite)) return null;
  if (!nums.every((n) => n >= min && n <= max)) return null;
  if (nums[0] > nums[1] || nums[1] > nums[2]) return null;
  return nums;
}

export function computeDemand(form: StudyForm): DemandComputation {
  const anyPositive = DEMAND_NUMERIC_FIELDS.some((key) => {
    const val = form[key].trim();
    return val !== '' && Number(val) > 0;
  });

  const anyEntered = DEMAND_NUMERIC_FIELDS.some((key) => form[key].trim() !== '');

  if (!anyEntered || !anyPositive) {
    return {
      status: 'unestimated',
      low: 'Sin estimar',
      mid: 'Sin estimar',
      high: 'Sin estimar',
      errors: [],
      notice: '',
    };
  }

  const rows: Array<{
    label: string;
    vals: [string, string, string];
    min: number;
    max: number;
    errorMsg: string;
  }> = [
    {
      label: 'Población',
      vals: [form['population-low'], form['population-mid'], form['population-high']],
      min: 0,
      max: 1e12,
      errorMsg: 'Población: introduce valores válidos y ordenados (bajo ≤ central ≤ alto).',
    },
    {
      label: 'Necesidad',
      vals: [form['need-low'], form['need-mid'], form['need-high']],
      min: 0,
      max: 100,
      errorMsg: 'Necesidad: usa porcentajes entre 0 y 100, ordenados de menor a mayor.',
    },
    {
      label: 'Alcance',
      vals: [form['reach-low'], form['reach-mid'], form['reach-high']],
      min: 0,
      max: 100,
      errorMsg: 'Alcance: usa porcentajes entre 0 y 100, ordenados de menor a mayor.',
    },
    {
      label: 'Uso',
      vals: [form['uptake-low'], form['uptake-mid'], form['uptake-high']],
      min: 0,
      max: 100,
      errorMsg: 'Uso: usa porcentajes entre 0 y 100, ordenados de menor a mayor.',
    },
  ];

  // Check if some rows are completely blank while others are filled
  const allRowsBlankOrFilled = rows.every(
    (r) => r.vals.every((v) => v.trim() === '') || r.vals.every((v) => v.trim() !== '')
  );
  const someRowBlank = rows.some((r) => r.vals.every((v) => v.trim() === ''));

  const errors: string[] = [];
  const parsed: Array<number[] | null> = rows.map((row) => {
    // Only validate order/range if the user has started typing in that row
    const anyInRow = row.vals.some((v) => v.trim() !== '');
    if (!anyInRow) return null;
    const res = parseTriple(row.vals, row.min, row.max);
    if (!res) errors.push(row.errorMsg);
    return res;
  });

  if (errors.length > 0) {
    return {
      status: 'invalid',
      low: '—',
      mid: '—',
      high: '—',
      errors,
      notice: '',
    };
  }

  if (someRowBlank || !allRowsBlankOrFilled) {
    return {
      status: 'incomplete',
      low: 'Sin estimar',
      mid: 'Sin estimar',
      high: 'Sin estimar',
      errors: [],
      notice: 'Completa las cuatro filas (población, necesidad, alcance y uso) para calcular el rango.',
    };
  }

  const [pop, need, reach, uptake] = parsed as [number[], number[], number[], number[]];
  const low = formatEsNumber((pop[0] * need[0] * reach[0] * uptake[0]) / 1e6);
  const mid = formatEsNumber((pop[1] * need[1] * reach[1] * uptake[1]) / 1e6);
  const high = formatEsNumber((pop[2] * need[2] * reach[2] * uptake[2]) / 1e6);

  return {
    status: 'ready',
    low,
    mid,
    high,
    errors: [],
    notice: '',
  };
}

export function serializeStudy(study: StudyData): SerializedStudyV1 {
  const formOut: Record<string, string> = {};
  (Object.keys(study.form) as Array<keyof StudyForm>).forEach((key) => {
    formOut[key] = study.form[key];
  });

  const swotOut = (Object.keys(study.swot) as SwotPart[]).reduce(
    (acc, part) => {
      acc[part] = study.swot[part].map(({ text, priority, source }) => ({
        text,
        priority,
        source,
      }));
      return acc;
    },
    {} as SerializedStudyV1['swot']
  );

  return {
    app: 'estudio-mercado-necesidades',
    version: 1,
    savedAt: new Date().toISOString(),
    form: formOut,
    recommendation: study.recommendation,
    objectives: study.objectives.map(({ goal, action }) => ({ goal, action })),
    swot: swotOut,
    alternatives: study.alternatives.map(({ name, tradeoff, provider, source }) => ({
      name,
      tradeoff,
      provider,
      source,
    })),
    evidence: study.evidence.map(({ kind, finding, date, sample, source, limits, assumption }) => ({
      kind,
      finding,
      date,
      sample,
      source,
      limits,
      assumption,
    })),
  };
}

export function hydrateStudy(rawInput: unknown): StudyData {
  if (!rawInput || typeof rawInput !== 'object') {
    throw new Error('El archivo no contiene un objeto JSON válido.');
  }

  const raw = rawInput as Record<string, unknown>;
  if (
    raw.app !== 'estudio-mercado-necesidades' ||
    raw.version !== 1 ||
    !raw.form ||
    typeof raw.form !== 'object' ||
    !Array.isArray(raw.alternatives) ||
    !Array.isArray(raw.evidence)
  ) {
    throw new Error('El archivo no es un estudio compatible.');
  }

  if (raw.alternatives.length > 60 || raw.evidence.length > 100) {
    throw new Error('El estudio supera el máximo de filas permitido.');
  }

  const base = createInitialStudy();
  const rawForm = raw.form as Record<string, unknown>;
  const formCopy: Record<string, string> = { ...base.form };

  (Object.keys(base.form) as Array<keyof StudyForm>).forEach((key) => {
    const val = rawForm[key];
    if (typeof val === 'string' || typeof val === 'number') {
      formCopy[key] = String(val).slice(0, 1000);
    }
  });

  base.form = formCopy as unknown as StudyForm;

  // Validate enumerated form fields safely
  if (!VALID_INITIATIVES.includes(base.form['initiative-type'])) {
    base.form['initiative-type'] = 'other';
  }
  if (!VALID_MODALITIES.includes(base.form['service-modality'])) {
    base.form['service-modality'] = 'other';
  }
  if (!VALID_TRANSPORT.includes(base.form['transport-relevance'])) {
    base.form['transport-relevance'] = 'unassessed';
  }
  if (!VALID_STRENGTHS.includes(base.form['evidence-strength'])) {
    base.form['evidence-strength'] = 'low';
  }

  // Normalize untouched "0" values from older v1 exports into clean empty inputs
  const hasAnyPositiveDemand = DEMAND_NUMERIC_FIELDS.some((k) => Number(base.form[k]) > 0);
  if (!hasAnyPositiveDemand) {
    DEMAND_NUMERIC_FIELDS.forEach((k) => {
      if (base.form[k] === '0') {
        base.form[k] = '';
      }
    });
  }

  const rec = VALID_RECOMMENDATIONS.includes(raw.recommendation as Recommendation)
    ? (raw.recommendation as Recommendation)
    : 'research';

  const objectives: ObjectiveItem[] = Array.isArray(raw.objectives)
    ? raw.objectives.slice(0, 30).map((row) => {
        const obj = (row ?? {}) as Record<string, unknown>;
        return {
          id: createId('obj'),
          goal: escText(obj.goal, 350),
          action: escText(obj.action, 500),
        };
      })
    : [createEmptyObjective()];

  const rawSwot = (raw.swot && typeof raw.swot === 'object' ? raw.swot : {}) as Record<string, unknown>;
  const swotParts: SwotPart[] = ['strengths', 'weaknesses', 'opportunities', 'threats'];
  const swot = {} as SwotMap;
  swotParts.forEach((part) => {
    const arr = rawSwot[part];
    if (Array.isArray(arr)) {
      swot[part] = arr.slice(0, 30).map((row) => {
        const item = (row ?? {}) as Record<string, unknown>;
        const priority = VALID_PRIORITIES.includes(item.priority as SwotPriority)
          ? (item.priority as SwotPriority)
          : 'medium';
        return {
          id: createId('swot'),
          text: escText(item.text, 500),
          priority,
          source: escText(item.source, 300),
        };
      });
    } else {
      swot[part] = [createEmptySwotItem('medium')];
    }
  });

  const alternatives: AlternativeItem[] = raw.alternatives.map((row) => {
    const item = (row ?? {}) as Record<string, unknown>;
    return {
      id: createId('alt'),
      name: escText(item.name, 160),
      tradeoff: escText(item.tradeoff, 700),
      provider: escText(item.provider, 160),
      source: escText(item.source, 300),
    };
  });

  const evidence: EvidenceItem[] = raw.evidence.map((row) => {
    const item = (row ?? {}) as Record<string, unknown>;
    const kind = VALID_EVIDENCE_KINDS.includes(item.kind as EvidenceKind)
      ? (item.kind as EvidenceKind)
      : 'secondary';
    return {
      id: createId('ev'),
      kind,
      finding: escText(item.finding, 300),
      date: escText(item.date, 80),
      sample: escText(item.sample, 140),
      source: escText(item.source, 300),
      limits: escText(item.limits, 600),
      assumption: escText(item.assumption, 180),
    };
  });

  return {
    form: base.form,
    recommendation: rec,
    objectives,
    swot,
    alternatives,
    evidence,
  };
}

export function buildExportSlug(projectName: string): string {
  const slug = (projectName || 'estudio')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 50);
  return `estudio-${slug || 'estudio'}.json`;
}

export function hasTimingScopeData(form: StudyForm): boolean {
  return Boolean(form.period.trim() || form.outcome.trim() || (form['outcome-unit'].trim() && form['outcome-unit'].trim() !== 'personas / año'));
}

export function hasLocationAccessData(form: StudyForm): boolean {
  return Boolean(
    form['service-location'].trim() ||
      form['transport-relevance'] !== 'unassessed' ||
      form['transport-access'].trim() ||
      form['transport-evidence'].trim()
  );
}

export function hasDemandData(form: StudyForm): boolean {
  return (
    DEMAND_NUMERIC_FIELDS.some((k) => form[k].trim() !== '' && Number(form[k]) > 0) ||
    Boolean(
      form['population-source'].trim() ||
        form['need-source'].trim() ||
        form['reach-source'].trim() ||
        form['uptake-source'].trim()
    )
  );
}

export function hasDecisionDetailsData(form: StudyForm): boolean {
  return Boolean(form['review-date'].trim() || form['decision-gate'].trim() || form['evidence-strength'] !== 'low');
}
