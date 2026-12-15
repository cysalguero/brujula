<div align="center">

# Brújula

**Memoria, criterio y cero desperdicio para las IAs que trabajan en tu proyecto.**

[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-black)](LICENSE)
[![Versión](https://img.shields.io/badge/versión-3.1.0-black)](CHANGELOG.md)
[![Harnesses](https://img.shields.io/badge/harnesses-AGENTS.md%20·%20Claude%20·%20Gemini%20·%20Codex-black)](#compatibilidad-universal)
[![Sin dependencias](https://img.shields.io/badge/dependencias-0-black)](#el-motor)

</div>

---

Las IAs no tienen memoria entre sesiones. Cada vez que abres un chat, la IA vuelve a nacer: no sabe
por qué elegiste Postgres y no Mongo, no sabe que ese `catch` vacío ya causó un incidente, no sabe
que el morado quedó descartado hace tres meses. Así que vuelve a proponer lo mismo, y tú vuelves a
explicar lo mismo.

La Brújula resuelve eso con una idea sencilla: **el conocimiento del proyecto vive en el
repositorio, en markdown, legible por humanos y por cualquier IA.** No en el historial de un chat
que se borra, ni en la cabeza de una herramienta concreta.

```
obsidian/                   = el cerebro. Permanente, versionado, de lectura humana. La fuente de verdad.
.claude/ .gemini/ ...       = el motor.   Efímero, por harness, desechable. Nunca fuente de verdad.
```

No es un framework ni una dependencia: son archivos markdown, cuatro hooks de git y dos scripts de
Node sin una sola dependencia npm. Se copia a tu proyecto y se queda ahí.

---

## Índice

- [Instalación rápida](#instalación-rápida)
- [Las cuatro ideas](#las-cuatro-ideas)
- [El ciclo de trabajo](#el-ciclo-de-trabajo)
- [Qué trae](#qué-trae)
- [Los gates](#los-gates)
- [Compatibilidad universal](#compatibilidad-universal)
- [Los tres momentos de lo visual](#los-tres-momentos-de-lo-visual)
- [Documentación](#documentación)
- [Versionado y actualización](#versionado-y-actualización)
- [Créditos](#créditos)

---

## Instalación rápida

```bash
cp -r plantilla/. /ruta/a/tu-proyecto/
cd /ruta/a/tu-proyecto

git config core.hooksPath .githooks     # sin esto los gates no corren
node .brujula/generar.mjs               # genera AGENTS.md, CLAUDE.md, GEMINI.md y sincroniza agentes
node .brujula/verificar.mjs             # comprueba que todo está en su sitio
```

Eso deja el esqueleto. Lo que lo vuelve útil es **el bootstrap**: dos entrevistas (visión e
identidad visual) que rellenan el vault con lo que ninguna IA puede inferir leyendo el código.
El prompt completo, listo para pegar, está en **[INSTALACION.md](INSTALACION.md)**.

> **Requisitos:** Node 18+ y git. Nada más. Funciona igual en Windows y en POSIX.

---

## Las cuatro ideas

### 1. Calidad al 100 %, cero desperdicio

No son dos objetivos en tensión. Son dos cosas distintas, y confundirlas es el error que arruina el
trabajo:

| | |
|---|---|
| **Nunca se recorta** | Profundidad de razonamiento · nivel de modelo · `effort` · lectura del código **relevante** · rigor de una auditoría |
| **Solo se corta** | Lecturas ciegas de archivos enteros irrelevantes · logs sin filtrar · relecturas · duplicados · ruido |

Un bug que llega a producción cuesta órdenes de magnitud más que los tokens que ahorraste pensando
menos. **Que gaste lo que tenga que gastar. Pero no un token en basura.**

Esto es medible y no es una opinión: en una sesión larga, la mayor parte del gasto se va en
**cuántos tokens entraron al contexto** —cada uno se paga al escribirse en caché y otra vez en cada
turno siguiente—, mientras que pensar es la línea más pequeña de las tres. Por eso bajar `effort` es
lo último que se toca: degrada calidad y apenas mueve la aguja. Un `Read` innecesario de 5.000
tokens en una sesión de 100 turnos se paga más de cien veces.

### 2. Se documenta por commit, no al cerrar sesión

El rito de «cierra la sesión y documenta» **está retirado a propósito**. Era un punto único de fallo
colocado justo donde más falla: cuando se llena la ventana, cuando dispara la compactación, cuando
cierras la pestaña, cuando se te olvida. Y siempre con workers en paralelo, que terminan y no
vuelven a hablar nunca.

Ahora son tres niveles, cada uno en su momento:

| Qué | Cuándo | Quién lo escribe | Coste |
|---|---|---|---|
| **Bitácora** (qué pasó) | en cada commit | el hook de git | **cero tokens** |
| **Decisión / error** (por qué) | en el momento en que ocurre | la IA, ~150 palabras | mínimo |
| **Pendientes** | al cerrar, si queda algo | 3 líneas | trivial |

Y no depende de que nadie se acuerde: el gate de `commit-msg` **no deja commitear código sin
documentar**.

### 3. Lectura perezosa con criterio objetivo

Leer de más cuesta; leer de menos cuesta más. Así que no se deja al «si parece necesario»: el gancho
que lee toda IA al arrancar es una tabla de disparadores mecánicos.

| Si vas a… | Lee, una vez por sesión |
|---|---|
| cualquier cosa que toque el proyecto | `restricciones.md` **siempre, primero** |
| tocar o explicar el proyecto | `vision.md` |
| buscar cómo funciona algo | `INDICE.md` → y de ahí **solo** la página que aplique |
| tocar algo visual | `IDENTIDAD-VISUAL.md` |
| decidir qué IA/modelo usar | `ENRUTAMIENTO.md` |
| planificar algo grande | `INTERROGATORIO.md` |
| diagnosticar un bug sin causa clara | `DIAGNOSTICO.md` |

Para una pregunta suelta que no toca el proyecto, **no se abre nada de esto**.

### 4. Los subagentes auditan, no planifican

El plan lo escribe **quien va a ejecutarlo**. Un subagente que planifica explora en frío, entrega un
plan con pérdida, y luego el que ejecuta vuelve a explorar: se paga la lectura dos veces y se trabaja
con información degradada.

El valor real de un subagente es el contrario: **contexto fresco sobre un diff pequeño**. No hereda
las suposiciones de quien escribió el código, y lo que gasta se descarta al terminar.

---

## El ciclo de trabajo

```
0 · ORIENTARSE        restricciones.md siempre. Después, solo lo que la tabla diga.
    ↓
1 · ¿ES GRANDE?       cruza áreas · es refactor · bug sin causa clara
    │
    ├── NO ─────────→ al paso 3. No se interroga ni se planifica: se hace.
    │
    └── SÍ ──┬── ¿bug sin causa clara? ──→ DIAGNOSTICO.md  (el bucle ANTES que la teoría)
             │
             └── INTERROGATORIO.md
                 · la frontera: todo lo que ya se puede preguntar, de golpe, en una ronda
                 · cada pregunta con su recomendación, redactada para que «sí» la acepte
                 · los hechos los busca la IA; las decisiones las pone el dueño
                 ↓
                 plan en planes/AAAA-MM-DD-tema.md → aprobado por el dueño
    ↓
2 · ¿FRONTERA VACÍA?  si queda una rama sin visitar, otra ronda. No se ejecuta «porque ya se
                      entiende»: se ejecuta cuando el dueño confirma que entendéis lo mismo.
    ↓
3 · EJECUTAR          en la misma sesión que planificó. Se delega solo lo que no necesita el
                      contexto de la sesión y cabe en un párrafo.
    ↓
4 · AUDITAR           sobre el DIFF, nunca sobre el repo. Máximo 2-3, por disparador.
    ↓
5 · VERIFICAR         node .brujula/verificar.mjs   ·   y si tocaste interfaz, MÍRALO.
                      «Debería funcionar» no es verificar.
    ↓
6 · DOCUMENTAR        el hook escribe la bitácora a 0 tokens; tú escribes el porqué.
    ↓
7 · PUSH              pre-push bloquea reescribir o borrar una rama protegida.
```

### Los auditores

Se eligen **por el disparador**, nunca «por si acaso», y nunca más de 2 o 3 sobre un mismo diff.

| Agente | Disparador objetivo |
|---|---|
| `revisor-codigo` | cualquier diff no trivial — corrección y olores de diseño |
| `revisor-encargo` | hay un plan aprobado o un pendiente detrás — **«¿es lo que se pidió?»** |
| `cazador-fallos-silenciosos` | el diff toca `try/catch`, promesas, I/O o red |
| `revisor-seguridad` | toca auth, sesiones, permisos, entrada de usuario o pagos |
| `revisor-datos` | toca esquema, migraciones, RLS o consultas |
| `revisor-visual` | toca `.tsx`, `.css` o cualquier cosa visual |
| `explorador` | antes de un refactor, para mapear sin ensuciar tu contexto |

Los dos primeros miden cosas distintas y por eso **no se mezclan**: `revisor-codigo` pregunta «¿está
bien hecho?» y `revisor-encargo` pregunta «¿es lo que se pidió?». Un cambio puede pasar uno y fallar
el otro. Si se reportan juntos, un eje tapa al otro.

Y hay una plantilla, `agente-dominio-plantilla.md`, para que cada proyecto escriba el especialista
que de verdad necesita: lo más valioso son **las reglas del dominio con su motivo**, que es
exactamente lo que ninguna IA puede inferir leyendo el código.

---

## Qué trae

```
plantilla/                          lo que se copia a tu proyecto
├── obsidian/                       EL CEREBRO — permanente, versionado, fuente de verdad
│   ├── restricciones.md            lectura cero. Lo que duele si se viola.
│   ├── PROTOCOLO.md                el flujo de trabajo obligatorio
│   ├── vision.md                   el porqué, en palabras del dueño. Protegido por un gate.
│   ├── INDICE.md                   el mapa de la wiki. Se genera solo.
│   ├── ENRUTAMIENTO.md             qué IA y qué modelo para qué subtarea
│   ├── IDENTIDAD-VISUAL.md         tokens, tipografía y criterio estético. Anti «AI slop».
│   ├── INTERROGATORIO.md           cómo se le sacan las decisiones al dueño
│   ├── DIAGNOSTICO.md              cómo se encuentra la causa de un bug
│   ├── glosario.md                 el vocabulario del dominio. Nace vacío.
│   ├── tareas.md                   el backlog del dueño
│   ├── agentes/                    7 auditores + plantilla de especialista de dominio
│   ├── wiki/                       cómo funciona cada área · decisiones/ · errores/
│   ├── planes/                     planes de tareas grandes. Sobreviven a un /clear.
│   ├── log/                        bitácora automática. La escriben los hooks.
│   └── _plantillas/                página de wiki · decisión · post-mortem · dirección visual
│
├── .brujula/                       EL MOTOR — cero dependencias npm
│   ├── VERSION                     la versión, y es la única
│   ├── config.json                 gates, directorios y comandos de tu proyecto
│   ├── gancho.md                   la fuente de AGENTS.md, CLAUDE.md, GEMINI.md…
│   ├── harnesses.json              qué IAs están activas
│   ├── generar.mjs                 genera los ganchos y sincroniza los agentes
│   └── verificar.mjs               los gates
│
├── .githooks/                      donde se aplican los gates
│   ├── pre-commit                  verifica y escribe la bitácora, a cero tokens
│   ├── commit-msg                  no deja commitear código sin documentar
│   ├── post-commit
│   └── pre-push                    no deja reescribir ni borrar una rama protegida
│
├── .github/workflows/verificar.yml CI: un hook local se salta, el servidor no
└── .gitattributes                  fuerza LF en los hooks. Sin esto, Git Bash los rompe.
```

---

## Los gates

```
ganchos        los archivos generados están sincronizados con .brujula/
vision         obsidian/vision.md no lo reescribe una IA (salvo BRUJULA_ALLOW_VISION=1)
documentacion  si tocas código, documentas en obsidian/ (la bitácora no cuenta)
secretos       claves de Anthropic, OpenAI, GitHub, AWS, Stripe, Slack, JWT, claves privadas
tokensUI       ni #hex ni bg-[...] en componentes: solo tokens
comandos       typecheck · lint · test · build, los que configures
pre-push       no se reescribe ni se borra la historia de una rama protegida
```

Todos configurables en `.brujula/config.json`, con escapes nominales
(`BRUJULA_SKIP=gate1,gate2`, `BRUJULA_ALLOW_VISION=1`, `BRUJULA_PUSH_FORZADO=1`) para cuando de
verdad haga falta. Y hay CI, porque un hook local se salta con `--no-verify` y el servidor no.

**Por qué hooks de git y no hooks de agente.** Son agnósticos de marca: un hook de Claude Code no se
dispara cuando trabaja Gemini, Codex, OpenCode ni cuando commiteas tú a mano. Un hook de git sí.
Además viajan en el repositorio, se versionan con él, y no colisionan con las herramientas que ya
ocupan los eventos de hooks del harness. El razonamiento completo está en
[docs/influencias/ecc.md](docs/influencias/ecc.md).

---

## Compatibilidad universal

Sin acoplarse a ninguna marca. `AGENTS.md` es el gancho primario —el estándar de facto que leen
Codex, OpenCode, Cursor, Antigravity, DeepSeek Harness, Pi y Zed— y los demás se **generan** desde la
misma fuente (`.brujula/gancho.md`). Añadir un harness es una línea en `.brujula/harnesses.json`.

Los agentes se escriben **una vez** en `obsidian/agentes/` y se sincronizan a los harnesses que
soportan subagentes nativos. Nada vive solo dentro de `.claude/`.

---

## Los tres momentos de lo visual

El error clásico es preguntar por colores en cada pantalla, o no preguntar nunca.

1. **Momento 1 — una sola vez, en el bootstrap.** La *Entrevista de Identidad Visual*: referencias
   humanas reales, densidad, modo, personalidad. Se proponen 3-4 direcciones concretas, el dueño
   elige una, y los tokens se sellan en `globals.css` y en `IDENTIDAD-VISUAL.md`. **Después no se
   vuelve a preguntar por colores. Nunca.**
2. **Momento 2 — pantalla o flujo nuevo importante.** Solo composición y jerarquía, nunca paleta.
3. **Momento 3 — día a día.** Cero interrupciones: se aplican los tokens, se pulen jerarquía y
   micro-interacciones, se pasa el detector anti-slop y se **mira el render**.

Las skills de diseño que se apoyan en cada momento están nombradas en `IDENTIDAD-VISUAL.md` y se
instalan sueltas, a propósito: no engordan el prefijo de arranque y se pueden cambiar sin tocar la
metodología.

---

## Documentación

| Documento | Para qué |
|---|---|
| **[INSTALACION.md](INSTALACION.md)** | Instanciar la Brújula en un proyecto, nuevo o existente. Incluye el prompt de bootstrap. |
| [CHANGELOG.md](CHANGELOG.md) | Qué cambió en cada versión. **Mirar aquí primero al actualizar.** |
| [docs/orca.md](docs/orca.md) | El flujo real en Orca: worktrees, workers y trabajo en paralelo. |
| [docs/migraciones/](docs/migraciones/) | Guías de salto entre versiones mayores. |
| [docs/influencias/](docs/influencias/) | Qué se absorbió de otros proyectos y, sobre todo, **qué se rechazó y por qué**. |
| [docs/archivo/](docs/archivo/) | Análisis y auditorías que llevaron a las decisiones de diseño. |

Dentro de un proyecto ya instanciado, el mapa es `obsidian/INDICE.md` y se genera solo.

---

## Versionado y actualización

La versión viva es **[`plantilla/.brujula/VERSION`](plantilla/.brujula/VERSION)**, y es la única: los
scripts la leen de ahí y no está repetida en ningún documento. Subir de versión es editar ese
archivo.

Se usa [SemVer](https://semver.org/lang/es/) aplicado a una metodología:

| Cambio | Qué significa | Cómo se adopta |
|---|---|---|
| **MAYOR** | Rompe proyectos instanciados: mueve archivos, retira un rito, cambia la forma del vault | Guía dedicada en [`docs/migraciones/`](docs/migraciones/) |
| **MENOR** | Añade piezas sin romper nada | Copiar los archivos nuevos y `node .brujula/generar.mjs` |
| **PARCHE** | Correcciones, redacción, un gate más preciso | Copiar y listo |

**Para saber en qué versión está un proyecto:** `cat .brujula/VERSION`. Si el archivo no existe, es
anterior a la 3.1. Si tampoco hay `.brujula/`, es 2.0 o anterior y le toca
[la guía de migración](docs/migraciones/v2-a-v3.md).

---

## Créditos

- **[Andrej Karpathy](https://x.com/karpathy)** — por la observación que da origen a todo esto: el
  cuello de botella de trabajar con LLMs no es su inteligencia, es el contexto que les das.
- **Cristian Camilo Peña** — por `agents-workflow` (MIT), de donde viene el motor de ejecución: los
  planes persistidos, los subagentes especializados y la disciplina de verificar de verdad.
- **[Affaan Mustafa](https://github.com/affaan-m)** — por `everything-claude-code`, de donde se
  absorbió el patrón de **una fuente, N adaptadores** para no acoplarse a ningún harness.
- **[Matt Pocock](https://github.com/mattpocock)** — por `grilling` (el árbol de decisión y la
  frontera, y la regla de que los hechos los busca la IA y las decisiones las pone el dueño) y por
  `diagnosing-bugs` (sin un bucle que ya se puso rojo, no hay hipótesis que valga).
- **[Jakub Krehel](https://github.com/jakubkrehel)** — por los disparadores de escalada y la escalera
  del arreglo más barato, que le dieron rigor probatorio a la revisión visual.

Qué se tomó de cada uno y qué se rechazó, con sus motivos, está en
[docs/influencias/](docs/influencias/). Rechazar la mayor parte de un proyecto no le quita mérito:
la decisión depende del entorno.

---

<div align="center">
<sub>MIT · <a href="LICENSE">LICENSE</a></sub>
</div>
