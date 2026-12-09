---
tipo: decision
area: identidad-visual
fecha: {{AAAA-MM-DD}}
estado: elegida
---

# Dirección visual — {{pantalla, flujo o proyecto}}

> **Cuándo se usa esta plantilla.** En el **Momento 1** (la Entrevista de Identidad Visual del
> bootstrap) y en el **Momento 2** (una pantalla o un flujo nuevo importante). El resultado va a
> `obsidian/wiki/decisiones/`.
>
> Para qué sirve: dejar el eje estético **cerrado**. Una IA solo cae en su default cuando el eje
> está libre; si la elección está registrada, no vuelve a aparecer el gradiente violeta.
>
> En el Momento 2 **no se vuelve a elegir paleta ni tipografía** —ya están en
> `IDENTIDAD-VISUAL.md`—: solo composición y jerarquía.

## El brief

**Qué es esta pantalla y cuál es su único trabajo:** {{una frase}}
**Para quién:** {{el tipo de usuario y en qué momento llega aquí}}
**Referencias humanas que dio el dueño:** {{las apps, webs o capturas concretas}}
**Densidad:** {{densa de trabajo diario / espaciosa y tranquila}}
**Personalidad:** {{tres adjetivos}} · **y nunca:** {{el adjetivo prohibido}}

## Las direcciones propuestas

> 3-4 direcciones de verdad distintas. Si dos se parecen, no son dos direcciones.
> En el Momento 2, solo las columnas de maqueta, jerarquía y firma.

### Dirección A — {{nombre con carácter}}
- **Paleta:** {{4-6 valores con nombre}}
- **Tipografía:** {{display}} + {{cuerpo}}
- **Radio y densidad:** {{...}}
- **Maqueta:** {{una frase}}
- **Elemento firma:** {{la única cosa por la que se recordaría}}
- **Por qué es de ESTE brief:** {{una línea — y si la respuesta sirve para cualquier producto, no es una dirección}}

```
┌──────────────────────────────┐
│  {{wireframe ASCII}}         │
└──────────────────────────────┘
```

### Dirección B — {{...}}
{{igual}}

### Dirección C — {{...}}
{{igual}}

## Lo que eligió el dueño

**Elegida:** {{A / B / C}}
**Por qué:** {{en palabras del dueño}}
**Qué se ajustó de la propuesta original:** {{...}}

## Las descartadas, y por qué

> No se borran. Esto es lo que evita que vuelvan a proponerse dentro de tres meses.

- **{{B}}** — descartada **porque** {{motivo}}.
- **{{C}}** — descartada **porque** {{motivo}}.

## Qué se sella en el código

- [ ] Tokens en `app/globals.css`
- [ ] Tabla de tokens de `obsidian/IDENTIDAD-VISUAL.md` actualizada
- [ ] Tipografías cargadas y en la config de Tailwind
- [ ] Elemento firma implementado
- [ ] Anti-patrones de esta decisión añadidos a `IDENTIDAD-VISUAL.md` §9
- [ ] `orca screenshot --if-changed` revisado: el render real se parece a lo elegido
