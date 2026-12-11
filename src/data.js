/* ===== DADOS: monstros, itens, classes, magias, NPCs, rumores ===== */

/* hd = dados de vida (d8), ac = CA, atk = bônus, dmg = dado, mor = moral (2d6), xp, tags */
const MONSTROS = {
  goblin:          { nome: 'Goblin', hd: 1, ac: 12, atk: 1, dmg: '1d6', mor: 7, xp: 10, tags: ['goblin', 'humanoide'], tesouro: 6 },
  lobo:            { nome: 'Lobo Cinzento', hd: 2, ac: 12, atk: 2, dmg: '1d6', mor: 8, xp: 20, tags: ['besta'], tesouro: 0 },
  lobo_gelo:       { nome: 'Lobo de Gelo', hd: 3, ac: 13, atk: 3, dmg: '1d8', mor: 9, xp: 40, tags: ['besta'], tesouro: 0 },
  troll_neve:      { nome: 'Troll da Neve', hd: 4, ac: 13, atk: 4, dmg: '1d8', mor: 9, xp: 80, tags: ['besta', 'humanoide'], regen: 2, tesouro: 40, esp: 'Regenera 2 PV por rodada. Fogo impede.' },
  rei_troll:       { nome: 'O Rei Troll', hd: 7, ac: 15, atk: 7, dmg: '2d6', mor: 11, xp: 300, tags: ['besta', 'humanoide'], regen: 3, tesouro: 0, boss: true, esp: 'Regenera 3 PV por rodada.' },
  esqueleto:       { nome: 'Esqueleto', hd: 1, ac: 12, atk: 1, dmg: '1d6', mor: 12, xp: 10, tags: ['morto'], mindless: true, tesouro: 4 },
  esqueleto_elfico:{ nome: 'Costelas Élficas', hd: 2, ac: 13, atk: 3, dmg: '1d6', mor: 12, xp: 25, tags: ['morto'], mindless: true, ranged: true, sono: true, esp: 'Canção gélida: às vezes lança Sono (SAB 13 ou você perde 2 rodadas; elfos são imunes).', tesouro: 12 },
  ghoul:           { nome: 'Mãos que Arranham', hd: 2, ac: 12, atk: 2, dmg: '1d4', mor: 10, xp: 35, tags: ['morto'], mindless: true, esp: 'Garras paralisam (SAB 12, ou perde a rodada).', par: true, tesouro: 8 },
  monge_fungo:     { nome: 'Monge-Fungo da Lua', hd: 2, ac: 11, atk: 1, dmg: '1d4', mor: 7, xp: 30, tags: ['humanoide', 'fungo'], esp: 'Esporos: CON 12 ou fica confuso (-2 em ataques por 3 rodadas) e envenenado. Sob a lua cheia ficam mais perigosos: +2 ataque, dano 1d6, mais PV e esporos CD 14.', esporos: true, tesouro: 10 },
  fauno_hostil:    { nome: 'Fauno Selvagem', hd: 2, ac: 13, atk: 2, dmg: '1d6', mor: 8, xp: 20, tags: ['humanoide'], tesouro: 6 },
  coveiro:         { nome: 'Coveiro Enlouquecido', hd: 3, ac: 11, atk: 3, dmg: '1d8', mor: 9, xp: 40, tags: ['humanoide'], tesouro: 20 },
  espectro_principe:{nome: 'Espectro do Príncipe', hd: 4, ac: 13, atk: 4, dmg: '1d6', mor: 12, xp: 90, tags: ['morto', 'espirito'], esp: 'Toque drena força (-1 FOR até descansar).', tesouro: 0 },
  rei_vivo:        { nome: 'O Rei Que Vive', hd: 6, ac: 15, atk: 6, dmg: '1d10', mor: 12, xp: 250, tags: ['morto', 'humanoide'], boss: true, tesouro: 0, esp: 'Quando cai pela primeira vez, levanta com metade da vida.', levanta: true },
  dama_sombria:    { nome: 'Dama Sombria', hd: 3, ac: 13, atk: 3, dmg: '1d6', mor: 10, xp: 70, tags: ['morto', 'humanoide'], esp: 'Beijo: SAB 13 ou ela escolhe: causar 1d4 de dano e se curar, ou se curar 1d4+1 à custa de 1 PV máximo seu (permanente). Pode lançar Sono (SAB 13 ou você perde 2 rodadas).', beijo: true, sono: true, tesouro: 30 },
  guerreiro_caido: { nome: 'Guerreiro Caído', hd: 5, ac: 15, atk: 5, dmg: '1d10', mor: 12, xp: 180, tags: ['morto', 'humanoide'], boss: true, tesouro: 0, esp: 'Levanta uma vez com metade da vida.', levanta: true },
  sapo_guerreiro:  { nome: 'Guerreiro Sapo', hd: 1, ac: 12, atk: 1, dmg: '1d6', mor: 8, xp: 10, tags: ['humanoide', 'sapo'], tesouro: 8 },
  elfo_gelo:       { nome: 'Elfo do Gelo', hd: 2, ac: 14, atk: 3, dmg: '1d8', mor: 9, xp: 30, tags: ['humanoide', 'elfo'], tesouro: 20 },
  soldado_imperio: { nome: 'Soldado do Império', hd: 2, ac: 14, atk: 2, dmg: '1d8', mor: 9, xp: 30, tags: ['humanoide'], tesouro: 15 },
  golem_ferrugem:  { nome: 'Golem de Ferrugem', hd: 5, ac: 15, atk: 5, dmg: '2d6', mor: 12, xp: 150, tags: ['constructo'], mindless: true, boss: true, tesouro: 0, esp: 'Corrói sua arma (-1 de dano até consertar, DES 13 evita).', ferrugem: true },
  deus_caido:      { nome: 'Fragmento de Deus Caído', hd: 12, ac: 18, atk: 7, dmg: '2d6', mor: 12, xp: 400, tags: ['deus'], boss: true, tesouro: 0, esp: 'Três fases. Luz Sagrada que falha como lâmpada (SAB 13 ou cego); Dardo Dourado conjurado em um turno, crítico automático no seguinte (aja em 2d6 segundos); a partir da fase II engole flechas e raios.', luz: true },
  besta_sombria:   { nome: 'Besta Sombria', hd: 3, ac: 13, atk: 3, dmg: '1d6', mor: 9, xp: 60, tags: ['besta'], esp: 'Ataca duas vezes por rodada.', dupla: true, tesouro: 0 },
  minotauro:       { nome: 'Minotauro', hd: 6, ac: 14, atk: 6, dmg: '1d12', mor: 11, xp: 200, tags: ['besta', 'humanoide'], boss: true, tesouro: 0, esp: 'Investida: no primeiro ataque, +4 de dano.', investida: true },
  armadura_animada:{ nome: 'Armadura Animada', hd: 4, ac: 16, atk: 4, dmg: '1d8', mor: 12, xp: 100, tags: ['constructo'], mindless: true, tesouro: 0 },
  sarcofago:       { nome: 'Múmia do Sarcófago', hd: 3, ac: 13, atk: 3, dmg: '1d6', mor: 12, xp: 60, tags: ['morto', 'humanoide'], mindless: true, esp: 'Toque apodrece: CON 12 ou não recupera PV no descanso seguinte.', doenca: true, tesouro: 25 },
  cavaleiro_calado:{ nome: 'Cavaleiro Calado', hd: 4, ac: 16, atk: 5, dmg: '1d10', mor: 12, xp: 120, tags: ['morto', 'humanoide'], tesouro: 60 },
  verme_obsidiana: { nome: 'Verme de Obsidiana', hd: 4, ac: 14, atk: 4, dmg: '1d10', mor: 11, xp: 90, tags: ['besta'], tesouro: 0 },
  /* Bestiário do Chamado Profundo: nomes que só existem lá embaixo, no espírito de Shadowdark (a luz é um recurso, e a escuridão come). */
  enxame_noturno:  { nome: 'Enxame de Mantos-Noturnos', hd: 1, ac: 12, atk: 2, dmg: '1d4', mor: 8, xp: 20, tags: ['besta'], mindless: true, esp: 'Batem as asas na sua luz: DES 12 ou a chama se apaga.', apagaluz: true, tesouro: 0 },
  sugador_teto:    { nome: 'Sugador do Teto', hd: 1, ac: 13, atk: 3, dmg: '1d3', mor: 8, xp: 25, tags: ['besta'], esp: 'Cai do teto. Cura-se com o sangue que bebe.', sangra: true, tesouro: 0 },
  ratazana_cripta: { nome: 'Ratazana-de-Cripta', hd: 1, ac: 11, atk: 1, dmg: '1d4', mor: 7, xp: 10, tags: ['besta'], esp: 'Mordida suja: CON 11 ou fica doente.', doenca: true, tesouro: 0 },
  rastejador_parede:{nome: 'Rastejador das Paredes', hd: 2, ac: 14, atk: 3, dmg: '1d6', mor: 9, xp: 45, tags: ['besta'], esp: 'Anda pelo teto. Espreme tochas contra a pedra: DES 12 ou a luz se apaga.', apagaluz: true, tesouro: 0 },
  tecela_sombras:  { nome: 'Tecelã de Sombras', hd: 3, ac: 13, atk: 3, dmg: '1d6', mor: 9, xp: 70, tags: ['besta'], esp: 'Embosca do teto, lança teia à distância, cospe veneno e some nas sombras. No alto, golpes corpo a corpo não a alcançam. Fogo queima a teia e a derruba.', aranha: true, tesouro: 4 },
  gelatina_fria:   { nome: 'Cubo de Gelatina Fria', pvFixo: 34, hd: 4, ac: 10, atk: 3, dmg: '1d8', mor: 12, xp: 90, tags: ['lodo'], mindless: true, gel: true, engolfa: true, paralisaAcido: true, apagaSempre: true, imuneFrio: true, esp: 'Limo de mente primitiva: não entende palavras, não negocia. Avança sem parar e tenta engolfar alguém a cada turno (DES 13); dentro dele: restrito, sufoca, 1d8 de ácido por turno, e escapar à força exige FOR 16. O grupo pode se afastar de 1 a 6 vezes (d6) antes de ter que fugir ou enfrentar. Todo dano ácido: CON 12 ou paralisa 1d4 rodadas. Apaga e destrói tochas. Imune a frio, ácido, eletricidade, sono, charme e medo.' },
  mimico_bau:      { nome: 'Baú Faminto', hd: 3, ac: 12, atk: 3, dmg: '1d8', mor: 12, xp: 80, tags: ['aberracao'], mindless: true, esp: 'Parece um tesouro. Na primeira rodada morde com +4 de dano.', investida: true, tesouro: 35 },
  sombra_faminta:  { nome: 'Sombra Faminta', hd: 3, ac: 14, atk: 4, dmg: '1d6', mor: 12, xp: 100, tags: ['morto', 'espirito'], mindless: true, esp: 'Seu toque drena força (CON 12 ou -1 FOR até descansar).', drenaFOR: true, tesouro: 0 },
  basilisco_fendas:{ nome: 'Basilisco das Fendas', hd: 5, ac: 15, atk: 5, dmg: '1d10', mor: 11, xp: 190, tags: ['besta'], esp: 'O olhar endurece a carne: CON 13 ou fica rígido e perde a rodada.', olhar: true, tesouro: 20 },
  carnical_rastejante:{nome: 'Carniçal Rastejante', hd: 4, ac: 13, atk: 4, dmg: '1d6', mor: 12, xp: 120, tags: ['morto'], mindless: true, esp: 'Arrasta-se até você. Garras paralisam (SAB 12).', par: true, dupla: true, tesouro: 10 },
  devorador_luz:   { nome: 'Devorador de Luz', hd: 4, ac: 13, atk: 4, dmg: '1d8', mor: 12, xp: 140, tags: ['aberracao', 'besta'], esp: 'Come chamas. Cada golpe que acerta apaga a sua luz.', apagaSempre: true, tesouro: 0 },
  cavaleiro_oco:   { nome: 'Cavaleiro Oco', hd: 5, ac: 16, atk: 5, dmg: '1d10', mor: 12, xp: 170, tags: ['constructo', 'morto'], mindless: true, esp: 'Armadura sem ninguém dentro. Investe no primeiro golpe (+4).', investida: true, tesouro: 0 },
  ceifador_poco:   { nome: 'Ceifador do Poço', hd: 5, ac: 14, atk: 6, dmg: '1d12', mor: 11, xp: 210, tags: ['aberracao'], esp: 'Sussurra o seu nome: apaga a luz (DES 13) e drena força (CON 12).', apagaluz: true, apagaCD: 13, drenaFOR: true, tesouro: 0 },
  amalgama_ossos:  { nome: 'Amálgama de Ossos', hd: 6, ac: 15, atk: 6, dmg: '2d6', mor: 12, xp: 240, tags: ['morto'], mindless: true, esp: 'Muitos esqueletos feitos um só. Regenera 1 PV por rodada.', regen: 1, tesouro: 0 },
  arauto_sem_rosto:{ nome: 'Arauto Sem Rosto', hd: 6, ac: 15, atk: 7, dmg: '1d12', mor: 12, xp: 300, tags: ['aberracao', 'espirito'], esp: 'Uma voz sem boca: SAB 14 ou -2 em ataques por 2 rodadas. Apaga a luz (DES 12).', voz: true, apagaluz: true, tesouro: 0 },
  rei_sem_nome:    { nome: 'O Rei Sem Nome', hd: 9, ac: 16, atk: 8, dmg: '2d8', mor: 12, xp: 600, tags: ['morto', 'humanoide'], boss: true, tesouro: 0, esp: 'Guarda a Coroa. Cada golpe que ele dá cobra 1 PV extra de sua alma. A Coroa pode ser furtada (teste difícil), dele desperto ou dormindo.', levanta: true }
};


/* Noites em céu aberto. luz: 'clara' (sem penalidade), 'penumbra' (ataque -2 sem luz própria), 'escura' (escuridão total). clima: afeta acender tochas. */
const NOITES = {
  auroras: { nome: 'céu estrelado com auroras', luz: 'clara', txt: 'Auroras tingem o céu de verde e violeta. Dá para ver as próprias mãos.' },
  luar:    { nome: 'luar forte', luz: 'clara', txt: 'A lua cheia pinta tudo de prata. As sombras são nítidas.' },
  estrelado: { nome: 'céu limpo', luz: 'penumbra', txt: 'Estrelas e nenhuma lua. Dá para andar, mas os contornos se perdem.' },
  nublado: { nome: 'nublado', luz: 'escura', txt: 'Nuvens espessas apagam o céu. O mundo vira breu.' },
  chuva:   { nome: 'chuva', luz: 'escura', clima: 'chuva', txt: 'A chuva cai no escuro. O barulho cobre tudo, e nada se enxerga.' },
  nevoa:   { nome: 'névoa', luz: 'escura', txt: 'Uma névoa densa engole a noite. Você mal vê o próprio passo.' },
  neve:    { nome: 'neve caindo', luz: 'penumbra', clima: 'vento', txt: 'A neve cai devagar e devolve um pouco de claridade ao chão, mas o vento corta.' }
};

/* Pools do Chamado Profundo por profundidade */
const DC_POOL = {
  1: ['enxame_noturno', 'sugador_teto', 'ratazana_cripta', 'rastejador_parede'],
  2: ['tecela_sombras', 'gelatina_fria', 'rastejador_parede', 'enxame_noturno'],
  3: ['sombra_faminta', 'basilisco_fendas', 'carnical_rastejante', 'devorador_luz', 'tecela_sombras'],
  4: ['cavaleiro_oco', 'ceifador_poco', 'amalgama_ossos', 'devorador_luz', 'basilisco_fendas'],
  5: ['arauto_sem_rosto', 'ceifador_poco', 'amalgama_ossos', 'cavaleiro_oco']
};

/* Fera do Chamado Profundo = alimenta a Sede da Caça de Beastbane (a lâmina reconhece qualquer criatura com a marca 'besta'). */
for (const id of [].concat(...Object.values(DC_POOL))) { const m = MONSTROS[id]; if (m && m.tags.includes('besta') && !(m.esp || '').includes('Beastbane')) m.esp = (m.esp ? m.esp + ' ' : '') + 'Fera: alimenta a Sede da Caça de Beastbane.'; }

/* Notas perdidas de bestiário: cada criatura tem 3 páginas espalhadas pelos andares. [0] hábitos, [1] como luta, [2] como vencer. Com as três, você a conhece: +1 de ataque contra ela. */
const BESTIARIO_DC = {
  enxame_noturno: ['Os Mantos-Noturnos dormem pendurados aos milhares, e o cheiro de gordura de tocha os desperta. Não caçam gente: caçam o calor que a gente carrega.', 'Atacam em nuvem, sem alvo certo. Cada acerto bate asas na sua chama: se sua DES falhar contra CD 12, a luz morre e o resto da luta é às cegas.', 'São frágeis e desanimam rápido. Mate depressa, antes que a escuridão chegue, e tenha uma luz reserva à mão. Beastbane os reconhece como caça.'],
  sugador_teto: ['Esconde-se no teto das salas úmidas, com as patas coladas à pedra. O primeiro cronista que o viu confundiu-o com uma raiz.', 'Cai sobre quem vem por último e crava a tromba. Cada mordida o cura do tanto que tira de você: se demorar, ele engorda.', 'A pele é mole e ele erra de perto. Onde há poça no chão, há sugador no teto. Beastbane o reconhece como caça.'],
  ratazana_cripta: ['As ratazanas das criptas comem o que os coveiros esqueceram. São grandes como cães pequenos e andam em bando quando sentem carne.', 'A mordida é suja: CON 11 ou a doença trava o seu próximo descanso. As feridas são leves, mas o bando cansa.', 'Fogem quando perdem metade do bando. Um antídoto de esporos cura o que elas passam. Beastbane as reconhece como caça.'],
  rastejador_parede: ['Parece uma sombra comprida na parede, até se mover. Gosta de corredores estreitos e de quem passa com chama na mão.', 'Anda pelo teto e pelas paredes e esmaga a tocha contra a pedra: DES 12, ou sua luz se apaga.', 'Tem CA alta para o tamanho, mas o moral dele cai com barulho e dor. Beastbane o reconhece como caça.'],
  tecela_sombras: ['A Tecelã faz teia de fio escuro, que só se vê com a luz de lado. Ela espera no teto, longe da luz da tocha, e some da vista até o bote.', 'Do alto: Teia à distância (acerto contra a CA; preso, você ataca com desvantagem e escapa com FOR 12), Cuspe de veneno (CON 12 ou dano extra e cegueira) e o bote, com vantagem e +1d6 se saiu das sombras. A mordida envenena (CON 12). Golpes corpo a corpo não alcançam o teto: use arco, lança, Dardo Mágico ou fogo. Preso na teia, tudo tem desvantagem e ela ataca com vantagem; preso e paralisado, o golpe é de misericórdia (acerto automático e crítico) e, sem aliado livre para interrompê-la, ela se alimenta e você morre. Também apaga tochas e lamparinas (as suas e as dos aliados) com teia.', 'A teia tem 5 PV: lâmina (CA 10) a rasga aos poucos, fogo na mão a queima na hora (e morde você), FOR 12 arranca tudo ou nada. Ela também lança teia em tochas e lamparinas para abafar a chama. Uma tocha ou óleo em chamas na teia do teto derruba a aranha: dano de queda e um round caída. Luz forte no teto tira a cobertura dela. Mente fraca: Sono e Charme funcionam bem. Guarda um pequeno tesouro nos fios.'],
  gelatina_fria: ['Um cubo claro como água de poço, que preenche o corredor de parede a parede e limpa o chão por onde passa. Dentro dele flutuam moedas, metal e ossos digeridos devagar. Na luz fraca ou no escuro é quase impossível de ver.', 'Pseudópode ácido +4 (1d8). Acertar ou esbarrar nele: DES 13, ou você é engolfado (restrito, sem ar, 1d8 de ácido por turno; escapar exige FOR 16). Todo dano ácido pede CON 12 ou paralisa por 1d4 rodadas. Apaga e destrói tochas. Antes da luta: SAB 15 na luz fraca (CD 10 na luz boa) para notá-lo; se falhar, ele ocupa a passagem, você não pode se esgueirar e avançar é cair no engolfamento (armadilha). Imune a frio, ácido, eletricidade, sono, charme e medo.', 'Fogo e lâminas funcionam normalmente. Aliados de fora puxam a vítima (FOR 13) mas queimam 1d4. O tesouro dentro é visível antes da luta e é isca: 1d6×10 po, metal bom, um anel de ouro ou uma chave de ferro.'],
  mimico_bau: ['Foi um baú de verdade um dia, ou foi feito para parecer. Os cronistas discordam, e os mortos que tentaram abri-lo não opinam.', 'Na primeira rodada morde com +4 de dano. Depois luta como um bicho comum, só que teimoso.', 'Desconfie de tesouro sozinho no meio de sala vazia. Se for abrir, esteja de pé e com PV cheios.'],
  sombra_faminta: ['Uma sombra que se desprendeu de alguém. Não tem forma própria: imita o que já foi. Quem passa perto sente fome sem saber de quê.', 'O toque drena força: CON 12, ou -1 FOR até o descanso. Não conversa e não foge.', 'Quem sabe expulsar mortos a desfaz com facilidade. Para os outros, golpes firmes e nenhuma pressa.'],
  basilisco_fendas: ['Vive em fendas estreitas e só sai para beber. O corpo é de lagarto; o olhar é o de quem já viu o fim.', 'O olhar enrijece a carne: CON 13, ou você perde a rodada. A mordida pesa (1d10).', 'Tem CA alta e boa vida: vale mais fugir do que brigar sem preparo. O couro rende um bom tesouro. Beastbane o reconhece como caça.'],
  carnical_rastejante: ['Já foi gente. Agora é só mãos, joelhos e fome. Rasteja no escuro e prefere quem anda devagar.', 'Ataca duas vezes por rodada, e as garras paralisam (SAB 12). Perder a rodada diante dele é perder sangue.', 'É morto: sacerdotes o expulsam. Não tem moral e não negocia.'],
  devorador_luz: ['Ninguém viu a forma dele, só o que ele deixa: salas de cinza fria e tochas inteiras sem chama. Alimenta-se do que ilumina.', 'Cada golpe que acerta apaga a sua luz, sem direito a salvaguarda. Passe a luz a um aliado, ou aceite lutar às cegas.', 'Esperto, mas se cansa: o moral dele quebra se você derruba o primeiro golpe. Beastbane o reconhece como caça.'],
  cavaleiro_oco: ['Uma armadura de guarda sem ninguém dentro, que ainda cumpre a ronda. A voz dele é o vento no elmo.', 'Investe no primeiro ataque (+4 de dano) e tem CA 16. Não negocia e não foge.', 'Sem ninguém dentro, não sente medo nem dor. Golpes pesados e sem pressa funcionam melhor.'],
  ceifador_poco: ['Sai do fundo de poços secos nos andares mais baixos. A voz dele é o seu nome, dito por alguém que já morreu.', 'Cada acerto pode apagar a luz (DES 13) e drenar força (CON 12). É o pior dos dois mundos.', 'Leve óleo e tochas reservas, e FOR de sobra: ele leva um pouco de cada.'],
  amalgama_ossos: ['Cem esqueletos que decidiram ser um só. O grupo canta baixinho um ritmo que ninguém sabe de onde veio.', 'Regenera 1 PV por rodada e bate com 2d6. Não foge.', 'Quanto mais a luta demora, mais ele ganha. Concentre os golpes, ou expulse-o com fé.'],
  arauto_sem_rosto: ['Anuncia a chegada de alguém que ainda não existe. A pele é cinza e lisa; onde ficaria o rosto há só uma boca fechada no nada.', 'A voz força SAB 14 ou -2 em ataques por 2 rodadas, e apaga a luz (DES 12).', 'É o último guarda antes do Trono. Quem chega até aqui já sabe lutar: venha com luz reserva e a mente firme.']
};


/* tipo: arma/armadura/escudo/consumo/chave/artefato/tesouro/material/quest */
const ITENS = {
  adaga:            { nome: 'Adaga', tipo: 'arma', dmg: '1d4', val: 12 },
  espada_curta:     { nome: 'Espada Curta', tipo: 'arma', dmg: '1d6', val: 28 },
  espada_longa:     { nome: 'Espada Longa', tipo: 'arma', dmg: '1d8', val: 60 },
  machado:          { nome: 'Machado de Mão', tipo: 'arma', dmg: '1d6', val: 25 },
  maca:             { nome: 'Maça', tipo: 'arma', dmg: '1d6', val: 20 },
  lanca:            { nome: 'Lança', tipo: 'arma', dmg: '1d6', val: 36 },
  machado_grande:   { nome: 'Machado Grande', tipo: 'arma', dmg: '1d10', duas: true, val: 72 },
  cajado:           { nome: 'Cajado', tipo: 'arma', dmg: '1d4', val: 8 },
  arco_curto:       { nome: 'Arco Curto', tipo: 'arma', dmg: '1d6', dist: true, val: 50 },
  arco_elfico:      { nome: 'Arco Élfico de Osso', tipo: 'arma', dmg: '1d8', dist: true, bonus: 1, plus: 1, val: 120, desc: 'Esculpido de uma costela élfica. Leve e certeiro, e não pede Força.' },
  machado_minotauro:{ nome: 'Machado do Minotauro', tipo: 'arma', dmg: '2d6', duas: true, bonus: 1, plus: 1, invest: '1d6', val: 150, desc: 'Cabo de chifre e lâmina larga como um escudo. Na primeira pancada de cada combate, a investida soma mais 1d6.' },
  beastbane:        { nome: 'Beastbane', tipo: 'arma', dmg: '1d10', bonus: 1, plus: 2, vsTag: 'besta', vsDice: '1d6', val: 800, artefato: true, desc: 'Forjada pelos anões para matar bestas. Cada besta morta aumenta a Sede da Caça: com 3, +1 de dano; com 5, visão no escuro; com 6 ou mais, ela corrói seu Carisma; com 10, você vira a besta.' },
  mata_deuses:      { nome: 'Espada que Mata Deuses', tipo: 'arma', dmg: '1d12', bonus: 2, plus: 3, vsTag: 'deus', vsDice: '1d8', val: 1000, artefato: true, desc: 'Forjada em Stoneharrow com pregos enferrujados, o núcleo do Golem de Ferrugem e aço divino. O melhor fio do reino, e sem preço escondido.' },
  couro:            { nome: 'Armadura de Couro', tipo: 'armadura', ac: 2, val: 35, desc: 'Couro curtido e costurado à mão. Leve e silenciosa, não atrapalha o passo: a única que um Andarilho aceita vestir sem perder a agilidade.' },
  cota_malha:       { nome: 'Cota de Malha', tipo: 'armadura', ac: 4, val: 72, desc: 'Milhares de anéis de ferro trançados. Pesa nos ombros, tilinta a cada passo, mas segura bem lâminas e garras.' },
  placa_completa:   { nome: 'Full Plate', tipo: 'armadura', ac: 6, furtivo: -2, val: 200, desc: 'Armadura completa de placas: a melhor proteção comum do reino, mas barulhenta.' },
  armadura_gelida:  { nome: 'Malha do Guerreiro Caído', tipo: 'armadura', ac: 5, val: 120, resiste: 'frio', desc: 'Malha gelada que nunca esquenta. Quem a veste ignora o frio dos Ermos.' },
  escudo:           { nome: 'Escudo de Madeira', tipo: 'escudo', ac: 1, val: 20, desc: 'Tábuas de carvalho presas por um aro de ferro. Barato e resistente o bastante para desviar o primeiro golpe. Exige uma mão livre.' },
  escudo_primavera: { nome: 'Shield of Spring', tipo: 'escudo', ac: 2, salva: 1, val: 300, artefato: true, cura: 1, desc: 'Escudo coberto de flores que não murcham. Após cada combate vencido, cura 1d4 PV em quem o carrega.' },
  capa_pele:        { nome: 'Capa de Pele de Lobo', tipo: 'artefato', val: 12, resiste: 'frio', desc: 'Protege do frio dos Ermos.' },
  anel_rei:         { nome: 'Anel do Rei Que Vive', tipo: 'artefato', val: 200, ca: 1, salva: 1, desc: 'Um anel que ainda respira. Basta carregá-lo na mochila: protege e firma a mente.' },
  cetro_rei:        { nome: 'Scepter', tipo: 'artefato', val: 250, artefato: true, uso: 'cetro', desc: 'Cetro de cristal do Primeiro Rei. Uma vez por descanso, em combate, dá uma ordem: um inimigo humanoide hesita e perde 2 rodadas. Também dá +1 nas reações com desconhecidos.' },
  chifre_goblin:    { nome: 'Horn of the Goblins', tipo: 'consumo', uso: 'chifre', usos: 2, val: 30, desc: 'Chifre de guerra goblin. Em combate, os inimigos comuns fazem teste de moral com -2 e fogem se falharem. Dois usos, que voltam com o descanso.' },
  frasco_mana:      { nome: 'Mana Flask', tipo: 'consumo', uso: 'mana', val: 40, desc: 'Restaura 1 espaço de magia (ou 1d6 PV para quem não conjura).' },
  racao:            { nome: 'Ração', tipo: 'material', val: 4 },
  tocha:            { nome: 'Tocha', tipo: 'material', val: 3 },
  gazua:            { nome: 'Gazua', tipo: 'material', val: 3, desc: 'Ferrinhos finos para destrancar portas e baús. Quebra a cada falha. Andarilhos têm mão boa para elas.' },
  pederneira:       { nome: 'Pederneira', tipo: 'material', val: 3, desc: 'Aço e sílex. Sem ela, nenhuma tocha ou lamparina se acende no escuro.' },
  oleo:             { nome: 'Frasco de Óleo', tipo: 'material', val: 4, desc: 'Enche a lamparina por 12 turnos (18 para anões).' },
  lamparina:        { nome: 'Lamparina', tipo: 'material', val: 14, desc: 'Queima óleo por mais tempo que uma tocha e não pinga fagulha. Precisa de pederneira para acender.' },
  ensopado:         { nome: 'Ensopado Quente', tipo: 'consumo', uso: 'ensopado', val: 5, desc: 'Cura 1d6 PV e afasta o frio.' },
  pocao_cura:       { nome: 'Poção de Cura', tipo: 'consumo', uso: 'curar', val: 50, desc: 'Cura 2d6 PV.' },
  antidoto:         { nome: 'Antídoto de Esporos', tipo: 'consumo', uso: 'antidoto', val: 30, desc: 'Único remédio contra veneno: cura confusão, veneno e doença.' },
  cerveja:          { nome: 'Caneca de Cerveja Anã', tipo: 'consumo', uso: 'cerveja', val: 4, desc: 'Cura 1 PV e dá +1 em testes sociais por um tempo.' },
  pa:               { nome: 'Pá do Coveiro', tipo: 'arma', dmg: '1d6', val: 12, desc: 'Boa para enterrar e para bater.' },
  grimorio_perdido: { nome: 'The Lost Spellbook', tipo: 'artefato', uso: 'grimorio', val: 400, artefato: true, desc: 'Ao ser lido, ensina uma magia nova e dá +1 espaço de magia permanente. Só se lê uma vez.' },
  anel_ouro_osso:   { nome: 'Anel de Ouro', tipo: 'tesouro', val: 40, desc: 'Um anel de ouro ainda preso a um osso de dedo, limpo pelo ácido.' },
  chave_ferro:      { nome: 'Chave de Ferro', tipo: 'tesouro', val: 5, desc: 'Uma chave de ferro simples. Abre alguma porta trancada nas redondezas. Deve ter pertencido a uma das vítimas do cubo.' },
  rubi:             { nome: 'Ruby', tipo: 'tesouro', val: 150, desc: 'Um rubi do tamanho de um ovo de pomba.' },
  opala:            { nome: 'Opal', tipo: 'tesouro', val: 200, desc: 'Opala negra que pulsa fraco.' },
  lamina_eco:       { nome: 'Lâmina Ecoante', tipo: 'arma', dmg: '1d8', bonus: 1, plus: 1, val: 140, desc: 'Uma espada estreita que ainda ressoa o último golpe dado com ela. Arma de uma mão (FOR 10), pode ser empunhada com as duas.' },
  adaga_sombra:     { nome: 'Adaga de Sombra', tipo: 'arma', dmg: '1d4', bonus: 2, plus: 1, val: 160, desc: 'Lâmina escura que parece sumir na mão. Arma leve de uma mão: cabe na mão secundária e quase não pede Força (FOR 6).' },
  martelo_runico:   { nome: 'Martelo Rúnico', tipo: 'arma', dmg: '1d10', duas: true, bonus: 1, plus: 2, val: 220, desc: 'Martelo anão coberto de runas gastas. Pesado e brutal: duas mãos e FOR 14 (com FOR 16, empunha-se numa só).' },
  malha_runica:     { nome: 'Malha Rúnica', tipo: 'armadura', ac: 5, val: 180, desc: 'Anéis de ferro gravados com runas que esquentam ao toque. Pesada, mas segura como poucas.' },
  escudo_cripta:    { nome: 'Escudo da Cripta', tipo: 'escudo', ac: 2, val: 150, desc: 'Escudo de ferro negro, riscado por garras. Pesado: exige FOR 11.' },
  amuleto_fundo:    { nome: 'Amuleto do Fundo', tipo: 'artefato', val: 180, ca: 1, desc: 'Um disco de pedra fria preso a uma corrente. Basta carregá-lo na mochila: os golpes parecem desviar de leve.' },
  calice_ouro:      { nome: 'Cálice de Ouro Fosco', tipo: 'tesouro', val: 180, desc: 'Um cálice de ouro, escurecido pela poeira dos séculos.' },
  idolo_obsidiana:  { nome: 'Ídolo de Obsidiana', tipo: 'tesouro', val: 260, desc: 'Uma figura de olhos vazios. Vale muito para quem não tem medo dela.' },
  pregos_ferrugem:  { nome: 'Pregos Enferrujados', tipo: 'material', val: 10, desc: 'Cada prego, um voto quebrado. Material para forja.' },
  nucleo_ferrugem:  { nome: 'Núcleo Enferrujado do Golem', tipo: 'quest', desc: 'O coração de ferro corroído do Golem de Ferrugem de Rustborn, ainda quente. Item-chave: sem ele a Espada que Mata Deuses não sai da forja.' },
  aco_divino:       { nome: 'Aço Divino', tipo: 'material', val: 300, desc: 'Metal que ainda lembra ser parte de um deus.' },
  coroa_gelo:       { nome: 'Coroa de Gelo do Rei Troll', tipo: 'tesouro', val: 250, desc: 'Pequena demais até para você.' },
  chave_bronze:     { nome: 'Bronze Key', tipo: 'chave', desc: 'Chave de bronze. Primeiro dos Três Selos do Chamado Profundo.' },
  chave_ferrugem:   { nome: 'Chave Enferrujada', tipo: 'chave', desc: 'Chave enferrujada. Segundo dos Três Selos.' },
  chave_gelo:       { nome: 'Chave de Gelo', tipo: 'chave', desc: 'Chave que nunca derrete. Terceiro dos Três Selos.' },
  coroa:            { nome: 'A Coroa do Príncipe', tipo: 'quest', desc: 'A coroa de ouro velho do príncipe élfico. Leve-a ao Reino Caído.' },
  pergaminho_sono:  { nome: 'Pergaminho: Sono', tipo: 'consumo', uso: 'p_sono', val: 50, desc: 'Lança a magia Sono sem gastar espaço.' },
  tomo_runas:       { nome: 'Pedra de Runas', tipo: 'consumo', uso: 'runas', val: 30, desc: 'Revela o que há na próxima sala.' }
};

const LOJAS = {
  taverna: ['racao', 'tocha', 'pederneira', 'gazua', 'oleo', 'ensopado', 'cerveja', 'capa_pele', 'pocao_cura'],
  vila:    ['racao', 'tocha', 'pederneira', 'gazua', 'oleo', 'lamparina', 'adaga', 'espada_curta', 'machado', 'lanca', 'couro', 'escudo', 'capa_pele', 'pocao_cura', 'antidoto', 'ensopado'],
  anoes:   ['espada_longa', 'machado_grande', 'cota_malha', 'escudo', 'racao', 'tocha', 'pederneira', 'gazua', 'oleo', 'lamparina', 'pocao_cura', 'cerveja'],
  alianca: ['racao', 'tocha', 'gazua', 'oleo', 'lamparina', 'capa_pele', 'antidoto', 'arco_curto', 'frasco_mana', 'pergaminho_sono', 'tomo_runas'],
  festa:   ['cerveja', 'ensopado', 'racao']
};

const ANCESTRALIDADES = {
  humano:  { nome: 'Humano', mods: {}, desc: 'Teimoso. Destino: repete uma rolagem de d20 que falhou (testes, salvaguardas, ataques, ataques furtivos) ou faz um golpe inimigo que acertaria você se repetir, e fica com o resultado mais favorável. Volta a cada descanso e sempre que você sofre dano.', regra: '<b>Destino</b> (uma só habilidade): repete uma rolagem de d20 que falhou e fica com o resultado mais favorável. Vale em <b>testes e salvaguardas</b> (inclusive o teste de morte), em <b>ataques</b> (corpo a corpo, furtivos, disparos e arremessos) e na <b>defesa</b>: se um golpe inimigo fosse acertar você, o inimigo repete o d20 e vale o menor. Volta a cada descanso e sempre que você sofre dano.', trait: 'destino' },
  elfo:    { nome: 'Elfo do Gelo', mods: { DES: 1, CON: -1 }, desc: 'Imune ao frio dos Ermos e ao sono. Cura do Gelo (passiva): recupera 1d6 PV sozinho uma vez por dia, mesmo sem descansar. Enxerga bem nas sombras (+1 em percepção): a penumbra não o atrapalha, mas no escuro total sofre como os outros. Pode assinar a Aliança de Tribal Alliance.', trait: 'gelo' },
  anao:    { nome: 'Anão do Norte', mods: { CON: 1, CAR: -1 }, desc: 'Visão de pedra: as tochas duram 50% a mais. +2 contra veneno. Pode assinar a Aliança de Tribal Alliance.', trait: 'pedra' },
  sapo:    { nome: 'Povo-Sapo', mods: { SAB: 1, FOR: -1 }, desc: 'Resiste a veneno e esporos (+4). Enxerga bem nas sombras: a penumbra não o atrapalha, mas no escuro total sofre como os outros. Se sente em casa em pântanos e águas. Pode assinar a Aliança de Tribal Alliance.', trait: 'sapo' },
  goblin:  { nome: 'Goblin-kin', mods: { DES: 1, FOR: -1 }, desc: 'Pequeno e esperto. +2 para achar e desarmar armadilhas. Enxerga bem nas sombras: a penumbra não o atrapalha, mas no escuro total sofre como os outros. Goblins hostis pensam duas vezes.', trait: 'goblin' }
};

const CLASSES = {
  guerreiro: { nome: 'Portador de Lâmina', hd: 8, desc: 'Aço e coragem. Segundo Fôlego (cura 1d8+nível) volta a cada abate e a cada descanso.',
    kit: ['espada_curta', 'roupas_pano'], spells: [], slots: l => 0 },
  andarilho: { nome: 'Andarilho', hd: 6, desc: 'Passo leve e olho atento. Ataque furtivo (+1d6 por 2 níveis, arredonda para cima) e +2 em armadilhas, furtividade e arrombamento. Começa com duas gazuas.',
    kit: ['arco_curto', 'roupas_pano', 'gazua', 'gazua'], spells: [], slots: l => 0 },
  mago: { nome: 'Mago Solitário', hd: 4, desc: 'Livros e sussurros. Conjura magias com espaços (2 no começo; cada magia nova aprendida libera mais 1). Armadura só se tiver Força para ela.',
    kit: ['cajado', 'roupas_pano'], spells: ['dardo', 'luz'], slots: l => l + 1 },
  sacerdote: { nome: 'Sacerdote das Cinzas', hd: 6, desc: 'Fé em deuses sem nome. Magias divinas (1 espaço no começo; cada magia nova aprendida libera mais 1) e Expulsar Mortos uma vez por descanso.',
    kit: ['maca', 'couro'], spells: ['curar', 'bencao', 'luz'], slots: l => 1 + Math.floor(l / 2) }
};

const MAGIAS = {
  dardo:   { nome: 'Dardo Gélido', desc: 'Um raio de gelo acerta sem falhar: 1d6 + nível de dano.', combate: true },
  luz:     { nome: 'Luz Fria', desc: 'Uma luz azul substitui a tocha por 6 turnos.', fora: true, combate: true },
  sono:    { nome: 'Sono', desc: 'Adormece inimigos de até (nível+1) DV por 3 rodadas. Mortos e constructos resistem.', combate: true },
  charme:  { nome: 'Charm Spell', desc: 'Um humanoide faz teste de SAB ou vira seu amigo. Fora de combate, +4 numa reação.', combate: true, fora: true },
  escudo:  { nome: 'Shield of Spring', desc: '+4 CA por 3 rodadas, em você ou em um aliado.', combate: true },
  runas:   { nome: 'Ler Runas', desc: 'Revela o que há nas salas ligadas à atual: inimigos, armadilhas, tesouros e quem vive nelas.', fora: true },
  curar:   { nome: 'Cura', desc: 'Cura 1d6 + nível PV.', combate: true, fora: true },
  bencao:  { nome: 'Bênção', desc: '+1 em ataque e salvaguardas por 3 rodadas.', combate: true }
};

const XP_NIVEL = [0, 0, 50, 150, 300, 550, 900, 1400, 2100, 3200, 4500];
const NOME_ATR = { FOR: 'Força', DES: 'Destreza', CON: 'Constituição', INT: 'Inteligência', SAB: 'Sabedoria', CAR: 'Carisma' };

const COMPANHEIROS = {
  irmao:        { nome: 'Irmão de Armas', hp: 10, ac: 14, atk: 2, dmg: '1d8', custo: 0 },
  viajante:     { nome: 'Viajante Velho', hp: 12, ac: 12, atk: 1, dmg: '1d6', custo: 10 },
  soldado:      { nome: 'Soldado do Estandarte', hp: 9, ac: 14, atk: 2, dmg: '1d8', custo: 20 },
  guerreiro_tribo:{ nome: 'Guerreiro Tribal', hp: 11, ac: 13, atk: 3, dmg: '1d8', custo: 0 },
  velho_amigo:  { nome: 'Velho Amigo', hp: 12, ac: 13, atk: 3, dmg: '1d8', custo: 0 },
  sapo:         { nome: 'Caçador Sapo', hp: 8, ac: 13, atk: 2, dmg: '1d6', custo: 0 },
  curandeiro_sapo: { nome: 'Curandeiro do Rei Sapo', hp: 9, ac: 11, atk: 0, dmg: '1d4', custo: 0, curandeiro: true, maxSlots: 3, slots: 3, magias: ['curar', 'bencao', 'escudo'] }
};

/* Segredos (flag): só são revelados por fontes específicas e a partir de um nível mínimo.
   Fontes: 'taverna' (rumores pagos nos refúgios), 'anoes', ou o id de um NPC.
   Entradas sem flag são só cor local e podem sair de qualquer fonte. A ordem das entradas existentes não muda (saves antigos). */
const RUMORES = [
  { t: 'Uma escadaria sob um monólito rachado, em Frostfall, desce para o Chamado Profundo.', flag: 'pistaEscadas', min: 3, fontes: ['taverna', 'vidente', 'bardo'] },
  { t: 'Três selos trancam o fundo do Chamado Profundo: um de bronze, um de ferrugem, um de gelo.', flag: 'pistaSelos', min: 4, fontes: ['vidente', 'mago_solitario', 'rei_sapo'] },
  { t: 'Você também recebe o Chamado Profundo?', flag: 'pistaCoroa', min: 3, fontes: ['principe'] },
  { t: 'A coroa do príncipe élfico foi arrastada para o último nível do Chamado Profundo.', flag: 'pistaCoroa', min: 3, fontes: ['vidente', 'elfos_gelo'] },
  { t: 'O príncipe espera em Shadowlorn, no Reino Caído, que alguém devolva a coroa ao trono.', flag: 'pistaPrincipe', min: 3, fontes: ['velho_amigo', 'taverna'] },
  { t: 'A chave de bronze pende de um gancho num carvalho oco, em Shadowlorn. Dizem que a chave sempre volta ao mesmo lugar. Não importa quem a leve.', flag: 'pistaBronze', min: 3, fontes: ['taverna', 'bardo', 'velhos_amigos'] },
  { t: 'Quem quer a chave enferrujada precisa atravessar a Parede de Pregos Enferrujados, em Stoneharrow.', flag: 'pistaFerrugem', min: 4, fontes: ['taverna'] },
  { t: 'Quem quer a chave enferrujada precisa atravessar a Parede de Pregos Enferrujados.', flag: 'pistaFerrugem', min: 4, fontes: ['porta_estandarte', 'homem_quebrado'] },
  { t: 'A chave de gelo dorme num baú sob o gelo, nos Ermos Congelados.', flag: 'pistaGelo', min: 5, fontes: ['vidente', 'elfos_gelo', 'feiticeira'] },
  { t: 'Em Stoneharrow, um velho forja uma espada capaz de matar deuses. Falta-lhe aço divino.', flag: 'pistaForja', min: 4, fontes: ['taverna', 'chefe_tribal'] },
  { t: 'Os anões do Norte esconderam uma espada num baú enorme. Dizem que ela te muda aos poucos.', flag: 'pistaBeastbane', min: 5, fontes: ['homem_quebrado', 'despedida', 'feiticeira', 'anoes'] },
  { t: 'O Rei de Grayshadow não está morto. Está só esperando.' },
  { t: 'As tribos do Norte e o Povo-Sapo se reúnem nas Mandíbulas de Morbog.' },
  { t: 'Os impérios humanos estão voltando. Os soldados já passam pelas cristas.' },
  { t: 'Os monges-fungo cantam para a lua. Se a lua responde, corra.' },
  { t: 'O Rei Troll usa uma coroa pequena demais. Isso o deixa furioso.' },
  { t: 'Uma pedra de runas mostra o que há além da porta. Mas só uma vez.' },
  { t: 'Nunca durma sem fogo nos Ermos Congelados.' },
  { t: 'As tochas queimam rápido no fundo. Leve mais do que acha que precisa.' },
  { t: 'Beber da Piscina de Cristal cura tudo, mas só uma vez por visita.' },
  { t: 'Um goblin pode ser comprado por um pedágio, e esquecido por outro.' },
  { t: 'Lobos não carregam moedas. Quem diz o contrário quer vender uma pele.' },
  { t: 'Quem gasta o tesouro numa estalagem ganha fama. Quem o guarda só ganha peso nas costas.' },
  { t: 'A névoa de Grayshadow muda de lugar quando ninguém olha.' },
  { t: 'Os anões dizem que toda pedra tem um nome, e que as que não têm devem ser quebradas.' },
  { t: 'Um cavaleiro sem voz anda pelos corredores sob a montanha. Dizem que respeita quem oferece bebida.' },
  { t: 'O inverno de Frostfall já foi verão, antes dos Homens irem embora.' }
];

/* Falas de cor do mundo, sorteadas sem repetição para NPCs que "falam à toa". Nunca revelam segredos. */
const MUNDO = [
  'A neve engole os passos. Por isso ninguém aqui volta pelo mesmo caminho.',
  'Os corvos de Grayshadow só pousam em túmulos que ainda têm dono.',
  'Já vi uma tocha queimar azul perto de um mortal. Não fique para descobrir o porquê.',
  'Dizem que as montanhas estão ficando mais baixas. Eu acho que somos nós que estamos ficando menores.',
  'Os goblins não são todos maus. Só os que têm fome. Ou os que têm chefe.',
  'Cabras são o único animal em que se pode confiar nos Ermos. Elas nunca fingem ser outra coisa.',
  'Há uma estalagem em cada estrada. E uma estrada em cada estalagem que você esqueceu.',
  'O Império conta os anos. Nós contamos os invernos. Faz diferença.',
  'Quando o vento sopra do norte, é bom fechar a porta. Quando sopra do sul, é melhor ainda.',
  'Já enterrei três reis e dois cavalos. Os cavalos davam menos trabalho.',
  'Os sapos cantam antes da chuva. Os elfos, depois. Os homens, nunca.',
  'Dormir perto de um túmulo é seguro. Dormir perto de um túmulo aberto, não.',
  'A ferrugem é o jeito que o mundo tem de dizer que cansou de ser forte.',
  'Cada pedra do reino lembra de alguém. Poucas lembram de algo bom.'
];

const SONHOS = [
  'Você sonha com uma coroa de ouro velho, caída entre ossos e pedras.',
  'Você sonha com um velho forjando uma espada no escuro. Cada golpe é um nome.',
  'Você sonha com um rei sem nome, sentado de costas para você.',
  'Você sonha com chaves penduradas num carvalho, numa parede de pregos, num lago de gelo.',
  'Você sonha com um vale quente onde ninguém passa fome. Acorda faminto.',
  'Você sonha com uma porta de três fechaduras e uma mão que conhece as três.'
];

const ARMADILHAS = {
  nevoa:  { nome: 'Névoa que desorienta', atr: 'SAB', dc: 12, dano: '0', texto: 'Você se perde na névoa.' },
  gelo:   { nome: 'Gelo fino', atr: 'DES', dc: 12, dano: '1d6', texto: 'O gelo racha sob seus pés.' },
  dardos: { nome: 'Dardos envenenados', atr: 'DES', dc: 13, dano: '1d6', veneno: true, texto: 'Dardos disparam das paredes.' },
  altar:  { nome: 'Altar amaldiçoado', atr: 'SAB', dc: 13, dano: '1d6', texto: 'O altar pulsa e dói.' },
  pregos: { nome: 'Chuva de pregos', atr: 'DES', dc: 13, dano: '1d8', texto: 'Pregos enferrujados caem como chuva.' },
  runa:   { nome: 'Runa de fogo', atr: 'DES', dc: 13, dano: '1d8', texto: 'Uma runa explode em chamas.' },
  'baú':  { nome: 'Baú armadilhado', atr: 'DES', dc: 14, dano: '1d8', veneno: true, texto: 'Uma agulha envenenada pica seu dedo.' },
  poço:   { nome: 'Poço de espinhos', atr: 'DES', dc: 12, dano: '1d6', texto: 'O chão desaba num poço de espinhos.' },
  desabamento: { nome: 'Desabamento', atr: 'DES', dc: 13, dano: '1d8', texto: 'O teto desaba.' },
  gas:    { nome: 'Gás de esporos', atr: 'CON', dc: 12, dano: '1d4', veneno: true, texto: 'Um gás doce enche a sala.' }
};


/* Requisito de atributo por arma. Abaixo do mínimo: -1 em ataque e dano por ponto que falta;
   faltando 4 ou mais, a arma não pode ser empunhada. Arcos pedem DES. */
const REQ_ARMA = {
  adaga: ['FOR', 6], espada_curta: ['FOR', 8], espada_longa: ['FOR', 10], machado: ['FOR', 9], maca: ['FOR', 9], lanca: ['FOR', 9], pa: ['FOR', 8],
  machado_grande: ['FOR', 13], machado_minotauro: ['FOR', 14], adaga_sombra: ['FOR', 6], lamina_eco: ['FOR', 10], martelo_runico: ['FOR', 14], beastbane: ['FOR', 12], mata_deuses: ['FOR', 13],
  arco_curto: ['DES', 9], arco_elfico: ['DES', 11]
};
for (const k in REQ_ARMA) { ITENS[k].reqAtr = REQ_ARMA[k][0]; ITENS[k].reqMin = REQ_ARMA[k][1]; }
ITENS.arco_curto.duas = true; ITENS.arco_elfico.duas = true;

/* Armas leves cabem na mão secundária; lança dá segurança pelo alcance. */
for (const k of ['adaga', 'espada_curta', 'machado', 'maca', 'cajado', 'pa', 'adaga_sombra']) ITENS[k].leve = true;
ITENS.lanca.caBonus = 1; ITENS.lanca.alcance = true;
ITENS.lanca.desc = 'Haste longa: mantém o inimigo à distância. Dá +1 de CA enquanto empunhada e +2 na iniciativa. Pode ser arremessada em combate ou furtivamente antes da luta (arremesso furtivo: vantagem no ataque; qualquer arremesso soma FOR ou DES, o maior, na iniciativa do próximo turno); recupere ao abater o alvo ou depois da luta (1 em 6 se perde).';


/* ===== Rustborn: criaturas e itens novos ===== */
MONSTROS.cavaleiro_gordo = { nome: 'O Cavaleiro Gordo', hd: 5, ac: 14, atk: 5, dmg: '1d6', dupla: true, mor: 11, xp: 160, tags: ['humanoide'], boss: true, tesouro: 80, esp: 'Punhos de aço: golpeia duas vezes por rodada. Barriga de ferro, medo nenhum.' };
MONSTROS.filho_casca = { nome: 'Pele de Casca', hd: 3, ac: 14, atk: 3, dmg: '1d8', mor: 10, xp: 45, tags: ['besta'], tesouro: 0, esp: 'Pele de casca grossa, rachada de geada: difícil de ferir.' };
MONSTROS.automato = { nome: 'Autômato Tiquetaqueante', hd: 3, ac: 14, atk: 3, dmg: '1d8', mor: 12, xp: 50, tags: ['constructo'], mindless: true, tesouro: 0, esp: 'Um tique-taque lento e constante sai do peito dele, como um relógio esquecido sob o gelo.' };
if (MONSTROS.golem_ferrugem) MONSTROS.golem_ferrugem.esp = 'Corrói sua arma (-1 de dano até consertar, DES 13 evita). Guarda a entrada das ruínas sob o gelo.';
ITENS.manoplas_aco = { nome: 'Punhos de Aço', tipo: 'arma', dmg: '1d6', bonus: 1, plus: 1, val: 110, leve: true, desc: 'Manoplas maciças do Cavaleiro Gordo. Cada soco dói como um martelo. Leves o bastante para a mão secundária.' };
ITENS.manoplas_aco.reqAtr = 'FOR'; ITENS.manoplas_aco.reqMin = 9;
ITENS.escudo_marfim = { nome: 'Escudo de Marfim', tipo: 'escudo', ac: 2, val: 90, resiste: 'frio', desc: 'Marfim de mamute polido por séculos de gelo. Mais firme que madeira e sempre morno ao toque: quem o carrega ignora o frio dos Ermos.' };
for (const k of ['pool']) { /* pool de Rustborn é ajustado em world.js */ }
RUMORES.forEach(r => { if (r.flag === 'pistaGelo') r.fontes.push('orlan'); });


/* ===== Cajados, cetros e focos mágicos =====
   `mag` amplifica as magias enquanto o item está em qualquer das mãos (principal ou secundária).
   dano: +dano em Dardo Gélido · cura: +PV em Cura · slots: +espaços de magia · sono: +DV afetados por Sono
   luz: +turnos de Luz Fria · charme: +dificuldade para resistir ao Charm Spell. */
ITENS.cajado.mag = { dano: 1, cura: 1 };
ITENS.cajado.desc = 'Madeira de lei, lisa de tanto uso. Foco simples: amplifica magias (+1 de dano e +1 de cura). Leve o bastante para a mão secundária.';
ITENS.cetro_rei.tipo = 'arma'; ITENS.cetro_rei.dmg = '1d4'; ITENS.cetro_rei.leve = true; ITENS.cetro_rei.bonus = 1;
ITENS.cetro_rei.mag = { dano: 1, cura: 1, slots: 1, charme: 1 };
ITENS.cetro_rei.desc = 'Cetro de cristal do Primeiro Rei, que se empunha como um cajado. Amplifica magias (+1 dano, +1 cura, +1 espaço de magia, +1 no Charm Spell). Uma vez por descanso, em combate, dá uma ordem: um inimigo humanoide hesita e perde 2 rodadas. Também dá +1 nas reações com desconhecidos.';
ITENS.cajado_runico = { nome: 'Cajado de Runas', tipo: 'arma', dmg: '1d4', bonus: 0, plus: 1, leve: true, val: 140, mag: { dano: 2, cura: 2, slots: 1, luz: 4 }, desc: 'Cajado de pinho negro coberto de runas que pulsam devagar. Amplifica magias (+2 dano, +2 cura, +1 espaço de magia, Luz Fria dura 4 turnos a mais).' };
ITENS.cajado_geada = { nome: 'Cajado de Geada', tipo: 'arma', dmg: '1d6', bonus: 0, plus: 0, leve: true, val: 180, mag: { dano: 3, sono: 1, charme: 1 }, desc: 'Cajado de osso e gelo que nunca derrete, tirado do Rei Troll. Amplifica magias (+3 no Dardo Gélido, Sono afeta 1 DV a mais, +1 no Charm Spell).' };
LOJAS.mago_foco = ['cajado', 'frasco_mana', 'pergaminho_sono'];


/* ===== Armaduras: CA, redução de dano, limite de DES e exigência de FOR =====
   Leveza ajuda a evitar acertos (CA, sem limite de DES) mas não absorve nada; peso absorve dano (red) e limita a DES.
   Faltando 1-2 pontos de FOR há penalidade; faltando 3 ou mais não dá para vestir. */
const ARMADURAS = {
  couro:           { ac: 2, red: 1, reqMin: 7,  furtivo: 1,  desc: 'Couro curtido e costurado à mão. Leve e silencioso: não limita a Destreza, ajuda a passar despercebido e amortece um pouco os golpes (-1 de dano por golpe).' },
  cota_malha:      { ac: 3, red: 2, reqMin: 11, furtivo: -1, desMax: 3, desc: 'Milhares de anéis de ferro trançados. Pesa nos ombros e tilinta a cada passo, mas amortece lâminas e garras (-2 de dano por golpe).' },
  armadura_gelida: { ac: 3, red: 3, reqMin: 12, desMax: 2, desc: 'Malha pesada e gelada que nunca esquenta. Amortece bem os golpes (-3 de dano por golpe) e quem a veste ignora o frio dos Ermos.' },
  malha_runica:    { ac: 4, red: 3, reqMin: 12, furtivo: -1, desMax: 2, desc: 'Anéis de ferro gravados com runas que esquentam ao toque. Pesada como a Malha do Guerreiro Caído (-3 de dano por golpe), exige FOR 12.' },
  placa_completa:  { ac: 4, red: 4, reqMin: 14, furtivo: -2, desMax: 1, desc: 'Armadura completa de placas: a melhor proteção do reino. Absorve muito (-4 de dano por golpe), mas quase anula a Destreza e é barulhenta.' }
};
for (const k in ARMADURAS) { Object.assign(ITENS[k], ARMADURAS[k]); ITENS[k].reqAtr = 'FOR'; }
ITENS.armadura_gelida.nome = 'Malha do Guerreiro Caído';


/* ===== Vestimentas de pano (sem exigência de Força, sem redução): início de jogo e Magos ===== */
ITENS.roupas_pano = { nome: 'Roupas de Pano', tipo: 'armadura', ac: 1, red: 0, val: 5, desc: 'Túnica de pano grosso, calças remendadas e um cinto de corda. É o que sobra quando não se tem nada: um pouco mais que nudez. Sem exigência de Força.' };
ITENS.manto_viajante = { nome: 'Manto de Viajante', tipo: 'armadura', ac: 1, red: 0, furtivo: 1, resiste: 'frio', val: 22, desc: 'Manto de lã encerada com capuz fundo. Quebra o vento e a silhueta: ajuda a passar despercebido e afasta o frio dos Ermos (na mochila ou vestido). Sem exigência de Força.' };
ITENS.vestes_arcanas = { nome: 'Vestes do Arquimago', tipo: 'armadura', ac: 1, red: 0, furtivo: 1, val: 260, mag: { dano: 2, cura: 1, slots: 1 }, desc: 'Manto negro bordado de runas que só aparecem no escuro, com capuz de seda. Tecido de quem passou a vida lendo: amplifica as magias de quem o veste. Sem exigência de Força.' };
/*CLASSES.mago.kit = ['cajado', 'roupas_pano'];*/
LOJAS.vila.push('roupas_pano', 'manto_viajante');
LOJAS.taverna.push('roupas_pano');
LOJAS.mago_foco.push('roupas_pano', 'manto_viajante');


/* ===== Escudos: exigem FOR para erguer (sem restrição por classe) ===== */
for (const [k, n] of [['escudo', 8], ['escudo_primavera', 9], ['escudo_marfim', 10], ['escudo_cripta', 11]]) { if (ITENS[k]) { ITENS[k].reqAtr = 'FOR'; ITENS[k].reqMin = n; } }


/* ===== Pegada de duas mãos sem penalidade: +1 de dano (armas pesadas/de corte) ou +1 de ataque (armas ágeis/focos) ===== */
for (const k of ['espada_longa', 'lamina_eco', 'lanca', 'maca', 'machado', 'pa', 'beastbane', 'mata_deuses']) if (ITENS[k]) ITENS[k].bonus2m = 'dano';
for (const k of ['adaga', 'adaga_sombra', 'espada_curta', 'cajado', 'manoplas_aco', 'cetro_rei', 'cajado_runico', 'cajado_geada']) if (ITENS[k]) ITENS[k].bonus2m = 'atk';

/* ===== Capa de Viajante: sobrepõe a armadura (não precisa equipar), como a Capa de Pele de Lobo ===== */
delete ITENS.manto_viajante;
ITENS.capa_viajante = { nome: 'Capa de Viajante', tipo: 'artefato', ca: 1, furtivo: 1, resiste: 'frio', val: 22, desc: 'Capa de lã encerada com capuz fundo. Sobrepõe qualquer armadura e não precisa ser equipada: basta carregá-la. Dá +1 de CA e +1 de furtividade, quebra o vento e afasta o frio dos Ermos.' };
for (const L of Object.values(LOJAS)) { const i = L.indexOf('manto_viajante'); if (i >= 0) L[i] = 'capa_viajante'; }

/* Armas pesadas (duas mãos): empunhadas com as duas mãos e sem penalidade de FOR, também ganham +1 de dano */
for (const [k, it] of Object.entries(ITENS)) if (it.tipo === 'arma' && it.duas && !it.dist && !it.bonus2m) it.bonus2m = 'dano';
/* Nome: Manto de Viajante (o id interno continua capa_viajante) */
ITENS.capa_viajante.nome = 'Manto de Viajante';
ITENS.capa_viajante.desc = 'Manto de lã encerada com capuz fundo. Sobrepõe qualquer armadura e não precisa ser equipado: basta carregá-lo. Dá +1 de CA e +1 de furtividade, quebra o vento e afasta o frio dos Ermos.';


/* ===== Aliados: níveis até 8, com tabela própria de XP ===== */
const NIVEL_MAX_ALIADO = 8;
const XP_ALIADO = [0, 0, 40, 100, 200, 350, 550, 800, 1100];

/* ---------- portas, fechaduras e baús ---------- */
/* for = CD de Força para arrombar; gz = CD de Destreza com gazua. */
const FECHOS = {
  madeira: { porta: { nome: 'porta de madeira', art: 'A', for: 12, gz: 12 }, bau: { nome: 'baú de madeira reforçada', art: 'O', for: 12, gz: 12 } },
  ferro:   { porta: { nome: 'porta de ferro', art: 'A', for: 16, gz: 15 }, bau: { nome: 'baú cravejado de ferro', art: 'O', for: 15, gz: 14 } }
};
/* Conteúdo exclusivo dos baús do Chamado Profundo, por tier (andares 1, 2-3 e 4-5). */
const DC_BAU = {
  1: ['lamina_eco', 'adaga_sombra', 'escudo_cripta', 'calice_ouro'],
  2: ['lamina_eco', 'adaga_sombra', 'martelo_runico', 'escudo_cripta', 'amuleto_fundo', 'calice_ouro', 'idolo_obsidiana'],
  3: ['martelo_runico', 'malha_runica', 'amuleto_fundo', 'adaga_sombra', 'idolo_obsidiana', 'frasco_mana']
};
