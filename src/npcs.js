/* ===== NPCs, companheiros e finais ===== */
function contratar(id, custo) {
  const pc = S.pc, c = COMPANHEIROS[id];
  if (pc.comp.length >= 3) { say('Você já viaja com gente demais.', 'bad'); return false; }
  pc.comp.push(Object.assign({ id, max: c.hp }, c));
  say('<b>' + esc(c.nome) + '</b> se junta a você.', 'good');
  return true;
}
const semComp = id => () => !S.pc.comp.some(c => c.id === id);

/* Cada NPC tem um número limitado de falas: `falas` são exclusivas dele (sobre si ou sobre o mundo em que vive),
   `rand` é quantas falas de cor do mundo (MUNDO) ele ainda solta. Segredos de verdade (chaves, artefatos, masmorras)
   só saem pela ação 'rumor', e só de NPCs que são fonte (ver RUMORES) a partir de certo nível. */
const NPCS = {
  orlan: { nome: 'Orlan', fala: 'Sem poções, sem ração e quase sem fé. Mas ainda tenho minhas anotações.', rand: 0,
    falas: [
      'As ruínas sob os Ermos são mais do que entulho antigo. Entrei nos túneis de cima. O ar é errado, como andar na barriga de uma fera que dorme desde antes de o mundo ser feito.',
      'Às vezes dá para ouvir: um tique-taque. Ecoa pelas paredes, fraco, mas está lá. Agora eu o escuto até de olhos fechados.',
      'Os orcs descem atrás de relíquias, mas não vão fundo. Perguntei por quê. Disseram que nada lá embaixo vale o risco.',
      'Quando um orc some nas ruínas, ninguém vai atrás. Nunca. Perguntei de um que desapareceu e eles me olharam com cara de pedra: "Ele se foi." Sem mais perguntas.',
      'Foi aí que entendi: até os orcs têm medo.'],
    acoes: [
      { t: 'Dar uma <b>Poção de Cura</b> a Orlan', a: 'esp', fn: 'orlanPocao', once: 'orlanCurado', req: () => temItem('pocao_cura') },
      { t: 'Perguntar o que ele viu nos túneis de cima', a: 'rumor', req: () => !!S.f.orlanCurado }] },
  /* Moradores do Chamado Profundo: falas só deles, mais tristes, mais afiadas e mais estranhas. Não repetem o resto do mundo. */
  dc_voz: { nome: 'A Voz Sem Boca', fala: 'Você veio buscar o trono. Todos vêm.', rand: 0,
    falas: [
      'Subiram antes de você sete reis e quatro rainhas. Nenhum coube na coroa. A coroa é que os aprendia, devagar, como a água aprende a pedra.',
      'Diga-me: vai coroar um fantasma? Um príncipe de névoa que nem lembra o próprio nome? Ou só quer o assento quente que ele deixou?',
      'Todos os que descem querem poder. Todos. Só o Rei Sem Nome quis largá-lo, e olhe o que isso lhe custou.',
      'Os Primeiros Deuses não morreram. Viraram o fundo da pedra. Quando você bate o martelo na parede, é a pele deles que responde.',
      'Há uma faixa debaixo de todas as faixas. Um som que o disco não toca. Você já o ouve quando as tochas apagam.',
      'Sorria. Aqui embaixo nós sorrimos por você. É o único favor que os mortos sabem fazer.'],
    acoes: [{ t: 'Pedir uma pista sobre este andar', a: 'pistaDC', req: () => pistasPendentes().length > 0 }] },
  dc_viuva: { nome: 'A Viúva do Mineiro', fala: 'Ele disse que voltava antes de a tocha acabar.', rand: 0,
    falas: [
      'Seis turnos de tocha. Era o que ele levava. Contei todos, dos degraus até hoje, e o sexto ainda não chegou.',
      'Aqui na escuridão a gente aprende a distinguir os silêncios. O dos mortos, o dos vivos que respiram baixo, e um terceiro, que fica atrás de você e não é nenhum dos dois.',
      'Você tem cara de quem quer a Coroa do Príncipe. Cuidado: ele vai perguntar se quer devolvê-la ou se quer ser rei. Ninguém acerta de primeira.',
      'Meu marido dizia que Morbog tem mandíbulas porque a fome veio antes dos dentes. Eu digo que a fome nunca saiu daqui.',
      'Se achar uma lamparina sem dono, acenda. Não pergunte de quem era.',
      'Uma vez me perguntaram se eu queria subir. Respondi que subir é só descer para o outro lado.'],
    acoes: [
      { t: 'Pedir uma pista sobre este andar', a: 'pistaDC', req: () => pistasPendentes().length > 0 },
      { t: 'Comprar o que sobrou do mineiro <small>tochas, óleo, pederneira, lamparina</small>', a: 'loja', loja: ['tocha', 'oleo', 'pederneira', 'lamparina'] }] },
  dc_cronista: { nome: 'O Cronista Afogado', fala: 'Estou escrevendo o seu fim. Pode corrigir, se quiser.', rand: 0,
    falas: [
      'Cada faixa do reino é um nome para algo que já aconteceu. Esta é a única que ainda não terminou de acontecer.',
      'O Rei Troll, o Rei Que Vive, o Rei Sem Nome. Reis demais para um trono só. Talvez o trono é que escolha como se chama.',
      'Pergunta de cronista: se a Coroa volta a um fantasma, o reino fica com um rei, ou com uma lembrança que dá ordens?',
      'Vi os Primeiros Deuses uma vez, de lado. Não têm rosto. Têm lugares onde um rosto deveria estar, e esses lugares olham.',
      'Os sapos cantam antes da chuva. Aqui embaixo a água já subiu, e ninguém ouviu o canto. Por isso me chamam de afogado.',
      'Não escrevo sobre os que vencem. Escrevo sobre o que sobrou na sala depois que o vencedor saiu.'],
    acoes: [{ t: 'Pedir uma pista sobre este andar', a: 'pistaDC', req: () => pistasPendentes().length > 0 }] },
  dc_pastor: { nome: 'O Pastor de Sombras', fala: 'Elas não mordem se você for gentil. Elas aprendem a ser gentis também.', rand: 0,
    falas: [
      'Ensinei as sombras a seguir uma tocha. Agora é a tocha que as segue, e já não sei quem guia quem.',
      'No folclore de Whitebark dizem que quem assobia no escuro chama o que nunca teve nome. Assobiei por quarenta anos. Ainda espero a resposta.',
      'Um deus caiu aqui perto. Um fragmento, não inteiro. Dizem que a pedra o escondeu por pena. Eu acho que foi por vergonha dele.',
      'Você quer a Coroa? Quer mesmo? Ou quer o direito de ser temido por quem nunca o tratou bem? É a mesma sede com outra roupa.',
      'A besta que dorme em Beastbane sonha com este lugar. Sonha que é pequena e que alguém a abraça.',
      'Se a luz acabar, não corra. Corre quem está sendo caçado. Fique parado e deixe que elas decidam se você é um deles.'],
    acoes: [{ t: 'Pedir uma pista sobre este andar', a: 'pistaDC', req: () => pistasPendentes().length > 0 }] },
  dc_afinador: { nome: 'O Afinador de Ossos', fala: 'Sua espinha está meio tom abaixo. Posso ajeitar, se não se importar com o barulho.', rand: 0,
    falas: [
      'Cada túmulo daqui é uma corda esticada. Eu só passo e giro as cravelhas, até o morto parar de gemer fora de tom.',
      'O reino todo é um disco. As faixas são as salas, o riscado é a escada, e o que arranha a agulha sou eu, de propósito, para ouvir se ainda há alguém tocando.',
      'Já afinei um rei inteiro. Saiu tão limpo que ficou sem voz. Foi aí que entendi: um pouco de dissonância é o que mantém a gente em pé.',
      'Quando as tochas tremem, é compasso. Quando apagam, é pausa. Pausas longas demais, ninguém sabe voltar na hora certa.',
      'Os Primeiros Deuses cantavam uma nota só. Era tão grave que as montanhas subiram para ouvir. Agora só sobra a ressonância, que chamam de Chamado Profundo.',
      'Se ouvir um canto atrás de você, não vire. É só o seu próprio osso tentando acompanhar.'],
    acoes: [{ t: 'Pedir uma pista sobre este andar', a: 'pistaDC', req: () => pistasPendentes().length > 0 }] },
  coveiro: { nome: 'O Coveiro', fala: 'Quem mora aqui não reclama. Quem morre aqui também não.', rand: 1,
    falas: [
      'Cavo desde antes de Grayshadow cair. Nunca vi o mesmo rei ser enterrado duas vezes. Até agora.',
      'Meu pai dizia que cova rasa dá pesadelo e cova funda dá silêncio. Eu cavo fundo.',
      'Esta pá não é minha. Foi do coveiro antes de mim, que foi do coveiro antes dele. Só o cabo mudou.',
      'Já ouvi os mortos pedirem água. Nunca ouvi pedirem perdão. Isso diz muito sobre a morte.'],
    acoes: [
      { t: 'Ajudar a enterrar um corpo <small>+10 XP, +8 po</small>', a: 'enterrar', once: 'enterrou' },
      { t: 'Comprar equipamento velho', a: 'loja', loja: ['pa', 'tocha'] }] },
  mago_solitario: { nome: 'O Mago Solitário', fala: 'O livro que perdi não era meu. Mas agora é.', rand: 0,
    falas: [
      'Moro nesta cripta há onze anos. Os mortos são bons vizinhos. Só reclamam de luz.',
      'Estudei em Frostfall quando o Palácio de Cristal ainda tinha janelas. Foi o único lugar onde eu dormi bem.',
      'Todo grimório tem uma página que o autor queria apagar. Eu sempre leio essa primeiro.',
      'Magia não é força. É pedir com tanta educação que o mundo esquece de recusar.',
      'Um mago sem livro é só um velho que fala sozinho. Eu estou quase lá.'],
    acoes: [
      { t: 'Perguntar sobre selos e portas trancadas', a: 'rumor' },
      { t: 'Aprender <b>Shield of Spring</b> <small>50 po</small>', a: 'ensinar', spell: 'escudo', custo: 50 },
      { t: 'Aprender <b>Charm Spell</b> <small>60 po</small>', a: 'ensinar', spell: 'charme', custo: 60 },
      { t: 'Comprar frascos e pergaminhos', a: 'loja', loja: ['frasco_mana', 'pergaminho_sono'] }] },
  bardo: { nome: 'O Trovador da Montanha', fala: 'Eu canto o que a montanha já esqueceu.', rand: 2,
    falas: [
      'Minha canção mais antiga tem sete versos. O sétimo ninguém lembra, e eu aprendi a cantar o silêncio dele.',
      'Perdi uma corda no inverno passado e ganhei uma melodia. Troca justa.',
      'Os trovadores do Império cantam vitórias. Eu canto o que sobrou depois delas.'],
    acoes: [
      { t: 'Pedir uma canção sobre caminhos esquecidos', a: 'rumor' },
      { t: 'Ouvir a canção <small>cura 1d4 PV</small>', a: 'esp', fn: 'cancao' },
      { t: 'Comprar uma cerveja', a: 'loja', loja: ['cerveja'] }] },
  irmao: { nome: 'O Irmão de Armas', fala: 'Perdi meu bando em algum lugar da neve. Você tem cara de quem ainda tem um.', rand: 0,
    falas: [
      'Éramos nove quando saímos de Frostfall. Voltei contando oito rostos e um nome que não lembro.',
      'Esta lâmina tem um corte onde meu irmão deixou uma marca. Não afio ali de propósito.',
      'Aprendi cedo que quem briga por honra morre cedo. Quem briga por irmão, às vezes, volta.',
      'Se um dia me encontrar parado na neve, não me acorde. Estou só descansando.'],
    acoes: [
      { t: 'Convidá-lo para viajar <small>grátis</small>', a: 'contratar', comp: 'irmao', custo: 0, once: 'irmaoOk' }] },
  vidente: { nome: 'A Vidente do Covil', fala: 'Os ossos já disseram seu nome. Eu só falo o resto.', rand: 1,
    falas: [
      'Aprendi a ler ossos de pássaro com minha avó. Ela errava de propósito para ninguém ter medo dela.',
      'Eu não vejo o futuro. Vejo o que o passado deixou pendurado, esperando alguém.',
      'Quem pede profecia cedo demais ouve só ruído. Os ossos gostam de gente que já levou golpe.'],
    acoes: [
      { t: 'Pedir uma profecia <small>5 po</small>', a: 'rumor', custo: 5 },
      { t: 'Comprar uma pedra de runas <small>30 po</small>', a: 'loja', loja: ['tomo_runas'] }] },
  velhos_amigos: { nome: 'Velhos Amigos da Estrada', fala: 'Sente. Come. Amanhã o caminho é longo.', rand: 2,
    falas: [
      'Viajamos juntos há tantos invernos que já esquecemos para onde íamos. Mas ainda estamos indo.',
      'O mais velho de nós perdeu uma bota na neve e jura que ela voltou sozinha. Ninguém contradiz.',
      'Dividir pão com estranho é regra da estrada. Dividir sal já é compromisso.'],
    acoes: [
      { t: 'Ouvir o que eles lembram de Shadowlorn', a: 'rumor' },
      { t: 'Chamar um viajante velho <small>10 po</small>', a: 'contratar', comp: 'viajante', custo: 10 },
      { t: 'Comprar mantimentos', a: 'loja', loja: ['racao', 'tocha', 'ensopado'] }] },
  fauno: { nome: 'O Círculo de Faunos', fala: 'Dança ou saia. Mas não fique parado olhando.', rand: 2,
    falas: [
      'Nós não escolhemos a dança. A dança escolheu o círculo, e o círculo nos escolheu.',
      'Quem pisa no musgo sem pedir licença sai com os pés pesados por três dias.',
      'Já dançamos com um rei morto. Ele dançava mal, mas com muita vontade.'],
    acoes: [
      { t: 'Dançar com eles <small>CAR, CD 12</small>', a: 'esp', fn: 'danca', once: 'dancou' },
      { t: 'Trocar ervas', a: 'loja', loja: ['antidoto', 'ensopado'] }] },
  principe: { nome: 'O Espectro do Príncipe Élfico', fala: 'Eu não sei mais o que perdi. Só que era algo que eu usava na cabeça.', rand: 0,
    falas: [
      'Eu caminhava por este salão todas as manhãs. Agora o salão caminha em mim.',
      'Meu pai dizia que a coroa pesa mais do que a espada. Eu achava exagero. Agora não tenho nem uma, nem outra.',
      'Lembro de cantos élficos que ninguém mais canta. Se eu soubesse a letra, talvez eu me lembrasse do resto.',
      'Os vivos passam por mim e sentem frio. Eu só sinto vontade de lembrar o nome deles.',
      'O reino caiu devagar. Primeiro as torres, depois as promessas, por último o meu nome.'],
    acoes: [
      { t: 'Perguntar pelo que ele perdeu', a: 'rumor' },
      { t: 'Aceitar sua bênção <small>+2 PV máximos</small>', a: 'esp', fn: 'principeBencao', once: 'bencaoPrincipe' },
      { t: 'Atacar o espectro', a: 'esp', fn: 'principeAtaca' }] },
  velho_amigo: { nome: 'Um Velho Amigo', fala: 'Achei que você tinha ficado na neve. Ainda bem que não.', rand: 0,
    falas: [
      'Ainda guardo o pedaço de pão que você me deu na última vez. Não, não comi. É um amuleto.',
      'Vi o que restou do acampamento onde nos separamos. Plantei uma bétula no lugar. Pegou.',
      'Tem coisas que a gente só entende depois de perder. Uma delas é gente de verdade.',
      'No reino caído, perguntam por você. Eu disse que você ia chegar. Não menti.'],
    acoes: [
      { t: 'Perguntar o que ele soube do príncipe', a: 'rumor' },
      { t: 'Chamá-lo para o caminho <small>grátis</small>', a: 'contratar', comp: 'velho_amigo', custo: 0, once: 'amigoOk' }] },
  rei_sapo: { nome: 'O Rei Sapo', fala: 'Sentem. Bebam. Não toquem em nada que brilhe.', rand: 1,
    falas: [
      'Reinei sobre o Lago do Lírio por trezentas luas. Depois aprendi que o lago reinava sobre mim.',
      'Os homens nos chamam de Toadfolk. Nós os chamamos de "os que entram sem bater".',
      'Minha coroa é feita de gotas de orvalho secas. Vale mais que ouro, e é igualmente pesada.',
      'Meu povo não esquece uma dívida. Nem uma gentileza. É um defeito do pântano.'],
    acoes: [
      { t: 'Perguntar sobre as portas do fundo da terra', a: 'rumor' },
      { t: 'Pedir um caçador sapo emprestado <small>30 po</small>', a: 'contratar', comp: 'sapo', custo: 30 },
      { t: 'Falar com o <b>Curandeiro</b> ao lado do trono', a: 'esp', fn: 'irCurandeiro', req: () => !S.pc.comp.some(c => c.id === 'curandeiro_sapo') },
      { t: 'Ganhar a confiança do Rei Sapo <small>teste de CAR · CD 12, +3 sem a Aliança</small>', a: 'esp', fn: 'confiarRei', req: () => !S.f.confRei && (S.f.tentRei || 0) < tentativasConf() }] },
  curandeiro_sapo: { nome: 'O Curandeiro do Rei Sapo', fala: 'Quem vem ferido, fala baixo. Quem vem envenenado, nem fala.', rand: 0,
    falas: [
      'Sou alquimista e sacerdote, e o pântano nunca perguntou qual dos dois eu sou primeiro. Cura é só química com fé.',
      'O veneno de um fungo-do-lago me ensinou mais que dez livros. Aprendi a reconhecer o gosto antes do primeiro sintoma.',
      'Tenho três preces e três frascos. Quando acabam, durmo. Ou bebo um brilho azul, se alguém tiver a bondade de me oferecer.',
      'Para rezar eu preciso ouvir minha própria voz. Em meio a gritos e aço, às vezes ela não vem.',
      'O Rei confia em poucos. Eu confio em menos. Quem quiser meus frascos, que ganhe os dois: o Rei primeiro, eu depois.'],
    acoes: [
      { t: 'Voltar a falar com o <b>Rei Sapo</b>', a: 'esp', fn: 'irRei' },
      { t: 'Ganhar a confiança do Curandeiro <small>teste de SAB · CD 12, +3 sem a Aliança</small>', a: 'esp', fn: 'confiarCur', req: () => !S.f.confCur && (S.f.tentCur || 0) < tentativasConf() },
      { t: 'Convidá-lo para a jornada', a: 'esp', fn: 'curaPede', req: () => !(S.f.confRei && S.f.confCur) && !S.pc.comp.some(c => c.id === 'curandeiro_sapo') },
      { t: 'Convidá-lo para a jornada <small>grátis · o Rei Sapo e ele confiam em você</small>', a: 'contratar', comp: 'curandeiro_sapo', custo: 0, req: () => !!(S.f.confRei && S.f.confCur), once: 'curaOk' }] },
  chefe_tribal: { nome: 'O Chefe das Tribos do Norte', fala: 'Os humanos voltaram. Quem não luta com a gente, luta contra.', rand: 0,
    falas: [
      'As tribos têm seis nomes e uma só fome: a de nunca mais ser expulsas de casa.',
      'Meu avô lutou em Grayshadow. Voltou sem um olho e sem querer falar. Nunca perguntei por quê.',
      'A guerra não é glória. É contar quem sentará à mesa no próximo inverno.',
      'Nosso chifre toca três vezes: para chamar, para avisar, para chorar. Você vai aprender a diferença.'],
    acoes: [
      { t: 'Perguntar quem forja armas no Norte', a: 'rumor' },
      { t: 'Pedir um guerreiro tribal <small>requer a Aliança</small>', a: 'contratar', comp: 'guerreiro_tribo', custo: 0, req: () => !!S.f.alianca, once: 'tribalOk' }] },
  elfos_gelo: { nome: 'Os Elfos do Gelo de Frostfall', fala: 'Nós lembramos da primeira era. Vocês, não.', rand: 0,
    falas: [
      'Lembramos o verão. Os jovens acham que é lenda. Os velhos choram quando alguém o menciona.',
      'O Palácio de Cristal foi cantado, não construído. Cada coluna é uma nota que ninguém mais alcança.',
      'Nossa pele azulou com o primeiro inverno. Dizem que foi castigo. Eu acho que foi abrigo.',
      'Um príncipe nosso ficou para trás quando partimos. Não perdoamos isso a nós mesmos.',
      'O gelo é um bom guardião. Ele guarda tudo, até o que a gente queria esquecer.'],
    acoes: [
      { t: 'Perguntar sobre o príncipe que ficou e o gelo que guarda', a: 'rumor' },
      { t: 'Aceitar um manto de gelo <small>requer a Aliança</small>', a: 'dar', item: 'capa_pele', req: () => !!S.f.alianca, once: 'mantoGelo' },
      { t: 'Comprar uma pedra de runas', a: 'loja', loja: ['tomo_runas'] }] },
  homem_quebrado: { nome: 'O Homem Quebrado', fala: 'Eu tinha dívidas a acertar. Algumas ainda tenho.', rand: 0,
    falas: [
      'Esta vila me esqueceu antes de eu partir. Foi a única gentileza que me fizeram.',
      'Eu tinha uma esposa que cantava. Quando parou, aprendi que o silêncio também tem peso.',
      'A espada que carrego já rachou duas vezes. Eu a conserto, porque ela é a única que ainda me entende.',
      'Não é vingança, é aritmética. Alguém me deve. Eu cobro.',
      'Não durmo desde o inverno em que a névoa chegou. Mas já não preciso, o sonho vem por si.',
      'Se um dia eu cair, não me levante. Deixe a vila olhar.'],
    acoes: [
      { t: 'Perguntar sobre a forja e a Parede de Pregos', a: 'rumor' },
      { t: 'Convidá-lo a lutar ao seu lado <small>requer Fallen Gods</small>', a: 'esp', fn: 'quebradoJunta', req: () => !!S.f.deusMorto, once: 'quebradoOk' }] },
  porta_estandarte: { nome: 'O Porta-Estandarte', fala: 'O estandarte não cai enquanto eu estiver de pé.', rand: 1,
    falas: [
      'Este pano já foi azul. Cada mancha é de um irmão. Eu lembro de todos pelas cores.',
      'Quem leva o estandarte morre primeiro. Por isso é uma honra, e por isso ninguém disputa.',
      'Juramos lealdade a uma colina. A colina não pediu, mas aceitou.'],
    acoes: [
      { t: 'Perguntar sobre a Parede de Pregos e os votos quebrados', a: 'rumor' },
      { t: 'Recrutar um soldado <small>20 po</small>', a: 'contratar', comp: 'soldado', custo: 20 }] },
  feiticeira: { nome: 'A Feiticeira de Olhos de Prata', fala: 'Eu só encanto quem pede. Ou quem não percebe.', rand: 0,
    falas: [
      'Meus olhos eram castanhos. Eles mudaram depois da primeira vez que eu disse "não" a um encanto e ele ouviu.',
      'Todo feitiço cobra algo. O meu cobra lembranças. Já esqueci o nome da minha irmã, mas me lembro bem do dela.',
      'Dizem que sou bruxa. Prefiro "negociante de vontades alheias".',
      'Um grimório perdido sussurra para quem passa. O meu ainda não, mas acho que já está me olhando.'],
    acoes: [
      { t: 'Perguntar sobre artefatos e gelo antigo', a: 'rumor' },
      { t: 'Aprender <b>Charm Spell</b> <small>60 po</small>', a: 'ensinar', spell: 'charme', custo: 60 },
      { t: 'Comprar um pergaminho', a: 'loja', loja: ['pergaminho_sono'] }] },
  cavaleiro_calado: { nome: 'O Cavaleiro Calado', fala: '(Ele não responde. Apenas inclina o elmo na sua direção.)', rand: 0,
    falas: [
      '(O elmo se vira devagar até a parede, onde há marcas de dedos na pedra. Dezenas. Todas dele.)',
      '(Ele aponta para o próprio peito e depois para um túmulo vazio ao fundo. Depois para você, e dá de ombros.)',
      '(Uma mão de ferro se fecha e abre três vezes, como contando algo. Você não entende. Ele parece cansado de explicar.)'],
    acoes: [
      { t: 'Desafiá-lo para um duelo', a: 'esp', fn: 'duelo', once: 'duelou' },
      { t: 'Oferecer uma caneca de cerveja', a: 'esp', fn: 'cervejaCavaleiro', req: () => temItem('cerveja') && !S.f.cavaleiroBebeu }] },
  despedida: { nome: 'O Último Corredor', fala: 'As despedidas custam caro. Mas se pagam sozinhas.', rand: 0,
    falas: [
      'Todo corredor tem uma saída. Este tem duas, e uma delas não leva a lugar nenhum que se queira voltar.',
      'Já vi gente chegar aqui rindo e sair em silêncio. Já vi o contrário uma vez. Foi pior.',
      'Dizem que o último corredor é o mais longo. Eu acho que é só o mais honesto.'],
    acoes: [
      { t: 'Ouvir o eco da última palavra', a: 'rumor' },
      { t: 'Despedir-se de um companheiro', a: 'esp', fn: 'despedir', req: () => S.pc.comp.length > 0 }] }
};

/* Confiança para recrutar o Curandeiro: o Rei Sapo (CAR) e o próprio Curandeiro (SAB). Sem a Aliança Tribal assinada, a CD sobe 3 e há uma tentativa a menos. */
const tentativasConf = () => 2 + (S.f.alianca ? 1 : 0);
function confiar(quem) {
  const rei = quem === 'rei', K = rei ? 'Rei' : 'Cur', nome = rei ? 'o Rei Sapo' : 'o Curandeiro', cd = 12 + (S.f.alianca ? 0 : 3);
  const r = teste(rei ? 'CAR' : 'SAB', cd, 0, 'Confiança de ' + nome, 'social');
  if (r.ok) { S.f['conf' + K] = true; say(rei ? '<b>O Rei Sapo</b> estala a língua, satisfeito: <i>"Pode levar meu curandeiro. Se ele voltar com um arranhão, a dívida é sua."</i>' : '<b>O Curandeiro</b> baixa a tigela e assente: <i>"Você ouve antes de pedir. Isso basta."</i>', 'good'); }
  else { S.f['tent' + K] = (S.f['tent' + K] || 0) + 1; say(rei ? 'O Rei Sapo desvia os olhos arregalados: <i>"Palavras bonitas. Prefiro ver o que você faz."</i>' : 'O Curandeiro volta a macerar as ervas: <i>"Ainda não."</i>', 'bad'); if (!S.f.alianca) say('<small>Sem a <b>Aliança Tribal</b> assinada, os dois desconfiam mais de você.</small>', 'dim'); }
}
const ESP = {
  irCurandeiro: () => { npcMenu('curandeiro_sapo'); return 'combate'; },   // abre a conversa com o Curandeiro, que fica junto ao Rei Sapo
  irRei: () => { npcMenu('rei_sapo'); return 'combate'; },
  confiarRei: () => confiar('rei'),
  confiarCur: () => confiar('cur'),
  curaPede: () => { const f = []; if (!S.f.confRei) f.push('do <b>Rei Sapo</b> (fale com ele: teste de CAR)'); if (!S.f.confCur) f.push('do <b>Curandeiro</b> (teste de SAB)'); say('<b>O Curandeiro</b>: <i>"Não parto com quem não conheço."</i> Falta a confiança ' + f.join(' e ') + '.'); },
  orlanPocao: () => { tirarItem('pocao_cura'); ganharXP(40); say('Orlan bebe devagar, como quem guarda o gosto. A cor volta ao rosto. <i>"Fazia dias que eu não tinha um frasco cheio. Agora eu lembro o que vi lá embaixo."</i>', 'good'); },
  enterrar: () => { ganharXP(10); S.pc.tesouro += 8; say('Você cava até o amanhecer. O coveiro paga com moedas encontradas.', 'good'); },
  cancao: () => { if (!curaLivre('cancao')) { say('O trovador já cantou para você: a voz dele cansa. Descanse ou espere um dia inteiro.'); return; } marcarCura('cancao'); S.pc.b.cerveja = 6; curar(rolar('1d4').total); say('A canção fala de um herói que não voltou, e você se sente melhor.', 'good'); },
  danca: () => {
    const r = teste('CAR', 12, 0, 'Dança', 'social');
    if (r.ok) { curar(S.pc.maxhp); ganharXP(20); say('Você dança até o corpo esquecer a dor.', 'good'); }
    else say('Eles riem de você, mas sem maldade.');
  },
  principeBencao: () => { S.pc.maxhp += 2; S.pc.hp += 2; say('A mão fria toca sua testa. Algo quente fica (+2 PV máximos).', 'good'); },
  principeAtaca: () => {
    say('O espectro se vira devagar. <i>"Ainda não era para isso."</i>', 'bad');
    iniciarCombate(montarInimigos(['espectro_principe'], 1), { tier: 2, tesouro: 100, onWin: () => { S.f.principeMorto = true; fimCena(); }, onFlee: () => menu() });
    return 'combate';
  },
  quebradoJunta: () => { if (contratar('homem_quebrado', 0)) { S.f.quebradoOk = true; } },
  duelo: () => {
    say('Vocês se entreolham. O cavaleiro saca devagar. É um duelo.');
    iniciarCombate(montarInimigos(['cavaleiro_calado'], 1), { tier: 3, solo: true, semFuga: false, parley: false, tesouro: 150, loot: ['cota_malha'], onWin: () => { S.f.cavaleiroHonrado = true; say('O cavaleiro faz uma reverência final e se desfaz em ferrugem. <i>Ele nunca precisou de palavras.</i>', 'good'); ganharXP(150); fimCena(); }, onFlee: () => menu() });
    return 'combate';
  },
  cervejaCavaleiro: () => { tirarItem('cerveja'); S.f.cavaleiroBebeu = true; say('O cavaleiro bebe em silêncio e aponta para um nicho. Dentro, há algo.', 'good'); aplicarLoot(rolarLoot(3)); ganharXP(50); },
  despedir: () => {
    const pc = S.pc, c = pc.comp.shift();
    say('Você se despede de <b>' + esc(c.nome) + '</b>. Ele sorri e vai embora pela escuridão.');
    pc.maxhp += 1; pc.hp += 1; ganharXP(50);
    darItem('pocao_cura');
    say('<i>Ele deixa uma poção e o peso do que viveram (+1 PV máximo).</i>', 'good');
  }
};

/* Com a Coroa na bolsa, o Espectro do Príncipe deixa a sala dele e espera no trono (Returning the Crown). */
const coroaEmMaos = () => temItem('coroa') || !!S.f.coroaTomada;
function cenaNpc(t) {
  if (t.npc === 'principe' && !S.f.principeMorto && coroaEmMaos() && !S.f.coroaDevolvida) {
    S.f.principeNoTrono = true;
    say('<b>A sala está vazia.</b> Há só um frio onde o espectro costumava andar, e uma trilha de névoa que segue para <b>Returning the Crown</b>. Ele sentiu a Coroa e foi esperar no trono.', 'lore');
    return menu();
  }
  const n = NPCS[t.npc];
  say('<b>' + esc(n.nome) + '</b>: <i>"' + esc(n.fala) + '"</i>');
  npcMenu(t.npc);
}
const DICAS_NIVEL = [
  'Ainda é cedo para você ouvir isso. Volte quando tiver mais estrada nas costas.',
  'Há coisas que só se contam a quem já levou golpe de verdade. Você ainda não levou o bastante.',
  'Não conto isso a qualquer um. Prove que sobrevive e a gente conversa.'
];
function estadoFalas(id) {
  S.fala = S.fala || {};
  S.mundoVisto = S.mundoVisto || [];
  return S.fala[id] = S.fala[id] || { i: 0, r: 0 };
}
function falasRestantes(id) {
  const n = NPCS[id], st = estadoFalas(id);
  return (n.falas.length + (n.rand || 0)) - (st.i + st.r);
}
function conversar(id) {
  const n = NPCS[id], st = estadoFalas(id);
  let txt;
  if (st.i < n.falas.length) txt = n.falas[st.i++];
  else if (st.r < (n.rand || 0)) {
    const livres = MUNDO.map((x, i) => i).filter(i => !S.mundoVisto.includes(i));
    const i = livres.length ? pick(livres) : Math.floor(Math.random() * MUNDO.length);
    if (!S.mundoVisto.includes(i)) S.mundoVisto.push(i);
    st.r++; txt = MUNDO[i];
  } else return say('<b>' + esc(n.nome) + '</b> não tem mais nada a dizer.');
  say('<b>' + esc(n.nome) + '</b>: ' + (txt.startsWith('(') ? '<i>' + esc(txt) + '</i>' : '<i>"' + esc(txt) + '"</i>'));
}
function npcMenu(id) {
  const n = NPCS[id], o = [], rest = falasRestantes(id), total = n.falas.length + (n.rand || 0);
  if (rest > 0) o.push(B('Conversar <small>' + (total - rest) + ' de ' + total + ' falas ouvidas</small>', () => { conversar(id); npcMenu(id); }));
  for (const a of n.acoes) {
    if (a.req && !a.req()) continue;
    if (a.a === 'pistaDC' && dcRes()['dica:' + id]) continue;
    if (a.once && S.f[a.once]) continue;
    if (a.a === 'contratar' && S.pc.comp.some(c => c.id === a.comp)) continue;
    if (a.a === 'rumor' && !segredosDe(id).length && !segredosFuturos(id)) continue;
    o.push(B(a.t, () => npcAct(id, a)));
  }
  o.push(B('Despedir-se', () => { marcar(); menu(); }));
  opts(o);
}
function npcAct(id, a) {
  const pc = S.pc, n = NPCS[id];
  const custo = a.custo || 0;
  if (a.a === 'rumor') {
    const sec = segredosDe(id);
    if (!sec.length) { say('<b>' + esc(n.nome) + '</b>: <i>"' + esc(pick(DICAS_NIVEL)) + '"</i>'); return npcMenu(id); }
    if (custo && pc.po < custo) { say('Você não tem ' + custo + ' po.', 'bad'); return npcMenu(id); }
    pc.po -= custo;
    say('<b>' + esc(n.nome) + '</b>: <i>"' + esc(revelar(sec[0])) + '"</i>', 'good');
    return npcMenu(id);
  }
  if (custo && pc.po < custo) { say('Você não tem ' + custo + ' po.', 'bad'); return npcMenu(id); }
  if (a.a === 'pistaDC') {
    /* Cada morador só dá uma dica em toda a masmorra. */
    if (dcRes()['dica:' + id]) say('<b>' + esc(n.nome) + '</b>: <i>"Já lhe contei o que sei."</i>');
    else if (!pistaDeNpc()) say('<b>' + esc(n.nome) + '</b>: <i>"Não há mais nada que eu possa lhe dizer sobre este andar."</i>');
    else { dcRes()['dica:' + id] = true; say('<small>' + esc(n.nome) + ' sussurra uma única vez e desvia o olhar. Não dirá de novo.</small>'); }
    return npcMenu(id);
  }
  if (a.a === 'loja') return loja(a.loja, () => npcMenu(id));
  if (a.a === 'ensinar') {
    if (pc.cls !== 'mago' && pc.cls !== 'sacerdote') { say('Isso está além do que você sabe fazer.', 'bad'); return npcMenu(id); }
    if (pc.spells.includes(a.spell)) { say('Você já conhece essa magia.'); return npcMenu(id); }
    pc.po -= custo; aprenderMagia(a.spell); say('Você aprende <b>' + MAGIAS[a.spell].nome + '</b> e ganha <b>1 espaço de magia</b> a mais.', 'good'); return npcMenu(id);
  }
  if (a.a === 'contratar') { if (!contratar(a.comp, custo)) return npcMenu(id); pc.po -= custo; if (a.once) S.f[a.once] = true; return npcMenu(id); }
  pc.po -= custo;
  if (a.once) S.f[a.once] = true;
  if (a.a === 'dar') { darItem(a.item); }
  else if (a.a === 'esp') { const r = ESP[a.fn](); if (r === 'combate') return; }
  if (S.fim) return fimJogo();
  npcMenu(id);
}

/* ---------- finais ---------- */
function fimJogo() {
  const f = S.fim;
  if (!f) return menu();
  opts([B('Recomeçar com novo personagem', () => { apagarSave(); if (typeof telaCriacao === 'function') telaCriacao(); }, 'atk')]);
}
