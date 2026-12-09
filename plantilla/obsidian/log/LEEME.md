# Bitácora — la escriben los hooks, no las IAs

Un archivo por día y rama, agrupado por mes: `log/AAAA-MM/AAAA-MM-DD-<rama>.md` (así dos worktrees paralelos en Orca escriben en archivos distintos y mergean con cero conflictos).

```
- **14:32** · `auth-refactor` · 3 archivo(s) · `src/lib/jwt.ts` `src/middleware.ts` `obsidian/wiki/auth.md`
```

**Coste: cero tokens.** La línea la escribe `.githooks/pre-commit`, que es un script de shell.
Ninguna IA gasta nada en mantener esto.

## Por qué se escribe en `pre-commit` y no en `post-commit`

Porque el árbol de git se congela después de `pre-commit`: es el **último** hook cuyo `git add`
entra al commit. Comprobado en Windows:

| Hook | ¿La bitácora entra al commit? | `git status` después |
|---|---|---|
| `post-commit` | no | **sucio** — `obsidian/log/...` modificado sin commitear |
| `prepare-commit-msg` | **no** (el árbol ya está sellado) | **sucio** — queda en el índice |
| **`pre-commit`** | **sí** | **limpio** |

Por eso la línea no lleva el hash del commit: en `pre-commit` todavía no existe. Lleva la hora,
la rama y los archivos, que para leer en Obsidian es incluso más útil — te dice qué página de la
wiki se tocó. El hash lo tienes en `git log`.

Si `commit-msg` rechaza el commit después, revierte la línea automáticamente: un commit bloqueado
no deja basura en el árbol.

## La bitácora NO es documentación

El gate de `commit-msg` la excluye a propósito al comprobar si un commit documenta algo. Decir
«toqué estos archivos» no explica **por qué**. Eso va a:

| Qué | Dónde |
|---|---|
| Por qué se eligió A y no B | `wiki/decisiones/` |
| Un error que costó caro | `wiki/errores/` |
| Cómo funciona un área | `wiki/area.md` |

## Mantenimiento

Ninguno. No se consolida, no se resume, no se limpia. Es un registro: su valor es ser completo
y barato. Si un mes molesta en Obsidian, se archiva la carpeta y ya.

**Nota sobre `--amend`:** un `git commit --amend` añade una segunda línea, porque vuelve a pasar
por `pre-commit`. Si no lo quieres: `BRUJULA_SIN_BITACORA=1 git commit --amend`.
