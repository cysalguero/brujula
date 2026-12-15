# Instalación — instanciar la Brújula en un proyecto

Para un proyecto **nuevo**, o uno existente que todavía no tiene Brújula.
Si ya tienes la v2.0 funcionando, ve a **[docs/migraciones/v2-a-v3.md](docs/migraciones/v2-a-v3.md)**.

---

## 0. Skills visuales recomendadas (una sola vez por máquina)

Si construyes productos con interfaz en Orca, instala solo este conjunto quirúrgico en
`~/.agents/skills/` (con junction/symlink a `~/.claude/skills/`):

```bash
npx skills add nextlevelbuilder/ui-ux-pro-max-skill
npx skills add pbakaus/impeccable
npx skills add emilkowalski/skills --skill emil-design-eng --skill animate --skill review-animations
```

> **Dos reglas para no romper Orca ni inflar contexto:**
> - **No** uses `npx impeccable install` activando sus *hooks de agente* (Orca ya gestiona los
>   slots de hooks de Claude Code, Codex y Gemini). Instala solo la skill y usa su detector por CLI.
> - **No** instales las 22 skills completas de `emilkowalski/skills` (incluyen Swift, iOS y Expo);
>   solo las 3 de arriba.

---

## 1. Copiar la plantilla

**PowerShell (Windows)**

```powershell
$destino = "C:\ruta\a\tu-proyecto"
Copy-Item -Path ".\plantilla\*" -Destination $destino -Recurse -Force
Set-Location $destino
```

**Bash**

```bash
DESTINO=/ruta/a/tu-proyecto
cp -r plantilla/. "$DESTINO"/
cd "$DESTINO"
```

> `plantilla/` incluye archivos que empiezan por punto (`.brujula/`, `.githooks/`, `.gitattributes`,
> `.github/`, `.gitignore`). `cp -r plantilla/.` y `Copy-Item .\plantilla\*` los copian; un
> `cp -r plantilla/*` **no**. Comprueba después con `ls -a` que están.

## 2. Activar los hooks

```bash
git config core.hooksPath .githooks
```

**Sin esto los gates no corren.** Es por repositorio, así que hay que hacerlo en cada clon
—incluido cada worktree nuevo de Orca—. Compruébalo con:

```bash
git config --get core.hooksPath     # debe responder: .githooks
```

**En Windows no hace falta nada más.** `.gitattributes` fuerza `eol=lf` en `.githooks/*`, que es
lo que evita el fallo clásico: un solo `\r\n` en la shebang y Git Bash responde
`cannot execute: required file not found`, sin explicar nada.

## 3. Configurar `.brujula/config.json`

```json
{
  "proyecto": "MiApp",
  "codeDirs": ["src"],
  "uiDirs": ["src/components", "src/app"],
  "comandos": {
    "typecheck": "npm run typecheck",
    "lint": "npm run lint",
    "test": "npm test",
    "build": "npm run build"
  }
}
```

- `codeDirs` — si se toca algo aquí, el gate de documentación exige una nota en `obsidian/`.
- `uiDirs` — donde se prohíben colores crudos. Déjalo vacío si el proyecto no tiene interfaz.
- `comandos` — vacío = no se ejecuta. Rellena solo los que existan de verdad.

Y en `.brujula/harnesses.json`, pon en `activos` **solo las IAs que uses**. Cada harness activo
es un archivo generado más en la raíz.

## 4. El bootstrap: pégale esto a la IA

Abre la IA que vayas a usar **en la raíz del proyecto** y pega el prompt siguiente. Hace las dos
entrevistas (visión e identidad visual) y deja el vault relleno y verificado.

```text
Vas a instanciar la metodología «Brújula» en este proyecto. Los archivos
ya están copiados. Trabaja en este orden y NO te saltes pasos.

PASO 0 — Orientarte
Lee obsidian/PROTOCOLO.md y obsidian/restricciones.md completos: son las reglas con las
que vas a trabajar a partir de ahora. Después explora el repositorio con Grep y Glob para
entender el stack, la estructura y las convenciones. NO leas archivos completos a ciegas:
localiza con Grep y lee con offset/limit lo que necesites. Si el proyecto está vacío,
dilo y pasa al PASO 1.

PASO 1 — Entrevista de VISIÓN
Lee primero obsidian/INTERROGATORIO.md: es el método de las dos entrevistas que vienen.
Entrevístame para rellenar obsidian/vision.md, con las preguntas de cada sección de esa
plantilla: para qué existe el proyecto, a quién sirve, qué hace en mis palabras, cómo
quiero que se sienta, qué reglas nunca quiero romper, hacia dónde va.
Por rondas, cada pregunta con tu recomendación. En la primera ronda la frontera es
pequeña de por sí —casi todo depende de "qué es esto"—, así que parecerá una
conversación. Lo que NO vale es volcarme las veinte de golpe, ni preguntarme de una en
una cuando ya hay cinco que se pueden responder.
Los términos del dominio que vayamos afilando, anótalos en obsidian/glosario.md según
salgan. No los acumules para el final.
Redacta el borrador, muéstramelo y corrígelo hasta que yo lo apruebe.

PASO 2 — Entrevista de IDENTIDAD VISUAL   (sáltate este paso si el proyecto no tiene interfaz)
Este es el «Momento 1» de obsidian/IDENTIDAD-VISUAL.md y ocurre UNA SOLA VEZ.
  a) Pregúntame: 2-3 apps o webs reales que me gusten (o capturas); densidad (herramienta
     densa vs. producto espacioso); modo claro/oscuro/ambos y cuál es el principal;
     tres adjetivos de personalidad y uno que NUNCA debe ser; y si el proyecto usa shadcn/ui.
  b) Usa el skill `ui-ux-pro-max` para sacar paletas y pares tipográficos reales según el
     tipo de producto, y el skill `frontend-design` para el criterio estético.
  c) Propón 3-4 direcciones DE VERDAD distintas con la plantilla
     obsidian/_plantillas/direccion-visual.md: 4-6 colores con valor, 2 tipografías, radio
     y densidad, concepto de maqueta con wireframe ASCII, y el elemento firma.
     Muéstrame muestras visuales: renderiza una página de ejemplo y pásame
     `orca screenshot`, o dame los valores listos para pegar en tweakcn.
  d) Elijo una. Entonces: sella los tokens en app/globals.css (o donde correspondan),
     rellena obsidian/IDENTIDAD-VISUAL.md con los valores reales, y guarda la decisión y
     las descartadas (con su motivo) en obsidian/wiki/decisiones/.
  e) Si uso shadcn/ui, deja configurado su MCP oficial en el .mcp.json DEL PROYECTO:
       { "mcpServers": { "shadcn": { "command": "npx", "args": ["shadcn@latest", "mcp"] } } }

PASO 3 — Destilar restricciones.md
Rellena la sección D de obsidian/restricciones.md con las reglas duras REALES de este
proyecto: los anti-patrones que más duelen, con la ruta o el comando exacto. Máximo 8.
Las secciones A, B y C no se tocan.

PASO 4 — Sembrar la wiki
Crea las primeras páginas de obsidian/wiki/ para las áreas que de verdad existan, con
_plantillas/pagina-wiki.md. Frontmatter completo (titulo, archivos, actualizado) y SIN
marcadores {{...}}, o no entran al índice. Una página por área, no una por archivo.
Si el proyecto está vacío, crea solo las que correspondan al esqueleto.

PASO 5 — ENRUTAMIENTO.md
Rellena obsidian/ENRUTAMIENTO.md con mis pools reales. Pregúntame qué IAs tengo y cómo
está cada cuota: cuál es mi pool profundo, cuál el abundante, y cuál se agota rápido.
Una cuota que se agota en veinte minutos NO es un pool de respaldo: anótala como tal.

PASO 6 — Primeros pendientes
Rellena obsidian/tareas.md con los pendientes reales. Sin estado «en curso»: ese estado
no existe en la v3.

PASO 7 — Generar y verificar
  node .brujula/generar.mjs
  node .brujula/verificar.mjs
Arregla lo que salga en rojo hasta que esté todo en verde. Si el verificador se queja de
ganchos desincronizados, corre generar.mjs otra vez y vuelve a añadir los archivos.

PASO 8 — Limpiar los marcadores
Busca `{{` en todo obsidian/ y confirma que no queda ninguno sin rellenar, y que borraste
los bloques de instrucciones «> Qué es esta página / rellenar durante el bootstrap» de las
plantillas que ya están rellenas.

PASO 9 — Primer commit
  git add -A
  git commit -m "chore: instanciar la Brujula"
Usa el prefijo `chore:` porque es el bootstrap y todavía no hay una decisión que documentar.
Después del commit, `git status` debe quedar LIMPIO: la bitácora entra dentro del propio
commit. Si queda algo modificado sin commitear, avísame: es un fallo de los hooks.

Al terminar, dime en 5 líneas qué quedó montado y qué decisiones tomé yo.
```

## 5. Comprobar que quedó bien

```bash
node .brujula/verificar.mjs        # todo en verde
git config --get core.hooksPath    # .githooks
ls -a                              # .brujula .githooks .gitattributes AGENTS.md ...
grep -rn "{{" obsidian/ | grep -v _plantillas   # no debe salir nada
```

Y la prueba de fuego, que es la que de verdad importa:

```bash
echo "// prueba" >> src/algo.ts
git add src/algo.ts
git commit -m "feat: probar el gate"
# Debe BLOQUEAR pidiendo documentación en obsidian/.
git restore --staged --worktree src/algo.ts
```

Si eso no bloquea, `core.hooksPath` no está puesto.

### Lista de verificación

- [ ] `.brujula/`, `.githooks/`, `.gitattributes`, `.github/` copiados (compruébalo con `ls -a`)
- [ ] `git config core.hooksPath .githooks` hecho **en este clon**
- [ ] `.brujula/config.json` con el nombre real y los comandos reales
- [ ] `.brujula/harnesses.json` con solo las IAs que usas
- [ ] `AGENTS.md` + los ganchos de cada harness activo, generados
- [ ] `obsidian/vision.md` escrito y aprobado por ti
- [ ] `obsidian/IDENTIDAD-VISUAL.md` con tokens reales (si hay interfaz) y la decisión registrada
- [ ] `obsidian/restricciones.md` sección D rellena
- [ ] Sin `{{marcadores}}` fuera de `_plantillas/`
- [ ] `node .brujula/verificar.mjs` en verde
- [ ] El gate de documentación bloquea de verdad
- [ ] `git status` limpio tras el primer commit

## 6. Mantenerlo vivo

| Cuándo | Qué |
|---|---|
| Añades una página a `obsidian/wiki/` | `node .brujula/generar.mjs` (actualiza el índice) |
| Cambias `.brujula/gancho.md` | `node .brujula/generar.mjs` (regenera los ganchos) |
| Añades un agente a `obsidian/agentes/` | `node .brujula/generar.mjs` (lo sincroniza) |
| Activas otro harness | edita `harnesses.json` → `generar.mjs` |
| Clonas el repo o creas un worktree | `git config core.hooksPath .githooks` otra vez |

Y una vez instalado, **el flujo del día a día está en `obsidian/PROTOCOLO.md`**. Ese es el
documento que la IA sigue; este solo sirve para montarlo.
