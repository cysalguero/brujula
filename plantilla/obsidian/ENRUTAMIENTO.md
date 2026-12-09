---
tipo: enrutamiento
actualizado: {{AAAA-MM-DD}}
mantiene: el dueño
---

# ENRUTAMIENTO — qué IA y qué modelo para qué

> **Qué es esta página.** Una tabla determinista para no improvisar en cada subtarea.
> La lee la IA principal cuando va a delegar. La mantiene el dueño con sus pools reales.
>
> **Esto NO es una página para gastar menos.** Es para gastar **en el sitio correcto**:
> razonamiento caro donde hay que razonar, y nada de contexto caro donde solo hay que leer.

---

## 0. La regla que lo gobierna

**No se recorta calidad. Se recorta desperdicio.** Concretamente:

- ❌ **NUNCA** bajes de modelo ni de `effort` para «ahorrar» en una tarea que necesita criterio:
  arquitectura, decisiones de diseño, revisión de seguridad, un bug cuya causa no está clara.
- ✅ **SIEMPRE** usa el pool abundante para lo que no necesita criterio: **leer**.

El reparto no es «el caro piensa y el barato ejecuta». Es: **el caro piensa y ejecuta; el
abundante lee.**

### Por qué el modelo «uno planea, otro ejecuta» sale mal

Las cachés de prompt son **por modelo**. Cuando el modelo A planifica y el modelo B ejecuta:

1. B arranca con la caché **en frío**: paga la reconstrucción completa del prefijo al doble de
   precio, en vez de leerlo a una décima parte.
2. El plan es un **cuello de botella con pérdida**: B solo recibe lo que A escribió, no lo que A
   entendió.
3. B vuelve a explorar el código que A ya había explorado. Se paga la misma lectura dos veces.

Casi siempre sale **más caro y peor**. Por eso el flujo por defecto es: **la misma sesión
planifica y ejecuta**, y se delega únicamente trabajo cuyo resultado cabe en un párrafo.

---

## 1. Los pools

> Rellenar con los pools reales. La columna «Realidad» es la que importa: una cuota que se agota
> en veinte minutos no es un pool de respaldo, es un pool inexistente.

| Pool | Realidad de la cuota | Lo que SÍ debe hacer | Lo que NUNCA debe hacer |
|---|---|---|---|
| **{{IA_PRINCIPAL}}** (p. ej. Opus en Claude Code) | Tu único pool profundo | Arquitectura · decisiones de diseño · refactors que cruzan áreas · bugs raros · revisión de seguridad · **y la ejecución** | Barridos de búsqueda a ciegas · leer documentación entera · volcar suites de tests completas |
| **{{IA_MEDIA}}** (p. ej. Sonnet) | Mismo pool, menor coste por token | Trabajo mecánico con criterio de aceptación claro: aplicar un patrón ya decidido, escribir tests de un contrato ya definido, migraciones repetitivas | Decidir **qué** hacer |
| **{{IA_RAPIDA}}** (p. ej. Haiku) | Barata | Clasificar · extraer · reformatear · resumir logs | Cualquier cosa con consecuencias |
| **{{IA_ABUNDANTE}}** (p. ej. Gemini en Antigravity) | **El pool abundante** | **Leer**: barridos amplios, documentación de terceros, correr tests y traer solo los fallos, primeras versiones de tests | Arquitectura · nada que acabe en `wiki/decisiones/` · tocar auth, pagos o datos |
| **{{IA_ESCASA}}** | **Se agota rapidísimo — trátalo como cero** | Solo emergencias reales | Planificar nada de rutina |

### Cómo delegar bien a un worker de Orca

```bash
orca orchestration worker-start --from <tu-sesion> \
  --spec "Barre src/ y dime en qué archivos se valida el JWT. Solo rutas y números de línea." \
  --worktree current --agent gemini
```

Un buen `--spec` cumple tres cosas: **el resultado cabe en un párrafo**, no requiere el contexto
de tu sesión, y tiene un criterio de terminado objetivo. Si no cumple las tres, no lo delegues:
hazlo tú.

---

## 2. Tabla de decisión por tarea

| Tarea | Pool | `effort` | Por qué |
|---|---|---|---|
| Diseñar una feature nueva | `{{IA_PRINCIPAL}}` | alto | Decide la forma del producto. Jamás se abarata. |
| Decidir entre dos arquitecturas | `{{IA_PRINCIPAL}}` | alto / máximo | Un error aquí se paga durante meses. |
| Bug cuya causa no está clara | `{{IA_PRINCIPAL}}` | alto | Razonamiento, no fuerza bruta. |
| Revisar auth / pagos / datos | `{{IA_PRINCIPAL}}` | alto | El coste de un fallo no tiene comparación con el del token. |
| Implementar algo ya decidido | `{{IA_PRINCIPAL}}` o `{{IA_MEDIA}}` | medio | Hay criterio de aceptación. |
| Aplicar un patrón repetitivo | `{{IA_MEDIA}}` | bajo / medio | Mecánico y verificable. |
| «¿Dónde está X en el repo?» | `{{IA_ABUNDANTE}}` | bajo | Es leer. El resultado es una lista de rutas. |
| Leer la documentación de una librería | `{{IA_ABUNDANTE}}` | bajo | Es leer. El resultado es un resumen. |
| Correr la suite y traer los fallos | `{{IA_ABUNDANTE}}` | bajo | Es leer. El resultado son los fallos. |
| Clasificar o reformatear | `{{IA_RAPIDA}}` | bajo | Sin consecuencias. |
| Auditar un diff | subagente de `agentes/` | medio | Contexto fresco sobre poco código: barato y de alta señal. |

---

## 3. Lo que de verdad mueve el gasto

Medido, no supuesto. En una sesión larga el reparto típico es:

| Línea | Peso aproximado | Qué la mueve |
|---|---|---|
| **Escritura de caché** | **la mayor parte** | **Cuántos tokens entran al contexto.** Cada uno se paga al escribirse y otra vez en cada turno siguiente. |
| Lectura de caché | media | El tamaño del contexto × el número de turnos. |
| Output (incluye el pensar) | la menor de las tres | `effort` y verbosidad. |

**Conclusión práctica, y es contraintuitiva:** el `effort` es la palanca *pequeña*. La grande es
**no meter basura al contexto**. Por eso bajar `effort` es lo último que se toca —degrada
calidad y apenas mueve la aguja— mientras que un `Read` innecesario de 5.000 tokens en una sesión
de 100 turnos se paga más de cien veces.

Ahí está la reconciliación de las dos mitades del principio: **se puede gastar al 100 % en
calidad y seguir teniendo cero desperdicio**, porque son líneas distintas del gasto.

---

## 4. Higiene que baja el coste sin tocar nada de calidad

- **Un solo servidor MCP por función.** Dos Context7, o tres stacks de navegador, duplican sus
  definiciones y sus instrucciones en **cada turno de cada sesión**.
- **Conectores que no uses, desconectados.** Cada uno inyecta instrucciones en el prompt
  permanente, aunque no lo llames nunca.
- **No cambies de modelo ni de MCP a mitad de sesión.** Invalida la caché completa.
- **Cierra sesión antes de que dispare la auto-compactación.** Es el evento más caro del ciclo.
- **Prefiere el navegador nativo de Orca** para mirar el render: es CLI, no añade definiciones de
  herramientas al prompt, y `--if-changed` / `--delta` existen justo para no inflar el contexto.
