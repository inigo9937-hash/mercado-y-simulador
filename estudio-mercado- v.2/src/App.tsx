import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, FolderOpen, Printer, RotateCcw, Save, ShieldCheck, FilePlus2 } from 'lucide-react';
import { AlternativesSection } from './components/AlternativesSection';
import { ConfirmDialog } from './components/ConfirmDialog';
import { DecisionSection } from './components/DecisionSection';
import { DemandSection } from './components/DemandSection';
import { EvidenceSection } from './components/EvidenceSection';
import { FieldworkSection } from './components/FieldworkSection';
import { ScopeSection } from './components/ScopeSection';
import { SwotSection } from './components/SwotSection';
import type {
  AlternativeItem,
  EvidenceItem,
  Recommendation,
  StudyData,
  StudyForm,
  SwotItem,
  SwotPart,
} from './types/study';
import {
  MAX_IMPORT_BYTES,
  STORAGE_KEY,
  buildExportSlug,
  computeDemand,
  createEmptyAlternative,
  createEmptyEvidence,
  createEmptyObjective,
  createEmptySwotItem,
  createInitialStudy,
  hasDecisionDetailsData,
  hasDemandData,
  hasLocationAccessData,
  hasTimingScopeData,
  hydrateStudy,
  serializeStudy,
} from './utils/studyHelpers';

interface StatusNotice {
  text: string;
  isError: boolean;
}

interface PendingConfirm {
  title: string;
  message: string;
  confirmLabel: string;
  action: () => void;
}

const SECTION_LINKS = [
  { href: '#scope', label: '1. Idea' },
  { href: '#swot', label: '2. DAFO' },
  { href: '#demand', label: '3. Demanda' },
  { href: '#alternatives', label: '4. Alternativas' },
  { href: '#evidence', label: '5. Evidencia' },
  { href: '#fieldwork', label: '6. Pruebas' },
  { href: '#decision', label: '7. Decisión' },
];

export default function App() {
  const [study, setStudy] = useState<StudyData>(() => createInitialStudy());
  const [isDirty, setIsDirty] = useState(false);
  const [isPrinting, setIsPrinting] = useState(false);

  // Disclosure states so restored/imported data opens automatically
  const [objectivesOpen, setObjectivesOpen] = useState(true);
  const [timingOpen, setTimingOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [demandOpen, setDemandOpen] = useState(false);
  const [decisionDetailsOpen, setDecisionDetailsOpen] = useState(false);

  const [status, setStatus] = useState<StatusNotice>({
    text: 'Sin guardado automático. Tus cambios permanecen en esta página hasta que los guardes o descargues.',
    isError: false,
  });
  const [pendingConfirm, setPendingConfirm] = useState<PendingConfirm | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const demand = useMemo(() => computeDemand(study.form), [study.form]);

  const behaviorCount = useMemo(
    () => study.evidence.filter((item) => item.kind === 'behavior' || item.kind === 'pilot').length,
    [study.evidence]
  );

  // Warn before closing or reloading tab if there are unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!isDirty) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [isDirty]);

  // Expand all optional sections during browser print / PDF export
  useEffect(() => {
    const onBeforePrint = () => setIsPrinting(true);
    const onAfterPrint = () => setIsPrinting(false);
    window.addEventListener('beforeprint', onBeforePrint);
    window.addEventListener('afterprint', onAfterPrint);
    return () => {
      window.removeEventListener('beforeprint', onBeforePrint);
      window.removeEventListener('afterprint', onAfterPrint);
    };
  }, []);

  const handlePrint = useCallback(() => {
    setIsPrinting(true);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.print();
        setIsPrinting(false);
      });
    });
  }, []);

  const applyHydratedStudy = useCallback((nextStudy: StudyData, statusMessage: string) => {
    setStudy(nextStudy);
    setObjectivesOpen(
      nextStudy.objectives.length > 0 || Boolean(nextStudy.form['general-objective'].trim())
    );
    setTimingOpen(hasTimingScopeData(nextStudy.form));
    setLocationOpen(hasLocationAccessData(nextStudy.form));
    setDemandOpen(hasDemandData(nextStudy.form));
    setDecisionDetailsOpen(hasDecisionDetailsData(nextStudy.form));
    setIsDirty(false);
    setStatus({ text: statusMessage, isError: false });
  }, []);

  // Form field updates
  const handleFieldChange = useCallback(<K extends keyof StudyForm>(field: K, value: StudyForm[K]) => {
    setStudy((prev) => ({
      ...prev,
      form: {
        ...prev.form,
        [field]: value,
      },
    }));
    setIsDirty(true);
  }, []);

  const handleRecommendationChange = useCallback((value: Recommendation) => {
    setStudy((prev) => ({ ...prev, recommendation: value }));
    setIsDirty(true);
  }, []);

  // Objectives handlers
  const handleAddObjective = useCallback(() => {
    setStudy((prev) => ({
      ...prev,
      objectives: [...prev.objectives, createEmptyObjective()],
    }));
    setIsDirty(true);
  }, []);

  const handleUpdateObjective = useCallback((id: string, field: 'goal' | 'action', value: string) => {
    setStudy((prev) => ({
      ...prev,
      objectives: prev.objectives.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    }));
    setIsDirty(true);
  }, []);

  const handleRemoveObjective = useCallback((id: string) => {
    setStudy((prev) => ({
      ...prev,
      objectives: prev.objectives.filter((item) => item.id !== id),
    }));
    setIsDirty(true);
  }, []);

  // SWOT handlers
  const handleAddSwotItem = useCallback((part: SwotPart) => {
    setStudy((prev) => ({
      ...prev,
      swot: {
        ...prev.swot,
        [part]: [...prev.swot[part], createEmptySwotItem('medium')],
      },
    }));
    setIsDirty(true);
  }, []);

  const handleUpdateSwotItem = useCallback(
    (part: SwotPart, id: string, field: keyof Omit<SwotItem, 'id'>, value: string) => {
      setStudy((prev) => ({
        ...prev,
        swot: {
          ...prev.swot,
          [part]: prev.swot[part].map((item) =>
            item.id === id ? { ...item, [field]: value } : item
          ),
        },
      }));
      setIsDirty(true);
    },
    []
  );

  const handleRemoveSwotItem = useCallback((part: SwotPart, id: string) => {
    setStudy((prev) => ({
      ...prev,
      swot: {
        ...prev.swot,
        [part]: prev.swot[part].filter((item) => item.id !== id),
      },
    }));
    setIsDirty(true);
  }, []);

  // Alternatives handlers
  const handleAddAlternative = useCallback(() => {
    setStudy((prev) => ({
      ...prev,
      alternatives: [...prev.alternatives, createEmptyAlternative()],
    }));
    setIsDirty(true);
  }, []);

  const handleUpdateAlternative = useCallback(
    (id: string, field: keyof Omit<AlternativeItem, 'id'>, value: string) => {
      setStudy((prev) => ({
        ...prev,
        alternatives: prev.alternatives.map((item) =>
          item.id === id ? { ...item, [field]: value } : item
        ),
      }));
      setIsDirty(true);
    },
    []
  );

  const handleRemoveAlternative = useCallback((id: string) => {
    setStudy((prev) => ({
      ...prev,
      alternatives: prev.alternatives.filter((item) => item.id !== id),
    }));
    setIsDirty(true);
  }, []);

  // Evidence handlers
  const handleAddEvidence = useCallback(() => {
    setStudy((prev) => ({
      ...prev,
      evidence: [...prev.evidence, createEmptyEvidence()],
    }));
    setIsDirty(true);
  }, []);

  const handleUpdateEvidence = useCallback(
    (id: string, field: keyof Omit<EvidenceItem, 'id'>, value: string) => {
      setStudy((prev) => ({
        ...prev,
        evidence: prev.evidence.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
      }));
      setIsDirty(true);
    },
    []
  );

  const handleRemoveEvidence = useCallback((id: string) => {
    setStudy((prev) => ({
      ...prev,
      evidence: prev.evidence.filter((item) => item.id !== id),
    }));
    setIsDirty(true);
  }, []);

  // Persistence: Save to localStorage
  const performSaveLocal = useCallback(() => {
    try {
      const payload = serializeStudy(study);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      setIsDirty(false);
      setStatus({
        text: 'Estudio guardado solo en el almacenamiento local de este navegador.',
        isError: false,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'almacenamiento no disponible';
      setStatus({ text: `No se pudo guardar: ${message}`, isError: true });
    }
  }, [study]);

  const handleSaveLocal = useCallback(() => {
    try {
      const existing = localStorage.getItem(STORAGE_KEY);
      if (existing) {
        const parsed = JSON.parse(existing) as { form?: Record<string, string> };
        const savedName = parsed?.form?.['project-name']?.trim();
        const currentName = study.form['project-name'].trim();
        if (savedName && currentName && savedName !== currentName) {
          setPendingConfirm({
            title: 'Sobrescribir estudio guardado',
            message: `Ya hay un borrador guardado («${savedName}») en este navegador. ¿Quieres reemplazarlo con «${currentName}»?`,
            confirmLabel: 'Sí, guardar aquí',
            action: () => {
              setPendingConfirm(null);
              performSaveLocal();
            },
          });
          return;
        }
      }
      performSaveLocal();
    } catch {
      performSaveLocal();
    }
  }, [performSaveLocal, study.form]);

  // Persistence: Restore from localStorage
  const handleRestoreLocal = useCallback(() => {
    try {
      const text = localStorage.getItem(STORAGE_KEY);
      if (!text) {
        setStatus({ text: 'No hay un estudio guardado en este navegador.', isError: true });
        return;
      }
      const parsed = hydrateStudy(JSON.parse(text));
      setPendingConfirm({
        title: 'Recuperar estudio guardado',
        message: 'Restaurar sustituirá el borrador actual en pantalla. ¿Quieres continuar?',
        confirmLabel: 'Recuperar guardado',
        action: () => {
          setPendingConfirm(null);
          applyHydratedStudy(parsed, 'Estudio restaurado localmente.');
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'formato incompatible';
      setStatus({ text: `No se pudo restaurar: ${message}`, isError: true });
    }
  }, [applyHydratedStudy]);

  // Persistence: Export JSON
  const handleExportJson = useCallback(() => {
    const data = serializeStudy(study);
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = buildExportSlug(data.form['project-name'] || 'estudio');
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setIsDirty(false);
    setStatus({
      text: 'Copia JSON descargada en este dispositivo; no se ha enviado a ningún servidor.',
      isError: false,
    });
  }, [study]);

  // Persistence: Import JSON
  const handleImportClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      event.target.value = '';
      if (!file) return;

      try {
        if (file.size > MAX_IMPORT_BYTES) {
          throw new Error('El límite del archivo es 2 MB.');
        }
        const parsed = hydrateStudy(JSON.parse(await file.text()));
        setPendingConfirm({
          title: 'Abrir copia desde archivo',
          message:
            'Importar sustituirá el borrador actual. El archivo se procesa localmente en tu navegador. ¿Continuar?',
          confirmLabel: 'Abrir copia',
          action: () => {
            setPendingConfirm(null);
            applyHydratedStudy(parsed, 'Estudio importado localmente; no se ha subido a ningún servidor.');
          },
        });
      } catch (error) {
        const message = error instanceof Error ? error.message : 'archivo no válido';
        setStatus({ text: `No se pudo importar: ${message}`, isError: true });
      }
    },
    [applyHydratedStudy]
  );

  // Reset draft
  const handleResetStudy = useCallback(() => {
    setPendingConfirm({
      title: 'Empezar un estudio en blanco',
      message:
        'Se limpiará el borrador actual en pantalla (la copia guardada en el navegador no se borra hasta que pulses Guardar aquí). ¿Continuar?',
      confirmLabel: 'Nuevo borrador',
      action: () => {
        setPendingConfirm(null);
        applyHydratedStudy(createInitialStudy(), 'Nuevo borrador listo.');
      },
    });
  }, [applyHydratedStudy]);

  return (
    <div className="min-h-screen bg-[#f3f6f5] text-[#172f3b]">
      {/* Top Bar (3-zone contract) */}
      <header className="no-print sticky top-0 z-30 border-b border-[#dce6e4] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1160px] items-center justify-between gap-8 px-4 py-3 sm:px-6">
          <a
            href="#scope"
            className="font-display text-sm font-extrabold tracking-tight text-[#172f3b] whitespace-nowrap shrink-0"
          >
            Estudio de mercado y necesidades
          </a>

          <nav
            aria-label="Secciones del estudio"
            className="hidden items-center gap-5 text-[13px] font-medium text-[#4a6668] lg:flex"
          >
            {SECTION_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="transition-colors hover:text-[#195e5a] hover:underline hover:underline-offset-4 whitespace-nowrap shrink-0"
              >
                {item.label}
              </a>
            ))}
          </nav>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#195e5a] px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-[#144c49] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#247e78] whitespace-nowrap shrink-0"
          >
            <Printer className="h-3.5 w-3.5" />
            <span>Imprimir / PDF</span>
          </button>
        </div>
      </header>

      {/* Hero intro */}
      <div className="bg-[radial-gradient(circle_at_84%_4%,rgba(194,225,128,0.18),transparent_28%),linear-gradient(128deg,#132f3d,#1a5260_70%,#27766e)] py-10 text-white print:bg-white print:py-4 print:text-[#172f3b]">
        <div className="mx-auto max-w-[1160px] px-4 sm:px-6">
          <p className="text-xs font-bold tracking-wider text-[#c7e37e] print:text-[#195e5a]">
            Una guía sencilla, paso a paso · fase previa al lanzamiento
          </p>
          <h1 className="mt-2 max-w-2xl text-3xl font-extrabold leading-[1.06] tracking-tight text-balance sm:text-5xl">
            Conoce a las personas{' '}
            <span className="text-[#c7e37e] print:text-[#195e5a]">antes de empezar</span>
          </h1>
          <p className="no-print mt-3 max-w-2xl text-base leading-relaxed text-[#e3efeb]">
            Aclara a quién quieres ayudar o vender, cómo resuelve hoy su problema y qué puedes probar en pequeño. No hace falta ser economista ni tener todos los datos desde el principio.
          </p>
          <p className="no-print mt-4 text-xs font-medium text-[#d1e5dd]">
            DAFO y prioridades <span aria-hidden="true">·</span> Personas y alternativas{' '}
            <span aria-hidden="true">·</span> Decisión documentada
          </p>
        </div>
      </div>

      <main className="mx-auto max-w-[1160px] space-y-5 px-4 py-6 sm:px-6">
        {/* Principle & Privacy notices */}
        <div className="no-print grid grid-cols-1 gap-3 lg:grid-cols-2">
          <div className="rounded-xl border border-[#ead9a7] bg-[#fff8e7] px-4 py-3 text-[13px] leading-relaxed text-[#6b5528]">
            <strong className="font-bold text-[#493e22]">No tienes que rellenarlo todo ahora.</strong>{' '}
            Empieza por contar la idea y las personas a las que quieres llegar. Las cifras son opcionales; la herramienta no predice el éxito.
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-[#d1e5dd] bg-[#eaf4f1] px-4 py-3 text-[13px] leading-relaxed text-[#4b625c]">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#195e5a]" />
            <div>
              <strong className="font-bold text-[#172f3b]">Privado por defecto · sin cuenta</strong>
              <p className="mt-0.5 text-xs text-[#546b65]">
                El borrador permanece en esta página y solo se guarda en este dispositivo o se exporta cuando lo pides. No consulta fuentes externas automáticamente; el archivo JSON exportado no lleva contraseña.
              </p>
            </div>
          </div>
        </div>

        {/* Save / Export Toolbar */}
        <section
          aria-label="Guardar y exportar estudio"
          className="no-print rounded-2xl border border-[#dce6e4] bg-white p-4 sm:p-5"
        >
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-sm font-bold text-[#172f3b]">Tu estudio</h2>
              <p className="text-xs text-[#5c7270]">
                Guardar en este dispositivo, descargar una copia en JSON o imprimir en PDF.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleSaveLocal}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#195e5a] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#144c49] whitespace-nowrap shrink-0"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Guardar aquí</span>
              </button>

              <button
                type="button"
                onClick={handleRestoreLocal}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4e1df] bg-[#f4f8f7] px-3.5 py-2 text-xs font-bold text-[#295b59] transition hover:border-[#76aaa2] whitespace-nowrap shrink-0"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Recuperar guardado</span>
              </button>

              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4e1df] bg-[#f4f8f7] px-3.5 py-2 text-xs font-bold text-[#295b59] transition hover:border-[#76aaa2] whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Descargar copia</span>
              </button>

              <button
                type="button"
                onClick={handleImportClick}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#d4e1df] bg-[#f4f8f7] px-3.5 py-2 text-xs font-bold text-[#295b59] transition hover:border-[#76aaa2] whitespace-nowrap shrink-0"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                <span>Abrir copia</span>
              </button>

              <button
                type="button"
                onClick={handleResetStudy}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#e3e9e7] bg-white px-3 py-2 text-xs font-semibold text-[#5b716e] transition hover:border-[#b7cac6] hover:text-[#172f3b] whitespace-nowrap shrink-0"
              >
                <FilePlus2 className="h-3.5 w-3.5" />
                <span>Nuevo borrador</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>
          </div>

          <p
            aria-live="polite"
            className={`mt-3 rounded-lg px-3 py-2 text-xs font-medium ${
              status.isError ? 'bg-[#fff0ec] text-[#993f33]' : 'bg-[#f3f7f5] text-[#4b6661]'
            }`}
          >
            {status.text}
            {isDirty ? ' · Hay cambios sin guardar en esta sesión.' : ''}
          </p>
        </section>

        {/* Mobile/tablet quick section bar */}
        <nav
          aria-label="Índice rápido"
          className="no-print flex gap-2 overflow-x-auto pb-1 lg:hidden"
        >
          {SECTION_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="rounded-lg border border-[#dce6e4] bg-white px-3 py-2 text-xs font-bold text-[#35635d] transition hover:border-[#72a79f] whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* 7 Study Sections */}
        <ScopeSection
          form={study.form}
          objectives={study.objectives}
          objectivesOpen={objectivesOpen}
          timingOpen={timingOpen}
          locationOpen={locationOpen}
          isPrinting={isPrinting}
          onToggleObjectives={() => setObjectivesOpen((v) => !v)}
          onToggleTiming={() => setTimingOpen((v) => !v)}
          onToggleLocation={() => setLocationOpen((v) => !v)}
          onFieldChange={handleFieldChange}
          onAddObjective={handleAddObjective}
          onUpdateObjective={handleUpdateObjective}
          onRemoveObjective={handleRemoveObjective}
        />

        <SwotSection
          swot={study.swot}
          isPrinting={isPrinting}
          onAddItem={handleAddSwotItem}
          onUpdateItem={handleUpdateSwotItem}
          onRemoveItem={handleRemoveSwotItem}
        />

        <DemandSection
          form={study.form}
          demand={demand}
          demandOpen={demandOpen}
          isPrinting={isPrinting}
          onToggleDemand={() => setDemandOpen((v) => !v)}
          onFieldChange={handleFieldChange}
        />

        <AlternativesSection
          alternatives={study.alternatives}
          isPrinting={isPrinting}
          onAdd={handleAddAlternative}
          onUpdate={handleUpdateAlternative}
          onRemove={handleRemoveAlternative}
        />

        <EvidenceSection
          evidence={study.evidence}
          behaviorCount={behaviorCount}
          isPrinting={isPrinting}
          onAdd={handleAddEvidence}
          onUpdate={handleUpdateEvidence}
          onRemove={handleRemoveEvidence}
        />

        <FieldworkSection
          form={study.form}
          isPrinting={isPrinting}
          onFieldChange={handleFieldChange}
        />

        <DecisionSection
          form={study.form}
          recommendation={study.recommendation}
          demand={demand}
          evidenceCount={study.evidence.length}
          behaviorCount={behaviorCount}
          detailsOpen={decisionDetailsOpen}
          isPrinting={isPrinting}
          onToggleDetails={() => setDecisionDetailsOpen((v) => !v)}
          onRecommendationChange={handleRecommendationChange}
          onFieldChange={handleFieldChange}
        />

        <footer className="flex flex-wrap items-center justify-between gap-3 py-4 text-xs text-[#6e7e7b]">
          <span>Estudio de mercado y necesidades · herramienta local</span>
          <span>Los datos permanecen en tu navegador salvo que descargues una copia.</span>
        </footer>
      </main>

      <ConfirmDialog
        open={pendingConfirm !== null}
        title={pendingConfirm?.title ?? ''}
        message={pendingConfirm?.message ?? ''}
        confirmLabel={pendingConfirm?.confirmLabel ?? 'Continuar'}
        onConfirm={() => pendingConfirm?.action()}
        onCancel={() => setPendingConfirm(null)}
      />
    </div>
  );
}
