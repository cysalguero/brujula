# Cómo instanciar LLM Wiki Brújula en un proyecto

> Objetivo: en ~15 minutos, tu proyecto tiene su vault funcionando y una IA ya hizo la
> ingesta inicial del código. La mayor parte del trabajo la hace la propia IA (paso 4).

## 1. Copiar la plantilla al proyecto destino

Desde la raíz del proyecto destino, copia el **contenido** de `plantilla/` (no la carpeta en sí).
⚠️ Incluye la carpeta `.claude/` — cuidado con los comodines que ignoran carpetas con punto.

**Windows (PowerShell):**
```powershell
Copy-Item -Recurse -Force C:\ruta\a\llm-wiki-brujula\plantilla\* .
Copy-Item -Recurse -Force C:\ruta\a\llm-wiki-brujula\plantilla\.claude .
```

**Con git (si este repo ya está en GitHub):**
```bash
npx degit cysalguero/llm-wiki-brujula/plantilla .   # degit sí copia .claude/
# o clonar y copiar (el punto final del cp incluye los dotfiles):
git clone --depth 1 https://github.com/cysalguero/llm-wiki-brujula /tmp/lwb && cp -r /tmp/lwb/plantilla/. .
```

⚠️ Si el proyecto ya tiene `CLAUDE.md`, `GEMINI.md` o `AGENTS.md`, no los pises a ciegas:
fusiona su contenido con los de la plantilla (la regla nº 1 "sigue el PROTOCOLO" debe quedar).

## 2. Ajustar el .gitignore del proyecto

Añade esta línea (la config local de Obsidian no se versiona — es por-máquina y genera ruido):

```gitignore
.obsidian/
```

## 3. Abrir el vault en Obsidian

Abre la **raíz del repo** como vault (no la subcarpeta `obsidian/`). Así los enlaces `[[...]]`
funcionan y el grafo muestra todo el proyecto. Obsidian creará su carpeta `.obsidian/` local,
que el paso 2 ya dejó fuera de git.

## 4. Bootstrap con la IA (el paso importante)

Abre tu IA principal (p. ej. Claude Code) en la raíz del proyecto y pégale este prompt:

> Este proyecto acaba de adoptar la metodología "LLM Wiki Brújula". Los archivos con
> marcadores `{{ASI}}` son plantillas por rellenar. Haz el bootstrap completo:
>
> 1. **Entrevístame** para llenar `obsidian/vision.md`: qué es el proyecto, para quién,
>    cómo quiero que se sienta, qué reglas nunca quiero romper, hacia dónde va. Redáctala
>    en mis palabras y confírmame el texto antes de guardarla.
> 2. **Lee el código real** del proyecto y con eso rellena: la tabla de áreas de
>    `obsidian/INDICE.md`, la sección "Reglas duras del stack" de `obsidian/PROTOCOLO.md`,
>    y los marcadores de `CLAUDE.md`, `GEMINI.md` y `AGENTS.md` (descripción, stack, comandos).
> 3. **Destila `obsidian/restricciones.md`**: de las reglas duras, extrae las 5-8 que más
>    duelen si se violan, en formato NUNCA/SIEMPRE, máximo ~200 tokens. Confírmame la lista.
> 4. **Ingesta inicial de la wiki**: crea `obsidian/wiki/arquitectura.md` (visión general) y
>    una página por área importante del código, usando `obsidian/_plantillas/pagina-wiki.md`
>    (con su frontmatter `archivos:` y `actualizado:`). Enlaza todo desde el INDICE.
> 5. **Subagentes**: pregúntame qué áreas del código son delicadas (donde equivocarse cuesta
>    caro). Por cada una, crea un agente desde `.claude/agents/subagente-plantilla.md` y
>    regístralo en `CLAUDE.md`. Si no hay ninguna todavía, deja la plantilla y "(ninguno todavía)".
> 6. **MCP**: pregúntame si el proyecto usa servidores MCP. Si sí, crea `.mcp.json` con todos
>    y explica en el PROTOCOLO cómo habilitar solo los necesarios por sesión; si no, omite.
> 7. Si trabajo con más de una IA, pregúntame el reparto de roles y complétalo en el
>    PROTOCOLO; si no, elimina esa sección.
> 8. Registra el bootstrap como primera entrada en `obsidian/log/AAAA-MM.md` y deja
>    `obsidian/tareas.md` con los pendientes reales que yo te diga.
> 9. Verifica que no quede ningún `{{marcador}}` sin rellenar y haz UN commit con todo.

## 5. Checklist de verificación

- [ ] `grep -r "{{" obsidian/ .claude/ CLAUDE.md GEMINI.md AGENTS.md` no devuelve nada
      (salvo `subagente-plantilla.md`, que conserva sus marcadores a propósito).
- [ ] `restricciones.md` tiene 5-8 reglas NUNCA/SIEMPRE y cabe en ~200 tokens.
- [ ] `INDICE.md` tiene una fila por área real del código, cada una enlazando a una página wiki existente.
- [ ] `vision.md` está en palabras del dueño y el dueño la aprobó.
- [ ] Cada subagente creado está registrado en `CLAUDE.md`.
- [ ] `.obsidian/` está en el `.gitignore`.
- [ ] Existe la primera entrada del log y el primer commit incluye código de docs junto.
- [ ] Prueba de fuego: pide a la IA un cambio pequeño y verifica que (a) lee restricciones y
      el INDICE antes, (b) se anota en `tareas.md`, y (c) actualiza wiki + log antes del commit.

## 6. Después: mantener la brújula alineada

- Mejora metodológica descubierta en el proyecto → copiarla a este repo plantilla y commitear.
- `historico/` empieza vacío: ahí irán los planes/changelogs que queden obsoletos con el tiempo.
- El rito de cierre ("cierra la sesión") aplica desde el día 1 — no dejes morir decisiones en el `/clear`.
