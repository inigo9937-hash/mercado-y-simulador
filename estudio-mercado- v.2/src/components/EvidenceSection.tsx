import { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, X } from 'lucide-react';
import type { EvidenceItem, EvidenceKind } from '../types/study';

interface EvidenceSectionProps {
  evidence: EvidenceItem[];
  behaviorCount: number;
  isPrinting: boolean;
  onAdd: () => void;
  onUpdate: (id: string, field: keyof Omit<EvidenceItem, 'id'>, value: string) => void;
  onRemove: (id: string) => void;
}

export function EvidenceSection({
  evidence,
  behaviorCount,
  isPrinting,
  onAdd,
  onUpdate,
  onRemove,
}: EvidenceSectionProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});
  const toggle = (id: string) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  let reading = 'Todavía no has anotado información.';
  if (evidence.length > 0 && behaviorCount === 0) {
    reading =
      'Has anotado datos o comentarios, pero todavía no has probado si alguien lo usaría.';
  } else if (behaviorCount > 0) {
    reading = `Tienes ${behaviorCount} prueba(s) pequeña(s) de uso. Comprueba quién participó; no significa que represente a todo el mundo.`;
  }

  return (
    <section
      id="evidence"
      className="print-surface scroll-mt-20 rounded-2xl border border-[#dce6e4] bg-white p-6 sm:p-7 shadow-[0_4px_18px_rgba(23,52,60,0.04)]"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#eaf0ee] pb-4">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#247e78]">05 · Lo que hemos averiguado</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#172f3b]">
            ¿Qué sabemos hasta ahora?
          </h2>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="no-print inline-flex items-center gap-1.5 rounded-lg border border-[#d4e1df] bg-[#f4f8f7] px-3.5 py-2 text-xs font-bold text-[#295b59] transition hover:border-[#76aaa2] whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Añadir lo que averiguaste</span>
        </button>
      </div>

      <p className="max-w-3xl text-[15px] leading-relaxed text-[#526b72]">
        Anota de dónde viene lo que sabes, a quiénes incluye y qué encontraste. Una respuesta en una encuesta no significa necesariamente que esa persona vaya a usar el servicio.
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl bg-[#f2f7f5] px-4 py-3">
        <div className="flex items-baseline gap-2 border-r border-[#d5e2de] pr-5">
          <b className="font-mono text-2xl font-bold text-[#195e5a] tabular-nums">{evidence.length}</b>
          <span className="text-xs font-medium text-[#56706b]">registros</span>
        </div>
        <div className="flex items-baseline gap-2 border-r border-[#d5e2de] pr-5">
          <b className="font-mono text-2xl font-bold text-[#195e5a] tabular-nums">{behaviorCount}</b>
          <span className="text-xs font-medium text-[#56706b]">pruebas de uso real</span>
        </div>
        <p className="text-[13px] text-[#4c6862]">{reading}</p>
      </div>

      <div className="mt-4 space-y-3">
        {evidence.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#cfdcd9] bg-[#f8fbf9] p-5 text-center">
            <p className="text-sm text-[#5c7270]">
              Aún no hay apuntes registrados. Añade entrevistas, datos publicados o pruebas reales conforme avances.
            </p>
            <button
              type="button"
              onClick={onAdd}
              className="no-print mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#195e5a] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#144c49]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Añadir primer apunte</span>
            </button>
          </div>
        ) : (
          evidence.map((item, idx) => {
            const hasExtra = Boolean(
              item.date.trim() ||
                item.sample.trim() ||
                item.source.trim() ||
                item.limits.trim() ||
                item.assumption.trim()
            );
            const showDetails = isPrinting || expanded[item.id] || hasExtra;

            return (
              <article
                key={item.id}
                className="print-avoid-break rounded-xl border border-[#e0e8e6] bg-[#fbfdfc] p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#3b5a5b]">
                    Registro de evidencia {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Eliminar registro de evidencia ${idx + 1}`}
                    className="no-print inline-flex h-8 w-8 items-center justify-center rounded-md text-[#7c908c] transition-colors hover:bg-[#fff0ec] hover:text-[#a74d41]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-[#425c63]">
                    ¿Qué tipo de información es?
                    <select
                      value={item.kind}
                      onChange={(e) => onUpdate(item.id, 'kind', e.target.value as EvidenceKind)}
                      className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none focus:border-[#247e78]"
                    >
                      <option value="secondary">Información publicada (estadística, informe)</option>
                      <option value="interview">Conversación / entrevista</option>
                      <option value="survey">Encuesta: lo que dicen que harían</option>
                      <option value="behavior">Acción observada: lo que hicieron</option>
                      <option value="pilot">Prueba pequeña en situación real</option>
                      <option value="expert">Consejo de alguien con experiencia</option>
                    </select>
                  </label>

                  <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-[#425c63] sm:col-span-2">
                    ¿Qué viste, oíste o leíste?
                    <input
                      type="text"
                      maxLength={300}
                      value={item.finding}
                      onChange={(e) => onUpdate(item.id, 'finding', e.target.value)}
                      placeholder="Una frase concreta"
                      className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none focus:border-[#247e78]"
                    />
                  </label>
                </div>

                <div className="mt-3 rounded-lg border border-[#e3ece9] bg-white p-3">
                  <button
                    type="button"
                    onClick={() => toggle(item.id)}
                    aria-expanded={showDetails}
                    className="no-print flex w-full items-center gap-1.5 text-left text-xs font-bold text-[#356b62]"
                  >
                    {showDetails ? (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                    )}
                    <span>Más detalles (opcional): fecha, personas y límites</span>
                  </button>

                  {showDetails && (
                    <div className="mt-2.5 grid grid-cols-1 gap-3 border-t border-[#eef3f1] pt-2.5 sm:grid-cols-2">
                      <label className="flex flex-col gap-1 text-xs font-semibold text-[#526b72]">
                        ¿Cuándo ocurrió o de qué año es?
                        <input
                          type="text"
                          maxLength={80}
                          value={item.date}
                          onChange={(e) => onUpdate(item.id, 'date', e.target.value)}
                          placeholder="Fecha o periodo"
                          className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-[#fbfdfc] px-3 py-2 text-[13px] text-[#172f3b] outline-none focus:border-[#247e78] focus:bg-white"
                        />
                      </label>

                      <label className="flex flex-col gap-1 text-xs font-semibold text-[#526b72]">
                        ¿A quiénes incluye?
                        <input
                          type="text"
                          maxLength={140}
                          value={item.sample}
                          onChange={(e) => onUpdate(item.id, 'sample', e.target.value)}
                          placeholder="Cuántas personas y de dónde"
                          className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-[#fbfdfc] px-3 py-2 text-[13px] text-[#172f3b] outline-none focus:border-[#247e78] focus:bg-white"
                        />
                      </label>

                      <label className="flex flex-col gap-1 text-xs font-semibold text-[#526b72] sm:col-span-2">
                        ¿Dónde podemos comprobarlo?
                        <input
                          type="text"
                          maxLength={300}
                          value={item.source}
                          onChange={(e) => onUpdate(item.id, 'source', e.target.value)}
                          placeholder="Enlace, documento o responsable"
                          className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-[#fbfdfc] px-3 py-2 text-[13px] text-[#172f3b] outline-none focus:border-[#247e78] focus:bg-white"
                        />
                      </label>

                      <label className="flex flex-col gap-1 text-xs font-semibold text-[#526b72] sm:col-span-2">
                        ¿Qué podría faltar o estar sesgado?
                        <textarea
                          rows={2}
                          maxLength={600}
                          value={item.limits}
                          onChange={(e) => onUpdate(item.id, 'limits', e.target.value)}
                          placeholder="Quién no respondió, muestra pequeña, intención no equivale a uso…"
                          className="w-full min-w-0 resize-y rounded-lg border border-[#d5e0df] bg-[#fbfdfc] px-3 py-2 text-[13px] text-[#172f3b] outline-none focus:border-[#247e78] focus:bg-white"
                        />
                      </label>

                      <label className="flex flex-col gap-1 text-xs font-semibold text-[#526b72] sm:col-span-2">
                        ¿Qué pregunta ayuda a responder?
                        <input
                          type="text"
                          maxLength={180}
                          value={item.assumption}
                          onChange={(e) => onUpdate(item.id, 'assumption', e.target.value)}
                          placeholder="Necesidad, acceso, uso, alternativas…"
                          className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-[#fbfdfc] px-3 py-2 text-[13px] text-[#172f3b] outline-none focus:border-[#247e78] focus:bg-white"
                        />
                      </label>
                    </div>
                  )}
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
