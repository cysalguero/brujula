---
tipo: identidad-visual
actualizado: {{AAAA-MM-DD}}
mantiene: el dueño
---

# IDENTIDAD VISUAL — {{PROYECTO}}

> **Qué es esta página.** El criterio estético del producto, en concreto y con valores. La leen
> las IAs **una vez por sesión, solo si van a tocar algo visual**. La mantiene el dueño.
>
> **Precedencia, importante:** `app/globals.css` es la **fuente de verdad** de los tokens.
> Esta página explica el **por qué** de cada decisión y lo que no cabe en un archivo CSS.
> Si discrepan, manda el CSS y esta página se corrige.
>
> Se rellena en el **Momento 1** (la Entrevista de Identidad Visual del bootstrap).
> Borrar los bloques de instrucciones al terminar.

---

## 0. Por qué existe esta página

Sin una restricción explícita, cualquier IA converge a la misma interfaz. No es falta de
capacidad: es el **default estadístico** de sus datos de entrenamiento. La «landing de SaaS»
modal es el gradiente violeta con tres tarjetas e iconos genéricos, y eso es lo que sale cuando
el brief deja un eje estético libre.

Las tres modas actuales de la IA, para que las reconozcas y las rechaces:

1. Fondo crema (~`#F4F1EA`) con serif de alto contraste y acento terracota.
2. Fondo casi negro con un único acento verde ácido o vermellón.
3. Maqueta tipo periódico: filetes finos, `border-radius: 0`, columnas densas.

Las tres son legítimas para algún brief. Ninguna es una **elección** si aparece sin haberla pedido.

**Lo que NO funciona** (y es lo primero que todo el mundo intenta): los prompts negativos
genéricos. «No uses gradientes violetas», «que se vea limpio y minimalista». El modelo se
desplaza a **otro default fijo** en lugar de producir variedad. Cambia una moda por otra.

**Lo que sí funciona:** que los únicos valores que *existan* sean los de este archivo, que el
eje estético esté **cerrado** por una elección registrada, y que la IA **mire el render**.

---

## 1. Tokens

> Pégalos aquí con los valores reales **y** sincronizados con `globals.css`. Para generarlos:
> `ui-ux-pro-max` propone paletas completas por tipo de producto, y **tweakcn** las deja listas
> como bloque de variables de shadcn.

| Rol | Claro | Oscuro | Para qué es |
|---|---|---|---|
| `background` / `foreground` | `{{...}}` | `{{...}}` | Lienzo y texto base |
| `primary` / `primary-foreground` | `{{...}}` | `{{...}}` | **La** acción de cada pantalla |
| `secondary` / `secondary-foreground` | `{{...}}` | `{{...}}` | Acciones de apoyo |
| `accent` / `accent-foreground` | `{{...}}` | `{{...}}` | Lo que debe saltar a la vista |
| `muted` / `muted-foreground` | `{{...}}` | `{{...}}` | Texto secundario, metadatos |
| `card` / `card-foreground` | `{{...}}` | `{{...}}` | Superficies elevadas |
| `border` / `input` / `ring` | `{{...}}` | `{{...}}` | Bordes y foco |
| `destructive` | `{{...}}` | `{{...}}` | Solo destruir. Nunca decorar. |

**Modo:** {{solo claro / solo oscuro / ambos, con el oscuro como principal}}
**Radio:** `--radius: {{...}}` — {{por qué este y no otro}}

❌ Prohibido en componentes: `#hex`, `rgb()`, `hsl()`, `bg-[#...]`, `text-[rgb(...)]`.
El gate de `pre-commit` lo bloquea. Excepción legítima y puntual: `brujula-ok` en la línea.

---

## 2. Tipografía

| Rol | Familia | Pesos | Dónde se usa |
|---|---|---|---|
| Display | `{{...}}` | `{{...}}` | Titulares. Con moderación. |
| Cuerpo | `{{...}}` | `{{...}}` | Todo el texto corrido. |
| Utilidad / datos | `{{...}}` | `{{...}}` | Tablas, cifras, código, metadatos. |

**Escala:** `{{p. ej. 12 · 14 · 16 · 20 · 28 · 40 · 56}}`

La tipografía es lo que carga la personalidad de la página. Dos familias deliberadas valen más
que seis. Y una escala con saltos reales crea jerarquía; una escala plana la destruye.

---

## 3. Ritmo y espaciado

**Escala:** `{{p. ej. 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64}}`

> Aquí se mata una de las causas del look genérico: `p-4 gap-4 rounded-lg` en todas partes
> produce ritmo plano y jerarquía nula — todo con la misma importancia visual. El espaciado
> **codifica** qué pertenece a qué y qué importa más.

**Qué jerarquía codifica el espaciado en este proyecto:** {{...}}

---

## 4. El elemento firma

> La **única** cosa por la que se reconoce este producto. Gasta aquí toda la audacia y mantén
> todo lo demás disciplinado y callado. Si todo grita, nada se oye.

{{Descríbelo en dos o tres frases: qué es, dónde aparece, y por qué es de ESTE producto y no de
cualquier otro.}}

---

## 5. Componentes

| | |
|---|---|
| **Aprobados** | {{qué primitivas se usan}} |
| **Prohibidos, y por qué** | {{p. ej. «nada de carruseles: los datos se comparan, no se pasan»}} |
| **Propios** | {{los que no vienen de la librería, con su ruta}} |

- Los componentes de la librería se **vendorizan** en el repo: se edita el archivo vendorizado.
  ❌ Nunca envolverlo en otro componente para taparle estilos.
- ❌ Nunca añadir una segunda librería de UI sin aprobación explícita del dueño.

---

## 6. Movimiento

**Por defecto: casi nada.** La animación de más es una de las señales más claras de interfaz
generada por IA.

Cuando sí haga falta animar o pulir micro-interacciones (estados press/hover, apertura de popovers
o drawers, transiciones de estado), usa las skills de **Emil Kowalski** (`emil-design-eng`,
`animate`, `review-animations`) y decide en este orden:

1. **¿Debe animarse siquiera?** Acciones de alta frecuencia (teclado, command palette, cambio de pestaña diario) van instantáneas o < 150 ms.
2. **Propiedades y curvas:** animar solo propiedades compuestas (`transform`, `opacity`), nunca layout (`height`, `top`, `left`). Entradas con `ease-out` o springs físicos (**nunca** `ease-in` al entrar); popovers escalando desde su `transform-origin` real (nunca desde `scale(0)`).
3. **Interrumpibilidad:** toda transición debe poder revertirse a mitad de camino sin saltos.

| Qué se anima | Duración / curva | Por qué |
|---|---|---|
| {{...}} | {{...}} | {{...}} |

`prefers-reduced-motion` se respeta siempre. No es opcional.

---

## 7. Voz de la interfaz

Las palabras son material de diseño, no decoración.

- **Voz activa y concreta.** `Guardar cambios`, no `Enviar`. Una acción conserva el mismo nombre
  en todo el flujo: el botón que dice `Publicar` produce un aviso que dice `Publicado`.
- **Nombra las cosas por lo que el usuario controla**, no por cómo está construido el sistema.
  Una persona gestiona `notificaciones`, no `configuración de webhooks`.
- **Los errores dicen qué pasó y cómo arreglarlo.** No se disculpan y no son vagos.
- **Una pantalla vacía es una invitación a actuar**, no un hueco con un dibujo.
- **Cada elemento hace un trabajo.** Una etiqueta etiqueta; un ejemplo demuestra. Nada hace dos
  cosas a la vez.

---

## 8. Piso de calidad (se verifica, no se pide)

| Comprobación | Cómo |
|---|---|
| Foco de teclado visible en todo lo interactivo | `orca snapshot --interactive` + tabular |
| `prefers-reduced-motion` respetado | revisar el CSS |
| Contraste ≥ 4,5:1 en texto | `orca eval` sobre los estilos computados |
| Sin scroll horizontal del `body` a 360 px | `orca screenshot` con viewport estrecho |
| Responsive hasta móvil | ídem |

---

## 9. Anti-patrones de ESTE producto

> La sección más valiosa del archivo, y la única que ninguna IA puede inferir: **lo que ya se
> rechazó, con el motivo**. Sin el motivo, la siguiente IA lo vuelve a proponer.

- ❌ {{lo que se rechazó}} — **porque** {{motivo}}.
- ❌ {{...}} — **porque** {{...}}.

---

## 10. Los tres momentos (cuándo pregunta la IA, y cuándo no)

### Momento 1 — Entrevista de Identidad Visual · **una sola vez, en el bootstrap**

Junto a `vision.md`. La IA pregunta:

1. **Referencias humanas reales.** «Dame 2-3 apps o webs que te gusten, o capturas.» Es la
   pregunta más informativa de todas: ancla el diseño en algo concreto en lugar de en un adjetivo.
2. **Densidad.** ¿Herramienta densa de trabajo diario, o producto espacioso y tranquilo?
3. **Modo.** ¿Claro, oscuro, o ambos? ¿Cuál es el principal?
4. **Personalidad.** Tres adjetivos, y uno que el producto **no** debe ser nunca.
5. **¿Usa `shadcn/ui`?** Si sí, se deja configurado su MCP oficial en el `.mcp.json` **del
   proyecto** (no global):
   ```json
   { "mcpServers": { "shadcn": { "command": "npx", "args": ["shadcn@latest", "mcp"] } } }
   ```
   Así los componentes llegan con sus props y variantes reales del registry en vez de inventadas,
   que es la causa mecánica más común de UI mal hecha.

Con eso, la IA usa `ui-ux-pro-max` (paletas por tipo de producto, pares tipográficos, guías de UX)
y el skill `frontend-design`, y propone **3-4 direcciones concretas**, cada una con:

- 4-6 colores con nombre y valor
- 2 tipografías (display + cuerpo)
- radio y densidad
- concepto de maqueta en una frase
- **el elemento firma**
- una línea de justificación

Y **muestra muestras visuales** (una página de ejemplo renderizada con `orca screenshot`, o los
valores listos para pegar en **tweakcn**). El dueño elige **una**. Se sellan los tokens en
`globals.css` y en esta página, y la elección se registra en `wiki/decisiones/`.

> **Después de este momento, NO se vuelve a preguntar por colores ni tipografías. Nunca.**

### Momento 2 — Pantalla o flujo nuevo importante

No se pregunta por paleta ni por tipografía: ya están decididas. Se proponen brevemente **2-3
opciones de composición y jerarquía** —qué va arriba, qué manda visualmente, cómo se agrupa, qué
se puede omitir— antes de escribir el `.tsx` completo (puedes apoyarte en los playbooks de
`impeccable`: `shape`, `layout`, `typeset`). Si la pantalla es importante, la elección se registra
con `_plantillas/direccion-visual.md`.

Esto es lo que cierra el eje libre sin convertir cada pantalla en una entrevista.

### Momento 3 — Ajustes y día a día

**Cero interrupciones.** Se aplican los tokens y esta página, usando cada skill en su capa exacta
para no mezclar criterios ni inflar contexto:

| Capa | Skill | Cuándo usarla (y qué evitar) |
|---|---|---|
| Sistema base y paneles SaaS | `ui-ux-pro-max` + `frontend-design` | Solo en el **Momento 1** o al añadir gráficas/patrones nuevos de industria. |
| Jerarquía, limpieza y pulido | `impeccable` | Sobre pantallas existentes (`layout`, `typeset`, `quieter`, `bolder`, `polish`, `critique`, `audit`, `harden`). ❌ **Nunca** correr `/impeccable init` ni `document` (`PRODUCT.md` y `DESIGN.md` aquí ya son `vision.md` y esta página), ni instalar sus hooks de agente sobre Orca. |
| Micro-interacciones y física | `emil-design-eng` · `animate` · `review-animations` | Detalles de interacción (hover/press, popovers, drawers, curvas, springs) y revisión de diffs con movimiento. |

> **Nota sobre landings editoriales (`taste-skill`):** no instalarla globalmente para trabajar en
> el interior de una app SaaS (sus reglas de una sección por pantalla y su navegador Chromium propio
> chocan con paneles densos y con Orca). Si un día haces una web pública de marca en un repo aparte,
> instálala solo a nivel de ese proyecto.

Antes de dar una tarea visual por terminada, pasa el detector determinista (0 tokens) y **mira el
render real**:

```bash
# 1. Detector determinista anti-slop (62 reglas, 0 tokens, sin LLM — si está instalado):
~/.agents/skills/impeccable/scripts/impeccable detect <ruta-del-archivo-o-carpeta>

# 2. Verificación visual en el navegador nativo de Orca (sin inflar contexto):
orca screenshot --if-changed            # omite la captura si nada cambió
orca screenshot --annotate              # etiqueta los interactivos: [N] <-> @eN
orca snapshot --interactive --compact    # solo botones/inputs, sin texto de pagina
orca snapshot --delta                    # SOLO lo que cambio desde el ultimo snapshot
orca snapshot --selector ".card"         # un componente aislado
orca eval --expression "getComputedStyle(document.body).backgroundColor"
```

Estas banderas no son un detalle: son lo que hace que mirar el render **no** infle el contexto.
Un bucle visual ingenuo —capturar todo, en cada iteración— es carísimo. `--if-changed` y `--delta`
existen justo para evitarlo.

E iterar **al menos una vez** mirando, antes de decir que está hecho.
