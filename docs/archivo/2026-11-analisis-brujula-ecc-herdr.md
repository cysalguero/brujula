> ## ⚠️ DOCUMENTO HISTÓRICO — no seguir sus recomendaciones
>
> **Escrito en noviembre de 2026 para el entorno Herdr, antes de que el trabajo se moviera a Orca.**
> Se conserva por su inventario de ECC, que sigue siendo válido y está bien medido, y porque la
> trazabilidad de las decisiones importa.
>
> **Lo que quedó obsoleto, y por qué:**
>
> - **Recomienda instalar la capa de hooks de ECC** en sus tres niveles de adopción. En Orca eso
>   es una colisión directa: Orca ocupa los 15 eventos de hooks de Claude Code, los 9 de Codex,
>   los 4 de Gemini y el `statusLine`, y los gestiona con `orca agent hooks on|off`. Instalar ahí
>   una suite de terceros puede dejar a Orca ciega; y `orca agent hooks on` puede borrar las
>   entradas del tercero. v3.0 usa **hooks de git** en su lugar.
> - **Su plan de adopción en tres niveles** asumía esa capa de hooks como base, así que se cae
>   entero con ella.
> - No contempla identidad visual, enrutamiento entre pools de cuota, ni documentación por commit:
>   los tres ejes centrales de v3.0.
>
> **Lo vigente está en [`docs/influencias/ecc.md`](../influencias/ecc.md)**, con qué se absorbió,
> qué se rechazó y el motivo de cada decisión.

---

# Análisis Profundo y Plano de Conjugación: `llm-wiki-brujula` + `ECC`

> **Repos analizados directamente en código:**
> - [`cysalguero/llm-wiki-brujula`](https://github.com/cysalguero/llm-wiki-brujula) (22 archivos — lectura completa al 100 %)
> - [`affaan-m/ecc`](https://github.com/affaan-m/ecc) v2.2.3 + HEAD (4 951 archivos — 72 agentes, 328 skills, 99 comandos, 22 familias de reglas, runtime de hooks, `ecc2/`, 19 adaptadores multi-harness)

---

## 1. Veredicto ejecutivo

**Sí se pueden conjugar, y el encaje es excepcional — siempre que NO mezcles sus responsabilidades.**

Ambos repos nacen para resolver el mismo problema (*"la IA olvida contexto, improvisa, rompe convenciones y repite errores"*), pero atacan **capas completamente ortogonales**:

| Dimensión | `llm-wiki-brujula` (tu método) | `ECC` (`affaan-m/ecc` v2.2.3) |
|---|---|---|
| **Qué es realmente** | **El Cerebro + Constitución cognitiva del proyecto** (memoria semántica compilada, visión humana con veto, flujo disciplinado). | **El Sistema Operativo del harness** (guardrails deterministas en runtime, 72 agentes tácticos, 328 skills bajo demanda, lifecycle hooks, multi-harness). |
| **Tamaño / filosofía** | 22 archivos. Minimalismo radical, presupuesto estricto de tokens (~200 tokens lectura cero), cero dependencias externas. | 4 951 archivos. Ecosistema modular por perfiles (`minimal` → `full`), pensado para cherry-picking. |
| **Dónde brilla** | Coherencia de producto, memoria a largo plazo legible por humanos en Obsidian, control de coste/tokens, decisiones y post-mortems vivos. | Ejecución táctica (TDD, code review, security, build-fix), **enforcement mecánico** (hooks que bloquean errores), revisión visual de planes (`plan-canvas`), handoffs multi-harness. |
| **Su punto ciego** | **Cumplimiento blando (soft prompt):** depende de que el LLM obedezca `CLAUDE.md`/`PROTOCOLO.md`. Sin verificación automatizada ni defensa mecánica contra olvidos/desvíos. | **Sin cerebro de proyecto compilado:** tiene 5 almacenes fragmentados (sesiones globales, instintos XDG, `.ecc/memory/` sin compilar, `docs/adr/`, `plans/`), **sin** visión humana con veto, **sin** post-mortems dedicados, **sin** integración real con Obsidian/wikis compiladas, y alto riesgo de bloat de contexto si se instala entero. |

> [!IMPORTANT]
> **Regla de oro de la conjugación:**
> **`llm-wiki-brujula` manda sobre el QUÉ, el PORQUÉ y la MEMORIA PERMANENTE (`obsidian/`).**
> **`ECC` provee el CÓMO táctico, los GUARDRAILS DETERMINISTAS (hooks/Hookify) y la INFRAESTRUCTURA DE SESIÓN.**
> Nunca instales ECC "a lo bruto" (perfil `full` + `rules/common/` completas) encima de Brújula, o crearás dos cerebros en guerra y quemarás la ventana de contexto.

```mermaid
flowchart TB
    subgraph BRUJULA["CEREBRO Y CONSTITUCIÓN (llm-wiki-brujula — repo git)"]
        V["obsidian/vision.md\n(Norte humano + poder de veto)"]
        R["obsidian/restricciones.md\n(Lectura cero ~200 tokens)"]
        P["obsidian/PROTOCOLO.md\n+ INDICE.md + tareas.md"]
        W["obsidian/wiki/\n(arquitectura, áreas, decisiones/, errores/)"]
        L["obsidian/log/AAAA-MM.md\n(Bitácora mensual destilada)"]
    end

    subgraph PUENTE["CAPA PUENTE (efímero → permanente)"]
        PL[".claude/plans/*.md\n(Planes persistidos compartidos)"]
        HK[".claude/hookify.*.local.md\n(Reglas duras hechas código)"]
        HM[".ecc/memory/project/\n(Handoffs efímeros Claude ↔ Codex ↔ Antigravity)"]
        DM[".governance/docs-map.json\n(Mapa de roles hacia obsidian/)"]
    end

    subgraph ECC["SISTEMA OPERATIVO DEL HARNESS (ECC selectivo)"]
        PC["plan-canvas\n(Aprobación visual en navegador)"]
        CG["context-gate + suggest-compact\n+ pre-compact (aviso anti-/clear)"]
        AG["Agentes tácticos ECC\n(code-reviewer, tdd-guide, security-reviewer,\nsilent-failure-hunter, build-error-resolver)"]
        SK["Skills bajo demanda\n(verification-loop, /learn-eval, stack)"]
        SH["Hooks deterministas\n(block-no-verify, config-protection,\ncommit-quality, hookify-runtime)"]
    end

    R --> HK
    V --> HK
    PL <--> PC
    PL -- "destila al cerrar" --> W
    HM -- "destila al cerrar" --> L
    CG -- "dispara rito 'cierra la sesión'" --> L
    AG -- "ejecutan/verifican paso 4-5" --> PL
    SK -- "hallazgos/bugs" --> W
    SH -- "blinda protocolo" --> P
    DM -. "apunta sin duplicar" .-> BRUJULA
```

---

## 2. Lo que tu método (`llm-wiki-brujula`) tiene y ECC NO tiene (proteger a toda costa)

Tras buscar en todo el repo de ECC (`obsidian`, `wiki`, `karpathy`, `post-mortem`, `postmortem`, `vision`):

1. **`obsidian/vision.md` con poder de veto humano:** ECC no tiene ningún artefacto equivalente para la *intención humana del producto* ("cómo quiero que se sienta", "reglas que nunca quiero romper", desempate de decisiones técnicas). Sus `CONTEXT.md` son glosarios de vocabulario de dominio y sus `PRD` son por feature.
2. **Lectura cero de ~200 tokens (`obsidian/restricciones.md`):** En ECC las reglas (`rules/common/` = 10 archivos + reglas de lenguaje) son extensas y se cargan siempre en bloque. Tu patrón de destilar las 5–8 reglas más dolorosas en ~200 tokens NUNCA/SIEMPRE es superior en economía de contexto.
3. **Wiki compilada por área con frontmatter `archivos:` / `actualizado:` y grafo Obsidian:**
   - ECC solo menciona Obsidian en 1 archivo (`skills/growth-log/SKILL.md`, como ejemplo genérico de dónde tomar notas).
   - ECC **no** tiene un motor de LLM Wiki compilada estilo Karpathy. Su `ecc memory` (`.ecc/memory/`) guarda notas atómicas *sin revisar* (`trust: "unreviewed"`), explícitamente diseñadas para **no** compilar ni sobrescribir conocimiento.
4. **Post-mortems dedicados (`obsidian/wiki/errores/`):** ECC **no** tiene una skill ni carpeta dedicada de post-mortems de bugs de software (el término solo aparece en respuesta a incidentes de seguridad/supply-chain). Su sustituto parcial es `growth-log` (notas genéricas de aprendizaje) y `/save-session` ("What Did NOT Work").
5. **Lectura perezosa con clasificación objetiva + grep-first:** ECC confía en que el modelo invoque skills y agentes por iniciativa propia; tu matriz objetiva de 3 preguntas (*¿modifica código? / ¿explica sistema? / ¿ninguna?*) evita tanto la lectura ciega de todo el repo como la improvisación sin contexto.
6. **Subagentes de dominio delicado que SOLO planifican (`.claude/agents/agente-<area>.md`):** El `planner` de ECC es genérico (`tools: Read, Grep, Glob`); tus subagentes por área delicada leen primero `restricciones.md` + wiki del área + `wiki/errores/` y escriben directamente el plan en `.claude/plans/`.

---

## 3. Superpoderes de ECC que potencian directamente a `llm-wiki-brujula`

Aquí es donde ECC cierra exactamente las brechas operativas de tu metodología:

### 3.1 Convertir reglas blandas de `PROTOCOLO.md` en guardrails deterministas (`hookify-runtime`)
Hoy, si Claude se distrae tras 40 turnos, puede editar `obsidian/vision.md`, tocar `obsidian/historico/`, o hacer `git commit` sin actualizar la wiki ni el log.
ECC incluye un motor nativo en Node (`scripts/hooks/hookify-runtime.js`, activo incluso en perfil `minimal`) que evalúa archivos Markdown locales `.claude/hookify.<nombre>.local.md` con `event: file|bash|prompt|stop` y `action: warn|block`.
- Puedes **bloquear mecánicamente** ediciones a `obsidian/vision.md` y `obsidian/historico/`.
- Puedes **inyectar recordatorios o bloqueos** antes de `git commit` si no se actualizaron `obsidian/wiki/` o `obsidian/log/`.
- Puedes convertir los anti-patrones de `obsidian/restricciones.md` en regex que **bloquean al instante** el `Edit`/`Write` si la IA intenta escribir el anti-patrón prohibido.

### 3.2 Aprobación visual de tus planes en `.claude/plans/` (`plan-canvas`)
**Coincidencia de oro:** tanto `llm-wiki-brujula` como ECC `/plan` guardan sus planes persistidos en **`.claude/plans/`**.
Con `ecc-plan-canvas` (`skills/plan-canvas/SKILL.md`), cuando un subagente o el agente principal escribe `.claude/plans/2026-12-06-tema-plan.md`, puedes abrirlo en un lienzo local en el navegador (`127.0.0.1:4517`), señalar exactamente el párrafo o paso que quieres cambiar, comentar en línea y pulsar **Approve plan / Request changes**.
- Refuerza tu principio *"No se toca código sin plan aprobado por el dueño"* con una UX infinitamente mejor que revisar un diff largo en terminal.
- Además es **agnóstico de harness** (funciona igual desde Claude Code, Codex y Antigravity porque es CLI + JSON).

### 3.3 Automatizar tu "rito anti-`/clear`" (`context-gate` + `suggest-compact` + `pre-compact`)
Tu paso *"cierra la sesión"* depende de que tú recuerdes decirlo antes de que se llene la ventana o salte auto-compactación.
- `suggest-compact.js` mide el uso real de tokens del transcript (`input + cache_read + cache_creation`) y avisa en puntos lógicos (160k en ventanas de 200k; 250k en ventanas de 1M).
- `context-gate.js` (opt-in con `ECC_CONTEXT_GATE_MODE=enforce`) dispara una orden determinista al llegar al 90 % de contexto para detenerse en un punto limpio y escribir un checkpoint antes de cerrar.
- `pre-compact.js` actúa como **paracaídas de emergencia**: si se compacta sin haber cerrado sesión, genera un resumen LLM automático del transcript para no perder decisiones habladas.

### 3.4 Blindar los pasos 4 y 5 (Implementación y Pruebas) con agentes tácticos y `verification-loop`
En `llm-wiki-brujula`, el paso 4 (*Implementación*) y el paso 5 (*Pruebas*) recaen sobre el agente principal y las pruebas manuales del dueño. ECC te aporta especialistas invocables bajo demanda sin cargar tu wiki:
- **`tdd-guide`**: ciclo RED → GREEN → IMPROVE antes de tocar lógica delicada.
- **`code-reviewer` + `silent-failure-hunter` + `security-reviewer`**: revisión desde contexto fresco *antes* del paso 6 (Documentar + Git).
- **`build-error-resolver`** (y variantes por lenguaje: `react`, `go`, `rust`, `python`, etc.): reparación quirúrgica de errores de compilación/tipos.
- **`verification-loop`**: checklist de 6 fases (Build → Types → Lint → Tests → Security grep → Diff) antes de commitear.
- **`AgentShield`** (`npx ecc-agentshield`): audita tus propios `CLAUDE.md`, hooks y `.mcp.json` para detectar permisos amplios, secretos o huecos de seguridad.

### 3.5 Handoff estructurado entre tus IAs en Herdr (`unified-memory` + multi-harness)
Como trabajas con **Claude Code + Codex + Antigravity** (y tu protocolo ya contempla "Reparto entre IAs"), ECC resuelve el traspaso de contexto entre herramientas:
- `obsidian/tareas.md` sigue siendo el **semáforo visible** (quién tiene qué en curso para no pisarse).
- `ecc memory handoff --from claude --target codex` crea un paquete efímero estructurado en `.ecc/memory/project/handoffs/` (gitignored) con evidencia, comandos corridos, archivos tocados y siguiente paso exacto. Al cerrar la tarea, lo valioso se destila a `obsidian/log/` y `obsidian/wiki/`.
- ECC 2.2.3 tiene soporte nativo para **Claude Code** (`ecc@ecc`), **Codex** (`codex plugin add ecc@ecc`) y adaptador experimental para **Antigravity** (`--target antigravity-home` con `antigravity-hook-bridge.js`).

### 3.6 Alimentar tu wiki y tu plantilla con aprendizaje real (`/learn-eval`, `growth-log`, `rules-distill`)
- En vez de depender solo de tu memoria para retroalimentar `wiki/errores/` o el repo `llm-wiki-brujula`, `/learn-eval` evalúa al final de una sesión dura si un descubrimiento merece guardarse (Save / Improve / Absorb / Drop) — y en lugar de dejarlo perdido en `~/.claude/skills/learned/`, lo rediriges a `obsidian/wiki/errores/` o a una regla de `obsidian/restricciones.md`.

---

## 4. Colisiones reales, trampas verificadas en código y mitigaciones

Estas son las **7 fricciones concretas** encontradas al inspeccionar el código fuente de ambos repos (especialmente relevantes en tu entorno **Windows + Herdr + Claude/Codex/Antigravity**):

| # | Riesgo / Colisión verificada en código | Impacto si no se mitiga | Mitigación exacta |
|---|---|---|---|
| **1** | **Split-brain de memoria (5 almacenes en ECC vs 1 en Brújula)**<br>ECC escribe en `~/.claude/session-data/`, `~/.local/share/ecc-homunculus/`, `.ecc/memory/`, `docs/adr/` y `plans/`. | Las decisiones quedan partidas entre `~/.claude/` (invisible a git y a otras IAs) y `obsidian/`. Dos fuentes de verdad = descomposición rápida. | Definir frontera estricta: **todo lo permanente del proyecto vive SOLO en `obsidian/`**. Desactivar `docs/adr/` y `plans/` en raíz (usar `obsidian/wiki/decisiones/` y `.claude/plans/`). Usar `.ecc/memory/project/` solo para handoffs efímeros. |
| **2** | **Explosión de tokens por catálogo completo**<br>El plugin `ecc@ecc` anuncia 72 agentes + 328 skills + 99 comandos + hasta 8 000 chars en `SessionStart` (`ECC_SESSION_START_MAX_CHARS`). | Contradice la economía de tokens de Brújula (`restricciones.md` ~200 tokens + lectura perezosa). | Preferir instalación modular (`--profile minimal` o `--profile core` + módulos puntuales) en vez de `full`; si usas plugin, reducir `ECC_SESSION_START_MAX_CHARS=2000` o `ECC_SESSION_START_CONTEXT=off`. |
| **3** | **Conflicto con `rules/common/` de ECC**<br>`rules/common/development-workflow.md` ordena siempre `gh search`, TDD 80 %, delegar inmediatamente a `ecc:planner` y `ecc:code-reviewer`, funciones `<50` líneas, etc. | Choca con tu paso 2–3 de `PROTOCOLO.md` (lectura perezosa + plan mínimo en tareas triviales + aprobación del dueño antes de codificar + subagentes propios). | **NO copiar `rules/common/` globalmente.** Tu `obsidian/PROTOCOLO.md` + `restricciones.md` sustituyen a `rules/common/`. De `rules/`, importa solo reglas específicas de lenguaje si realmente aportan (p. ej. `rules/typescript/security.md`). |
| **4** | **GateGuard (`+45 %` turnos) sobre archivos de Obsidian**<br>`gateguard-fact-force.js` está ACTIVO por defecto en perfil `standard` y bloquea el primer `Edit`/`Write` de cada archivo pidiendo hechos previos. | Fricción enorme al actualizar `obsidian/tareas.md`, `obsidian/log/AAAA-MM.md` o páginas wiki (te frena en operaciones rutinarias de documentación). | Eximir el vault con `GATEGUARD_EXEMPT_GLOBS="obsidian/**,.claude/plans/**"` o desactivarlo selectivamente (`ECC_GATEGUARD=off`) si prefieres que Brújula gobierne la lectura previa. |
| **5** | **`continuous-learning-v2` en Windows nativo (`#2489`)**<br>El daemon observer en segundo plano de `continuous-learning-v2` muere al cerrar el Job Object de Windows; además `observe-runner.js` lanza un subproceso en cada tool call. | Overhead de procesos en Windows sin beneficio del observer automático. | En Windows nativo: deshabilitar hooks de observación (`ECC_DISABLED_HOOKS="pre:observe,post:observe:continuous-learning"`) y usar `/learn-eval` manualmente al cerrar sesiones complejas (o correr el observer solo si trabajas en WSL2). |
| **6** | **`doc-file-warning.js` y `obsidian/`**<br>*Verificado en código (`scripts/hooks/doc-file-warning.js:22-38`):* usa **denylist** solo para nombres en MAYÚSCULAS (`NOTES|TODO|SCRATCH|TEMP|DRAFT|BRAINSTORM|SPIKE|DEBUG|WIP.(md\|txt)`). | **Buena noticia:** `obsidian/INDICE.md`, `PROTOCOLO.md`, `vision.md`, `wiki/*.md` **NO** disparan falsos positivos. Solo avisaría si crearas `obsidian/TODO.md` o `obsidian/NOTES.md` en mayúsculas. | Mantener tu convención actual (`tareas.md`, `inbox/` en minúsculas). Cero conflicto. |
| **7** | **`.governance/docs-map.json` + `audit-docs.py` vs `[[wikilinks]]`**<br>`docs-governance` permite mapear roles lógicos a `obsidian/` sin duplicar archivos, pero `audit-docs.py` valida links Markdown estándar `[texto](ruta)`, no `[[wikilinks]]`. | El auditor servirá para integridad de rutas, estructura y `HEAD` diffs, pero no validará enlaces `[[...]]` de Obsidian. | Usar `.governance/docs-map.json` para que cualquier skill de ECC sepa dónde están tu constitución/mapa/estado/ADRs, pero seguir usando Obsidian (o un check ligero propio) para validar `[[wikilinks]]`. |

> [!NOTE]
> **Ojo con `stop:format-typecheck` y `hookify` versionado:**
> - `stop:format-typecheck` ejecuta Prettier/Biome + `tsc` en cada turno `Stop` (hasta 300s). Útil en repos TS, molesto en tareas solo de wiki: puedes desactivarlo o dejarlo en `strict`.
> - Las reglas `hookify` **versionadas en git** están desactivadas por seguridad por defecto en ECC; para activarlas en un repo tuyo confiable hay que usar archivos locales gitignored (`.claude/hookify.*.local.md`) o activar `ECC_HOOKIFY_ALLOW_TRACKED=1` tras revisarlas.

---

## 5. Arquitectura concreta de conjugación (Mapa 1 a 1)

Así queda cada paso de tu **`PROTOCOLO.md`** potenciado con ECC, sin duplicar nada:

| Paso de `llm-wiki-brujula` | Dueño principal | Pieza de ECC que se acopla | Cómo trabajan juntos |
|---|---|---|---|
| **0. Inicio de sesión** | Brújula (`restricciones.md` + `vision.md` + `tareas.md`) | `session:start` (acotado) | `SessionStart` recuerda contexto técnico reciente; `CLAUDE.md`/`AGENTS.md` exige lectura cero de `restricciones.md` + `INDICE.md`. |
| **1–2. Contexto y clasificación** | Brújula (lectura perezosa objetiva + grep-first) | `code-explorer` (solo si falta wiki o es exploración grande) | Primero se consulta la wiki; si un área es nueva o grande, `code-explorer` investiga y sus hallazgos actualizan la wiki. |
| **3. Planificación** | Brújula (`.claude/plans/AAAA-MM-DD-tema-plan.md` + subagentes `.claude/agents/agente-<area>.md`) | `ecc:planner` / `ecc:architect` (áreas sin subagente propio) + **`plan-canvas`** + `plan-orchestrate` | Tus subagentes de área delicada mandan en su dominio; para arquitectura general usas `ecc:architect`/`ecc:planner`; apruebas el plan visualmente en **`ecc-plan-canvas`**. |
| **4. Implementación** | Agente principal (Claude / Codex / Antigravity) | `tdd-guide`, `build-error-resolver`, `hookify-runtime`, `config-protection`, `block-no-verify` | Los hooks blindan `vision.md`, `historico/` y `restricciones.md` en tiempo real mientras implementas paso a paso. |
| **5. Pruebas y verificación** | Dueño + comando de pruebas | `code-reviewer`, `security-reviewer`, `silent-failure-hunter`, `verification-loop` | Antes de entregarte el cambio para probar, la IA pasa verificación objetiva + review desde contexto fresco. |
| **6. Documentar + Git** | Brújula (wiki + `log/AAAA-MM.md` + destilar/archivar plan + `tareas.md` + 1 commit) | Hookify `warn-commit-without-wiki` + `pre-bash-commit-quality` + `/learn-eval` | Hookify recuerda/verifica que el commit incluya docs + log; `/learn-eval` propone si algún bug raro va a `wiki/errores/` o `restricciones.md`. |
| **Cierre de sesión (anti-`/clear`)** | Brújula ("cierra la sesión" → 5–15 líneas en `log/`) | `suggest-compact` / `context-gate` + `pre-compact` | ECC detecta automáticamente presión de contexto y dispara el aviso para ejecutar el rito de Brújula antes de `/clear`. |
| **Traspaso multi-IA (Herdr)** | Brújula (`tareas.md` como semáforo) | `ecc memory handoff` (`.ecc/memory/project/`) | Claude/Codex/Antigravity se pasan estado táctico efímero vía `ecc memory handoff`; al cerrar, lo duradero sube a `obsidian/`. |

---

## 6. Plan de adopción en 3 niveles (elige tu punto dulce)

### Nivel 1 — Ligero / Cero fricción (15 minutos, ideal para probar hoy)
**Objetivo:** Añadir el poder táctico de ECC sin tocar el flujo de Brújula ni pagar overhead de hooks pesados.
- Instala ECC con perfil `minimal` o plugin con `ECC_HOOK_PROFILE=minimal`:
  ```powershell
  npx ecc-universal@2.2.3 setup
  # Elegir: Global user + hook profile "minimal" (activa hookify-runtime + block-no-verify + session-start/end sin GateGuard ni observe.sh)
  ```
- **NO** instales `rules/common/`.
- Usa bajo demanda:
  - `ecc-plan-canvas open .claude/plans/<plan>.md` para revisar planes visualmente.
  - Agentes `ecc:code-reviewer`, `ecc:security-reviewer`, `ecc:tdd-guide`, `ecc:build-error-resolver` antes del commit.
  - `/learn-eval` tras resolver bugs complejos para alimentar `obsidian/wiki/errores/`.

### Nivel 2 — Híbrido recomendado (el punto dulce real)
Todo lo del Nivel 1, más **4 piezas concretas** dentro de tu proyecto (y luego en `plantilla/` de `llm-wiki-brujula`):

1. **Variables de entorno afinadas para Windows + Brújula:**
   ```powershell
   # En tu perfil de PowerShell o entorno de usuario:
   $env:ECC_HOOK_PROFILE = "standard"
   $env:ECC_DISABLED_HOOKS = "pre:observe,post:observe:continuous-learning,stop:format-typecheck"
   $env:GATEGUARD_EXEMPT_GLOBS = "obsidian/**,.claude/plans/**"
   $env:ECC_SESSION_START_MAX_CHARS = "2500"
   # Opcional si prefieres desactivar GateGuard del todo:
   # $env:ECC_GATEGUARD = "off"
   ```
2. **3 reglas Hookify que hacen cumplir Brújula determinísticamente** (en `.claude/hookify.*.local.md`, que `.gitignore` excluye o activando `ECC_HOOKIFY_ALLOW_TRACKED=1`):

   - **`.claude/hookify.block-vision-edit.local.md`** (protege `vision.md`):
     ```markdown
     ---
     name: block-vision-edit
     enabled: true
     event: file
     action: block
     conditions:
       - field: file_path
         operator: regex_match
         pattern: obsidian[/\\]vision\.md$
     ---
     PROTOCOLO BRÚJULA: `obsidian/vision.md` solo la edita el dueño.
     Propón el texto en el chat y espera confirmación explícita antes de modificarla.
     ```

   - **`.claude/hookify.block-historico-edit.local.md`** (protege `historico/` congelado):
     ```markdown
     ---
     name: block-historico-edit
     enabled: true
     event: file
     action: block
     conditions:
       - field: file_path
         operator: regex_match
         pattern: obsidian[/\\]historico[/\\]
     ---
     PROTOCOLO BRÚJULA: `obsidian/historico/` es material CONGELADO (solo arqueología). No lo edites ni lo uses como referencia activa.
     ```

   - **`.claude/hookify.warn-commit-brujula.local.md`** (recordatorio antes de `git commit`):
     ```markdown
     ---
     name: warn-commit-brujula
     enabled: true
     event: bash
     action: warn
     conditions:
       - field: command
         operator: regex_match
         pattern: \bgit\s+commit\b
     ---
     CHECKLIST BRÚJULA antes de commitear:
     1. ¿Actualizaste las páginas afectadas de `obsidian/wiki/` (y su fecha `actualizado:`)?
     2. ¿Agregaste entrada en `obsidian/log/AAAA-MM.md`?
     3. ¿Destilaste y archivaste el plan en `.claude/plans/` si lo hubo?
     4. ¿Moviste la tarea en `obsidian/tareas.md` a Hecho?
     ```

3. **Mapeo de roles para skills de gobernanza ECC (`.governance/docs-map.json`):**
   ```json
   {
     "constitution": "obsidian/PROTOCOLO.md",
     "agents": "AGENTS.md",
     "map": "obsidian/INDICE.md",
     "status": "obsidian/tareas.md",
     "history": "obsidian/log",
     "adr_dir": "obsidian/wiki/decisiones",
     "adr_index": "obsidian/wiki/decisiones/LEEME.md"
   }
   ```
   *(Nota: `history` en `audit-docs.py` espera un archivo, no un directorio; si quieres correr `audit-docs.py --scope spine`, apunta `"history"` al log del mes activo o a un índice `obsidian/log/LEEME.md`.)*

4. **Una cláusula corta en `obsidian/PROTOCOLO.md` ("Uso opcional de ECC"):**
   - Si ECC está instalado: usar `ecc:code-reviewer` / `ecc:security-reviewer` antes del paso 6, `ecc-plan-canvas` para aprobar planes de `.claude/plans/`, y redirigir cualquier hallazgo de `/learn-eval` o `growth-log` a `obsidian/wiki/errores/` (nunca crear `docs/adr/` ni `plans/` fuera de Brújula).

### Nivel 3 — Power-user Multi-IA (tu setup actual: Herdr + Claude + Codex + Antigravity)
- Instalar ECC guiado para **Claude + Codex**:
  ```powershell
  npx ecc-universal@2.2.3 install --guided --harness claude --harness codex --claude-scope user --claude-hooks minimal --profile core
  ```
- Y si quieres también en **Antigravity**:
  ```powershell
  npx ecc-universal@2.2.3 install --profile minimal --target antigravity-home --dry-run
  ```
- Instalar `ecc-universal` globalmente (`npm install -g ecc-universal`) para tener `ecc memory` y `ecc-plan-canvas` en `PATH` desde cualquier pestaña de Herdr (Claude, Codex o Antigravity).
- Flujo de traspaso limpio en Herdr:
  1. `obsidian/tareas.md` marca quién toma qué (`en curso (Claude)` / `en curso (Codex)`).
  2. Al pasar la posta de Claude a Codex (o viceversa), el agente saliente corre `ecc memory handoff --from claude --target codex --title "..."`.
  3. El agente entrante lee `obsidian/restricciones.md` + `ecc memory search ...`, ejecuta su parte, y al cerrar destila lo permanente en `obsidian/wiki/` + `obsidian/log/`.
- Activar `ECC_CONTEXT_GATE_MODE=enforce` (junto con `autoCompactEnabled: false` en Claude) si quieres que el cierre de sesión al 90 % sea obligatorio y nunca te sorprenda una compactación con pérdida.

---

## 7. Hoja de ruta sugerida: `llm-wiki-brujula` v3.0 ("Brújula + ECC Ready")

Si quieres retroalimentar tu propio repo [`cysalguero/llm-wiki-brujula`](https://github.com/cysalguero/llm-wiki-brujula) sin perder su esencia minimalista ni crear dependencia obligatoria con ECC, los cambios serían quirúrgicos y 100 % opt-in:

1. **Añadir una guía corta `INTEGRACION-ECC.md`** en la raíz del repo con el mapa de propiedad (Brújula = cerebro permanente; ECC = motor táctico + hooks), los perfiles recomendados (`minimal` / `standard` afinado) y el aviso de NO cargar `rules/common/` encima del protocolo.
2. **Añadir `plantilla/.claude/hookify/` (o plantillas en `plantilla/obsidian/_plantillas/hookify/`)** con las 3 reglas Hookify listas para activar (`block-vision-edit`, `block-historico-edit`, `warn-commit-brujula`) + una plantilla para convertir reglas de `restricciones.md` en bloqueos regex.
3. **Añadir una subsección de 8 líneas en `plantilla/obsidian/PROTOCOLO.md`**: *"Integración opcional con ECC"* (regla anti-split-brain: nunca usar `docs/adr/` ni `plans/` en raíz ni dejar lecciones solo en `~/.claude/`; todo lo permanente termina en `obsidian/`).
4. **Añadir en `plantilla/.gitignore`**:
   ```gitignore
   .obsidian/
   .claude/*.local.md
   .ecc/memory/project/
   ```
5. **Conservar intacto el núcleo de v2.0**: que cualquier persona pueda seguir clonando `plantilla/` y trabajando en 15 minutos **sin** ECC, y que quien tenga ECC gane guardrails deterministas, aprobación visual de planes y agentes tácticos sin duplicar una sola fuente de verdad.
