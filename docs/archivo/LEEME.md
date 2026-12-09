# Archivo — documentos de análisis históricos

Los análisis que llevaron a la v3.0. **No son documentación vigente**: se conservan por
trazabilidad, para saber por qué se decidió cada cosa y, sobre todo, **qué se evaluó y se
descartó**. Sin eso, la siguiente IA vuelve a proponer lo mismo dentro de seis meses.

| Documento | Fecha | Qué es | Estado |
|---|---|---|---|
| [`2026-11-analisis-brujula-ecc-herdr.md`](2026-11-analisis-brujula-ecc-herdr.md) | nov 2026 | Comparativa de la Brújula v2.0 con `everything-claude-code`, con inventario medido de ECC | **Obsoleto en sus recomendaciones** — escrito para Herdr; recomienda instalar la capa de hooks de ECC, que en Orca colisiona. El inventario sigue siendo válido. |
| [`2026-12-09-auditoria-opus-v3-orca-ronda1.md`](2026-12-09-auditoria-opus-v3-orca-ronda1.md) | 2026-12-09 | Auditoría independiente de v2.0 ya en Orca: colisión de hooks, el semáforo de `tareas.md`, economía de modelos y cachés | Vigente como razonamiento; sus conclusiones están implementadas en v3.0 |
| [`2026-12-09-auditoria-opus-v3-orca-ronda2.md`](2026-12-09-auditoria-opus-v3-orca-ronda2.md) | 2026-12-09 | Segunda ronda: inventario real de la máquina, coste medido por línea, auditoría de MCPs y plugins, y el diseño anti-«AI slop» | Vigente como razonamiento; implementado en v3.0 |

## Dónde está lo vigente

| Tema | Documento vivo |
|---|---|
| Qué se absorbió de ECC y qué se rechazó | [`../influencias/ecc.md`](../influencias/ecc.md) |
| Operar en Orca | [`../orca.md`](../orca.md) |
| El flujo de trabajo | `plantilla/obsidian/PROTOCOLO.md` |
| Enrutamiento entre modelos y pools | `plantilla/obsidian/ENRUTAMIENTO.md` |
| Identidad visual | `plantilla/obsidian/IDENTIDAD-VISUAL.md` |

## Los tres hallazgos que más cambiaron el diseño

1. **Orca es dueña de todos los slots de hooks del harness** (15 en Claude Code, 9 en Codex, 4 en
   Gemini, más el statusline). Por eso v3.0 usa hooks de **git**: no chocan, son agnósticos de
   marca y viajan en el repositorio.

2. **El semáforo «en curso» de `tareas.md` estaba estructuralmente roto** en trabajo paralelo. Con
   worktrees es un archivo distinto por worker —así que no coordina nada— y todos editan las mismas
   líneas de prosa, lo que garantiza conflicto en cada PR. No prevenía choques: los creaba.

3. **El gasto lo domina el volumen de contexto, no el modelo ni el `effort`.** Medido sobre una
   sesión real de 101 turnos: la escritura de caché fue la mayor parte del coste y el output
   —donde vive el pensar— la línea más pequeña de las tres. De ahí el principio de v3.0: **calidad
   al 100 %, cero desperdicio**. Son líneas de gasto distintas, así que se puede tener las dos.
