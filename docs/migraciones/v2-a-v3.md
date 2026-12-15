# Cómo migrar un proyecto de Brújula v2.0 a v3.0

Para proyectos que **ya están trabajando** con la v2.0. Nada de lo que escribiste se pierde ni se
reescribe: la migración **añade** el motor y **mueve** dos carpetas.

Si el proyecto no tiene Brújula todavía, ve a **[INSTALACION.md](../../INSTALACION.md)**.

---

## 1. Qué se conserva intacto al 100 %

**Nada de esto se toca.** La migración no sobrescribe ni un archivo vivo:

| Se conserva tal cual | |
|---|---|
| `obsidian/vision.md` | tu visión, en tus palabras |
| `obsidian/restricciones.md` | se te pide **añadir** secciones, nunca reemplazar |
| `obsidian/wiki/*.md` | todas tus páginas técnicas |
| `obsidian/wiki/decisiones/` | todas tus decisiones |
| `obsidian/wiki/errores/` | todos tus post-mortems |
| `obsidian/log/` (lo anterior) | tus bitácoras antiguas, íntegras |
| `obsidian/inbox/`, `obsidian/historico/` | si los usas, se quedan |
| `obsidian/_plantillas/` | las tuyas; solo se **añade** `direccion-visual.md` |
| `src/`, `package.json`, todo tu código | evidentemente |

### Qué cambia

| v2.0 | v3.0 | Por qué |
|---|---|---|
| `.claude/plans/` | `obsidian/planes/` | Deja de estar atado a un harness y entra al vault |
| `.claude/agents/` | `obsidian/agentes/` | Se escriben una vez y se sincronizan a cada IA |
| `CLAUDE.md`, `GEMINI.md`, `AGENTS.md` escritos a mano | **generados** desde `.brujula/gancho.md` | Se escribían tres veces y divergían |
| `tareas.md` con estado «en curso (IA)» | sin ese estado | En worktrees paralelos no coordina: genera conflictos |
| Rito manual «cierra la sesión» | gate en `commit-msg` + bitácora automática | El rito fallaba justo cuando más hacía falta |
| Nada que impida colores crudos | gate `tokensUI` | Es lo que mantiene la identidad visual |
| Verificación manual | `.brujula/verificar.mjs` + CI | «Debería funcionar» no es verificar |

---

## 2. Comandos: copiar las piezas nuevas sin pisar nada

> Ambos bloques copian **solo lo que no existe** en `obsidian/` (`-Confirm:$false` + comprobación
> previa en PowerShell; `--ignore-existing` en bash). Las piezas del motor (`.brujula/`,
> `.githooks/`, …) sí se copian siempre, porque son nuevas.
>
> Antes de empezar: **haz commit o stash de lo que tengas a medias**, y trabaja en una rama.

### PowerShell (Windows)

```powershell
$BRUJULA = "C:\ruta\a\brujula"                          # el clon de este repo
$P       = "C:\ruta\a\tu-proyecto-v2"                   # tu proyecto
Set-Location $P
git switch -c migrar-brujula-v3

# --- 2.1 Motor nuevo (no existía en v2.0: se copia entero) ---
Copy-Item "$BRUJULA\plantilla\.brujula"   -Destination $P -Recurse -Force
Copy-Item "$BRUJULA\plantilla\.githooks"  -Destination $P -Recurse -Force
Copy-Item "$BRUJULA\plantilla\.github"    -Destination $P -Recurse -Force
Copy-Item "$BRUJULA\plantilla\.gitattributes" -Destination $P -Force

# .gitignore: NO lo sobrescribas. Compara y fusiona a mano.
Copy-Item "$BRUJULA\plantilla\.gitignore" -Destination "$P\.gitignore.v3-nuevo" -Force
Write-Host "Revisa .gitignore.v3-nuevo y fusiona lo que te falte, luego borralo." -ForegroundColor Yellow

# --- 2.2 Piezas nuevas de obsidian/, solo si no existen ---
$nuevos = @(
  "obsidian\ENRUTAMIENTO.md",
  "obsidian\IDENTIDAD-VISUAL.md",
  "obsidian\_plantillas\direccion-visual.md"
)
foreach ($f in $nuevos) {
  if (-not (Test-Path "$P\$f")) {
    New-Item -ItemType Directory -Force -Path (Split-Path "$P\$f") | Out-Null
    Copy-Item "$BRUJULA\plantilla\$f" -Destination "$P\$f"
    Write-Host "  + $f"
  } else { Write-Host "  = $f (ya existe, no se toca)" }
}

# --- 2.3 Agentes: los nuevos sin pisar los tuyos ---
New-Item -ItemType Directory -Force -Path "$P\obsidian\agentes" | Out-Null
Get-ChildItem "$BRUJULA\plantilla\obsidian\agentes\*.md" | ForEach-Object {
  if (-not (Test-Path "$P\obsidian\agentes\$($_.Name)")) {
    Copy-Item $_.FullName -Destination "$P\obsidian\agentes\"
    Write-Host "  + obsidian\agentes\$($_.Name)"
  } else { Write-Host "  = obsidian\agentes\$($_.Name) (ya existe)" }
}

# --- 2.4 LEEMEs de las carpetas nuevas ---
New-Item -ItemType Directory -Force -Path "$P\obsidian\planes","$P\obsidian\log" | Out-Null
if (-not (Test-Path "$P\obsidian\planes\LEEME.md")) {
  Copy-Item "$BRUJULA\plantilla\obsidian\planes\LEEME.md" -Destination "$P\obsidian\planes\"
}
Copy-Item "$BRUJULA\plantilla\obsidian\log\LEEME.md" -Destination "$P\obsidian\log\" -Force
```

### Bash (macOS, Linux, Git Bash)

```bash
BRUJULA=/ruta/a/brujula                # el clon de este repo
P=/ruta/a/tu-proyecto-v2               # tu proyecto
cd "$P" && git switch -c migrar-brujula-v3

# 2.1 Motor nuevo
cp -r  "$BRUJULA/plantilla/.brujula"      "$P"/
cp -r  "$BRUJULA/plantilla/.githooks"     "$P"/
cp -r  "$BRUJULA/plantilla/.github"       "$P"/
cp     "$BRUJULA/plantilla/.gitattributes" "$P"/
cp     "$BRUJULA/plantilla/.gitignore"    "$P/.gitignore.v3-nuevo"   # fusiona a mano

# 2.2 + 2.3 + 2.4  (--ignore-existing: nunca pisa un archivo tuyo)
mkdir -p "$P/obsidian/agentes" "$P/obsidian/planes" "$P/obsidian/log"
cp -n "$BRUJULA/plantilla/obsidian/ENRUTAMIENTO.md"                 "$P/obsidian/"
cp -n "$BRUJULA/plantilla/obsidian/IDENTIDAD-VISUAL.md"             "$P/obsidian/"
cp -n "$BRUJULA/plantilla/obsidian/_plantillas/direccion-visual.md" "$P/obsidian/_plantillas/"
cp -n "$BRUJULA"/plantilla/obsidian/agentes/*.md                    "$P/obsidian/agentes/"
cp -n "$BRUJULA/plantilla/obsidian/planes/LEEME.md"                 "$P/obsidian/planes/"
cp    "$BRUJULA/plantilla/obsidian/log/LEEME.md"                    "$P/obsidian/log/"
```

> **`PROTOCOLO.md`, `INDICE.md`, `restricciones.md` y `tareas.md` no se copian.** Los tuyos tienen
> contenido real. El paso 3 y el prompt del paso 4 los actualizan **fusionando**, no reemplazando.

---

## 3. Los cinco movimientos manuales

### 3.1 Planes: `.claude/plans/` → `obsidian/planes/`

```bash
# bash
if [ -d .claude/plans ]; then
  mkdir -p obsidian/planes
  git mv .claude/plans/*.md obsidian/planes/ 2>/dev/null || mv .claude/plans/*.md obsidian/planes/
  rm -f obsidian/planes/LEEME.md.orig
fi
```

```powershell
# PowerShell
if (Test-Path .claude\plans) {
  New-Item -ItemType Directory -Force -Path obsidian\planes | Out-Null
  Get-ChildItem .claude\plans\*.md | Where-Object { $_.Name -ne 'LEEME.md' } |
    ForEach-Object { git mv $_.FullName "obsidian\planes\$($_.Name)" 2>$null }
}
```

El `LEEME.md` viejo de `.claude/plans/` se descarta: el nuevo de `obsidian/planes/` lo reemplaza.

### 3.2 Subagentes de dominio: `.claude/agents/` → `obsidian/agentes/`

**Esto es lo importante de la migración.** Si te escribiste subagentes propios en v2.0, muévelos:
desde `obsidian/agentes/` los sincroniza `generar.mjs` a **todas** las IAs, no solo a Claude.

```bash
# bash — mueve los tuyos, ignora la plantilla de v2
for f in .claude/agents/*.md; do
  [ -e "$f" ] || continue
  n=$(basename "$f")
  [ "$n" = "subagente-plantilla.md" ] && continue       # plantilla de v2, ya no hace falta
  [ -e "obsidian/agentes/$n" ] && { echo "  = $n ya existe en v3, reviso a mano"; continue; }
  git mv "$f" "obsidian/agentes/$n" 2>/dev/null || mv "$f" "obsidian/agentes/$n"
  echo "  -> movido: $n"
done
```

```powershell
# PowerShell
Get-ChildItem .claude\agents\*.md -ErrorAction SilentlyContinue | ForEach-Object {
  if ($_.Name -eq 'subagente-plantilla.md') { return }
  if (Test-Path "obsidian\agentes\$($_.Name)") { Write-Host "  = $($_.Name) ya existe, revisa a mano"; return }
  git mv $_.FullName "obsidian\agentes\$($_.Name)" 2>$null
  Write-Host "  -> movido: $($_.Name)"
}
```

Después, abre cada agente movido y comprueba dos cosas:

1. **El frontmatter está en la línea 1** (`---` arriba del todo). Claude Code lo exige.
2. **El `description` dice CUÁNDO invocarlo**, con un disparador objetivo («si el diff toca X»),
   no «si parece necesario». Es lo que hace que la IA lo use en el momento correcto.

Si tu agente es de un dominio delicado (conciliación de pagos, datos médicos, impuestos),
compáralo con `obsidian/agentes/agente-dominio-plantilla.md`: la sección de **reglas del dominio
con su motivo** es lo que ninguna IA puede inferir del código, y suele ser lo que falta.

### 3.3 Limpiar el semáforo de `tareas.md`

El estado «en curso (IA)» desaparece en v3.0. En worktrees paralelos cada worker tiene su propia
copia del archivo: el semáforo no se ve entre ramas y garantiza conflictos de merge en cada PR.
No previene choques — los crea. El estado real vive en `orca orchestration task-list`.

```bash
grep -n "en curso" obsidian/tareas.md    # revisa qué hay
```

A mano: mueve cada tarea «en curso» a **Pendiente** (o a **Hecho** si ya está), y borra la
sección «En curso» junto con la mención al semáforo en el bloque de instrucciones de arriba.
Deja los estados en: `pendiente` · `bloqueada (motivo)` · `hecha (fecha)` · `fallida (enlace)`.

### 3.4 Logs: pasar a `log/AAAA-MM/`

Tus bitácoras antiguas **no se tocan ni se reformatean**. Solo se archivan para que las nuevas,
que son por sesión y automáticas, no se mezclen:

```bash
# bash
mkdir -p obsidian/log/archivo-v2
for f in obsidian/log/*.md; do
  [ -e "$f" ] || continue
  [ "$(basename "$f")" = "LEEME.md" ] && continue
  git mv "$f" obsidian/log/archivo-v2/ 2>/dev/null || mv "$f" obsidian/log/archivo-v2/
done
```

```powershell
New-Item -ItemType Directory -Force -Path obsidian\log\archivo-v2 | Out-Null
Get-ChildItem obsidian\log\*.md | Where-Object { $_.Name -ne 'LEEME.md' } |
  ForEach-Object { git mv $_.FullName "obsidian\log\archivo-v2\$($_.Name)" 2>$null }
```

Desde el primer commit, los hooks crean `obsidian/log/AAAA-MM/AAAA-MM-DD-<rama>.md` solos (un archivo por rama y día = cero conflictos al mergear worktrees paralelos).

### 3.5 Activar hooks, generar y verificar

```bash
git config core.hooksPath .githooks
git config --get core.hooksPath          # debe decir: .githooks

# Pon el nombre real del proyecto y tus comandos
#   -> edita .brujula/config.json  (proyecto, codeDirs, uiDirs, comandos)
#   -> edita .brujula/harnesses.json (solo las IAs que uses)

node .brujula/generar.mjs
node .brujula/verificar.mjs
```

`generar.mjs` va a **sobrescribir** tus `CLAUDE.md`, `GEMINI.md` y `AGENTS.md` escritos a mano.
Eso es lo que quieres —ahora se generan desde una sola fuente—, pero **antes de dejarlo correr,
mira si tenías algo en ellos que no esté en `.brujula/gancho.md`** y pásalo ahí:

```bash
cp CLAUDE.md /tmp/CLAUDE.md.v2    # por si acaso
diff /tmp/CLAUDE.md.v2 <(node -e "console.log(require('fs').readFileSync('.brujula/gancho.md','utf8'))")
```

---

## 4. Prompt de Migración Asistida v2.0 → v3.0

Si prefieres que la IA haga todo lo anterior: abre Claude (o la IA que uses) **en la raíz del
proyecto v2.0** y pega esto tal cual.

```text
Este proyecto usa la metodología «Brújula v2.0» y vamos a migrarlo a v3.0.
Los archivos nuevos de la plantilla puede que ya estén copiados o puede que no: compruébalo
antes de nada. El repositorio de la Brújula está en: {{RUTA_AL_REPO_BRUJULA}}

REGLA DE ORO: esta migración NO reescribe nada mío. Mi vision.md, mis páginas de wiki, mis
decisiones, mis post-mortems y mis logs anteriores se conservan intactos. Si en algún paso
dudas entre sobrescribir o fusionar, FUSIONA y avísame. Si algo exige borrar contenido mío,
PREGÚNTAME antes.

PASO 0 — Inventario
Dime qué hay hoy: ¿existen .brujula/, .githooks/, .gitattributes, obsidian/ENRUTAMIENTO.md,
obsidian/IDENTIDAD-VISUAL.md, obsidian/agentes/, obsidian/planes/? ¿Qué hay en
.claude/plans/ y en .claude/agents/? ¿tareas.md tiene estados «en curso»?
¿obsidian/log/ tiene archivos sueltos? Usa Grep y Glob, no leas archivos completos.
Crea una rama: git switch -c migrar-brujula-v3

PASO 1 — Copiar lo que falte
Copia desde la plantilla SOLO lo que no exista: .brujula/, .githooks/, .github/,
.gitattributes, obsidian/ENRUTAMIENTO.md, obsidian/IDENTIDAD-VISUAL.md,
obsidian/_plantillas/direccion-visual.md, los agentes de obsidian/agentes/ que no tenga,
y los LEEME de obsidian/planes/ y obsidian/log/.
El .gitignore NO lo sobrescribas: compáralo y dime qué líneas me conviene añadir.
NO copies PROTOCOLO.md, INDICE.md, restricciones.md ni tareas.md: los míos tienen
contenido real y los vamos a fusionar en el paso 3.

PASO 2 — Mover lo que cambia de sitio
  a) .claude/plans/*.md  ->  obsidian/planes/   (usa git mv; descarta su LEEME.md viejo)
  b) .claude/agents/*.md ->  obsidian/agentes/  EXCEPTO subagente-plantilla.md, que ya no
     hace falta. Por cada agente que muevas: comprueba que el frontmatter está en la línea 1
     y que el `description` tiene un disparador objetivo («si el diff toca X»). Si es de un
     dominio delicado, compáralo con agente-dominio-plantilla.md y dime qué le falta.
  c) obsidian/log/*.md (menos LEEME.md) -> obsidian/log/archivo-v2/
     NO reformatees ni resumas mis logs antiguos. Solo muévelos.

PASO 3 — Fusionar los cuatro archivos vivos
  a) restricciones.md: AÑADE las secciones A (calidad 100%/cero desperdicio), B (las 6 reglas
     de disciplina de contexto) y C (reglas de tokens UI) de la plantilla v3.0, y CONSERVA
     mis reglas actuales como la sección D. No borres ninguna de mis reglas.
  b) PROTOCOLO.md: actualízalo a v3.0 conservando todo lo que sea específico de mi proyecto.
     Lo que debe entrar: el principio de calidad 100%/cero desperdicio; la lectura perezosa
     con IDENTIDAD-VISUAL y ENRUTAMIENTO; que los subagentes AUDITAN y no planifican; los
     tres momentos de lo visual; que el estado de paralelo vive en orca orchestration y no
     en tareas.md; y el paso 6 de documentar por commit SIN rito de «cierra la sesión».
  c) tareas.md: quita la sección «En curso» y el semáforo. Mueve esas tareas a Pendiente o
     a Hecho según corresponda, y dime cuáles moviste y a dónde.
  d) INDICE.md: añade los marcadores <!-- BRUJULA:TABLA:INICIO --> y <!-- BRUJULA:TABLA:FIN -->
     alrededor de la tabla de páginas wiki, y las filas de ENRUTAMIENTO e IDENTIDAD-VISUAL
     en la sección de constitución. Conserva todo lo demás.

PASO 4 — Configurar el motor
Rellena .brujula/config.json con el nombre real del proyecto, codeDirs, uiDirs y mis comandos
reales (búscalos en package.json: typecheck, lint, test, build; deja en "" los que no existan).
En .brujula/harnesses.json deja en `activos` solo las IAs que de verdad uso: pregúntame.
Antes de generar: compara mis CLAUDE.md / GEMINI.md / AGENTS.md actuales con
.brujula/gancho.md y dime si tengo algo en ellos que se perdería. Si sí, pásalo al gancho.

PASO 5 — ENRUTAMIENTO.md
Rellénalo con mis pools reales. Pregúntame qué IAs tengo y cómo está cada cuota: cuál es mi
pool profundo, cuál el abundante, cuál se agota rápido. Una cuota que se agota en veinte
minutos NO es un pool de respaldo: anótala como tal.

PASO 6 — Entrevista de IDENTIDAD VISUAL   (solo si este proyecto tiene interfaz)
Si no tiene UI, deja IDENTIDAD-VISUAL.md como está, pon uiDirs en [] y sáltate este paso.
Si tiene UI, es el «Momento 1» y ocurre UNA SOLA VEZ:
  a) Primero MIRA lo que ya existe: busca los colores, tipografías y radios que el proyecto
     usa hoy (globals.css, tailwind.config, los componentes). La identidad probablemente ya
     existe de facto; el trabajo es hacerla explícita, no inventar una nueva.
  b) Enséñame lo que encontraste y pregúntame: ¿lo conservamos, lo ordenamos, o lo cambiamos?
  c) Pregúntame también: 2-3 apps o webs de referencia, densidad, modo claro/oscuro/ambos,
     tres adjetivos de personalidad y uno que NUNCA debe ser, y si uso shadcn/ui.
  d) Usa el skill `ui-ux-pro-max` (paletas y pares tipográficos reales) y `frontend-design`.
     Si hay que elegir dirección, propón 3-4 DE VERDAD distintas con
     _plantillas/direccion-visual.md y muéstrame muestras: renderiza y pásame
     `orca screenshot`, o dame los valores listos para tweakcn.
  e) Sella los tokens en globals.css y en IDENTIDAD-VISUAL.md, y guarda la decisión (con las
     descartadas y su motivo) en obsidian/wiki/decisiones/.
  f) Si uso shadcn/ui, deja su MCP oficial en el .mcp.json DEL PROYECTO:
       { "mcpServers": { "shadcn": { "command": "npx", "args": ["shadcn@latest", "mcp"] } } }
  g) IMPORTANTE: el gate de tokensUI va a bloquear commits con colores crudos en uiDirs.
     Busca cuántos hay hoy (grep de #hex y bg-[ en uiDirs) y DIME EL NÚMERO antes de
     arreglar nada. Si son muchos, propónme un plan por fases en lugar de un commit gigante:
     puedo empezar con uiDirs vacío e ir activándolo carpeta por carpeta.

PASO 7 — Activar y verificar
  git config core.hooksPath .githooks
  node .brujula/generar.mjs
  node .brujula/verificar.mjs
Arregla lo que salga en rojo hasta tener TODO EN VERDE. Si se queja de ganchos
desincronizados, corre generar.mjs otra vez y vuelve a añadir los archivos al commit.
Si el gate de tokensUI saca cientos de hallazgos, PARA y vuelve al paso 6g: no empieces un
refactor visual masivo sin que yo lo apruebe.

PASO 8 — Probar los gates de verdad
No me digas que funciona: demuéstralo.
  1. Toca un archivo de código, intenta commitear sin documentar -> debe BLOQUEAR.
  2. Edita obsidian/vision.md e intenta commitear -> debe BLOQUEAR.
  3. Mete un #ff00aa en un componente de uiDirs -> debe BLOQUEAR.
  4. Deshaz las tres pruebas, haz un commit legítimo con su documentación -> debe PASAR,
     y `git status` debe quedar LIMPIO (la bitácora entra dentro del propio commit).
Enséñame la salida de las cuatro.

PASO 9 — Commit de la migración
  git add -A
  git commit -m "chore: migrar la Brujula v2.0 -> v3.0"
NO hagas push. Dime qué quedó en la rama para que yo lo revise.

Al terminar, dame un resumen de 10 líneas: qué se movió, qué se fusionó, qué decisiones tomé
yo, qué quedó pendiente y qué debería revisar a mano antes de mezclar la rama.
```

---

## 5. Checklist final de la migración

### El motor
- [ ] `.brujula/` con `config.json` relleno (proyecto, codeDirs, uiDirs, comandos reales)
- [ ] `.brujula/harnesses.json` con solo las IAs que usas
- [ ] `.githooks/` presente y `git config --get core.hooksPath` → `.githooks`
- [ ] `.gitattributes` presente (**en Windows no es opcional**: fuerza LF en los hooks)
- [ ] `.github/workflows/verificar.yml` presente
- [ ] `.gitignore` fusionado y `.gitignore.v3-nuevo` borrado

### Lo que se movió
- [ ] `.claude/plans/` vacío; los planes están en `obsidian/planes/`
- [ ] Tus subagentes de dominio están en `obsidian/agentes/`, con frontmatter en la línea 1
- [ ] `node .brujula/generar.mjs` los sincronizó a `.claude/agents/`
- [ ] Logs antiguos en `obsidian/log/archivo-v2/`, sin reformatear

### Lo que se fusionó
- [ ] `restricciones.md` tiene las secciones A, B y C **y conserva tus reglas** en la D
- [ ] `PROTOCOLO.md` es v3.0 y conserva lo específico de tu proyecto
- [ ] `tareas.md` sin «En curso» ni semáforo
- [ ] `INDICE.md` con los marcadores `BRUJULA:TABLA:*` y las filas nuevas

### Lo nuevo
- [ ] `ENRUTAMIENTO.md` con tus pools reales (y las cuotas que se agotan, marcadas como tales)
- [ ] `IDENTIDAD-VISUAL.md` con tokens reales, o `uiDirs: []` si no hay interfaz

### Que funcione de verdad
- [ ] `node .brujula/verificar.mjs` en verde
- [ ] El gate de documentación bloquea
- [ ] El gate de visión bloquea
- [ ] El gate de tokens UI bloquea
- [ ] Un commit legítimo pasa y **`git status` queda limpio**
- [ ] Nada de `git push`: la rama se queda local hasta que la revises

## 6. Si algo sale mal

| Síntoma | Causa | Arreglo |
|---|---|---|
| Los gates no corren | falta `core.hooksPath` | `git config core.hooksPath .githooks` |
| `cannot execute: required file not found` al commitear en Windows | los hooks tienen CRLF | falta `.gitattributes`; después: `git rm --cached -r . && git reset --hard` |
| «ganchos desincronizados» en bucle | editaste un generado a mano | edita `.brujula/gancho.md`, corre `generar.mjs`, y vuelve a añadir |
| El gate de tokens UI saca cientos de hallazgos | el proyecto tenía colores crudos | pon `uiDirs: []` y actívalo carpeta por carpeta |
| Un commit legítimo queda bloqueado y no entiendes por qué | — | `node .brujula/verificar.mjs --staged` a mano: el mensaje dice el gate y el arreglo |
| Necesitas pasar un gate una vez | — | `BRUJULA_SKIP=nombre git commit ...` (PowerShell: `$env:BRUJULA_SKIP="nombre"`) |

Y la salida de emergencia, para cuando algo está roto y tienes que commitear ya:

```bash
git commit --no-verify -m "..."    # úsalo sabiendo que te saltas TODO
```
