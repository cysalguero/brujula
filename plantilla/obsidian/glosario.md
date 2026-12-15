---
tipo: glosario
actualizado: {{AAAA-MM-DD}}
---

# GLOSARIO — el vocabulario de {{PROYECTO}}

> **Qué es esta página.** Qué significa cada palabra del dominio **en este proyecto**. No es una
> especificación, ni un bloc de notas, ni un sitio para decisiones de implementación: es un
> diccionario y nada más.
>
> **Se crea perezosamente.** Si está vacía, es que todavía no ha hecho falta. El primer término se
> añade el día que se resuelve el primero, no antes. Una página de términos inventados por
> adelantado no la lee nadie.

---

## Para qué sirve, en la práctica

Para que «cuenta», «usuario» y «cliente» signifiquen lo mismo en la conversación, en el código y
en la cabeza del dueño. Cuando no significan lo mismo, el bug ya está escrito: solo falta que
alguien lo ejecute.

**Es una página que se usa escribiendo en ella, no leyéndola.** Su valor está en tres momentos:

| Cuándo | Qué se hace |
|---|---|
| El dueño usa un término que **contradice** lo que dice esta página | Se le interrumpe ahí mismo: «el glosario define *cancelación* como X, pero parece que quieres decir Y. ¿Cuál es?» |
| El dueño usa un término **vago o sobrecargado** | Se propone el término preciso: «dices *cuenta*: ¿el Cliente o el Usuario? Son cosas distintas.» |
| El término se resuelve, en medio de un [[INTERROGATORIO]] | Se escribe **en ese momento**. No se acumulan para el final: se pierden. |

Y un cuarto: si el código contradice esta página, **se dice**. «Tu código cancela el Pedido
entero, pero acabas de decir que la cancelación parcial existe. ¿Cuál de las dos?»

---

## Lo que NO va aquí

- Detalles de implementación. Ni nombres de tabla, ni tipos, ni rutas de archivo.
- Por qué se eligió algo → eso es `wiki/decisiones/`.
- Cómo funciona un área → eso es `wiki/area.md` y lo enlaza [[INDICE]].

Si una entrada necesita explicar cómo está construido el sistema para entenderse, el término está
mal definido o la entrada se fue de sitio.

---

## Formato

Una entrada por término. Alfabético. Corto: si no cabe en tres líneas, probablemente son dos
términos.

```markdown
### Término

Qué es, en una o dos frases, en el lenguaje del negocio.

**No confundir con:** <el término vecino con el que se solapa, y la diferencia>
**Antes se llamaba:** <el nombre viejo, si lo hubo, para que nadie lo resucite>
```

---

## Términos

> Vacío a propósito. Se llena desde el primer [[INTERROGATORIO]] en el que se afile una palabra.
> **Borrar este bloque al añadir el primer término.**
