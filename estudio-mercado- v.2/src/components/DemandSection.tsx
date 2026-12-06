import { ChevronDown, ChevronRight } from 'lucide-react';
import type { DemandComputation, StudyForm } from '../types/study';

interface DemandSectionProps {
  form: StudyForm;
  demand: DemandComputation;
  demandOpen: boolean;
  isPrinting: boolean;
  onToggleDemand: () => void;
  onFieldChange: <K extends keyof StudyForm>(field: K, value: StudyForm[K]) => void;
}

interface DemandRowConfig {
  label: string;
  hint: string;
  isPercent: boolean;
  lowKey: keyof StudyForm;
  midKey: keyof StudyForm;
  highKey: keyof StudyForm;
  sourceKey: keyof StudyForm;
  sourcePlaceholder: string;
}

const DEMAND_ROWS: DemandRowConfig[] = [
  {
    label: '¿Cuántas personas hay en el grupo?',
    hint: 'En el lugar donde quieres empezar',
    isPercent: false,
    lowKey: 'population-low',
    midKey: 'population-mid',
    highKey: 'population-high',
    sourceKey: 'population-source',
    sourcePlaceholder: 'Fuente, año y cobertura',
  },
  {
    label: '¿Cuántas tienen este problema?',
    hint: 'No todo el grupo tendrá la misma necesidad',
    isPercent: true,
    lowKey: 'need-low',
    midKey: 'need-mid',
    highKey: 'need-high',
    sourceKey: 'need-source',
    sourcePlaceholder: 'Diagnóstico, entrevistas…',
  },
  {
    label: '¿A cuántas puedes llegar?',
    hint: 'Cuenta barreras y transporte solo si importan',
    isPercent: true,
    lowKey: 'reach-low',
    midKey: 'reach-mid',
    highKey: 'reach-high',
    sourceKey: 'reach-source',
    sourcePlaceholder: 'Canal, alcance probado…',
  },
  {
    label: '¿Cuántas la probarían o usarían?',
    hint: 'Es mejor observarlo que solo preguntar',
    isPercent: true,
    lowKey: 'uptake-low',
    midKey: 'uptake-mid',
    highKey: 'uptake-high',
    sourceKey: 'uptake-source',
    sourcePlaceholder: 'Piloto, preventa, uso real…',
  },
];

export function DemandSection({
  form,
  demand,
  demandOpen,
  isPrinting,
  onToggleDemand,
  onFieldChange,
}: DemandSectionProps) {
  const unit = form['outcome-unit'].trim() || 'personas / periodo';
  const showTable = isPrinting || demandOpen || demand.status === 'invalid';

  return (
    <section
      id="demand"
      className="print-surface scroll-mt-20 rounded-2xl border border-[#dce6e4] bg-white p-6 sm:p-7 shadow-[0_4px_18px_rgba(23,52,60,0.04)]"
    >
      <div className="mb-4 flex items-start justify-between gap-4 border-b border-[#eaf0ee] pb-4">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#247e78]">03 · Solo si te sirve</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#172f3b]">
            ¿A cuánta gente podrías llegar?
          </h2>
        </div>
        <span className="font-mono text-sm font-semibold text-[#78908a] tabular-nums">03</span>
      </div>

      <p className="max-w-3xl text-[15px] leading-relaxed text-[#526b72]">
        No hace falta calcularlo para avanzar. Si ya tienes alguna cifra, puedes probar un rango. Si no, déjalo para más adelante y céntrate en hablar con las personas.
      </p>

      <div className="mt-4 rounded-xl border border-[#dce8e4] bg-[#f8fbf9] p-4">
        <button
          type="button"
          onClick={onToggleDemand}
          aria-expanded={showTable}
          className="flex w-full items-center gap-2 text-left text-sm font-bold text-[#285e56] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#247e78]"
        >
          {showTable ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronRight className="h-4 w-4 shrink-0" />}
          <span>Quiero probar una estimación con mis datos (opcional)</span>
        </button>

        {showTable && (
          <div className="mt-3 border-t border-[#e3ece9] pt-3">
            <p className="mb-3 text-[13px] text-[#5c7270]">
              Anota un valor bajo, uno intermedio y uno alto según tus supuestos. No son un pronóstico. Si no sabes una cifra, no la inventes: escribe qué necesitas averiguar.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] border-separate border-spacing-y-1.5 text-left">
                <thead>
                  <tr className="text-xs font-bold text-[#5d726f]">
                    <th className="px-2 py-1.5">Pregunta</th>
                    <th className="px-2 py-1.5">Escenario bajo</th>
                    <th className="px-2 py-1.5">Escenario central</th>
                    <th className="px-2 py-1.5">Escenario alto</th>
                    <th className="px-2 py-1.5">¿De dónde sale?</th>
                  </tr>
                </thead>
                <tbody>
                  {DEMAND_ROWS.map((row) => (
                    <tr key={row.lowKey} className="bg-white">
                      <th className="w-[240px] rounded-l-lg border-y border-l border-[#e3ece9] px-3 py-2.5 align-middle font-semibold text-[#2e484b]">
                        <span className="block text-[13px]">{row.label}</span>
                        <span className="mt-0.5 block text-xs font-normal text-[#6f8280]">{row.hint}</span>
                      </th>

                      {([row.lowKey, row.midKey, row.highKey] as const).map((fieldKey, idx) => (
                        <td
                          key={fieldKey}
                          className="border-y border-[#e3ece9] px-2 py-2.5 align-middle"
                        >
                          <div className="flex items-center gap-1.5">
                            <input
                              type="number"
                              min={0}
                              max={row.isPercent ? 100 : undefined}
                              step={row.isPercent ? 'any' : 1}
                              value={form[fieldKey]}
                              onChange={(e) => onFieldChange(fieldKey, e.target.value)}
                              placeholder="0"
                              aria-label={`${row.label} (${['bajo', 'central', 'alto'][idx]})`}
                              className="w-full min-w-[74px] rounded-lg border border-[#d5e0df] bg-[#fbfdfc] px-2.5 py-2 font-mono text-sm text-[#172f3b] tabular-nums outline-none focus:border-[#247e78] focus:bg-white"
                            />
                            {row.isPercent && (
                              <span className="text-xs font-semibold text-[#6c807d]">%</span>
                            )}
                          </div>
                        </td>
                      ))}

                      <td className="w-[220px] rounded-r-lg border-y border-r border-[#e3ece9] px-2.5 py-2.5 align-middle">
                        <input
                          type="text"
                          maxLength={180}
                          value={form[row.sourceKey]}
                          onChange={(e) => onFieldChange(row.sourceKey, e.target.value)}
                          placeholder={row.sourcePlaceholder}
                          aria-label={`Fuente para: ${row.label}`}
                          className="w-full min-w-[150px] rounded-lg border border-[#d5e0df] bg-[#fbfdfc] px-2.5 py-2 text-[13px] text-[#172f3b] outline-none focus:border-[#247e78] focus:bg-white"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {demand.errors.length > 0 && (
              <div
                role="alert"
                className="mt-3 rounded-lg border border-[#f0d6cd] bg-[#fff1ec] px-3.5 py-2.5 text-[13px] font-medium text-[#914637]"
              >
                {demand.errors.join(' ')}
              </div>
            )}

            {demand.notice && (
              <div className="mt-3 rounded-lg border border-[#ead9a7] bg-[#fff8e7] px-3.5 py-2.5 text-[13px] text-[#6d5729]">
                {demand.notice}
              </div>
            )}

            <p className="mt-3 text-xs text-[#647b83]">
              La cuenta combina las personas, cuántas tienen la necesidad, a cuántas puedes llegar y cuántas lo usarían. No dice qué probabilidad hay de que el proyecto tenga éxito.
            </p>
          </div>
        )}
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <article className="print-avoid-break rounded-xl border border-[#dfe8e5] bg-[#f7faf8] px-4 py-3.5">
          <span className="text-xs font-bold text-[#5c706c]">Escenario bajo</span>
          <b className="mt-1 block font-mono text-2xl font-bold tracking-tight text-[#163646] tabular-nums">
            {demand.low}
          </b>
          <small className="mt-0.5 block text-xs text-[#6e807c]">{unit}</small>
        </article>

        <article className="print-avoid-break rounded-xl border border-[#cde3da] bg-[#eaf4ef] px-4 py-3.5">
          <span className="text-xs font-bold text-[#255d55]">Escenario central</span>
          <b className="mt-1 block font-mono text-2xl font-bold tracking-tight text-[#195e5a] tabular-nums">
            {demand.mid}
          </b>
          <small className="mt-0.5 block text-xs text-[#426b64]">{unit}</small>
        </article>

        <article className="print-avoid-break rounded-xl border border-[#dfe8e5] bg-[#f7faf8] px-4 py-3.5">
          <span className="text-xs font-bold text-[#5c706c]">Escenario alto</span>
          <b className="mt-1 block font-mono text-2xl font-bold tracking-tight text-[#163646] tabular-nums">
            {demand.high}
          </b>
          <small className="mt-0.5 block text-xs text-[#6e807c]">{unit}</small>
        </article>
      </div>
    </section>
  );
}
