# Cómo instanciar LLM Wiki Brújula en un proyecto

> Objetivo: en ~15 minutos, tu proyecto tiene su vault funcionando y una IA ya hizo la
> ingesta inicial del código. La mayor parte del trabajo la hace la propia IA (paso 4).

## 1. Copiar la plantilla al proyecto destino

Desde la raíz del proyecto destino, copia el **contenido** de `plantilla/` (no la carpeta en sí):

**Windows (PowerShell):**
```powershell
Copy-Item -Recurse -Force C:\ruta\a\llm-wiki-brujula\plantilla\* .
```

**Con git (si este repo ya está en GitHub):**
```bash
npx degit TU_USUARIO/llm-wiki-brujula/plantilla .
# o clonar y copiar:
git clone --depth 1 https://github.com/TU_USUARIO/llm-wiki-brujula /tmp/lwb && cp -r /tmp/lwb/plantilla/* .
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
> 3. **Ingesta inicial de la wiki**: crea `obsidian/wiki/arquitectura.md` (visión general) y
>    una página por área importante del código, usando `obsidian/_plantillas/pagina-wiki.md`
>    (con su frontmatter `archivos:` y `actualizado:`). Enlaza todo desde el INDICE.
> 4. Si trabajo con más de una IA, pregúntame el reparto de roles y complétalo en el
>    PROTOCOLO; si no, elimina esa sección.
> 5. Registra el bootstrap como primera entrada en `obsidian/log/AAAA-MM.md` y deja
>    `obsidian/tareas.md` con los pendientes reales que yo te diga.
> 6. Verifica que no quede ningún `{{marcador}}` sin rellenar y haz UN commit con todo.

## 5. Checklist de verificación

- [ ] `grep -r "{{" obsidian/ CLAUDE.md GEMINI.md AGENTS.md` no devuelve nada.
- [ ] `INDICE.md` tiene una fila por área real del código, cada una enlazando a una página wiki existente.
- [ ] `vision.md` está en palabras del dueño y el dueño la aprobó.
- [ ] `.obsidian/` está en el `.gitignore`.
- [ ] Existe la primera entrada del log y el primer commit incluye código de docs junto.
- [ ] Prueba de fuego: pide a la IA un cambio pequeño y verifica que (a) lee el INDICE antes,
      (b) se anota en `tareas.md`, y (c) actualiza wiki + log antes del commit.

## 6. Después: mantener la brújula alineada

- Mejora metodológica descubierta en el proyecto → copiarla a este repo plantilla y commitear.
- `historico/` empieza vacío: ahí irán los planes/changelogs que queden obsoletos con el tiempo.
- El rito de cierre ("cierra la sesión") aplica desde el día 1 — no dejes morir decisiones en el `/clear`.
