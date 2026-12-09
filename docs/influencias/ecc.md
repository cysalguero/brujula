# Influencia: `everything-claude-code` (ECC)

**Fuente:** [`affaan-m/ecc`](https://github.com/affaan-m) — Affaan Mustafa.
**Qué es:** una suite enorme para Claude Code y una veintena de harnesses más. Medido sobre el
clon: **72 agentes, 328 skills, 99 comandos, 66 hooks, 122 archivos de reglas y 20 directorios de
harness**.

Esta página existe por dos motivos: dar crédito donde toca, y dejar escrito **qué se rechazó y por
qué**. Lo segundo es lo que evita que alguien —humano o IA— vuelva a proponer en seis meses algo
que ya se evaluó y se descartó por una razón concreta.

---

## Lo que se absorbió como código propio

### 1. Una fuente, N adaptadores — **la idea más valiosa**

ECC tiene una capa de generación (`agent-convert.js`, `build-opencode-agents.js`,
`gemini-adapt-agents.js`, `qwen-adapt-agents.js`, `build-pi-core.js`, `sync-ecc-to-codex.sh`) que
emite la configuración de cada harness desde un origen común, en lugar de mantenerla a mano.

**Cómo entró:** `.brujula/generar.mjs`. Un `gancho.md`, un `harnesses.json`, y de ahí salen
`AGENTS.md`, `CLAUDE.md`, `GEMINI.md` y los que añadas. En v2.0 esos tres archivos se escribían a
mano **y ya habían divergido entre sí** — el síntoma exacto que este patrón resuelve.

Diferencia: ECC genera para 20 harnesses por si acaso; aquí se generan **solo los activos**. Cada
archivo generado es ruido en la raíz del repo si nadie lo lee.

### 2. `AGENTS.md` como gancho primario

ECC trata `AGENTS.md` como el estándar transversal. Es correcto: lo leen Codex, OpenCode, Cursor,
Antigravity, DeepSeek Harness, Pi y Zed. **Cómo entró:** es el `primario` en `harnesses.json`, y
los demás son adaptadores.

### 3. Reglas comunes cortas y separadas por tema

`rules/common/` de ECC son **2.936 palabras en 10 archivos** (`security.md` 140, `testing.md` 204,
`git-workflow.md` 114...). Cortos, temáticos, legibles. **Cómo entró:** la separación de
`restricciones.md` (lectura cero, lo que duele) de `PROTOCOLO.md` (el flujo completo) sigue esa
idea de no meter todo en un documento gigante.

### 4. El contenido real de cinco de sus agentes

De los 72, cinco tenían checklists con valor genuino. **Cómo entró:** reescritos de cero como
`revisor-codigo`, `cazador-fallos-silenciosos`, `revisor-seguridad`, `revisor-datos` y
`explorador`. Son nuestros, en español, de ≤60 líneas, y adaptados a un SaaS pequeño.

`silent-failure-hunter` de ECC es el mejor ejemplo del porqué: 59 líneas, de las cuales **~12 son
plantilla repetida** y ~35 son checklist real. Ese 60 % es lo que valía la pena.

### 5. El paso de verificación explícito

ECC insiste en que la verificación sea un paso con nombre, no una suposición. **Cómo entró:**
`.brujula/verificar.mjs` + los hooks + CI. «Debería funcionar» no es verificar.

---

## Lo que se rechazó, y por qué

### 1. Los 72 agentes como archivos — **rechazado**

| Dato medido | |
|---|---|
| Agentes | 72 |
| Palabras totales | **68.580** (~950 por agente) |
| Archivos con la plantilla «Prompt Defense Baseline» repetida | **72 de 72** |
| Relevantes para un SaaS de Next.js + Supabase | ~12 |

**Por qué no:** las 72 `description` están en el prompt permanente de cada sesión —**3.500-4.000
tokens solo para enumerar agentes que no se van a usar**— y además imponen un coste de decisión:
con 72 opciones, elegir bien es más difícil que con 6. El contenido real, descontada la plantilla
repetida, es más delgado de lo que sugiere el volumen.

**En su lugar:** 6 agentes propios con disparadores objetivos, y
`agente-dominio-plantilla.md` para que cada SaaS se escriba el especialista que necesite. Tope
práctico: 2 o 3 por diff.

### 2. La capa de hooks de ECC — **rechazado, y es la decisión más importante de esta página**

ECC trae 66 hooks, un runtime propio (`hookify-runtime.js`, 784 líneas, con `vm`, `MAX_RULES=100`,
`REGEX_TIMEOUT_MS=25` y un `TRUST_BOUNDARY` que marca las reglas locales como datos no confiables)
y `gateguard-fact-force.js`, de **2.848 líneas**. Es ingeniería seria.

**Por qué no, en este entorno concreto:** verificado en esta máquina, **Orca ocupa los 15 eventos
de hooks de Claude Code, los 9 de Codex, los 4 de Gemini y el `statusLine`**, y los gestiona con
`orca agent hooks on|off`. Un instalador de terceros que reescriba el bloque `hooks` puede dejar a
Orca sin estado de agente, sin statusline y sin notificaciones; y a la inversa,
`orca agent hooks on` puede borrar las entradas del tercero. Es una colisión directa.

El documento de análisis original ([`docs/archivo/2026-11-analisis-brujula-ecc-herdr.md`](../archivo/2026-11-analisis-brujula-ecc-herdr.md))
**recomendaba instalar esa capa en sus tres niveles de adopción**, porque fue escrito para Herdr y
no podía anticipar esto. Queda archivado precisamente por eso.

**En su lugar:** hooks de **git** (`.githooks/` + `core.hooksPath`). Ventajas que no son solo
evitar el choque:

- **Son agnósticos de marca.** Un hook de Claude Code no se dispara cuando trabaja Gemini,
  OpenCode, DeepSeek o cuando commiteas tú a mano. Un hook de git sí.
- **Van en el repositorio**, así que viajan con el proyecto y se versionan con él.
- **Tienen una red detrás**: CI. Un hook local se salta con `--no-verify`; el servidor no.

### 3. Las 328 skills y los 99 comandos — **rechazado**

Un catálogo así solo se mantiene vivo si alguien lo usa. En un proyecto de una persona, 328 skills
son 328 cosas que envejecen sin que nadie lo note. Las skills que sí se usan aquí se instalan
sueltas, por capa y sin engordar el prefijo de arranque: `ui-ux-pro-max` + `frontend-design`
(sistema base y paletas), `impeccable` (jerarquía, pulido y detector anti-slop CLI, **sin** sus
hooks de agente para no pisar Orca) y solo las 3 skills web de `emilkowalski/skills`
(`emil-design-eng`, `animate`, `review-animations`, descartando las 19 de iOS/Swift/Expo).

### 4. Los 20 directorios de harness en el repo — **rechazado**

`.adal/ .agents/ .antigravity-plugin/ .claude-plugin/ .claude/ .codebuddy/ .codex-plugin/ .codex/
.cursor/ .gemini/ .grok-plugin/ .hermes/ .kimi/ .kiro/ .openclaw/ .opencode/ .pi/ .pr/
.qoder-plugin/ .qwen/ .trae/ .vscode/ .zed/`

Veinte directorios para cubrir harnesses que el dueño no usa. **En su lugar:** `harnesses.json` con
los activos, y `generar.mjs` emite solo esos. Activar otro es una línea.

### 5. El plan de adopción en tres niveles del documento original — **obsoleto**

Los tres niveles asumían la capa de hooks de ECC como base. Con esa capa rechazada por la colisión
con Orca, el plan se cae entero. Lo que sobrevivió de ese documento es el inventario y la tabla de
fricciones; lo demás está reemplazado por esta página.

---

## Resumen

| De ECC | Veredicto | Dónde vive ahora |
|---|---|---|
| Una fuente → N adaptadores | **absorbido** | `.brujula/generar.mjs` |
| `AGENTS.md` como primario | **absorbido** | `.brujula/harnesses.json` |
| Reglas comunes cortas y temáticas | **absorbido** | `restricciones.md` / `PROTOCOLO.md` |
| Contenido de 5 agentes | **absorbido, reescrito** | `obsidian/agentes/` |
| Verificación como paso explícito | **absorbido** | `.brujula/verificar.mjs` + CI |
| 72 agentes como archivos | rechazado | — |
| Capa de 66 hooks + GateGuard | **rechazado** (colisión con Orca) | `.githooks/` en su lugar |
| 328 skills / 99 comandos | rechazado | skills sueltas a propósito |
| 20 directorios de harness | rechazado | `harnesses.json` |
| Plan de adopción en 3 niveles | obsoleto | esta página |

Gracias a Affaan Mustafa por publicarlo. Rechazar la mayor parte de un proyecto no le quita
mérito: la decisión depende del entorno, y aquí el entorno es Orca.
