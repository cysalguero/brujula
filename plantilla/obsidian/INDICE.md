---
tipo: indice
actualizado: {{AAAA-MM-DD}}
---

# ÍNDICE — el mapa de {{PROYECTO}}

> **Qué es esta página.** El mapa de la wiki: qué página cubre qué parte del código. Se lee
> cuando necesitas saber cómo funciona algo, y de aquí se abre **solo la página que aplica**
> —nunca la wiki entera.
>
> **La tabla se genera sola.** La construye `node .brujula/generar.mjs` leyendo el frontmatter
> de cada página de `wiki/`. No la edites a mano: se sobrescribe.

## Constitución (se lee antes que esto)

| Página | Para qué |
|---|---|
| [[restricciones]] | **Lectura cero.** Lo que duele si se viola. |
| [[PROTOCOLO]] | El flujo de trabajo obligatorio. |
| [[vision]] | El porqué del proyecto, en palabras del dueño. Desempata. |
| [[ENRUTAMIENTO]] | Qué IA y qué modelo para qué subtarea. |
| [[IDENTIDAD-VISUAL]] | Tokens, tipografía y criterio estético. |

## Método (se abre **solo** cuando aplica, nunca de rutina)

| Página | Cuándo |
|---|---|
| [[INTERROGATORIO]] | Vas a planificar algo grande y necesitas sacarle las decisiones al dueño. |
| [[DIAGNOSTICO]] | Hay un bug y su causa no está clara. |
| [[glosario]] | Se está hablando del dominio, o hay un término vago que afilar. |

## Estado

| Página | Para qué |
|---|---|
| [[tareas]] | El backlog del dueño. |
| `planes/` | Planes de tareas grandes, en curso. |
| `log/` | Bitácora automática por sesión. La escriben los hooks. |

## Wiki técnica

<!-- BRUJULA:TABLA:INICIO -->

_(Sin páginas todavía. Se llena sola con `node .brujula/generar.mjs` en cuanto exista la primera página en `obsidian/wiki/` con frontmatter completo.)_

<!-- BRUJULA:TABLA:FIN -->

## Cómo se añade una página

1. Copia `_plantillas/pagina-wiki.md` a `wiki/nombre-del-area.md`.
2. Rellena el frontmatter: `titulo`, `archivos`, `actualizado`. **Sin `{{marcadores}}`**, o la
   página no entra al índice.
3. `node .brujula/generar.mjs` — la tabla de arriba se actualiza sola.

## Dónde va cada cosa

| Lo que descubriste | Dónde va |
|---|---|
| Cómo funciona un área del código | `wiki/area.md` |
| Por qué se eligió A y no B | `wiki/decisiones/` (`_plantillas/decision.md`), **solo si cumple las tres condiciones** |
| Un error que costó caro | `wiki/errores/` (`_plantillas/post-mortem.md`) |
| Una dirección visual elegida | `wiki/decisiones/` (`_plantillas/direccion-visual.md`) |
| Qué significa una palabra del dominio | [[glosario]], en el momento en que se afila |
| Qué pasó en un commit | nada: lo escribe el hook en `log/` |
