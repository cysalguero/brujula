# Changelog

Todo cambio notable de la Brújula se anota aquí. El formato sigue
[Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y el versionado es
[SemVer](https://semver.org/lang/es/) aplicado a una metodología:

| Cambio | Qué significa aquí |
|---|---|
| **MAYOR** | Rompe proyectos instanciados: mueve archivos, retira un rito, cambia la forma del vault. Lleva guía de migración en [`docs/migraciones/`](docs/migraciones/). |
| **MENOR** | Añade piezas sin romper nada. Un proyecto existente las adopta copiando archivos. |
| **PARCHE** | Correcciones, redacción, un gate más preciso. |

La versión viva está en [`plantilla/.brujula/VERSION`](plantilla/.brujula/VERSION) y es la única:
`verificar.mjs` y `generar.mjs` la leen de ahí.

---

## [3.1.0] — 2026-12-15

Tres huecos del método que estaban a la vista, cerrados. El criterio de entrada fue el mismo de
siempre: **nada que pese en el prompt permanente**. Lo único que entró al gancho son dos filas de
tabla; el resto es lectura perezosa con disparador objetivo.

### Añadido

- **`obsidian/INTERROGATORIO.md`** — el método para sacarle las decisiones al dueño. Árbol de
  decisión, frontera, rondas con recomendación. Cierra el hueco del Paso 2, que exigía «un plan
  aprobado» sin decir cómo se llega a él.
- **`obsidian/DIAGNOSTICO.md`** — el método para encontrar la causa de un bug. Seis fases sobre una
  regla: **sin un bucle que ya se puso rojo, no hay hipótesis**. El Paso 5 cubría verificar un
  arreglo; esto cubre lo de antes.
- **`obsidian/glosario.md`** — el vocabulario del dominio. Nace vacío y crece solo cuando se afila
  un término de verdad.
- **`obsidian/agentes/revisor-encargo.md`** — séptimo auditor, el eje «¿es lo que se pidió?».
  Compara el diff contra el plan en tres cubos: lo que falta, lo que nadie pidió, y lo que parece
  hecho pero está mal entendido.
- **`.githooks/pre-push`** — bloquea reescribir o borrar la historia de una rama protegida.
  Detecta el no-fast-forward real comparando shas, no la cadena `--force`, así que atrapa cualquier
  forma de reescritura y funciona igual con cualquier IA o a mano.
- **`ramasProtegidas`** en `config.json`, que es lo que lee ese hook.
- **`plantilla/.brujula/VERSION`** — fuente única de la versión. Subir de versión es editar un
  archivo.
- **`LICENSE`** (MIT) y este `CHANGELOG.md`.

### Cambiado

- **`revisor-codigo`** incorpora la línea base de 12 olores de diseño de Fowler, con sus dos reglas:
  el repo manda sobre la lista, y todo olor es un juicio y nunca una violación dura.
- **`revisor-visual`** incorpora los disparadores de escalada (gravedad alta a la vista, exentos de
  cualquier tope), la escalera del arreglo más barato (borrar → plataforma → reutilizar → corregir →
  añadir) y la consolidación por causa raíz: un token roto es un hallazgo, no catorce.
- **`_plantillas/decision.md`** lleva el filtro de los tres requisitos para que el gate de
  documentación pida una nota sin generar páginas de relleno.
- **`PROTOCOLO.md`**, **`INDICE.md`** y el gancho quedan cableados a lo anterior.
- La versión deja de estar escrita a mano en los scripts, los hooks y el frontmatter del
  `PROTOCOLO`.

### Documentación

- **`docs/influencias/pack-de-pasho.md`** — qué se absorbió de las 30 skills del bundle y, sobre
  todo, **qué se rechazó y por qué**: `git-guardrails` como hook de agente (Orca ocupa esos
  eventos), `implement-spec` (ya descartado con números), `handoff` (Orca ya lo hace), el router de
  skills (duplica el `PROTOCOLO`).
- El repositorio pasa a llamarse **`brujula`**. El nombre anterior, `llm-wiki-brujula`, redirige.
- `COMO-INSTANCIAR.md` → `INSTALACION.md`; `COMO-MIGRAR-V2-A-V3.md` → `docs/migraciones/v2-a-v3.md`.

---

## [3.0.0] — 2026-12-09

Reescritura del motor. **Rompe proyectos v2.0:** ver
[`docs/migraciones/v2-a-v3.md`](docs/migraciones/v2-a-v3.md).

### Añadido

- **`.brujula/generar.mjs`** — una fuente, N adaptadores: `AGENTS.md`, `CLAUDE.md` y `GEMINI.md` se
  generan desde `gancho.md`, y los agentes se escriben una vez y se sincronizan a cada harness.
- **`.brujula/verificar.mjs`** — los gates, sin dependencias npm, igual en Windows y POSIX.
- **`.githooks/`** — donde se aplican los gates y se escribe la bitácora, a cero tokens.
- **`.github/workflows/verificar.yml`** — CI, porque un hook local se salta con `--no-verify`.
- **`obsidian/ENRUTAMIENTO.md`** — qué IA y qué modelo para qué subtarea.
- **`obsidian/IDENTIDAD-VISUAL.md`** y los tres momentos de lo visual.
- **`obsidian/agentes/`** — 6 auditores y la plantilla de especialista de dominio.
- **`.gitattributes`** que fuerza LF en los hooks: sin eso, Git Bash en Windows los rompe.

### Cambiado

- **Se documenta por commit, no al cerrar sesión.** El rito de «cierra la sesión» era un punto
  único de fallo colocado justo donde más falla. Ahora: bitácora por hook, decisión en el momento,
  pendientes solo si quedan.
- **Los subagentes auditan, no planifican.** El plan lo escribe quien va a ejecutarlo.
- **`tareas.md` deja de ser un tablero de asignaciones.** El estado «en curso» desaparece: en
  worktrees paralelos un archivo markdown no es un semáforo, es un conflicto de merge garantizado.
- Los planes se mudan de `.claude/plans/` a `obsidian/planes/`, para que sobrevivan a un `/clear` y
  no queden atados a un harness.

### Retirado

- El rito de cierre de sesión.
- El estado «en curso (IA)» de `tareas.md`.

---

## [2.0.0] — 2026-07-13

Fusión con el motor de ejecución de `agents-workflow`: planes persistidos, subagentes
especializados y la disciplina de verificar de verdad.

## [1.0.0] — 2026-07-13

Primera versión. La idea de partida: el conocimiento del proyecto vive en el repositorio, en
markdown, legible por humanos y por cualquier IA.

[3.1.0]: https://github.com/cysalguero/brujula/releases/tag/v3.1.0
[3.0.0]: https://github.com/cysalguero/brujula/releases/tag/v3.0.0
