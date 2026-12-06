import { ChevronDown, ChevronRight, Plus, X } from 'lucide-react';
import type {
  InitiativeType,
  ObjectiveItem,
  ServiceModality,
  StudyForm,
  TransportRelevance,
} from '../types/study';

interface ScopeSectionProps {
  form: StudyForm;
  objectives: ObjectiveItem[];
  objectivesOpen: boolean;
  timingOpen: boolean;
  locationOpen: boolean;
  isPrinting: boolean;
  onToggleObjectives: () => void;
  onToggleTiming: () => void;
  onToggleLocation: () => void;
  onFieldChange: <K extends keyof StudyForm>(field: K, value: StudyForm[K]) => void;
  onAddObjective: () => void;
  onUpdateObjective: (id: string, field: 'goal' | 'action', value: string) => void;
  onRemoveObjective: (id: string) => void;
}

const inputCls =
  'w-full min-w-0 rounded-lg border border-[#d5e0df] bg-[#fbfdfc] px-3 py-2.5 text-[15px] text-[#172f3b] outline-none transition focus:border-[#247e78] focus:bg-white focus:ring-3 focus:ring-[#247e78]/15';

const labelCls = 'flex flex-col gap-1.5 text-[13px] font-semibold text-[#425c63]';

export function ScopeSection({
  form,
  objectives,
  objectivesOpen,
  timingOpen,
  locationOpen,
  isPrinting,
  onToggleObjectives,
  onToggleTiming,
  onToggleLocation,
  onFieldChange,
  onAddObjective,
  onUpdateObjective,
  onRemoveObjective,
}: ScopeSectionProps) {
  const showObjectives = isPrinting || objectivesOpen;
  const showTiming = isPrinting || timingOpen;
  const showLocation = isPrinting || locationOpen;

  return (
    <section
      id="scope"
      className="print-surface scroll-mt-20 rounded-2xl border border-[#dce6e4] bg-white p-6 sm:p-7 shadow-[0_4px_18px_rgba(23,52,60,0.04)]"
    >
      <div className="mb-5 flex items-start justify-between gap-4 border-b border-[#eaf0ee] pb-4">
        <div>
          <p className="text-xs font-bold tracking-wide text-[#247e78]">01 · Tu idea</p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#172f3b]">
            ¿Qué quieres hacer y para quién?
          </h2>
        </div>
        <span className="font-mono text-sm font-semibold text-[#78908a] tabular-nums">01</span>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className={labelCls}>
          Nombre del proyecto
          <input
            type="text"
            maxLength={100}
            value={form['project-name']}
            onChange={(e) => onFieldChange('project-name', e.target.value)}
            placeholder="Nombre de trabajo"
            className={inputCls}
          />
        </label>

        <label className={labelCls}>
          ¿Qué tipo de idea es?
          <select
            value={form['initiative-type']}
            onChange={(e) => onFieldChange('initiative-type', e.target.value as InitiativeType)}
            className={inputCls}
          >
            <option value="commercial">Un producto o servicio para vender</option>
            <option value="public">Un servicio público</option>
            <option value="social">Un proyecto social o comunitario</option>
            <option value="other">Otra / aún no lo sé</option>
          </select>
        </label>

        <label className={labelCls}>
          ¿En qué lugar?
          <input
            type="text"
            maxLength={120}
            value={form.geography}
            onChange={(e) => onFieldChange('geography', e.target.value)}
            placeholder="Municipio, barrio, país…"
            className={inputCls}
          />
        </label>

        <label className={labelCls}>
          ¿A quién quieres ayudar o vender?
          <input
            type="text"
            maxLength={180}
            value={form['target-group']}
            onChange={(e) => onFieldChange('target-group', e.target.value)}
            placeholder="Sé concreto: quiénes, dónde y en qué situación"
            className={inputCls}
          />
        </label>

        <label className={`${labelCls} sm:col-span-2`}>
          ¿Qué problema tiene esa gente?
          <textarea
            rows={3}
            maxLength={1000}
            value={form.problem}
            onChange={(e) => onFieldChange('problem', e.target.value)}
            placeholder="¿Qué dificultad concreta tiene hoy ese grupo? ¿Cómo sabes que existe?"
            className={`${inputCls} resize-y`}
          />
        </label>

        <label className={`${labelCls} sm:col-span-2`}>
          ¿Qué necesitas decidir?
          <textarea
            rows={2}
            maxLength={500}
            value={form['decision-question']}
            onChange={(e) => onFieldChange('decision-question', e.target.value)}
            placeholder="p. ej., ¿hacer un piloto en dos barrios este otoño?"
            className={`${inputCls} resize-y`}
          />
        </label>
      </div>

      {/* Objetivos */}
      <div className="mt-5 rounded-xl border border-[#dce8e4] bg-[#f8fbf9] p-4">
        <button
          type="button"
          onClick={onToggleObjectives}
          aria-expanded={showObjectives}
          className="flex w-full items-center gap-2 text-left text-sm font-bold text-[#285e56] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#247e78]"
        >
          {showObjectives ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronRight className="h-4 w-4 shrink-0" />}
          <span>Objetivos (opcional): qué quieres lograr y cómo</span>
        </button>

        {showObjectives && (
          <div className="mt-3 space-y-4 border-t border-[#e3ece9] pt-3">
            <p className="text-[13px] text-[#5c7270]">
              Empieza con un objetivo general y, si te ayuda, añade objetivos concretos con una acción para cada uno.
            </p>

            <label className={labelCls}>
              Objetivo general
              <textarea
                rows={2}
                maxLength={600}
                value={form['general-objective']}
                onChange={(e) => onFieldChange('general-objective', e.target.value)}
                placeholder="¿Qué cambio amplio quieres conseguir?"
                className="w-full min-w-0 resize-y rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none transition focus:border-[#247e78] focus:ring-3 focus:ring-[#247e78]/15"
              />
            </label>

            <div className="space-y-3">
              {objectives.map((obj, index) => (
                <article
                  key={obj.id}
                  className="print-avoid-break rounded-lg border border-[#dce7e3] bg-white p-4"
                >
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#2b6158]">
                      Objetivo concreto {index + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() => onRemoveObjective(obj.id)}
                      aria-label={`Eliminar objetivo ${index + 1}`}
                      className="no-print inline-flex h-8 w-8 items-center justify-center rounded-md text-[#7c908c] transition-colors hover:bg-[#fff0ec] hover:text-[#a74d41]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className={labelCls}>
                      Objetivo concreto
                      <textarea
                        rows={2}
                        maxLength={350}
                        value={obj.goal}
                        onChange={(e) => onUpdateObjective(obj.id, 'goal', e.target.value)}
                        placeholder="¿Qué quieres lograr? Mejor si puedes comprobarlo."
                        className="w-full min-w-0 resize-y rounded-lg border border-[#d5e0df] bg-[#fbfdfc] px-3 py-2 text-[14px] text-[#172f3b] outline-none transition focus:border-[#247e78] focus:bg-white"
                      />
                    </label>
                    <label className={labelCls}>
                      ¿Cómo intentarás lograrlo?
                      <textarea
                        rows={2}
                        maxLength={500}
                        value={obj.action}
                        onChange={(e) => onUpdateObjective(obj.id, 'action', e.target.value)}
                        placeholder="Primeras acciones, responsables o recursos (si lo sabes)"
                        className="w-full min-w-0 resize-y rounded-lg border border-[#d5e0df] bg-[#fbfdfc] px-3 py-2 text-[14px] text-[#172f3b] outline-none transition focus:border-[#247e78] focus:bg-white"
                      />
                    </label>
                  </div>
                </article>
              ))}
            </div>

            <button
              type="button"
              onClick={onAddObjective}
              className="no-print inline-flex items-center gap-1.5 rounded-lg border border-[#d4e1df] bg-white px-3.5 py-2 text-xs font-bold text-[#295b59] transition hover:border-[#76aaa2] whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Añadir otro objetivo concreto</span>
            </button>
          </div>
        )}
      </div>

      {/* Cuándo y cómo medir */}
      <div className="mt-3 rounded-xl border border-[#dce8e4] bg-[#f8fbf9] p-4">
        <button
          type="button"
          onClick={onToggleTiming}
          aria-expanded={showTiming}
          className="flex w-full items-center gap-2 text-left text-sm font-bold text-[#285e56] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#247e78]"
        >
          {showTiming ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronRight className="h-4 w-4 shrink-0" />}
          <span>Si quieres, añade cuándo y cómo medirías el resultado (opcional)</span>
        </button>

        {showTiming && (
          <div className="mt-3 grid grid-cols-1 gap-3 border-t border-[#e3ece9] pt-3 sm:grid-cols-3">
            <label className={labelCls}>
              ¿Para cuándo?
              <input
                type="text"
                maxLength={80}
                value={form.period}
                onChange={(e) => onFieldChange('period', e.target.value)}
                placeholder="Por ejemplo, en el primer año"
                className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none focus:border-[#247e78]"
              />
            </label>
            <label className={labelCls}>
              ¿Cómo sabrás si la idea ayuda?
              <input
                type="text"
                maxLength={120}
                value={form.outcome}
                onChange={(e) => onFieldChange('outcome', e.target.value)}
                placeholder="Por ejemplo, personas que completan el servicio"
                className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none focus:border-[#247e78]"
              />
            </label>
            <label className={labelCls}>
              Cómo contar el resultado
              <input
                type="text"
                maxLength={80}
                value={form['outcome-unit']}
                onChange={(e) => onFieldChange('outcome-unit', e.target.value)}
                placeholder="personas / mes, pedidos / año…"
                className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none focus:border-[#247e78]"
              />
            </label>
          </div>
        )}
      </div>

      {/* Lugar y transporte */}
      <div className="mt-3 rounded-xl border border-[#dce8e4] bg-[#f8fbf9] p-4">
        <button
          type="button"
          onClick={onToggleLocation}
          aria-expanded={showLocation}
          className="flex w-full items-center gap-2 text-left text-sm font-bold text-[#285e56] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#247e78]"
        >
          {showLocation ? <ChevronDown className="h-4 w-4 shrink-0" /> : <ChevronRight className="h-4 w-4 shrink-0" />}
          <span>¿El lugar o el transporte pueden dificultar el acceso? (opcional)</span>
        </button>

        {showLocation && (
          <div className="mt-3 space-y-3 border-t border-[#e3ece9] pt-3">
            <p className="text-[13px] text-[#5c7270]">
              El territorio sirve para situar el estudio. El transporte solo importa si puede impedir o facilitar que la gente llegue; no cambia los cálculos automáticamente.
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className={labelCls}>
                ¿Dónde se ofrecerá?
                <select
                  value={form['service-modality']}
                  onChange={(e) => onFieldChange('service-modality', e.target.value as ServiceModality)}
                  className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none focus:border-[#247e78]"
                >
                  <option value="fixed">En un lugar fijo</option>
                  <option value="mobile">En varios lugares / itinerante</option>
                  <option value="online">Por internet</option>
                  <option value="home">En casa de las personas</option>
                  <option value="distributed">En distintos puntos</option>
                  <option value="other">Otra / todavía no sé</option>
                </select>
              </label>

              <label className={labelCls}>
                Lugar o zona
                <input
                  type="text"
                  maxLength={180}
                  value={form['service-location']}
                  onChange={(e) => onFieldChange('service-location', e.target.value)}
                  placeholder="Zona aproximada; no pongas direcciones personales"
                  className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none focus:border-[#247e78]"
                />
              </label>

              <label className={labelCls}>
                ¿Importa el transporte para llegar?
                <select
                  value={form['transport-relevance']}
                  onChange={(e) => onFieldChange('transport-relevance', e.target.value as TransportRelevance)}
                  className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none focus:border-[#247e78]"
                >
                  <option value="unassessed">Aún no lo sé</option>
                  <option value="essential">Sí, es imprescindible</option>
                  <option value="important">Sí, bastante</option>
                  <option value="secondary">Poco</option>
                  <option value="none">No en este caso</option>
                </select>
              </label>

              <label className={labelCls}>
                ¿Qué hay cerca y cuánto se tarda?
                <input
                  type="text"
                  maxLength={250}
                  value={form['transport-access']}
                  onChange={(e) => onFieldChange('transport-access', e.target.value)}
                  placeholder="Bus, metro, a pie; tiempo y frecuencia"
                  className="w-full min-w-0 rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none focus:border-[#247e78]"
                />
              </label>

              <label className={`${labelCls} sm:col-span-2`}>
                ¿Hay barreras de horario o accesibilidad?
                <textarea
                  rows={2}
                  maxLength={500}
                  value={form['transport-evidence']}
                  onChange={(e) => onFieldChange('transport-evidence', e.target.value)}
                  placeholder="Si lo sabes, anota también de dónde viene la información"
                  className="w-full min-w-0 resize-y rounded-lg border border-[#d5e0df] bg-white px-3 py-2 text-[14px] text-[#172f3b] outline-none focus:border-[#247e78]"
                />
              </label>
            </div>
          </div>
        )}
      </div>

      <p className="mt-4 text-[13px] text-[#5c7270]">
        Define primero la decisión. El estudio no debe prometer más precisión que la evidencia disponible.
      </p>
    </section>
  );
}
