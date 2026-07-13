# Reglas para agentes de IA — {{PROYECTO}}

> Refuerzo cruzado: este archivo lo leen Cursor, Antigravity/Gemini y otros agentes.
> Las reglas completas están en `CLAUDE.md` (Claude) y `GEMINI.md` (Gemini).

**Regla número 1 — OBLIGATORIA:** este proyecto se trabaja según `obsidian/PROTOCOLO.md`.
Lectura cero: `obsidian/restricciones.md` (~200 tokens) SIEMPRE primero. Después, antes de
modificar cualquier archivo de código: leer `obsidian/INDICE.md` y las páginas wiki del área
afectada. Al terminar: actualizar la wiki + `obsidian/log/` antes del commit.

**Señal de cumplimiento:** al iniciar una tarea no trivial, anótala en `obsidian/tareas.md`
como "en curso (nombre del agente)". Si un agente no deja esta marca, no siguió el protocolo.

Reglas mínimas: {{REGLAS_MINIMAS — versión de una línea de las reglas duras, separadas por " · "}}

## Cierre de sesión obligatorio

Cuando el dueño diga **"cierra la sesión"**, realizar el rito descrito en `obsidian/PROTOCOLO.md`:

1. Resumir de forma destilada lo discutido y hecho en la conversación en el log mensual
   (`obsidian/log/AAAA-MM.md`), máximo 5-15 líneas.
2. Actualizar `obsidian/tareas.md` moviendo las tareas del agente a "Hecho".
3. Despedirse después de concluir la actualización.
