import React from 'react';
import { CheckCircle2, AlertTriangle } from 'lucide-react';
import { CRITERION_META } from '../lib/screener';
import {
  AcceptanceCheckResult,
  CriterionKey,
  ExplainedError,
  ModelMetrics,
  ScreeningOutcome,
} from '../lib/types';

interface EvaluationViewProps {
  assistantMetrics: ModelMetrics;
  baselineMetrics: ModelMetrics;
  acceptanceChecks: AcceptanceCheckResult[];
  explainedErrors: ExplainedError[];
}

const MATRIX_LABELS: Record<ScreeningOutcome, string> = {
  candidato: 'Candidato',
  no_candidato: 'No candidato',
  revisar: 'Revisar',
};

function fmtPct(value: number): string {
  return `${(value * 100).toFixed(1)} %`;
}

export const EvaluationView: React.FC<EvaluationViewProps> = ({
  assistantMetrics,
  baselineMetrics,
  acceptanceChecks,
  explainedErrors,
}) => {
  const criterionKeys: CriterionKey[] = [
    'edad',
    'diagnostico',
    'hba1c',
    'embarazo',
    'renal',
    'insulina',
    'otro_estudio',
  ];

  return (
    <div className="space-y-8">
      {/* 1. Comparative Metrics Table (CA7) */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Métricas sobre Gold Standard (30 notas de etiquetas.csv)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Comparación entre el motor de reglas clínicas EST-01 y una regla simple por palabras clave.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-medium text-slate-500">
              <tr>
                <th className="py-3 px-4">Modelo</th>
                <th className="py-3 px-4 text-right">Exactitud global</th>
                <th className="py-3 px-4 text-right">Sensibilidad (Candidato)</th>
                <th className="py-3 px-4 text-right">Precisión (Candidato)</th>
                <th className="py-3 px-4 text-right">F1-Score (Candidato)</th>
                <th className="py-3 px-4 text-right">FN críticos (CA1)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              <tr>
                <td className="py-3.5 px-4 font-medium text-slate-900">{assistantMetrics.name}</td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#16A34A]">
                  {fmtPct(assistantMetrics.exactAccuracy)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#16A34A]">
                  {fmtPct(assistantMetrics.candidatoRecall)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900">
                  {fmtPct(assistantMetrics.candidatoPrecision)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-900">
                  {assistantMetrics.candidatoF1.toFixed(3)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#16A34A]">
                  {assistantMetrics.candidatoFalseNegativesAsNoCandidato} / 10
                </td>
              </tr>
              <tr className="bg-slate-50/40">
                <td className="py-3.5 px-4 font-medium text-slate-700">{baselineMetrics.name}</td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                  {fmtPct(baselineMetrics.exactAccuracy)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#DC2626]">
                  {fmtPct(baselineMetrics.candidatoRecall)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                  {fmtPct(baselineMetrics.candidatoPrecision)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-700">
                  {baselineMetrics.candidatoF1.toFixed(3)}
                </td>
                <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#DC2626]">
                  {baselineMetrics.candidatoFalseNegativesAsNoCandidato} / 10
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* 2. Confusion Matrices + Per-Criterion Accuracy */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[assistantMetrics, baselineMetrics].map((model) => (
          <section
            key={model.name}
            className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
          >
            <div>
              <h3 className="text-sm font-semibold text-slate-900">
                Matriz de confusión · {model.name}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Filas: etiqueta real (etiquetas.csv) · Columnas: predicción del modelo
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-center border-collapse text-xs">
                <thead>
                  <tr className="text-slate-500 border-b border-slate-200">
                    <th className="py-2 px-2 text-left font-medium">Real \ Predicho</th>
                    {model.confusionMatrix.labels.map((col) => (
                      <th key={col} className="py-2 px-2 font-medium">
                        {MATRIX_LABELS[col]}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {model.confusionMatrix.labels.map((rowLabel, rIdx) => (
                    <tr key={rowLabel}>
                      <td className="py-2.5 px-2 text-left font-medium text-slate-700">
                        {MATRIX_LABELS[rowLabel]}
                      </td>
                      {model.confusionMatrix.matrix[rIdx].map((cell, cIdx) => {
                        const isDiag = rIdx === cIdx;
                        const isCriticalFn = rIdx === 0 && cIdx === 1 && cell > 0;
                        return (
                          <td
                            key={`${rowLabel}-${cIdx}`}
                            className={`py-2.5 px-2 font-mono tabular-nums font-semibold ${
                              isCriticalFn
                                ? 'bg-red-50 text-[#DC2626]'
                                : isDiag
                                  ? 'bg-emerald-50/70 text-[#16A34A]'
                                  : 'text-slate-600'
                            }`}
                          >
                            {cell}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ))}
      </div>

      {/* 3. Per-Criterion Accuracy */}
      <section className="bg-white border border-slate-200 rounded-lg p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">
          Exactitud por criterio individual en etiquetas.csv (n = 30)
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
          {criterionKeys.map((key) => {
            const acc = assistantMetrics.perCriterionAccuracy[key] ?? 0;
            return (
              <div key={key} className="border border-slate-200 rounded-md p-3">
                <div className="text-xs text-slate-500 truncate" title={CRITERION_META[key].label}>
                  {CRITERION_META[key].label}
                </div>
                <div className="mt-1 text-lg font-semibold font-mono tabular-nums text-slate-900">
                  {fmtPct(acc)}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Acceptance Criteria Verification (CA1 - CA7) */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            Verificación automática de criterios de aceptación (CA1–CA7)
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Validados en tiempo real sobre las 60 notas clínicas y ejemplos_aceptacion.json.
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {acceptanceChecks.map((check) => (
            <div key={check.id} className="p-4 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                {check.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-[#16A34A] mt-0.5 shrink-0" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-[#DC2626] mt-0.5 shrink-0" />
                )}
                <div>
                  <div className="text-sm font-medium text-slate-900">
                    <span className="font-mono text-xs text-slate-500 mr-2">{check.id}</span>
                    {check.title}
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">{check.description}</p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span
                  className={`text-xs font-semibold ${
                    check.passed ? 'text-[#16A34A]' : 'text-[#DC2626]'
                  }`}
                >
                  {check.passed ? 'Cumple' : 'Falla'}
                </span>
                <div className="text-xs text-slate-500 mt-0.5">{check.detail}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. 3 Explained Errors (CA7) */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            3 errores explicados de la regla simple vs asistente EST-01
          </h2>
        </div>

        <div className="divide-y divide-slate-100">
          {explainedErrors.map((err) => (
            <div key={err.nota_id} className="p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-semibold text-slate-900">
                  <span className="font-mono mr-2">
                    {err.nota_id} · {err.paciente_id}
                  </span>
                  {err.errorType}
                </div>
                <div className="text-xs font-mono text-slate-600">
                  Real: <strong className="text-slate-900">{err.expected}</strong> · Regla simple:{' '}
                  <strong className="text-[#DC2626]">{err.baselinePredicted}</strong> · Asistente:{' '}
                  <strong className="text-[#16A34A]">{err.assistantPredicted}</strong>
                </div>
              </div>
              <p className="text-sm text-slate-700">{err.explanation}</p>
              {err.evidenceQuote && (
                <div className="text-xs font-mono text-slate-700 bg-slate-50 px-3 py-1.5 rounded border border-slate-200 inline-block">
                  Cita literal: “{err.evidenceQuote}”
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
