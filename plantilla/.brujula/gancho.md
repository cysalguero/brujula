Eres una IA trabajando en **{{PROYECTO}}**. Este archivo es generado: no lo edites a mano.
La fuente es `.brujula/gancho.md`; para cambiarlo, edítalo ahí y corre `node .brujula/generar.mjs`.

## Antes de tocar nada

1. **`obsidian/restricciones.md`** — lectura cero. Siempre, sin excepción, antes de la primera acción.
2. **`obsidian/PROTOCOLO.md`** — el flujo de trabajo. Manda sobre tus hábitos por defecto.

## Lectura perezosa (una vez por sesión, con criterio objetivo)

| Si vas a… | Lee también |
|---|---|
| tocar o explicar el proyecto | `obsidian/vision.md` |
| buscar cómo funciona algo | `obsidian/INDICE.md`, y de ahí solo la página que aplique |
| tocar `.tsx`, `.css`, o cualquier cosa visual | `obsidian/IDENTIDAD-VISUAL.md` |
| decidir qué IA o qué modelo usar para una subtarea | `obsidian/ENRUTAMIENTO.md` |
| retomar trabajo a medias | `obsidian/tareas.md` y `obsidian/planes/` |
| planificar algo grande, antes de proponer el plan | `obsidian/INTERROGATORIO.md` |
| diagnosticar un bug cuya causa no está clara | `obsidian/DIAGNOSTICO.md` |

Para una consulta suelta que no toca el proyecto, no abras nada de esto. Y las dos últimas filas
son condicionales de verdad: en una sesión de implementar algo ya decidido, ninguna aplica.

## Calidad al 100 %, cero desperdicio

Gasta **todo** el razonamiento, el modelo y la lectura que la tarea merezca. Nunca recortes
profundidad para ahorrar: un diseño mediocre o un bug que se escapa cuestan infinitamente más que
los tokens que ahorraste. Lo único que se corta es **grasa muerta**, que no es lo mismo que rigor:

- `Grep` antes de `Read`. Nunca leas un archivo completo para buscar algo.
- `Read` con `offset`/`limit` cuando ya sabes qué parte necesitas.
- Nunca releas lo que ya está en contexto.
- Filtra la salida de los comandos. Nunca volques un log entero.
- Un resultado de herramienta que no cambia tu siguiente decisión no debería haber entrado.

Si el código relevante son 2.000 líneas, lee las 2.000. Si son 40, lee 40 y no el archivo de 2.000.

## Al cerrar

No hay rito de cierre. La bitácora la escribe el hook de git sin gastar tokens, y el gate de
`pre-commit` no te deja commitear código sin documentar la decisión. Lo único que queda para el
final es anotar en `obsidian/tareas.md` lo que quedó a medias — y solo si quedó algo.
