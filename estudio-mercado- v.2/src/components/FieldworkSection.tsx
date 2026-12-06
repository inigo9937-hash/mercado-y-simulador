import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import type { StudyForm } from '../types/study';
import { formatEsNumber } from '../utils/studyHelpers';

interface FieldworkSectionProps {
  form: StudyForm;
  isPrinting: boolean;
  onFieldChange: <K extends keyof StudyForm>(field: K, value: StudyForm[K]) => void;
}

function parseNonNegative(val: string): number {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return 0;
  return n;
}

export function FieldworkSection({ form, isPrinting, onFieldChange }: FieldworkSectionProps) {
  const [interviewsOpen, setInterviewsOpen] = useState(false);
  const [surveyOpen, setSurveyOpen] = useState(false);

  const plannedInterview = parseNonNegative(form['interviews-goal']);
  const doneInterview = parseNonNegative(form['interviews-done']);
  const plannedSurvey = parseNonNegative(form['survey-goal']);
  const doneSurvey = parseNonNegative(form['survey-done']);
  const offered = parseNonNegative(form['test-offered']);
  const completed = parseNonNegative(form['test-completed']);

  const hasNegative = [
    form['interviews-goal'],
    form['interviews-done'],
    form['survey-goal'],
    form['survey-done'],
    form['test-offered'],
    form['test-completed'],
  ].some((v) => v.trim() !== '' && Number(v) < 0);

  const completedExceedsOffered = completed > offered;

  const chunks: string[] = [];
  if (plannedInterview || doneInterview) {
    chunks.push(
      `Conversaciones: ${formatEsNumber(doneInterview)} hechas${
        plannedInterview ? ` de ${formatEsNumber(plannedInterview)} que te propusiste` : ''
      }`
    );
  }
  if (plannedSurvey || doneSurvey) {
    chunks.push(
      `Respuestas completas: ${formatEsNumber(doneSurvey)}${
        plannedSurvey ? ` de ${formatEsNumber(plannedSurvey)} que te propusiste` : ''
      }`
    );
  }
  if (offered || completed) {
    chunks.push(
      `Prueba pequeña: ${formatEsNumber(completed)} acciones de ${formatEsNumber(offered)} personas a las que se ofreció`
    );
  }

  const showInterviewsPlan =
    isPrinting ||
    interviewsOpen ||
    Boolean(form['interviews-goal'].trim() || form['interviews-gap'].trim());
  const showSurveyPlan =
    isPrinting ||
    surveyOpen ||
    Boolean(form['survey-goal'].trim() || form['survey-method'].trim());

  const inputCls =
    'w-full min-w-0 rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none focus:border-[#247e78]';

  return (
    <section
      id="fieldwork"
      className="print-surface scroll-mt-20 rounded-2xl border border-[#dce6e4] bg-white p-6 sm:p-7 shadow-[0_4px_18px_rgba(23,52,60,0.04)]"
    >
      <div className="mb-4 flex items-start justify-between gap-4 border-b border-[#eaf0ee] pb-4">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#247e78]">06 · Probar la idea</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#172f3b]">
            ¿Cómo podemos comprobarlo?
          </h2>
        </div>
        <span className="font-mono text-sm font-semibold text-[#78908a] tabular-nums">06</span>
      </div>

      <p className="max-w-3xl text-[15px] leading-relaxed text-[#526b72]">
        Empieza pequeño: habla con algunas personas, pregunta a más gente o prueba una versión sencilla. Los números que anotes son para organizarte; no hay una cantidad mágica que sirva para todos.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <article className="print-avoid-break rounded-xl border border-[#e0e8e6] bg-[#fbfdfc] p-4">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#e4f1ec] font-mono text-xs font-bold text-[#246a61]">
            01
          </span>
          <h3 className="mt-2.5 text-base font-bold text-[#172f3b]">Hablar con personas</h3>
          <p className="mt-1 text-[13px] text-[#5c7270]">
            Entender qué problema tienen y cómo lo resuelven hoy.
          </p>

          <label className="mt-3 flex flex-col gap-1 text-xs font-semibold text-[#425c63]">
            Conversaciones realizadas
            <input
              type="number"
              min={0}
              step={1}
              value={form['interviews-done']}
              onChange={(e) => onFieldChange('interviews-done', e.target.value)}
              placeholder="0"
              className={`${inputCls} font-mono tabular-nums`}
            />
          </label>

          <div className="mt-3 border-t border-[#e4ece9] pt-2.5">
            <button
              type="button"
              onClick={() => setInterviewsOpen((v) => !v)}
              aria-expanded={showInterviewsPlan}
              className="no-print inline-flex items-center gap-1 text-xs font-bold text-[#356b62]"
            >
              {showInterviewsPlan ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
              <span>Plan opcional</span>
            </button>

            {showInterviewsPlan && (
              <div className="mt-2.5 space-y-2.5">
                <label className="flex flex-col gap-1 text-xs font-semibold text-[#526b72]">
                  ¿A cuántas te gustaría escuchar?
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={form['interviews-goal']}
                    onChange={(e) => onFieldChange('interviews-goal', e.target.value)}
                    placeholder="Sin mínimo fijo"
                    className={`${inputCls} font-mono tabular-nums`}
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs font-semibold text-[#526b72]">
                  ¿A quién falta escuchar?
                  <input
                    type="text"
                    maxLength={180}
                    value={form['interviews-gap']}
                    onChange={(e) => onFieldChange('interviews-gap', e.target.value)}
                    placeholder="Grupos poco representados"
                    className={inputCls}
                  />
                </label>
              </div>
            )}
          </div>
        </article>

        <article className="print-avoid-break rounded-xl border border-[#e0e8e6] bg-[#fbfdfc] p-4">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#e4f1ec] font-mono text-xs font-bold text-[#246a61]">
            02
          </span>
          <h3 className="mt-2.5 text-base font-bold text-[#172f3b]">Preguntar a más gente</h3>
          <p className="mt-1 text-[13px] text-[#5c7270]">
            Ver si lo que escuchaste aparece también en otras personas.
          </p>

          <label className="mt-3 flex flex-col gap-1 text-xs font-semibold text-[#425c63]">
            Respuestas completas
            <input
              type="number"
              min={0}
              step={1}
              value={form['survey-done']}
              onChange={(e) => onFieldChange('survey-done', e.target.value)}
              placeholder="0"
              className={`${inputCls} font-mono tabular-nums`}
            />
          </label>

          <div className="mt-3 border-t border-[#e4ece9] pt-2.5">
            <button
              type="button"
              onClick={() => setSurveyOpen((v) => !v)}
              aria-expanded={showSurveyPlan}
              className="no-print inline-flex items-center gap-1 text-xs font-bold text-[#356b62]"
            >
              {showSurveyPlan ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5" />
              )}
              <span>Plan opcional</span>
            </button>

            {showSurveyPlan && (
              <div className="mt-2.5 space-y-2.5">
                <label className="flex flex-col gap-1 text-xs font-semibold text-[#526b72]">
                  ¿A cuántas te gustaría preguntar?
                  <input
                    type="number"
                    min={0}
                    step={1}
                    value={form['survey-goal']}
                    onChange={(e) => onFieldChange('survey-goal', e.target.value)}
                    placeholder="Depende del estudio"
                    className={`${inputCls} font-mono tabular-nums`}
                  />
                </label>
                <label className="flex flex-col gap-1 text-xs font-semibold text-[#526b72]">
                  ¿Cómo elegirás a las personas?
                  <input
                    type="text"
                    maxLength={180}
                    value={form['survey-method']}
                    onChange={(e) => onFieldChange('survey-method', e.target.value)}
                    placeholder="Evitar solo amistades o redes del equipo"
                    className={inputCls}
                  />
                </label>
              </div>
            )}
          </div>
        </article>

        <article className="print-avoid-break rounded-xl border border-[#e0e8e6] bg-[#fbfdfc] p-4">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#e4f1ec] font-mono text-xs font-bold text-[#246a61]">
            03
          </span>
          <h3 className="mt-2.5 text-base font-bold text-[#172f3b]">Ver qué hacen de verdad</h3>
          <p className="mt-1 text-[13px] text-[#5c7270]">
            Comprobar si alguien asiste, reserva o usa algo.
          </p>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <label className="flex flex-col gap-1 text-xs font-semibold text-[#425c63]">
              A quienes se ofreció
              <input
                type="number"
                min={0}
                step={1}
                value={form['test-offered']}
                onChange={(e) => onFieldChange('test-offered', e.target.value)}
                placeholder="0"
                className={`${inputCls} font-mono tabular-nums`}
              />
            </label>
            <label className="flex flex-col gap-1 text-xs font-semibold text-[#425c63]">
              Quienes lo hicieron
              <input
                type="number"
                min={0}
                step={1}
                value={form['test-completed']}
                onChange={(e) => onFieldChange('test-completed', e.target.value)}
                placeholder="0"
                className={`${inputCls} font-mono tabular-nums`}
              />
            </label>
          </div>

          <label className="mt-3 flex flex-col gap-1 text-xs font-semibold text-[#425c63]">
            ¿Qué acción vas a observar?
            <input
              type="text"
              maxLength={180}
              value={form['test-action']}
              onChange={(e) => onFieldChange('test-action', e.target.value)}
              placeholder="Asistir, completar, reservar…"
              className={inputCls}
            />
          </label>
        </article>
      </div>

      <label className="mt-4 flex flex-col gap-1.5 text-[13px] font-semibold text-[#425c63]">
        Siguiente prueba y fecha
        <input
          type="text"
          maxLength={250}
          value={form['next-test']}
          onChange={(e) => onFieldChange('next-test', e.target.value)}
          placeholder="Qué se probará, con quién y cuándo"
          className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-[#fbfdfc] px-3 py-2.5 text-[15px] text-[#172f3b] outline-none focus:border-[#247e78] focus:bg-white"
        />
      </label>

      {(completedExceedsOffered || hasNegative) && (
        <div
          role="alert"
          className="mt-3 rounded-lg border border-[#ead9a7] bg-[#fff7e8] px-4 py-2.5 text-[13px] font-medium text-[#7b5b22]"
        >
          {hasNegative
            ? 'Revisa los recuentos: no uses números negativos.'
            : 'Revisa la prueba pequeña: las acciones completadas superan a las personas a las que se ofreció.'}
        </div>
      )}

      <p
        className="mt-3 rounded-lg bg-[#f2f7f5] px-4 py-2.5 text-[13px] text-[#4c6862]"
        aria-live="polite"
      >
        {chunks.length > 0
          ? `${chunks.join(' · ')}. Estos números organizan el trabajo; no garantizan que hayas escuchado a todo el mundo.`
          : 'Aún no has anotado conversaciones, respuestas o pruebas.'}
      </p>
    </section>
  );
}
