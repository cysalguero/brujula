# Auditoría v3.0 — Segunda ronda
## Cuotas reales, documentación, MCPs y UI humana

Fecha: 2026-12-09 · Repositorio **no modificado** (modo solo-lectura respetado)

---

## Hechos medidos en esta máquina

### Inventario completo

**Claude Code** (`~/.claude/settings.json`, 9.128 bytes, 36 arranques)

| Clave | Valor |
|---|---|
| `model` | `opus[1m]` → Opus 5, ventana 1M |
| `effortLevel` | `high` |
| `modelSettings` | `claude-opus-5: high`, `claude-opus-5-5: xhigh` |
| `autoCompactEnabled` | `true` |
| `hooks` | **15 eventos** → `~/.orca/agent-hooks/orca-agent-hook.exe` |
| `statusLine` | → `claude-statusline.cmd` (Orca) |
| `~/.claude/CLAUDE.md` | **no existe** |
| `~/.claude/agents/` | **no existe** (sin subagentes globales) |

**Plugins de Claude Code** (los 5 habilitados, con uso real de `~/.claude.json`):

| Plugin | usageCount | Qué instala |
|---|---:|---|
| `warp@claude-code-warp` | **6.639** | hooks en 6 eventos: SessionStart, UserPromptSubmit, **PostToolUse**, Stop, Notification, PermissionRequest |
| `playwright@claude-plugins-official` | 152 | MCP `npx @playwright/mcp@latest` (~27 tools) |
| `ralph-loop@claude-plugins-official` | 25 | hook `Stop` que bloquea la salida y reinyecta el prompt |
| `frontend-design@claude-plugins-official` | 1 | skill de 1.332 palabras (sin MCP, sin hooks) |
| `context7@claude-plugins-official` | **0** | MCP `npx -y @upstash/context7-mcp` |

**Servidores MCP cargados en Claude Code hoy:**

| Servidor | Origen | Tools | Carga |
|---|---|---:|---|
| `context7` | **Orca** (http) | 2 | eager |
| `plugin:context7:context7` | **plugin de Claude Code** (npx) | 2 | eager |
| `claude_ai_Claude_Docs` | conector claude.ai | 3 + ~6 | eager |
| `supabase-mcp-server` | Orca (command) | ~40 | deferred |
| `claude-in-chrome` | Claude Code | ~23 | deferred |
| `plugin:playwright:playwright` | plugin | ~27 | deferred |
| `claude_ai_Google_Drive` | conector claude.ai | ~15 | deferred |
| `claude_ai_Expedia` | conector claude.ai | 3 | deferred |
| `claude_ai_Kiwi_com` | conector claude.ai | 2 | deferred |
| `claude_ai_lastminute_com` | conector claude.ai | ~12 | deferred |

**Orca**

- `orca mcp list` → `supabase-mcp-server` (command) y `context7` (http); ambos con `enabledForNewWorkspaces: true` y `agentsOff: []`
- `orca agent installed` → claude (default), codex, opencode, gemini, antigravity
- `orca plugin list` → 4 plugins, todos `data, official`, todos `idle` (temas, iconos, http) — coste cero
- Navegador nativo por CLI: `tab create/list`, `goto`, `snapshot`, `click`, `fill`, `keypress`, `eval`, `screenshot`, `drag`, `mouse`
- `orca agent launch --agent X --model Y --effort Z --surface chat|terminal`

**Antigravity** (`~/.gemini/`)

- Modelos: `gemini-4-hydrogen` (default), `gemini-4-carbon`, `gemini-4-neon`, 3 orquestadores (neon/carbon/argon), `claude-opus-5-5`, `claude-sonnet-5-5`
- MCPs (`~/.gemini/config/mcp_config.json`): **`supabase-mcp-server`, `n8n-mcp`**; y en `~/.gemini/antigravity/mcp/` también **`chrome_devtools`**
- Hooks: 4 eventos (BeforeAgent, AfterAgent, BeforeTool, AfterTool) → `gemini-hook.cmd` de Orca
- **`~/.gemini/GEMINI.md` existe y está vacío (0 bytes)**

---

### Coste real medido — sesión de la auditoría anterior

De `~/.claude/projects/.../a5f3c58b-....jsonl`, 101 turnos:

| Concepto | Tokens | Multiplicador | Coste | % |
|---|---:|---|---:|---:|
| Prefijo base (primer turno) | 38.312 | — | — | — |
| **cache_creation** (escritura) | 1.853.626 | **2×** (TTL 1h) | **$18,54** | **61,5 %** |
| cache_read | 11.870.736 | 0,1× | $5,94 | 19,7 % |
| input sin cachear | 194 | 1× | $0,001 | ~0 % |
| **output** (incluye thinking) | 226.283 | 1× a $25/M | $5,66 | 18,8 % |
| **TOTAL** | | | **≈ $30,13** | 100 % |

Promedios por turno: **18.353** escritos a caché · **117.532** leídos de caché · **2.240** de output.

Precios verificados (skill `claude-api`): Opus 5 **$5 / $25** por millón. Escritura de caché **1,25× con TTL de 5 min, 2× con TTL de 1 hora**. Lectura **0,1×**. Mínimo cacheable en Opus 5: **512 tokens** (era 1.024 en Opus 4.8). Modo rápido: $10/$50. Sonnet 5 $3/$15. Haiku 4.5 $1/$5. Niveles de `effort`: low · medium · high · xhigh · max (default `high`).

Esta sesión usa TTL de 1 hora (`ephemeral_1h_input_tokens` en todos los turnos), lo fija el harness, no él.

**Nota sobre dinero vs. cuota:** si está en suscripción, estos dólares no son su factura — son el medidor. Los *ratios* y el orden de las palancas son idénticos en ambos casos, porque la cuota cuenta los mismos tokens.

---

# TEMA 1 — Cuotas reales y optimización sin perder calidad

## 1.1 Lo que le está drenando tokens hoy, en silencio

Ordenado por impacto **medido**, no por intuición.

### (A) El volumen de contexto — 61,5 % del coste. Esta es la fuga grande.

Cada token que **entra** a la conversación se paga una vez a 2× (escritura de caché) y después a 0,1× en **cada turno restante**. Un archivo de 5.000 tokens leído en el turno 10 de una sesión de 100 turnos cuesta:

- escritura: 5.000 × $10/M = **$0,05**
- relecturas: 90 turnos × 5.000 × $0,50/M = **$0,225**
- **total $0,275** — y si lo lee dos veces, $0,55.

Con 18.353 tokens escritos por turno de media, **el contenido que entró a contexto es su mayor línea de gasto, por encima del output y por encima de cualquier decisión de modelo.**

Fugas concretas de esta categoría:

1. **Leer archivos completos cuando bastaba un fragmento.** `Read` sin `offset`/`limit` sobre un archivo de 800 líneas mete 800 líneas al contexto permanentemente.
2. **Releer lo ya leído** para "verificar". El harness ya rastrea el estado de los archivos; releer paga el doble.
3. **Volcados de comandos sin filtrar.** Un `npm test` verboso o un `git log` completo entran enteros.
4. **Fan-out de subagentes.** Cada subagente arranca frío (prefijo completo a 2×) y su informe entra al contexto del padre. Tres subagentes para una tarea pequeña = cuatro prefijos pagados.
5. **Auto-compactación** (`autoCompactEnabled: true`). Cuando dispara, el modelo lee todo el contexto y escribe un resumen: output caro a $25/M **más** un prefijo nuevo a 2×. Es una red de seguridad necesaria, pero cada compactación es un evento caro — conviene cerrar sesión antes de llegar ahí.

### (B) El prefijo base — 38.312 tokens, pagados a 2× en cada sesión nueva

$0,38 por arranque. Diez sesiones al día = **$3,80/día ≈ $114/mes solo por cargar el prompt**. Dentro de ese prefijo hay desperdicio identificable:

1. **`context7` está instalado DOS VECES.** Verificado: Orca lo inyecta por http *y* el plugin de Claude Code lo lanza por `npx`. En mi propio prompt aparecen los dos namespaces (`mcp__context7__*` y `mcp__plugin_context7_context7__*`) y **el bloque de instrucciones del servidor aparece duplicado palabra por palabra** (~500 tokens cada uno). Son ~1.000 tokens de puro duplicado, más 2 definiciones de tool redundantes, en cada turno de cada sesión.
2. **Cuatro conectores de claude.ai sin relación con programar**: Expedia, Kiwi.com, lastminute.com, Google Drive. Cada uno inyecta su bloque de instrucciones en el prompt permanente. El de Google Drive es de ~475 tokens; Kiwi y Expedia son cortos pero están. **Está pagando por instrucciones de reservar vuelos en una sesión de SaaS.**
3. **`claude_ai_Claude_Docs`** se carga *eager* (3 tools + un bloque de instrucciones de ~525 tokens) aunque no esté escribiendo documentos.

Lo que **no** es fuga: los ~40 tools de Supabase, los ~27 de Playwright y los ~23 de Chrome. Están **deferred** (se cargan con `ToolSearch`), así que solo pesan sus nombres. Esto corrige la suposición habitual de que "cada MCP cuesta miles de tokens al arrancar" — en este harness no, si están diferidos.

### (C) El output — 18,8 %

2.240 tokens de output por turno con `effortLevel: high` y `claude-opus-5-5: xhigh`. El thinking se factura como output, a $25/M, y **nunca se cachea**. Es la única línea donde `effort` mueve dinero directamente.

### (D) Latencia pura, sin coste de tokens, pero gratis de arreglar

**`warp`, con 6.639 usos y hooks en 6 eventos incluido `PostToolUse`**, lanza un script de bash en *cada llamada a herramienta*. Esos scripts hacen `warp-notify.sh "warp://cli-agent"`. Él trabaja en **Orca**, no en la terminal de Warp: esas notificaciones no llegan a ninguna parte. Son miles de procesos spawneados para nada.

## 1.2 Corrección a mi propia recomendación anterior

En la primera ronda le dije que *"su palanca real es bajar `effort` dentro de Opus"*. Con los números medidos, **eso es la tercera palanca, no la primera**. El output es 18,8 % del coste; el contexto es 61,5 %. Bajar `effort` de `high` a `medium` ahorraría ~$1,70 de $30 en esa sesión (5,6 %). Leer la mitad de archivos innecesarios ahorraría mucho más — y, a diferencia de bajar `effort`, **no toca la calidad del razonamiento**.

Esto encaja exactamente con lo que él pidió: *"no quiero reducir costos bajando calidad"*. La disciplina de contexto es la única palanca grande que es **puramente desperdicio**: menos tokens basura adentro, misma inteligencia.

## 1.3 Lo que NO debe cambiar (aunque parezca una optimización obvia)

**No baje el TTL de la caché de 1 hora a 5 minutos.** La tentación es clara: a 1,25× en vez de 2×, esa sesión habría costado $23,18 en lugar de $30,13 — $6,95 menos. Pero si la caché expira, la relectura se paga a **precio completo** ($5/M en vez de $0,50/M): un turno con 117.532 tokens de contexto cuesta $0,59 en vez de $0,059. **Doce expiraciones borran el ahorro completo.** En sesiones interactivas con pausas para pensar, revisar diffs o atender otra cosa, se pasan de 5 minutos con facilidad. El TTL de 1 hora es la decisión correcta aquí — y además lo fija el harness, no él.

Tampoco conviene desactivar `autoCompactEnabled`. Es caro cuando dispara, pero la alternativa (perder la sesión por ventana llena) es peor.

## 1.4 `ENRUTAMIENTO.md` corregido con la restricción real

Su dato nuevo cambia la tabla de la primera ronda: **Antigravity no es un pool de respaldo de Opus.** Lo abundante ahí es Gemini.

| Pool | Abundancia real | Lo que debe hacer | Lo que NUNCA debe hacer |
|---|---|---|---|
| **Opus 5 en Claude Code** | Su único pool profundo | Arquitectura, decisiones de diseño, refactors que cruzan áreas, bugs raros, revisión final, **y la ejecución** | Buscar archivos a ciegas, leer documentación entera, correr suites de tests y leer su salida completa |
| **Sonnet 5 en Claude Code** | Mismo pool, 0,6× por token | Trabajo mecánico con criterio de aceptación claro: aplicar un patrón ya decidido, escribir tests de un contrato ya definido, migraciones repetitivas | Decidir *qué* hacer |
| **Haiku 4.5 en Claude Code** | 0,2× por token | Clasificar, extraer, reformatear, resumir logs | Cualquier cosa con consecuencias |
| **Gemini 4 Carbon / Neon en Antigravity** | **Su pool abundante** | Trabajo **paralelo, aislado y verificable**: barridos de búsqueda amplios, leer y resumir documentación de terceros, correr tests y traer solo los fallos, primeras versiones de tests | Arquitectura, decisiones que entren a `wiki/decisiones/`, tocar auth/pagos/datos |
| **Claude Opus 5.5 en Antigravity** | **Casi nulo — se agota rapidísimo** | Trátelo como cero. Solo si Claude Code está agotado y hay algo que no puede esperar | Planificar nada de rutina ahí |
| **Codex** | **Firmado fuera** | Decidir: o inicia sesión y entra al mapa, o se borra de la tabla | Dejarlo en el mapa como si estuviera disponible |
| **OpenCode** | Sin listado de modelos | Puerta a modelos chinos si la quiere | — |

**La regla que hace que esto funcione, y que contradice la intuición de la primera ronda:** las cachés son **por modelo**. Si Opus planea y otro ejecuta, el segundo paga 2× por reconstruir un prefijo que ya estaba caliente, y el plan es un cuello de botella con pérdida. Por eso:

> **Opus 5 en Claude Code planifica *y* ejecuta en la misma sesión.** Lo que se delega a Antigravity no es "la ejecución del plan" — es **trabajo que no necesita el contexto de la sesión**: barridos, lectura de docs externas, correr tests. Trabajo cuyo resultado cabe en un párrafo.

Eso es lo que estira la cuota de Claude sin perder 1 % de calidad: Antigravity no reemplaza el razonamiento, **reemplaza la lectura**. Y la lectura era el 61,5 % del coste.

## 1.5 Acciones concretas, ordenadas por (impacto ÷ esfuerzo)

| # | Acción | Efecto medido o estimado | Riesgo |
|---|---|---|---|
| 1 | Desconectar Expedia, Kiwi.com y lastminute.com de claude.ai | ~600–900 tokens menos en el prefijo permanente, cada turno | Ninguno |
| 2 | Quitar **uno** de los dos `context7` (sugerido: el plugin de Claude Code; deje el de Orca, que es http y no spawnea `npx`) | ~1.000 tokens duplicados menos por turno | Ninguno |
| 3 | `/plugin` → desactivar **warp** | Miles de procesos menos; nada de valor perdido (no usa la terminal de Warp) | Ninguno |
| 4 | Desactivar **ralph-loop** salvo que lo use activamente | Libera el slot `Stop`, que Orca también quiere | Ninguno si no lo usa |
| 5 | Disciplina de contexto (ver recuadro) | Apunta al 61,5 % del gasto | Ninguno — es puro desperdicio |
| 6 | `effortLevel: medium` como default, `high`/`xhigh` a mano para trabajo duro | ~5 % del coste | Bajo, y reversible por turno |
| 7 | Cerrar sesión antes de que dispare la auto-compactación | Evita el evento más caro del ciclo | Ninguno |

**Disciplina de contexto — las seis reglas que van a `restricciones.md`:**

1. `Grep` antes de `Read`. Nunca `Read` un archivo para buscar algo.
2. `Read` con `offset`/`limit` cuando ya sabe qué parte necesita.
3. Nunca releer un archivo que ya está en contexto.
4. Filtrar la salida de comandos: `--quiet`, `| tail`, `--reporter=dot`. Nunca volcar un log entero.
5. Subagentes solo cuando el trabajo es grande **e** independiente; su informe debe caber en un párrafo. Tope de 3 en paralelo.
6. No añadir ni quitar MCPs a mitad de sesión, ni cambiar de modelo: las definiciones de tools van en la posición 0 del prefijo, así que cualquier cambio invalida **toda** la caché y la reconstruye a 2×.

---

# TEMA 2 — Documentación en Obsidian y el rito de "cierra la sesión"

## 2.1 Veredicto: el rito manual está mal diseñado y hay que retirarlo

No porque sea molesto, sino por tres razones estructurales.

**(a) Es un punto único de fallo colocado justo en el momento más frágil.** "Cierra la sesión" solo funciona si llega a ejecutarse. Falla cuando:

| Modo de fallo | Qué se pierde |
|---|---|
| Se le olvida decirlo | Todo lo de la sesión |
| La auto-compactación dispara antes | El modelo ya no tiene el detalle que iba a documentar |
| Cierra la pestaña / se va a dormir | Todo |
| La ventana se llena | Todo |
| Un **worker de Orca** termina con `worker_done` | El worker no vuelve a hablar nunca — no hay "final de sesión" donde decirlo |
| Dos workers en paralelo | Ambos escriben al cierre, en el mismo archivo, en worktrees distintos → conflicto de merge garantizado |

El caso del worker es el decisivo: **en Orca el rito es inaplicable**, porque el modelo de ejecución es "arrancar, hacer, reportar, morir". No hay un momento de cierre conversacional.

**(b) Es el momento más caro del ciclo para documentar.** Al final de 100 turnos, pedirle un resumen significa: el modelo recorre todo el contexto (ya pagado, pero lo re-razona) y escribe miles de tokens de output a $25/M, que nunca se cachean. Documentar la misma decisión en el turno 12, cuando acaba de tomarla, cuesta 150 palabras.

**(c) Es el momento con peor información.** La decisión de diseño del turno 12 se documenta mejor en el turno 12. En el turno 100, el modelo reconstruye el *por qué* de memoria comprimida y mete imprecisiones. La documentación viva pierde su valor exactamente cuando se vuelve una reconstrucción.

## 2.2 El diseño correcto: documentar por unidad de trabajo, no por sesión

La unidad natural no es la sesión — es **el commit**. Ya existe, ya está delimitada, y git ya la hace obligatoria.

### Tres niveles, cada uno en su momento

| Nivel | Cuándo | Quién lo escribe | Coste en tokens |
|---|---|---|---|
| **Bitácora** (qué pasó) | En cada commit | **El git hook** — script, no modelo | **cero** |
| **Decisión / error** (por qué) | En el momento en que ocurre | El modelo, ~150 palabras | mínimo |
| **Pendientes** | Al cerrar, si queda algo abierto | El modelo, 3 líneas | trivial |

### Nivel 1 — Bitácora automática, cero tokens

`.githooks/post-commit` añade una línea a `obsidian/log/2026-12/2026-12-09-sesion.md`:

```
- 14:32 · claude/auth-refactor · a3f9c21 · fix: validar expiración de JWT en el middleware
```

Es un script de shell. **No consume ni un token.** Y como lo dispara git, funciona igual en Claude Code, en Codex, en Antigravity, en un worker de Orca y cuando él commitea a mano. Es la razón por la que los git hooks le ganan a los hooks del harness aquí (que además Orca ya ocupa, los 15).

### Nivel 2 — Decisión en caliente, con un gate que lo hace obligatorio

`.githooks/pre-commit` bloquea el commit si:

- el diff toca código **y**
- no cambió ningún archivo bajo `obsidian/` **y**
- el mensaje no empieza por `chore:`/`docs:`/`style:`

El mensaje del bloqueo dice qué falta:

```
BLOQUEADO: este commit toca src/ pero no documenta nada en obsidian/.
  - ¿Tomaste una decisión de diseño? → obsidian/wiki/decisiones/
  - ¿Descubriste una trampa o un fallo? → obsidian/wiki/errores/
  - ¿Es realmente trivial? → usa el prefijo chore: / docs: / style:
```

Esto convierte "acuérdate de documentar" en algo que **el sistema exige**, no algo que él tiene que pedir. Y lo exige en el momento barato.

### Nivel 3 — El cierre, reducido a lo único que no se puede automatizar

Lo que sí debe quedar al final no es un resumen: es **el estado de lo inacabado**. Tres líneas a `tareas.md` sobre lo que quedó a medias y por qué. Eso es lo que un script no puede saber.

Y esto ya no lo pide él — lo pide el `PROTOCOLO.md` como paso 6 del ciclo, y el único recordatorio necesario es que si hay trabajo abierto, no se cierra sin anotarlo.

## 2.3 Respuesta directa a su pregunta

> *"¿Al final de todo tengo que seguir diciéndole manualmente al chat 'cierra la sesión'?"*

**No, y además no debería, porque es el momento donde más se pierde y más cuesta.**

Lo que ocurre automáticamente en cada commit: la línea de bitácora (hook, cero tokens) y el gate que no deja commitear código sin documentar la decisión.

Lo que ocurre en el momento, no al final: la nota de decisión o de error, de 150 palabras, escrita cuando el contexto está fresco y es barato.

Lo que queda para el cierre: solo el estado de lo inacabado, tres líneas — y únicamente si quedó algo abierto.

**La forma más barata en tokens de que nada se pierda es que lo valioso se escriba cuando se descubre, y que lo mecánico lo escriba un script.** El rito de cierre hace lo contrario de las dos cosas.

---

# TEMA 3 — Auditoría de Context7, plugins y MCPs

## 3.1 Context7: veredicto con datos

**Lo que cuesta.** En este harness los MCPs se cargan de forma **diferida** (`ToolSearch`): solo el nombre pesa hasta que se usan. Context7, sin embargo, está **eager** — sus 2 tools y su bloque de instrucciones (~1.900 caracteres ≈ 510 tokens) están en el prompt permanente de cada turno. Y como está **duplicado**, pagan dos veces: ~1.000 tokens por turno, 4 definiciones de tool.

**Lo que vale.** `usageCount: 0` en 36 arranques invita a borrarlo, pero es una lectura engañosa: ese contador mide invocaciones del *plugin*, y en esta misma sesión lo usé dos veces con resultado concreto — me dio la configuración exacta del MCP de shadcn, que mi conocimiento interno habría inventado.

**Cuándo vale oro en un SaaS.** Su stack es exactamente el caso difícil: Next.js, Supabase, Stripe, Tailwind v4 y shadcn cambian de API varias veces al año. Las alucinaciones típicas y caras:

- App Router vs Pages Router (`cookies()`, `headers()`, Server Actions)
- Supabase: `@supabase/ssr` sustituyó a `auth-helpers`; RLS; `createServerClient`
- Stripe: versiones de API fijadas, webhooks, Payment Intents vs Checkout
- **Tailwind v4: `@theme`, config en CSS, sin `tailwind.config.js`** — aquí el conocimiento viejo es activamente dañino
- shadcn: `components.json`, registries con namespace, CLI 3

**Cuándo es desperdicio.** Lógica de negocio propia, refactors que solo usan APIs ya presentes en su código, scripts de shell, git, SQL plano, y conceptos generales.

**Veredicto: consérvelo, y deduplíquelo.** Quite el plugin de Claude Code y deje el de Orca (http, sin `npx` que arrancar). Se queda la utilidad y desaparece el duplicado.

## 3.2 Los demás, uno por uno

| Pieza | Uso real | Veredicto | Por qué |
|---|---:|---|---|
| **`warp`** | 6.639 | **APAGAR** | Hooks en 6 eventos, incluido `PostToolUse` → un script de bash por cada llamada a herramienta. Notifica a `warp://cli-agent`. **Él trabaja en Orca.** Las notificaciones no llegan a nada. |
| **`ralph-loop`** | 25 | **APAGAR por defecto** | Hook `Stop` que bloquea la salida y reinyecta el prompt. Orca también quiere el slot `Stop`, y `orca automations` + el `/loop` nativo hacen lo mismo sin pelear por el hook. |
| **`playwright`** | 152 | **Degradar a opcional** | Se solapa al 100 % con el navegador nativo de Orca *y* con `claude-in-chrome`. **Tiene tres stacks de navegador en Claude Code y un cuarto en Antigravity** (`chrome_devtools`). Deje Playwright solo si escribe tests headless para CI. |
| **`claude-in-chrome`** | 2 | **CONSERVAR** | Es el único que maneja su navegador **real con sesión iniciada** (cookies, login). Trabajo distinto al de Orca. Está diferido: coste casi nulo en reposo. |
| **`frontend-design`** | 1 | **CONSERVAR y usar mucho más** | Skill de 1.332 palabras, sin MCP ni hooks, se carga solo al invocarse. Es la respuesta al Tema 4 y está desaprovechado (1 uso). |
| **`supabase-mcp-server`** | — | **CONSERVAR** | ~40 tools diferidos. Valor real de SaaS: `apply_migration`, `generate_typescript_types`, `get_advisors`, `query_logs`, ramas de base de datos. **`get_advisors` está desaprovechado** — son lints de seguridad y rendimiento sobre su base real. |
| **Conectores claude.ai: Expedia, Kiwi.com, lastminute.com** | 0 | **DESCONECTAR** | Reserva de vuelos y hoteles. Cada uno inyecta instrucciones en el prompt permanente de cada sesión de programación. La ganancia más limpia y gratuita de toda la auditoría. |
| **Conector `Google_Drive`** | 0 | **DESCONECTAR** (salvo que lo use) | ~475 tokens de instrucciones permanentes. Si alguna vez necesita Drive, `orca drive search/read` ya existe en el CLI. |
| **`Claude_Docs`** | — | Desconectar si no escribe documentos ahí | Eager: 3 tools + ~525 tokens de instrucciones en cada turno. |
| **`n8n-mcp`** (solo Antigravity) | — | **Dejarlo donde está** | Correcto: automatizaciones en el entorno con cuota abundante. No lo suba a Claude Code. |
| **`chrome_devtools`** (solo Antigravity) | — | Dejarlo | Es el cuarto stack de navegador, pero en otro entorno y con otra cuota. |
| **Plugins de Orca** (4) | idle | Dejarlos | Son `data` (temas, iconos): cero coste de contexto. |

## 3.3 Los 1–2 externos que de verdad valen la pena para SaaS

**1. MCP oficial de shadcn — sí, con números medidos.**

Lo arranqué y conté sus tools:

```
TOOLS: 7
 - get_project_registries            (128 chars desc / 90 schema)
 - list_items_in_registries           (83 / 656)
 - search_items_in_registries        (168 / 793)
 - view_items_in_registries          (179 / 261)
 - get_item_examples_from_registries (186 / 570)
 - get_add_command_for_items         (130 / 294)
 - get_audit_checklist               (217 / 90)
TOTAL definiciones: 4.327 caracteres ≈ 1.170 tokens
```

1.170 tokens, y menos si queda diferido. Por eso vale: resuelve la causa mecánica más común de UI mal hecha — props y variantes **inventadas**. El modelo deja de adivinar la API de un `<Dialog>` y la lee del registry. `get_audit_checklist` además da una pasada de revisión real sobre lo construido.

Instalación: `npx shadcn@latest mcp init --client claude`, o en el `.mcp.json` del proyecto:

```json
{ "mcpServers": { "shadcn": { "command": "npx", "args": ["shadcn@latest", "mcp"] } } }
```

Clave: **al `.mcp.json` del proyecto, no global.** Solo pesa en los repos con frontend.

**2. El segundo slot: déjelo vacío.**

La recomendación honesta es que ya tiene cuatro stacks de navegador y dos Context7. Añadir un quinto MCP a un entorno con duplicados es ir en la dirección contraria a lo que pidió. Si más adelante necesita algo que hoy no tiene, el hueco real es **Chrome DevTools MCP** (trazas de rendimiento, Core Web Vitals, red) — y ya lo tiene en Antigravity, así que pruébelo ahí antes de meterlo en Claude Code.

Sobre **21st.dev / Magic MCP** (ex-Magic MCP, renombrado a 21st MCP en julio de 2026): genera componentes desde un catálogo propio y es de pago (desde ~$20/mes). Para su caso es redundante y contraproducente: el objetivo del Tema 4 es una identidad visual **propia y consistente**, y un generador de componentes de catálogo empuja justo al revés. **No.**

---

# TEMA 4 — Erradicar el "AI slop" y construir UI humana

## 4.1 Por qué las IAs generan UI SaaS genérica

Cinco causas, y solo las dos primeras se arreglan con prompts.

**(1) Colapso de moda en la distribución de entrenamiento.** La "landing de SaaS" modal en los datos de entrenamiento *es* el gradiente violeta con tres tarjetas e iconos de Lucide. Si el brief deja libre un eje estético, el modelo emite la moda. No es falta de capacidad: es el default estadístico. El propio skill `frontend-design` que él ya tiene nombra las tres modas actuales de la IA: fondo crema (~`#F4F1EA`) con serif de alto contraste y acento terracota; fondo casi negro con un acento verde ácido o vermellón; y maqueta tipo periódico con filetes finos y `border-radius: 0`.

**(2) Los defaults de shadcn son deliberadamente neutros.** `zinc` como base, `--radius: 0.5rem`, escala tipográfica de Tailwind sin tocar. shadcn está **diseñado** para que lo personalices — y la IA no lo personaliza. Resultado: todas las apps de shadcn sin tocar se parecen entre sí.

**(3) No hay bucle de realimentación visual.** El modelo escribe CSS y nunca mira el resultado renderizado. Un diseñador humano itera mirando; un agente sin navegador itera a ciegas. **Esta es la causa más grande y la que menos se nombra.**

**(4) Las utilidades de Tailwind hacen que el espaciado default sea el camino de menor resistencia.** `p-4 gap-4 rounded-lg` en todas partes produce ritmo plano y jerarquía nula: todo tiene la misma importancia visual.

**(5) Los componentes se eligen por coincidencia de nombre con la petición**, no por arquitectura de la información. "Necesito mostrar métricas" → tres `<Card>`, sin preguntarse si eso es la forma correcta de esos datos.

## 4.2 Qué funciona técnicamente, y qué no

### Lo que NO funciona (y es importante, porque es lo que todo el mundo intenta)

**Prompts negativos genéricos.** "No uses gradientes violetas", "que se vea limpio y minimalista". Comportamiento documentado: el modelo **se desplaza a otro default fijo** en lugar de producir variedad. Cambia una moda por otra. Si el eje queda libre, se llena con un default — siempre.

### Lo que sí funciona, en orden de efecto

**1. Un archivo de tokens commiteado que el modelo no pueda esquivar.** No un prompt: `app/globals.css` con los valores OKLCH reales y `components.json`. Si los únicos colores que **existen** son los suyos, no hay deriva posible. La regla que lo cierra: *nunca un hex, nunca un valor arbitrario de Tailwind — solo `bg-primary`, `text-muted-foreground`, `border-border`.* Es verificable con un grep, así que es un gate, no una sugerencia.

Para generar esos valores: **tweakcn** es un editor visual de temas de shadcn/Tailwind que emite exactamente el bloque de variables CSS. Él elige visualmente, pega el bloque, lo commitea. La IA ya no decide la paleta — la consume.

**2. El bucle de realimentación visual, con las herramientas nativas de Orca.** Es la pieza que falta y la más barata en tokens. Inspeccioné el CLI y tiene primitivas pensadas justo para esto:

| Comando | Para qué sirve aquí | Por qué es barato |
|---|---|---|
| `orca screenshot --if-changed` | Ver el render tras cada cambio | **Omite la captura si la página no cambió** — no mete una imagen idéntica al contexto |
| `orca screenshot --annotate` | Etiqueta los elementos interactivos (`[N]` ↔ `@eN`) | Una imagen en vez de un árbol enorme |
| `orca snapshot --interactive --compact` | Solo botones, inputs y enlaces; sin texto de página | Recorta masivamente lo que entra a contexto |
| `orca snapshot --delta` | **Solo lo que cambió** desde el snapshot anterior | Iterar sin repagar el árbol completo |
| `orca snapshot --selector <css>` | Un componente aislado | El mínimo necesario |
| `orca eval --expression` | Leer estilos computados, medir contraste | Un número en vez de una captura |

Esto es mejor que Playwright o Chrome MCP **para este trabajo concreto**: no añade definiciones de tools al prompt (es CLI), y `--if-changed` + `--delta` + `--interactive` están diseñados precisamente para no inflar el contexto. Encaja con el hallazgo del Tema 1: el contexto es el 61,5 % del coste, y aquí es donde un bucle visual ingenuo (capturar todo, en cada iteración) se vuelve carísimo.

**3. El MCP de shadcn** (medido arriba: 7 tools, ~1.170 tokens): los componentes llegan con props y variantes **del registry**, no inventadas, y `get_audit_checklist` da una pasada de revisión al final.

**4. El skill `frontend-design` que ya tiene y usó una sola vez.** Contiene la calibración anti-slop, el proceso de dos pasadas (plan de diseño → crítica contra el brief → código), la regla de gastar la audacia en un solo sitio, y una sección entera sobre redacción de microcopy. Ya está pagado y está desaprovechado.

**5. El gate de "propón primero, construye después".** Lo que rompe el colapso de moda. Antes de escribir una línea de código de una pantalla nueva:

> Propón 4 direcciones visuales distintas para este brief. Cada una: 4–6 hex con nombre · 2 tipografías (display + body) · concepto de maqueta en una frase + wireframe ASCII · **el elemento firma** por el que se recordará la pantalla. Una línea de justificación cada una. Espera a que yo elija. Luego implementa solo esa.

Funciona porque el modelo **sigue especificaciones explícitas con precisión** y solo cae en el default cuando el eje está libre. Esto cierra el eje. Y es además el sustituto correcto de la variedad que antes daba `temperature` — parámetro que en Opus 5 ya no se acepta.

**6. Un piso de calidad que se verifica, no que se pide.** Foco de teclado visible, `prefers-reduced-motion` respetado, contraste ≥ 4,5:1, el `body` nunca con scroll horizontal, responsive hasta móvil. Todo comprobable con `orca eval` o en el `pre-commit`.

## 4.3 Cómo entra en el ADN de la Brújula v3.0

### Pieza nueva: `plantilla/obsidian/IDENTIDAD-VISUAL.md`

Clase A (constitución), al lado de `restricciones.md` y `vision.md`. La mantiene **el dueño**; las IAs la leen y no la reescriben. Secciones:

1. **Tokens** — los valores OKLCH reales. Con la regla de precedencia explícita: **`globals.css` es la fuente de verdad; este archivo explica el *por qué* de cada token.** Si discrepan, manda el CSS y este archivo se corrige.
2. **Tipografía** — familias display / body / mono, la escala, y para qué sirve cada rol.
3. **Ritmo y radio** — la escala de espaciado y qué jerarquía codifica. Aquí se mata la causa (4).
4. **El elemento firma** — la única cosa por la que se reconoce el producto.
5. **Componentes** — qué primitivas de shadcn están aprobadas, cuáles prohibidas y por qué, cuáles son propias.
6. **Movimiento** — qué se anima y qué no. Por defecto: casi nada.
7. **Voz de la interfaz** — reglas de microcopy: botones en voz activa, un label hace una cosa, los errores dicen qué pasó y cómo arreglarlo y no se disculpan, una pantalla vacía es una invitación a actuar. (Adaptado de la sección de escritura de `frontend-design`.)
8. **Anti-patrones de ESTE producto** — lo concreto que se rechazó, **con el motivo**. Esto es lo que ninguna IA puede inferir y lo que hace que el archivo valga.

Y `_plantillas/direccion-visual.md`, para que la salida del gate de las 4 direcciones quede registrada en `wiki/decisiones/` en lugar de perderse en el chat.

### Reglas en `PROTOCOLO.md`

- **Disparador de lectura perezosa:** añadir a la lista objetiva — *"si vas a tocar `.tsx`, `.css` o cualquier cosa visual → lee `IDENTIDAD-VISUAL.md` una vez por sesión"*. Mismo criterio que ya rige `vision.md`.
- **Antes de una pantalla o componente nuevo:** el gate de las 4 direcciones. El dueño elige. La elección se registra en `wiki/decisiones/`. Sin elección registrada, no se escribe código de UI.
- **Para un cambio sobre algo existente:** no hace falta el gate — basta respetar los tokens.
- **Después de cualquier cambio visual:** `orca screenshot --if-changed` y **mirarlo**. Iterar al menos una vez antes de decir que está hecho. Una captura vale más que mil tokens de descripción, y con `--if-changed` cuesta menos que describirla.
- **Nunca** introducir un color, tipografía, radio o escala que no esté en el archivo de tokens. Si hace falta, es decisión del dueño y se actualiza el token primero.

### Reglas en `restricciones.md` (lectura cero, antes de tocar nada)

- Prohibido `#hex`, `rgb()` y valores arbitrarios de Tailwind (`bg-[...]`) en componentes. Solo tokens.
- Prohibido añadir otra librería de UI junto a shadcn (MUI, Chakra, Ant) sin aprobación explícita.
- Los componentes de shadcn se **vendorizan** en el repo: se edita el archivo vendorizado, no se envuelve-y-tapa.
- `globals.css` (bloque de tokens) y el `theme` de Tailwind no se tocan sin aprobación explícita del dueño.

### Revisor: `revisor-visual`

El sexto — y aquí **corrijo mi tope de 5 de la primera ronda a 6**, con la condición de que en un diff dado nunca corren más de 2 o 3. ≤60 líneas, solo lectura más `orca screenshot`/`eval`, se invoca **solo si el diff toca `.tsx`/`.css`**. Checklist:

1. ¿Algún color, tipografía o radio fuera de los tokens?
2. ¿Respeta la escala tipográfica y el ritmo de espaciado, o es `p-4 gap-4` plano?
3. ¿Foco de teclado visible en todo lo interactivo?
4. ¿`prefers-reduced-motion` respetado?
5. ¿El `body` tiene scroll horizontal en 360 px de ancho?
6. ¿Contraste ≥ 4,5:1 en texto sobre fondo?
7. **¿Se parece a alguno de los tres defaults de IA** (crema+serif+terracota · negro+acento ácido · periódico sin radio)? Si sí, es un hallazgo.

### Gate mecánico en `.githooks/pre-commit`

Si el diff toca frontend: `npm run build` más un lint de tokens (grep de `#[0-9a-f]{3,8}` y `bg-\[` bajo `components/` y `app/`). Falla → el commit se bloquea. Sin tokens de IA involucrados, y funciona igual en cualquier harness.

---

## Qué queda en manos del dueño

1. **Aprobar las 7 acciones del Tema 1.** Las 4 primeras son de configuración, reversibles y sin riesgo. Las tres primeras son ganancia gratis.
2. **Decidir sobre Codex**: iniciar sesión y meterlo en `ENRUTAMIENTO.md`, o borrarlo del mapa.
3. **`~/.gemini/GEMINI.md` está vacío (0 bytes).** Es el gancho de Antigravity y no dice nada. Rellenarlo o generarlo desde `.brujula/gancho.md`.
4. **Generar la paleta en tweakcn** y commitear el bloque de tokens — hasta que exista, `IDENTIDAD-VISUAL.md` no tiene de qué hablar.
5. **Levantar el modo solo-lectura del repositorio** si quiere que implemente la estructura v3.0. No he tocado nada.
