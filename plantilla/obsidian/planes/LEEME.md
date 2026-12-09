# Planes — tareas grandes, un archivo por plan

`planes/AAAA-MM-DD-tema.md`. Para tareas que cruzan áreas, refactors, o bugs cuya causa no está
clara. **Ningún plan se ejecuta sin aprobación del dueño.**

Ventaja sobre el plan hablado: sobrevive a un `/clear`, a una compactación y al cierre de la
pestaña. Si la ejecución falla a medias, se retoma desde el paso que quedó en vez de replanificar
desde cero.

## Esta carpeta vive en `obsidian/`, no en `.claude/`

En v2.0 los planes estaban en `.claude/plans/`, lo que los ataba a un harness y los dejaba fuera
del vault de Obsidian. Ahora viven aquí: los ve cualquier IA, se versionan con el proyecto, y se
leen como notas enlazadas junto al resto del cerebro.

## Quién escribe el plan

**Quien va a ejecutarlo.** No un subagente.

Un subagente que planifica explora en frío, entrega un plan con pérdida de información, y después
quien ejecuta tiene que volver a explorar el mismo código: se paga la lectura dos veces y se
trabaja con información degradada. Los subagentes de `agentes/` sirven para **auditar** un diff
—contexto fresco sobre poco código, barato y de alta señal—, no para planificar.

## Forma de un plan

```markdown
---
tipo: plan
estado: propuesto | aprobado | en-ejecucion | hecho | abandonado
creado: AAAA-MM-DD
---

# Plan — <tema>

## Qué se busca
Una o dos frases. El resultado, no la lista de pasos.

## Qué toca
Rutas concretas. Lo que NO se toca, si hay riesgo de que se amplíe el alcance.

## Pasos
1. [ ] ...
2. [ ] ...

## Cómo se verifica
Comandos concretos. Qué tiene que pasar para decir que está hecho.

## Descartado
Qué alternativa se consideró y por qué no. (Esto es lo que después migra a `wiki/decisiones/`.)
```

## Al cerrar: destilar

Lo efímero se destila hacia lo permanente, nunca al revés.

1. Lo valioso del plan —la decisión de diseño, la alternativa descartada, la trampa
   descubierta— migra a `wiki/decisiones/` o `wiki/errores/`.
2. El plan se mueve a `planes/archivo/`, o se borra si no aportó nada nuevo.
3. **Esta carpeta nunca es fuente de verdad.** Eso son la wiki y el código.
