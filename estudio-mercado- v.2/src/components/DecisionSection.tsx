import { ChevronDown, ChevronRight } from 'lucide-react';
import type {
  DemandComputation,
  EvidenceStrength,
  Recommendation,
  StudyForm,
} from '../types/study';
import { RECOMMENDATION_LABELS, TRANSPORT_LABELS } from '../utils/studyHelpers';

interface DecisionSectionProps {
  form: StudyForm;
  recommendation: Recommendation;
  demand: DemandComputation;
  evidenceCount: number;
  behaviorCount: number;
  detailsOpen: boolean;
  isPrinting: boolean;
  onToggleDetails: () => void;
  onRecommendationChange: (value: Recommendation) => void;
  onFieldChange: <K extends keyof StudyForm>(field: K, value: StudyForm[K]) => void;
}

const RECOMMENDATION_OPTIONS: Recommendation[] = ['research', 'pilot', 'launch', 'revise', 'pause'];

export function DecisionSection({
  form,
  recommendation,
  demand,
  evidenceCount,
  behaviorCount,
  detailsOpen,
  isPrinting,
  onToggleDetails,
  onRecommendationChange,
  onFieldChange,
}: DecisionSectionProps) {
  const showDetails = isPrinting || detailsOpen;
  const unit = form['outcome-unit'].trim() || 'personas / periodo';
  const projectName = form['project-name'].trim() || 'Proyecto sin nombre';
  const targetGroup = form['target-group'].trim();
  const geo = form.geography.trim();
  const serviceLoc = form['service-location'].trim();
  const decisionQuestion = form['decision-question'].trim();
  const transitText = TRANSPORT_LABELS[form['transport-relevance']] || '';

  const contextParts: string[] = [];
  if (targetGroup) contextParts.push(targetGroup);
  if (geo) contextParts.push(geo);
  if (serviceLoc) contextParts.push(`Prestación: ${serviceLoc}`);
  if (targetGroup && transitText) contextParts.push(transitText);
  if (decisionQuestion) contextParts.push(`Decisión: ${decisionQuestion}`);

  const demandSummary =
    demand.status === 'ready'
      ? `${demand.low}–${demand.high} ${unit}`
      : demand.status === 'invalid'
        ? 'Revisa los rangos'
        : 'Sin estimar';

  return (
    <section
      id="decision"
      className="print-surface scroll-mt-20 rounded-2xl border border-[#cbded8] bg-white p-6 sm:p-7 shadow-[0_4px_18px_rgba(23,52,60,0.04)]"
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b border-[#eaf0ee] pb-4">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#247e78]">07 · Elegir el siguiente paso</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#172f3b]">
            ¿Qué vamos a hacer ahora?
          </h2>
        </div>
        <span className="text-xs font-bold text-[#2f6b61]">La decisión final es humana</span>
      </div>

      <p className="max-w-3xl text-[15px] leading-relaxed text-[#526b72]">
        La herramienta no decide por ti. Elige qué paso parece razonable y anota por qué, qué falta saber y qué resultado te haría cambiar de opinión.
      </p>

      <fieldset className="mt-5">
        <legend className="mb-2.5 text-[13px] font-bold text-[#425c63]">
          ¿Qué paso parece más razonable hoy?
        </legend>
        <div className="grid grid-cols-1 gap-2 sm:flex sm:flex-wrap">
          {RECOMMENDATION_OPTIONS.map((option) => {
            const active = recommendation === option;
            return (
              <label key={option} className="cursor-pointer">
                <input
                  type="radio"
                  name="recommendation"
                  value={option}
                  checked={active}
                  onChange={() => onRecommendationChange(option)}
                  className="sr-only"
                />
                <span
                  className={`block rounded-lg border px-4 py-2.5 text-center text-sm font-semibold transition-colors whitespace-nowrap ${
                    active
                      ? 'border-[#247e78] bg-[#e4f2ec] text-[#195e5a] ring-1 ring-[#247e78]'
                      : 'border-[#dce6e4] bg-white text-[#4b6466] hover:border-[#8bbab1]'
                  }`}
                >
                  {RECOMMENDATION_LABELS[option]}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <label className="mt-5 flex flex-col gap-1.5 text-[13px] font-semibold text-[#425c63]">
        ¿Por qué eliges este paso?
        <textarea
          rows={3}
          maxLength={1000}
          value={form['decision-basis']}
          onChange={(e) => onFieldChange('decision-basis', e.target.value)}
          placeholder="La señal principal que has visto y lo que todavía no sabes"
          className="w-full min-w-0 resize-y rounded-lg border border-[#d5e0df] bg-[#fbfdfc] px-3 py-2.5 text-[15px] text-[#172f3b] outline-none focus:border-[#247e78] focus:bg-white"
        />
      </label>

      <div className="mt-4 rounded-xl border border-[#dce8e4] bg-[#f8fbf9] p-4">
        <button
          type="button"
          onClick={onToggleDetails}
          aria-expanded={showDetails}
          className="flex w-full items-center gap-2 text-left text-sm font-bold text-[#285e56] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#247e78]"
        >
          {showDetails ? (
            <ChevronDown className="h-4 w-4 shrink-0" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0" />
          )}
          <span>Si quieres, añade cuándo revisar y qué te haría cambiar de decisión</span>
        </button>

        {showDetails && (
          <div className="mt-3 grid grid-cols-1 gap-3 border-t border-[#e3ece9] pt-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-[#425c63]">
              ¿Cuánta confianza tienes en lo que sabes?
              <select
                value={form['evidence-strength']}
                onChange={(e) =>
                  onFieldChange('evidence-strength', e.target.value as EvidenceStrength)
                }
                className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none focus:border-[#247e78]"
              >
                <option value="low">Todavía poca</option>
                <option value="medium">Algo, pero faltan respuestas</option>
                <option value="high">Bastante, con pruebas reales</option>
              </select>
            </label>

            <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-[#425c63]">
              Fecha de revisión
              <input
                type="date"
                value={form['review-date']}
                onChange={(e) => onFieldChange('review-date', e.target.value)}
                className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-white px-3 py-2 font-mono text-[14px] text-[#172f3b] outline-none focus:border-[#247e78]"
              />
            </label>

            <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-[#425c63] sm:col-span-2">
              Qué falta comprobar / condición para cambiar de decisión
              <textarea
                rows={3}
                maxLength={1000}
                value={form['decision-gate']}
                onChange={(e) => onFieldChange('decision-gate', e.target.value)}
                placeholder="Una condición observable, con responsable y fecha"
                className="w-full min-w-0 resize-y rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none focus:border-[#247e78]"
              />
            </label>
          </div>
        )}
      </div>

      {/* Summary card */}
      <div className="print-avoid-break mt-6 grid grid-cols-1 items-center gap-5 rounded-xl bg-[#163646] p-5 text-white lg:grid-cols-[1.05fr_1.7fr]">
        <div>
          <p className="text-[11px] font-bold tracking-wider text-[#c7e37e]">
            Resumen del estudio · orientativo
          </p>
          <h3 className="mt-1 text-xl font-bold tracking-wide text-white">{projectName}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-[#d3e3e0]">
            {targetGroup
              ? contextParts.join(' · ')
              : 'Define el grupo y la decisión para completar el resumen.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5">
            <span className="block text-xs text-[#c4d8d3]">Personas posibles · menos–más</span>
            <b className="mt-0.5 block font-mono text-base font-bold text-white tabular-nums">
              {demandSummary}
            </b>
          </div>

          <div className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5">
            <span className="block text-xs text-[#c4d8d3]">Apuntes añadidos</span>
            <b className="mt-0.5 block font-mono text-base font-bold text-white tabular-nums">
              {evidenceCount}
            </b>
          </div>

          <div className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5">
            <span className="block text-xs text-[#c4d8d3]">¿Se probó en la práctica?</span>
            <b className="mt-0.5 block text-base font-bold text-white">
              {behaviorCount > 0 ? 'Registrada · no extrapolada' : 'No registrada'}
            </b>
          </div>

          <div className="rounded-lg border border-white/15 bg-white/5 px-3.5 py-2.5">
            <span className="block text-xs text-[#c4d8d3]">Siguiente paso elegido</span>
            <b className="mt-0.5 block text-base font-bold text-[#c7e37e]">
              {RECOMMENDATION_LABELS[recommendation]}
            </b>
          </div>
        </div>
      </div>

      <p className="mt-3 text-xs text-[#647b83]">
        El resumen no valida la representatividad, calidad o causalidad de la evidencia. Revisa cada registro y sus límites antes de decidir.
      </p>
    </section>
  );
}
