#!/usr/bin/env node
/* Gera docs/REGRAS.md a partir do capítulo de Regras do jogo (src/ui.js), com as tabelas
   de ancestralidades, classes e magias lidas de src/data.js. Uso: node tools/regras_md.js */
const fs = require('fs'), path = require('path'), vm = require('vm');
const raiz = path.join(__dirname, '..');
const ler = f => fs.readFileSync(path.join(raiz, 'src', f), 'utf8');
const ui = ler('ui.js');
const i = ui.indexOf('/* ---------- Regras: guia'), j = ui.indexOf('function vRegras');
if (i < 0 || j < 0) throw new Error('bloco de Regras não encontrado em src/ui.js');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const ctx = { esc, console };
vm.createContext(ctx);
vm.runInContext(ler('data.js') + '\n' + ui.slice(i, j) + '\nthis.CAPS = REGRAS_CAPS.map(([id, t, f]) => [id, t, f()]); this.VERSAO = VERSAO;', ctx);

const ent = s => s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ');
const inline = h => ent(h
  .replace(/<br\s*\/?>/g, ' · ').replace(/<\/?small>/g, '')
  .replace(/<b>(.*?)<\/b>/g, '**$1**').replace(/<i>(.*?)<\/i>/g, '*$1*')
  .replace(/<span class="code">(.*?)<\/span>/g, '`$1`').replace(/<code>(.*?)<\/code>/g, '`$1`')
  .replace(/<[^>]+>/g, '')).replace(/\s+/g, ' ').trim();
function tabela(h) {
  const linhas = [...h.matchAll(/<tr>(.*?)<\/tr>/gs)].map(m => [...m[1].matchAll(/<t[hd][^>]*>(.*?)<\/t[hd]>/gs)].map(c => inline(c[1].replace(/<ul class="rl rl-t">(.*?)<\/ul>/gs, (_, u) => [...u.matchAll(/<li>(.*?)<\/li>/g)].map(x => x[1]).join(' ')).replace(/\|/g, '\\|'))));
  if (!linhas.length) return '';
  const n = linhas[0].length;
  return '\n' + ['| ' + linhas[0].join(' | ') + ' |', '|' + ' --- |'.repeat(n), ...linhas.slice(1).map(l => '| ' + l.join(' | ') + ' |')].join('\n') + '\n';
}
function paraMd(h) {
  let out = '';
  const re = /<div class="tabwrap">(.*?)<\/div>|<h4>(.*?)<\/h4>|<ul class="rl">(.*?)<\/ul>|<p class="nota">(.*?)<\/p>|<p>(.*?)<\/p>|<div class="gap"[^>]*><\/div>/gs;
  for (const m of h.matchAll(re)) {
    if (m[1] !== undefined) out += tabela(m[1]) + '\n';
    else if (m[2] !== undefined) out += '\n#### ' + inline(m[2]) + '\n\n';
    else if (m[3] !== undefined) out += [...m[3].matchAll(/<li>(.*?)<\/li>/gs)].map(x => '- ' + inline(x[1])).join('\n') + '\n\n';
    else if (m[4] !== undefined) out += '> ' + inline(m[4]) + '\n\n';
    else if (m[5] !== undefined) out += inline(m[5]) + '\n\n';
    else out += '<br>\n\n';
  }
  return out.replace(/\n{3,}/g, '\n\n');
}
const caps = ctx.CAPS.map(([id, t, h], k) => ({ id, titulo: (k + 1) + '. ' + t, md: paraMd(h) }));
const doc = '# Regras do Mountain Realm RPG\n\n> Versão ' + ctx.VERSAO + ' · gerado de `src/ui.js` por `tools/regras_md.js`. É o mesmo guia da aba **Regras** dentro do jogo.\n\n## Índice\n\n' +
  caps.map(c => '- [' + c.titulo + '](#' + c.titulo.toLowerCase().replace(/[^\p{L}\p{N} -]/gu, '').replace(/ /g, '-') + ')').join('\n') + '\n\n' +
  caps.map(c => '## ' + c.titulo + '\n\n' + c.md).join('\n');
fs.mkdirSync(path.join(raiz, 'docs'), { recursive: true });
fs.writeFileSync(path.join(raiz, 'docs', 'REGRAS.md'), doc);
/* README: insere os capítulos entre os marcadores, cada um recolhido em <details> */
const rd = path.join(raiz, 'README.md');
if (fs.existsSync(rd)) {
  const r = fs.readFileSync(rd, 'utf8'), a = '<!-- REGRAS:INICIO -->', b = '<!-- REGRAS:FIM -->';
  if (r.includes(a) && r.includes(b)) {
    const bloco = caps.map(c => '<details>\n<summary><b>' + c.titulo + '</b></summary>\n\n' + c.md.trim() + '\n\n</details>').join('\n\n');
    fs.writeFileSync(rd, r.slice(0, r.indexOf(a) + a.length) + '\n\n' + bloco + '\n\n' + r.slice(r.indexOf(b)));
  }
}
console.log('docs/REGRAS.md gerado com ' + caps.length + ' capítulos (v' + ctx.VERSAO + ')');
