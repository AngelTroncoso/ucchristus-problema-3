import notasCsvRaw from '../data/notas_clinicas.csv?raw';
import etiquetasCsvRaw from '../data/etiquetas.csv?raw';
import sexoCsvRaw from '../data/sexo_biologico_v1.0.0.csv?raw';
import tipoIdCsvRaw from '../data/tipo_identificador_v1.0.0.csv?raw';
import criteriosMdRaw from '../data/criterios_EST-01.md?raw';
import ejemplosJson from '../data/ejemplos_aceptacion.json';
import { ClinicalNote, CriterionStatus, GoldLabel, ScreeningOutcome } from './types';

function parseCsvRows(raw: string, delimiter = ','): string[][] {
  const clean = raw.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i += 1) {
    const ch = clean[i];
    const next = clean[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(field.trim());
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row);
      }
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field.trim());
      if (row.some((cell) => cell.length > 0)) {
        rows.push(row);
      }
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field.trim());
    if (row.some((cell) => cell.length > 0)) {
      rows.push(row);
    }
  }

  return rows;
}

export function loadNorma231Maps(): {
  sexoMap: Record<string, string>;
  tipoIdMap: Record<string, string>;
} {
  const sexoMap: Record<string, string> = {};
  const sexoRows = parseCsvRows(sexoCsvRaw, ';');
  for (let i = 1; i < sexoRows.length; i += 1) {
    const [code, label] = sexoRows[i];
    if (code && label) sexoMap[code] = label;
  }

  const tipoIdMap: Record<string, string> = {};
  const tipoRows = parseCsvRows(tipoIdCsvRaw, ';');
  for (let i = 1; i < tipoRows.length; i += 1) {
    const [code, label] = tipoRows[i];
    if (code && label) tipoIdMap[code] = label;
  }

  return { sexoMap, tipoIdMap };
}

export function loadClinicalNotes(): ClinicalNote[] {
  const { sexoMap, tipoIdMap } = loadNorma231Maps();
  const rows = parseCsvRows(notasCsvRaw, ',');
  const notes: ClinicalNote[] = [];

  for (let i = 1; i < rows.length; i += 1) {
    const [nota_id, paciente_id, tipo_identificador, sexo_biologico_codigo, medico_id, texto] =
      rows[i];
    if (!nota_id) continue;
    notes.push({
      nota_id,
      paciente_id,
      tipo_identificador,
      tipo_identificador_label: tipoIdMap[tipo_identificador] ?? `Código ${tipo_identificador}`,
      sexo_biologico_codigo,
      sexo_biologico_label: sexoMap[sexo_biologico_codigo] ?? `Código ${sexo_biologico_codigo}`,
      medico_id,
      texto: texto ?? '',
    });
  }

  return notes;
}

export function loadGoldLabels(): Record<string, GoldLabel> {
  const rows = parseCsvRows(etiquetasCsvRaw, ',');
  const map: Record<string, GoldLabel> = {};

  for (let i = 1; i < rows.length; i += 1) {
    const [nota_id, resultado, edad, diagnostico, hba1c, embarazo, renal, insulina, otro_estudio] =
      rows[i];
    if (!nota_id) continue;
    map[nota_id] = {
      nota_id,
      resultado: resultado as ScreeningOutcome,
      edad: edad as CriterionStatus,
      diagnostico: diagnostico as CriterionStatus,
      hba1c: hba1c as CriterionStatus,
      embarazo: embarazo as CriterionStatus,
      renal: renal as CriterionStatus,
      insulina: insulina as CriterionStatus,
      otro_estudio: otro_estudio as CriterionStatus,
    };
  }

  return map;
}

export const CRITERIA_MARKDOWN = criteriosMdRaw;
export const ACCEPTANCE_SPEC = ejemplosJson;
