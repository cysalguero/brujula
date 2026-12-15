---
tipo: protocolo
actualizado: {{AAAA-MM-DD}}
---

<!-- La version de la Brujula no se anota aqui: vive en .brujula/VERSION, y es la unica.
     Un numero de version repetido en un documento se queda viejo sin que nadie lo note. -->


# PROTOCOLO — cómo se trabaja en {{PROYECTO}}

> **Qué es esta página.** El flujo de trabajo obligatorio para cualquier IA que toque este
> proyecto. Manda sobre los hábitos por defecto de cualquier harness. Lo mantiene el dueño;
> las IAs lo leen y lo siguen.
>
> La versión corta vive en el gancho generado (`AGENTS.md`). Esta es la versión completa con
> los porqués.

---

## 0. El principio que gobierna todo

**Calidad al 100 %, cero desperdicio.** No son dos objetivos en tensión: son cosas distintas.

| | |
|---|---|
| **Lo que NUNCA se recorta** | Profundidad de razonamiento. Nivel de modelo. `effort`. Lectura del código **relevante**. Tiempo de pensar en un diseño. Rigor de una auditoría. |
| **Lo único que se corta** | Lecturas ciegas de archivos enteros irrelevantes. Logs sin filtrar. Relecturas. Volcados que no cambian ninguna decisión. Duplicados. Ruido. |

Un bug que se escapa a producción, o una arquitectura que hay que rehacer, cuestan órdenes de
magnitud más que los tokens que se «ahorraron» pensando menos. **Gasta lo que haya que gastar.
Pero no un token en basura.**

Las seis reglas operativas están en [[restricciones]] §B. No son sugerencias.

---

## 1. Las dos memorias

```
obsidian/   = el cerebro.  Permanente, versionado, de lectura humana. Es la fuente de verdad.
.claude/ .gemini/ ...      = el motor. Efímero, por harness, desechable. Nunca fuente de verdad.
```

Todo lo valioso **se destila hacia `obsidian/`**, nunca al revés. Si una conclusión solo existe
en el historial de un chat, está perdida.

| Pieza | Para qué |
|---|---|
| [[restricciones]] | Lectura cero. Lo que duele si se viola. |
| [[PROTOCOLO]] | Este archivo. El cómo. |
| [[vision]] | El porqué, en palabras del dueño. **Solo él lo edita.** Desempata decisiones. |
| [[INDICE]] | El mapa de la wiki. Se genera solo. |
| [[ENRUTAMIENTO]] | Qué IA y qué modelo para qué subtarea. |
| [[IDENTIDAD-VISUAL]] | Los tokens, la tipografía y el criterio estético. |
| [[INTERROGATORIO]] | Cómo se le sacan las decisiones al dueño. Solo al planificar algo grande. |
| [[DIAGNOSTICO]] | Cómo se encuentra la causa de un bug. Solo cuando no está clara. |
| [[glosario]] | Qué significa cada palabra del dominio. Se escribe más que se lee. |
| [[tareas]] | El backlog del dueño. |
| `wiki/` | Cómo funciona cada área. Una página por área. |
| `wiki/decisiones/` | Por qué se eligió A y no B. |
| `wiki/errores/` | Post-mortems. Un error documentado no se repite. |
| `planes/` | Planes de tareas grandes. Sobreviven a un `/clear`. |
| `log/` | Bitácora automática. **La escriben los hooks, no las IAs.** |
| `agentes/` | Los auditores especializados. Se sincronizan a cada harness. |

---

## 2. Lectura perezosa (con criterio objetivo, no «si parece necesario»)

Leer de más cuesta; leer de menos cuesta más. El criterio es mecánico:

| Si vas a… | Lee, una vez por sesión |
|---|---|
| cualquier cosa que toque el proyecto | `restricciones.md` **siempre, primero** |
| tocar o explicar el proyecto | `vision.md` |
| buscar cómo funciona algo | `INDICE.md` → y de ahí **solo** la página que aplique |
| tocar `.tsx`, `.css` o cualquier cosa visual | `IDENTIDAD-VISUAL.md` |
| decidir qué IA/modelo usar para una subtarea | `ENRUTAMIENTO.md` |
| retomar trabajo a medias | `tareas.md` y `planes/` |
| **planificar algo grande** (Paso 2) | `INTERROGATORIO.md` |
| **diagnosticar un bug cuya causa no está clara** | `DIAGNOSTICO.md` |
| hablar del dominio, o afilar un término | `glosario.md` |

Para una pregunta suelta que no toca el proyecto, **no abras nada de esto**. Y nada de esto se
relee en cada mensaje: una vez por sesión.

Las tres últimas filas son **condicionales de verdad**, no «por si acaso»: en una sesión normal de
implementar algo ya decidido no se abre ninguna de las tres.

---

## 3. El ciclo de trabajo

### Paso 1 — Orientarse
`restricciones.md`. Después, según la tabla de arriba, lo que aplique. `Grep` para localizar; `Read`
con `offset`/`limit` para leer solo la parte que importa.

### Paso 2 — Planificar (solo si la tarea es grande)
Una tarea es grande si cruza áreas, es un refactor, o es un bug cuya causa no está clara.
Entonces: un plan en `planes/AAAA-MM-DD-tema.md`, **aprobado por el dueño antes de ejecutar**.

El plan no se adivina: se **interroga**. El método está en [[INTERROGATORIO]] y se resume en una
regla — **los hechos son tu trabajo, las decisiones son suyas**. Nunca le preguntes algo que
estaba en un archivo; nunca decidas por él algo que cambia la forma del producto. Las preguntas
van en rondas, toda la frontera de golpe, cada una con tu recomendación.

Si el bug es el que no tiene causa clara, el plan sale de [[DIAGNOSTICO]], no de una lluvia de
ideas: primero el bucle, después las hipótesis.

El plan lo escribe **quien va a ejecutarlo**, no un subagente. Un subagente que planifica explora
en frío, entrega un plan con pérdida, y luego el que ejecuta tiene que volver a explorar: se paga
el doble y se trabaja con información degradada.

### Paso 3 — Ejecutar
En la misma sesión que planificó, siempre que se pueda. Las cachés de prompt son **por modelo**:
pasarle el plan a otro modelo le obliga a reconstruir en frío lo que ya estaba caliente.

Lo que sí se delega (ver [[ENRUTAMIENTO]]) es **trabajo que no necesita el contexto de la sesión**:
barridos de búsqueda amplios, leer documentación externa, correr una suite y traer solo los fallos.
Trabajo cuyo resultado cabe en un párrafo.

### Paso 4 — Auditar
Aquí sí entran los subagentes de `agentes/`, y aquí está su valor real: **contexto fresco sobre un
diff pequeño**. Se invocan **sobre el diff**, no sobre el repo.

```
revisor-codigo              siempre, en cualquier diff no trivial
revisor-encargo             si hay un plan aprobado o un pendiente de tareas.md detrás
cazador-fallos-silenciosos  si hay try/catch, promesas, I/O o manejo de errores
revisor-seguridad           si toca auth, sesiones, permisos, entrada de usuario o pagos
revisor-datos               si toca esquema, migraciones, RLS o consultas
revisor-visual              si toca .tsx, .css o cualquier cosa visual
explorador                  antes de un refactor, para mapear el terreno sin ensuciar tu contexto
```

Nunca más de 2 o 3 en un mismo diff. Elegir por el disparador, no «por si acaso».

**Los dos primeros miden cosas distintas y por eso no se mezclan.** `revisor-codigo` pregunta «¿está
bien hecho?»; `revisor-encargo` pregunta «¿es lo que se pidió?». Un cambio puede pasar uno y fallar
el otro: código impecable que implementa lo que nadie pidió, o código que hace justo lo pedido y
rompe las convenciones. Si se reportan juntos, un eje tapa al otro. Se leen por separado.

### Paso 5 — Verificar de verdad
Antes de decir que algo funciona:

```bash
node .brujula/verificar.mjs      # ganchos, secretos, tokens UI, typecheck, lint, test
```

Y si tocaste interfaz, **míralo**:

```bash
orca screenshot --if-changed     # omite la captura si la página no cambió
orca snapshot --delta --interactive
```

«Debería funcionar» no es verificar.

### Paso 6 — Documentar (en el momento, no al final)
**No hay rito de «cierra la sesión».** Está retirado a propósito, porque era un punto único de
fallo colocado justo donde más falla: cuando se llena la ventana, cuando dispara la compactación,
cuando cierras la pestaña, cuando se te olvida, y **siempre** con workers en paralelo, que
terminan y no vuelven a hablar nunca.

En su lugar, tres niveles, cada uno en su momento:

| Qué | Cuándo | Quién | Coste |
|---|---|---|---|
| **Bitácora** (qué pasó) | en cada commit | el hook de git | **cero tokens** |
| **Decisión / error** (por qué) | en el momento en que ocurre | tú, ~150 palabras | mínimo |
| **Pendientes** | al cerrar, si queda algo abierto | tú, 3 líneas | trivial |

El gate de `commit-msg` **no te deja commitear código sin documentar**. La bitácora no cuenta como
documentación: la escribe un script. Si el commit es de verdad trivial, usa un prefijo exento
(`chore:`, `docs:`, `style:`, `test:`).

**Pero el gate pide una nota, no una página de decisión.** No toda nota es un ADR: una página de
`wiki/decisiones/` solo se justifica si se cumplen **las tres** condiciones que lleva escritas
`_plantillas/decision.md` —difícil de revertir · sorprendente sin contexto · trade-off real—. Si
falta una, la nota va a la página de wiki del área. Un `wiki/decisiones/` lleno de obviedades hace
que tampoco se lean las tres que importaban.

Y un cuarto nivel que no cuesta nada porque ocurre mientras hablas: **un término del dominio que se
afila se escribe en [[glosario]] en ese momento.** Acumularlos para el final es perderlos.

Documentar la decisión del turno 12 en el turno 12 cuesta 150 palabras. Reconstruirla en el turno
100 cuesta miles de tokens de output y sale peor, porque ya es una reconstrucción de memoria.

---

## 4. Los tres momentos de lo visual

El error clásico es preguntar por colores en cada pantalla, o no preguntar nunca. Son tres
momentos distintos y bien separados. Detalle completo en [[IDENTIDAD-VISUAL]].

### Momento 1 — Una sola vez, en el bootstrap
La **Entrevista de Identidad Visual**, junto a `vision.md`. Se pregunta por referencias humanas
reales, densidad, modo claro/oscuro y personalidad; se proponen 3-4 direcciones concretas; el
dueño elige una; se sellan los tokens en `globals.css` y en [[IDENTIDAD-VISUAL]].

**Después de esto no se vuelve a preguntar por colores ni tipografías. Nunca.**

### Momento 2 — Pantalla o flujo nuevo importante
No se pregunta por paleta. Se proponen brevemente **2-3 opciones de composición y jerarquía**
(qué va arriba, qué manda visualmente, cómo se agrupa) antes de escribir el `.tsx` completo. Si
la pantalla es importante, la elección se registra con `_plantillas/direccion-visual.md`.

### Momento 3 — Día a día
**Cero interrupciones.** Se aplican los tokens y [[IDENTIDAD-VISUAL]], y se verifica el render
real con el navegador de Orca. No se pregunta nada.

---

## 5. Trabajo en paralelo (Orca)

**El estado de «quién está haciendo qué» NO vive en un archivo markdown.** En worktrees cada
worker tiene su propia copia del repo: un archivo no se ve entre ramas, y si todos escriben las
mismas líneas de prosa, el conflicto de merge está garantizado. Un semáforo así no previene
choques: los crea.

El estado real vive donde Orca lo gestiona:

```bash
orca orchestration task-list      # qué tareas hay y en qué estado
orca worktree ps                  # qué worker está vivo y en qué rama
orca orchestration task-update    # avance
```

`tareas.md` es el **backlog del dueño**, no un tablero de asignaciones. Se edita en `main`,
preferiblemente por él. Estados: `pendiente` · `bloqueada (motivo)` · `hecha (fecha)` ·
`fallida (enlace al post-mortem)`. **No hay «en curso».**

---

## 6. Si algo contradice la visión

No lo ejecutes en silencio. Avisa al dueño antes y espera su OK. [[vision]] desempata cuando hay
dos caminos técnicamente válidos; `restricciones.md` veta directamente.

Y `obsidian/vision.md` **no lo editan las IAs**: el gate de `pre-commit` lo bloquea salvo que el
dueño autorice explícitamente con `BRUJULA_ALLOW_VISION=1`.
