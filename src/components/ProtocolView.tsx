import React from 'react';
import { ACCEPTANCE_SPEC, CRITERIA_MARKDOWN, loadNorma231Maps } from '../lib/parsers';

export const ProtocolView: React.FC = () => {
  const { sexoMap, tipoIdMap } = loadNorma231Maps();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Criteria specification */}
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Protocolo ficticio EST-01 (criterios_EST-01.md)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Fecha de referencia del estudio: 16-12-2026 · Datos 100 % ficticios
          </p>
        </div>

        <pre className="text-xs sm:text-sm text-slate-700 whitespace-pre-wrap font-sans leading-relaxed bg-slate-50 p-4 rounded-md border border-slate-200">
          {CRITERIA_MARKDOWN}
        </pre>

        <div className="pt-2">
          <h3 className="text-sm font-semibold text-slate-900 mb-2">
            Especificación de ejemplos_aceptacion.json
          </h3>
          <pre className="text-xs font-mono text-slate-700 whitespace-pre-wrap bg-slate-50 p-4 rounded-md border border-slate-200">
            {JSON.stringify(ACCEPTANCE_SPEC, null, 2)}
          </pre>
        </div>
      </section>

      {/* Norma Técnica N°231 tables */}
      <section className="lg:col-span-5 bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
        <div className="p-5">
          <h2 className="text-base font-semibold text-slate-900">
            Estándares Norma Técnica N°231 (DEIS)
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Listas oficiales v1.0.0 utilizadas para codificar identificador, sexo biológico y CIE-10 E11.
          </p>
        </div>

        <div className="p-5">
          <h3 className="text-xs font-semibold text-slate-700 mb-3">
            Sexo biológico (sexo_biologico_v1.0.0.csv)
          </h3>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-1.5 font-medium">Código</th>
                <th className="py-1.5 font-medium">Valor oficial</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {Object.entries(sexoMap).map(([code, label]) => (
                <tr key={code}>
                  <td className="py-1.5 font-mono text-slate-900">{code}</td>
                  <td className="py-1.5 text-slate-700">{label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-5">
          <h3 className="text-xs font-semibold text-slate-700 mb-3">
            Tipo de identificador (tipo_identificador_v1.0.0.csv)
          </h3>
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-1.5 font-medium">Código</th>
                <th className="py-1.5 font-medium">Valor oficial</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {Object.entries(tipoIdMap).map(([code, label]) => (
                <tr key={code}>
                  <td className="py-1.5 font-mono text-slate-900">{code}</td>
                  <td className="py-1.5 text-slate-700">{label}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
