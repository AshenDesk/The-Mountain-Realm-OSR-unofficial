// Junta src/ em um único arquivo HTML (index.html), sem dependências.
const fs = require('fs');
const mods = ['world', 'data', 'engine', 'combat', 'scenes', 'npcs', 'ui'];
const head = fs.readFileSync('src/head.html', 'utf8');
const js = mods.map(m => fs.readFileSync('src/' + m + '.js', 'utf8')).join('');
/* documento completo (doctype, idioma, charset e viewport): sem isso o celular abre o jogo como página de desktop */
const marca = '<div id="app"></div>', k = head.indexOf(marca);
if (k < 0) throw new Error('src/head.html sem <div id="app">');
const html = '<!doctype html>\n<html lang="pt-BR">\n<head>\n' + head.slice(0, k) + '</head>\n<body>\n' + marca + head.slice(k + marca.length) + '<script>\n' + js + '</script>\n</body>\n</html>\n';
fs.writeFileSync('index.html', html);   // na raiz: é o que o GitHub Pages serve
console.log('index.html gerado (' + Math.round((head.length + js.length) / 1024) + ' KB)');
