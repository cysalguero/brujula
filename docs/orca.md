# Operar la Brújula en Orca

Guía práctica. La Brújula funciona en cualquier harness, pero si trabajas en Orca hay un flujo
concreto que aprovecha lo que Orca hace bien y evita lo que rompe.

---

## 1. La pestaña despachadora

Ten **una pestaña fija en `main`** que no toca código. Es la que:

- lee el proyecto y decide qué hay que hacer
- crea los worktrees y lanza los workers
- revisa lo que vuelve y mezcla

```bash
orca worktree current                    # ¿dónde estoy?
orca worktree ps --limit 10              # qué workers están vivos
orca orchestration task-list             # qué tareas hay y en qué estado
```

Por qué separada: la despachadora acumula contexto del proyecto entero y conviene que **no** se
le mezcle el contexto de una implementación concreta. Y porque `main` es donde se edita
`tareas.md` sin provocar conflictos.

## 2. Worktrees sin conflictos de git

```bash
orca worktree create --name auth-refactor --agent claude --prompt "..."
```

Cada worktree es **un checkout distinto del mismo repositorio**. De ahí salen las dos reglas que
más dolor evitan:

### Regla 1 — El estado de «quién hace qué» no va en un archivo

Es el cambio de diseño más importante respecto a la v2.0. En v2.0, `tareas.md` tenía un semáforo
`en curso (nombre de la IA)` para que las IAs no se pisaran. **En worktrees eso no funciona:**

- El worker A escribe «en curso (A)» en *su* copia de `tareas.md`. El worker B **no la ve**: tiene
  la suya.
- Los dos editan las mismas líneas de prosa del mismo archivo. Al mezclar: conflicto, en cada PR.

No previene choques. **Los crea.** El estado real vive donde Orca lo gestiona de verdad:

```bash
orca orchestration task-create --title "..." --json
orca orchestration task-update --from <sesion> --note "voy por el paso 3"
orca orchestration task-list
orca worktree ps
```

`tareas.md` queda como **backlog del dueño**: se edita en `main`, no tiene estado «en curso».

### Regla 2 — Los hooks se activan por worktree

```bash
git config core.hooksPath .githooks      # en CADA worktree nuevo
```

`core.hooksPath` es configuración local del checkout, no viaja en el repositorio. Un worktree sin
esto commitea **sin ningún gate**. Si lanzas workers a menudo, mételo en el prompt de arranque.

### Regla 3 — Reparte por carpeta, no por archivo

Dos workers en archivos distintos se mezclan sin problema. Dos workers en el mismo archivo de
markdown se pelean siempre. Al partir trabajo, parte por área: que cada worker tenga sus
directorios y su página de wiki.

Los dos archivos que **sí** acumulan trabajo de varias ramas están resueltos de fábrica:

- **La bitácora va por rama y día** (`log/AAAA-MM/AAAA-MM-DD-<rama>.md`), así que dos worktrees
  paralelos escriben en archivos distintos y no se cruzan.
- **`INDICE.md` y `log/**` están marcados `merge=union`** en `.gitattributes`: si dos ramas añaden
  cada una una página de wiki, git conserva las dos filas en lugar de abrir un conflicto. Después
  del merge, `node .brujula/generar.mjs` reescribe la tabla ordenada — y si te olvidas, el gate de
  `ganchos` no te deja commitear hasta que lo hagas.

## 3. El reparto real: Claude razona, el pool abundante lee

Detalle completo en `obsidian/ENRUTAMIENTO.md`. Lo esencial:

**No es «el caro planea y el barato ejecuta».** Eso sale mal por una razón técnica concreta: las
cachés de prompt son **por modelo**. Cuando A planifica y B ejecuta, B arranca con la caché en
frío (paga el prefijo al doble en vez de leerlo a una décima parte), recibe un plan con pérdida de
información, y vuelve a explorar el código que A ya había explorado.

**Es «el profundo razona y ejecuta; el abundante lee».**

```bash
# Delegar LECTURA a un pool abundante: resultado corto, sin necesidad de tu contexto
orca orchestration worker-start --from <tu-sesion> \
  --spec "Barre src/ y dime en qué archivos se valida el JWT. Solo rutas y líneas." \
  --worktree current --agent gemini
```

Un `--spec` bien hecho cumple tres cosas: **el resultado cabe en un párrafo**, no necesita el
contexto de tu sesión, y tiene un criterio de terminado objetivo. Si falla una, no lo delegues.

```bash
orca agent models --agent claude          # qué modelos tienes disponibles
orca agent launch --agent claude --model claude-opus-5 --effort high
orca agent installed --json               # qué agentes hay instalados
```

> Ojo con las cuotas reales: un pool que se agota en veinte minutos **no es** un pool de respaldo.
> Anótalo como tal en `ENRUTAMIENTO.md` o te apoyarás en algo que no está.

## 4. El bucle visual en el navegador de Orca

Es la pieza que más mejora la UI y la más barata en tokens, porque Orca tiene las banderas justas:

```bash
orca tab create --url http://localhost:3000
orca screenshot --if-changed              # OMITE la captura si la página no cambió
orca screenshot --annotate                # etiqueta los interactivos: [N] <-> @eN
orca snapshot --interactive --compact     # solo botones/inputs, sin texto de página
orca snapshot --delta                     # SOLO lo que cambió desde el último snapshot
orca snapshot --selector ".card"          # un componente aislado
orca eval --expression "getComputedStyle(document.body).backgroundColor"
orca click --element e3
orca fill --element e5 --value "texto"
```

**Por qué esto y no Playwright o un MCP de navegador** *para este trabajo concreto*: es CLI, así
que **no añade definiciones de herramientas al prompt permanente**; y `--if-changed`, `--delta`,
`--interactive` y `--compact` existen justo para que mirar el render no infle el contexto. Un
bucle visual ingenuo —capturar todo, en cada iteración— es carísimo.

Para tests headless en CI, Playwright sigue siendo lo correcto. Para «mírame esta pantalla»,
esto gana.

## 5. Higiene de conectores y MCPs

Esto no es cosmética: cada servidor MCP y cada conector de claude.ai inyecta su bloque de
instrucciones y sus definiciones de herramientas en el **prompt permanente de cada sesión**, lo
llames o no.

```bash
orca mcp list                             # qué inyecta Orca
```

Tres reglas:

1. **Un solo servidor por función.** Si Orca ya inyecta Context7 por http, el plugin de Context7
   en Claude Code es un duplicado: duplica tools **y** duplica el bloque de instrucciones, en cada
   turno de cada sesión.
2. **Lo que no uses, desconectado.** Un conector de reservas de vuelos en una sesión de SaaS son
   instrucciones permanentes que no van a servir para nada.
3. **No cambies MCPs ni de modelo a mitad de sesión.** Las definiciones de herramientas van al
   principio del prompt: cualquier cambio invalida la caché completa y la reconstruye al doble.

Y un detalle de Orca: los hooks de Claude Code, Codex y Gemini **son suyos**
(`orca agent hooks on|off`). No instales ahí suites de hooks de terceros (ni de ECC ni el *design
hook* de `npx impeccable install`: instala solo la skill en `~/.agents/skills/` y corre su detector
por CLI); para enforcement usa los hooks de git de la Brújula, que además son agnósticos de marca.

## 6. El ciclo completo, en Orca

```bash
# 1. En la despachadora (main): decidir y registrar
orca orchestration task-create --title "Refactor de auth" --json

# 2. Crear el worktree con su worker
orca worktree create --name auth-refactor --agent claude --prompt "Lee obsidian/PROTOCOLO.md..."

# 3. Dentro del worktree: activar los gates SIEMPRE
git config core.hooksPath .githooks

# 4. Delegar la lectura pesada al pool abundante
orca orchestration worker-start --from <sesion> --spec "..." --agent gemini --worktree current

# 5. Verificar de verdad
node .brujula/verificar.mjs
orca screenshot --if-changed              # si tocó UI

# 6. Commitear: los gates corren y la bitácora entra en el commit
git add -A && git commit -m "feat: ..."   # git status queda LIMPIO

# 7. Revisar el diff desde la despachadora
orca file diff
```

## 7. Problemas típicos

| Síntoma | Causa | Arreglo |
|---|---|---|
| Un worker commiteó sin pasar gates | falta `core.hooksPath` en ese worktree | `git config core.hooksPath .githooks` |
| Conflicto en `tareas.md` en cada PR | alguien sigue usando el semáforo de v2.0 | quita «En curso»; usa `orca orchestration` |
| Conflicto en `obsidian/log/` o en `INDICE.md` | falta `.gitattributes`, o el repo se creó antes de v3.0 | esos dos están marcados `merge=union`: git conserva las líneas de ambos lados. Tras el merge, `node .brujula/generar.mjs` |
| El gancho generado aparece modificado y no lo tocaste | otro worker corrió `generar.mjs` con otro `harnesses.json` | unifica `harnesses.json` en `main` |
| Las sesiones arrancan cada vez más caras | MCPs duplicados o conectores sin usar | `orca mcp list` y limpia |
