---
tipo: protocolo
actualizado: {{AAAA-MM-DD}}
---

# INTERROGATORIO — cómo se le sacan las decisiones al dueño

> **Qué es esta página.** El método para convertir una idea vaga del dueño en un plan sin huecos,
> antes de escribir una línea de código. Se lee **solo cuando vas a planificar algo grande**
> ([[PROTOCOLO]] Paso 2) o a arrancar una entrevista del bootstrap. No se lee en el día a día.
>
> Sin esto, el Paso 2 dice «plan aprobado por el dueño» sin decir cómo se llega a ese plan, y la
> IA acaba adivinando o preguntando de una en una durante cuarenta turnos.

---

## La regla que lo gobierna

**Los hechos son tu trabajo. Las decisiones son suyas.**

| | |
|---|---|
| **Nunca le preguntes** | Nada que puedas averiguar: qué versión hay en `package.json`, si esa tabla ya existe, cómo se llama ese componente, qué dice la documentación de la librería. Eso se busca. Si es un barrido amplio, va a un subagente ([[ENRUTAMIENTO]]). |
| **Siempre pregúntale** | Qué quiere que pase. Qué prefiere si hay dos caminos válidos. Qué está dispuesto a perder. Cuál de dos formas le parece la suya. |

Preguntarle al dueño algo que estaba en un archivo es la forma más cara de perder su tiempo y la
tuya: él tarda en contestar, y tú ibas a tener que verificarlo igual.

---

## El árbol y la frontera

Las decisiones **cuelgan unas de otras**. «¿Multi-tenant?» abre «¿cómo se aísla?», que abre
«¿RLS o filtro en la app?». Mientras la primera esté abierta, las otras dos no se pueden ni
formular: cualquier respuesta sería una adivinanza.

La **frontera** son las preguntas cuyos prerrequisitos ya están resueltos: las que se pueden
hacer **ahora**, sin suponer nada. Se pregunta **toda la frontera de golpe, en una ronda**, y se
espera. Nunca una pregunta suelta por mensaje.

Una pregunta cuya respuesta depende de otra que sigue abierta **en esta misma ronda** pertenece a
la ronda siguiente, no a esta.

### El formato de una ronda

```
❓ **P1** — **<título corto>**: <el cuerpo, con el contexto que haga falta y, si procede, las
opciones concretas>

➡️ <tu recomendación, afirmada>

---

❓ **P2** — **<título corto>**: <...>

➡️ <tu recomendación>
```

Dos reglas de redacción, y no son cosmética:

1. **Siempre con recomendación.** Una pregunta sin recomendación le pasa al dueño el trabajo de
   pensar que era tuyo. Si no tienes criterio para recomendar, te falta un hecho: búscalo primero.
2. **Redactada para que «sí» acepte tu recomendación.** El dueño debe poder contestar
   `1 sí, 2 sí, 3 la otra` y que eso sea suficiente. Si para aceptar lo que propones tiene que
   escribir un párrafo, la pregunta está mal hecha.

Cada ronda **reconfigura el árbol**: lo que se cierra empuja la frontera hacia fuera y desbloquea
lo que dependía de ello. Se recalcula la frontera y se pregunta la siguiente.

---

## Cuándo termina

Cuando la frontera está vacía: **toda rama visitada, todo hecho verificado, nada supuesto en
silencio.** Entonces, y solo entonces, se escribe el plan en `planes/AAAA-MM-DD-tema.md` y se pide
el OK.

No se empieza a ejecutar porque la conversación «ya se entiende». Se empieza cuando el dueño
confirma que entendéis lo mismo.

---

## Efectos secundarios, en el momento

Mientras interrogas, dos cosas se escriben sin esperar al final:

- **Un término que se afila o se discute** → entra en [[glosario]] ahí mismo. No se acumulan para
  el final: se pierden.
- **Una decisión difícil de revertir** → `wiki/decisiones/` con `_plantillas/decision.md`, que
  lleva el filtro de los tres requisitos. No todas las respuestas son decisiones registrables.

---

## Dónde se usa

| Momento | Qué se interroga |
|---|---|
| Bootstrap — Entrevista de **visión** | Qué es el producto, para quién, qué nunca debe pasar. Rellena [[vision]]. |
| Bootstrap — Entrevista de **identidad visual** | Referencias reales, densidad, modo, personalidad. Momento 1 de [[IDENTIDAD-VISUAL]]. |
| [[PROTOCOLO]] **Paso 2** | Cualquier tarea grande: cruza áreas, es un refactor, o la causa de un bug no está clara. |
| Antes de un cambio de arquitectura | Las alternativas, lo que se pierde con cada una, y por qué. |

Para una tarea pequeña con criterio de aceptación claro, **no se interroga**: se hace.
