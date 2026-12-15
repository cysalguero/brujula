#!/usr/bin/env node
// Brujula - verificador. Cero dependencias npm. Windows y POSIX.
// La version es unica y vive en .brujula/VERSION; no se repite en ningun otro sitio.
//
//   node .brujula/verificar.mjs --staged          pre-commit (lo que esta en el indice)
//   node .brujula/verificar.mjs --mensaje <file>  commit-msg (gate de documentacion)
//   node .brujula/verificar.mjs --ci              CI, arbol completo
//   node .brujula/verificar.mjs                   revision local completa
//
// Variables de escape:
//   BRUJULA_ALLOW_VISION=1   autoriza editar obsidian/vision.md
//   BRUJULA_SKIP=gate1,gate2 salta gates por nombre (ganchos,vision,documentacion,secretos,tokensUI,comandos)

import { readFileSync, existsSync, statSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const MODO = args.includes('--staged') ? 'staged' : args.includes('--ci') ? 'ci' : args.includes('--mensaje') ? 'mensaje' : 'local';
const ARCHIVO_MENSAJE = MODO === 'mensaje' ? args[args.indexOf('--mensaje') + 1] : null;
const SALTAR = new Set((process.env.BRUJULA_SKIP || '').split(',').map((s) => s.trim()).filter(Boolean));

/** Fuente unica de la version. Subir de version = editar .brujula/VERSION y nada mas. */
const VERSION = (() => {
  try { return readFileSync(join(RAIZ, '.brujula/VERSION'), 'utf8').trim() || '?'; }
  catch { return '?'; }
})();

const config = JSON.parse(readFileSync(join(RAIZ, '.brujula/config.json'), 'utf8'));
const gates = config.gates || {};
const codeDirs = config.codeDirs || [];
const uiDirs = config.uiDirs || [];
const docDirs = config.docDirs || ['obsidian'];
const exentos = config.prefijosExentos || ['chore:', 'docs:', 'style:', 'test:'];

const errores = [];
const avisos = [];
const hechos = [];

const norm = (f) => f.replace(/\\/g, '/');
const bajo = (f, dirs) => dirs.some((d) => norm(f) === norm(d) || norm(f).startsWith(norm(d).replace(/\/$/, '') + '/'));
const activo = (g) => gates[g] !== false && !SALTAR.has(g);

function git(...a) {
  const r = spawnSync('git', a, { cwd: RAIZ, encoding: 'utf8' });
  return r.status === 0 ? (r.stdout || '').trim() : '';
}

// -------------------------------------------------------------- archivos a revisar

function archivosStaged() {
  const s = git('diff', '--cached', '--name-only', '--diff-filter=ACMR');
  return s ? s.split('\n').map(norm).filter(Boolean) : [];
}

function archivosArbol() {
  const s = git('ls-files');
  return s ? s.split('\n').map(norm).filter(Boolean) : [];
}

const archivos = MODO === 'staged' || MODO === 'mensaje' ? archivosStaged() : archivosArbol();

/** Contenido de un archivo: la version del indice en --staged, del disco en el resto. */
function contenido(f) {
  try {
    if (MODO === 'staged') {
      const r = spawnSync('git', ['show', `:${f}`], { cwd: RAIZ, encoding: 'buffer', maxBuffer: 20 * 1024 * 1024 });
      if (r.status !== 0) return null;
      const b = r.stdout;
      if (b.includes(0)) return null; // binario
      return b.toString('utf8');
    }
    const ruta = join(RAIZ, f);
    if (!existsSync(ruta) || statSync(ruta).size > 2 * 1024 * 1024) return null;
    const b = readFileSync(ruta);
    if (b.includes(0)) return null;
    return b.toString('utf8');
  } catch { return null; }
}

// ============================================================== GATE: ganchos

if (activo('ganchos') && MODO !== 'mensaje') {
  const r = spawnSync(process.execPath, [join(RAIZ, '.brujula/generar.mjs'), '--check'], { cwd: RAIZ, encoding: 'utf8' });
  if (r.status !== 0) {
    errores.push({
      gate: 'ganchos',
      que: 'Los archivos generados estan desincronizados con .brujula/',
      detalle: (r.stderr || r.stdout || '').trim(),
      arreglo: 'node .brujula/generar.mjs   (y vuelve a anadir los archivos al commit)',
    });
  } else hechos.push('ganchos sincronizados');
}

// ============================================================== GATE: vision

if (activo('vision') && MODO === 'staged') {
  // Solo MODIFICACION, no creacion: el commit de bootstrap crea vision.md por primera vez
  // y eso no es una reescritura. Lo que se protege es que una IA cambie lo que ya escribio el dueno.
  const mods = git('diff', '--cached', '--name-only', '--diff-filter=M');
  const tocados = (mods ? mods.split('\n').map(norm) : []).filter((f) => /(^|\/)obsidian\/vision\.md$/.test(f));
  if (tocados.length && !process.env.BRUJULA_ALLOW_VISION) {
    errores.push({
      gate: 'vision',
      que: 'obsidian/vision.md lo mantiene el dueno, no las IAs',
      detalle: 'Modificado: ' + tocados.join(', '),
      arreglo: 'Si el dueno aprobo el cambio:  BRUJULA_ALLOW_VISION=1 git commit ...\n'
        + '    En PowerShell:  $env:BRUJULA_ALLOW_VISION=1; git commit ...\n'
        + '    Si no lo aprobo:  git restore --staged --worktree obsidian/vision.md',
    });
  } else if (tocados.length) avisos.push('obsidian/vision.md modificado con BRUJULA_ALLOW_VISION=1');
}

// ============================================================== GATE: documentacion

if (activo('documentacion') && MODO === 'mensaje') {
  let mensaje = '';
  try { mensaje = readFileSync(ARCHIVO_MENSAJE, 'utf8'); } catch { }
  const asunto = (mensaje.split('\n').find((l) => l.trim() && !l.startsWith('#')) || '').trim();

  const esExento = exentos.some((pre) => asunto.toLowerCase().startsWith(pre.toLowerCase()));
  const tocaCodigo = archivos.filter((f) => bajo(f, codeDirs));
  // La bitacora la escribe el hook: NO cuenta como documentacion.
  const documenta = archivos.filter((f) => bajo(f, docDirs) && !/(^|\/)obsidian\/log\//.test(f));

  if (tocaCodigo.length && !documenta.length && !esExento) {
    errores.push({
      gate: 'documentacion',
      que: `Este commit toca codigo (${tocaCodigo.length} archivo(s)) y no documenta nada en ${docDirs.join('/, ')}/`,
      detalle: 'Codigo: ' + tocaCodigo.slice(0, 6).join(', ') + (tocaCodigo.length > 6 ? ` (+${tocaCodigo.length - 6})` : ''),
      arreglo: '- Tomaste una decision de diseno?  -> obsidian/wiki/decisiones/\n'
        + '    - Descubriste una trampa o un fallo?  -> obsidian/wiki/errores/\n'
        + '    - Cambio como funciona algo?          -> actualiza la pagina en obsidian/wiki/\n'
        + `    - Es de verdad trivial?               -> usa un prefijo exento: ${exentos.join(' ')}`,
    });
  } else if (tocaCodigo.length && esExento) avisos.push(`gate de documentacion exento por el prefijo del mensaje`);
  else if (tocaCodigo.length) hechos.push(`documentacion presente (${documenta.length} archivo(s) en obsidian/)`);
}

// ============================================================== GATE: secretos

const PATRONES_SECRETO = [
  [/\bsk-ant-[A-Za-z0-9_-]{20,}/, 'clave de Anthropic'],
  [/\bsk-(?:proj-)?[A-Za-z0-9]{32,}/, 'clave de OpenAI'],
  [/\b(?:ghp|gho|ghs|ghu)_[A-Za-z0-9]{36,}/, 'token de GitHub'],
  [/\bgithub_pat_[A-Za-z0-9_]{40,}/, 'token de GitHub (fine-grained)'],
  [/\bAKIA[0-9A-Z]{16}\b/, 'clave de acceso de AWS'],
  [/\bxox[baprs]-[A-Za-z0-9-]{20,}/, 'token de Slack'],
  [/-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/, 'clave privada'],
  [/\bAIza[0-9A-Za-z_-]{35}\b/, 'clave de API de Google'],
  [/\bsk_live_[A-Za-z0-9]{20,}/, 'clave secreta de Stripe (live)'],
  [/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/, 'JWT'],
];
// Marcadores que indican que NO es un secreto real.
const NO_ES_SECRETO = /\$\{|process\.env|import\.meta\.env|\{\{|<[A-Z_]+>|tu-|your-|example|ejemplo|placeholder|REDACTED|xxxx|\.\.\./i;

if (activo('secretos') && MODO !== 'mensaje') {
  for (const f of archivos) {
    if (/(^|\/)(package-lock\.json|pnpm-lock\.yaml|yarn\.lock)$/.test(f)) continue;
    const txt = contenido(f);
    if (!txt) continue;
    const lineas = txt.split('\n');
    for (let i = 0; i < lineas.length; i++) {
      const L = lineas[i];
      if (L.length > 2000) continue;
      if (/brujula-ok/.test(L)) continue;
      for (const [re, nombre] of PATRONES_SECRETO) {
        const m = L.match(re);
        if (m && !NO_ES_SECRETO.test(m[0])) {
          errores.push({
            gate: 'secretos',
            que: `Posible ${nombre} en el codigo`,
            detalle: `${f}:${i + 1}  ->  ${m[0].slice(0, 12)}...`,
            arreglo: 'Saca el secreto a una variable de entorno y rota la credencial expuesta.\n'
              + '    Si es un ejemplo y no un secreto real, anade  brujula-ok  en un comentario de esa linea.',
          });
          break;
        }
      }
    }
  }
  if (!errores.some((e) => e.gate === 'secretos')) hechos.push(`sin secretos obvios (${archivos.length} archivo(s))`);
}

// ============================================================== GATE: tokens UI

const UTILIDADES_COLOR = 'bg|text|border|ring|fill|stroke|from|via|to|shadow|outline|decoration|accent|caret|divide|placeholder';
const RE_HEX = /#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/;
const RE_ARBITRARIO = new RegExp(`\\b(?:${UTILIDADES_COLOR})-\\[(?:#|rgb|hsl|oklch|color)`, 'i');
const RE_FUNCION = /\b(?:rgba?|hsla?)\(\s*\d/;
const ARCHIVOS_DE_TOKENS = /(^|\/)(globals|tokens|theme|variables)\.(css|scss)$/;

if (activo('tokensUI') && uiDirs.length && MODO !== 'mensaje') {
  let revisados = 0;
  for (const f of archivos) {
    if (!bajo(f, uiDirs)) continue;
    if (!/\.(tsx|jsx|ts|js|css|scss|vue|svelte|astro)$/.test(f)) continue;
    if (ARCHIVOS_DE_TOKENS.test(f)) continue; // aqui los colores crudos SI van
    const txt = contenido(f);
    if (!txt) continue;
    revisados++;
    const lineas = txt.split('\n');
    for (let i = 0; i < lineas.length; i++) {
      const L = lineas[i];
      if (/brujula-ok/.test(L)) continue;
      const hit = L.match(RE_HEX) || L.match(RE_ARBITRARIO) || L.match(RE_FUNCION);
      if (hit) {
        errores.push({
          gate: 'tokensUI',
          que: 'Color crudo en un componente: la identidad visual se rompe asi',
          detalle: `${f}:${i + 1}  ->  ${L.trim().slice(0, 90)}`,
          arreglo: 'Usa un token:  bg-primary, text-muted-foreground, border-border...\n'
            + '    Si el color falta en la paleta, es decision del dueno: se anade primero a\n'
            + '    globals.css y a obsidian/IDENTIDAD-VISUAL.md, y despues se usa.\n'
            + '    Excepcion legitima y puntual: anade  brujula-ok  en un comentario de la linea.',
        });
      }
    }
  }
  if (revisados && !errores.some((e) => e.gate === 'tokensUI')) hechos.push(`tokens UI limpios (${revisados} archivo(s))`);
}

// ============================================================== GATE: comandos

if (activo('comandos') && MODO !== 'mensaje') {
  const orden = ['typecheck', 'lint', 'test', 'build'];
  for (const nombre of orden) {
    const cmd = (config.comandos || {})[nombre];
    if (!cmd || !cmd.trim()) continue;
    // En pre-commit se corre lo rapido; build queda para CI y revision local.
    if (MODO === 'staged' && nombre === 'build') { avisos.push('build omitido en pre-commit (corre en CI)'); continue; }
    process.stdout.write(`\n  > ${nombre}: ${cmd}\n`);
    const r = spawnSync(cmd, { cwd: RAIZ, shell: true, stdio: 'inherit' });
    if (r.status !== 0) {
      errores.push({ gate: 'comandos', que: `Fallo "${nombre}"`, detalle: cmd, arreglo: 'Arregla lo que reporto el comando de arriba.' });
      break; // no sigas encadenando fallos
    }
    hechos.push(`${nombre} en verde`);
  }
}

// ============================================================== informe

const etiqueta = { staged: 'pre-commit', mensaje: 'commit-msg', ci: 'CI', local: 'local' }[MODO];
console.log(`\nBrujula v${VERSION} - verificacion (${etiqueta}) - ${archivos.length} archivo(s)`);

if (hechos.length) for (const h of hechos) console.log(`  ok    ${h}`);
if (avisos.length) for (const a of avisos) console.log(`  nota  ${a}`);

if (!errores.length) {
  console.log('\n  Todo en verde.\n');
  process.exit(0);
}

console.error(`\n  BLOQUEADO - ${errores.length} problema(s):\n`);
for (const e of errores) {
  console.error(`  [${e.gate}] ${e.que}`);
  if (e.detalle) console.error(`    ${e.detalle}`);
  if (e.arreglo) console.error(`    arreglo: ${e.arreglo}`);
  console.error('');
}
console.error('  Para saltar un gate puntualmente:  BRUJULA_SKIP=' + [...new Set(errores.map((e) => e.gate))].join(',') + ' git commit ...');
console.error('  Usalo solo si sabes por que lo haces.\n');
process.exit(1);
