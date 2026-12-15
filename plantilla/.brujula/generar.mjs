#!/usr/bin/env node
// Brujula - generador de ganchos, agentes e indice.
// Cero dependencias npm. Funciona igual en Windows y POSIX.
// La version es unica y vive en .brujula/VERSION; no se repite en ningun otro sitio.
//
//   node .brujula/generar.mjs            genera y escribe
//   node .brujula/generar.mjs --check    no escribe; sale 1 si algo esta desincronizado

import { readFileSync, writeFileSync, readdirSync, mkdirSync, existsSync, rmSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SOLO_CHECK = process.argv.includes('--check');
const AVISO = 'ARCHIVO GENERADO por .brujula/generar.mjs - no editar a mano.';

/** Fuente unica de la version. Subir de version = editar .brujula/VERSION y nada mas. */
function version() {
  try { return readFileSync(join(RAIZ, '.brujula/VERSION'), 'utf8').trim() || '?'; }
  catch { return '?'; }
}
const VERSION = version();

const p = (...x) => join(RAIZ, ...x);
const leer = (f) => readFileSync(f, 'utf8');
const existe = (f) => existsSync(f);
const nl = (s) => s.replace(/\r\n/g, '\n');

let desincronizados = [];
let escritos = [];

/** Escribe solo si el contenido cambia. Compara normalizando saltos de linea. */
function escribir(ruta, contenido) {
  const rel = ruta.slice(RAIZ.length + 1).replace(/\\/g, '/');
  const nuevo = nl(contenido);
  if (existe(ruta) && nl(leer(ruta)) === nuevo) return;
  if (SOLO_CHECK) { desincronizados.push(rel); return; }
  mkdirSync(dirname(ruta), { recursive: true });
  writeFileSync(ruta, nuevo, 'utf8');
  escritos.push(rel);
}

// ---------------------------------------------------------------- configuracion

const harnesses = JSON.parse(leer(p('.brujula/harnesses.json')));
const config = JSON.parse(leer(p('.brujula/config.json')));
const gancho = nl(leer(p('.brujula/gancho.md')));
const proyecto = config.proyecto || '{{PROYECTO}}';
const modoPlantilla = /\{\{[A-Z_]+\}\}/.test(proyecto);

// ---------------------------------------------------------------- 1. ganchos

const activos = harnesses.activos || [];
const archivosGancho = new Map(); // archivo -> [ids de harness]

for (const id of activos) {
  const h = harnesses.catalogo?.[id];
  if (!h) { console.error(`  ! harness desconocido en "activos": ${id}`); continue; }
  if (!archivosGancho.has(h.archivo)) archivosGancho.set(h.archivo, []);
  archivosGancho.get(h.archivo).push(id);
}

for (const [archivo, ids] of archivosGancho) {
  const nombres = ids.map((i) => harnesses.catalogo[i].nombre).join(' · ');
  const quien = ids.map((i) => harnesses.catalogo[i].usadoPor).join(' · ');
  const cuerpo = [
    `<!-- ${AVISO} -->`,
    `<!-- harness: ${nombres} -->`,
    '',
    gancho.replace(/\{\{PROYECTO\}\}/g, proyecto),
    '',
    '---',
    '',
    `<sub>Gancho para **${nombres}** (${quien}). Generado desde \`.brujula/gancho.md\`.</sub>`,
    '',
  ].join('\n');
  escribir(p(archivo), cuerpo);
}

// ---------------------------------------------------------------- 2. agentes

const dirAgentes = p('obsidian/agentes');
const agentes = existe(dirAgentes)
  ? readdirSync(dirAgentes).filter((f) => f.endsWith('.md') && f !== 'LEEME.md')
  : [];

for (const id of activos) {
  const destinoRel = harnesses.catalogo?.[id]?.agentesEn;
  if (!destinoRel) continue;
  const destino = p(destinoRel);

  // Limpia los sincronizados que ya no existen en el origen, sin tocar nada ajeno.
  if (existe(destino)) {
    for (const f of readdirSync(destino)) {
      if (!f.endsWith('.md')) continue;
      const esNuestro = nl(leer(join(destino, f))).includes(AVISO);
      if (esNuestro && !agentes.includes(f)) {
        if (SOLO_CHECK) desincronizados.push(`${destinoRel}/${f} (sobrante)`);
        else { rmSync(join(destino, f)); escritos.push(`${destinoRel}/${f} (borrado)`); }
      }
    }
  }

  for (const f of agentes) {
    const src = nl(leer(join(dirAgentes, f))).replace(/\{\{PROYECTO\}\}/g, proyecto);
    // El aviso va DESPUES del frontmatter: Claude Code exige que `---` sea la linea 1.
    const m = src.match(/^---\n[\s\S]*?\n---\n/);
    const salida = m
      ? `${m[0]}\n<!-- ${AVISO} Fuente: obsidian/agentes/${f} -->\n${src.slice(m[0].length)}`
      : `<!-- ${AVISO} Fuente: obsidian/agentes/${f} -->\n\n${src}`;
    escribir(join(destino, f), salida);
  }
}

// ---------------------------------------------------------------- 3. indice

const INI = '<!-- BRUJULA:TABLA:INICIO -->';
const FIN = '<!-- BRUJULA:TABLA:FIN -->';
const rutaIndice = p('obsidian/INDICE.md');

if (existe(rutaIndice)) {
  const indice = nl(leer(rutaIndice));
  const iIni = indice.indexOf(INI);
  const iFin = indice.indexOf(FIN);

  if (iIni !== -1 && iFin > iIni) {
    const dirWiki = p('obsidian/wiki');
    const paginas = [];

    if (existe(dirWiki)) {
      for (const f of readdirSync(dirWiki)) {
        if (!f.endsWith('.md') || f === 'LEEME.md') continue;
        const txt = nl(leer(join(dirWiki, f)));
        const fm = txt.match(/^---\n([\s\S]*?)\n---/);
        if (!fm) continue;
        const campo = (k) => (fm[1].match(new RegExp(`^${k}:\\s*(.+)$`, 'm')) || [])[1]?.trim() || '';
        const titulo = campo('titulo') || f.replace(/\.md$/, '');
        const archivos = campo('archivos').replace(/^\[|\]$/g, '').trim();
        // Una pagina a medio rellenar no entra al indice.
        if (/\{\{.+\}\}/.test(titulo + archivos)) continue;
        paginas.push({
          enlace: `[[${f.replace(/\.md$/, '')}]]`,
          titulo,
          archivos: archivos ? archivos.split(',').map((s) => `\`${s.trim().replace(/^["']|["']$/g, '')}\``).join(' · ') : '—',
          actualizado: campo('actualizado') || '—',
        });
      }
    }

    paginas.sort((a, b) => a.titulo.localeCompare(b.titulo, 'es'));

    const tabla = paginas.length
      ? [
          '| Página | De qué trata | Archivos que cubre | Actualizado |',
          '|---|---|---|---|',
          ...paginas.map((x) => `| ${x.enlace} | ${x.titulo} | ${x.archivos} | ${x.actualizado} |`),
        ].join('\n')
      : modoPlantilla
        ? '_(Sin páginas todavía. Se llena sola con `node .brujula/generar.mjs` en cuanto exista la primera página en `obsidian/wiki/` con frontmatter completo.)_'
        : '_(Sin páginas de wiki todavía.)_';

    escribir(rutaIndice, indice.slice(0, iIni + INI.length) + '\n\n' + tabla + '\n\n' + indice.slice(iFin));
  }
}

// ---------------------------------------------------------------- informe

if (SOLO_CHECK) {
  if (desincronizados.length) {
    console.error('Archivos generados desincronizados:');
    for (const f of desincronizados) console.error(`  - ${f}`);
    console.error('\nCorre:  node .brujula/generar.mjs');
    process.exit(1);
  }
  console.log('Ganchos, agentes e indice estan sincronizados.');
  process.exit(0);
}

console.log(`Brujula v${VERSION}: generado para [${activos.join(', ')}]`);
console.log(`  ganchos: ${[...archivosGancho.keys()].join(', ')}`);
console.log(`  agentes: ${agentes.length} en obsidian/agentes/`);
if (escritos.length) { console.log('  escritos:'); for (const f of escritos) console.log(`    - ${f}`); }
else console.log('  sin cambios (todo estaba al dia)');
