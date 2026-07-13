# Planes — memoria de trabajo del motor (efímera)

Aquí viven los planes de tareas grandes (cruzan áreas, refactors, bugs raros), un archivo por
plan: `AAAA-MM-DD-tema-plan.md`. Los crea un subagente de `.claude/agents/` (si existe uno del
área) o el agente principal. **Ningún plan se ejecuta sin aprobación del dueño.**

Ventaja sobre el plan hablado: sobrevive a un `/clear` y, si la ejecución falla a medias, se
retoma desde el paso que quedó — no se replanifica desde cero.

## Regla de destilado (obligatoria al cerrar)

Lo efímero se destila hacia lo permanente, nunca al revés:

1. Al terminar la tarea, lo valioso del plan (decisión de diseño, alternativa descartada,
   trampa descubierta) migra a `obsidian/wiki/decisiones/` o `wiki/errores/`.
2. El plan se mueve a `.claude/plans/archivo/` (o se borra si no aportó nada nuevo).
3. Esta carpeta nunca es fuente de verdad: eso es la wiki y el código.
