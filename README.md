<div align="center">

<img src="assets/banner.svg" alt="Mountain Realm RPG: jogo solo de inspiração OSR" width="100%">

# Mountain Realm RPG

**Um RPG solo de inspiração OSR, num único arquivo HTML. Cada disco é uma região, cada faixa é um lugar.**

[![Jogar agora](https://img.shields.io/badge/%E2%96%B6%20JOGAR%20AGORA-no%20navegador-d9a441?style=for-the-badge&labelColor=0b0f1d)](https://ashendesk.github.io/The-Mountain-Realm-OSR-unofficial/)
[![Regras](https://img.shields.io/badge/%F0%9F%93%96%20REGRAS-guia%20completo-6fb3d9?style=for-the-badge&labelColor=0b0f1d)](docs/REGRAS.md)
[![Console](https://img.shields.io/badge/%F0%9F%9B%A0%20CONSOLE-builds%20de%20teste-a78bfa?style=for-the-badge&labelColor=0b0f1d)](https://ashendesk.github.io/The-Mountain-Realm-OSR-unofficial/console.html)

`v1.0.2` · uma única quest · português do Brasil · licença do código **MIT**<br>
🇧🇷 Português · 🇬🇧 [English (em breve)](docs/README.en.md)

<img src="assets/divisor.svg" alt="" width="100%">

</div>

> **Jogar:** <https://ashendesk.github.io/The-Mountain-Realm-OSR-unofficial/>
> Publisher: **AshenDesk** · Código do jogo: **Bandeirinha** · Licença do código: **MIT**

RPG de mesa **solo** para jogar no navegador, em um único arquivo HTML, inspirado na série de discos *Mountain Realm*. Cada disco é uma região, cada faixa é um lugar. Você cria um personagem, atravessa oito regiões, desce ao **Chamado Profundo** (uma mega masmorra gerada ao acaso) e leva a **Coroa do Príncipe** de volta ao Reino Caído.

> **Obra não oficial, sem fins lucrativos.** Este jogo **não é um produto oficial** de Dungeons & Dragons nem de Shadowdark RPG, e não tem vínculo com Cryo Crypt, Simon Heath, Tales Under the Oak, Wizards of the Coast ou The Arcane Library. Veja [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) e [CREDITS.md](CREDITS.md).

## Sumário
- [Como jogar](#como-jogar)
- [O jogo em uma olhada](#o-jogo-em-uma-olhada)
- [Regras](#regras)
- [Console do Mountain Realm](#console-do-mountain-realm)
- [Desenvolvimento](#desenvolvimento)
- [Idiomas](#idiomas)
- [Licença e créditos](#licença-e-créditos)

<img src="assets/divisor.svg" alt="" width="100%">

## Como jogar
1. Abra <https://ashendesk.github.io/The-Mountain-Realm-OSR-unofficial/> em qualquer navegador moderno.
2. Crie um personagem (ancestralidade, classe e atributos) e escolha um tema visual.
3. Explore, acenda a luz certa na hora certa e cuide dos aliados.

Também funciona offline: baixe o `index.html` e abra no navegador. O progresso fica salvo no próprio navegador (`localStorage`). **A morte é permanente.**

A aba **Regras**, dentro do jogo, é um guia completo com índice por capítulos; ele também está reproduzido [logo abaixo](#regras).

## O jogo em uma olhada
d20 + modificador contra uma CD, ataques contra a CA, luz que se gasta em tempo real (tochas, lamparinas, Luz Fria), tesouro que vale XP, morte séria e uma melhoria à escolha a cada nível: o esqueleto do D&D clássico e da tradição OSR, com o ritmo sombrio de Shadowdark.

| | |
|---|---|
| **Ancestralidades** | Humano, Elfo do Gelo, Anão do Norte, Povo-Sapo, Goblin-kin |
| **Classes** | Portador de Lâmina, Andarilho, Mago Solitário, Sacerdote das Cinzas |
| **Mundo** | 8 regiões (os discos) e o Chamado Profundo, uma mega masmorra de 5 andares gerada ao acaso |
| **Luz** | tochas, lamparinas e Luz Fria; aliados também carregam luz, com custo em combate |
| **Combate** | iniciativa, moral, estados (veneno, doença, teia, engolfamento...), fuga e negociação |
| **Temas** | 7 temas visuais, incluindo o dinâmico **Ambiente** (céu, clima e luz em tempo real) |
| **Acessibilidade** | jogável só com teclado; respeita "reduzir movimento" do sistema |
| **Celular** | layout adaptado a telas pequenas (testado em 360×640 e 320×480): cabeçalho compacto, seções Combate, Narrativa e Comandos recolhíveis, modo paisagem em duas colunas |

## Regras
Versão em texto do guia da aba **Regras** do jogo. Cada capítulo abre e fecha; o arquivo completo está em [`docs/REGRAS.md`](docs/REGRAS.md).

> Este bloco é **gerado automaticamente** de `src/ui.js` (`npm run regras`). Não edite à mão: mude as regras no jogo e gere de novo.

<!-- REGRAS:INICIO -->

<details>
<summary><b>1. Sobre este guia</b></summary>

#### O que é

Este guia reúne as regras de **Mountain Realm RPG** como um manual de mesa para jogar sozinho.

A base vem do d20 clássico do D&D e da tradição OSR: CA, CD, testes de atributo, salvaguardas, moral e 3d6 em ordem.

O ritmo vem de Shadowdark: a luz é um recurso que se gasta em tempo real, a masmorra é perigosa, o tesouro vale XP, a morte é séria e cada nível é uma escolha.

Sobre essa base há regras originais: os discos como regiões, as faixas como lugares, o Chamado Profundo gerado ao acaso e as luzes dos aliados.

#### Como ler

Os capítulos seguem a ordem de uma sessão: regra básica, personagem, exploração, combate, equipamento, magia, aliados e mundo. Use o índice para pular direto ao que precisar.

#### Aviso

Obra de fã, sem fins lucrativos. Não é um produto oficial de Dungeons & Dragons nem de Shadowdark RPG e não tem vínculo, patrocínio ou aprovação de seus autores, de Cryo Crypt, Simon Heath ou Tales Under the Oak. Os nomes servem só para indicar a inspiração (veja o último capítulo).

</details>

<details>
<summary><b>2. Regra básica</b></summary>

Role `d20 + modificador` contra uma **CD** (dificuldade). Ataques rolam contra a **CA** (classe de armadura) do alvo.

#### Modificador de atributo

| Atributo | 3 | 4–5 | 6–8 | 9–12 | 13–15 | 16–17 | 18 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Modificador | −3 | −2 | −1 | 0 | +1 | +2 | +3 |

#### Vantagem e desvantagem

- **Vantagem:** role 2d20 e fique com o maior.
- **Desvantagem:** role 2d20 e fique com o menor.
- 20 natural sempre acerta (e é crítico); 1 natural sempre erra.

#### CDs frequentes

| CD | Exemplos |
| --- | --- |
| 10–11 | Acertar um alvo fácil; passo no escuro (11); teste de morte (11). |
| 12 | Acender uma luz no escuro; perceber um baú; arrombar porta de madeira. |
| 13–14 | Correr de um desabamento (13); achar passagem secreta (14, ou 10 com a dica). |
| 15–16 | Acender sob nevasca (15); força bruta em porta de ferro (16). |

#### Reação de desconhecidos

Falar com desconhecidos rola `2d6 + Carisma`.

| Resultado | 2 ou menos | 3–5 | 6–8 | 9–11 | 12 ou mais |
| --- | --- | --- | --- | --- | --- |
| Atitude | Hostil | Desconfiada | Incerta | Neutra | Amigável |

</details>

<details>
<summary><b>3. Personagem e progressão</b></summary>

#### Criação

- Atributos: **3d6 em ordem** (FOR, DES, CON, INT, SAB, CAR), com até 3 rolagens extras.
- Escolha uma **ancestralidade** (ajusta atributos e dá traços) e uma **classe** (dado de vida e habilidades).
- A morte é permanente; o progresso é salvo no navegador.

<br>

#### Ancestralidade

| Ancestralidade | Atributos | Traços |
| --- | --- | --- |
| Humano | nenhum | **Destino** (uma só habilidade): repete uma rolagem de d20 que falhou e fica com o resultado mais favorável. Vale em **testes e salvaguardas** (inclusive o teste de morte), em **ataques** (corpo a corpo, furtivos, disparos e arremessos) e na **defesa**: se um golpe inimigo fosse acertar você, o inimigo repete o d20 e vale o menor. Volta a cada descanso e sempre que você sofre dano. |
| Elfo do Gelo | DES +1, CON −1 | Imune ao frio dos Ermos e ao sono. Cura do Gelo (passiva): recupera 1d6 PV sozinho uma vez por dia, mesmo sem descansar. Enxerga bem nas sombras (+1 em percepção): a penumbra não o atrapalha, mas no escuro total sofre como os outros. Pode assinar a Aliança de Tribal Alliance. |
| Anão do Norte | CON +1, CAR −1 | Visão de pedra: as tochas duram 50% a mais. +2 contra veneno. Pode assinar a Aliança de Tribal Alliance. |
| Povo-Sapo | SAB +1, FOR −1 | Resiste a veneno e esporos (+4). Enxerga bem nas sombras: a penumbra não o atrapalha, mas no escuro total sofre como os outros. Se sente em casa em pântanos e águas. Pode assinar a Aliança de Tribal Alliance. |
| Goblin-kin | DES +1, FOR −1 | +2 para achar e desarmar armadilhas. Enxerga bem nas sombras: a penumbra não o atrapalha, mas no escuro total sofre como os outros. Goblins hostis pensam duas vezes. |

<br>

#### Classes

| Classe | Dado de vida | Habilidades |
| --- | --- | --- |
| Portador de Lâmina | d8 | Segundo Fôlego (cura 1d8+nível) volta a cada abate e a cada descanso. |
| Andarilho | d6 | Ataque furtivo (+1d6 por 2 níveis, arredonda para cima) e +2 em armadilhas, furtividade e arrombamento. Começa com duas gazuas. |
| Mago Solitário | d4 | Conjura magias com espaços (2 no começo; cada magia nova aprendida libera mais 1). |
| Sacerdote das Cinzas | d6 | Magias divinas (1 espaço no começo; cada magia nova aprendida libera mais 1) e Expulsar Mortos uma vez por descanso. |

<br>

#### Níveis

Você sobe de nível ganhando XP, até o **nível 10**. Subir de nível não dá bônus de ataque nem espaços de magia: a cada nível você escolhe **uma** melhoria.

| Melhoria | Efeito |
| --- | --- |
| Vitalidade | dado de vida + CON em PV máximos |
| Atributo | +1 em FOR, DES, CON, INT, SAB ou CAR (até 18) |

Destreza também dá ataque por patamar: **+1** com DES 10 e **+2** com DES 15.

#### Tesouro e XP

**Tesouro é XP; moedas são poder de compra.** Gemas, relíquias e tesouros de covis contam como tesouro.

| Num refúgio você pode… | Resultado |
| --- | --- |
| Gastar o tesouro | vira XP e some |
| Vender o tesouro | metade do valor em moedas, sem XP |
| Comprar e vender itens | ao escolher o item, o jogo pergunta a quantidade: botões −/+, setas ↑↓ do teclado (Shift: 5) ou número digitado; Enter confirma e Esc cancela. Venda por metade do preço |

- Moedas só caem de humanoides e mortos com pertences, em pouca quantidade.
- Bestas e constructos não carregam nada; encontros aleatórios não rendem moedas.
- O XP de um combate é dividido entre você e os aliados sobreviventes.

</details>

<details>
<summary><b>4. Exploração, tempo e luz</b></summary>

#### Tempo

Nas masmorras o tempo conta em **turnos** de 10 minutos. Ao ar livre, cada dois turnos passam um dia: você come uma ração e, em terras frias, resiste ao frio ou sofre.

#### Fontes de luz

| Fonte | Duração | Mão | Observações |
| --- | --- | --- | --- |
| Tocha | 6 turnos (9 para anões) | ocupa uma | apaga com a nevasca; pode ser jogada ao redor |
| Lamparina | 12 turnos por frasco de óleo | ocupa uma | imune a vento e chuva; cada chama usa uma lamparina; só se larga, não se joga |
| Luz Fria | 6 turnos | livre | magia; azul; some ao descansar |

#### Luz do ambiente

| Condição | Efeitos |
| --- | --- |
| Luz clara · tocha, luar forte, auroras, locais iluminados | Sem penalidades. |
| Penumbra · noite sem lua, alvorada, crepúsculo | −2 para atacar, perceber e desarmar; não dá para vasculhar nem ler sem luz. Furtividade não é afetada. |
| Escuro total | Desvantagem ao atacar, perceber e desarmar; inimigos acertam com +2; cada passo pede DES CD 11 ou custa 1d4; não dá para vasculhar nem ler; visitas com o dobro da chance. |

**Elfos do Gelo, Goblin-kins e o Povo-Sapo** enxergam nas sombras e ignoram a penumbra, mas no escuro total sofrem como todos.

#### Acender uma luz

- Sem luz, nada reacende sozinho: é preciso **pederneira** e um teste de INT ou DES (CD 12, com desvantagem).
- Fora de combate, falhar não gasta tempo a cada tentativa: o período só passa depois de 1 a 6 falhas seguidas (sorteado). Quanto menor o limite, maior o risco de perder tocha, óleo, lamparina ou pederneira.
- Acenda a próxima tocha na chama da anterior e evite tudo isso.

#### Clima e noites

| Condição | Acender tocha | Efeito |
| --- | --- | --- |
| Vento ou chuva | INT ou DES CD 12 | — |
| Nevasca | CD 15, com desvantagem | apaga tochas acesas |
| Lamparina | sem teste de clima | imune |

Em céu aberto, cada região sorteia a noite: luar e auroras iluminam; céu limpo e estrelado dá penumbra; nublado, chuva e névoa viram escuridão total.

#### Mão ocupada

- Luz acesa ocupa uma mão: sem escudo, sem duas armas e sem arco. Armas pesadas só se a FOR permitir uma mão.
- Apagar a luz guarda os turnos restantes; reacender segue as regras de acender.
- Tudo fica no submenu **Luz** (também no pré-combate, sem gastar tempo).

#### Luzes dos aliados

- Cada aliado pode carregar uma luz, entregue por você ou acesa para ele.
- Quem segura luz luta com uma mão: **−2 no ataque, −1 no dano e −1 na CA**.
- Com 1 turno restante você escolhe: acender nova luz para ele, apagar ou deixar terminar.
- Pedir a luz de volta com a sua acesa apaga a dele (o resto é guardado).

#### Luz no chão (combate)

| Ação | Efeito |
| --- | --- |
| Largar a luz da mão | fica queimando no chão; a mão fica livre. Em chão molhado (chuva, neve, gelo, profundezas): d6 apaga com 1–3 (tocha) ou 1–2 (lamparina). |
| Acender e jogar uma tocha ao redor | ação própria, com chama já acesa no grupo ou no chão; pode apagar ao cair. |
| Escolher a luz | com tocha e lamparina à mão, o jogo pergunta qual acender; a tocha queima teia e pode ser jogada, a lamparina não. |
| Acender e largar uma lamparina | ação própria; precisa de lamparina livre e óleo; não quebra. |
| Pegar uma luz do chão | ação; ocupa a mão de novo. |

Ao fim do combate, com luz no grupo ou no lugar (ou tocha ainda acesa no chão), as luzes largadas e os tocos apagados são recolhidos. Sem luz, ficam no lugar e podem ser recolhidos à mão depois de acender uma luz ali.

#### Descanso

| Onde | Cura | Custo |
| --- | --- | --- |
| Acampar | 1d6 + nível PV | uma ração |
| Refúgio (estalagem, salão, vila) | tudo | — |

- Descansar devolve as magias e apaga tochas e lamparinas (o que resta fica guardado); a Luz Fria se dissipa.
- Não dá para descansar de novo em menos de 6 turnos.
- Curas de lugar (poças, canções) funcionam uma vez por descanso ou a cada dia inteiro (8 turnos).

</details>

<details>
<summary><b>5. Combate</b></summary>

#### Ordem do combate

- **Iniciativa** por rodada: d6 contra d6.
- **Moral:** quando o primeiro inimigo cai e quando metade cai, cada inimigo rola 2d6 contra o seu moral e foge se passar. Criaturas de mente primitiva, chefes, mortos-vivos, constructos, limos, espíritos e deuses **nunca fogem**.
- **Surpresa:** quem não é notado ataca primeiro; no escuro a surpresa se perde com facilidade.

#### Ações

| Ação | O que faz |
| --- | --- |
| Atacar | d20 + bônus contra a CA do alvo. |
| Defender-se | +2 de CA até o fim da próxima fase dos inimigos; pode virar aparar, bloquear ou esquivar com contra-ataque. |
| Magias, itens e habilidades | cura, luz, feitiços, poções e habilidades de classe. |
| Parlamentar | só com criaturas que entendem palavras; pode virar pedágio. |
| Fugir | DES CD 10 + inimigos vivos; veja Fuga. |
| Luz | acender, largar ou pegar luz do chão (veja Exploração). |

#### Defender-se em detalhe

- Se o golpe cair dentro da margem do bônus, ele só erra por causa da defesa: você **apara** na lâmina ou **bloqueia** no escudo e contra-ataca (FOR), ou **esquiva** e crava uma punhalada (DES, +1d6). Vale o atributo maior.
- Sem arma corpo a corpo nem escudo, só dá para esquivar.
- Se a CA não bastar, uma **salvaguarda de esquiva** (CD 11 a 18, conforme a folga) pode evitar o dano; usa sempre DES.
- **Crítico natural** sempre acerta, ignora a CA e não pode ser esquivado.
- **Destino humano** também vale aqui: se um golpe fosse acertar você (menos crítico), o inimigo repete o d20 e vale o menor; se ele acertar mesmo assim, esse dano não devolve o Destino.
- O contra-ataque acerta sozinho e é sempre crítico (dano dos dados dobrado).
- **Ataque furtivo** (Andarilho): uma vez por combate; também vale contra alvo dormindo e na rodada de surpresa.

#### Morte

Com 0 PV, role `d20 + CON` contra CD 11 (+2 por cicatriz).

| Resultado | Efeito |
| --- | --- |
| Passou | fica com 1 PV, ganha uma cicatriz e perde 1 PV máximo |
| Falhou | morre, sem retorno |

#### Estados

| Estado | Efeito | Como sair |
| --- | --- | --- |
| Envenenado ☠ | dano contínuo: 1 a cada 6 rodadas em combate, 3 por turno na exploração; não dorme | Antídoto (cura na hora) ou vencer o veneno (CON 13 após cada dano; Povo-Sapo +4, Anão +2) |
| Doente 🤢 | o próximo descanso recupera só 1 PV; depois a doença passa | Antídoto (cura na hora) ou descansar (a doença passa, mas custa o descanso) |
| Sono / paralisado | perde as rodadas | passa com o tempo |
| Cego | ataca às cegas (desvantagem) | passa em poucas rodadas |
| Preso na teia 🕸 | desvantagem em ataques, testes e salvaguardas (menos para escapar); inimigos atacam com vantagem; Defender-se dá só +1; não foge | Escapar, Cortar ou Queimar (abaixo) |
| Engolfado 🫧 | fora da luta, sofre ácido; prende o fôlego por alguns turnos | FOR 16; um aliado puxa (FOR 14, leva 1d4); matar a criatura liberta todos |
| Sufocando 😮‍💨 | acabou o fôlego dentro do engolfamento: 1d6 por turno, além do ácido | sair do engolfamento |
| Confuso / cego | −2 nos ataques por poucas rodadas | passa com o tempo; o Antídoto cura a confusão |
| Arma enferrujada 🦠 | −1 de dano; permanece depois de descansar | conserto numa forja ou num refúgio (5 a 10 po) |
| Faminto 🍖 | perde 1 PV por refeição que falta | comer uma ração |

> Todos os estados aparecem como marcadores na barra de vida e, na Ficha, no bloco Estados.

Presos e paralisados correm o risco do **golpe de misericórdia**: acerto automático e crítico, e morte certa se nenhum aliado livre puder interromper.

#### Sair da teia

| Opção | Teste | Custo e efeito |
| --- | --- | --- |
| Escapar | FOR CD 12 (−1 por PV de teia já cortado) | tudo ou nada; sem ferramenta; falhar gasta a ação |
| Cortar | ataque contra CA 10; só lâmina (arma de impacto não corta) | o dano da arma tira PV da teia (5 PV); libera quando acabam |
| Queimar | sem teste | exige uma **tocha** na mão (lamparina e Luz Fria não servem); solta na hora; você leva 1d4 de fogo |

#### Fuga

- Teste de DES, CD 10 + número de inimigos vivos.
- Aliado **preso na teia ou engolfado bloqueia a fuga**: ninguém é deixado para trás.
- Cada membro dormindo ou paralisado soma +2 à CD.
- Quem foge deixa os inimigos por perto: descansar ou demorar-se uns 8 turnos no mesmo lugar os traz de volta (descansando, eles atacam com surpresa). Ir para outro lugar quebra o rastro.

#### Chefes

Um chefe não some se você foge, se esgueira ou paga: ele fica onde estava até ser derrotado. Alguns bloqueiam a passagem adiante; enquanto vivem, você só pode voltar.

#### Antes da luta

- O menu **Magias, itens e habilidades** permite se curar e usar itens sem gastar tempo nem perder a decisão.
- Acender luz diante de inimigos que ainda não agiram pode chamar atenção: no escuro a chama é um farol (reagem em 1–3 num d6); com luz no ambiente, só em 1.
- **Tiro de abertura:** se o disparo furtivo do arco abate o alvo, os outros reagem com 1–2 num d6; sem reação, você pode disparar de novo ou atacar com a surpresa.
- Se a luz falha com inimigos por perto, o barulho rola nova reação: continuar oculto, ficar sem vantagem ou ser ouvido e atacado de surpresa.

</details>

<details>
<summary><b>6. Armas e armaduras</b></summary>

#### Armaduras

Toda armadura exige Força, como as armas, e qualquer classe pode vesti-la.

| Tipo | CA | Dano | Destreza e furtividade |
| --- | --- | --- | --- |
| Pano · roupas, mantos | +1 | sem redução | sem exigência de FOR; algumas ampliam magias |
| Leve · couro | média | reduz 1 | sem limite de DES; boa para furtividade |
| Pesada · malha, placa | alta | reduz cada golpe que acerta (mín. 1) | limita o bônus de DES |

> A redução vale só contra golpes de inimigos, não contra armadilhas, frio ou fome.

#### Força que falta

| Item | Faltando 1–2 (armas: 1–3) | Faltando 3 (armas: 4) ou mais |
| --- | --- | --- |
| Armadura | −1 de CA e de furtividade por ponto | não consegue vestir |
| Escudo | −1 de CA por ponto | não consegue usar |
| Arma | −1 em ataque e dano por ponto | não consegue empunhar |

#### Mãos

Você tem uma **mão principal** e uma **secundária**. A secundária recebe um escudo ou uma arma leve (adaga, espada curta, maça, machado de mão, cajado).

| Estilo | Regras |
| --- | --- |
| Arma + escudo | o escudo dá CA; pode bloquear. |
| Duas armas | dois golpes por turno: principal −1 no ataque, secundária −2 (−1 com DES 14, 0 com DES 17), sem FOR no dano da secundária. Duas adagas exigem duas adagas. |
| Duas mãos | compensa até 2 pontos de FOR; sem penalidade, dá +1 de dano (corte e peso) ou +1 de ataque (ágeis e focos). Guarda o escudo. |
| Força excepcional | FOR igual ao requisito + 2 permite empunhar arma pesada com uma mão: −2 no ataque, −1 no dano. Arcos nunca. |
| Desajeitado | sem DES 11 nem FOR 13: −2 na principal e −4 na secundária. |

- Armas pesadas, arcos e machados grandes ocupam as duas mãos; escudo não conta enquanto empunhadas.
- Cada arma exige um atributo mínimo (FOR para lâminas e machados, DES para arcos).
- Com luz na mão, armas pesadas só se a FOR permitir uma mão.

#### Arcos e lanças

- **Arcos:** disparo furtivo antes da luta (+4 para acertar, +1d6 de dano; o Andarilho soma o furtivo). Se o alvo cair, os outros começam surpresos.
- **Lanças:** +1 de CA enquanto empunhadas e +2 na iniciativa; podem ser arremessadas e recolhidas depois. O arremesso furtivo tem **vantagem** (2d20, vale o maior) e todo arremesso soma **FOR ou DES** (o maior) na iniciativa do próximo turno.

</details>

<details>
<summary><b>7. Magia</b></summary>

#### Espaços de magia

- Cada espaço permite **uma conjuração** até o próximo descanso.
- Os espaços iniciais da classe não crescem com o nível.
- Cada magia nova aprendida (com um mestre ou num grimório) libera **1 espaço extra**, de forma permanente.

#### Magias

| Magia | Efeito | Uso |
| --- | --- | --- |
| Dardo Gélido | Um raio de gelo acerta sem falhar: 1d6 + nível de dano. | combate |
| Luz Fria | Uma luz azul substitui a tocha por 6 turnos. | combate e fora de combate |
| Sono | Adormece inimigos de até (nível+1) DV por 3 rodadas. Mortos e constructos resistem. | combate |
| Charm Spell | Um humanoide faz teste de SAB ou vira seu amigo. Fora de combate, +4 numa reação. | combate e fora de combate |
| Shield of Spring | +4 CA por 3 rodadas, em você ou em um aliado. | combate |
| Ler Runas | Revela o que há nas salas ligadas à atual: inimigos, armadilhas, tesouros e quem vive nelas. | fora de combate |
| Cura | Cura 1d6 + nível PV. | combate e fora de combate |
| Bênção | +1 em ataque e salvaguardas por 3 rodadas. | combate |

#### Cajados, cetros e vestes

Cajados, cetros e outras armas mágicas são **focos**: em qualquer mão, amplificam suas magias (dano, cura, espaços ou outros efeitos). Vestes mágicas amplificam enquanto vestidas. Vários focos somam.

#### Em aliados

Cura, Shield of Spring e Bênção podem ser lançadas em você ou em um aliado. A Bênção dá +1 nos ataques do aliado por 3 rodadas (em você, +1 em ataques e salvaguardas).

#### Habilidades e itens

- **Expulsar Mortos** (Sacerdote, uma vez por descanso, só em combate): para cada morto-vivo role 2d6 + nível contra 7 + os DV dele; quem passa é desfeito. Chefes mortos recuam e perdem 2 rodadas.
- **Luz Fria:** substitui a tocha por 6 turnos e não ocupa a mão; vale na exploração, no pré-combate (sem tempo) e em combate (gasta a ação).
- **Pedra de Runas:** revela o que há na sala vizinha e avisa de perigos grandes por perto. Não se lê no escuro e não se gasta se você falhar por falta de luz.

</details>

<details>
<summary><b>8. Aliados e alianças</b></summary>

#### Companheiros

- Lutam ao seu lado, têm nível e tabela de XP próprios (até o nível 8) e a cada nível você escolhe entre +PV ou +1 de ataque para eles.
- Se caírem em combate, não voltam.
- Aliados também lutam com desvantagem no escuro e têm −2 na penumbra.

#### Cura e comida

| Situação | Efeito |
| --- | --- |
| Poções, ensopados, magia Cura | use o item e escolha o alvo |
| Acampar | 1d6 + 1 PV para cada um |
| Refúgio | cura por completo |
| Ração | uma por pessoa, você primeiro |
| Sem ração | perde 1 PV por refeição, não se cura acampando e abandona o grupo ao chegar a 0 |

#### Estados nos aliados

- Veneno, doença, fome, cegueira, paralisia, teia, engolfamento e sufocamento aparecem como marcadores na barra de vida deles e na Ficha.
- O **veneno persiste depois da luta**: 1 PV a cada 6 rodadas em combate e 2 por turno na exploração, com chance de vencê-lo. Cura: Antídoto (escolha o alvo) ou Curandeiro.
- **Doença:** o aliado doente recupera só 1 PV no próximo descanso; o Antídoto cura (escolha o alvo).
- Aliados livres cortam a teia de quem está preso e tentam se soltar sozinhos.

#### Curandeiro do Povo-Sapo

- 3 magias (Cura, Bênção e Escudo) e 3 espaços, recarregados ao descansar ou com um Mana Flask.
- Em combate precisa de 4 em 1d4 para se concentrar; cura quem estiver com metade dos PV ou menos, abençoa quem errou duas vezes e, sem nada urgente, protege com Escudo. Quando não consegue, ataca com a adaga.
- Fora de combate, cura o seu veneno. Tem +4 contra veneno.
- Para recrutá-lo: ganhar a confiança do Rei Sapo (CAR) e a dele (SAB), CD 12. Sem assinar a Aliança Tribal a CD sobe 3 e há menos tentativas.

#### Aliança de Tribal Alliance

Só anões, elfos do gelo e o Povo-Sapo podem assinar. Humanos e goblins podem visitar o salão, mas o pergaminho não aceita o nome deles.

</details>

<details>
<summary><b>9. O mundo</b></summary>

#### Regiões e faixas

- Cada disco de Mountain Realm é uma **região**; cada faixa é um **lugar**, e o nome diz o que há nele.
- O tipo da faixa (chefe, tesouro, chave, refúgio) vem do título.
- As faixas marcadas com † são improvisadas, porque só três títulos do disco Rustborn foram confirmados.

#### Chamado Profundo

- Mega masmorra gerada ao acaso, de cinco andares. As **salas e as criaturas** têm nomes **originais**, escritos para o jogo no clima sombrio de Shadowdark (as regiões do mapa continuam batizadas pelos discos).
- Quase todas as salas são escuras e o nome da próxima só aparece depois que você a pisa. Ali não se recua: é esgueirar-se ou lutar.
- Há passagens trancadas por enigma e **passagens secretas** (Vasculhar, INT CD 14, ou 10 com a dica). As dicas ficam nas salas e só se leem com luz; o Diário guarda todas.
- Passagens secretas descobertas aparecem em verde no mapa e no menu.

| Tipo de sala | O que esperar |
| --- | --- |
| Combate | criaturas do andar; quanto mais fundo, mais perigosas e numerosas |
| Tesouro | baús e relicários, às vezes trancados ou armadilhados |
| Perigo | armadilhas e obstáculos que pedem um teste ou uma escolha |
| Memória | inscrições, dicas e páginas de bestiário (só se leem com luz) |
| Encontro | alguém que conversa, negocia ou vende |
| Santuário | altares com bênçãos e riscos |
| Descanso | um canto seguro para acampar |

> Cada andar tem uma entrada, camadas de salas ligadas entre si, becos com recompensa e uma saída (escada ou chefe). O nome e o tipo da próxima sala só se revelam depois de pisá-la.

#### Portas e fechaduras

| Porta | Força bruta | Gazua |
| --- | --- | --- |
| Madeira | FOR CD 12 | DES CD 12 |
| Ferro | FOR CD 16 | DES CD 15 |

> Andarilhos somam +2 com a gazua. A gazua é barata e quebra a cada falha. No escuro, examinar, destrancar e arrombar têm desvantagem.

- Força bruta leva 1 turno; falhar numa porta de ferro ou num baú custa 1 PV.
- **Falha crítica (1 natural):** a gazua quebra na fechadura, que emperra (só a força bruta resolve, CD +2); na força bruta você se machuca (1d4, nunca letal) e a gazua passa a ter CD +2. O estrondo pode atrair visita (50%).
- Uma porta sempre pode ser arrombada: nunca isola o andar de vez.

#### Baús

- Ao examinar, faça um teste de percepção (SAB CD 12): nem todo baú é o que parece.
- Há baús comuns, **armadilhados** (agulha, dardos, runa ou gás; se você percebeu, pode desarmar) e coisa pior, do 2º andar em diante.
- Quem percebe o perigo age primeiro; quem não percebe é pego de surpresa ao abrir.
- Os baús guardam tesouro, gazuas e equipamento exclusivo do Chamado Profundo, que não se repete.

#### Pedágios e negociação

Em combate, **Parlamentar** pode acabar em pedágio. O preço depende do **tier** do inimigo (o maior DV do grupo).

| Tier | DV | O que pedem |
| --- | --- | --- |
| 1 | 1 | ouro |
| 2 | 2–3 | ouro mais caro (×1,5) ou um item de valor da mochila (30 po ou mais; os equipados e os de missão ficam de fora) |
| 3 | 4–5, ou qualquer fera no grupo | não ligam para ouro: pedem o item mais valioso ou um aliado em sacrifício (que não volta) |
| 4 | 6 ou mais, e chefes | não negociam |

> Preço em ouro: 8 + 6 por DV + 2 por nível, por inimigo. Feras e criaturas sem mente nunca entendem palavras. Se você não tem nada que interesse, a conversa acaba.

#### Desabamento

- Um teto que cede não se desarma: você corre ou evita.
- **Correr pela passagem** (DES CD 13): passou, atravessa sem dano e o teto cai atrás; falhou, leva 1d8 (metade com salvaguarda de DES) e o teto cai à frente.
- **Evitar com cuidado** custa 1 turno e escora o teto: nada desaba.
- Sem perceber a armadilha, você leva o dano.
- Uma passagem soterrada nunca mais abre, mas o andar nunca fica dividido: sempre sobra um caminho entre todas as salas.

</details>

<details>
<summary><b>10. Interface e temas</b></summary>

#### Teclado

O jogo todo funciona sem mouse.

| Tecla | Ação |
| --- | --- |
| ↑ ↓ ← → | movem o foco para o vizinho mais próximo; nas abas, ← → trocam de aba e ↑ na primeira linha volta às abas |
| Enter | confirma (num único caminho, como "Continuar", segue direto) |
| 1 a 9 | escolhem a opção de mesmo número |
| A S I M D R | abas: Aventura, Ficha, Mochila, Mapa, Diário, Regras |
| T | troca o tema |
| Espaço, Enter ou clique | no tema Ambiente, pulam a espera das animações |

#### No celular

- O cabeçalho mostra só o essencial (PV, CA, tochas e luz); toque em **mais** para ver nível, XP, ouro, rações e o seletor de tema.
- Na aba Aventura, **Combate**, **Narrativa** e **Comandos** são seções que se recolhem com um toque no título. O jogo lembra a sua escolha.
- Em telas muito baixas a Narrativa já começa recolhida. Com o celular deitado, o texto fica à esquerda e os comandos à direita.
- O botão de tela cheia fica ao lado do título.

#### Temas

| Tema | Estilo |
| --- | --- |
| Mountain Realm | padrão |
| Shadowdark Positive | preto no branco, alto contraste |
| Shadowdark Negative | branco no preto, alto contraste |
| Depths | branco no preto, sem áreas invertidas |
| Swamp Kingdom | grafite sobre papel envelhecido |
| Goblin War | preto, azul-esverdeado (#00877c) e vermelho foscos e envelhecidos |
| Ambiente | dinâmico e animado em tempo real (veja abaixo) |

> Acentos: vermelho sangue (dano, perigos), ouro velho (moedas e tesouro), magia fria (feitiços e Luz Fria) e laranja (tochas, lamparinas e forjas). A escolha fica salva no navegador.

#### Tema Ambiente

- O céu muda com a hora; penumbra, nublado e chuva escurecem a tela; a região dá a sua cor.
- Chuva, neve, nevasca, vento, névoa, tempestade, luar, estrelas e auroras seguem o clima.
- Cada fonte de luz tem seu jeito: tocha, lamparina, Luz Fria, luar, gelo e cristal. Tochas jogadas ou largadas no chão ganham chama própria.
- Golpes, flechas e magias têm animação, tocam em ordem de iniciativa e o log espera cada impacto.
- O ⚡ ao lado do seletor liga ou desliga clarões; sem escolha, vale "reduzir movimento" do sistema.

</details>

<details>
<summary><b>11. Licença e créditos</b></summary>

#### Versão

Mountain Realm RPG **v1.0.2**: uma quest (a travessia de Mountain Realm), em português do Brasil.

- Código sob licença **MIT**.
- Publicado por **AshenDesk**; código do jogo por **Bandeirinha**.

#### Licença

O código é livre sob a licença MIT. A música, o nome Mountain Realm, os títulos dos discos e as marcas de terceiros não estão cobertos por ela: pertencem a seus donos (Simon Heath e a gravadora Cryo Crypt; Tales Under the Oak, na parceria de Tribal Alliance).

As regras citam Dungeons & Dragons e Shadowdark RPG apenas como inspiração. Detalhes em LICENSE, THIRD_PARTY_NOTICES.md e CREDITS.md. Os discos estão em cryocrypt.bandcamp.com: ouça o da região em que você está.

</details>

<!-- REGRAS:FIM -->

<img src="assets/divisor.svg" alt="" width="100%">

## Console do Mountain Realm
O arquivo [`console.html`](console.html) (o guia "Console do Mountain Realm") é uma **página-guia de ferramentas** para testar e explorar o jogo. Ela traz uma biblioteca (`MR`) que você cola no console do navegador, um **montador de comandos** e a lista de todos os atalhos.
Abra pela web: <https://ashendesk.github.io/The-Mountain-Realm-OSR-unofficial/console.html>

> ⚠️ **Aviso de spoilers:** o guia cita chefes, finais e mecânicas do Chamado Profundo. Quem quer jogar às cegas deve evitá-lo.

### O que ele faz
| Recurso | Descrição |
|---|---|
| **Builds por classe** | 8 personagens prontos (2 por classe), com ancestralidade, atributos, armas, armadura e magias |
| **Montador de comando** | formulário que monta o comando `MR.criar(...)` com nível, andar, tochas, óleo, **lamparinas**, pederneiras, rações, ouro, chaves, aliados e equipamento |
| **Viagem rápida** | teleporta para qualquer região, faixa ou andar do Chamado Profundo |
| **Luz e clima** | acende ou apaga tochas e lamparinas, muda a hora e a noite |
| **Combate de teste** | começa lutas, deixa inimigos com 1 PV, cria cenários de teia, cubo e outros |
| **Recursos** | soma ouro, XP, tochas, óleo, rações, itens, magias e aliados |

### Como usar
1. Abra o jogo e aperte **F12** (ferramentas do navegador), aba **Console**.
2. No seletor de contexto (onde aparece `top`), escolha o **frame do jogo**; sem isso, o console não enxerga o estado do jogo.
3. Copie o script do guia (ou `tools/mr_console.js`), cole no console e aperte Enter.
4. Rode `MR.guia()` para ver os comandos ou monte um no formulário do guia.

```js
MR.builds()                                                     // lista as 8 builds
MR.criar('guerreiro', 'muralha', {nivel: 4, prof: 2,            // cria e desce ao Chamado Profundo
          tochas: 8, oleo: 6, lamparinas: 2, ouro: 300})
MR.iluminacao({tochas: 10, oleo: 5, lamparinas: 3, pederneira: 4})
MR.status()                                                     // resumo do personagem
```

### Opções de luz da montagem
| Opção | Efeito |
|---|---|
| `tochas` | quantidade de tochas na mochila |
| `oleo` | frascos de óleo (combustível das lamparinas) |
| `lamparinas` | **quantidade de lamparinas** (0 não leva nenhuma; cada chama acesa usa uma lamparina) |
| `lamparina: true` | atalho antigo: leva 1 lamparina |
| `pederneira` | quantidade de pederneiras (0 tira todas) |

Se `lamparinas` não for informada e houver óleo, a build leva 1 lamparina.

> O script **cria um personagem novo e substitui o jogo atual**. O save só é regravado quando você roda `MR.salvar()` ou joga normalmente depois; para voltar atrás, recarregue a página antes de salvar.

## Desenvolvimento
Sem dependências além do Node.js (só para montar o arquivo final).

```bash
node build.js        # junta src/*.js e src/head.html no index.html
npm test             # testes automatizados
npm run regras       # regenera docs/REGRAS.md e o bloco de Regras deste README
```

| Pasta ou arquivo | Conteúdo |
|---|---|
| `src/` | código-fonte: `world` (regiões), `data` (monstros, itens, magias), `engine` (motor, luz, tempo), `combat`, `scenes`, `npcs`, `ui`, `head.html` (CSS) |
| `index.html` | o jogo: arquivo único gerado por `build.js` (o GitHub Pages serve este arquivo) |
| `console.html` | guia de console e montador de builds (página independente) |
| `tools/` | `mr_console.js` (biblioteca `MR`) e `regras_md.js` (gera as Regras em Markdown) |
| `docs/` | `REGRAS.md` e a página do idioma inglês |
| `assets/` | banner e divisor animados (SVG) deste README |
| `tests/` | testes automatizados simples (Node) |

## Idiomas
O jogo e as Regras estão em **português do Brasil**. Uma versão em **inglês** está nos planos: veja [`docs/README.en.md`](docs/README.en.md).

## Licença e créditos
- **Código e textos originais:** [MIT](LICENSE), © 2026 Bandeirinha / AshenDesk.
- **Música, nomes e marcas de terceiros:** não estão cobertos pela MIT. Veja [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
- **Créditos:** [CREDITS.md](CREDITS.md). Os discos de *Mountain Realm* podem ser ouvidos em <https://cryocrypt.bandcamp.com>.
- As **salas e criaturas do Chamado Profundo** têm nomes originais, escritos para este projeto.
