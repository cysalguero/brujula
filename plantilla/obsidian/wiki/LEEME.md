# Wiki — conocimiento técnico del proyecto

Una página por área del código, creada con `_plantillas/pagina-wiki.md` (frontmatter
`archivos:` + `actualizado:` obligatorio) y enlazada desde la tabla de [[INDICE]].

Organización sugerida (crear solo las carpetas que el proyecto necesite):

- `arquitectura.md` — visión general: piezas, cómo se conectan, qué NO existe (features eliminados).
- `backend/`, `frontend/`, `infra/` — páginas por área.
- `flujos/` — procesos transversales que cruzan varias áreas.
- `errores/` — post-mortems de bugs resueltos (`_plantillas/post-mortem.md`).
- `decisiones/` — una nota por decisión de arquitectura (`_plantillas/decision.md`).

Regla de oro: **la verdad es el código**. Si una página contradice el código, se corrige la
página antes de seguir con la tarea. Borrar este LEEME cuando la wiki ya tenga contenido.
