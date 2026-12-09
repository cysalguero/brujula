---
tipo: tareas
actualizado: {{AAAA-MM-DD}}
mantiene: el dueño
---

# Tareas — el backlog de {{PROYECTO}}

> **Qué es esta página.** El backlog del dueño: qué falta por hacer y qué quedó a medias.
> Las IAs la leen al retomar trabajo y anotan aquí lo que dejaron abierto.
>
> **Esto NO es un tablero de asignaciones.** No hay estado «en curso» y no se anota quién está
> trabajando en qué. En trabajo paralelo con worktrees, cada worker tiene su propia copia del
> archivo: un semáforo escrito aquí no se ve entre ramas y garantiza conflictos de merge en cada
> PR. No previene choques — los crea.
>
> El estado real de «quién hace qué» vive donde se gestiona de verdad:
> `orca orchestration task-list` y `orca worktree ps`.
>
> Se edita en `main`, preferiblemente por el dueño.

**Estados:** `pendiente` · `bloqueada (motivo)` · `hecha (fecha)` · `fallida (enlace al post-mortem)`

## Pendiente

- [ ] {{primeros pendientes reales del proyecto}}

## Bloqueadas

(nada)

## Hecho

- [x] {{AAAA-MM-DD}} — Bootstrap del vault LLM Wiki Brújula v3.0

## Fallidas

(nada — si una tarea falla, va aquí con enlace a su post-mortem en `wiki/errores/`.
Una tarea fallida nunca se borra en silencio: el error documentado es lo que evita repetirlo.)
