# Influencia: «Pack de Pasho» y los packs de Deska

**Fuente:** [`deska.dev/skills`](https://deska.dev/skills) — bundle *Pack de Pasho*, 30 skills
curadas por pasho. El contenido real viene de tres repos distintos:
[`mattpocock/skills`](https://github.com/mattpocock/skills) (14 de sus 39),
[`jakubkrehel/skills`](https://github.com/jakubkrehel/skills) (7 de sus ~14) y
`higgsfield-ai` (6), más `vercel-labs/find-skills` y `ayghri/i-have-adhd`.

Esta página existe por los dos motivos de siempre: dar crédito, y **dejar escrito qué se rechazó y
por qué**, para que nadie —humano o IA— vuelva a proponer dentro de seis meses algo que ya se
evaluó y se descartó por una razón concreta.

---

## Lo que se absorbió

### 1. El interrogatorio con árbol y frontera — **lo más valioso del lote**

De `grilling` (Matt Pocock). El hueco que tapa era real y estaba a la vista: el `PROTOCOLO` Paso 2
exigía «un plan aprobado por el dueño» **sin decir cómo se llega a ese plan**. La IA acababa
adivinando, o preguntando de una en una durante cuarenta turnos.

**Cómo entró:** `obsidian/INTERROGATORIO.md`, enganchado desde el Paso 2. Lo que se tomó entero:

- El **árbol de decisión** y la **frontera**: se pregunta todo lo que ya tiene sus prerrequisitos
  resueltos, de golpe, en una ronda. Una pregunta que depende de otra abierta en esta misma ronda
  pertenece a la siguiente.
- **«Los hechos son tu trabajo, las decisiones son suyas.»** Esta es la frase que hace que el
  método funcione, y encaja con el [[ENRUTAMIENTO]] sin tocar nada: los hechos se buscan, y si es
  un barrido amplio va al pool abundante.
- El formato de ronda con `❓`/`➡️`, **cada pregunta con su recomendación**, redactada para que
  «sí» la acepte.

`grill-me` y `grill-with-docs` **no entraron como piezas**: son envoltorios de dos líneas sobre
`grilling` (uno sin estado, otro que además llama a `domain-modeling`). Aquí siempre hay repo
debajo, así que la variante con rastro en papel es la única que tiene sentido, y es la que quedó.

### 2. La disciplina del bucle de realimentación

De `diagnosing-bugs`. Segundo hueco real: el Paso 5 cubría **verificar un arreglo**, y no había
nada para **encontrar la causa**. El `ENRUTAMIENTO` decía «bug raro → pool principal, effort alto»,
que es enrutar, no un método: nada impedía que la IA se pusiera a teorizar leyendo código.

**Cómo entró:** `obsidian/DIAGNOSTICO.md`. Lo nuclear es una sola regla —**sin bucle rojo no hay
hipótesis**— más las 10 formas de construirlo, el criterio de apretarlo (rápido · determinista ·
señal afilada), las 3-5 hipótesis falsables **antes** de probar ninguna, el prefijo único en los
logs temporales para que la limpieza sea un `grep`, y el hallazgo que es un hallazgo: **si no hay
costura correcta para el test de regresión, eso mismo es el resultado**.

Adaptado: donde el original monta Playwright, aquí se usa `orca eval` y `orca snapshot --delta`
primero, para no levantar un segundo stack de navegador.

### 3. El segundo eje de revisión

De `code-review`, que separa **Standards** de **Spec** y los corre en paralelo sin que se
contaminen. La observación que lo justifica es la que convence: *un cambio puede pasar un eje y
fallar el otro*, y si se reportan juntos uno tapa al otro.

**Cómo entró, en dos piezas:**

- **`obsidian/agentes/revisor-encargo.md`** (nuevo): compara el diff contra el plan de `planes/` o
  el pendiente de `tareas.md`, en tres cubos —lo que falta, **lo que está y nadie pidió**, y lo que
  parece hecho pero está mal entendido—, citando siempre la línea del encargo.
- **La línea base de 12 olores de Fowler** dentro de `revisor-codigo`, con sus dos reglas: el repo
  manda sobre la lista, y todo olor es un juicio y nunca una violación dura.

No entró su infraestructura: el rastreador de incidencias, `/setup-matt-pocock-skills` y la
aggregación en dos subagentes paralelos. Aquí el encargo vive en `planes/` y el tope sigue siendo
2-3 agentes por diff.

### 4. El glosario de dominio y el filtro de ADR

De `domain-modeling`. La mitad de ADR ya la teníamos y mejor adaptada (`wiki/decisiones/` +
plantilla + el gate de `documentacion` que no deja commitear sin ella). Lo que faltaba era
**vocabulario**: el `INDICE` es un mapa de *áreas de código*, no un diccionario de *términos*.

**Cómo entró:** `obsidian/glosario.md`, **creado perezosamente** y explícitamente libre de
detalles de implementación. Lo valioso no es el archivo sino la disciplina en sesión: desafiar un
término que contradice el glosario **en el momento**, afilar palabras sobrecargadas («dices
*cuenta*: ¿Cliente o Usuario?»), y contrastar contra el código cuando el dueño afirma cómo
funciona algo.

Y su filtro de tres requisitos para un ADR —difícil de revertir · sorprendente sin contexto ·
trade-off real— entró en `_plantillas/decision.md`, para que el gate de `documentacion` pida una
nota sin generar páginas de relleno.

### 5. Tres cosas de la familia `better-*`

De `jakubkrehel/skills`. El 80 % de esa familia es redundante con lo que ya está instalado
(`impeccable`, `ui-ux-pro-max`, `frontend-design`, `emil-design-eng`, `animate`,
`review-animations`) y con `revisor-visual`. Tres cosas sí eran más afiladas, y entraron en
`revisor-visual`:

- **Los disparadores de escalada**: una lista cerrada que es gravedad alta *a la vista*, exenta de
  cualquier tope de hallazgos. Lo que no teníamos nombrado: significado transmitido solo por
  color, cambio de estado transmitido solo por movimiento, acción destructiva sin confirmación ni
  deshacer, contenido truncado sin acceso al valor completo, error que no dice cómo recuperarse,
  color semántico usado contra su significado.
- **La escalera del arreglo más barato**: borrar → usar la plataforma → reutilizar lo que el
  proyecto ya tiene → corregir el valor → añadir. Con su corolario: si el diff añade lo que
  «borrar» arreglaría, eso *es* el hallazgo.
- **Consolidar por causa raíz**: un token roto es **un** hallazgo con sus ubicaciones, no catorce
  contra las hojas.

Más dos disciplinas de redacción que valen para todos los auditores: *evidencia, no gusto* (una
densidad que no te gusta no es un hallazgo) y *una afirmación sobre el render cuya única evidencia
es el código fuente se marca «no verificado»*.

### 6. La lista de operaciones destructivas de git

De `git-guardrails-claude-code`. **La lista valía; el mecanismo no** (ver abajo).

**Cómo entró:** `.githooks/pre-push`, que bloquea las dos operaciones de push que no se deshacen
—reescribir la historia de una rama protegida y borrarla del remoto—, con
`BRUJULA_PUSH_FORZADO=1` como escape y `ramasProtegidas` en `config.json`.

Una mejora sobre el original: no busca la cadena `--force` en el comando, porque git no le pasa
los flags al hook y porque esa comprobación se esquiva sola. Compara los sha y detecta el
**no-fast-forward real**, así que atrapa cualquier forma de reescritura venga como venga.

---

## Lo que se rechazó, y por qué

### 1. Instalar el bundle — **rechazado**

Es el argumento medido de [`ecc.md`](ecc.md) §3 a menor escala. Las 30 `description` entran en el
prefijo permanente de cada sesión de cada harness, y **más de la mitad son de cosas que ya
teníamos o que rechazamos**. Además 14 de las 30 llevan `disable-model-invocation: true`: ocupan
prefijo y aun así nunca se invocan solas.

**En su lugar:** se destiló el contenido a `obsidian/`, donde es lectura perezosa con disparador
objetivo y no cuesta un token hasta que aplica.

Y el bundle está mal cortado: incluye `ask-matt`, un router que apunta a `/tdd`, `/retro`,
`/to-spec`, `/to-tickets`, `/pr`, `/wayfinder`, `/prototype`, `/research`, `/triage` y
`/wait-what` — **ninguna de las cuales está en el bundle**.

### 2. `git-guardrails-claude-code` como hook de agente — **rechazado**

Instala un hook `PreToolUse` **de Claude Code**. Es exactamente el caso que `ecc.md` §2 ya
rechazó: en este entorno **Orca ocupa los 15 eventos de hooks de Claude Code**, los 9 de Codex y
los 4 de Gemini. Y además no protege de nada cuando trabaja Gemini, Codex o cuando commiteas tú a
mano. La lista de comandos se absorbió; el mecanismo es `.githooks/pre-push`.

### 3. `implement-spec` — **rechazado, y ya estaba decidido**

Orquesta un subagente implementador por ticket, cada uno en su worktree, sobre una rama de
integración. Es el patrón que
[`docs/archivo/2026-12-09-auditoria-opus-v3-orca-ronda1.md`](../archivo/2026-12-09-auditoria-opus-v3-orca-ronda1.md)
y el [[ENRUTAMIENTO]] §«Por qué el modelo uno planea, otro ejecuta sale mal» descartaron **con
números**: caché fría por modelo, plan como cuello de botella con pérdida, doble exploración.

Y lo que sí se quiere de ahí ya existe: `orca orchestration`. Lo único que sobrevive es la idea de
**grafo de tareas con frontera** en vez de lista de pasos, que es la misma del `INTERROGATORIO`.

### 4. `handoff` y `claude-handoff` — **rechazados, pero por otra razón**

No son malos: comprimen la conversación a un `.md` fechado, sin duplicar lo que ya está en otros
artefactos (se apunta por ruta) y redactando secretos. El problema es que **Orca ya lo hace**, y
montar un segundo camino para lo mismo es el split-brain que esta metodología evita por diseño.

Mención aparte: la v3.0 retiró el rito de «cierra la sesión» a propósito. `handoff` no era ese
rito —su disparador legítimo es estrecho: otro harness, otro directorio, otra persona— pero
reintroducirlo invitaba a confundirlos.

### 5. El router de skills (`ask-matt`) — **rechazado por duplicación**

Enruta *flujos*; el [[ENRUTAMIENTO]] enruta *modelos y pools*. Son ejes distintos, así que no
competían. Se descartó igualmente porque el `PROTOCOLO` **ya es** el flujo, y una segunda página
que lo narre en otro orden es una fuente de verdad de más. De él solo se miró su sección de
*límites de fase*, que tampoco entró: Orca ya decide eso.

### 6. `improve-codebase-architecture` y `codebase-design` — **aplazados**

El vocabulario de módulos profundos (módulo · interfaz · profundidad · costura · adaptador ·
apalancamiento · localidad) y el **test de la eliminación** son buenos, y no hay nada equivalente
aquí. Pero son vocabulario de arquitectura: no tapan un hueco del flujo, y meterlos ahora es peso
sin disparador. Lo único que se usó es la idea de *costura correcta* en la Fase 5 del
`DIAGNOSTICO`.

De `improve-codebase-architecture` se rechaza explícitamente su entregable: un informe HTML con
Tailwind y Mermaid por CDN que se abre en el navegador. Eso es espectáculo, no conocimiento, y no
sobrevive a la sesión.

### 7. Las 6 skills de `higgsfield-*` — **rechazadas**

Clientes de una API de pago para generar imagen, vídeo, 3D y audio. Fuera del alcance de una
metodología de documentación. Y dos de ellas (`higgsfield-brandkit`, `higgsfield-websites`)
**contradicen el Momento 1**: generan identidad visual y sitios enteros sin pasar por la entrevista
ni por los tokens sellados.

### 8. `find-skills` e `i-have-adhd` — **fuera de `plantilla/`**

La primera es un instalador, no metodología. La segunda es una preferencia personal de formato de
salida: su sitio es `~/.claude/`, no el repositorio de un proyecto.

### 9. Los tres packs de tecnología de Deska — **consultados, no adoptados**

*Design systems* (6), *React y Next.js* (6) y *Supabase y Postgres* (5). Son **stack, no
metodología**: la Brújula es agnóstica por diseño, y eso va en el `wiki/` del proyecto instanciado.
Dos notas para el futuro:

- **`next-dev-loop`** (Vercel) tiene la tesis correcta —verificar en runtime, no que compile, que
  es el Paso 5— pero exige Next 16.3+ con Turbopack, el endpoint `/_next/mcp` y un `agent-browser`
  global: **un segundo stack de navegador**, contra el [[ENRUTAMIENTO]] §4. La idea ya era nuestra;
  la implementación colisiona. Se queda `orca screenshot --if-changed`.
- **`extract-design-system`** (arvindrk) sí encajaría como *mecanismo* del Momento 1: convierte una
  URL de referencia en colores, fuentes y escalas. Si se adopta algún día, con `--extract-only` y
  como insumo de la entrevista, nunca como sustituto de los tokens sellados.

---

## Resumen

| Del bundle | Veredicto | Dónde vive ahora |
|---|---|---|
| `grilling` (árbol, frontera, hechos vs. decisiones) | **absorbido** | `obsidian/INTERROGATORIO.md` |
| `diagnosing-bugs` (sin bucle rojo no hay hipótesis) | **absorbido** | `obsidian/DIAGNOSTICO.md` |
| `code-review` — eje Spec | **absorbido** | `obsidian/agentes/revisor-encargo.md` |
| `code-review` — 12 olores de Fowler | **absorbido** | `obsidian/agentes/revisor-codigo.md` |
| `domain-modeling` — glosario | **absorbido** | `obsidian/glosario.md` |
| `domain-modeling` — filtro de 3 requisitos | **absorbido** | `_plantillas/decision.md` |
| `better-*` — 3 piezas | **absorbido** | `obsidian/agentes/revisor-visual.md` |
| `git-guardrails` — la lista, no el mecanismo | **absorbido, reimplementado** | `.githooks/pre-push` |
| Instalar las 30 skills | rechazado | destiladas a `obsidian/` |
| `git-guardrails` como hook de agente | **rechazado** (Orca ocupa los hooks) | `.githooks/pre-push` |
| `implement-spec` | rechazado (ya auditado) | `orca orchestration` |
| `handoff` · `claude-handoff` | rechazado (duplica Orca) | Orca |
| `ask-matt` | rechazado (duplica el `PROTOCOLO`) | — |
| `codebase-design` · `improve-codebase-architecture` | aplazados | — |
| `higgsfield-*` (6) | rechazadas | — |
| `find-skills` · `i-have-adhd` | fuera de `plantilla/` | `~/.claude/` |
| Packs de Deska: design systems · React/Next · Supabase | consultados, no adoptados | `wiki/` del proyecto |

Gracias a **Matt Pocock** por `grilling` y `diagnosing-bugs`, que son las dos piezas que de verdad
movieron la aguja aquí, y a **Jakub Krehel** por una familia de revisión visual con más rigor
probatorio que la media. Rechazar la mayor parte de un catálogo no le quita mérito: la decisión
depende del entorno, y aquí el entorno es Orca y un dueño que trabaja ligero.
