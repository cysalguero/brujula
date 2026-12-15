# Agentes — auditores especializados

Un archivo por agente. `node .brujula/generar.mjs` los sincroniza a los harnesses que soportan
subagentes nativos (según `agentesEn` en `.brujula/harnesses.json`), así que **se escriben una
vez y funcionan en todas las IAs**.

## Los que trae la Brújula

| Agente | Disparador objetivo |
|---|---|
| `revisor-codigo` | cualquier diff no trivial |
| `revisor-encargo` | hay un plan aprobado o un pendiente de `tareas.md` detrás del cambio |
| `cazador-fallos-silenciosos` | el diff toca `try/catch`, promesas, I/O o red |
| `revisor-seguridad` | el diff toca auth, sesiones, permisos, entrada de usuario o pagos |
| `revisor-datos` | el diff toca esquema, migraciones, RLS o consultas |
| `revisor-visual` | el diff toca `.tsx`, `.css` o cualquier cosa visual |
| `explorador` | antes de un refactor, o cuando no sabes dónde vive algo |
| `agente-dominio-plantilla` | plantilla, no es un agente: cópiala para tu dominio delicado |

**Nunca más de 2 o 3 en un mismo diff.** Se eligen por el disparador, no «por si acaso».

## Las dos reglas de diseño

**1. Los subagentes AUDITAN, no planifican.** Su valor es contexto fresco sobre un diff pequeño:
no heredan las suposiciones de quien escribió el código, y lo que gastan se descarta al terminar.

Un subagente que *planifica* hace lo contrario: explora en frío, entrega un plan con pérdida, y
después quien ejecuta tiene que volver a explorar el mismo código. Se paga la lectura dos veces y
se trabaja con información degradada. **El plan lo escribe quien va a ejecutarlo.**

**2. Se invocan SOBRE EL DIFF, no sobre el repo.** `git diff HEAD` primero. Solo se abre lo que
el diff obliga a entender.

**3. Un eje por agente.** `revisor-codigo` mide si el código está bien; `revisor-encargo` mide si
es lo que se pidió. Son ejes que se pasan y se fallan por separado, y mezclarlos hace que uno tape
al otro. Ningún agente reporta fuera de su eje, aunque lo vea.

## Calidad al 100 %, cero desperdicio

Todos llevan la misma instrucción, y no es decorativa:

> Gasta todo el rigor que haga falta. No recortes el análisis para ir rápido: un bug que se escapa
> cuesta infinitamente más que los tokens de revisarlo bien. Lo que sí evitas es leer el
> repositorio entero.

Y todos reportan **todo** lo que encuentran, con confianza y gravedad, sin filtrar por
importancia. Filtrar en la fase de hallazgo hace que se callen bugs reales; el filtrado, si hace
falta, es un paso aparte.

## Añadir uno propio

1. Copia `agente-dominio-plantilla.md` a `obsidian/agentes/<nombre>.md`.
2. Rellénalo. Lo más valioso son **las reglas del dominio con su motivo**: lo que ninguna IA puede
   inferir leyendo el código.
3. `node .brujula/generar.mjs`.

Máximo ~60 líneas por agente. Si necesita más, el alcance es demasiado amplio.
