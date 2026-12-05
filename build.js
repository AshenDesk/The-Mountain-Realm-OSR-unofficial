// Junta src/ em um único arquivo HTML (dist/index.html), sem dependências.
const fs = require('fs');
const mods = ['world', 'data', 'engine', 'combat', 'scenes', 'npcs', 'ui'];
const head = fs.readFileSync('src/head.html', 'utf8');
const js = mods.map(m => fs.readFileSync('src/' + m + '.js', 'utf8')).join('');
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/index.html', head + '<script>\n' + js + '</script>\n');
console.log('dist/index.html gerado (' + Math.round((head.length + js.length) / 1024) + ' KB)');
