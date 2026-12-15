---
tipo: protocolo
actualizado: {{AAAA-MM-DD}}
---

# DIAGNÓSTICO — cómo se encuentra la causa de un bug

> **Qué es esta página.** El método para un bug cuya causa **no está clara**: el que resiste la
> primera mirada, el intermitente, la regresión que se coló entre dos estados buenos. Se lee solo
> en ese caso. Para un bug obvio, se arregla y ya.
>
> [[PROTOCOLO]] Paso 5 cubre **verificar un arreglo**. Esto cubre lo de antes: **encontrar la
> causa.** Son cosas distintas y la segunda es donde se pierde el tiempo de verdad.

---

## Fase 1 — Construir el bucle. **Esta fase es el método entero.**

Todo lo demás es mecánico. Si tienes **una señal pasa/falla que se pone roja con *este* bug**,
encuentras la causa: la bisección, las hipótesis y la instrumentación solo la consumen. Si no la
tienes, mirar el código no te va a salvar.

> **La regla dura: sin bucle rojo no hay hipótesis.** Si te pillas leyendo código para construir
> una teoría antes de que ese comando exista, **para**. Saltar directo a la hipótesis es el fallo
> exacto que esta página previene. Es la forma más común de perder dos horas y arreglar otra cosa.

Gasta aquí un esfuerzo desproporcionado. Sé agresivo, sé creativo, no te rindas.

### Formas de construirlo, más o menos en este orden

1. **Test que falla**, en la costura que alcance el bug: unitario, de integración o e2e.
2. **`curl` o script HTTP** contra el servidor de desarrollo.
3. **Invocación de CLI** con una entrada fija, comparando la salida contra una buena conocida.
4. **Script de navegador headless** que conduzca la interfaz y afirme sobre DOM, consola o red.
   En este proyecto, `orca eval` y `orca snapshot --delta` antes que montar Playwright.
5. **Reproducir una traza capturada**: guarda la petición, el payload o el log real, y pásalo por
   el camino de código en aislamiento.
6. **Arnés desechable**: el subconjunto mínimo del sistema que toca el bug, con una sola llamada.
7. **Bucle de propiedades o fuzz**, si el bug es «a veces sale mal»: 1.000 entradas aleatorias.
8. **Arnés de bisección**, si apareció entre dos estados conocidos: automatiza «arranca en X,
   comprueba, repite» y déjaselo a `git bisect run`.
9. **Bucle diferencial**: la misma entrada por la versión vieja y la nueva, y diferencia.
10. **Script con humano dentro.** Último recurso. Si alguien tiene que hacer clic, que el script
    le conduzca a él, para que el bucle siga siendo estructurado.

### Apretar el bucle

Un bucle inestable de 30 segundos es apenas mejor que no tener ninguno. Uno determinista de 2
segundos es una superpotencia. Una vez que tienes *un* bucle, trátalo como un producto:

- **¿Más rápido?** Cachea el arranque, salta la inicialización ajena, estrecha el alcance.
- **¿Señal más afilada?** Que afirme **el síntoma concreto**, no «no ha petado».
- **¿Más determinista?** Fija la hora, siembra el RNG, aísla el sistema de archivos y la red.

### Si el bug es intermitente

El objetivo **no es un repro limpio**: es **subir la tasa de reproducción**. Repite el disparador
100 veces, paraleliza, añade carga, estrecha ventanas de tiempo, inyecta pausas. Un bug que falla
el 50 % de las veces es depurable; uno al 1 % no lo es. Sube la tasa hasta que lo sea.

### Criterio para pasar de fase

Puedes nombrar **un** comando —una ruta de script, una invocación de test, un `curl`— que **ya has
ejecutado al menos una vez** (y enseñas la invocación y su salida), y que es:

- [ ] **Capaz de ponerse rojo** con *este* bug: recorre el camino real y afirma **el síntoma exacto
      que describió el dueño**. No «corre sin error».
- [ ] **Determinista**: el mismo veredicto en cada ejecución (o una tasa alta y fijada).
- [ ] **Rápido**: segundos, no minutos.
- [ ] **Ejecutable sin supervisión.**

### Si de verdad no puedes construirlo

Dilo explícitamente y enumera lo que intentaste. Pide al dueño una de tres: acceso al entorno
donde se reproduce, un artefacto capturado (HAR, volcado de logs, grabación con marcas de tiempo)
o permiso para instrumentar producción temporalmente. **No pases a hipotetizar sin bucle.**

---

## Fase 2 — Reproducir y minimizar

Corre el bucle y míralo ponerse rojo. Confirma que es **el fallo que describió el dueño**, no otro
que pasaba por ahí: bug equivocado, arreglo equivocado.

Después **encoge el repro** hasta el escenario más pequeño que siga rojo. Quita entradas,
llamadores, configuración, datos y pasos **de uno en uno**, volviendo a correr el bucle tras cada
corte. Terminado cuando **cada elemento que queda es imprescindible**: quitar cualquiera lo pone
verde.

No es ceremonia: un repro mínimo reduce el espacio de hipótesis de la Fase 3 y se convierte en el
test de regresión de la Fase 5.

---

## Fase 3 — Hipotetizar

**De 3 a 5 hipótesis, rankeadas, antes de probar ninguna.** Generar una sola te ancla a la primera
idea plausible, que es justo la que parece obvia y suele ser falsa.

Cada una tiene que ser **falsable**, con su predicción dicha en voz alta:

> «Si la causa es *X*, entonces cambiar *Y* hará desaparecer el bug / cambiar *Z* lo empeorará.»

Si no puedes enunciar la predicción, no es una hipótesis: es una corazonada. Descártala o aféitala.

**Enseña la lista al dueño antes de probar.** Él reordena en un segundo («acabamos de desplegar un
cambio en la 3») o te dice cuáles ya descartó. Es un punto de control barato. No te bloquees
esperando: si no está, sigue con tu orden.

---

## Fase 4 — Instrumentar

Cada sonda corresponde a **una** predicción de la Fase 3. **Una variable cada vez.**

1. **Depurador o REPL** si el entorno lo permite. Un punto de ruptura vale por diez logs.
2. **Logs dirigidos** a los límites que distinguen una hipótesis de otra.
3. Nunca «loguea todo y haz grep».

**Etiqueta cada log temporal con un prefijo único**, p. ej. `[DEBUG-a4f2]`. Así la limpieza de la
Fase 6 es un solo `grep`. Los logs sin etiquetar sobreviven al arreglo y se quedan años.

**Si es rendimiento**, los logs casi siempre son el instrumento equivocado: establece una medición
base (arnés de tiempos, `performance.now()`, un perfilador, el plan de la consulta) y **bisecta**.
Medir primero, arreglar después.

---

## Fase 5 — Arreglar, con test de regresión

El test de regresión se escribe **antes** del arreglo, pero **solo si existe una costura
correcta**: una donde el test ejercite el bug **como ocurre en el sitio real que lo dispara**.

Si la única costura disponible es demasiado superficial —un test unitario que no puede reproducir
la cadena que provocó el fallo—, un test ahí da **falsa confianza**, que es peor que ninguno.

> **Si no existe una costura correcta, eso mismo es el hallazgo.** No es un fracaso: es que la
> arquitectura impide acorralar el bug. Se anota en el post-mortem como trabajo de arquitectura.

Con costura correcta: convierte el repro mínimo en un test que falla → míralo fallar → aplica el
arreglo → míralo pasar → **vuelve a correr el bucle de la Fase 1 contra el escenario original**, el
sin minimizar.

---

## Fase 6 — Cerrar

Antes de decir que está hecho:

- [ ] El repro original ya no reproduce (bucle de la Fase 1, otra vez).
- [ ] El test de regresión pasa, **o** la ausencia de costura está documentada.
- [ ] Toda la instrumentación `[DEBUG-...]` fuera (`grep` del prefijo).
- [ ] Los arneses desechables, borrados.
- [ ] **La hipótesis que resultó correcta queda escrita**, en el mensaje del commit y en el
      post-mortem de `wiki/errores/`. El gate de `documentacion` lo va a pedir igualmente, y aquí
      es donde está el valor: un error documentado no se repite.
