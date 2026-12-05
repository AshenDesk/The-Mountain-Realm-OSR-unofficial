# Mountain Realm RPG

<https://ashendesk.github.io/The-Mountain-Realm-OSR-unofficial-/>

> **Versão 1.0.0** · uma única quest · português do Brasil
> Publisher: **AshenDesk** · Código do jogo: **Bandeirinha** · Licença do código: **MIT**

RPG de mesa **solo** para jogar no navegador, em um único arquivo HTML, inspirado na série de discos *Mountain Realm*. Cada disco é uma região, cada faixa é um lugar. Você cria um personagem, atravessa oito regiões, desce ao **Chamado Profundo** (uma mega masmorra gerada ao acaso) e leva a **Coroa do Príncipe** de volta ao Reino Caído.

> **Obra não oficial, sem fins lucrativos.** Este jogo **não é um produto oficial** de Dungeons & Dragons nem de Shadowdark RPG, e não tem vínculo com Cryo Crypt, Simon Heath, Tales Under the Oak, Wizards of the Coast ou The Arcane Library. Veja [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) e [CREDITS.md](CREDITS.md).

## Como jogar
Abra `dist/index.html` em qualquer navegador moderno (ou publique a pasta `dist/` no GitHub Pages). O progresso é salvo no próprio navegador (`localStorage`). A morte é permanente.

A aba **Regras**, dentro do jogo, é um guia completo com índice por capítulos.

## Mecânica em uma frase
d20 + modificador contra uma CD, ataques contra a CA, luz que se gasta em tempo real (tochas, lamparinas, Luz Fria), tesouro que vale XP, morte séria e uma melhoria à escolha a cada nível: o esqueleto do D&D clássico e da tradição OSR, com o ritmo de Shadowdark e regras originais para Mountain Realm.

## Console e builds de teste
`tools/mr_console.js` (também embutido no guia "Console do Mountain Realm") cola-se no console do navegador e expõe `MR`. Exemplos:

```js
MR.builds()                                   // lista as builds prontas
MR.criar('guerreiro', 'muralha', {nivel: 4, prof: 2, tochas: 8, oleo: 6, lamparinas: 2, ouro: 300})
MR.iluminacao({tochas: 10, oleo: 5, lamparinas: 3, pederneira: 4})
```

Opções de luz na montagem:

| Opção | Efeito |
|---|---|
| `tochas` | quantidade de tochas na mochila |
| `oleo` | frascos de óleo (combustível das lamparinas) |
| `lamparinas` | **quantidade de lamparinas** (0 não leva nenhuma; cada chama acesa usa uma lamparina) |
| `lamparina: true` | atalho antigo: leva 1 lamparina |
| `pederneira` | quantidade de pederneiras (0 tira todas) |

Se `lamparinas` não for informada e houver óleo, a build leva 1 lamparina. O guia do console tem um montador com campos para tudo isso.

## Desenvolvimento
Sem dependências além do Node.js (só para montar o arquivo final).

```bash
node build.js        # junta src/*.js e src/head.html em dist/index.html
npm test             # teste do final (tests/final.test.js)
```

Estrutura:

| Pasta | Conteúdo |
|---|---|
| `src/` | código-fonte: `world` (regiões), `data` (monstros, itens, magias), `engine` (motor, luz, tempo), `combat`, `scenes`, `npcs`, `ui`, `head.html` (CSS) |
| `dist/` | arquivo único gerado (`index.html`) |
| `tools/` | `mr_console.js`, biblioteca para montar builds pelo console do navegador |
| `tests/` | testes automatizados simples (Node) |

## Licença
- **Código e textos originais:** [MIT](LICENSE), © 2026 Bandeirinha / AshenDesk.
- **Música, nomes e marcas de terceiros:** não estão cobertos pela MIT. Veja [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
