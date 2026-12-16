import React, { useMemo, useState } from 'react';
import { BarChart3, ClipboardList, Download, FileText, FlaskConical } from 'lucide-react';
import { EvaluationView } from './components/EvaluationView';
import { ProtocolView } from './components/ProtocolView';
import { SandboxView } from './components/SandboxView';
import { ScreeningTableView } from './components/ScreeningTableView';
import { loadClinicalNotes, loadGoldLabels } from './lib/parsers';
import { evaluatePipeline, screenClinicalNote } from './lib/screener';

type TabId = 'tamizaje' | 'evaluacion' | 'probador' | 'protocolo';

const NAV_ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'tamizaje', label: 'Tamizaje (60 notas)', icon: ClipboardList },
  { id: 'evaluacion', label: 'Métricas y CA1–CA7', icon: BarChart3 },
  { id: 'probador', label: 'Probar nota clínica', icon: FlaskConical },
  { id: 'protocolo', label: 'Protocolo y N°231', icon: FileText },
];

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('tamizaje');

  const { screenedNotes, evaluation } = useMemo(() => {
    const notes = loadClinicalNotes();
    const goldMap = loadGoldLabels();
    const screened = notes.map((note) => screenClinicalNote(note, goldMap[note.nota_id] ?? null));
    const evalResult = evaluatePipeline(screened);
    return { screenedNotes: screened, evaluation: evalResult };
  }, []);

  const handleExportJson = () => {
    // Export strictly de-identified outputs (CA3: zero PII in exported JSON)
    const payload = {
      estudio: 'EST-01',
      fecha_referencia: '2026-12-16',
      metricas_asistente: evaluation.assistantMetrics,
      metricas_regla_simple: evaluation.baselineMetrics,
      resultados: screenedNotes.map((s) => ({
        nota_id: s.note.nota_id,
        paciente_id: s.note.paciente_id,
        medico_id: s.note.medico_id,
        sexo_biologico_codigo: s.note.sexo_biologico_codigo,
        cie10: s.cie10Code,
        resultado: s.resultado,
        pii_redactado: s.deidentification.hadPii,
        aviso_medico: s.avisoMedico,
        aviso_palabras: s.avisoWordCount,
        criterios: Object.fromEntries(
          Object.entries(s.criteria).map(([k, v]) => [
            k,
            { estado: v.status, cita: v.cita, valor: v.extractedValue },
          ]),
        ),
      })),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'est01_resultados_anonimizados.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const activeNavLabel = NAV_ITEMS.find((n) => n.id === activeTab)?.label ?? 'Tamizaje';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F8FAFC] text-[#0F172A]">
      {/* Left Sidebar Navigation */}
      <aside className="w-full lg:w-64 bg-white border-b lg:border-b-0 lg:border-r border-slate-200 shrink-0 flex flex-col justify-between">
        <div>
          <div className="px-5 pt-2.5 pb-4 border-b border-slate-200">
            <img
              src="/assets/aistudio/logo-ucchristus2025_31fabb09.png"
              alt="UC CHRISTUS"
              className="w-44 h-auto object-contain object-left mb-2"
            />
            <div className="text-base font-bold tracking-tight text-slate-900 whitespace-nowrap">
              EST-01 · Preselección
            </div>
            <div className="text-xs text-slate-500 mt-0.5">
              Estudios clínicos · Datos ficticios
            </div>
          </div>

          <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2.5 px-3 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:block p-4 border-t border-slate-200 text-xs text-slate-500 space-y-1">
          <div>Fecha ref.: 16-12-2026</div>
          <div>Norma Técnica N°231 · CIE-10 E11</div>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar Contract: Breadcrumb on left, 1 primary action on right */}
        <header className="bg-white border-b border-slate-200 px-6 py-3.5 flex items-center justify-between gap-8">
          <div className="text-sm text-slate-600 flex items-center gap-2 whitespace-nowrap truncate">
            <span className="font-medium text-slate-900">EST-01</span>
            <span aria-hidden="true">/</span>
            <span>{activeNavLabel}</span>
          </div>

          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Exportar JSON seguro</span>
          </button>
        </header>

        <main className="flex-1 p-6 max-w-[1360px] w-full mx-auto">
          {activeTab === 'tamizaje' && <ScreeningTableView screenedNotes={screenedNotes} />}
          {activeTab === 'evaluacion' && (
            <EvaluationView
              assistantMetrics={evaluation.assistantMetrics}
              baselineMetrics={evaluation.baselineMetrics}
              acceptanceChecks={evaluation.acceptanceChecks}
              explainedErrors={evaluation.explainedErrors}
            />
          )}
          {activeTab === 'probador' && <SandboxView />}
          {activeTab === 'protocolo' && <ProtocolView />}
        </main>
      </div>
    </div>
  );
}

export default App;
