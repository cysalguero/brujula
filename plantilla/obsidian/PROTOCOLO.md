# PROTOCOLO — Reglas de trabajo para las IAs

> Fuente única del flujo de trabajo. `CLAUDE.md`, `GEMINI.md` y `AGENTS.md` apuntan aquí.
> Para cambiar el modelo de trabajo, se edita ESTE archivo (y se commitea).

## Flujo obligatorio por tarea

1. **Instrucción** — el dueño pide la tarea.
2. **Contexto + Plan** — la IA lee [[INDICE]] → sigue los enlaces del área afectada →
   presenta un plan corto. **No se toca código sin plan aprobado** (salvo tareas triviales
   de 1 archivo donde el plan cabe en una frase). La primera vez que en la sesión se vaya a
   **tocar o explicar el proyecto** (mismo disparador de la lectura perezosa), leer también
   [[vision]] — el norte del proyecto en lenguaje humano. **Una sola vez por sesión, no en
   cada mensaje.** Para consultas sueltas que no tocan el proyecto, no hace falta abrirla.
3. **Implementación** — cambio mínimo, respetando las convenciones de la wiki.
4. **Pruebas** — el dueño prueba con `{{COMANDO_Y_FORMA_DE_PROBAR}}`. Si falla, volver al paso 3.
5. **Documentar + Git** — la IA actualiza las páginas wiki afectadas, agrega entrada en
   `log/AAAA-MM.md`, y hace UN commit con código + docs juntos.

## Lectura perezosa (ahorro de tokens) — clasificación OBJETIVA

La categoría NO se decide por "se siente fácil/difícil". Se decide con estas preguntas, en orden:

1. **¿La tarea modifica algún archivo del proyecto?** → SÍ = leer wiki obligatorio (mínimo
   [[INDICE]] + página del área). Sin excepciones, por trivial que parezca el cambio.
2. **¿Hay que explicar o diagnosticar comportamiento del sistema?** (un "por qué pasa X",
   "cómo funciona Y", "no funciona Z") → leer [[INDICE]] + página del área; si es un bug,
   también `wiki/errores/`.
3. **Solo si NO aplica ninguna de las dos** (conocimiento general, opinión, redactar un texto,
   pregunta que no toca este proyecto) → responder directo sin leer wiki.

| Alcance del cambio | Qué leer además del mínimo |
|---|---|
| 1 archivo / 1 área (CSS, texto) | nada más (~2 archivos en total) |
| Cruza áreas | página de CADA área tocada |
| Grande / refactor / bug raro | + `wiki/decisiones/` y `wiki/errores/` relevantes |

**Regla de desempate: ante la duda, LEER.** Leer 2 páginas de más cuesta centavos; ejecutar
mal una tarea compleja cuesta la tarea entera más el arreglo. El ahorro de tokens NUNCA
justifica saltarse contexto en una tarea que modifica código.

NO leer toda la wiki "por si acaso". El índice existe para leer solo lo necesario.

## Regla de coherencia

- **La verdad es el código.** Si una página wiki contradice el código, corregir la página
  ANTES de continuar con la tarea.
- Prohibido commitear código sin su actualización de wiki correspondiente (si el cambio
  afecta algo documentado).
- Cada página wiki lleva frontmatter `archivos:` (rutas que cubre) y `actualizado:` (fecha).
- **Coherencia con la visión.** Si una tarea contradice [[vision]], NO ejecutarla en silencio:
  avisar al dueño y esperar su OK antes de seguir. La visión manda sobre el "qué"; el código
  manda sobre el "cómo".
- **`vision.md` solo la edita el dueño.** Las IAs no la reescriben por su cuenta; la tocan
  únicamente cuando el dueño expresa/añade/cambia su visión, y aun así confirmando el texto con él.

## Reparto entre IAs

> Si solo trabajas con una IA, elimina esta sección. Si trabajas con varias, define el rol
> de cada una — el criterio útil es "ligera vs. pesada", no la marca.

- **{{IA_LIGERA}}** (p. ej. la del editor): preguntas, frontend/CSS, textos, ajustes visuales,
  tareas de un solo módulo.
- **{{IA_PESADA}}** (p. ej. la de terminal): cambios que cruzan backend+frontend, refactors,
  debugging duro, {{AREAS_DELICADAS_DEL_PROYECTO}}.
- **Anti-conflicto**: nunca dos IAs con tareas activas sobre los mismos archivos. Al iniciar
  una tarea no trivial, anotarla en `tareas.md` como "en curso (nombre de la IA)"; al
  terminar, moverla a "Hecho".

## Cierre de sesión

Cuando el dueño diga **"cierra la sesión"** (típicamente antes de un /clear): volcar a
`log/AAAA-MM.md` todo lo valioso que haya quedado solo en la conversación — decisiones
habladas, alternativas descartadas y por qué, pendientes nuevos (también a `tareas.md`),
y cualquier lección que merezca página en `wiki/errores/` o `wiki/decisiones/`.
Destilado, no transcripción: 5-15 líneas máximo.

## Reglas duras del stack (violarlas = bug)

> Rellenar durante el bootstrap leyendo el código real: convenciones de las que depende el
> proyecto y que una IA sin contexto rompería. Ejemplos del tipo de regla que va aquí:
> idioma de UI/logs/comentarios · patrones obligatorios (singletons, puntos de entrada) ·
> sanitización de entradas · dónde viven los secretos · features eliminados que NO deben
> reintroducirse · áreas que exigen leer una página wiki antes de tocarlas.

{{REGLAS_DURAS_DEL_STACK}}
