# Changelog

## 1.0.2 — 2026-12-10
- **Lanças:** o arremesso furtivo agora tem **vantagem** (2d20, vale o maior; no escuro ou preso na teia a desvantagem a anula), no lugar do +4. Todo arremesso soma **FOR ou DES (o maior modificador)** na iniciativa do próximo turno.
- **Loja:** ao escolher o item, o jogo **pergunta a quantidade** (1 a 99): botões −/+, setas ↑↓ do teclado (Shift: 5) ou número digitado, com o total em moedas; Enter confirma e Esc cancela; a venda respeita o que você tem e agora aceita rações, tochas e óleo.
- **Goblin War:** o verde virou um azul-esverdeado opaco (#00877c).

## 1.0.1 — 2026-12-08
- **Destino humano reformulado:** é uma habilidade só (nas Regras, as três linhas viraram uma). Repete uma rolagem de d20 que falhou e fica com o resultado mais favorável, e agora vale em **testes e salvaguardas** (inclusive o teste de morte), em **ataques** (corpo a corpo, furtivos, disparos de arco, arremesso de lança e cortes de teia) e na **defesa**: se um golpe inimigo fosse acertar você, o inimigo repete o d20 e vale o menor. A salvaguarda de esquivar também usa o Destino.
- Se o golpe acerta mesmo após o Destino, esse dano não devolve o Destino (ele volta a cada descanso e ao sofrer dano nos demais casos).
- Marcador "✦ Destino" no cabeçalho enquanto ele está disponível.
- Regras: descrições de ancestralidades e classes sem as frases de ambientação (Goblin-kin, Portador de Lâmina, Andarilho, Mago Solitário, Sacerdote). A tela de criação continua com o texto completo.

## 1.0.0 — 2026-12-03
Primeira versão estável.

- **Regras reorganizadas:** novo guia com índice, capítulos curtos e tabelas de comparação. O capítulo "Personagem e progressão" separa Ancestralidade e Classes em blocos distintos; as tabelas leem os dados do jogo.
- Texto das regras sem spoilers de inimigos e chefes; estados (veneno, teia, engolfamento), fuga, luzes e aliados documentados.
- Lamparina só pode ser largada (não jogada); acender novas lamparinas depende de lamparinas na mochila.
- Estado "engolfado" na barra de vida de aliados; fuga bloqueada com aliados presos ou engolfados; aliados com luz lutam com penalidade (−2 ataque, −1 dano, −1 CA).
- Aviso "Algo se aproxima" simplificado.
- **Estados em toda parte:** sufocamento, doença, ferrugem e fome aparecem como marcadores na barra de vida (combate) e em um novo bloco Estados na Ficha; aliados também mostram doença, sufocamento e preso.
- **Doença em aliados:** golpes que adoecem agora também podem adoecer aliados (CON); o descanso cura só 1 PV e o Antídoto cura.
- **Ferrugem permanente:** a arma enferrujada pelo Golem de Ferrugem continua assim depois de descansar (−1 de dano) até o conserto numa forja (5 po). Base para um futuro sistema de degradação e reparos.
- **Acender em combate:** com tocha e lamparina à mão, o jogo pergunta qual acender.
- **Teia só com tocha:** queimar a teia (de si, de aliados e do teto) exige tocha na mão; lamparina, óleo e Luz Fria não queimam teia.
- **Conserto da arma:** além da forja, os refúgios consertam a arma enferrujada (5 po com os anões, 10 po nos demais).
- **Console e guia:** nova opção `lamparinas` (quantidade) em `MR.criar` e `MR.iluminacao`, e campo "Lamparinas" no montador do guia.
- **README completo:** banner (tema Shadowdark: letras góticas em vermelho sangue sobre preto desbotado, com tocha crepitando) e divisor animados (SVG), botões de jogar, Regras e Console, Regras reproduzidas (recolhíveis) e guia do Console explicado. Página `docs/README.en.md` prepara o inglês.
- **Regras em Markdown:** `npm run regras` gera `docs/REGRAS.md` e o bloco de Regras do README a partir do jogo. O `build.js` também grava o `index.html` da raiz (GitHub Pages).
- Regras: o capítulo "O mundo" descreve os tipos de sala do Chamado Profundo e informa que as salas e criaturas têm nomes originais; o código morto `NOMES_SALAS` foi removido.
- O guia do console agora é o arquivo `console.html`.
- **Layout móvel (ex.: Galaxy J2 Prime):** cabeçalho compacto com botão "mais/menos"; na aba Aventura as seções Combate, Narrativa e Comandos recolhem com um toque (e o estado fica salvo); em celular deitado o texto fica à esquerda e os comandos à direita; mochila e ficha com os botões abaixo do texto (acabou o texto vertical); altura dinâmica (dvh) e áreas seguras.
- **`index.html` completo:** o arquivo gerado agora tem doctype, `lang`, charset e viewport. Antes o celular o abria como página de desktop (muito pequena) fora do Claude.
- Versão, README, CREDITS e package.json atualizados para 1.0.0.

## 0.5.1-beta — 2026-11-09 (atualizado em 2026-11-10)
Primeira versão oficial publicada. Beta com **uma única quest** (a travessia de Mountain Realm até a devolução da Coroa) e **idioma único: português do Brasil**.

### Lamparinas, fuga e luz nos aliados (03/12)
- "Passos na escuridão. Algo se aproxima." agora é só **"Algo se aproxima."**
- **Lamparina não se joga:** a opção virou "Acender uma lamparina e largá-la no chão" (posta com cuidado, sem quebrar). Só tochas são jogadas ao redor.
- **Acender lamparinas depende de lamparinas, não só de óleo:** cada chama usa uma lamparina da mochila (a que está acesa na mão, no chão ou com aliado conta como em uso).
- **Aliado engolfado** ganha o chip 🫧 na barra de vida.
- **Fugir fica bloqueado** se algum aliado estiver preso na teia ou engolfado (paralisados e dormindo continuam +2 de CD).
- **Aliado que segura luz luta com uma mão:** além de -2 no ataque, agora **-1 de dano e -1 de CA**.

### Moral, aliados e tocos (03/12)
- **Sem teste de moral:** mente primitiva, chefes, mortos-vivos, constructos, limos, espíritos e deuses nunca fogem (inclui o Cubo; a Dama Sombria entrou na regra; vale também para o efeito de terror).
- **Aliados soltam aliados presos na teia** (cortando aos poucos, depois de cuidar do jogador).
- **Fim do combate:** com luz no grupo, no lugar ou no chão, os tocos deixados no chão são recolhidos sozinhos; sem luz, ficam para recolher na exploração.
- **Tochas de aliados** não têm mais chama animada própria (só as jogadas ou largadas no chão).

### Cubo que avança e Limo (03/12)
- **Cubo de Gelatina Fria:** classe **Limo** e **mente primitiva** (não entende palavras, sem negociar), indicadas no bestiário. **34 PV** (antes ~18).
- **Avanço constante:** a cada turno o cubo avança e tenta engolfar alguém (jogador ou aliado) com salvaguarda de DES 13; se todos esquivam, ele ainda golpeia com o pseudópode ácido.
- **"Se afastar do cubo":** aparece a cada turno; no início da luta rola-se 1d6 para saber quantos recuos o grupo tem. Recuando, o cubo desliza e não alcança ninguém naquele turno. Sem recuos, só resta **fugir ou enfrentar**.
- **Aliado engolfado:** fica fora da luta, sofre ácido e sufoca; escapa sozinho (FOR 16), é puxado pelo jogador (FOR 14, leva 1d4) ou é solto quando o cubo morre. **Fugir** fica +2 de CD por membro engolfado, preso ou paralisado.
- **Escapar à força** do cubo agora exige **FOR 16** (era 13).
- **Tocha que apaga no ar ou ao ser jogada fica no chão do lugar** (loot recolhível com luz), em vez de voltar para a mochila.

### Teia e luz: ações separadas (02/12)
- **Aranha oculta (e a teia dela) não pode ser alvo:** "Queimar a teia do teto" só aparece para aranha visível; Sono também não a atinge.
- **Um comando só para a teia do teto.** "Arremessar uma tocha nova" foi removido. "Queimar a teia do teto" arremessa a tocha da mão (ou o óleo, com chama na mão): a mão fica livre e a tocha vira **luz no chão**.
- **Acender é ação separada:** com luz no grupo ou no chão, "Acender mais uma luz" fica disponível sem luz própria, e "Pegar uma tocha do chão" recupera uma das jogadas. A tática rende mais com luz do grupo para repor tochas.
- **Preso na teia:** além de testes, salvaguardas, ataques e arco, agora o **arremesso de lança** tem desvantagem e **Defender-se** dá só +1 CA. Fugir continua impossível.

### Recolher tochas jogadas (02/12)
- Botão renomeado: **"Acender uma tocha e jogar ao redor"** (e lamparina).
- **Fim do combate:** com luz no grupo, no lugar ou uma tocha ainda acesa no chão, as luzes jogadas são recolhidas (os tocos ficam guardados). **Sem luz**, elas ficam onde caíram como **loot do lugar**; acendendo uma tocha ali, na exploração, aparece "Recolher tocos largados".

### Tochas no chão e Curandeiro (02/12)
- **Tochas e lamparinas largadas no chão, sem limite** (só o estoque): em combate, com qualquer chama no grupo ou no cenário, "Acender uma tocha e largar no chão" (d6: no chão molhado pode apagar). Cada luz queima sozinha, ilumina o grupo e é recolhida (os tocos ficam guardados) ao mudar de cena.
- **Arremessar uma tocha nova na teia do teto**, quantas vezes houver tochas: pode apagar no ar, pode errar (DES CD 10) e cai acesa no chão.
- **A Tecelã também mira as tochas do chão.**
- **Animações:** tocha em voo, pouso com faíscas (ou chiado e fumaça se apagou) e chama própria, tremulando, para cada tocha no chão do cenário e na mão dos aliados.
- **Curandeiro (Povo-Sapo):** +4 contra veneno (mordida, cuspe e a chance de vencê-lo depois).
- **Verificado:** aliados atacam no escuro com desvantagem (2d20, o menor).

### Efeitos em aliados e mais luz (02/12)
- **Aliados sofrem efeitos:** veneno (mordida e cuspe da Tecelã), cegueira (-2 no ataque por 2 rodadas) e paralisia aparecem como chips na barra de vida e na lista de companheiros. O **veneno persiste depois da luta**: 1 PV a cada 6 rodadas em combate e 2 por turno na exploração, com chance de vencê-lo; cura por **Antídoto** (agora pode ser dado a um aliado) ou pelo Curandeiro.
- **Acender mais uma luz em combate** quando um aliado já carrega luz (sem teste, gasta a ação), para ficar com a sua ou entregar a outro aliado.
- **Chips de estado** quebram de linha e respeitam a borda da caixa.

### Fuga e sangue (02/12)
- **Fugir de tecelãs e cubos** fica **+2 de CD por membro do grupo** preso, paralisado, dormindo ou engolfado.
- **Sangue só em acerto e com sorteio**, incluindo a mordida da Tecelã (antes sempre sangrava).

### Cubo na passagem e teia mortal (02/12)
- **Cubo de Gelatina no pré-combate:** teste de percepção (SAB 15 na luz fraca, CD 10 na luz boa). Falhou: o cubo ocupa a passagem, **não dá para se esgueirar**, e avançar é cair na armadilha de engolfamento. Bestiário atualizado.
- **Correção:** "Cortar a teia" nunca soltava (o dano da arma era comparado como objeto). Agora corta de verdade.
- **Preso na teia:** desvantagem em todos os testes e salvaguardas (o escape não sofre) e as tecelãs atacam com **vantagem**. **Preso e paralisado:** golpe de misericórdia (acerto automático, crítico); sem aliado livre para interromper, ela se alimenta e o personagem morre.
- **A Tecelã também mira tochas e lamparinas dos aliados.**

### Teia da Tecelã: escolhas táticas (02/12)
- **A teia tem 5 PV de verdade.** *Cortar* (CA 10, só lâmina; maça, martelo e cajado não cortam) tira PV da teia com o dano da arma e vale entre rodadas; cada PV cortado baixa a CD do *Escapar*. Antes o "5 PV" era ignorado e o corte soltava de uma vez (bug).
- **Escapar:** FOR CD 12, tudo ou nada, sem ferramenta e sem dano. **Queimar:** exige luz na mão, sem teste, solta na hora, mas você (ou o aliado) leva 1d4 de fogo. Aliados também cortam a teia aos poucos.
- **A Tecelã atira teia na luz:** tocha ou lamparina na mão (CA 12) ou caída no chão (CA 10); acertando, a chama é abafada (o toco fica guardado). Ela prefere mirar a luz quando há tocha caída ou o teto está iluminado.
- **Tocha arremessada pode apagar no ar** (d6; mais fácil em ambiente úmido) e sempre cai no chão: para queimar a teia de novo é preciso gastar uma ação em "Pegar a luz do chão" (e reacender, se apagou). DES CD 10 continua podendo errar. Óleo precisa de chama na mão.

### Tecelã das Sombras (01/12)
- **Emboscada:** a Tecelã espera no **teto**. No escuro ou na penumbra ela fica **oculta**: SAB CD 13 para notar; se falhar, surpresa e um **bote** com vantagem e +1d6 furtivo.
- **No alto, corpo a corpo não alcança.** Só arco, lança arremessada, Dardo Mágico ou fogo. Aliados sem alcance esperam. Oculta, não pode ser alvejada até ser iluminada (Luz mágica, tocha jogada) ou atacar.
- **Ações (d6 e regras):** teia à distância (acerto contra a CA, recarga com 5–6 no d6), cuspe de veneno (CON 12: +1d4 e cegueira), espreita e some nas sombras, bote com vantagem sobre quem está preso (Sentido na Teia), volta ao teto quando ferida.
- **Teia:** preso, você ataca com desvantagem e não foge. Escapar (FOR 12), cortar (CA 10, 5 PV) ou **queimar** (tocha ou lamparina) solta na hora. Aliados também ficam presos e se soltam ou são libertados.
- **Fogo derruba:** tocha (cai acesa no chão) ou óleo em chamas na teia do teto, DES CD 10: a aranha despenca (2d6, +1d6 de fogo com óleo), fica **caída** por um round e perde a cobertura.
- **Mordida letal:** veneno CON 12 (+1d4 de dano, envenenamento; paralisia 1d4 rodadas se falhar por 5 ou mais).
- **Animações próprias:** quelíceras que descem devagar, abrem, pingam veneno e se fecham; teia lançada com preparo lento e rede que prende o personagem; cuspe em arco com gota que se forma; fogo na rede; queda com poeira; silhueta que sobe e salta.
- Marcadores 🕷 No teto, 👁 Oculta, 🔻 Caída, 🕸 Preso (personagem e aliados). Console: `MR.tecela()`, `MR.teia()`, `MR.teto()`, `MR.derrubar()`, `MR.luzTeto()`.

### Cubo de Gelatina (01/12)
- Ficha básica mantida (4 DV, CA 10, +3, 1d8, 90 XP). Imune a frio (Dardo Gélido é absorvido), sono, charme e medo.
- **Animações:** o pseudópode transparente avança e engolfa; dentro, a tela fica verde translúcida com cáusticas, paredes de gelatina onduladas e bolhas de ácido; cada turno de ácido borbulha em verde e escapar estoura a gosma. (Tema Ambiente.)
- **Transparência:** no escuro ou na penumbra, SAB CD 15 para notá-lo; se falhar, o primeiro da fila já começa engolfado.
- **Engolfar:** acertou ou esbarrou, DES CD 13 ou é puxado. Dentro: restrito (ataques com desvantagem), 1d8 de ácido por turno, fôlego igual ao mod. de CON (mín. 1) e depois 1d6 de sufocamento. Menu próprio: escapar (FOR CD 13), golpear por dentro, magia, item. O aliado de fora puxa (FOR CD 13) e sofre 1d4 de ácido. Abater o cubo liberta.
- **Toque paralisante:** todo dano ácido pede CON CD 12 ou paralisa por 1d4 rodadas. **Apagador de tochas:** destrói a chama não mágica ao contato (Luz Fria resiste).
- **Tesouro flutuante (1d4)** visível antes da luta, com sinais de ambiente (chão limpo): moedas, arma de metal, anel de ouro ou chave de ferro.
- Marcadores 🫧 Engolfado e 😮‍💨 Sufocando; console: `MR.cubo()`, `MR.engolfar()`.

### Armas pesadas, estados e Dama Sombria (30/11)
- **Armas pesadas:** o botão da mochila diz **Duas mãos** quando a arma exige as duas mãos (em vez de "Mão principal"). Com a **luz acesa na mão**, equipar uma arma pesada ou arco (ou empunhar com as duas mãos) fica **bloqueado**, com o motivo na própria mochila. Trocar para uma arma mais leve libera a mão e remove o "Largar a luz" do combate.
- **Marcadores de estado no combate:** 💤 **Sono**, 🕸 **Preso** (teia da Tecelã), 🪨 **Enrijecido** (olhar) e ⚡ **Paralisado** aparecem ao lado do nome e na barra de vida, com as rodadas restantes, também para aliados e inimigos adormecidos.
- **Dama Sombria:** oferece **um único beijo**, sorteado: o que **fere** (2d6 PV, vontade CD 13, risco 2 em 6) ou o que **cura** (cura total, −2 PV máximos, vontade CD 14, risco 3 em 6). Sem ferimentos, só o que fere.

### Console, lanças e teclado (30/11)
- **Console do Mountain Realm:** o programa auxiliar foi renomeado (já testamos além do Deep Calls). Novos comandos: `MR.tribal.*` (viagem rápida para Tribal Alliance, Aliança, confiança do Rei Sapo e do Curandeiro), `MR.curandeiro()`, `MR.sono.*` (Dama Sombria e Costelas Élficas, recarga do Sono, Elfo/Humano), `MR.destino()`, `MR.deus()`, `MR.luar()`, `MR.lancas(n)` e `MR.arqueiros()`. O **Curandeiro do Rei Sapo** entra na escolha de aliados do montador de builds.
- **Lança:** quem tem mais lanças pode **arremessar várias vezes**, em combate ou de forma furtiva antes da luta (mostra quantas restam).
- **Teclado:** o cursor da opção (setas, número, Enter) voltou a ter o mesmo destaque do mouse e permanece na opção após confirmar.

### Lança, arqueiros inimigos e Sono (30/11)
- **Sono inimigo:** a rolagem de **1d6** aparece no log (1–2 lança Sono), respeitando o intervalo de 4 rodadas.
- **Inimigos com arco:** no início do combate cada Costelas Élficas, goblin, esqueleto, soldado, cavaleiro etc. é **sorteado como arqueiro, de forma permanente**: atira em todo ataque. A luta anuncia quem empunha arco, a lista de inimigos mostra 🏹, e o arqueiro derrubado **deixa um arco curto**.
- **Contra-ataque com arco na mão e sem lâmina na mochila:** o texto narra que você **apunhala com uma flecha**, com animação de estocada em vez de disparo.
- **Lança:** pode ser **arremessada** em combate (FOR) e de forma **furtiva no pré-combate** (+4 e +1d6). Ela sai da mão; recupere com uma ação quando o alvo cair, ou recolha-a ao fim da luta (1 em 6 se perde; fugindo, fica para trás).

### Portas, Destino, cortes e luz do Fragmento (30/11)
- **Forçar portas e baús:** a animação de faíscas toca primeiro; só depois passa o tempo e pode vir um encontro (inclusive o estrondo da falha crítica).
- **Destino humano:** recarrega a cada descanso e sempre que você sofre dano, explorando ou em combate (coberto por testes).
- **Cortes de lâmina:** o arco que se curva para baixo é achatado (45%) e o que se curva para cima mantém o impulso, como a gravidade levantando e abaixando a lâmina.
- **Fragmento de Deus:** nunca cobra pedágio em ouro nem aceita negociação; e **ilumina o cenário mesmo de noite** (céu e escuridão mais claros, sem penalidades de escuro) até ser vencido.

### Luar, Dama Sombria e ancestralidades (29/11)
- **Monges-Fungo sob a lua cheia** (noite aberta com luar forte): +2 de ataque, dano 1d6, +1d4 PV e esporos com CD 14.
- **Dama Sombria:** o beijo agora **fere ou cura**. No combate, se você falha em SAB 13, ela escolhe ferir (1d4 e se cura) ou se curar 1d4+1 à custa de **1 PV máximo seu**. No pedágio há um novo beijo que **cura todos os seus PV por −2 PV máximos**. A perda de PV máximo é **permanente**.
- **Elfo:** *Cura do Gelo* **passiva**: 1d6 PV sozinho, uma vez por dia (relógio do jogo), na primeira chance em que estiver ferido (a cada período de tempo, ao vencer um combate ou descansar), sem precisar descansar.
- **Sono inimigo:** a **Dama Sombria** e as **Costelas Élficas** passam a lançar Sono (1 em 3 turnos, em vez de atacar): em você, SAB 13 ou perde 2 rodadas; em aliado, ele dorme 2 rodadas. Há um intervalo de 4 rodadas entre dois Sonos. **Elfos são imunes.**
- **Humano:** o *Destino* volta a cada descanso **e sempre que você sofre dano**.

### Novo companheiro: Curandeiro do Rei Sapo (29/11)
- **Onde:** Tribal Alliance, junto ao Rei Sapo, na trilha *An Invite for the Toad King* (opção "Falar com o Curandeiro" no menu dele). Alquimista e sacerdote: 9 PV, CA 11, adaga.
- **Recrutar de graça** exige a **confiança do Rei Sapo** (teste de CAR) **e do Curandeiro** (teste de SAB), CD 12. **Sem assinar a Aliança Tribal a CD sobe 3** e há uma tentativa a menos (2, ou 3 com a Aliança).
- **3 magias (Cura, Bênção, Escudo) e 3 espaços**, recarregados ao descansar ou com **Mana Flask** (o jogo pergunta quem recebe). Os espaços aparecem em pontos ●○ na linha dele.
- **Em combate:** precisa tirar **4 em 1d4** para se concentrar. Se conseguir: **cura** quem estiver com metade dos PV ou menos (inclusive ele); senão **abençoa** quem errou duas vezes seguidas; senão aplica **Escudo**. Se não concentra ou não há o que fazer, ataca.
- **Passivo:** fora de combate, **cura o seu veneno** (inclusive para poder descansar).

### Fragmento de Deus: ajustes (29/11)
- Mais resistente: **12 DV** (antes 7) e **CA 18** (antes 15).
- **Luz Divina e Luz Sagrada** passam a ser a mesma habilidade, com a mesma salvaguarda (SAB 13, Luz Sagrada) em todos os pulsos.
- **Interrupção pela regra OSR:** qualquer dano sofrido durante a conjuração desfaz o Dardo Dourado (sem porcentagem e sem teste). Substitui a regra anterior de 25% da vida.
- **Absorção de luz e matéria:** enquanto conjura o Dardo, o Fragmento ganha **CA +4** (volta ao normal quando o dardo parte ou é desfeito) e engole flechas e raios com mais facilidade (d6 1–4 em vez de 1–3).
- **Correção:** o Dardo Dourado agora também pode acertar **aliados** (antes só o jogador), com animação passando pelo lado.
- **Correção:** abater o Fragmento durante a conjuração agora cancela o dardo e dispersa a esfera de luz (e o relógio de 2d6 segundos).

### Fragmento de Deus Caído: fases e habilidades (28/11)
- **Presente desde a chegada** a Fallen Gods: a luz imponente já ilumina a cena no pré-combate, falhando e acendendo como uma lâmpada defeituosa.
- **Três fases** por PV (100–67%, 66–34%, 33–0%), anunciadas no log. A fase III dá ataques duplos e Dardo mais forte.
- **Luz divina falhando:** d6 1–2 a luz pisca e falha (não cega, CA −2 até o turno dele); 3–5 acende de uma vez (SAB 13 ou cego); 6 clarão duplo (SAB 15).
- **Dardo Dourado:** um turno só de conjuração (esfera com anéis convergentes) e, no seguinte, disparo com **acerto crítico automático**. Se você demorar **2d6 segundos** (tempo real, contados depois do log) para agir, perde a vez e o disparo sai na hora. Barra de tempo no painel. Ferir 25% da vida dele durante a conjuração a interrompe.
- **Lente gravitacional nas defesas:** golpes que erram o Fragmento e, da fase II em diante, flechas e Dardo Gélido são capturados, espiralados e engolidos por um núcleo escuro com anel de Einstein; na fase II–III cerca de metade dos disparos é engolida.

### HUD de magia e barras sincronizadas (28/11)
- **CA** de você e dos aliados na barra de vida do combate; o **+4 do Shield of Spring** aparece destacado (✦) e some quando o efeito acaba.
- **Espaços de magia** em pontos (●○) na HUD e na linha do personagem em combate.
- **Efeitos ativos** como Escudo, Bênção, Cego, Confuso e Defendendo, com as rodadas restantes, para você e para os aliados.
- **PV, espaços, CA e efeitos acompanham os impactos**, como o log: só mudam na tela quando o golpe, a flecha ou a magia correspondente chega.

### Log de combate sincronizado (28/11)
- O log narra o combate em ordem, no momento de cada impacto (golpe, flecha, dardo, magia), seguindo a fila de iniciativa das animações. Vale no tema Ambiente; nos outros temas o log aparece de imediato.
- Enquanto o log espera, as opções ficam esmaecidas; o primeiro comando (clique, 1–9, Enter ou Espaço) pula a espera. A tela de fim de jogo também aguarda o último impacto.

### Dardo Gélido refinado (28/11)
- Brilho gelado que sobe de quem conjura e se dispersa, projétil em estrela de gelo com rastro grosso, franjas de cor (ciano/violeta) e faíscas, e impacto com anel de gelo, estrela, estilhaços e névoa. Toca só depois de escolhido o alvo.

### Inimigos atiradores (28/11)
- Esqueletos (mais os élficos), goblins, elfos, soldados, faunos, sapos-guerreiros e cavaleiros atiram com arco em parte dos ataques; o projétil sai de cima e cresce ao chegar (acerto com sangue, parede, erro longe ou aparado).
- **Fragmento de Deus Caído** lança, às vezes, um dardo mágico: brilho de conjuração que se dispersa, rastro luminoso com dispersão de cor e impacto mágico.
- Contra um aliado, o projétil passa em arco pelo lado da cena.

### Arcos animados (28/11)
- **Disparo furtivo:** um reflexo da ponta viaja em arco de baixa curvatura e diminui com a distância até o alvo, onde acerta (com sangue) ou erra.
- **Em combate:** a flecha voa por menos tempo. Ao errar, bate numa parede (faíscas e poeira), se perde longe ou é aparada por inimigos de arma (cruz de defesa, faíscas e flecha ricocheteando).

### Presas, garras, aliados e armas únicas (28/11)
- **Armas:** cortes de tamanhos e espessuras diferentes (adaga, espadas, machados), impacto maior no martelo que na maça, e brilho/cor próprios nas armas poderosas (Lâmina Ecoante com eco, Adaga de Sombra violeta, Beastbane âmbar, Mata-Deuses dourada, Machado do Minotauro brasa, Martelo Rúnico azul).
- **Monstros:** animações de presas (mordida), garras (três riscos), impacto e lâmina, atribuídas pelo nome do inimigo.
- **Aliados** atacam, erram e são atacados com animação, cada um com uma arma compatível com o dano; **inimigos** também erram e os alvos aparam (faíscas). Posições: ataques de inimigos e defesas do grupo embaixo, defesas dos inimigos e golpes do grupo em cima, lado a lado conforme o alvo.
- **Magias** só animam depois de escolhido o alvo, no lugar do alvo.

### Golpes em ordem de iniciativa (28/11)
- **Fila de animações:** golpes do jogador, aliados e inimigos tocam um após o outro, na ordem em que a rodada é resolvida (golpe duplo continua em bloco). O clarão vermelho de dano acompanha o golpe do inimigo.
- **Formas:** espadas e lâminas também estocam, adaga e lança também cortam; machados só cortam.
- **Cortes** menos curvos, com ângulos mais verticais de volta; a adaga corta com golpe curto e curvo.

### Sangue e cortes refinados (28/11)
- **Golpes dos inimigos** em você agora têm animação (corte, estocada ou impacto conforme o monstro, vindo de cima) e sangue.
- **Sangue** em fios finos e alongados, que acompanham a geometria do golpe: ao longo do talho (corte), de volta pelo caminho da lâmina (estocada) e em leque curto a partir do ponto (impacto). Gotas grossas pingam e escorrem.
- **Cortes** mais longos, finos e menos oblíquos. Golpes duplos processam cada mão com a sua classe (impacto + corte).

### Animações de golpe (28/11)
- **Armas por classe:** corte (crescente de luz), estocada (lança de luz com estrela), impacto (maça, martelo, pá, punhos: onda de choque e rachaduras) e cajado (impacto com lascas de madeira, sem faíscas).
- **Sangue:** cortes e estocadas (e, menos, impacto) podem espirrar sangue em alvos de carne, em três variações (jato, respingo, gotas), com gravidade, atrito e manchas que escorrem.
- **Faíscas:** só ao acertar não-feras ou usuários de aço, ao errar um golpe (pedra ou parede) e, com chance, ao defender com sucesso.
- **Duas armas não mágicas:** duas animações em sequência lenta, rápida ou simultâneas, com direções oblíquas dos dois braços. Armas mágicas mantêm o padrão.
- Teste novo: classes, faíscas, sangue, erros e golpes duplos.

### Auroras, feixes e Fragmento de Deus (27/11)
- **Auroras:** agora são cortinas de luz com estrutura física (base brilhante, topo que some, inclinação em perspectiva), bem mais lentas, com ondas raras de intensidade.
- **Feixes de Deep Calls:** brilho na fresta de origem, leque de raios finos (fenda) ou faixas de vitral com montantes escuros (catedral), densidade do ar variando e poça de luz no chão.
- **Fragmento de Deus Caído:** luz imponente (raios divinos, anel de lente gravitacional com dispersão). Cada pulso em combate emite clarão branco duradouro com ondas de choque refratadas e cores psicodélicas, que dura enquanto a cegueira durar. Vinheta reduzida; com ⚡ desligado, versão suave.
- Teste novo: pulso divino (salvaguarda falha/passa).

### Mais efeitos de luz e faíscas ao forçar (27/11)
- **Lua:** halo de 22° com dispersão de cor, raios longos e fracos, crateras no disco, véus de nuvem que passam e luar frio no chão.
- **Crystal Palace:** leque prismático (cada cor segue um caminho), manchas de arco-íris que derivam e brilhos em cruz.
- **Gelo (Frostfall e ruínas de Rustborn):** lençóis de luz refratada que escorrem e pó de diamante que brilha.
- **Tocha:** risco horizontal de lente e fumaça subindo. **Lamparina:** bokeh subindo e aro de vidro com dispersão. **Luz Fria:** ondas com franja magenta e brilhos em órbita. Todas refletem no chão.
- **Forçar com arma:** faíscas ao forçar porta ou baú (muitas e claras em ferro; menos faíscas e lascas de madeira em madeira). Sem arma, sem faíscas.

### Crystal Pool (27/11)
- **Iluminação ambiente da piscina (tema Ambiente):** reflexos da água no teto (cáusticas que se movem e se refazem, com leve dispersão de cor nas bordas), luz baixa azul-ciano na parte de baixo, ondas finas, brilhos que cintilam e bolhas de luz subindo. Leve, e some com transição ao sair.

### Ensopado, Diário progressivo e interruptor de clarões (26/11)
- **Ensopado:** só pode ser consumido fora de combate (some da lista do combate; bloqueado se tentado).
- **Diário:** a missão "A Coroa do Príncipe" só aparece ao ouvir o primeiro rumor sobre a Coroa. Os objetivos se revelam aos poucos, cada rumor abre o seu (Coroa, escadaria, Porta dos Três Selos, as três chaves, devolução ao príncipe). Antes disso o Diário mostra "Missões: nenhuma ainda".
- **Interruptor ⚡ (discreto, só no tema Ambiente):** liga ou desliga clarões e relâmpagos. Sem escolha, vale a preferência "reduzir movimento" do sistema. Fica salvo.

### Tema dinâmico Ambiente (25/11)
- **Novo tema Ambiente:** fundo desenhado em tempo real (canvas), tom nórdico e sombrio. Céu por período do dia ou subterrâneo, cor da região, tudo com transição suave.
- **Clima animado:** chuva, neve, nevasca, vento em rajadas (direção e força variam), névoa, tempestade com relâmpagos, nublado, luar, estrelas cintilantes e auroras. Penumbra, nublado e chuva escurecem e acinzentam.
- **Luz na parte de baixo:** tocha (crepita, brasas), lamparina (respira), Luz Fria (cintila), luz do Palácio de Cristal (branco-ciano), fogo de refúgio/forja e escuro que fecha em volta.
- **Animação sempre ativa (rodada seguinte):** a luz carregada agora vive em loop contínuo (metade da força) e ganha um pulso completo a cada turno; antes ficava parada entre comandos. O tema não congela mais com a preferência "reduzir movimento" do sistema (ela só suaviza: sem relâmpagos e clarões fortes). Animações mais rápidas (chuva, neve, vento, névoa, tremor das luzes, transições) e mais leves (resolução interna menor, céu e vinheta em cache, neve em lote).
- **Estrelas realistas:** brilhos de magnitudes variadas (poucas brilhantes), cores levemente quentes e frias, cintilação por turbulência atmosférica (mais forte perto do horizonte), pequenos pulsos raros de brilho e halo nas mais fortes.
- **Feixes de luz no Deep Calls:** salas iluminadas ganham 1 a 5 feixes (fendas diagonais ou colunas de catedral), com posição, ângulo, largura e cor (dourado ou azul-pálido) próprios e fixos por sala, respirando devagar e com poeira flutuando. Entram e saem com transição.
- **Variações de chuva:** cada chuva (por região, dia e período) tem intensidade, direção e força de vento, densidade e escurecimento próprios, de garoa a temporal; trovões ocasionais (clarão distante difuso e, nas mais fortes, raios com traço). A direção do vento troca suavemente.
- **Múltiplos focos de luz:** você e até 3 aliados com luz (até 4 focos) dividem a parte de baixo, cada um com a sua chama, tipo e fagulhas no próprio lugar. Ímpar: você no centro; par: você logo à esquerda do centro. Tocha = chama alta que balança; lamparina = esfera firme com aro de vidro; Luz Fria = orbe com estrela giratória. O portador (você) leva um aro fino e brilho maior; aliados ficam menores. Pulso por turno em cascata. Entradas e saídas de luz com transição suave.
- **Estrelas (ajuste):** a maioria é pequena, opaca e quase estática; só uma minoria (as mais brilhantes, mais algumas) cintila. A turbulência ficou menor e mais rápida.
- **Lights from the Gate:** clarão pálido, pequeno e irregular, como se estivesse bem ao longe, em lampejos curtos e espaçados.
- **Arco:** golpes de arco e arremessos não produzem faíscas (só armas corpo a corpo).
- **Ritmo (versão anterior):** o clima (chuva, vento, neve, névoa, relâmpagos, estrelas) segue em loop. A luz carregada (tocha, lamparina, Luz Fria) e seus efeitos animam uma vez por turno e ficam firmes com o turno parado; luz do ambiente (refúgio, forja, cristal) anima sempre.
- **Ciclo completo:** cada animação de ação (pederneira, acender, golpe, magia) e o pulso de luz por turno rodam até o fim (2 a 3 s) mesmo com o jogo aguardando comando; um turno que chega no meio de um pulso espera o ciclo terminar. Na pederneira, faíscas, brasas no ar e clarão quente tremulando até apagar, mesmo quando só saem faíscas.
- **Faíscas e clarões:** pederneira, acender luz, golpes e críticos, aparar/bloquear, magias (cor por magia) e dano. Respeita "reduzir movimento"; pausa com a aba oculta.

### Portas ocultas, cursor fixo, contra-ataque crítico e Goblin War (25/11)
- **Lugares trancados:** atrás de porta ou tranca, nome e descrição só aparecem depois de destrancar (também na lista de caminhos e no mapa).
- **Cursor:** depois de confirmar uma opção, o cursor continua na mesma posição, por teclado ou mouse (com destaque no clique).
- **Contra-ataque:** acerto crítico automático (dano dos dados dobrado).
- **Novo tema Goblin War:** preto, verde e vermelho foscos e envelhecidos.

### Depths, números dos botões e pedágio dos chefes (25/11)
- **Novo tema Depths:** o antigo Shadowdark Negative (branco no preto, sem áreas invertidas). O Shadowdark Negative atual continua invertido.
- **Números das opções:** o fundo do número agora acompanha o fundo do botão (sem bloco preto/branco quando não selecionado).
- **Pedágio antes da luta:** deixou de ser 5 po fixos. Agora cresce com DV, nível, quantidade e tier (x1, x1,5, x2; chefes x3). O Rei Que Vive cobra bem mais caro.

### Setas direcionais e Negative invertido (24/11)
- **Setas direcionais:** cada seta leva ao vizinho mais próximo naquela direção (↑↓ trocam de linha, ←→ andam na linha); nas abas, ←→ trocam de aba.
- **Shadowdark Negative:** as mesmas áreas estratégicas do Positive invertidas em branco (aba ativa, títulos, opção em foco, seleções), menos o cabeçalho, que continua preto.

### Teclado, temas e contra-ataque (24/11)
- **Contra-ataque** depois de aparar, bloquear ou esquivar **acerta automaticamente** (sem rolagem de ataque e sem crítico).
- **Teclado:** o jogo todo sem mouse. Setas movem o foco (↑↓←→ nas opções, ←→ entre abas), Enter confirma, 1-9 escolhem a opção, A/S/I/M/D/R trocam de aba e T troca o tema. O foco volta sozinho depois de cada tela.
- **Shadowdark Positive:** barra de status, aba ativa, títulos, opção em foco e seleções em cores invertidas, para o branco não dominar.
- **Novo tema Swamp Kingdom:** grafite sobre papel envelhecido, como as capas de Tales Under the Oak.

### Esquiva e defesa (23/11)
- **Salvaguarda de esquiva** (depois que a defesa falha) usa sempre o **modificador de Destreza**, seja qual for o atributo principal.
- **Aparar com lâmina ou bloquear com escudo:** quem tem FOR maior que DES apara na lâmina (arma corpo a corpo) ou bloqueia no escudo e contra-ataca. O bloqueio no escudo só exige um escudo equipado, mesmo com uma arma (até de arremesso) na outra mão; com lâmina e escudo vale um ou outro. Sem nenhum dos dois, só esquiva (DES).
- **Destino humano** não é gasto automaticamente na salvaguarda de esquiva; fica guardado para as demais rolagens.

### Ajustes de 22/11
- **Destino humano:** repete a rolagem que falhou e fica com o **valor mais alto** (antes valia a segunda, mesmo que pior).
- **Veneno:** só o **Antídoto** cura. A magia Curar e as poções de cura restauram PV, mas não removem o veneno.
- Texto: "Algo se move no escuro, e se aproxima."

### Pedágios (22/11)
- **Pedágios mais caros e cruéis, por tier do inimigo:** tier 1 pede ouro (8 + 6 por DV + 2 por nível, por inimigo); tier 2 pede ouro x1,5 ou um item de valor; tier 3 (DV 4-5 ou feras) ignora ouro e pede o item mais valioso ou um **aliado em sacrifício**; tier 4 (DV 6+ e chefes) não negocia.
- **Dama Sombria** cobra um **beijo**: 2d6 PV, salvaguarda de SAB 13; ao falhar perde 1 SAB e tem 1 chance em 3 de perder a autonomia (**fim de jogo**).
- **Console/guia:** `MR.pedagio(id, n)`, `pocoes: n` em `MR.criar` e campo "Poções de cura" no montador de builds.

### Console e guia (19/11)
- `MR.criar(..., { gazuas: n, aliados: [...] })` e `MR.aliados([...])`: até 3 aliados, cada um com nível, vida, ataque, CA, dano e nome personalizáveis. O montador de builds do guia ganhou o campo Gazuas e a seção "Personalizar aliados".

### Ajustes de 19/11
- **Armas e armaduras do Chamado Profundo com requisito de Força:** Adaga de Sombra (leve, uma mão, FOR 6, cabe na mão secundária), Lâmina Ecoante (uma mão, FOR 10), Martelo Rúnico (duas mãos, FOR 14), Escudo da Cripta (FOR 11), Malha Rúnica (FOR 12, redução 3).
- **Baú Faminto** só aparece como baú mímico, nunca como inimigo comum.
- **Escuridão** dá desvantagem ao examinar, destrancar e arrombar.
- **Passagens secretas** descobertas ficam em verde no mapa e no menu.

### Portas, gazuas e baús (18/11)
- **Portas de madeira e de ferro** trancam áreas de tesouro, masmorras e passagens do Chamado Profundo. Passa-se à força (FOR) ou com gazua (DES).
- **Gazua:** novo item, barato, que quebra a cada falha. O Andarilho começa com duas (+2 ao usá-la). Vendida nas lojas. Fechaduras e baús do jogo (inclusive o de Beastbane e o baú de gelo) passam a gastá-la.
- **Baús do Chamado Profundo:** comuns, armadilhados ou **Baú Faminto** (mímico, testa percepção; quem percebe ataca primeiro). Guardam tesouro, gazuas e itens novos exclusivos: Lâmina Ecoante, Adaga de Sombra, Martelo Rúnico, Malha Rúnica, Escudo da Cripta, Amuleto do Fundo, Cálice de Ouro Fosco e Ídolo de Obsidiana.
- **Falhas críticas (1 natural):** a gazua quebra dentro e a fechadura **emperra** (só força, CD +2); a força bruta fere (1d4, nunca letal) e **entorta o ferrolho** (gazua com CD +2). O estrondo pode atrair visita, e as marcas ficam.
- **Masmorras** ganham uma etapa de porta e guardam o progresso se você recuar.
- **Console:** `MR.porta`, `MR.bau`, `MR.gazua`. Capítulo novo nas Regras.

### Ajustes de 16/11
- **Povo-Sapo** também enxerga na penumbra (como elfos e goblins).
- **Narração no singular** quando há um único inimigo na luta.
- **Bênção** pode ser lançada em aliados (+1 nos ataques deles por 3 rodadas).
- **Barulho em pré-combate:** se os inimigos tomam a iniciativa, eles iniciam o combate.
- **Fim de efeitos narrado:** Escudo, Bênção, confusão e cegueira agora avisam quando acabam (em você e nos aliados).
- **Console:** `MR.bencao.preparar/turnos/passar` e receitas para Bênção em aliados e para forjar a Espada.
- **Núcleo Enferrujado do Golem:** novo drop do chefe de Rustborn; item-chave da Espada que Mata Deuses, junto com Pregos Enferrujados e Aço Divino.

### Novidades desta versão
- **Final "Returning the Crown":** o Espectro do Príncipe espera ao lado do trono numa cerimônia com no máximo uma dúzia de representantes das tribos e do império. Ele não aceita ser coroado: reconhece o fim da linhagem e a jornada do jogador, que é nomeado governante do Reino das Montanhas.
- **Página de Regras** reorganizada como guia de TTRPG, com índice linkado por capítulo, explicando a mistura de D&D clássico, Shadowdark e regras originais.
- **Desabamento:** agora se corre ou se evita (não se desarma); o teto pode cair à frente ou pelas costas.
- **Rei Sem Nome** não atravessa passagens soterradas.
- **Luz Fria** pode ser conjurada em combate e no pré-combate.
- **O Príncipe espera no trono:** com a Coroa na bolsa, ele deixa a sala "Spirit of the Elven Prince" e aguarda em "Returning the Crown".
- **Mensagem de vitória** com a jornada: nome, ancestralidade, classe, regiões cruzadas, dia e nível.
- **Console:** `MR.ir`, `MR.regioes`, `MR.faixas` e `MR.final.*` para testar o final e qualquer lugar do jogo.
- **Expulsar Mortos** aparece na ficha (Habilidades de classe) e só entra no menu de combate quando há mortos na luta; não se gasta à toa; chefes mortos recuam em vez de serem desfeitos. Comandos `MR.expulsar.*` testam cada morto-vivo.
- **Correção:** o teste "Acender sob chuva" não é mais chamado em noites de céu limpo (luar, estrelas, auroras) nem nubladas ou de névoa em Shadowlorn.
- **Veneno e esporos com dano contínuo:** 1 PV a cada 6 rodadas em combate e 3 PV por turno na exploração, até curar (Antídoto, Curar) ou vencer CON 13. Não se dorme envenenado. Vêm de dardos, agulhas de baú, gás de esporos e Monges-Fungo.
- **Ataque furtivo** do Andarilho: uma vez por combate, de preferência na punhalada pós-esquiva (sempre ativa); também contra alvo dormindo e na rodada da surpresa. Um aliado ao lado não basta mais.
- **Luz no pré-combate** pode atrair os inimigos: no escuro reagem em 1-3 num d6, com luz no ambiente em 1 (vale também para a Luz Fria); quem reage ataca sem surpresa.
- **Tiro de abertura:** se o disparo furtivo abate o alvo e ninguém reage (1-2 no d6 reage), dá para disparar de novo no próximo alvo.
- Documentação para o GitHub: README, LICENSE (MIT), CREDITS e THIRD_PARTY_NOTICES.

### Já incluído antes
Chamado Profundo (mega masmorra gerada), luzes e lamparinas para aliados, Rei Sem Nome e a perseguição pela Coroa, defesa com aparar/contra-ataque, temas Shadowdark de alto contraste, console de build (`tools/mr_console.js`).
