# {{PROYECTO}}

{{DESCRIPCION_CORTA — qué es el proyecto en 1-2 líneas}}

> ⚠️ **PROTOCOLO OBLIGATORIO:** este proyecto se trabaja según `obsidian/PROTOCOLO.md`.
> **Lectura cero: `obsidian/restricciones.md`** (~200 tokens, reglas innegociables) — SIEMPRE
> primero. Después: `obsidian/INDICE.md` y sus enlaces al área afectada.
> Al terminar una tarea: actualizar las páginas wiki afectadas + `obsidian/log/` antes del commit.
> **Todo cambio de código exige leer la wiki primero, sin excepción.** Solo consultas que no
> modifican ni explican el sistema se responden directo. Ante la duda: leer (ver protocolo).

## Subagentes especializados

{{SUBAGENTES — registrar aquí cada agente de `.claude/agents/` para que el agente principal
sepa delegar. Formato: **{Área}** → `.claude/agents/{nombre}.md`. Los subagentes SOLO
planifican (plan en `.claude/plans/`); el agente principal ejecuta el plan aprobado.
Si el proyecto aún no tiene subagentes, dejar "(ninguno todavía)".}}

## Stack (resumen)

{{STACK — bullets con lo esencial: lenguajes, frameworks, puntos de entrada, persistencia,
empaquetado. El detalle vive en la wiki: `obsidian/wiki/`.}}

El detalle de cada área vive en la wiki: `obsidian/wiki/`. Los post-mortems de bugs en
`obsidian/wiki/errores/` — consultarlos antes de re-diagnosticar algo raro.

## Reglas duras (siempre vigentes)

{{REGLAS_DURAS — copia corta de las reglas de obsidian/PROTOCOLO.md que más duelen si se
violan. La lista completa y su porqué viven en el PROTOCOLO.}}

## Comandos

{{COMANDOS — cómo se arranca en desarrollo, cómo se compila, URLs relevantes.}}

## Método de trabajo

1. La verdad es el código; si la wiki lo contradice, corregir la wiki primero.
2. Un bug por sesión: reproducir → causa raíz → arreglo mínimo → probar.
3. Antes de cambios grandes: respaldo (`git commit`).
4. Flujo completo de 5 pasos y reparto de IAs: `obsidian/PROTOCOLO.md`.
