import React, { useMemo, useState } from 'react';
import { Check, Copy, Search, ShieldCheck } from 'lucide-react';
import { CRITERION_META } from '../lib/screener';
import { CriterionKey, CriterionStatus, ScreenedNote, ScreeningOutcome } from '../lib/types';

interface ScreeningTableViewProps {
  screenedNotes: ScreenedNote[];
}

type OutcomeFilter = 'all' | ScreeningOutcome;

const OUTCOME_LABELS: Record<ScreeningOutcome, string> = {
  candidato: 'Candidato',
  revisar: 'Por revisar',
  no_candidato: 'No candidato',
};

const OUTCOME_TEXT_COLOR: Record<ScreeningOutcome, string> = {
  candidato: 'text-[#16A34A]',
  revisar: 'text-[#D97706]',
  no_candidato: 'text-[#DC2626]',
};

const STATUS_LABELS: Record<CriterionStatus, string> = {
  cumple: 'Cumple',
  no_cumple: 'No cumple',
  sin_info: 'Sin info',
  no_aplica: 'No aplica',
};

function criterionStatusClass(status: CriterionStatus, category: 'inclusion' | 'exclusion'): string {
  if (status === 'no_aplica') return 'text-slate-500';
  if (status === 'sin_info') return 'text-[#D97706]';
  if (category === 'inclusion') {
    return status === 'cumple' ? 'text-[#16A34A]' : 'text-[#DC2626]';
  }
  // Exclusion: cumple means excluded (bad), no_cumple means cleared (good)
  return status === 'no_cumple' ? 'text-[#16A34A]' : 'text-[#DC2626]';
}

export const ScreeningTableView: React.FC<ScreeningTableViewProps> = ({ screenedNotes }) => {
  const [search, setSearch] = useState('');
  const [outcomeFilter, setOutcomeFilter] = useState<OutcomeFilter>('all');
  const [onlyGold, setOnlyGold] = useState(false);
  const [onlyPii, setOnlyPii] = useState(false);
  const [selectedId, setSelectedId] = useState<string>(screenedNotes[0]?.note.nota_id ?? 'NOTA-001');
  const [copiedAlert, setCopiedAlert] = useState(false);

  const counts = useMemo(() => {
    let candidato = 0;
    let revisar = 0;
    let noCandidato = 0;
    let withPii = 0;
    for (const item of screenedNotes) {
      if (item.resultado === 'candidato') candidato += 1;
      else if (item.resultado === 'revisar') revisar += 1;
      else noCandidato += 1;
      if (item.deidentification.hadPii) withPii += 1;
    }
    return { candidato, revisar, noCandidato, withPii };
  }, [screenedNotes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return screenedNotes.filter((item) => {
      if (outcomeFilter !== 'all' && item.resultado !== outcomeFilter) return false;
      if (onlyGold && item.goldLabel === null) return false;
      if (onlyPii && !item.deidentification.hadPii) return false;
      if (!q) return true;
      return (
        item.note.nota_id.toLowerCase().includes(q) ||
        item.note.paciente_id.toLowerCase().includes(q) ||
        item.note.medico_id.toLowerCase().includes(q) ||
        item.deidentification.redactedText.toLowerCase().includes(q)
      );
    });
  }, [screenedNotes, search, outcomeFilter, onlyGold, onlyPii]);

  const selected = useMemo(
    () =>
      filteredNotes.find((item) => item.note.nota_id === selectedId) ??
      filteredNotes[0] ??
      screenedNotes[0] ??
      null,
    [filteredNotes, selectedId, screenedNotes],
  );

  const handleCopyAlert = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedAlert(true);
      setTimeout(() => setCopiedAlert(false), 1800);
    } catch {
      // Clipboard may be restricted in some frames
    }
  };

  const criterionOrder: CriterionKey[] = [
    'edad',
    'diagnostico',
    'hba1c',
    'embarazo',
    'renal',
    'insulina',
    'otro_estudio',
  ];

  return (
    <div className="space-y-6">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-slate-200 rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">Notas clínicas procesadas</div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {screenedNotes.length}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">30 con etiqueta · 30 sin etiqueta</div>
        </div>
        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">Posibles candidatos</div>
          <div className="mt-1 text-2xl font-semibold text-[#16A34A] font-mono tabular-nums">
            {counts.candidato}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">Cumplen 3 inclusiones y 0 exclusiones</div>
        </div>
        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">Casos por revisar</div>
          <div className="mt-1 text-2xl font-semibold text-[#D97706] font-mono tabular-nums">
            {counts.revisar}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">Falta dato sin causal de descarte</div>
        </div>
        <div className="p-4">
          <div className="text-xs font-medium text-slate-500">PII desidentificado</div>
          <div className="mt-1 text-2xl font-semibold text-slate-900 font-mono tabular-nums">
            {counts.withPii}
          </div>
          <div className="mt-0.5 text-xs text-slate-500">
            {counts.noCandidato} no candidatos descartados
          </div>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 bg-white border border-slate-200 rounded-lg p-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-md">
            {(
              [
                { id: 'all', label: `Todas (${screenedNotes.length})` },
                { id: 'candidato', label: `Candidatos (${counts.candidato})` },
                { id: 'revisar', label: `Revisar (${counts.revisar})` },
                { id: 'no_candidato', label: `No candidatos (${counts.noCandidato})` },
              ] as { id: OutcomeFilter; label: string }[]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setOutcomeFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  outcomeFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setOnlyGold((v) => !v)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              onlyGold
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Solo Gold Standard (30)
          </button>

          <button
            type="button"
            onClick={() => setOnlyPii((v) => !v)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              onlyPii
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            Con PII ocultado ({counts.withPii})
          </button>
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar NOTA, PAC, MED o texto..."
            className="w-full pl-9 pr-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500/30 focus:border-sky-600"
          />
        </div>
      </div>

      {/* Main Split Workspace: Data Grid + Clinical Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: High-Density Table */}
        <div className="xl:col-span-7 bg-white border border-slate-200 rounded-lg overflow-hidden">
          <div className="overflow-x-auto max-h-[680px] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-50 border-b border-slate-200 sticky top-0 z-10">
                <tr className="text-xs font-medium text-slate-500">
                  <th className="py-2.5 px-3">Nota</th>
                  <th className="py-2.5 px-3">Paciente</th>
                  <th className="py-2.5 px-3">Edad</th>
                  <th className="py-2.5 px-3">HbA1c</th>
                  <th className="py-2.5 px-3">VFG</th>
                  <th className="py-2.5 px-3">Resultado</th>
                  <th className="py-2.5 px-3 text-right">Gold</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredNotes.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-500">
                      <div>No hay notas clínicas que coincidan con los filtros activos.</div>
                      <button
                        type="button"
                        onClick={() => {
                          setSearch('');
                          setOutcomeFilter('all');
                          setOnlyGold(false);
                          setOnlyPii(false);
                        }}
                        className="mt-3 px-4 py-2 text-xs font-medium text-slate-700 border border-slate-200 rounded-md hover:bg-slate-50 cursor-pointer"
                      >
                        Restablecer filtros
                      </button>
                    </td>
                  </tr>
                ) : (
                  filteredNotes.map((item) => {
                    const isSelected = selected?.note.nota_id === item.note.nota_id;
                    return (
                      <tr
                        key={item.note.nota_id}
                        onClick={() => setSelectedId(item.note.nota_id)}
                        className={`h-10 cursor-pointer transition-colors ${
                          isSelected ? 'bg-sky-50/80' : 'hover:bg-slate-50'
                        }`}
                      >
                        <td className="py-2 px-3 font-mono text-xs font-medium text-slate-900 whitespace-nowrap">
                          {item.note.nota_id}
                        </td>
                        <td className="py-2 px-3 whitespace-nowrap">
                          <span className="font-mono text-xs text-slate-700">
                            {item.note.paciente_id}
                          </span>
                          {item.deidentification.hadPii && (
                            <span className="ml-2 text-[11px] text-slate-500">· PII</span>
                          )}
                        </td>
                        <td className="py-2 px-3 text-xs text-slate-700 font-mono tabular-nums whitespace-nowrap">
                          {item.criteria.edad.extractedValue?.replace(' años', 'a') ?? '—'}
                        </td>
                        <td className="py-2 px-3 text-xs text-slate-700 font-mono tabular-nums whitespace-nowrap">
                          {item.criteria.hba1c.extractedValue ?? 'Sin info'}
                        </td>
                        <td className="py-2 px-3 text-xs text-slate-700 font-mono tabular-nums whitespace-nowrap">
                          {item.criteria.renal.extractedValue?.replace(' mL/min', '') ?? 'Sin info'}
                        </td>
                        <td
                          className={`py-2 px-3 text-xs font-medium whitespace-nowrap ${
                            OUTCOME_TEXT_COLOR[item.resultado]
                          }`}
                        >
                          {OUTCOME_LABELS[item.resultado]}
                        </td>
                        <td className="py-2 px-3 text-right text-xs font-mono whitespace-nowrap">
                          {item.goldLabel ? (
                            <span
                              className={
                                item.matchesGold ? 'text-[#16A34A]' : 'text-[#DC2626] font-semibold'
                              }
                            >
                              {item.goldLabel.resultado}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Clinical Inspector */}
        {selected && (
          <div className="xl:col-span-5 bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
            {/* Inspector Header */}
            <div className="p-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 font-mono">
                    {selected.note.nota_id} · {selected.note.paciente_id}
                  </h2>
                  <div className="mt-1 text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span>{selected.note.tipo_identificador_label} ({selected.note.tipo_identificador})</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {selected.note.sexo_biologico_label} ({selected.note.sexo_biologico_codigo})
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>Médico {selected.note.medico_id}</span>
                    {selected.cie10Code && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>CIE-10 {selected.cie10Code}</span>
                      </>
                    )}
                  </div>
                </div>
                <div
                  className={`text-sm font-semibold whitespace-nowrap ${
                    OUTCOME_TEXT_COLOR[selected.resultado]
                  }`}
                >
                  {OUTCOME_LABELS[selected.resultado]}
                </div>
              </div>
            </div>

            {/* Physician Alert (<= 60 words, anonymized) */}
            <div className="p-5 bg-slate-50/70">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-slate-700">
                  Aviso al médico (máx. 60 palabras)
                </span>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono tabular-nums text-slate-500">
                    {selected.avisoWordCount} / 60 palabras
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopyAlert(selected.avisoMedico)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 hover:text-sky-900 cursor-pointer"
                  >
                    {copiedAlert ? (
                      <>
                        <Check className="w-3.5 h-3.5" /> Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" /> Copiar
                      </>
                    )}
                  </button>
                </div>
              </div>
              <p className="text-sm text-slate-800 leading-relaxed">{selected.avisoMedico}</p>
            </div>

            {/* De-identified Note Text */}
            <div className="p-5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-xs font-semibold text-slate-700">
                  Nota clínica desidentificada
                </span>
                {selected.deidentification.hadPii ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#16A34A]">
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {selected.deidentification.redactionCount} elementos PII ocultados
                  </span>
                ) : (
                  <span className="text-xs text-slate-500">Sin datos personales detectados</span>
                )}
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                {selected.deidentification.redactedText}
              </p>
            </div>

            {/* 7 Criteria Breakdown with Literal Citations */}
            <div className="p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-700">
                  Evaluación de criterios EST-01 y citas literales
                </span>
                {selected.goldLabel && (
                  <span className="text-xs text-slate-500">
                    Gold: <strong className="font-mono text-slate-800">{selected.goldLabel.resultado}</strong>
                  </span>
                )}
              </div>

              <div className="divide-y divide-slate-100">
                {criterionOrder.map((key) => {
                  const c = selected.criteria[key];
                  const goldStatus = selected.goldLabel?.[key];
                  return (
                    <div key={key} className="py-2.5 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-xs font-medium text-slate-900">
                          {CRITERION_META[key].label}
                          <span className="ml-1.5 text-slate-400 font-normal">
                            · {c.category === 'inclusion' ? 'Inclusión' : 'Exclusión'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`text-xs font-semibold ${criterionStatusClass(
                              c.status,
                              c.category,
                            )}`}
                          >
                            {STATUS_LABELS[c.status]}
                          </span>
                          {goldStatus && (
                            <span className="text-[11px] font-mono text-slate-400">
                              (oro: {goldStatus})
                            </span>
                          )}
                        </div>
                      </div>
                      <p className="mt-1 text-xs text-slate-600">{c.reason}</p>
                      {c.cita && (
                        <div className="mt-1 text-xs font-mono text-slate-700 bg-slate-50 px-2.5 py-1 rounded border border-slate-100">
                          “{c.cita}”
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
