# ÍNDICE — Mapa del proyecto {{PROYECTO}}

> **Lectura cero, antes que este índice:** [[restricciones]] (~200 tokens) — las reglas
> innegociables. Se leen enteras, en toda sesión que toque o explique el proyecto.

> **Este archivo es el punto de entrada obligatorio.** Antes de tocar código, ubica aquí el área
> que vas a modificar y lee SOLO las páginas indicadas. Reglas de trabajo: [[PROTOCOLO]].

> **Antes que el mapa técnico, lee el norte:** [[vision]] — qué es este proyecto y qué quiere
> lograr, en lenguaje humano. Es la brújula que desempata cuando una decisión técnica tiene dos
> caminos válidos. Léelo una sola vez por sesión, cuando vayas a tocar o explicar el proyecto
> (no en cada consulta). Si una tarea va contra la visión: avisar al dueño antes de hacerla.

## ¿Qué vas a tocar? → Lee esto primero

> Rellenar durante el bootstrap: una fila por área real del código. La primera fila
> ("no sé por dónde empezar" → arquitectura) se mantiene siempre.

| Área | Página(s) obligatoria(s) | Código que cubre |
| --- | --- | --- |
| Visión general / no sé por dónde empezar | [[arquitectura]] | todo |
| {{AREA}} | {{[[pagina-wiki]]}} | {{rutas/de/codigo}} |

## Reglas transversales (aplican SIEMPRE)

- Antes de diagnosticar un bug "raro" → revisa `wiki/errores/` (quizá ya se resolvió antes).
- Decisiones de diseño importantes viven en `wiki/decisiones/`.
- {{REGLAS_TRANSVERSALES_DEL_PROYECTO — p. ej. "si tocas X, la página [[Y]] es la fuente de verdad"}}

## Estructura del vault

- `restricciones.md` — las 5-8 reglas innegociables (~200 tokens). **Primera lectura, siempre.**
- `vision.md` — el norte del proyecto en lenguaje humano (lo mantiene el dueño). **Léelo al iniciar sesión.**
- `wiki/` — conocimiento del proyecto (lo mantienen las IAs).
- `wiki/errores/` — post-mortems de bugs resueltos (consultar antes de re-diagnosticar).
- `wiki/decisiones/` — una nota por decisión de arquitectura (formato en `_plantillas/`).
- `log/` — bitácora append-only por mes: cada sesión de IA anota qué hizo.
- `inbox/` — notas sueltas del dueño; las IAs las procesan y archivan.
- `tareas.md` — backlog vivo (pendiente / en curso / hecho). Consultarlo al iniciar sesión.
- `_plantillas/` — plantillas para páginas nuevas.
- `historico/` — ⚠️ material viejo CONGELADO. NO usar como referencia; solo arqueología. Ver su LEEME.

## El motor (fuera del vault): `.claude/`

- `.claude/agents/` — subagentes especializados por área delicada. **Solo planifican, nunca implementan.**
- `.claude/plans/` — planes persistidos de tareas grandes. Efímeros: al cerrar se destilan a la wiki y se archivan.
- Regla de oro: lo efímero (`.claude/`) se destila hacia lo permanente (`obsidian/`), nunca al revés.
