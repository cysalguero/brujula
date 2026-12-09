# Auditoría arquitectónica independiente — `llm-wiki-brujula` → v3.0 en Orca

**Fecha:** 2026-12-09 · **Alcance:** repo completo (23 archivos), `analisis-brujula-ecc.md`, código real de ECC (`agents/`, `scripts/hooks/`, `rules/`, adaptadores), y entorno real de esta máquina (Orca CLI, `~/.claude/settings.json`, `~/.codex/hooks.json`, agentes y modelos instalados).
**Modo:** solo lectura sobre el repo. Nada editado, movido ni creado dentro de `C:\Users\juanc\Desktop\llm-wiki-brujula`.

---

## Hechos verificados en esta máquina (base de toda la auditoría)

| Hecho | Fuente |
|---|---|
| Agentes instalados en Orca: **claude (default), codex, opencode, gemini, antigravity** | `orca agent installed --json` |
| Modelo por defecto de Claude en Orca: **`claude-opus-5[1m]`** (Opus 5, 1M contexto) | `orca agent models --agent claude` |
| **Codex está desconectado** ("The provider account is signed out") | `orca agent models --agent codex` |
| **Gemini CLI no acepta `--model` al lanzar** | `orca agent models --agent gemini` |
| OpenCode instalado, pero sin listado de modelos para este host/workspace | `orca agent models --agent opencode` |
| Antigravity sirve **`claude-opus-5-5` y `claude-sonnet-5-5`** además de `gemini-4-neon/carbon/hydrogen` y 3 orquestadores | `orca agent models --agent antigravity` |
| **Orca es dueña de los 16 slots de hooks de Claude Code** (SessionStart, UserPromptSubmit, PreToolUse, PostToolUse, Stop, SubagentStart/Stop, StopFailure, TeammateIdle, PostToolUseFailure, PermissionRequest, PostCompact, Elicitation, ElicitationResult, PostToolBatch) → todos a `~/.orca/agent-hooks/orca-agent-hook.exe`. El `statusLine` también es de Orca. | `~/.claude/settings.json` |
| **Orca es dueña de los 9 hooks de Codex** → `~/.orca/agent-hooks/codex-hook.cmd` | `~/.codex/hooks.json` |
| `orca agent hooks on\|off` gestiona esas entradas | `orca agent hooks --help` |
| Config actual: `effortLevel: high`, `claude-opus-5: high`, `claude-opus-5-5: xhigh`, `autoCompactEnabled: true` | `~/.claude/settings.json` |
| No hay `~/.claude/agents/` ni `~/.claude/CLAUDE.md` global | `ls ~/.claude` |
| Worktrees: `~`, `lgnd/main`, `mascotas/main`, `llm-wiki-brujula/main`. **Cero worktrees hijos** → el paralelismo aún no está en uso | `orca worktree list` |
| Orca soporta harnesses más allá de los instalados: **OMP**, **Pi** (`--effort`→`--thinking`), **DeepSeek Harness (`dsh`)** | `orca agent launch --help` |
| ECC: **72 agentes, 328 skills, 66 hooks, 122 archivos de reglas, 20 directorios de harness** | conteo directo del clon |
| ECC: `rules/common/` = **2.936 palabras** (~4.000 tokens) que se cargan en bloque | `wc -w rules/common/*.md` |
| ECC: los **72/72 agentes** llevan el mismo boilerplate "Prompt Defense Baseline"; total 68.580 palabras (~950 por agente) | `grep -l` + `wc -w` |
| ECC: `gateguard-fact-force.js` = **2.848 líneas**; `hookify-runtime.js` = 784 líneas (con sandbox `vm`, timeout de regex 25ms, `TRUST_BOUNDARY` anti-inyección) | `wc -l`, lectura del código |
| ECC resuelve multi-harness **por generación**: `agent-convert.js`, `gemini-adapt-agents.js`, `qwen-adapt-agents.js`, `build-opencode-agents.js`, `build-pi-core.js`, `harness-adapter-compliance.js` | `ls scripts/` |

---

# TEMA 1 — Auditoría crítica de Brújula v2.0 y de `analisis-brujula-ecc.md`

## 1.1 Qué aporta valor real al construir un SaaS

| Pieza | Veredicto |
|---|---|
| `restricciones.md` (~200 tokens, lectura cero) | **Consérvela.** Relación valor/coste imbatible. Único defecto: es blanda (nada verifica que se leyó). |
| `vision.md` con derecho a veto | **Consérvela y protéjala.** Es lo único genuinamente diferencial frente a ECC, y en SaaS importa más que en una librería: desempata decisiones de producto, no solo de código. |
| `wiki/errores/` (post-mortems) | **Consérvela.** Es el único activo del sistema que *compone*: cada bug raro resuelto reduce el coste de todos los futuros. |
| `wiki/decisiones/` | Consérvela. Evita re-litigar. Bonus: los nombres `AAAA-MM-DD-*.md` mergean sin conflicto. |
| Un commit = código + docs | **Buena intención, frágil en paralelo.** Ver §1.2(a). |
| `obsidian/planes` persistidos | **Consérvelos**, pero sáquelos de `.claude/`. Ver Tema 5. |

## 1.2 Qué es frágil, ingenuo, burocrático o propenso a fallar

### (a) `tareas.md` como semáforo anti-conflicto es el fallo estructural más grave — y en Orca es contraproducente

Es un mutex implementado en un archivo de texto: sin atomicidad, sin locking, mantenido por cooperación voluntaria de agentes que pueden no leerlo. En Orca con worktrees paralelos es **peor que inútil**:

- Cada worktree es un checkout git distinto → `obsidian/tareas.md` es un **archivo diferente por worktree**. El Worker A escribe "en curso (A)" en su rama; el Worker B nunca lo ve.
- Al mergear, todos los workers han editado **las mismas líneas del mismo archivo de prosa** → conflicto de merge garantizado en cada PR.

**El semáforo no previene conflictos: los crea.** Y es doble fuente de verdad: el estado real de coordinación en Orca ya vive en `orca orchestration task-create/task-list/task-update/dispatch` + `orca worktree ps`, que sí es atómico, centralizado y auditable por el coordinador.

### (b) "Toda modificación de archivo exige leer la wiki" es falsa economía invertida

La regla es binaria: si la tarea modifica cualquier archivo → lectura obligatoria. En un SaaS real, 60-70% de los cambios son triviales (copy, una clase de Tailwind, bump de dependencia). El coste no son solo tokens: es **latencia por turno** y contaminación del contexto con páginas que no cambian ninguna decisión.

Y hay una ironía de caché: con prompt caching, releer el mismo prefijo cuesta ~0,1× — **pero solo si está en el prefijo estable**. La wiki se lee *después* del prompt del usuario, en posición volátil, así que no se cachea bien. La regla paga precio completo por información repetida.

**Mejor criterio:** por *superficie de riesgo* (¿toca auth, pagos, esquema, entrada de usuario, código con post-mortem previo?), no por "modifica archivo". Y meter `restricciones` + el INDICE en el prefijo cacheado (gancho), no en lecturas por turno.

### (c) La "señal de cumplimiento verificable" no es verificable

Es **autodeclarada por el mismo agente al que audita**. Un agente que se salta el protocolo también se salta la anotación; un agente obediente puede anotarse sin haber leído la wiki. Mide obediencia-a-una-línea, no cumplimiento. En SaaS, lo verificable son hooks de git y CI — no un sistema de honor.

### (d) El protocolo asume un dueño síncrono; Orca es asíncrono

"No se toca código sin plan aprobado por el dueño" + paso 5 "el dueño prueba en el entorno real". Con 3-5 workers en paralelo, el dueño es a la vez cuello de botella y **único verificador**.

**Y aquí está el hueco más grande de cara a SaaS: Brújula v2.0 no menciona ni una vez tests, typecheck, build, lint, CI, migraciones de base de datos ni rollback.** Para una metodología que aspira a "calidad al 100%", la verificación es enteramente humana y manual. Eso no escala a un worker, menos a cinco.

### (e) "Los subagentes SOLO planifican, nunca implementan" está sobrevalorada hoy

Tenía sentido cuando los modelos no seguían instrucciones. Con Opus 5 el coste real del patrón es: el subagente planificador **re-explora el código desde cero** (contexto frío, sin caché compartida con el padre), escribe un plan, y el padre **vuelve a explorar** para ejecutarlo. Doble exploración, doble coste, y el plan es un cuello de botella *lossy*: contiene la conclusión del subagente, no su comprensión.

**La inversión correcta:** subagente de solo-lectura para **AUDITAR** (contexto fresco sobre un diff pequeño = barato y de alta señal), agente principal para **planear + ejecutar** (contexto caliente = donde está el valor). Planificar en subagente es el peor de los dos mundos.

### (f) `historico/`, `_plantillas/` e `inbox/` son burocracia neta a este tamaño

- `historico/` es una carpeta cuyo propio LEEME dice "no la uses". Si no se usa, bórrela: **git ya es el histórico**.
- `_plantillas/` son 3 plantillas de ~10 líneas que cualquier LLM genera de memoria. Mantener solo si Obsidian las usa como templates reales; si no, van como bloques de código en el PROTOCOLO.
- `inbox/` depende de un ritual humano que casi nunca sobrevive. Mantener solo si ya lo usa de verdad.

### (g) El acoplamiento a `.claude/` es más profundo de lo que admite el README

El README dice "`obsidian/` es el cerebro, `.claude/` es el motor, lo efímero se destila hacia lo permanente". Pero `.claude/plans/` es la **memoria de trabajo del paso 3 del flujo obligatorio** y `.claude/agents/` es el **único registro de subagentes**. Con Codex, OpenCode o DeepSeek, el motor desaparece y el protocolo se rompe justo en su parte más valiosa — en silencio. Detalle revelador: `GEMINI.md` lleva hardcodeado un rol de "IA ligera" que la realidad de hoy ya desmiente (Antigravity sirve Claude Opus 5.5).

## 1.3 `analisis-brujula-ecc.md`: aciertos

1. **La tesis de ortogonalidad** (Brújula = cerebro/constitución; ECC = sistema operativo del harness) es correcta y bien argumentada. Es la conclusión acertada del documento.
2. **Verificó código de verdad.** `doc-file-warning.js` usa denylist solo en MAYÚSCULAS → cero falsos positivos con `tareas.md`/`inbox/`. Comprobado: correcto.
3. **Subestima a su favor la calidad de `hookify-runtime.js`**: 784 líneas con sandbox `vm`, timeout de regex de 25ms, topes de reglas/condiciones y un `TRUST_BOUNDARY` explícito que marca las reglas locales como datos no confiables. Es mejor ingeniería de lo que el doc sugiere.
4. **El riesgo de split-brain de memoria** (5 almacenes en ECC vs. 1 en Brújula) es real, y la mitigación propuesta (frontera estricta: todo lo permanente solo en `obsidian/`) es la correcta.
5. **La advertencia de no copiar `rules/common/`** es correcta y la verifiqué: 2.936 palabras (~4.000 tokens) que se cargan en bloque y contradicen el protocolo (ordenan TDD 80%, `gh search` siempre, delegar de inmediato a `ecc:planner`).
6. **El detalle de `.governance/docs-map.json`** (que `audit-docs.py` espera un archivo y no un directorio en `history`) indica lectura real del código, no lectura del README.

## 1.4 `analisis-brujula-ecc.md`: errores, omisiones y obsolescencias

### Error 1 — Está escrito para Herdr. El entorno es Orca.
Las secciones 3.5 y 6-Nivel 3 (handoff multi-IA "en Herdr") están **obsoletas en bloque**. Orca tiene su propio plano de orquestación: `orca orchestration send/ask/reply`, mailbox por Run, tareas, dispatch, worktrees gestionados. `ecc memory handoff` es aquí **redundante y peor**: escribe un paquete en `.ecc/memory/project/handoffs/` (gitignored) que **no despierta al otro agente**, mientras `orca orchestration send` sí lo hace y queda auditado.

### Error 2 (crítico) — No detecta que Orca es dueña de TODOS los hooks de esta máquina
Verificado arriba: los 16 slots de hooks de Claude Code, los 9 de Codex y el `statusLine` apuntan a binarios de Orca, y `orca agent hooks on|off` las gestiona. Un instalador de ECC que escriba el bloque `hooks` de `settings.json` puede **dejar a Orca ciega** (pierde estado de agente, statusline, notificaciones); e inversamente, `orca agent hooks on` puede borrar las entradas de ECC.

**Esta es la razón técnica decisiva para no instalar la capa de hooks de ECC en esta máquina — y el documento la recomienda alegremente en los Niveles 1, 2 y 3.** Tampoco menciona que el perfil `minimal` ya engancha `hookify-runtime` a esos mismos eventos.

### Error 3 — Suposición obsoleta sobre el reparto de modelos
Asume Claude = terminal pesada, Gemini = editor ligero. Hoy Antigravity expone `claude-opus-5-5` y `claude-sonnet-5-5`. El eje de decisión ya no es "marca ligera vs. pesada" sino **"qué pool de cuota paga esta tarea"**.

### Error 4 — Recomienda `autoCompactEnabled: false`
Hoy está en `true`. Apagarlo sin un sustituto fiable convierte una auto-compactación (pérdida acotada) en un **hard stop a mitad de tarea** en un worker desatendido. Para SaaS con workers paralelos: mantener auto-compact ON, y resolver la pérdida escribiendo estado al disco con frecuencia (plan/log), no quitando la red de seguridad.

### Error 5 — Sobreestima `plan-canvas`
Un servidor local en `127.0.0.1:4517` para aprobar planes en navegador: **Orca ya es un IDE** con pestañas de archivo, diffs (`orca file open`, `orca file diff`) y comentarios de worktree. La "coincidencia de oro" de `.claude/plans/` es real, pero el valor marginal del canvas es bajo y añade un proceso, un puerto y una dependencia npm global.

### Error 6 — La hoja de ruta v3.0 (§7) es tímida y mal dirigida
Propone 5 cambios "quirúrgicos y 100% opt-in" que esencialmente añaden un documento de integración y 3 archivos hookify. **No toca ninguno de los problemas estructurales (a)-(e).** Pide "conservar intacto el núcleo de v2.0" — pero el núcleo tiene el bug del semáforo y el agujero de verificación. v3.0 tiene que **rediseñar**, no decorar.

### Error 7 — Omisión total de tests, CI y calidad mecánica
Recomienda agentes de ECC para "verificar", pero no plantea que la verificación deba ser **del repositorio** (un script propio + CI), no de un agente. Un revisor LLM es complemento de `npm test`, nunca sustituto.

---

# TEMA 2 — Versión propia inspirada en ECC + selección de agentes

## 2.1 Mecanismos de ECC que merecen absorberse como piezas propias

| Idea de ECC | Por qué vale | Pieza propia de Brújula |
|---|---|---|
| **hookify** (markdown → bloqueo determinista) | **La idea**, no el runtime: convertir reglas blandas en enforcement. | `.brujula/verificar.mjs` + **hooks de git** (`.githooks/pre-commit`). Funciona con Claude, Codex, Gemini, OpenCode, DeepSeek **y con el dueño a mano**. No colisiona con Orca. |
| **`verification-loop`** (build→types→lint→test→grep seguridad→diff) | **Alto.** Es el hueco #1 de Brújula. | `npm run verificar` declarado en el PROTOCOLO como paso 5 obligatorio. Un comando, no un agente. |
| **Revisores con contexto fresco** | **Alto** — el valor es el contexto fresco, no el prompt. | 4-5 revisores propios, cortos, en formato neutro. |
| **`/learn-eval`** (rúbrica Save/Improve/Absorb/Drop) | Medio-alto. Es su rito de cierre, pero con criterio explícito. | Añadir las 4 salidas al rito "cierra la sesión". Cero código. |
| **Generación multi-harness** (`agent-convert.js`, `gemini-adapt-agents.js`, `qwen-adapt-agents.js`, `build-opencode-agents.js`, `harness-adapter-compliance.js`) | **Alto, y es lo más subestimado del doc comparativo.** ECC ya resolvió el Tema 5: una fuente canónica → 20 adaptadores generados → un verificador de sincronía. | `.brujula/gancho.md` + `generar.mjs`. Ver Tema 5. |
| **`context-gate` / `suggest-compact`** | Medio. | No hace falta hook: el PROTOCOLO pide checkpoint al plan cada N pasos. Orca ya notifica. |
| **`AgentShield`** (auditar tu propia config: permisos amplios, secretos) | Medio-alto para SaaS. | Un check dentro de `verificar.mjs`: grep de secretos + revisión de `permissions` locales. |

## 2.2 Mecanismos de ECC que son ruido o sobre-ingeniería aquí

| Pieza | Veredicto y por qué |
|---|---|
| `rules/common/` (2.936 palabras) | **Rechazar.** Verificado: contradice el flujo (TDD 80% obligatorio, `gh search` siempre, delegación inmediata a `ecc:planner`). PROTOCOLO + restricciones ya ocupan ese lugar. |
| **GateGuard** (`gateguard-fact-force.js`, 2.848 líneas) | **Rechazar.** Bloquea el primer Edit/Write de cada archivo exigiendo "hechos" previos, con +45% de turnos declarado. Pagar 45% más turnos para forzar algo que el PROTOCOLO ya pide. |
| `continuous-learning-v2` / `observe-runner` | **Rechazar sin matices.** Lanza un subproceso por tool call y el daemon muere con el Job Object de Windows. Esta máquina es Windows 11 nativo. |
| `stop:format-typecheck` (hasta 300s por turno) | **Rechazar.** Pone el typecheck en el lugar equivocado (cada Stop en vez de pre-commit). Va a `verificar.mjs`. |
| **328 skills + 99 comandos** | **Rechazar en bloque.** El coste no es solo tokens: es coste de decisión. |
| `ecc memory` / 5 almacenes | **Rechazar.** Redundante con Orca + `obsidian/`. |
| `plan-canvas` | **Rechazar.** Orca ya hace diffs y comentarios. |
| "Prompt Defense Baseline" (en 72/72 agentes) | **Borrar al reescribir.** El anti-inyección correcto en Brújula es una línea en `restricciones.md` + **no dar Bash/Write a los revisores**. |

## 2.3 Veredicto sobre incorporar los agentes de ECC

**No los incorpore como archivos de ECC. Reescríbalos como 5 agentes propios.** Argumentos medidos:

- **Coste de contexto permanente.** 72 agentes × ~950 palabras = 68.580 palabras (~91K tokens). No se cargan enteros, pero el harness **sí carga la `description` de cada agente registrado**: 72 descripciones ≈ 3.500-4.000 tokens pagados en cada sesión, más el coste de que el modelo tenga que elegir entre 72.
- **El contenido real es delgado.** Verificado `silent-failure-hunter.md`: 59 líneas, de las cuales ~12 son boilerplate de defensa y ~35 son una checklist genuinamente útil (catch vacíos, logging insuficiente, fallbacks peligrosos, propagación de errores perdida, falta de timeouts/rollback). **Eso cabe en 25 líneas suyas.** El valor es la checklist, no el agente.
- **La mayoría son irrelevantes:** `bengali-reviewer`, `gdscript-reviewer`, `harmonyos-app-resolver`, `homelab-architect`, `network-troubleshooter`, `fsharp-reviewer`… 60 de los 72 no tocan su stack.

### Los 5 que merecen existir en Brújula (reescritos, ≤60 líneas cada uno)

| Agente propio | Inspirado en | Rol | Herramientas | Cuándo se usa |
|---|---|---|---|---|
| `revisor-codigo.md` | `code-reviewer`, `typescript-reviewer`, `react-reviewer` | **Auditar** | Read, Grep, Glob | Siempre, sobre el diff, antes del commit |
| `cazador-fallos-silenciosos.md` | `silent-failure-hunter` | **Auditar** | Read, Grep, Glob | Código con I/O, async, pagos, webhooks |
| `revisor-seguridad.md` | `security-reviewer` + AgentShield | **Auditar** | Read, Grep, Glob | Auth, entrada de usuario, endpoints, RLS, secretos |
| `revisor-datos.md` | `database-reviewer` | **Auditar / documentar** | Read, Grep, Glob, Write(solo `obsidian/planes/`) | Migraciones, esquema, RLS de Supabase, índices |
| `explorador.md` | `code-explorer` | **Investigar** | Read, Grep, Glob, Write(solo `obsidian/wiki/`) | Área nueva o sin página wiki |

**Rol = AUDITAR, no planificar.** Esto invierte deliberadamente la regla de v2.0, por la razón de §1.2(e): el valor de un subagente es el contexto fresco sobre un diff pequeño; su no-valor es re-explorar el repo para producir un plan que el padre debe re-digerir. Excepciones justificadas: `explorador` y `revisor-datos` sí producen documento, porque ahí el output **es** conocimiento duradero.

### Lo que NO incorporar, y por qué

- **`tdd-guide`** → sus herramientas son `Read, Write, Edit, Bash`: implementa. Y "80% de cobertura" es una **política**, no un agente: va al PROTOCOLO.
- **`build-error-resolver`** y sus 10 variantes por lenguaje → el agente principal, que tiene el error en pantalla y el contexto caliente, lo arregla más barato que un subagente que relee todo.
- **`code-simplifier`, `refactor-cleaner`, `performance-optimizer`** → tienen Write/Edit (dos manos escribiendo = conflictos), y `performance-optimizer` son 455 líneas.
- **`planner` / `architect`** → `model: opus` con herramientas de solo lectura: es un Opus caro re-explorando para producir texto que el Opus principal ya podía producir con la caché caliente.

### Reglas duras para que los agentes no inflen el contexto

1. **Techo de 5 agentes.** Si quiere el sexto, borre uno. (72 descripciones ≈ 4K tokens permanentes; 5 ≈ 250.)
2. **≤60 líneas cada uno.** Sin boilerplate anti-inyección, sin repetir la wiki.
3. **`description` de una línea con disparador explícito** ("Úsalo sobre el diff antes de commitear cuando la tarea toque X"). Las descripciones prescriptivas ("llámalo cuando…") dan lift medible sobre las meramente descriptivas.
4. **Sin Write/Edit salvo a su carpeta de salida.** Un auditor que puede escribir código deja de ser auditable.
5. **Invocación sobre el DIFF, no sobre el repo** (`git diff` + páginas wiki del área). Acota el coste a casi nada.
6. **Tope explícito de delegación en el PROTOCOLO.** Opus 5 delega a subagentes con más facilidad que su predecesor y cada subagente re-establece contexto desde cero: "no lances un subagente para algo que resuelves en 3-4 tool calls; nunca más de 3 revisores en paralelo".

---

# TEMA 3 — Economía real de tokens/cuota vs. calidad al 100%

## 3.1 La hipótesis, corregida con números

> *"Opus trabaja mejor y se gasta más rápido; Gemini se gasta más lento con menos calidad; quizá Opus solo debería planear."*

**Es parcialmente correcta, pero por las razones equivocadas — y la conclusión que saca es probablemente un error neto en SaaS.**

**Precio por millón de tokens (tarifas Anthropic):**

| Modelo | Entrada | Salida | Contexto |
|---|---|---|---|
| Opus 5 | $5 | $25 | 1M |
| Sonnet 5 | $3 | $15 | 1M |
| Haiku 4.5 | $1 | $5 | 200K |

**Opus no es 10× Sonnet: es 1,67× por token.** Y 5× Haiku. Dato que casi nadie tiene en cuenta: **en los modelos actuales la ventana de 1M no tiene prima de contexto largo**. Su default `claude-opus-5[1m]` cuesta lo mismo por token que la de 200K — no está pagando sobrecoste por la ventana grande.

**Entonces, ¿por qué "se gasta más rápido"? Por volumen de tokens generados, no por precio unitario:**

1. **Thinking.** En Opus 5 el pensamiento está **activo por defecto** y se factura como salida ($25/M). Un turno con razonamiento profundo puede generar varias veces los tokens visibles.
2. **`effortLevel`.** Su config: global `high`, `opus-5: high`, `opus-5-5: xhigh`. El effort controla profundidad de pensamiento **y número de tool calls**. **Es la palanca de coste nº 1, y es la que no está usando.**
3. **Verbosidad y delegación.** Opus 5 escribe respuestas más largas, escribe archivos más largos, y delega a subagentes con más facilidad que su predecesor.
4. **Retrabajo.** El coste real de un fallo no es el turno fallido: es contexto quemado + rama sucia + un turno de diagnóstico + un turno de arreglo + re-verificación. Y un bug que llega a producción cuesta órdenes de magnitud más que cualquier token.

**El punto decisivo sobre Gemini/Antigravity:** no es "más lento de gastar" en términos absolutos — es **otro pool de cuota**. Antigravity no consume su cuota de Claude. Y verificado hoy, Antigravity sirve `claude-opus-5-5` y `claude-sonnet-5-5`. **Eso rompe la premisa "Gemini = menos calidad":** desde Antigravity puede ejecutar Claude Opus 5.5 pagando con cuota de Antigravity. La pregunta correcta no es *"qué modelo es mejor"*, es **"qué pool de cuota paga esta tarea"**.

## 3.2 El hecho técnico que invalida el patrón "uno planea, otro ejecuta"

**Las cachés de prompt son por modelo. Cambiar de modelo a mitad de una conversación invalida la caché completa.** Lectura de caché ≈ 0,1× del precio de entrada; escritura ≈ 1,25× (TTL 5 min) o 2× (1 h). Por tanto:

> En una sesión larga, el prefijo (gancho + restricciones + wiki del área + historial) se relee a 0,1×. Si Opus planifica y **Sonnet ejecuta**, Sonnet arranca con **caché frío y paga 1,25×** por reconstruir un prefijo que ya estaba caliente en Opus. El "ahorro" de 1,67× en precio unitario se consume con una o dos reconstrucciones de caché, y en muchas sesiones el traspaso sale **más caro** que haber seguido en Opus.

Encima, el plan en markdown es un **cuello de botella lossy**: el modelo fuerte ha visto el código real; el plan contiene su conclusión, no su comprensión. El ejecutor debe reconstruir ese entendimiento (más tokens) o ejecutar a ciegas (más fallos).

Y hay evidencia académica directa: delegar decisiones de alto nivel a un modelo distinto del ejecutor **ayuda en algunas combinaciones host/workflow y perjudica en otras, con efectos que se invierten entre workflows**; añadir más decisiones delegadas no mejora necesariamente, y **el ahorro de tokens puede no materializarse** (Wu, Chen, Wang, Li, Bao, Gao — *When Jev Helps and Hurts: Delegating High-Level Decisions in LLM Agent Workflows*, arXiv 2611.39088).

## 3.3 Cuándo SÍ funciona separar planificador y ejecutor

1. **Fan-out paralelo e independiente.** Opus descompone en N tareas disjuntas (archivos/módulos sin solape) y N workers baratos las ejecutan. El plan no es lossy porque cada tarea es autocontenida.
2. **Trabajo mecánico 100% especificable.** Renombrar en 40 archivos, añadir un campo a 12 formularios, migrar imports, generar tests desde una spec. Si el plan puede expresar literalmente el diff, el ejecutor barato basta.
3. **Verificación con contexto fresco.** El revisor *debe* ser otra invocación — no necesariamente otro modelo — justo porque no comparte el sesgo del implementador.
4. **Agotamiento de cuota.** Opus de Claude agotado → ejecutar en Antigravity. La razón no es calidad ni coste: es **disponibilidad**.

## 3.4 Cuándo FRACASA (y es el caso más común en SaaS)

1. **Bug raro / debugging duro.** El diagnóstico **es** el trabajo. Un plan del tipo "arregla el race condition en X" entregado a un modelo más débil produce un parche que trata el síntoma. Es exactamente lo que genera entradas en `wiki/errores/`.
2. **Refactor que cruza áreas.** El valor está en el modelo cargando el grafo de dependencias en su cabeza. No cabe en un plan.
3. **Esquema y migraciones.** Irreversibles o caras de revertir. Nunca delegar la ejecución.
4. **Cualquier tarea donde el ejecutor deba decidir algo que el plan no previó** — y siempre hay algo. Ahí el modelo más débil improvisa, y la improvisación es el origen del retrabajo.
5. **Sesiones largas de una sola tarea.** Pierde caché y contexto caliente a cambio de un descuento de 1,67× sobre el componente barato. Falsa economía casi siempre.

## 3.5 El reparto óptimo real para hacer SaaS

> **Regla de oro: no reparta por modelo. Reparta por `effort` y por fase.**
> El dato más importante de toda esta auditoría en materia de coste: **en Opus 5, `low` y `medium` rinden inusualmente bien** — a menudo por encima de lo que daban modelos anteriores en `xhigh`. El ahorro que busca no está en bajar de modelo; está en **bajar de effort dentro de Opus**, manteniendo caché caliente y contexto continuo.

| Fase | Agente / modelo | Effort | Por qué |
|---|---|---|---|
| Entender y planear lo difícil | claude / `opus-5[1m]` | `xhigh` | Es donde el gasto compra calidad irrecuperable después |
| Implementar, en la **misma** sesión | **el mismo Opus 5** | `high` | Caché caliente + contexto caliente. No rompa la sesión |
| Cambios mecánicos / fan-out | Sonnet 5 (o Opus en worker aparte) | `medium`/`low` | El plan es completo; el ejecutor no decide nada |
| Revisión pre-commit (sobre el diff) | Opus 5 en subagente | `low`/`medium` | Contexto fresco sobre diff pequeño: barato y de alta señal; Opus 5 mantiene precisión alta en revisión a effort bajo |
| **Verificación mecánica** | **ningún LLM** | — | `npm run verificar`: build, types, lint, tests, secretos. Tokens cero, determinista |
| Ingesta de wiki / docs / changelogs | Sonnet 5, Haiku 4.5 o Antigravity | `low` | Volumen alto, riesgo bajo, cero decisiones |
| Trabajo largo con cuota de Claude agotada | antigravity / `claude-opus-5-5` | — | Otro pool de cuota: decisión de disponibilidad |

### Palancas ordenadas por retorno (todas superiores a cambiar de modelo)

1. **Bajar `effort` por ruta** (de `high` a `medium` en trabajo rutinario). Es un campo. Haga un barrido `low/medium/high/xhigh` sobre tareas reales de `lgnd`/`mascotas` y **mida**.
2. **No romper la caché.** Un solo modelo por sesión; gancho estable byte a byte (sin fechas ni IDs interpolados); nada volátil antes del contenido estable. En Opus 5 el mínimo cacheable baja a **512 tokens**, así que incluso un gancho pequeño cachea.
3. **Topar subagentes.** Cada uno re-establece contexto desde cero.
4. **Instrucción de concisión.** Una instrucción corta recorta ~20% la longitud de respuesta en Opus 5 — y **el `effort` no sirve para eso**.
5. **Borrar el *scaffolding* de verificación de los prompts.** Opus 5 ya se autoverifica; decirle "verifica tu trabajo" causa sobre-verificación (tokens) sin ganancia. Es un **borrado**, no una reescritura.
6. **Eliminar el retrabajo con verificación mecánica.** El turno más caro es el que hay que repetir.

### Sobre "calidad al 100%"

La calidad en SaaS **no la da el modelo más caro: la dan los gates.** Un Sonnet con tests, typecheck, revisión de diff y migraciones revisadas entrega más calidad que un Opus sin ninguno de los cuatro. Su presupuesto de "calidad 100%" rinde más construyendo `verificar.mjs` y los 5 revisores que subiendo todo a `max`.

---

# TEMA 4 — Enrutamiento por sesión (Jev y alternativas) + punto de entrada en Orca

## 4.1 Jev: qué es realmente

Existe y es real. **Jev** es un modelo de decisión **"System-1"** de **TypeSafe AI**, lanzado en **septiembre de 2026**. No genera texto: recibe un estado y preguntas tipadas y devuelve respuestas tipadas con probabilidades calibradas. Latencias de **70-500 ms**; TypeSafe reporta ~200× de velocidad y ~400× de reducción de coste frente a la decisión equivalente hecha con un LLM. API comercial gestionada a **~$0,042 por millón de tokens de entrada, salida gratis**. Disponible vía OpenRouter.

Lo directamente relevante para su pregunta es **`jev-model-router`** (`github.com/Mandrilsquad1441/jev-model-router`): elige **modelo + nivel de reasoning effort** para una tarea en **~0,4 s**, combinando la decisión de Jev con **precios en vivo de OpenRouter** y puntuaciones de benchmark. Soporta **Claude Code (CLI y pestaña Code de Claude Desktop), Codex (CLI y app), Claude Desktop vía MCP, y clientes MCP genéricos (Cursor, VS Code, Windsurf)**. Requiere Node 20+ y una API key de OpenRouter o TypeSafe. Devuelve recomendaciones del tipo *"the best balance: Claude Fable 5.1 · effort `low`"* con coste y latencia estimados más alternativas. Instalación en Claude Code: `/plugin marketplace add Mandrilsquad1441/jev-model-router`. Límites declarados: **no analiza tareas de más de 6.000 caracteres**; sin API key cae a análisis de keywords offline (menos preciso) con catálogo empaquetado en vez de precios en vivo.

## 4.2 Veredicto: sirve como asesor, no como enrutador — y en Orca, hoy, aporta poco

**Cinco razones concretas:**

1. **Es un plugin de Claude Code / MCP, no de Orca, y el bucle está invertido.** Devuelve una *recomendación en texto dentro de la sesión*; no puede cambiar el modelo de la sesión en curso. En Orca el modelo se fija **al lanzar** (`orca agent launch --agent claude --model claude-opus-5 --effort high`; `--effort` requiere `--model`). La decisión que Jev quiere tomar ocurre **antes** de que exista la sesión que podría consultarlo.

2. **Recomienda sobre el catálogo de OpenRouter, no sobre su realidad.** Verificado hoy: Codex **desconectado**, Gemini CLI **sin `--model`**, OpenCode **sin listado de modelos** en este host. Un router que recomiende "usa GPT-6 con effort medium" produce una recomendación **inejecutable**. Y lo más importante: Jev razona sobre **precio por token**, no sobre **qué cuota de suscripción le queda** — que es su restricción real.

3. **No modela el coste de cambiar de modelo: la caché.** Un router que optimiza $/token y recomienda bajar de modelo a mitad de trabajo le hace perder el prefijo cacheado (0,1× → 1,25×) y el contexto caliente. Su modelo de coste es incompleto para trabajo agéntico largo.

4. **Hay evidencia de que delegar decisiones a Jev no es monotónicamente bueno.** El paper citado en §3.2 examinó 10 funciones de decisión sobre 6 LLMs host y 3 benchmarks (OfficeQA Pro, ALFWorld, SpreadsheetBench): las ganancias dependen del host y del workflow, **la misma decisión delegada beneficia a unos y perjudica a otros**, parte de las ganancias aparentes venía de cambios en el workflow y no del juicio de Jev, y el ahorro de tokens puede no materializarse. Recomendación del propio paper: elegir **qué** decisiones delegar, por host y por workflow — no delegar al por mayor.

5. **Añade una dependencia externa, una API key más y un punto de fallo** en la ruta crítica de cada tarea, para decidir algo que en su caso tiene ~6 opciones ejecutables.

**Cuándo sí lo instalaría:** si llega a tener 4+ proveedores activos de verdad, con tarificación por token real (API keys, no suscripciones) y volumen alto de tareas heterogéneas. Si tiene curiosidad ahora: instálelo en **modo asesor** y compare sus recomendaciones con la tabla de §4.3 durante dos semanas. Si coincide el 90% de las veces, la tabla ya era suficiente y Jev es overhead.

## 4.3 La alternativa recomendada: router determinista en el repo + Opus como despachador

No necesita un modelo de decisión. Necesita **una tabla escrita** y **un agente que la aplique**.

### Capa 1 — `obsidian/ENRUTAMIENTO.md` (pieza nueva de Brújula v3.0, ~40 líneas, versionada)

Mapea *tipo de tarea → agente + modelo + effort + revisores obligatorios + worktree sí/no*. Determinista, auditable, versionado, sin dependencias, y vale igual para el dueño a mano que para un agente.

| Tipo de tarea | Agente / modelo | Effort | Revisores obligatorios | Worktree |
|---|---|---|---|---|
| Bug raro / diagnóstico | claude · `opus-5[1m]` | `xhigh` | cazador-fallos + revisor-codigo | no (en main) |
| Feature que cruza áreas | claude · `opus-5[1m]` | `xhigh`→`high` | revisor-codigo + el del área | sí |
| Migración de BD / esquema | claude · `opus-5` | `xhigh` | revisor-datos + revisor-seguridad | **sí, obligatorio** |
| Auth / pagos / entrada de usuario | claude · `opus-5` | `xhigh` | **revisor-seguridad obligatorio** | sí |
| CSS / copy / un componente | claude · `sonnet-5` | `low` | ninguno (solo `verificar`) | no |
| Cambio mecánico en N archivos | fan-out: N workers `sonnet-5` | `low` | revisor-codigo al final | sí, uno por lote |
| Ingesta / actualizar wiki | `sonnet-5` o antigravity | `low` | ninguno | no |
| Cuota de Claude agotada | antigravity · `claude-opus-5-5` | — | los de la fila original | idem |

### Capa 2 — el despachador es Opus, y es usted quien le habla

No hace falta router: el agente principal lee `ENRUTAMIENTO.md` (está en el prefijo cacheado, ~300 tokens) y aplica la fila. Si la tarea es compleja, él mismo lanza los workers con `orca orchestration worker-start --agent <x> --model <y>` o `orca agent launch`. **Un Opus leyendo una tabla de 40 líneas es un router mejor que Jev**, porque conoce el código, el historial y la visión.

### Capa 3 — enforcement mecánico

Las columnas "revisores obligatorios" y "worktree obligatorio" se verifican en `verificar.mjs` / pre-commit. No se confían al modelo.

**Lo que NO haría:** construir un router propio con un LLM pequeño que clasifique cada prompt. Añade latencia y un modo de fallo a cambio de automatizar una decisión que usted toma bien en dos segundos mirando una tabla.

## 4.4 Dónde empezar el chat en Orca cada día

Base verificada: agente por defecto **Claude**, modelo por defecto **`claude-opus-5[1m]`**, repos registrados `lgnd`, `mascotas`, `llm-wiki-brujula` y `~`, y **cero worktrees hijos** (el paralelismo aún no está en uso).

1. **Abra UNA sola pestaña de chat de Claude (Opus 5, 1M) en el worktree `main` del proyecto.** Esa pestaña es su **despachador y su memoria de sesión**: lee restricciones + ENRUTAMIENTO + INDICE, decide y delega. No la cierre ni la limpie a la ligera: ahí vive la caché caliente y el contexto del día.
2. **Primer mensaje del día, siempre el mismo texto** (estable = cacheable): *"Arranca sesión: lee `restricciones.md`, `ENRUTAMIENTO.md` y las tareas pendientes; dime qué hay en curso y espera mi tarea."*
3. **Todo lo no trivial sale de ahí hacia un worktree hijo**, lanzado por el propio despachador (`orca worktree create --agent`, `orca orchestration worker-start`). El despachador **no implementa features grandes en `main`**.
4. **Los revisores van como subagentes dentro del worker**, sobre el diff, antes de que el worker reporte.
5. **Usted aprueba diffs ya verificados**, no ejecuta QA manual. Use `orca file diff` y los comentarios de worktree.
6. **No empiece en Antigravity ni en una pestaña de Gemini por defecto.** Antigravity es su segundo pool de cuota y su plan B de disponibilidad: úselo cuando lo mande la tabla. (Además, el agente `gemini` no acepta `--model` al lanzar.)
7. **Codex está desconectado.** Si lo quiere en el reparto, inicie sesión primero; si no, sáquelo de la documentación para no mantener ficción.

---

# TEMA 5 — Compatibilidad universal (Claude, Gemini/Antigravity, Codex, modelos chinos)

## 5.1 Inventario de acoplamientos a una marca que tiene hoy

| Acoplamiento | Dónde | Gravedad | Problema real |
|---|---|---|---|
| `.claude/plans/` es la memoria de trabajo del protocolo | PROTOCOLO, INDICE, README, `plans/LEEME.md`, `subagente-plantilla.md` | **Alta** | El **paso 3 del flujo obligatorio** vive en una carpeta de una marca. Con Codex/OpenCode/DeepSeek no existe → el protocolo se rompe en su parte más valiosa |
| `.claude/agents/` como único registro de subagentes | CLAUDE.md, INDICE, README | **Alta** | Cada harness tiene su formato y su carpeta (ECC mantiene 20: `.codex/`, `.opencode/`, `.qwen/`, `.kimi/`, `.gemini/`, `.cursor/`, `.zed/`, `.trae/`…) |
| Tres ganchos escritos a mano | CLAUDE.md / GEMINI.md / AGENTS.md | **Alta** | **Ya divergen**: CLAUDE.md tiene subagentes+stack+comandos; GEMINI.md tiene "tu rol" y no tiene subagentes; AGENTS.md detalla el rito de cierre que los otros no. Cuatro harnesses más = 7 archivos divergiendo a mano |
| `GEMINI.md` asigna rol por marca ("IA ligera; lo complejo lo hace Claude") | GEMINI.md, PROTOCOLO §Reparto | **Media-alta** | Factualmente obsoleto: Antigravity sirve Claude Opus 5.5. El rol debe ir por **capacidad y cuota**, no por marca |
| `/clear` como término del ritual | README, PROTOCOLO, `plans/LEEME.md` | **Media** | Es un comando de Claude Code. Codex y OpenCode compactan distinto |
| `.claude/settings.local.json` para MCP granular | PROTOCOLO | **Media** | Formato propietario; Orca además tiene su propio `orca mcp list` |
| `.mcp.json` en raíz | COMO-INSTANCIAR paso 6 | Baja | De facto bastante portable |
| `Copy-Item ... \.claude` en la instalación | COMO-INSTANCIAR | Baja | Cosmética |

Nada de esto impide usar otra IA hoy — pero el protocolo **degrada en silencio**: con Codex, el agente no tiene dónde escribir un plan persistido ni a quién delegar, así que improvisa y vuelve al modo pre-Brújula sin avisar a nadie.

## 5.2 Rediseño: una fuente canónica + ganchos generados

El patrón correcto ya está probado en ECC — y es lo mejor que ECC tiene, aunque el doc comparativo casi no lo menciona: **una fuente, N adaptadores generados, y un verificador de que los adaptadores están al día** (`agent-convert.js`, `gemini-adapt-agents.js`, `qwen-adapt-agents.js`, `build-opencode-agents.js`, `harness-adapter-compliance.js`).

### Cambio 1 — Mover el motor dentro del cerebro, en rutas neutras

```
obsidian/
├── restricciones.md       ← lectura cero
├── PROTOCOLO.md           ← fuente única del flujo
├── ENRUTAMIENTO.md        ← NUEVO: modelo / effort / revisores / worktree
├── INDICE.md   vision.md
├── wiki/   log/
├── planes/                ← MOVIDO desde .claude/plans/   (neutro)
└── agentes/               ← MOVIDO desde .claude/agents/  (canónico, neutro)
```

`obsidian/planes/` y `obsidian/agentes/` son markdown plano: cualquier harness, cualquier modelo y el dueño en Obsidian los leen igual. Y dejan de ser "efímeros": **un plan en curso ES estado del proyecto** y debe sobrevivir a cambiar de herramienta. La regla de destilado se mantiene (al cerrar, lo valioso va a `wiki/` y el plan se archiva o se borra).

### Cambio 2 — Generar los ganchos desde una sola fuente

```
.brujula/
├── gancho.md              ← ÚNICA fuente del texto del gancho (con {{marcadores}})
├── harnesses.json         ← qué ganchos generar en este proyecto
├── generar.mjs            ← emite los ganchos + el INDICE
└── verificar.mjs          ← build/types/lint/test/secretos/coherencia
```

`node .brujula/generar.mjs` produce `AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`, `.opencode/`, `.codex/`, `.qwen/`, `.kimi/`… con **el mismo texto**. `verificar.mjs` falla si un gancho generado está desincronizado de `gancho.md` (el equivalente de `harness-adapter-compliance.js`, en 30 líneas). **Elimina la divergencia por construcción.**

> **`AGENTS.md` debe ser el gancho primario.** Es el estándar de facto que ya leen Codex, OpenCode, Cursor, Zed y Qwen-Code. `CLAUDE.md` y `GEMINI.md` pasan a ser generados a partir de él (o punteros de una línea: "sigue `AGENTS.md`"). Eso reduce la superficie de marca a casi cero.

### Cambio 3 — Enforcement agnóstico: hooks de **git**, no de harness

**Esta es la decisión arquitectónica más importante del Tema 5, y va contra lo que recomienda `analisis-brujula-ecc.md`.**

**No use la capa de hooks de ningún harness.** Razón verificada: **Orca es dueña de los 16 slots de hooks de Claude Code y de los 9 de Codex en esta máquina**, más el `statusLine`, y `orca agent hooks on|off` las gestiona. Instalar ECC ahí es jugar a la ruleta rusa con el estado de su IDE — y además solo protegería a Claude y Codex, no a Gemini, OpenCode ni a los modelos chinos.

En su lugar: **`.githooks/pre-commit` → `node .brujula/verificar.mjs`**, registrado con `git config core.hooksPath .githooks`. Funciona con **todos** los harnesses presentes y futuros, con el dueño a mano, y en CI con el mismo comando. ~80 líneas de Node sin dependencias. Verifica:

- build / typecheck / lint / tests (comandos declarados en el PROTOCOLO)
- grep de secretos y de los anti-patrones de `restricciones.md`
- que `vision.md` y el material congelado no estén modificados por un agente
- que el commit incluya actualización de `obsidian/` si toca código documentado
- que los ganchos generados estén sincronizados con `.brujula/gancho.md`

Y lo mismo en `.github/workflows/verificar.yml`, para que no se pueda saltar con `--no-verify`.

### Cambio 4 — Modelos chinos: dos caminos ya abiertos en su máquina

- **OpenCode está instalado** en Orca; hoy no devuelve listado de modelos para este host (hay que configurarle un proveedor). Con eso entran DeepSeek, Qwen, GLM y Kimi.
- **Orca soporta más harnesses de los que tiene instalados.** `orca agent launch --help` menciona explícitamente **OMP** (con roles de modelo y selectores), **Pi** (`provider/id`, mapea `--effort` a `--thinking` off…max) y **DeepSeek Harness (`dsh`)** (acepta id listado, `provider/model` o id desnudo, con `--effort` solo en modo Chat). **Orca ya tiene un camino de primera clase para DeepSeek**; no hay que inventar nada.

Con el rediseño anterior, incorporar cualquiera de ellos es: añadir una línea a `harnesses.json`, regenerar, y añadir una fila a `ENRUTAMIENTO.md`. **Cero cambios al cerebro.**

---

# TEMA 6 — Anidar la comparativa + convivencia `obsidian/` ↔ worktrees + plano v3.0

## 6.1 Cómo anidar `analisis-brujula-ecc.md`

No lo deje en la raíz (es ruido para quien clona la metodología), no lo meta en `plantilla/` (no es plantilla), y no lo use como fuente de verdad (está escrito para Herdr y tiene los 7 errores del Tema 1). **Divídalo en tres destinos:**

1. **`docs/influencias/ecc.md`** (nuevo, ~1 página). Qué ideas se absorbieron de ECC, qué se rechazó y **por qué**. Es, para ECC, el equivalente de lo que ya hace con Karpathy y Cristian Peña: crédito transparente + registro de la decisión. Con una línea en `README.md` → Créditos:
   > *"Guardrails deterministas, bucle de verificación y generación multi-harness: ideas adaptadas de [everything-claude-code](https://github.com/affaan-m/ecc) de Affaan M. (ver `docs/influencias/ecc.md`)."*

2. **`obsidian/wiki/decisiones/2026-12-09-adopcion-selectiva-de-ecc.md`**, en el proyecto donde lo aplique (no en el repo de metodología). Con su formato de decisión: contexto, decisión, por qué, alternativas descartadas (instalar ECC entero / integración dependiente / ignorar ECC), consecuencias. **Aquí es donde registra la colisión de hooks con Orca**, para que en seis meses nadie lo reintente.

3. **El documento original completo, tal cual, a `docs/archivo/analisis-brujula-ecc-2026-12.md`** — congelado, con nota de cabecera: *"Escrito para Herdr, antes de Orca. Conclusiones sobre hooks y handoff superadas por la auditoría de 2026-12-09. Conservado como arqueología."* Es exactamente el caso de uso de `historico/`, aplicado al repo de metodología.

## 6.2 La convivencia `obsidian/` ↔ worktrees de Orca (el problema de diseño más difícil)

### Diagnóstico

`obsidian/` está en git; un worktree de Orca es un checkout de otra rama. Por tanto **cada worker tiene su propia copia de `tareas.md`, `log/AAAA-MM.md` y la wiki**. Con 3 workers en paralelo:

- `tareas.md` **no coordina nada** (nadie ve las marcas de los demás) y **genera conflicto de merge en cada PR**, porque todos editan las mismas líneas de prosa.
- `log/AAAA-MM.md` es append-only por diseño: tres workers añadiendo al final del mismo archivo = **conflicto garantizado en cada merge**.
- "Un commit = código + docs" multiplica la superficie de conflicto precisamente en los archivos de peor merge (markdown en prosa).

> Las tres piezas de `obsidian/` que son **estado mutable compartido** son exactamente las que no pueden vivir en ramas paralelas. Esto no es un detalle de implementación: **invalida el modelo de concurrencia de v2.0.**

### Solución: clasificar `obsidian/` por naturaleza de escritura

| Clase | Archivos | Quién escribe | Regla con worktrees |
|---|---|---|---|
| **A · Constitución** (casi inmutable) | `restricciones.md`, `PROTOCOLO.md`, `vision.md`, `ENRUTAMIENTO.md` | solo el dueño | **Solo se tocan en `main`**, en commit dedicado. Un worker que necesite cambiarlas **escala al coordinador**. Protegido por pre-commit |
| **B · Conocimiento** (un archivo por nota) | `wiki/**`, `wiki/decisiones/*`, `wiki/errores/*`, `INDICE.md` | las IAs | **Nunca un archivo compartido.** Decisiones y post-mortems ya son `AAAA-MM-DD-titulo.md` → mergean sin conflicto. Cada worker toca solo las páginas de **su** área (lo garantiza el dispatch). `INDICE.md` es la excepción peligrosa → que lo **genere** `generar.mjs` desde el frontmatter `archivos:` |
| **C · Estado de coordinación** (mutable, compartido, concurrente) | `tareas.md`, `log/AAAA-MM.md` | ambos | **Aquí va el cambio de fondo** (C.1 y C.2) |

### C.1 — `tareas.md` deja de ser el semáforo. El semáforo es Orca.

El estado "quién tiene qué en curso" vive donde es atómico y centralizado: `orca orchestration task-create / task-list / task-update / dispatch`, con `orca worktree ps` para la vista transversal. Es exactamente para lo que existe. `tareas.md` se queda como **backlog del dueño** (lo que quiero que se haga, en mis palabras), se edita **solo en `main`**, no lleva marcas de "en curso", y por tanto deja de generar conflictos.

Cambio literal en el PROTOCOLO:
- **fuera:** *"anótate 'en curso (nombre)' en `tareas.md`"*
- **dentro:** *"el estado en curso vive en la tarea de Orca; `tareas.md` solo lo edita el dueño en `main`"*

Esto además arregla el problema §1.2(c): la señal de cumplimiento pasa de autodeclarada-en-markdown a **registrada por el runtime**.

### C.2 — El log se parte en archivos por sesión

`obsidian/log/2026-12/2026-12-09-1430-claude-auth-refactor.md` — un archivo por sesión/worker. Append-only de verdad, **cero conflictos de merge**, y el nombre ya dice cuándo, quién y qué. Opcionalmente, un paso mensual (manual o en CI) concatena el mes en `log/2026-12.md`. Obsidian los indexa igual.

### Flujo SaaS recomendado, concreto

```
main (worktree raíz · 1 pestaña de chat Opus 5 1M = DESPACHADOR)
 │  lee restricciones + ENRUTAMIENTO + tareas.md → decide → crea tarea Orca → delega
 │
 ├── worktree feat/checkout        ← worker (modelo/effort según ENRUTAMIENTO)
 │     1. lee restricciones + INDICE + wiki del área (+ wiki/errores/ si es bug)
 │     2. plan en obsidian/planes/ si cruza áreas → el dueño lo aprueba en Orca
 │     3. implementa
 │     4. subagentes revisores sobre el DIFF (codigo, +seguridad/datos si aplica)
 │     5. node .brujula/verificar.mjs   ← build/types/lint/test/secretos. DEBE pasar
 │     6. wiki del área + log/2026-12/<sesion>.md + destila el plan
 │     7. UN commit (código+docs) → pre-commit vuelve a verificar
 │     8. worker_done → el despachador revisa el diff y mergea
 │
 ├── worktree fix/webhook-race     ← otro worker, áreas disjuntas
 └── worktree chore/deps           ← Sonnet, effort low
```

Reglas duras:
- **Áreas disjuntas por worker**, garantizado por el despachador al repartir (no por un archivo markdown). Si dos tareas comparten área, van **en serie**.
- **El merge lo hace el despachador en `main`**, nunca los workers entre sí.
- **Clase A solo en `main`.** Clase C: solo el dueño (`tareas.md`) o archivos por sesión (log).
- **Ningún merge sin `verificar` verde.** Esto sustituye al paso 5 "el dueño prueba a mano": el dueño pasa a **aprobar diffs verificados**.

## 6.3 Estructura final propuesta para `llm-wiki-brujula` v3.0

```
llm-wiki-brujula/
├── README.md                       ← metodología v3.0 + créditos (Karpathy, Peña, ECC)
├── COMO-INSTANCIAR.md              ← + generar ganchos + registrar git hooks
├── docs/
│   ├── influencias/
│   │   ├── karpathy.md
│   │   ├── agents-workflow.md      ← Cristian Peña (lo que ya acredita)
│   │   └── ecc.md                  ← NUEVO: qué se absorbió de ECC y qué no, con el porqué
│   ├── orca.md                     ← NUEVO: worktrees, dispatch, semáforo, hooks (clave)
│   └── archivo/
│       └── analisis-brujula-ecc-2026-12.md   ← el comparativo original, congelado
└── plantilla/
    ├── AGENTS.md                   ← GANCHO PRIMARIO (generado)
    ├── CLAUDE.md                   ← generado
    ├── GEMINI.md                   ← generado
    ├── .githooks/pre-commit        ← NUEVO: llama a verificar.mjs (agnóstico de marca)
    ├── .github/workflows/verificar.yml   ← NUEVO: el mismo comando en CI
    ├── .brujula/                   ← NUEVO: el motor, agnóstico de harness
    │   ├── gancho.md               ← fuente única del texto de los ganchos
    │   ├── harnesses.json          ← qué ganchos generar
    │   ├── generar.mjs             ← ganchos + INDICE desde frontmatter
    │   └── verificar.mjs           ← build/types/lint/test/secretos/coherencia
    └── obsidian/                   ← el cerebro (ahora incluye el motor de ejecución)
        ├── restricciones.md        ← clase A
        ├── PROTOCOLO.md            ← clase A
        ├── ENRUTAMIENTO.md         ← clase A · NUEVO
        ├── vision.md               ← clase A
        ├── INDICE.md               ← clase B (generado)
        ├── tareas.md               ← clase C · backlog del dueño, SOLO en main
        ├── wiki/
        │   ├── arquitectura.md
        │   ├── decisiones/AAAA-MM-DD-*.md
        │   └── errores/AAAA-MM-DD-*.md
        ├── log/AAAA-MM/AAAA-MM-DD-hhmm-<agente>-<tema>.md   ← uno por sesión
        ├── planes/                 ← MOVIDO de .claude/plans/
        ├── agentes/                ← MOVIDO de .claude/agents/ · 5 revisores, ≤60 líneas
        │   ├── revisor-codigo.md
        │   ├── cazador-fallos-silenciosos.md
        │   ├── revisor-seguridad.md
        │   ├── revisor-datos.md
        │   └── explorador.md
        └── _plantillas/            ← solo si Obsidian las usa de verdad
```

**Eliminado respecto a v2.0:** `.claude/` del template (su contenido se movió y ahora se genera), `obsidian/historico/` (git ya es el histórico; para arqueología, `docs/archivo/`), `inbox/` (opcional).

## 6.4 Orden de implementación recomendado

1. **`verificar.mjs` + `.githooks/pre-commit`.** Cierra el hueco más grave (cero verificación) con lo más agnóstico y lo más barato. Impacto inmediato en calidad de SaaS.
2. **`ENRUTAMIENTO.md`.** Convierte las dudas de los Temas 3 y 4 en una tabla versionada. 40 líneas.
3. **Arreglar la concurrencia:** sacar "en curso" de `tareas.md` (→ tareas de Orca) y partir el log por sesión. Diez líneas del PROTOCOLO que eliminan una clase entera de conflictos.
4. **Mover `.claude/plans` → `obsidian/planes` y `.claude/agents` → `obsidian/agentes`**, y escribir los 5 revisores propios.
5. **`.brujula/generar.mjs` + `gancho.md`**, con `AGENTS.md` como primario.
6. **`docs/influencias/ecc.md`** + congelar el comparativo en `docs/archivo/`.
7. **Barrido de `effort`** sobre tareas reales de `lgnd`/`mascotas`; ajustar `ENRUTAMIENTO.md` con lo medido.

## 6.5 Lo que NO haría

- **No instalar ECC en esta máquina** (ni perfil `minimal`) mientras Orca sea dueña de los hooks de Claude Code y Codex.
- **No instalar `jev-model-router` como enrutador** (sí, opcionalmente, como asesor a dos semanas).
- **No conservar el semáforo de `tareas.md`.**
- **No apagar `autoCompactEnabled`.**
- **No conservar la regla "los subagentes solo planifican"** — invertirla a "los subagentes auditan".

---

## Fuentes externas citadas

- Jev / TypeSafe AI — https://openrouter.ai/docs/guides/community/jev · https://openrouter.ai/typesafe · https://www.edenai.co/post/jev-a-new-kind-of-ai-model-built-for-decisions-not-conversation
- `jev-model-router` (plugin de Claude Code / Codex / MCP) — https://github.com/Mandrilsquad1441/jev-model-router
- Jev Router (decision-first, OpenAI-compatible) — https://github.com/AIAnytime/Jev-Router
- Wu, Chen, Wang, Li, Bao, Gao — *When Jev Helps and Hurts: Delegating High-Level Decisions in LLM Agent Workflows* — https://arxiv.org/abs/2611.39088
- *The Hitchhiker's Guide to System 1 Models* — https://arxiv.org/pdf/2610.33775
- `affaan-m/ecc` (everything-claude-code) — https://github.com/affaan-m/ecc
