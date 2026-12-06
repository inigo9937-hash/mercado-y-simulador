import { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, X } from 'lucide-react';
import type { SwotItem, SwotMap, SwotPart, SwotPriority } from '../types/study';

interface SwotSectionProps {
  swot: SwotMap;
  isPrinting: boolean;
  onAddItem: (part: SwotPart) => void;
  onUpdateItem: (part: SwotPart, id: string, field: keyof Omit<SwotItem, 'id'>, value: string) => void;
  onRemoveItem: (part: SwotPart, id: string) => void;
}

const SWOT_META: Array<{
  part: SwotPart;
  letter: string;
  title: string;
  subtitle: string;
  prompt: string;
  ariaLabel: string;
}> = [
  {
    part: 'strengths',
    letter: 'F',
    title: 'Fortalezas',
    subtitle: 'Interno · qué tenemos a favor',
    prompt: '¿Qué sabemos hacer bien? ¿Qué recurso, experiencia o relación nos ayuda?',
    ariaLabel: 'fortalezas',
  },
  {
    part: 'weaknesses',
    letter: 'D',
    title: 'Debilidades',
    subtitle: 'Interno · qué nos falta o cuesta',
    prompt: '¿Qué conocimiento, tiempo, dinero o capacidad necesitamos y aún no tenemos?',
    ariaLabel: 'debilidades',
  },
  {
    part: 'opportunities',
    letter: 'O',
    title: 'Oportunidades',
    subtitle: 'Externo · cambios favorables',
    prompt: '¿Qué necesidad, cambio o apoyo del entorno podría ayudar? ¿Qué señal lo respalda?',
    ariaLabel: 'oportunidades',
  },
  {
    part: 'threats',
    letter: 'A',
    title: 'Amenazas',
    subtitle: 'Externo · qué puede dificultar',
    prompt: '¿Qué alternativa, cambio, coste o regla podría hacer más difícil la idea?',
    ariaLabel: 'amenazas',
  },
];

const PRIORITY_STYLES: Record<SwotPriority, { card: string; label: string; tag: string }> = {
  high: {
    card: 'border-[#e7c2bc] bg-[#fffaf9]',
    label: 'text-[#943e34]',
    tag: 'Alta',
  },
  medium: {
    card: 'border-[#ead5a5] bg-[#fffdf7]',
    label: 'text-[#80551c]',
    tag: 'Media',
  },
  low: {
    card: 'border-[#c8dfd3] bg-[#f8fcfa]',
    label: 'text-[#2c6654]',
    tag: 'Baja',
  },
};

export function SwotSection({
  swot,
  isPrinting,
  onAddItem,
  onUpdateItem,
  onRemoveItem,
}: SwotSectionProps) {
  const [expandedSources, setExpandedSources] = useState<Record<string, boolean>>({});

  const allTextItems = (Object.keys(swot) as SwotPart[]).flatMap((part) =>
    swot[part].filter((item) => item.text.trim().length > 0)
  );
  const counts = allTextItems.reduce(
    (acc, item) => {
      acc[item.priority] += 1;
      return acc;
    },
    { high: 0, medium: 0, low: 0 }
  );

  const toggleSource = (id: string) => {
    setExpandedSources((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="swot"
      className="print-surface scroll-mt-20 rounded-2xl border border-[#dce6e4] bg-white p-6 sm:p-7 shadow-[0_4px_18px_rgba(23,52,60,0.04)]"
    >
      <div className="mb-4 flex items-start justify-between gap-4 border-b border-[#eaf0ee] pb-4">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#247e78]">02 · Antes de mirar el mercado</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#172f3b]">
            DAFO: qué ayuda y qué puede dificultarlo
          </h2>
        </div>
        <span className="font-mono text-sm font-semibold text-[#78908a] tabular-nums">02</span>
      </div>

      <p className="max-w-3xl text-[15px] leading-relaxed text-[#526b72]">
        El DAFO ordena lo que sabes o supones: fortalezas y debilidades dependen del proyecto; oportunidades y amenazas vienen del entorno. Empieza con un punto en cada grupo y añade más solo si te sirve.
      </p>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-[#4c6668]">
        <span className="font-bold text-[#172f3b]">Prioridad para la decisión:</span>
        <span className="font-semibold text-[#943e34]">Alta · podría cambiar qué decides</span>
        <span aria-hidden="true" className="text-[#b5c7c4]">·</span>
        <span className="font-semibold text-[#80551c]">Media · conviene comprobar</span>
        <span aria-hidden="true" className="text-[#b5c7c4]">·</span>
        <span className="font-semibold text-[#2c6654]">Baja · aporta contexto</span>
      </div>

      <p className="mt-2 text-[13px] text-[#5c7270]">
        La prioridad es tu valoración, no una medida objetiva. El DAFO no predice el éxito ni cambia las cuentas: sirve para decidir qué preguntas investigar primero. Anota si cada punto es un dato o un supuesto.
      </p>

      <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {SWOT_META.map((meta) => (
          <article
            key={meta.part}
            className="print-avoid-break rounded-xl border border-[#dce7e3] bg-[#fbfdfc] p-4"
          >
            <div className="mb-3 flex items-start gap-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#e3f0eb] font-display text-sm font-extrabold text-[#246a61]">
                {meta.letter}
              </span>
              <div>
                <h3 className="text-base font-bold text-[#1f4245]">
                  {meta.title}{' '}
                  <span className="ml-1 text-xs font-medium text-[#647b83]">{meta.subtitle}</span>
                </h3>
                <p className="mt-0.5 text-[13px] text-[#5c7270]">{meta.prompt}</p>
              </div>
            </div>

            <div className="space-y-3">
              {swot[meta.part].map((item) => {
                const pStyle = PRIORITY_STYLES[item.priority];
                const sourceOpen = isPrinting || expandedSources[item.id] || item.source.trim().length > 0;
                return (
                  <div
                    key={item.id}
                    className={`print-avoid-break rounded-lg border p-3 transition-colors ${pStyle.card}`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className={`text-xs font-bold ${pStyle.label}`}>
                        Prioridad: {pStyle.tag}
                      </span>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(meta.part, item.id)}
                        aria-label={`Eliminar punto de ${meta.ariaLabel}`}
                        className="no-print -mr-1 -mt-1 inline-flex h-7 w-7 items-center justify-center rounded text-[#7c908c] transition-colors hover:bg-[#fff0ec] hover:text-[#a74d41]"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-[1fr_195px]">
                      <textarea
                        rows={2}
                        maxLength={500}
                        value={item.text}
                        onChange={(e) => onUpdateItem(meta.part, item.id, 'text', e.target.value)}
                        aria-label={`Punto de ${meta.ariaLabel}`}
                        placeholder="Anota una idea concreta; puede ser un dato o algo que aún supones."
                        className="w-full min-w-0 resize-y rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none focus:border-[#247e78] focus:ring-2 focus:ring-[#247e78]/15"
                      />

                      <label className="flex flex-col gap-1 text-xs font-semibold text-[#526b72]">
                        Importancia para la decisión
                        <select
                          value={item.priority}
                          onChange={(e) => onUpdateItem(meta.part, item.id, 'priority', e.target.value)}
                          className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-white px-2.5 py-2 text-[13px] text-[#172f3b] outline-none focus:border-[#247e78]"
                        >
                          <option value="high">Alta · podría cambiar qué decides</option>
                          <option value="medium">Media · conviene comprobar</option>
                          <option value="low">Baja · aporta contexto</option>
                        </select>
                      </label>
                    </div>

                    <div className="mt-2">
                      <button
                        type="button"
                        onClick={() => toggleSource(item.id)}
                        aria-expanded={sourceOpen}
                        className="no-print inline-flex items-center gap-1 text-xs font-semibold text-[#356b62] hover:underline"
                      >
                        {sourceOpen ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                        <span>¿Qué dato o señal respalda esto? (opcional)</span>
                      </button>

                      {sourceOpen && (
                        <label className="mt-2 flex flex-col gap-1 text-xs font-semibold text-[#526b72]">
                          Fuente, ejemplo o qué falta comprobar
                          <input
                            type="text"
                            maxLength={300}
                            value={item.source}
                            onChange={(e) => onUpdateItem(meta.part, item.id, 'source', e.target.value)}
                            placeholder="Conversación, observación, informe…"
                            className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-white px-3 py-1.5 text-[13px] text-[#172f3b] outline-none focus:border-[#247e78]"
                          />
                        </label>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => onAddItem(meta.part)}
              className="no-print mt-3 inline-flex items-center gap-1.5 rounded-lg border border-[#d4e1df] bg-white px-3 py-1.5 text-xs font-bold text-[#295b59] transition hover:border-[#76aaa2] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Añadir otro punto</span>
            </button>
          </article>
        ))}
      </div>

      <p className="mt-4 rounded-lg bg-[#f1f6f3] px-4 py-2.5 text-[13px] text-[#3f5e57]" aria-live="polite">
        {allTextItems.length > 0
          ? `${allTextItems.length} punto(s) anotado(s): ${counts.high} alta prioridad, ${counts.medium} prioridad media y ${counts.low} prioridad baja. La importancia la decides tú.`
          : 'Aún no has anotado puntos. Puedes dejar grupos vacíos.'}
      </p>
    </section>
  );
}
