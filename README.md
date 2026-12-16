# ucchristus-problema-3
Desafío técnico · Operaciones, Tecnología e IA — **Estudio clínico ficticio EST-01**

Aplicación web (React + TypeScript + Vite) y notebook reproducible (`Problema_3.ipynb` en Python) para la preselección automática de candidatos a estudios clínicos, desidentificación de datos personales (PII) y generación de avisos breves al médico tratante.

---

## Métricas sobre Gold Standard (`etiquetas.csv`, n = 30)

| Modelo | Exactitud global | Sensibilidad (`candidato`) | Precisión (`candidato`) | F1-Score (`candidato`) | Falsos negativos críticos (`candidato → no_candidato`, CA1) |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Asistente EST-01 (Reglas clínicas + negación)** | **100,0 %** (30/30) | **100,0 %** (10/10) | **100,0 %** | **1,000** | **0 / 10** |
| **Regla simple (palabras clave)** | 46,7 % (14/30) | 0,0 % (0/10) | 0,0 % | 0,000 | 10 / 10 |

**Justificación de la métrica (R8):** En tamizaje clínico prima la **Sensibilidad (Recall) sobre `candidato`** y la **tolerancia cero a falsos negativos críticos (`candidato → no_candidato`, CA1)**, porque descartar erróneamente a un paciente elegible le niega una oportunidad terapéutica, mientras que derivar un caso dudoso a `revisar` es seguro y revisado por el médico tratante.

---

## 3 errores explicados de la regla simple frente al asistente (CA7)

1. **`NOTA-003` (`PAC-303`) — Falso negativo por negación de insulina y estudios:**  
   La regla simple detecta las palabras `"insulina"` y `"estudio"` en *"Sin insulina. No participa en otros estudios clínicos."* y descarta erróneamente a un candidato real (`no_candidato`). El asistente reconoce los patrones de negación y lo clasifica correctamente como `candidato`.
2. **`NOTA-020` (`PAC-320`) — Falso positivo por antigüedad del diagnóstico (< 1 año):**  
   La regla simple solo verifica la presencia literal de `"diabetes mellitus tipo 2"` sin calcular los meses transcurridos hasta la fecha de referencia (`2026-12-16`). En `NOTA-020` (*"Diabetes mellitus tipo 2 diagnosticada en septiembre de 2026"*), han pasado 3 meses (< 12 meses), por lo que el asistente la descarta correctamente como `no_candidato`.
3. **`NOTA-032` (`PAC-332`) — Falso negativo por mención negada de embarazo:**  
   La regla simple descarta cualquier nota que mencione `"embarazo"`. En `NOTA-032` (mujer de 43 años con *"Test de embarazo negativo."*), el asistente distingue la negación clínica y la clasifica correctamente como `candidato`.

---

## Decisiones de diseño, estándares y resguardos de privacidad

- **Arquitectura determinista y explicable (R1–R5):** Motor de reglas clínicas con expresiones regulares contextuales, cálculo exacto de ventanas temporales (`≥ 12` meses para diagnóstico DM2 y `≤ 6` meses para participación en otros estudios respecto a `2026-12-16`), manejo explícito de `sin_info` (CA4) y precedencia estricta `no_candidato` > `candidato` > `revisar`.
- **Estándares DEIS / Norma Técnica N°231 y CIE-10:** Decodificación oficial de `tipo_identificador` (`7 = Número de Historia Clínica`) y `sexo_biologico_codigo` (`1 = Hombre`, `2 = Mujer`), aplicando `no_aplica` en embarazo cuando el sexo es `1` o la edad `> 50` años. Codificación diagnóstica con CIE-10 (`E11` para DM2, `E10` para DM1).
- **Resguardo de privacidad (R6 / CA3):** Desidentificación previa al análisis clínico que enmascara bloques `Datos de contacto:`, nombres, teléfonos, correos y RUTs. Ninguna cita literal (`CA2`), aviso al médico (`≤ 60` palabras, solo código `PAC-###`, `CA6`) ni archivo exportado contiene datos personales.
- **Trazabilidad del aviso (R7):** Cada aviso registra su estado de revisión médica (`visto`, `aceptó evaluar`, `descartó`) sin contactar directamente al paciente.
- **Límites:** Las reglas asumen redacción clínica en español coherente con el formato del protocolo EST-01; expresiones altamente abreviadas o fuera de patrón derivan de forma segura a `revisar` para decisión humana.
- **Costo por nota (R8):** **$0 USD / nota** — ejecución 100 % local en Python y en navegador sin llamadas a APIs externas pagadas.
