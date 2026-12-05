// Junta src/ em um único arquivo HTML (index.html), sem dependências.
const fs = require('fs');
const mods = ['world', 'data', 'engine', 'combat', 'scenes', 'npcs', 'ui'];
const head = fs.readFileSync('src/head.html', 'utf8');
const js = mods.map(m => fs.readFileSync('src/' + m + '.js', 'utf8')).join('');
const html = head + '<script>\n' + js + '</script>\n';
fs.writeFileSync('index.html', html);   // na raiz: é o que o GitHub Pages serve
console.log('index.html gerado (' + Math.round((head.length + js.length) / 1024) + ' KB)');
