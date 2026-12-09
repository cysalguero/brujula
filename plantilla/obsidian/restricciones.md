# RESTRICCIONES CRÍTICAS — primera lectura, SIEMPRE

> **Qué es esto.** Las reglas que más duelen si se violan. TODA IA lee este archivo ANTES que
> cualquier otra cosa —antes incluso del [[INDICE]]— en toda sesión que vaya a tocar o explicar
> el proyecto. El detalle y los porqués viven en [[PROTOCOLO]] y la wiki.
>
> **Secciones A, B y C son universales:** vienen con la Brújula y no se tocan. La sección D es
> la que rellenas tú durante el bootstrap, destilando lo que de verdad duele en este proyecto.

---

## A. Calidad al 100 %, cero desperdicio

Esta es la regla que gobierna a todas las demás, y se malinterpreta fácil:

1. ✅ **SIEMPRE** gasta todo el razonamiento, el modelo, el `effort` y la lectura que la tarea
   merezca. Un diseño mediocre o un bug que se escapa cuestan infinitamente más que los tokens
   que creíste ahorrar.
2. ❌ **NUNCA** recortes profundidad de análisis, ni bajes de modelo, ni dejes de leer código
   relevante «para gastar menos». Eso no es optimizar: es entregar peor trabajo más barato.
3. ✅ **SIEMPRE** corta la **grasa muerta**, que es otra cosa: lecturas ciegas de archivos
   enteros irrelevantes, logs sin filtrar, relecturas, duplicados y ruido.

Si el código relevante son 2.000 líneas, lee las 2.000. Si son 40, lee 40 — no el archivo de 2.000.

## B. Disciplina de contexto (las 6 reglas)

Cada token que entra a la conversación se paga al escribirse en caché **y otra vez en cada turno
siguiente**. Ahí está el desperdicio real, no en pensar.

1. ✅ **SIEMPRE** `Grep` antes de `Read`. ❌ **NUNCA** leas un archivo completo para buscar algo.
2. ✅ **SIEMPRE** `Read` con `offset`/`limit` cuando ya sabes qué parte necesitas.
3. ❌ **NUNCA** releas un archivo que ya está en contexto.
4. ✅ **SIEMPRE** filtra la salida de los comandos (`--quiet`, `| tail -20`, reporteros compactos).
   ❌ **NUNCA** volques un log entero.
5. ✅ **SIEMPRE** que uses subagentes, que sea para trabajo grande **e** independiente, con un
   informe que quepa en un párrafo. Máximo 3 en paralelo.
6. ❌ **NUNCA** añadas ni quites servidores MCP a mitad de sesión, ni cambies de modelo: las
   definiciones de herramientas van al principio del prompt, así que cualquier cambio invalida
   la caché completa y la reconstruye al doble de precio.

## C. Identidad visual (si el proyecto tiene interfaz)

1. ❌ **NUNCA** escribas un color crudo en un componente: ni `#ff00aa`, ni `rgb(...)`, ni
   `bg-[#...]`, ni `text-[rgb(...)]`. ✅ **SIEMPRE** un token: `bg-primary`,
   `text-muted-foreground`, `border-border`. El gate de `pre-commit` lo bloquea.
2. ❌ **NUNCA** cambies los tokens de `globals.css` ni el `theme` de Tailwind por tu cuenta.
   Es decisión del dueño: primero se actualiza [[IDENTIDAD-VISUAL]], después el CSS, después el código.
3. ❌ **NUNCA** añadas otra librería de componentes junto a la que ya usa el proyecto
   (MUI, Chakra, Ant...) sin aprobación explícita.
4. ✅ **SIEMPRE** edita el componente vendorizado en el repo. ❌ **NUNCA** lo envuelvas en otro
   componente para taparle estilos.
5. ✅ **SIEMPRE** mira el render real antes de decir que terminaste:
   `orca screenshot --if-changed`. Una captura vale más que mil tokens de descripción.

## D. Reglas duras de {{PROYECTO}}

> Rellenar durante el bootstrap. Una regla por línea, con la ruta, el patrón o el comando
> exacto, para que sea accionable sin abrir otro documento. Si pasa de ~8 reglas, las menos
> críticas van al [[PROTOCOLO]], no aquí. **Borrar este bloque al terminar.**

1. ❌ **NUNCA** {{el anti-patrón que más ha dolido}} → ✅ **SIEMPRE** {{el patrón correcto, con ruta exacta}}.
2. ❌ **NUNCA** {{...}} → ✅ **SIEMPRE** {{...}}.
3. ❌ **NUNCA** {{feature eliminado que no debe volver}}.
4. ❌ **NUNCA** toques {{área delicada}} sin leer {{[[pagina-wiki-obligatoria]]}}.
