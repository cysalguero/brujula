# LLM Wiki Brújula

> Metodología de **documentación viva para trabajar con IAs** (Claude, Gemini, Cursor, etc.)
> en proyectos de software. Un vault de Obsidian dentro del repo que funciona como memoria
> externa compartida entre el dueño del proyecto y todas las IAs que trabajan en él.

Inspirada en la idea de **Andrej Karpathy** (mantener el contexto del proyecto en archivos
markdown que el propio LLM lee y mantiene), y extendida con piezas propias probadas en
producción: protocolo obligatorio, lectura perezosa con criterios objetivos, una visión del
dueño con derecho a veto, log append-only y rito de cierre de sesión.

---

## El problema que resuelve

Los LLMs no recuerdan nada entre sesiones. Sin un sistema:

- Cada sesión nueva **re-explora el código desde cero** (tokens y tiempo desperdiciados).
- La IA **re-comete errores ya resueltos** hace semanas.
- Las decisiones de arquitectura viven en conversaciones que se borran con `/clear`.
- Dos IAs distintas (una en el editor, otra en la terminal) **se pisan** o se contradicen.
- La documentación tradicional se desactualiza porque nadie la mantiene.

**La solución:** el conocimiento del proyecto vive en una carpeta `obsidian/` versionada en
el repo. Las IAs están **obligadas por protocolo** a leerla antes de tocar código y a
actualizarla antes de cada commit. La documentación no se desactualiza porque mantenerla es
parte del flujo de trabajo, no una tarea aparte.

---

## Las piezas del vault

| Pieza | Qué es | Quién la mantiene |
|---|---|---|
| `obsidian/INDICE.md` | Mapa del proyecto: tabla "¿qué vas a tocar? → lee esto". Punto de entrada obligatorio. | Las IAs |
| `obsidian/PROTOCOLO.md` | Fuente única de las reglas de trabajo. Todo lo demás apunta aquí. | El dueño (con ayuda de las IAs) |
| `obsidian/vision.md` | El "porqué" del proyecto en lenguaje humano. La brújula que desempata decisiones y **veta** tareas que la contradigan. | **Solo el dueño** |
| `obsidian/wiki/` | Conocimiento técnico por área (backend, frontend, flujos, infra…). | Las IAs |
| `obsidian/wiki/errores/` | Post-mortems de bugs resueltos. Se consultan ANTES de re-diagnosticar algo raro. | Las IAs |
| `obsidian/wiki/decisiones/` | Una nota por decisión de arquitectura (contexto, alternativas descartadas, consecuencias). | Las IAs |
| `obsidian/log/` | Bitácora append-only por mes (`AAAA-MM.md`): qué hizo cada sesión de IA. | Las IAs |
| `obsidian/inbox/` | Notas sueltas del dueño en cualquier formato. La próxima IA las procesa y archiva. | El dueño deposita, las IAs procesan |
| `obsidian/tareas.md` | Backlog vivo (pendiente / en curso / hecho). También es el semáforo anti-conflicto entre IAs. | Ambos |
| `obsidian/historico/` | Material congelado (planes y changelogs viejos). Solo arqueología, nunca referencia. | Nadie (congelado) |
| `obsidian/_plantillas/` | Plantillas para páginas nuevas (página wiki, decisión, post-mortem). | El dueño |
| `CLAUDE.md` / `GEMINI.md` / `AGENTS.md` (raíz) | Ganchos que cada herramienta de IA lee automáticamente. Son cortos: su regla nº 1 es "sigue el PROTOCOLO". | El dueño |

**Metáfora central:** `vision.md` es la **brújula** (el porqué), `INDICE.md` y la wiki son el
**mapa** (el cómo), y el código es el **territorio** (la verdad última).

---

## El ciclo de trabajo (5 pasos por tarea)

1. **Instrucción** — el dueño pide la tarea.
2. **Contexto + Plan** — la IA lee `INDICE.md`, sigue los enlaces del área afectada y presenta
   un plan corto. No se toca código sin plan aprobado (salvo trivialidades de 1 archivo).
   La primera vez de la sesión que vaya a tocar o explicar el proyecto, lee también `vision.md`.
3. **Implementación** — cambio mínimo, respetando las convenciones de la wiki.
4. **Pruebas** — el dueño prueba en el entorno real. Si falla, volver al paso 3.
5. **Documentar + Git** — la IA actualiza las páginas wiki afectadas, agrega entrada al log
   mensual, y hace **UN commit con código + docs juntos**.

---

## Los principios (lo que hace que funcione)

### 1. La verdad es el código
Si una página wiki contradice el código, se corrige la página ANTES de continuar con la tarea.
La wiki nunca puede convertirse en ficción.

### 2. Lectura perezosa con criterios OBJETIVOS
No se lee toda la wiki "por si acaso", pero la categoría no se decide por "se siente fácil".
Se decide con dos preguntas, en orden:

1. ¿La tarea **modifica** algún archivo del proyecto? → leer wiki obligatorio (mínimo
   INDICE + página del área), por trivial que parezca.
2. ¿Hay que **explicar o diagnosticar** comportamiento del sistema? → leer INDICE + página
   del área; si es un bug, también `wiki/errores/`.
3. Solo si NO aplica ninguna (conocimiento general, opinión, texto suelto) → responder directo.

**Regla de desempate: ante la duda, LEER.** Leer 2 páginas de más cuesta centavos; ejecutar
mal una tarea compleja cuesta la tarea entera más el arreglo.

### 3. La visión tiene derecho a veto
`vision.md` la escribe el dueño en sus palabras: qué es el proyecto, para quién, cómo quiere
que se sienta, qué reglas nunca quiere romper. Si una tarea contradice la visión, la IA **no
la ejecuta en silencio**: avisa al dueño y espera su OK. La visión manda sobre el "qué";
el código manda sobre el "cómo". Y las IAs no la reescriben por su cuenta, jamás.

### 4. Un commit = código + docs
Prohibido commitear código sin su actualización de wiki correspondiente. Así la wiki y el
código nunca divergen más de un commit.

### 5. Señal de cumplimiento verificable
Al iniciar una tarea no trivial, la IA se anota en `tareas.md` como "en curso (nombre)".
Si un agente no deja esta marca, **no siguió el protocolo** — el dueño puede auditarlo de
un vistazo. También es el semáforo para que dos IAs nunca toquen los mismos archivos a la vez.

### 6. Cierre de sesión (el rito anti-/clear)
Antes de limpiar el contexto, el dueño dice "cierra la sesión" y la IA vuelca al log mensual
todo lo valioso que quedó solo en la conversación: decisiones habladas, alternativas
descartadas y por qué, pendientes nuevos, lecciones que merezcan post-mortem. **Destilado,
no transcripción: 5–15 líneas.** Nada valioso muere con el `/clear`.

### 7. Post-mortems antes que re-diagnóstico
Cada bug raro resuelto deja una nota en `wiki/errores/` (síntoma, causa raíz, arreglo, cómo
detectarlo si vuelve). Antes de diagnosticar algo extraño, se consulta esa carpeta: quizá ya
se resolvió antes.

### 8. Reparto entre IAs
Si trabajas con más de una IA, cada una tiene un rol declarado en el protocolo (p. ej. una
para frontend/CSS/textos, otra para backend/refactors/debugging duro). Cada una sabe cuándo
decir "esto le toca a la otra".

---

## Cómo usarla en tu proyecto

Todo lo copiable vive en [`plantilla/`](plantilla/): es un vault completo con marcadores
`{{ASI}}` donde va lo específico de tu proyecto. El paso a paso (incluido el prompt de
bootstrap para que una IA lo rellene sola entrevistándote y leyendo tu código) está en:

**→ [COMO-INSTANCIAR.md](COMO-INSTANCIAR.md)**

---

## Estructura de este repo

```
llm-wiki-brujula/
├── README.md            ← estás aquí (la metodología explicada)
├── COMO-INSTANCIAR.md   ← paso a paso para usarla en un proyecto
└── plantilla/           ← lo que se copia al proyecto destino
    ├── CLAUDE.md        ← gancho para Claude Code
    ├── GEMINI.md        ← gancho para Gemini / Antigravity
    ├── AGENTS.md        ← gancho para Cursor y otros agentes
    └── obsidian/        ← el vault (PROTOCOLO, INDICE, vision, wiki, log, inbox…)
```

---

## Retroalimentar la plantilla

La metodología evoluciona **en los proyectos** y se consolida **aquí**: cuando en un proyecto
descubras una mejora metodológica (una regla nueva del protocolo, una plantilla mejor, un
criterio más claro), cópiala a este repo en el mismo momento y commitea. Los proyectos futuros
nacen con ella; los existentes la adoptan cuando quieran con un diff pequeño.

---

## Créditos

- **Idea base:** Andrej Karpathy — el contexto del proyecto como archivos markdown que el
  LLM lee y mantiene ("el LLM es el nuevo programador; dale un buen onboarding").
- **Adaptación y extensiones:** Juan Carlos Salguero, desarrolladas y probadas en el proyecto
  Giltown Media (2026): protocolo como fuente única, lectura perezosa objetiva, visión con
  veto, señal de cumplimiento, cierre de sesión, reparto multi-IA.
