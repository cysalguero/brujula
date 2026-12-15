# Migraciones

Una guía por salto de versión mayor. Se añaden; no se reescriben ni se borran: alguien puede estar
todavía en una versión vieja, y una guía retirada deja a ese proyecto sin camino.

| Guía | Para quien está en | Rompe |
|---|---|---|
| [`v2-a-v3.md`](v2-a-v3.md) | 2.0 | sí: mueve archivos, retira el rito de cierre, cambia `tareas.md` |

**Las versiones menores no llevan guía.** Un salto como 3.0 → 3.1 se adopta copiando los archivos
nuevos y corriendo `node .brujula/generar.mjs`; lo que cambió está en el
[`CHANGELOG.md`](../../CHANGELOG.md), que es donde hay que mirar primero.

## Cómo saber en qué versión estás

```bash
cat .brujula/VERSION          # en un proyecto instanciado
```

Si el archivo no existe, el proyecto es anterior a la 3.1. Si tampoco hay `.brujula/`, es 2.0 o
anterior y te toca [`v2-a-v3.md`](v2-a-v3.md).

## Si escribes una guía nueva

Tiene que responder tres cosas, en este orden, porque es el orden en que las necesita quien migra:

1. **Qué se pierde y qué no.** Lo primero que quiere saber cualquiera antes de tocar nada.
2. **El mapa viejo → nuevo**, archivo por archivo, con el motivo de cada movimiento.
3. **Los comandos exactos**, copiables, y una lista de verificación al final.

Y un prompt de migración asistida para pegárselo a una IA en el proyecto a migrar, porque en la
práctica es así como se hace.
