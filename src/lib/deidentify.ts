import { DeidentificationResult, PiiRedactionMatch } from './types';

const CONTACT_BLOCK_REGEX = /Datos\s+de\s+contacto\s*:[^.]*\./gi;
const EMAIL_REGEX = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const PHONE_REGEX = /(?:\+?56\s*9?\s*)?\b\d{1,2}[\s-]?\d{4}[\s-]?\d{4}\b/g;
const RUT_REGEX = /\b\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]\b/g;
const EXPLICIT_NAME_REGEX =
  /\b(?:Nombre(?:\s+completo)?|Contacto)\s*:\s*[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+(?:\s+[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+){1,3}/g;

export function deidentifyClinicalText(rawText: string): DeidentificationResult {
  const redactions: PiiRedactionMatch[] = [];
  let text = rawText;

  // 1. Redact explicit "Datos de contacto: ..." blocks containing names, phones, emails
  text = text.replace(CONTACT_BLOCK_REGEX, (match) => {
    if (/@/.test(match)) {
      redactions.push({ type: 'correo', placeholder: '[CORREO_REDACTADO]' });
    }
    if (/\+?\d[\d\s-]{6,}/.test(match)) {
      redactions.push({ type: 'telefono', placeholder: '[TELEFONO_REDACTADO]' });
    }
    if (RUT_REGEX.test(match)) {
      redactions.push({ type: 'rut', placeholder: '[RUT_REDACTADO]' });
    }
    redactions.push({ type: 'nombre', placeholder: '[NOMBRE_REDACTADO]' });
    return '[DATOS_CONTACTO_REDACTADOS]';
  });

  // 2. Redact any standalone email addresses
  text = text.replace(EMAIL_REGEX, () => {
    redactions.push({ type: 'correo', placeholder: '[CORREO_REDACTADO]' });
    return '[CORREO_REDACTADO]';
  });

  // 3. Redact any standalone Chilean RUTs
  text = text.replace(RUT_REGEX, () => {
    redactions.push({ type: 'rut', placeholder: '[RUT_REDACTADO]' });
    return '[RUT_REDACTADO]';
  });

  // 4. Redact any standalone phone numbers
  text = text.replace(PHONE_REGEX, () => {
    redactions.push({ type: 'telefono', placeholder: '[TELEFONO_REDACTADO]' });
    return '[TELEFONO_REDACTADO]';
  });

  // 5. Redact explicit labeled names if present outside Datos de contacto
  text = text.replace(EXPLICIT_NAME_REGEX, () => {
    redactions.push({ type: 'nombre', placeholder: '[NOMBRE_REDACTADO]' });
    return '[NOMBRE_REDACTADO]';
  });

  return {
    redactedText: text.trim(),
    hadPii: redactions.length > 0,
    redactionCount: redactions.length,
    redactions,
  };
}

export function containsRawPii(text: string): boolean {
  const emailCheck = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;
  const phoneCheck = /(?:\+56\s*9\s*\d{4}\s*\d{4}|\b9\s*\d{4}\s*\d{4}\b)/;
  const rutCheck = /\b\d{1,2}\.?\d{3}\.?\d{3}-[\dkK]\b/;
  const contactCheck = /Datos\s+de\s+contacto\s*:/i;
  return (
    emailCheck.test(text) ||
    phoneCheck.test(text) ||
    rutCheck.test(text) ||
    contactCheck.test(text)
  );
}
