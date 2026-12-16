import React, { useMemo, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { CRITERION_META, screenClinicalNote } from '../lib/screener';
import { ClinicalNote, CriterionKey } from '../lib/types';

const SAMPLE_NOTES: { label: string; sexo: string; text: string }[] = [
  {
    label: 'Ejemplo candidato con PII',
    sexo: '2',
    text: 'Control ambulatorio del 10 de diciembre de 2026. Paciente mujer de 46 años. Antecedentes: Diabetes mellitus tipo 2 diagnosticada en marzo de 2022, hipertensión arterial. Exámenes: HbA1c 8,4 %. Función renal: VFG estimada 72 mL/min. Medicamentos: metformina 1000 mg cada 12 horas. Sin insulina. Test de embarazo negativo. No participa en otros estudios clínicos. Datos de contacto: Sofía Morales Díaz, teléfono +56 9 5550 1234, RUT 12.345.678-9.',
  },
  {
    label: 'Ejemplo por revisar (sin HbA1c)',
    sexo: '1',
    text: 'Control ambulatorio del 4 de diciembre de 2026. Paciente hombre de 61 años. Antecedentes: Diabetes mellitus tipo 2 diagnosticada en junio de 2021. Exámenes: glicemia en ayunas 162 mg/dL. Función renal: VFG estimada 84 mL/min. No usa insulina. No participa en otros estudios clínicos.',
  },
  {
    label: 'Ejemplo excluido (estudio reciente)',
    sexo: '1',
    text: 'Control ambulatorio del 1 de diciembre de 2026. Paciente hombre de 54 años. Antecedentes: Diabetes mellitus tipo 2 diagnosticada en abril de 2020. HbA1c 8,9 %. VFG estimada 78 mL/min. Sin insulina. Participó en un estudio que terminó en agosto de 2026.',
  },
];

export const SandboxView: React.FC = () => {
  const [text, setText] = useState(SAMPLE_NOTES[0].text);
  const [sexoCodigo, setSexoCodigo] = useState(SAMPLE_NOTES[0].sexo);
  const [pacienteId, setPacienteId] = useState('PAC-901');

  const result = useMemo(() => {
    const syntheticNote: ClinicalNote = {
      nota_id: 'NOTA-PRUEBA',
      paciente_id: pacienteId.trim() || 'PAC-901',
      tipo_identificador: '7',
      tipo_identificador_label: 'Número de Historia Clínica',
      sexo_biologico_codigo: sexoCodigo,
      sexo_biologico_label: sexoCodigo === '1' ? 'Hombre' : 'Mujer',
      medico_id: 'MED-01',
      texto: text,
    };
    return screenClinicalNote(syntheticNote, null);
  }, [text, sexoCodigo, pacienteId]);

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
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left: Editor */}
      <div className="xl:col-span-6 bg-white border border-slate-200 rounded-lg p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            Analizador interactivo de notas clínicas
          </h2>
          <div className="flex flex-wrap gap-2">
            {SAMPLE_NOTES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  setText(sample.text);
                  setSexoCodigo(sample.sexo);
                }}
                className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded transition-colors cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Código paciente (PAC-###)
            </label>
            <input
              type="text"
              value={pacienteId}
              onChange={(e) => setPacienteId(e.target.value)}
              className="w-full px-3 py-2 text-sm font-mono bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500/30"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">
              Sexo biológico (Norma N°231)
            </label>
            <select
              value={sexoCodigo}
              onChange={(e) => setSexoCodigo(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500/30"
            >
              <option value="1">1 · Hombre</option>
              <option value="2">2 · Mujer</option>
              <option value="3">3 · Intersexual</option>
              <option value="93">93 · No informado</option>
              <option value="99">99 · Desconocido</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">
            Texto libre de nota clínica (ficticia)
          </label>
          <textarea
            rows={8}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="w-full p-3 text-sm leading-relaxed bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:ring-2 focus:ring-sky-500/30"
          />
        </div>
      </div>

      {/* Right: Real-time Output */}
      <div className="xl:col-span-6 bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
        <div className="p-5 flex items-center justify-between gap-4">
          <div>
            <div className="text-xs text-slate-500">Resultado EST-01</div>
            <div
              className={`text-lg font-semibold mt-0.5 ${
                result.resultado === 'candidato'
                  ? 'text-[#16A34A]'
                  : result.resultado === 'revisar'
                    ? 'text-[#D97706]'
                    : 'text-[#DC2626]'
              }`}
            >
              {result.resultado === 'candidato'
                ? 'Posible candidato'
                : result.resultado === 'revisar'
                  ? 'Por revisar'
                  : 'No candidato'}
            </div>
          </div>
          <div className="text-right text-xs text-slate-500 font-mono tabular-nums">
            <div>{result.avisoWordCount} / 60 palabras</div>
            <div>{result.cie10Code ? `CIE-10 ${result.cie10Code}` : 'Sin CIE-10'}</div>
          </div>
        </div>

        <div className="p-5 bg-slate-50/70">
          <div className="text-xs font-semibold text-slate-700 mb-1.5">Aviso generado al médico</div>
          <p className="text-sm text-slate-800 leading-relaxed">{result.avisoMedico}</p>
        </div>

        <div className="p-5">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs font-semibold text-slate-700">Texto desidentificado</span>
            {result.deidentification.hadPii && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#16A34A]">
                <ShieldCheck className="w-3.5 h-3.5" />
                {result.deidentification.redactionCount} PII ocultados
              </span>
            )}
          </div>
          <p className="text-sm text-slate-700 leading-relaxed">
            {result.deidentification.redactedText}
          </p>
        </div>

        <div className="p-5">
          <div className="text-xs font-semibold text-slate-700 mb-3">Desglose de criterios</div>
          <div className="divide-y divide-slate-100">
            {criterionOrder.map((key) => {
              const c = result.criteria[key];
              return (
                <div key={key} className="py-2 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-900">{CRITERION_META[key].label}</span>
                    <span className="font-mono text-slate-700">{c.status}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{c.reason}</p>
                  {c.cita && (
                    <div className="mt-1 text-xs font-mono text-slate-700 bg-slate-50 px-2 py-1 rounded border border-slate-100">
                      “{c.cita}”
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
