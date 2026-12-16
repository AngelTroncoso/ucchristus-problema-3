# ucchristus-problema-3
Desafío técnico · Operaciones, Tecnología e IA

## Aplicación Web EST-01
Migración desde `Problema_3.ipynb` a aplicación web React + TypeScript ejecutando el motor completo de tamizaje clínico para el estudio ficticio **EST-01**, desidentificación PII, códigos Norma Técnica N°231 y validación de criterios de aceptación CA1–CA7.

## Métricas sobre Gold Standard (`etiquetas.csv`, n = 30)
- **Asistente EST-01 (Reglas clínicas + negación)**: Exactitud **100 %**, Sensibilidad en candidatos **100 %**, **0 / 10** falsos negativos críticos (CA1).
- **Regla simple (palabras clave)**: Exactitud **46,7 %** (14/30), Sensibilidad en candidatos **0 %**, **10 / 10** falsos negativos críticos por falta de análisis de negación y fechas.

## 3 errores explicados (CA7)
1. **NOTA-003 (Falso negativo por negación)**: La regla simple detecta "insulina" y "estudio" en *"Sin insulina. No participa en otros estudios clínicos."* y descarta un candidato real.
2. **NOTA-020 (Falso positivo por antigüedad < 1 año)**: La regla simple valida la presencia de "diabetes mellitus tipo 2" sin calcular los meses desde septiembre de 2026 hasta el 16-12-2026.
3. **NOTA-032 (Falso negativo por negación de embarazo)**: La regla simple descarta cualquier nota con "embarazo" sin distinguir *"Test de embarazo negativo"*.
