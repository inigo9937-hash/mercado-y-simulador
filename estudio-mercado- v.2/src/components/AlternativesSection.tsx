import { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, X } from 'lucide-react';
import type { AlternativeItem } from '../types/study';

interface AlternativesSectionProps {
  alternatives: AlternativeItem[];
  isPrinting: boolean;
  onAdd: () => void;
  onUpdate: (id: string, field: keyof Omit<AlternativeItem, 'id'>, value: string) => void;
  onRemove: (id: string) => void;
}

export function AlternativesSection({
  alternatives,
  isPrinting,
  onAdd,
  onUpdate,
  onRemove,
}: AlternativesSectionProps) {
  const [expanded, setExpanded] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => setExpanded((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <section
      id="alternatives"
      className="print-surface scroll-mt-20 rounded-2xl border border-[#dce6e4] bg-white p-6 sm:p-7 shadow-[0_4px_18px_rgba(23,52,60,0.04)]"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#eaf0ee] pb-4">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#247e78]">04 · Entender el contexto</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#172f3b]">
            ¿Qué hace la gente hoy?
          </h2>
        </div>
        <button
          type="button"
          onClick={onAdd}
          className="no-print inline-flex items-center gap-1.5 rounded-lg border border-[#d4e1df] bg-[#f4f8f7] px-3.5 py-2 text-xs font-bold text-[#295b59] transition hover:border-[#76aaa2] whitespace-nowrap shrink-0"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Añadir alternativa</span>
        </button>
      </div>

      <p className="max-w-3xl text-[15px] leading-relaxed text-[#526b72]">
        Anota qué usan las personas ahora, incluso si es una solución informal o seguir como están. Así puedes ver si tu idea aporta algo distinto.
      </p>

      <div className="mt-4 space-y-3">
        {alternatives.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#cfdcd9] bg-[#f8fbf9] p-5 text-center">
            <p className="text-sm text-[#5c7270]">No hay alternativas registradas todavía.</p>
            <button
              type="button"
              onClick={onAdd}
              className="no-print mt-3 inline-flex items-center gap-1.5 rounded-lg bg-[#195e5a] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#144c49]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Añadir primera alternativa</span>
            </button>
          </div>
        ) : (
          alternatives.map((item, idx) => {
            const hasExtra = item.provider.trim().length > 0 || item.source.trim().length > 0;
            const showDetails = isPrinting || expanded[item.id] || hasExtra;

            return (
              <article
                key={item.id}
                className="print-avoid-break rounded-xl border border-[#e0e8e6] bg-[#fbfdfc] p-4"
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#3b5a5b]">Alternativa {idx + 1}</span>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    aria-label={`Eliminar alternativa ${idx + 1}`}
                    className="no-print inline-flex h-8 w-8 items-center justify-center rounded-md text-[#7c908c] transition-colors hover:bg-[#fff0ec] hover:text-[#a74d41]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-[#425c63]">
                    ¿Qué hace la gente hoy?
                    <input
                      type="text"
                      maxLength={160}
                      value={item.name}
                      onChange={(e) => onUpdate(item.id, 'name', e.target.value)}
                      placeholder="Servicio, producto o solución informal"
                      className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none focus:border-[#247e78]"
                    />
                  </label>

                  <label className="flex flex-col gap-1.5 text-[13px] font-semibold text-[#425c63] sm:col-span-2">
                    ¿Qué le funciona y qué no?
                    <textarea
                      rows={2}
                      maxLength={700}
                      value={item.tradeoff}
                      onChange={(e) => onUpdate(item.id, 'tradeoff', e.target.value)}
                      placeholder="Lo que sabemos; si no lo sabes aún, déjalo vacío"
                      className="w-full min-w-0 resize-y rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none focus:border-[#247e78]"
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
                    <span>Más detalles (opcional)</span>
                  </button>

                  {showDetails && (
                    <div className="mt-2.5 grid grid-cols-1 gap-3 border-t border-[#eef3f1] pt-2.5 sm:grid-cols-2">
                      <label className="flex flex-col gap-1 text-xs font-semibold text-[#526b72]">
                        ¿Quién la ofrece o dónde?
                        <input
                          type="text"
                          maxLength={160}
                          value={item.provider}
                          onChange={(e) => onUpdate(item.id, 'provider', e.target.value)}
                          placeholder="Empresa, servicio, comunidad…"
                          className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-[#fbfdfc] px-3 py-2 text-[13px] text-[#172f3b] outline-none focus:border-[#247e78] focus:bg-white"
                        />
                      </label>
                      <label className="flex flex-col gap-1 text-xs font-semibold text-[#526b72]">
                        ¿De dónde salió esta información?
                        <input
                          type="text"
                          maxLength={300}
                          value={item.source}
                          onChange={(e) => onUpdate(item.id, 'source', e.target.value)}
                          placeholder="Enlace, observación o conversación"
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
