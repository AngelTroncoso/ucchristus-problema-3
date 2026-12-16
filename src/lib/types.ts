export type CriterionStatus = 'cumple' | 'no_cumple' | 'sin_info' | 'no_aplica';

export type ScreeningOutcome = 'candidato' | 'no_candidato' | 'revisar';

export type CriterionKey =
  | 'edad'
  | 'diagnostico'
  | 'hba1c'
  | 'embarazo'
  | 'renal'
  | 'insulina'
  | 'otro_estudio';

export interface ClinicalNote {
  nota_id: string;
  paciente_id: string;
  tipo_identificador: string;
  tipo_identificador_label: string;
  sexo_biologico_codigo: string;
  sexo_biologico_label: string;
  medico_id: string;
  texto: string;
}

export interface GoldLabel {
  nota_id: string;
  resultado: ScreeningOutcome;
  edad: CriterionStatus;
  diagnostico: CriterionStatus;
  hba1c: CriterionStatus;
  embarazo: CriterionStatus;
  renal: CriterionStatus;
  insulina: CriterionStatus;
  otro_estudio: CriterionStatus;
}

export interface CriterionEvaluation {
  key: CriterionKey;
  label: string;
  category: 'inclusion' | 'exclusion';
  status: CriterionStatus;
  cita: string | null;
  extractedValue: string | null;
  reason: string;
}

export interface PiiRedactionMatch {
  type: 'contacto' | 'telefono' | 'correo' | 'rut' | 'nombre';
  placeholder: string;
}

export interface DeidentificationResult {
  redactedText: string;
  hadPii: boolean;
  redactionCount: number;
  redactions: PiiRedactionMatch[];
}

export interface ScreenedNote {
  note: ClinicalNote;
  deidentification: DeidentificationResult;
  criteria: Record<CriterionKey, CriterionEvaluation>;
  resultado: ScreeningOutcome;
  cie10Code: string | null;
  avisoMedico: string;
  avisoWordCount: number;
  goldLabel: GoldLabel | null;
  matchesGold: boolean | null;
  baselineResultado: ScreeningOutcome;
  baselineReason: string;
}

export interface ConfusionMatrix {
  labels: ScreeningOutcome[];
  matrix: number[][];
}

export interface ModelMetrics {
  name: string;
  totalEvaluated: number;
  exactAccuracy: number;
  candidatoRecall: number;
  candidatoPrecision: number;
  candidatoF1: number;
  candidatoFalseNegativesAsNoCandidato: number;
  confusionMatrix: ConfusionMatrix;
  perCriterionAccuracy: Record<CriterionKey, number>;
}

export interface AcceptanceCheckResult {
  id: string;
  title: string;
  description: string;
  passed: boolean;
  detail: string;
}

export interface ExplainedError {
  nota_id: string;
  paciente_id: string;
  expected: ScreeningOutcome;
  baselinePredicted: ScreeningOutcome;
  assistantPredicted: ScreeningOutcome;
  errorType: string;
  explanation: string;
  evidenceQuote: string;
}
