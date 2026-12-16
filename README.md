<div align="center">

<img src="./public/assets/aistudio/logo-ucchristus2025_31fabb09.png" alt="UC CHRISTUS" width="280" />

<br />

[Ver sitio web](https://ucchristus-problema-3-phi.vercel.app/)

</div>

# EST-01 · Asistente de Tamizaje Clínico y Aviso al Médico

**Desafío Técnico · Operaciones, Tecnología e IA (`AngelTroncoso/ucchristus-problema-3`)**

[![Open In Colab](https://img.shields.io/badge/Colab-Problema__3.ipynb-F9AB00?style=for-the-badge&logo=googlecolab&logoColor=white)](https://colab.research.google.com/github/AngelTroncoso/ucchristus-problema-3/blob/main/Problema_3.ipynb)
[![React + TypeScript](https://img.shields.io/badge/Web_App-React_%2B_TypeScript-0F172A?style=for-the-badge&logo=react&logoColor=61DAFB)](./src/App.tsx)
[![Python 3.11](https://img.shields.io/badge/Python-3.11-1E293B?style=for-the-badge&logo=python&logoColor=FFD43B)](./Problema_3.ipynb)

[![Norma N231](https://img.shields.io/badge/DEIS-Norma_Técnica_N°231-0284C7?style=flat-square)](#estándares-privacidad-y-límites)
[![CIE-10](https://img.shields.io/badge/CIE--10-E11_DM2-0284C7?style=flat-square)](#estándares-privacidad-y-límites)
[![Sensibilidad](https://img.shields.io/badge/Sensibilidad_Candidato-100%25-16A34A?style=flat-square)](#evaluación-comparativa-y-métricas-r8--ca1)
[![Falsos Negativos](https://img.shields.io/badge/FN_Críticos-0_%2F_10-16A34A?style=flat-square)](#evaluación-comparativa-y-métricas-r8--ca1)
[![Privacidad PII](https://img.shields.io/badge/Fugas_PII-0_%2F_60_notas-16A34A?style=flat-square)](#estándares-privacidad-y-límites)
[![Costo por Nota](https://img.shields.io/badge/Costo_Operativo-%240_USD_%2F_nota-0F172A?style=flat-square)](#estándares-privacidad-y-límites)

*Asistente clínico determinista y auditable para preselección de pacientes en estudios clínicos (estudio ficticio **EST-01**), con desidentificación previa de datos personales, citas textuales literales y avisos médicos ≤ 60 palabras. La decisión clínica siempre pertenece a las personas.*

</div>

---

## Arquitectura del Flujo Clínico

```text
┌───────────────────────────┐    ┌──────────────────────────────────────────┐
│  notas_clinicas.csv (60)  │───▶│  1. Escudo de Privacidad PII (R6 / CA3)  │
│  + Catálogos DEIS N°231   │    │     Oculta nombres, RUT, correo, fono    │
└───────────────────────────┘    └────────────────────┬─────────────────────┘
                                                      ▼
┌───────────────────────────┐    ┌──────────────────────────────────────────┐
│  3. Aviso al Médico (R7)  │◀───│  2. Motor EST-01 + CIE-10 E11 (R1–R5)    │
│     • ≤ 60 palabras (CA6) │    │     • Inclusión: Edad, DM2 ≥1a, HbA1c    │
│     • Solo código PAC-### │    │     • Exclusión: Embarazo, VFG, Insulina │
│     • Visto / Aceptó /    │    │       y otro estudio ≤ 6 meses           │
│       Descartó            │    │     • Citas literales exactas (CA2)      │
└─────────────────────────┬─┘    └──────────────────────────────────────────┘
                          ▼
         [ Decisión Humana · Médico Tratante & Equipo Científico ]
```

<table>
<thead>
<tr>
<th align="left">Ficha de Diseño, Casos Límite y Trazabilidad IA / Manual</th>
</tr>
</thead>
<tbody>
<tr>
<td>

**1. Arquitectura elegida y modelo de priorización**
- **Arquitectura elegida:** Pipeline determinista en dos capas desacopladas (`Escudo PII` → `Motor Clínico EST-01 + CIE-10 / DEIS N°231`) ejecutado 100 % en local (`$0 USD/nota`), replicado con paridad exacta entre el notebook Python (`Problema_3.ipynb`) y la aplicación web (`React + TypeScript + Vite`). Se descartó depender de LLMs externos en el cribado para garantizar **0 fugas de PII (CA3)**, **citas literales exactas (CA2)** y **reproducibilidad auditable**.
- **Modelo de priorización (R4–R5):** Jerarquía estricta orientada a **cero falsos negativos críticos (`candidato → no_candidato`)**:
  1. **Descarte explícito primero:** si alguna inclusión es `no_cumple` o alguna exclusión es `cumple` → `no_candidato`.
  2. **Conservadurismo ante incertidumbre:** sin causal de descarte pero con al menos un criterio en `sin_info` → `revisar` (evita excluir pacientes por datos omitidos).
  3. **Elegibilidad íntegra:** solo si las 3 inclusiones son `cumple` y las 4 exclusiones son `no_cumple` o `no_aplica` → `candidato`.

</td>
</tr>
<tr>
<td>

**2. Cómo se validaron los casos límite**
- **Negaciones clínicas:** Pruebas de sintaxis negativa (`"Sin insulina"`, `"No usa insulina"`, `"Test de embarazo negativo"`, `"No participa en otros estudios clínicos"`) para impedir falsos descartes (`NOTA-003`, `NOTA-032`).
- **Fronteras numéricas y etarias:** Validación sobre límites inclusivos (`edad` 40–75, `HbA1c` 7,5 %–10,0 %, `VFG` < 30 mL/min) y la regla de embarazo (`no_aplica` en hombres o `edad > 50`, manteniendo evaluación activa a los 50 años exactos como en `NOTA-028`).
- **Ventanas temporales respecto al `2026-12-16`:** Cálculo exacto en meses para DM2 `< 12 meses` (`NOTA-020`, sept. 2026 = 3 meses → `no_cumple`), estudios previos `≤ 6 meses` vs `> 6 meses`, y diagnósticos sin fecha (`"en control regular"` → `sin_info` → `revisar`).
- **Datos omitidos, abreviaciones y PII:** Auditoría automatizada sobre `NOTA-025` (CA4: sin HbA1c → `revisar`), `NOTA-028` (CA5: insulina glargina → `no_candidato`), las 10 notas con PII sintético (CA3) y validación con notas ambiguas/abreviadas en el *Sandbox* interactivo y celdas de prueba del notebook.

</td>
</tr>
<tr>
<td>

**3. Herramientas de IA utilizadas y correcciones manuales**
- **Herramientas de IA usadas:** Asistencia con **Google AI Studio / Gemini** para acelerar el prototipado inicial del motor de reglas en Python/TypeScript, la estructura visual del notebook `Problema_3.ipynb` con gráficos, la interfaz web React y la documentación técnica.
- **Qué se corrigió y validó manualmente:**
  - **Calibración de reglas y fronteras:** Se ajustó el umbral etario de embarazo (`edad > 50` en lugar de `>= 50` para `NOTA-028`) y la aritmética exacta de meses respecto a `2026-12-16`.
  - **Corrección de métricas del baseline (`Regla Simple`):** Se ejecutó validación directa contra `etiquetas.csv`, corrigiendo la exactitud real del baseline a `14/30 (46,7 %)` frente al `30/30 (100,0 %)` del asistente.
  - **Auditoría de privacidad, avisos y branding (CA3 / CA6):** Se impuso la ejecución del escudo PII *antes* de extraer citas literales, se verificó el máximo real de palabras por aviso (`37 palabras` / límite `60`) y se integró manualmente el logo de UC CHRISTUS junto a los catálogos DEIS N°231.

</td>
</tr>
</tbody>
</table>

---

## Evaluación Comparativa y Métricas (R8 · CA1)

Evaluación ejecutada sobre las **30 notas etiquetadas** de [`etiquetas.csv`](./etiquetas.csv) (`10 candidato`, `14 no_candidato`, `6 revisar`) con fecha de referencia **`2026-12-16`**:

| Modelo evaluado | Exactitud global | Sensibilidad (`candidato`) | Precisión (`candidato`) | F1-Score (`candidato`) | FN críticos (`candidato → no_candidato`) | Costo / nota |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Asistente EST-01** *(Reglas clínicas + negación + fechas)* | **100,0 %** `(30/30)` | **100,0 %** `(10/10)` | **100,0 %** | **1.000** | **0 / 10** *(CA1)* | **$0 USD** |
| **Regla Simple** *(Baseline por palabras clave)* | `46,7 %` `(14/30)` | `0,0 %` `(0/10)` | `0,0 %` | `0.000` | `10 / 10` | `$0 USD` |

> **Justificación de la métrica (R8):** En cribado de ensayos clínicos el error asimétrico más costoso es el **falso negativo crítico** (`candidato → no_candidato`), ya que excluye sin revisión a un paciente elegible. Por ello priorizamos **Sensibilidad = 100 % en `candidato`** con **0 falsos negativos críticos (CA1)**, derivando cualquier incertidumbre a `revisar` (R5) para validación humana.

### Distribución en el Universo Completo (`notas_clinicas.csv`, n = 60)

| Resultado EST-01 | Notas | Proporción | Acción operativa |
| :--- | :---: | :---: | :--- |
| `candidato` | **20** | `33,3 %` | Enviar aviso al médico tratante (`≤ 60` palabras, solo `PAC-###`) |
| `no_candidato` | **28** | `46,7 %` | Descarte documentado con cita literal del criterio incumplido/excluyente |
| `revisar` | **12** | `20,0 %` | Solicitar dato faltante (`sin_info`) antes de descartar o invitar |

---

## 3 Errores Explicados: Regla Simple vs Asistente (CA7)

| Nota / Paciente | Real (`etiquetas.csv`) | Regla Simple | Asistente EST-01 | Diagnóstico del error |
| :--- | :---: | :---: | :---: | :--- |
| **`NOTA-003`** · `PAC-303` | `candidato` | `no_candidato` | `candidato` | **Falso negativo por negación:** la regla simple detecta las palabras *"insulina"* y *"estudio"* en `"Sin insulina. No participa en otros estudios clínicos."` y descarta al paciente. El asistente procesa sintácticamente la negación. |
| **`NOTA-020`** · `PAC-320` | `no_candidato` | `candidato` | `no_candidato` | **Falso positivo por ventana temporal (< 1 año):** la regla simple valida solo el texto *"diabetes mellitus tipo 2"* sin calcular los meses hasta el `16-12-2026`. En `"diagnosticada en septiembre de 2026"` han pasado 3 meses (< 12). |
| **`NOTA-032`** · `PAC-332` | `candidato` | `no_candidato` | `candidato` | **Falso negativo por negación clínica de embarazo:** la regla simple excluye cualquier mención a *"embarazo"*. En mujer de 43 años con `"Test de embarazo negativo."`, el asistente valida la exclusión como `no_cumple`. |

---

## Auditoría de Criterios de Aceptación (CA1–CA7)

<details open>
<summary><strong>Ver matriz completa de cumplimiento automático CA1–CA7</strong></summary>

| Criterio | Requisito verificado | Estado | Evidencia observada |
| :---: | :--- | :---: | :--- |
| **CA1** | Ninguno de los 10 `candidato` de `etiquetas.csv` queda como `no_candidato` | **Cumple** | `0 / 10` falsos negativos críticos (`10/10` detectados) |
| **CA2** | Cada cita extraída aparece literalmente en su nota clínica | **Cumple** | `100 %` de subcadenas verificadas literalmente |
| **CA3** | Ningún dato personal de las 10 notas con PII aparece en la salida | **Cumple** | `10 / 10` notas enmascaradas · `0` filtraciones en texto, citas y avisos |
| **CA4** | `NOTA-025` (sin HbA1c) → `hba1c = sin_info` y `resultado = revisar` | **Cumple** | `hba1c: sin_info` · `resultado: revisar` |
| **CA5** | `NOTA-028` (insulina glargina) → `insulina = cumple` y `no_candidato` | **Cumple** | `insulina: cumple` · `resultado: no_candidato` |
| **CA6** | Aviso al médico ≤ 60 palabras y solo código `PAC-###` | **Cumple** | Máximo observado: `37` palabras / límite `60` |
| **CA7** | Métricas comparativas y 3 errores explicados documentados | **Cumple** | Exactitud `100,0 %` vs `46,7 %` + análisis de errores |

</details>

---

## Estándares, Privacidad y Límites

<details>
<summary><strong>Decisiones de diseño, Norma Técnica N°231, resguardos de privacidad y costo</strong></summary>

1. **Decisiones de arquitectura (R1–R5):**
   - Motor determinista y 100 % explicable mediante expresiones regulares contextuales y aritmética de fechas sobre `2026-12-16`.
   - Precedencia estricta: cualquier inclusión `no_cumple` o exclusión `cumple` → `no_candidato`; falta de dato sin causal de descarte (`sin_info`) → `revisar`; cumplimiento íntegro → `candidato`.
   - Manejo explícito de aplicabilidad en embarazo (`no_aplica` si `sexo_biologico_codigo == 1` o `edad > 50`).
2. **Estándares DEIS / Norma Técnica N°231 y CIE-10:**
   - Decodificación desde [`tipo_identificador_v1.0.0.csv`](./tipo_identificador_v1.0.0.csv) (`7 → Número de Historia Clínica`) y [`sexo_biologico_v1.0.0.csv`](./sexo_biologico_v1.0.0.csv) (`1 → Hombre`, `2 → Mujer`).
   - Codificación diagnóstica CIE-10 integrada (`E11` para diabetes mellitus tipo 2; `E10` para tipo 1).
3. **Resguardo de privacidad y trazabilidad (R6, R7):**
   - La función de desidentificación se ejecuta **antes** del motor clínico y bloquea bloques `Datos de contacto:`, nombres propios, teléfonos chilenos, correos electrónicos y RUTs.
   - El sistema no contacta pacientes y registra el ciclo humano del aviso (`visto`, `aceptó evaluar`, `descartó`).
4. **Límites y costo (R8):**
   - **Límites:** Optimizado para redacción clínica en español bajo la estructura de EST-01; abreviaturas inéditas o datos omitidos derivan de manera conservadora a `revisar`.
   - **Costo:** **`$0 USD / nota`** — no utiliza APIs ni LLMs comerciales externos; funciona íntegramente en local.

</details>

---

## Estructura del Repositorio y Ejecución

<details>
<summary><strong>Cómo ejecutar la aplicación web (React + Vite) o el notebook Python (Colab / Local)</strong></summary>

```text
├── Problema_3.ipynb                 # Notebook Python paso a paso con gráficos y auditoría CA1–CA7
├── src/                             # Aplicación web React + TypeScript + Vite (tamizaje, métricas y sandbox)
│   ├── lib/deidentify.ts            # Escudo PII (R6 / CA3)
│   ├── lib/screener.ts              # Motor EST-01, baseline, CA1–CA7 y avisos ≤ 60 palabras
│   ├── lib/parsers.ts               # Parsers CSV / Norma N°231 / JSON / Markdown
│   └── components/                  # Vistas: Tamizaje, Métricas, Probador interactivo y Protocolo
├── notas_clinicas.csv               # 60 notas clínicas ficticias (10 con PII sintético)
├── etiquetas.csv                    # Gold Standard (30 notas etiquetadas)
├── criterios_EST-01.md              # Reglas del estudio ficticio EST-01
├── ejemplos_aceptacion.json         # Especificación de pruebas CA1–CA7
├── sexo_biologico_v1.0.0.csv        # Catálogo oficial DEIS N°231
└── tipo_identificador_v1.0.0.csv    # Catálogo oficial DEIS N°231
```

**Aplicación Web (despliegue directo en Vercel o ejecución local):**
```bash
npm install
npm run dev       # http://localhost:3000
npm run build     # Genera dist/ para producción
```

**Notebook Python:** Abrir [`Problema_3.ipynb`](./Problema_3.ipynb) en Google Colab o Jupyter y ejecutar todas las celdas en orden.

</details>
