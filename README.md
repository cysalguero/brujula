# LLM Wiki Brújula — v3.0

**Una metodología para que las IAs trabajen en tu proyecto con memoria, criterio y sin desperdicio.**

Las IAs no tienen memoria entre sesiones. Cada vez que abres un chat, la IA vuelve a nacer: no
sabe por qué elegiste Postgres y no Mongo, no sabe que ese `catch` vacío ya causó un incidente,
no sabe que el morado quedó descartado hace tres meses. Así que vuelve a proponer lo mismo, y
vuelves a explicar lo mismo.

La Brújula resuelve eso con una idea sencilla: **el conocimiento del proyecto vive en el
repositorio, en markdown, legible por humanos y por cualquier IA.** No en el historial de un chat
que se borra, ni en la cabeza de una herramienta concreta.

```
obsidian/   = el cerebro.  Permanente, versionado, de lectura humana. La fuente de verdad.
.claude/ .gemini/ ...      = el motor. Efímero, por harness, desechable. Nunca fuente de verdad.
```

---

## Las dos ideas de la v3.0

### 1. Calidad al 100 %, cero desperdicio

No son dos objetivos en tensión. Son dos cosas distintas, y confundirlas es el error que arruina
el trabajo:

| | |
|---|---|
| **Nunca se recorta** | Profundidad de razonamiento · nivel de modelo · `effort` · lectura del código **relevante** · rigor de una auditoría |
| **Solo se corta** | Lecturas ciegas de archivos enteros irrelevantes · logs sin filtrar · relecturas · duplicados · ruido |

Un bug que llega a producción cuesta órdenes de magnitud más que los tokens que ahorraste
pensando menos. **Que gaste lo que tenga que gastar.** Pero no un token en basura.

Esto es medible y no es una opinión: en una sesión larga, la mayor parte del gasto se va en
**cuántos tokens entraron al contexto** —cada uno se paga al escribirse en caché y otra vez en
cada turno siguiente—, mientras que el pensar es la línea más pequeña de las tres. Por eso bajar
`effort` es lo último que se toca: degrada calidad y apenas mueve la aguja. Un `Read` innecesario
de 5.000 tokens en una sesión de 100 turnos se paga más de cien veces.

### 2. Se documenta por commit, no al cerrar sesión

En v2.0 había que decirle a la IA «cierra la sesión» para que documentara. **Eso está retirado.**
Era un punto único de fallo colocado justo donde más falla: cuando se llena la ventana, cuando
dispara la compactación, cuando cierras la pestaña, cuando se te olvida. Y siempre con workers en
paralelo, que terminan y no vuelven a hablar nunca.

Ahora son tres niveles, cada uno en su momento:

| Qué | Cuándo | Quién lo escribe | Coste |
|---|---|---|---|
| **Bitácora** (qué pasó) | en cada commit | el hook de git | **cero tokens** |
| **Decisión / error** (por qué) | en el momento en que ocurre | la IA, ~150 palabras | mínimo |
| **Pendientes** | al cerrar, si queda algo | 3 líneas | trivial |

Y no depende de que nadie se acuerde: `commit-msg` **no deja commitear código sin documentar**.

---

## Qué trae

| Pieza | Qué hace |
|---|---|
| `obsidian/restricciones.md` | Lectura cero. Lo que duele si se viola. |
| `obsidian/PROTOCOLO.md` | El flujo de trabajo obligatorio. |
| `obsidian/vision.md` | El porqué, en palabras del dueño. **Protegido por un gate.** |
| `obsidian/ENRUTAMIENTO.md` | Qué IA y qué modelo para qué subtarea. |
| `obsidian/IDENTIDAD-VISUAL.md` | Tokens, tipografía y criterio estético. Anti «AI slop». |
| `obsidian/agentes/` | 6 auditores + plantilla para tu especialista de dominio. |
| `obsidian/wiki/` | Cómo funciona cada área · decisiones · post-mortems. |
| `.brujula/generar.mjs` | Genera `AGENTS.md`, `CLAUDE.md`, `GEMINI.md` y sincroniza los agentes. |
| `.brujula/verificar.mjs` | Los gates. Cero dependencias npm, Windows y POSIX. |
| `.githooks/` | Donde se aplican los gates y se escribe la bitácora. |
| `.gitattributes` | **Fuerza LF en los hooks.** Sin esto, Git Bash en Windows los rompe. |

### Compatibilidad universal, sin acoplar a una marca

`AGENTS.md` es el gancho primario —el estándar de facto que leen Codex, OpenCode, Cursor,
Antigravity, DeepSeek Harness, Pi y Zed— y los demás se **generan** desde la misma fuente
(`.brujula/gancho.md`). Añadir un harness es una línea en `.brujula/harnesses.json`.

Los agentes se escriben **una vez** en `obsidian/agentes/` y se sincronizan a los harnesses que
soportan subagentes nativos. Nada vive solo dentro de `.claude/`.

### Los gates

```
ganchos        los archivos generados están sincronizados con .brujula/
vision         obsidian/vision.md no lo reescribe una IA (salvo BRUJULA_ALLOW_VISION=1)
documentacion  si tocas código, documentas en obsidian/ (la bitácora no cuenta)
secretos       claves de Anthropic, OpenAI, GitHub, AWS, Stripe, Slack, JWT, claves privadas
tokensUI       ni #hex ni bg-[...] en componentes: solo tokens
comandos       typecheck · lint · test · build, los que configures
```

Todos configurables en `.brujula/config.json`. Y hay CI (`.github/workflows/verificar.yml`),
porque un hook local se puede saltar con `--no-verify` y el servidor no.

### Los tres momentos de lo visual

El error clásico es preguntar por colores en cada pantalla, o no preguntar nunca.

1. **Momento 1 — una sola vez, en el bootstrap.** La *Entrevista de Identidad Visual*: referencias
   humanas reales, densidad, modo, personalidad. Con `ui-ux-pro-max` y `frontend-design` se
   proponen 3-4 direcciones concretas, el dueño elige una, y los tokens se sellan en `globals.css`
   y en `IDENTIDAD-VISUAL.md`. **Después no se vuelve a preguntar por colores. Nunca.**
2. **Momento 2 — pantalla o flujo nuevo importante.** Solo composición y jerarquía (con apoyo de
   `impeccable`: `shape`, `layout`, `typeset`), nunca paleta.
3. **Momento 3 — día a día.** Cero interrupciones: se aplican los tokens, se pulen jerarquía
   (`impeccable`) y micro-interacciones (`emil-design-eng`, `animate`, `review-animations`), se
   pasa el detector anti-slop de 0 tokens (`impeccable detect`) y se **mira el render** con
   `orca screenshot --if-changed`.

---

## Empezar

| Si… | Lee |
|---|---|
| **empiezas un proyecto nuevo** (o uno existente sin Brújula) | **[COMO-INSTANCIAR.md](COMO-INSTANCIAR.md)** |
| **ya tienes proyectos con Brújula v2.0** | **[COMO-MIGRAR-V2-A-V3.md](COMO-MIGRAR-V2-A-V3.md)** |
| trabajas en Orca y quieres el flujo real | [docs/orca.md](docs/orca.md) |
| quieres saber qué se absorbió de otros proyectos y qué se rechazó | [docs/influencias/ecc.md](docs/influencias/ecc.md) |

```bash
# resumen de la instalación
cp -r plantilla/. /ruta/a/tu-proyecto/
cd /ruta/a/tu-proyecto
git config core.hooksPath .githooks     # sin esto los gates no corren
node .brujula/generar.mjs
node .brujula/verificar.mjs
```

---

## Créditos

- **[Andrej Karpathy](https://x.com/karpathy)** — por la observación que da origen a todo esto:
  el cuello de botella de trabajar con LLMs no es su inteligencia, es el contexto que les das.
- **Cristian Camilo Peña** — por `agents-workflow` (MIT), de donde viene el motor de ejecución:
  los planes persistidos, los subagentes especializados y la disciplina de verificar de verdad.
- **[Affaan Mustafa](https://github.com/affaan-m)** — por `everything-claude-code`, de donde se
  absorbió el patrón de **una fuente, N adaptadores** para no acoplarse a ningún harness. Lo que
  se tomó y lo que se rechazó, con sus motivos, está en
  [docs/influencias/ecc.md](docs/influencias/ecc.md).

Licencia MIT.
