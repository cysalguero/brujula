<div align="center">

# Brújula

**Memoria, criterio y cero desperdicio para las IAs que trabajan en tu proyecto.**

[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-black)](LICENSE)
[![Versión](https://img.shields.io/badge/versión-3.1.0-black)](CHANGELOG.md)
[![Harnesses](https://img.shields.io/badge/harnesses-AGENTS.md%20·%20Claude%20·%20Gemini%20·%20Codex-black)](#funciona-con-cualquier-ia)
[![Sin dependencias](https://img.shields.io/badge/dependencias-0-black)](#qué-trae)

</div>

---

## El problema

Las IAs no tienen memoria entre sesiones. Cada vez que abres un chat, la IA vuelve a nacer: no sabe
por qué elegiste Postgres y no Mongo, no sabe que ese `catch` vacío ya causó un incidente, no sabe
que el morado quedó descartado hace tres meses. Así que vuelve a proponer lo mismo, y tú vuelves a
explicar lo mismo.

Y cuando se lo explicas, lo explicas **en un chat**: un sitio que se borra, que no se versiona, y
que la siguiente IA —o la misma mañana— no va a leer.

## La idea

**El conocimiento del proyecto vive en el repositorio, en markdown, legible por humanos y por
cualquier IA.** No en el historial de un chat, ni en la cabeza de una herramienta concreta.

```
obsidian/                   = el cerebro. Permanente, versionado, de lectura humana. La fuente de verdad.
.claude/ .gemini/ ...       = el motor.   Efímero, por harness, desechable. Nunca fuente de verdad.
```

Todo lo valioso **se destila hacia `obsidian/`**, nunca al revés. Si una conclusión solo existe en el
historial de un chat, está perdida.

No es un framework ni una dependencia: son archivos markdown, cuatro hooks de git y dos scripts de
Node sin una sola dependencia npm. Se copian a tu proyecto y se quedan ahí.

---

## Índice

- [Cómo funciona, de principio a fin](#cómo-funciona-de-principio-a-fin)
- [Instalación](#instalación)
- [Los cuatro principios](#los-cuatro-principios)
- [El ciclo de trabajo](#el-ciclo-de-trabajo)
- [Qué trae](#qué-trae)
- [Los gates](#los-gates)
- [Funciona con cualquier IA](#funciona-con-cualquier-ia)
- [Los tres momentos de lo visual](#los-tres-momentos-de-lo-visual)
- [Preguntas frecuentes](#preguntas-frecuentes)
- [Documentación](#documentación)
- [Actualizar](#actualizar)
- [Créditos](#créditos)

---

## Cómo funciona, de principio a fin

Seis pasos. Los dos primeros se hacen una vez; el resto ocurre solo.

### 1 · Copias los archivos

`plantilla/` entra en tu proyecto. Trae el vault vacío (`obsidian/`), el motor (`.brujula/`) y los
hooks (`.githooks/`). Un comando de git los activa.

### 2 · El bootstrap: dos entrevistas

Aquí es donde el vault deja de estar vacío. Abres tu IA en la raíz del proyecto y le pegas el prompt
de [INSTALACION.md](INSTALACION.md). La IA te entrevista sobre dos cosas que **no puede inferir
leyendo tu código**:

- **La visión** — para qué existe el proyecto, a quién sirve, qué reglas no quieres romper nunca.
- **La identidad visual** — si hay interfaz: referencias reales, densidad, personalidad. Te propone
  3-4 direcciones concretas, eliges una, y los tokens quedan sellados.

Después explora el repositorio y rellena el resto: las reglas duras que de verdad duelen en tu
proyecto, las primeras páginas de wiki, y qué IA usas para qué.

### 3 · A partir de ahí, cada IA que abres ya sabe dónde mirar

`generar.mjs` escribe `AGENTS.md`, `CLAUDE.md` y `GEMINI.md` desde una fuente común. Son los archivos
que todo agente de código lee automáticamente al arrancar. Dentro no está el conocimiento del
proyecto: está **el mapa de dónde encontrarlo**, en forma de tabla de disparadores.

```
| Si vas a…                                  | Lee también                 |
| tocar o explicar el proyecto               | obsidian/vision.md          |
| buscar cómo funciona algo                  | obsidian/INDICE.md          |
| tocar algo visual                          | obsidian/IDENTIDAD-VISUAL.md|
| planificar algo grande                     | obsidian/INTERROGATORIO.md  |
```

Eso es lo único que pesa en cada sesión: unas 40 líneas. **Todo lo demás se abre solo cuando
aplica.** Una pregunta suelta no abre nada.

### 4 · La IA trabaja siguiendo un protocolo, no su intuición

`obsidian/PROTOCOLO.md` manda sobre los hábitos por defecto del harness. Define cuándo hay que
planificar y cuándo no, cómo se le sacan las decisiones al dueño, qué auditores se invocan sobre un
diff, y qué significa «verificar» (pista: no es «debería funcionar»). Está resumido en
[el ciclo de trabajo](#el-ciclo-de-trabajo).

### 5 · Los hooks de git no la dejan saltarse lo importante

Aquí está la diferencia entre una metodología y un buen propósito. Cuando la IA —o tú— hace commit:

```
pre-commit   verifica: secretos, colores crudos en componentes, typecheck, lint, test
             y escribe la línea de bitácora, a cero tokens
commit-msg   si tocaste código y no documentaste nada, el commit no pasa
pre-push     no se reescribe ni se borra la historia de una rama protegida
```

Son hooks de **git**, no de un agente concreto: se disparan igual con Claude, con Gemini, con Codex y
cuando commiteas tú a mano. Y detrás hay CI, porque un hook local se salta con `--no-verify` y el
servidor no.

### 6 · Lo que aprende se queda

Una decisión de arquitectura va a `wiki/decisiones/`. Un bug que costó caro va a `wiki/errores/`. Una
palabra del dominio que por fin significa una sola cosa va al `glosario.md`. Un plan grande va a
`planes/`, donde sobrevive a un `/clear`.

La próxima IA que abras lo lee. **Eso es todo lo que hace la Brújula**: que no vuelvas a explicar lo
que ya explicaste.

---

## Instalación

```bash
cp -r plantilla/. /ruta/a/tu-proyecto/
cd /ruta/a/tu-proyecto

git config core.hooksPath .githooks     # sin esto los gates no corren
node .brujula/generar.mjs               # genera los ganchos y sincroniza los agentes
node .brujula/verificar.mjs             # comprueba que todo está en su sitio
```

Eso deja el esqueleto. El bootstrap —el paso 2 de arriba, el que lo vuelve útil— está en
**[INSTALACION.md](INSTALACION.md)**, con el prompt completo listo para pegar.

> **Requisitos:** Node 18+ y git. Nada más. Funciona igual en Windows y en POSIX.
>
> Vale tanto para un proyecto nuevo como para uno que ya lleva años; el caso normal es el segundo.

---

## Los cuatro principios

### 1. Calidad al 100 %, cero desperdicio

No son dos objetivos en tensión. Son dos cosas distintas, y confundirlas es el error que arruina el
trabajo:

| | |
|---|---|
| **Nunca se recorta** | Profundidad de razonamiento · nivel de modelo · `effort` · lectura del código **relevante** · rigor de una auditoría |
| **Solo se corta** | Lecturas ciegas de archivos enteros irrelevantes · logs sin filtrar · relecturas · duplicados · ruido |

Un bug que llega a producción cuesta órdenes de magnitud más que los tokens que ahorraste pensando
menos. **Que gaste lo que tenga que gastar. Pero no un token en basura.**

Y esto es medible, no una opinión: en una sesión larga la mayor parte del gasto se va en **cuántos
tokens entraron al contexto** —cada uno se paga al escribirse en caché y otra vez en cada turno
siguiente—, mientras que pensar es la línea más pequeña de las tres. Por eso bajar `effort` es lo
último que se toca: degrada calidad y apenas mueve la aguja. Un `Read` innecesario de 5.000 tokens en
una sesión de 100 turnos se paga más de cien veces.

### 2. Se documenta en el momento, no al final

Pedirle a la IA que documente al cerrar la sesión suena razonable y falla siempre, porque el cierre es
justo el punto donde todo se tuerce: se llena la ventana, dispara la compactación, cierras la
pestaña, se te olvida. Y con workers en paralelo no hay cierre: terminan y no vuelven a hablar nunca.

Por eso la documentación está repartida en tres niveles, cada uno en su momento:

| Qué | Cuándo | Quién lo escribe | Coste |
|---|---|---|---|
| **Bitácora** (qué pasó) | en cada commit | el hook de git | **cero tokens** |
| **Decisión / error** (por qué) | en el momento en que ocurre | la IA, ~150 palabras | mínimo |
| **Pendientes** | al cerrar, si queda algo | 3 líneas | trivial |

Documentar la decisión del turno 12 en el turno 12 cuesta 150 palabras. Reconstruirla en el turno 100
cuesta miles de tokens y sale peor, porque ya es una reconstrucción de memoria.

### 3. Lectura perezosa con criterio objetivo

Leer de más cuesta; leer de menos cuesta más. Así que no se deja al «si parece necesario»: lo que la
IA lee son disparadores mecánicos, y cada documento declara cuándo se abre y cuándo no.

El resultado práctico es que un proyecto con una wiki de cincuenta páginas no es más caro de operar
que uno con cinco. Lo que pesa no es lo que existe, sino lo que entra al contexto.

### 4. El plan lo escribe quien va a ejecutarlo

Es tentador mandar un subagente a explorar y que traiga un plan. Sale caro y además peor: explora en
frío, entrega un plan **con pérdida** —contiene su conclusión, no su comprensión— y después quien
ejecuta vuelve a explorar el mismo código. Se paga la lectura dos veces.

El valor real de un subagente es el contrario: **contexto fresco sobre un diff pequeño**. No hereda
las suposiciones de quien escribió el código, y lo que gasta se descarta al terminar. Por eso aquí los
subagentes **auditan**, y se delega solo trabajo que no necesita el contexto de la sesión y cuyo
resultado cabe en un párrafo.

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
3 · EJECUTAR          en la misma sesión que planificó.
    ↓
4 · AUDITAR           sobre el DIFF, nunca sobre el repo. Máximo 2-3, por disparador.
    ↓
5 · VERIFICAR         node .brujula/verificar.mjs   ·   y si tocaste interfaz, MÍRALO.
                      «Debería funcionar» no es verificar.
    ↓
6 · DOCUMENTAR        el hook escribe la bitácora a 0 tokens; la IA escribe el porqué.
    ↓
7 · PUSH              pre-push protege la historia de las ramas protegidas.
```

### Los auditores

Siete especialistas con contexto fresco. Se eligen **por el disparador**, nunca «por si acaso», y
nunca más de 2 o 3 sobre un mismo diff: con demasiadas opciones, elegir bien es más difícil.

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
el otro —código impecable que implementa lo que nadie pidió, o código que hace justo lo pedido y
rompe las convenciones—. Si se reportan juntos, un eje tapa al otro.

Y hay una plantilla, `agente-dominio-plantilla.md`, para que cada proyecto escriba el especialista
que de verdad necesita. Lo más valioso son **las reglas del dominio con su motivo**, que es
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
│   └── pre-push                    protege la historia de las ramas protegidas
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

Todos se activan o se apagan en `.brujula/config.json`, y todos tienen un escape nominal para cuando
de verdad haga falta (`BRUJULA_SKIP=gate1,gate2`, `BRUJULA_ALLOW_VISION=1`,
`BRUJULA_PUSH_FORZADO=1`). Un gate que no se puede saltar nunca acaba desactivado entero.

**Por qué hooks de git y no hooks de agente.** Son agnósticos de marca: un hook de Claude Code no se
dispara cuando trabaja Gemini, Codex, OpenCode ni cuando commiteas tú a mano. Un hook de git sí.
Además viajan en el repositorio, se versionan con él, y no colisionan con las herramientas que ya
ocupan los eventos de hooks del harness. El razonamiento completo está en
[docs/influencias/ecc.md](docs/influencias/ecc.md).

---

## Funciona con cualquier IA

`AGENTS.md` es el gancho primario —el estándar de facto que leen Codex, OpenCode, Cursor,
Antigravity, DeepSeek Harness, Pi y Zed— y los demás se **generan** desde la misma fuente
(`.brujula/gancho.md`), así que no pueden divergir entre sí. Añadir un harness es una línea en
`.brujula/harnesses.json`.

Los agentes auditores se escriben **una vez** en `obsidian/agentes/` y se sincronizan a los harnesses
que soportan subagentes nativos. Nada vive solo dentro de `.claude/`, y cambiar de IA no te obliga a
reescribir nada.

---

## Los tres momentos de lo visual

El error clásico es preguntar por colores en cada pantalla, o no preguntar nunca. Son tres momentos
distintos y bien separados:

1. **Momento 1 — una sola vez, en el bootstrap.** La *Entrevista de Identidad Visual*: referencias
   humanas reales, densidad, modo, personalidad. Se proponen 3-4 direcciones concretas, eliges una, y
   los tokens se sellan en `globals.css` y en `IDENTIDAD-VISUAL.md`. **Después no se vuelve a
   preguntar por colores. Nunca.**
2. **Momento 2 — pantalla o flujo nuevo importante.** Solo composición y jerarquía: qué va arriba, qué
   manda visualmente, cómo se agrupa. Nunca paleta.
3. **Momento 3 — día a día.** Cero interrupciones: se aplican los tokens, se pulen jerarquía y
   micro-interacciones, se pasa el detector anti-slop y se **mira el render**.

Las skills de diseño en las que se apoya cada momento están nombradas en `IDENTIDAD-VISUAL.md` y se
instalan sueltas, a propósito: no engordan el prefijo de arranque y se pueden cambiar sin tocar la
metodología.

---

## Preguntas frecuentes

**¿Necesito Obsidian?**
No. Son archivos markdown normales: se leen en cualquier editor y en GitHub. Los `[[enlaces]]` son
sintaxis de Obsidian y por eso la carpeta se llama así —si lo usas, el vault es navegable como un
grafo—, pero no hace falta para nada.

**¿Esto no es muchísimo texto para que lo lea la IA en cada sesión?**
No, y es el punto de diseño más importante. Lo que se lee **siempre** son dos archivos: el gancho
generado (~40 líneas) y `restricciones.md`. Todo lo demás tiene un disparador objetivo y se abre solo
cuando aplica. Un `DIAGNOSTICO.md` de 150 líneas cuesta cero hasta el día que hay un bug raro.

**¿Funciona si no uso Orca?**
Sí. Orca aparece en los comandos de captura de pantalla y de workers en paralelo; sustituye esas
líneas por tu herramienta y el resto funciona igual. Nada del método depende de ella.

**¿Y si mi proyecto no tiene interfaz?**
Deja `uiDirs` vacío en `config.json`, apaga el gate `tokensUI` y sáltate la entrevista de identidad
visual. El resto no cambia.

**¿Puedo usarlo en un proyecto que ya lleva años?**
Es el caso normal. En el bootstrap la IA explora el repositorio y destila lo que encuentra; tú
corriges. No hace falta documentarlo todo de golpe: la wiki crece cuando toca un área.

**¿Qué pasa si una IA decide ignorar el protocolo?**
Para eso están los gates. El protocolo es texto y el texto se puede ignorar; un `commit-msg` que
rechaza el commit, no. Esa es exactamente la división de trabajo entre `obsidian/` y `.githooks/`.

**¿Puedo cambiar las reglas?**
Casi todo está pensado para eso. `restricciones.md` tiene una sección entera que rellenas tú,
`ENRUTAMIENTO.md` va con tus modelos reales, los gates se configuran y los agentes son archivos de
60 líneas que puedes reescribir. Lo único que conviene no tocar son los cuatro principios: lo demás
cuelga de ellos.

---

## Documentación

| Documento | Para qué |
|---|---|
| **[INSTALACION.md](INSTALACION.md)** | Instanciar la Brújula en un proyecto. Incluye el prompt de bootstrap. |
| [CHANGELOG.md](CHANGELOG.md) | Qué cambió en cada versión. |
| [docs/orca.md](docs/orca.md) | El flujo con worktrees y workers en paralelo. |
| [docs/migraciones/](docs/migraciones/) | Guías de salto entre versiones mayores. |
| [docs/influencias/](docs/influencias/) | Qué se absorbió de otros proyectos y, sobre todo, **qué se rechazó y por qué**. |
| [docs/archivo/](docs/archivo/) | Los análisis y auditorías detrás de las decisiones de diseño. |

Dentro de un proyecto ya instanciado, el mapa es `obsidian/INDICE.md` y se genera solo.

---

## Actualizar

La versión viva es **[`plantilla/.brujula/VERSION`](plantilla/.brujula/VERSION)**, y es la única: los
scripts la leen de ahí y no está repetida en ningún documento.

Para saber en qué versión está un proyecto, `cat .brujula/VERSION`. Después, mira el
[CHANGELOG](CHANGELOG.md) y actúa según el tipo de salto:

| Salto | Qué significa | Cómo se adopta |
|---|---|---|
| **MAYOR** | Mueve archivos o cambia la forma del vault | Guía dedicada en [`docs/migraciones/`](docs/migraciones/) |
| **MENOR** | Añade piezas sin romper nada | Copiar los archivos nuevos y `node .brujula/generar.mjs` |
| **PARCHE** | Correcciones, redacción, un gate más preciso | Copiar y listo |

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
[docs/influencias/](docs/influencias/). Rechazar la mayor parte de un proyecto no le quita mérito: la
decisión depende del entorno.

---

<div align="center">
<sub>MIT · <a href="LICENSE">LICENSE</a></sub>
</div>
