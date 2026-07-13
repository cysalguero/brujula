# Log — bitácora append-only

Un archivo por mes: `AAAA-MM.md`. Cada sesión de IA agrega una entrada al final (nunca se
edita lo anterior). Formato:

```markdown
# Log — {{mes año}} (append-only)

## AAAA-MM-DD — Nombre de la IA
- Qué se hizo, destilado en bullets (con rutas de archivo si aplica).
- Decisiones habladas que no quedaron en otro lado.

## AAAA-MM-DD (2) — Nombre de la IA (cierre de sesión)
- Segunda sesión del mismo día: se numera (2), (3)…
- Los cierres de sesión (ver [[PROTOCOLO]]) se marcan como tales.
```

Aquí se registra el QUÉ de cada sesión; el conocimiento técnico destilado va a `wiki/`,
las decisiones de arquitectura a `wiki/decisiones/` y los bugs resueltos a `wiki/errores/`.
