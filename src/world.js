/* ===== MUNDO: cada disco é uma região, cada faixa é um lugar ===== */
const T = (nome, k, txt, x = {}) => Object.assign({ nome, k, txt }, x);

const REGIOES = {
  grayshadow: {
    nome: 'Grayshadow Ruins', ano: 2023, modo: 'masmorra', tier: 1, frio: false, slug: 'grayshadow-ruins',
    sub: 'Ruínas assombradas na Cordilheira da Espinha do Norte',
    lore: 'Num canto desolado e esquecido do Mountain Realm, entre as vastas Montanhas da Espinha do Norte, jazem as Ruínas de Grayshadow. Névoa, pedra fria e uma realeza que se recusa a morrer.',
    pool: ['esqueleto', 'goblin', 'ghoul', 'coveiro'],
    tracks: [
      T('Temple Halls', 'lore', 'Salões de templo. Colunas rachadas sustentam uma abóbada que já viu dias melhores. O frio aqui é opressivo e, de algum modo, quase acolhedor.', { xp: 5, pista: true }),
      T('Beyond the Mist', 'hazard', 'A névoa engole a trilha. Cada passo parece levar a lugar nenhum.', { trap: 'nevoa' }),
      T('Fog', 'combat', 'Vultos se movem no nevoeiro. Batedores goblins esperam com facas curtas e paciência.', { foes: ['goblin'], n: [2, 3], surp: true }),
      T('Mana Flask', 'loot', 'Sobre um altar tombado, um frasco ainda cintila com uma luz azulada.', { items: ['frasco_mana'], tier: 1 }),
      T('The King Lives', 'boss', 'Num trono de ossos, um rei sem coroa levanta a cabeça. Ele não está morto. Só ainda não terminou.', { foes: ['rei_vivo'], n: [1, 1], opt: true, loot: ['anel_rei'], tesouro: 300, flag: 'reiMorto' }),
      T('Gravedigger', 'npc', 'Uma pá enterrada na terra mole. Alguém cantarola baixo entre as lápides.', { npc: 'coveiro' }),
      T('Goblin Cave', 'combat', 'O cheiro denuncia a caverna antes da vista. Tambores de osso ecoam lá dentro.', { foes: ['goblin'], n: [3, 5], tier: 1, loot: true }),
      T('Death is Calling my Name', 'shrine', 'Um sussurro diz o seu nome numa língua que você nunca aprendeu.', { tipo: 'morte' }),
      T('Dark Kiss', 'combat', 'Uma dama pálida ergue o véu. Ela sorri como quem já provou você em sonhos.', { foes: ['dama_sombria'], n: [1, 1], noparley: false }),
      T('A Lone Wizard Emerges', 'npc', 'Um mago solitário emerge de uma cripta com um livro sob o braço e olhos de quem não dorme.', { npc: 'mago_solitario' }),
      T('Crystal Pool', 'rest', 'Uma bacia de água cristalina no centro de uma sala em ruínas. A água não congela, nem reflete o teto.', { sp: 'lago' }),
      T('Pyre', 'loot', 'Uma pira funerária ainda morna, cercada de oferendas queimadas pela metade.', { tier: 1, assombra: true, items: ['cajado_runico'] }),
      T('Castle Halls', 'combat', 'Os grandes salões do castelo. Portões pesados dão para o vale lá fora, mas ghouls guardam a passagem.', { foes: ['ghoul'], n: [2, 2] })
    ],
    links: [[2, 6], [7, 10]]
  },

  frostfall: {
    nome: 'Frostfall', ano: 2024, modo: 'selvagem', tier: 2, frio: true, slug: 'frostfall', noite: [['neve', 3], ['auroras', 2], ['luar', 2], ['nublado', 1]],
    sub: 'O inverno nunca cede. O Palácio de Cristal lembra a primeira era dos Homens',
    lore: 'Sob o olhar do Rei Troll, o Palácio de Cristal sussurra histórias de uma era perdida. Além dele, a Floresta de Casca Branca: goblins vagam e videntes élficos tecem ilusões entre as árvores nevadas. Encha o frasco de vida, leve tochas e prepare sua cabra.',
    pool: ['lobo', 'goblin', 'troll_neve', 'esqueleto'],
    tracks: [
      T('Whitebark Forest', 'lore', 'Bétulas brancas até onde a vista alcança. A neve engole o som. Algo observa de trás dos troncos.', { xp: 5, forragem: true }),
      T('Dungeon Stairs', 'portal', 'Degraus de pedra descem de um monólito rachado, para um breu que respira. É a boca do Chamado Profundo.', { sp: 'deepcalls' }),
      T('Horn of the Goblins', 'combat', 'Um clã goblin guarda o Chifre de guerra de um antigo chefe. Eles tocam o chifre errado, mas tocam alto.', { foes: ['goblin'], n: [4, 6], tier: 2, loot: ['chifre_goblin'] }),
      T('Scepter', 'loot', 'Num santuário coberto de neve, um cetro de cristal repousa sobre um coxim de musgo congelado.', { items: ['cetro_rei'], trap: 'gelo' }),
      T('Mountain Song', 'npc', 'Uma canção de montanha vem de uma fogueira. O cantor tem a voz de alguém que viu coisas.', { npc: 'bardo' }),
      T('Brother', 'npc', 'Um guerreiro de olhar cansado afia uma lâmina ao lado do caminho e levanta a mão em saudação.', { npc: 'irmao' }),
      T('The Seers Lair', 'npc', 'Fios coloridos pendem entre os galhos. No centro, uma vidente élfica joga ossos de pássaro na neve.', { npc: 'vidente' }),
      T('Stew', 'haven', 'Uma estalagem de pedra, fumaça de lenha e um caldeirão que ferve desde ninguém sabe quando.', { loja: 'taverna', nomeHaven: 'A Estalagem do Ensopado' }),
      T('The Crystal Palace', 'dungeon', 'Cristais azulados sustentam abóbadas congeladas no tempo. O palácio ainda brilha, mas é um brilho de museu.', { seq: ['hazard', 'combat', 'loot'], tier: 2 }),
      T('Troll King', 'boss', 'No salão do trono, uma massa de pele cinzenta se levanta. A coroa de gelo na cabeça dele é pequena demais.', { foes: ['rei_troll'], n: [1, 1], loot: ['coroa_gelo', 'cajado_geada'], tesouro: 500, flag: 'trollMorto' }),
      T('A Fallen Warrior Stands Again', 'boss', 'Entre pedras de um velho campo de batalha, uma armadura se ergue sozinha. Ela já caiu antes e voltou.', { foes: ['guerreiro_caido'], n: [1, 1], tesouro: 250, loot: ['armadura_gelida'], flag: 'guerreiroMorto', bloqueia: true })
    ],
    links: [[0, 4], [7, 4]]
  },

  shadowlorn: {
    nome: 'Shadowlorn', ano: 2024, modo: 'selvagem', tier: 1, frio: false, slug: 'shadowlorn', noite: [['chuva', 3], ['nublado', 2], ['nevoa', 2], ['luar', 1], ['estrelado', 1]],
    sub: 'Uma jornada com velhos amigos até um reino caído',
    lore: 'Uma longa estrada entre o santuário e as ruínas de um reino que perdeu seu príncipe e sua coroa. Tempestade, chuva e floresta úmida. Aqui o mundo ainda lembra, mas já começa a esquecer.',
    pool: ['lobo', 'fauno_hostil', 'monge_fungo', 'esqueleto'],
    tracks: [
      T('Leaving Sanctuary', 'lore', 'Você deixa o último lugar seguro. A porta do santuário se fecha atrás de você. Lá fora chove: uma chuva fina e fria escorre pelas folhas, a lama engole as botas, o céu é uma tampa cinzenta e o vento muda de direção.', { xp: 0, inicio: true }),
      T('A Journey with Old Friends', 'npc', 'Uma pequena caravana de viajantes divide o fogo e o pão. Eles aceitam mais uma voz na estrada.', { npc: 'velhos_amigos' }),
      T('A Circle of Faun', 'npc', 'Fauno e fauna dançam num círculo de pedras cobertas de musgo. A dança para quando você chega.', { npc: 'fauno' }),
      T('Ruins Beyond the Tree Tops', 'dungeon', 'Acima das copas, torres quebradas. Para chegar, é preciso subir por raízes grossas como colunas.', { seq: ['hazard', 'loot'], tier: 1 }),
      T('Fungi Monks of the Moon', 'combat', 'Monges de capuz bulboso cantam para a lua. A cantoria tem cheiro doce, doce demais.', { foes: ['monge_fungo'], n: [2, 3], parley: true }),
      T('Beneath the Graves of my Brothers', 'shrine', 'Fileiras de túmulos modestos. Em cada um, o nome de um irmão que não voltou.', { tipo: 'tumulos' }),
      T('Bronze Key', 'key', 'Entre as raízes de um carvalho oco, uma pequena câmara guarda uma chave de bronze pendurada num gancho.', { item: 'chave_bronze', trap: 'dardos', flag: 'chaveBronze' }),
      T('Lights from the Gate', 'lore', 'Luzes pálidas dançam além de um portão de pedra. Elas não vêm de tochas.', { xp: 10, pista: true }),
      T('Spirit of the Elven Prince', 'npc', 'Um espectro de armadura élfica caminha sem tocar o solo. Ele ainda procura algo na névoa.', { npc: 'principe' }),
      T('Fallen Kingdom', 'dungeon', 'As ruas de um reino caído. Portas sem casas, casas sem teto, banners rasgados que ainda se movem ao vento.', { seq: ['combat', 'hazard', 'loot'], tier: 2 }),
      T('Ruby', 'loot', 'Num altar menor, um rubi do tamanho de um ovo de pomba brilha como brasa.', { items: ['rubi'], trap: 'altar' }),
      T('Old Friend We Meet Again', 'npc', 'Alguém acena de longe. Um rosto que você achou que nunca veria de novo.', { npc: 'velho_amigo' }),
      T('Morning Air', 'rest', 'Uma clareira ao amanhecer. A névoa sobe do chão em fios dourados. Pela primeira vez em dias, você respira fundo.', { sp: 'manha' }),
      T('Returning the Crown', 'finale', 'No coração do reino caído, um trono vazio e um príncipe que ainda espera.', { sp: 'coroa' })
    ],
    links: [[3, 5], [8, 11]]
  },

  tribal: {
    nome: 'Tribal Alliance', ano: 2024, modo: 'masmorra', tier: 2, frio: false, luz: true, slug: 'tribal-alliance',
    sub: 'Em parceria com Tales under the Oak. Reunião nas Mandíbulas de Morbog',
    lore: 'As tribos do Norte e os Povo-Sapo do Sul se reúnem nas ruínas de um reino subterrâneo, nas Mandíbulas de Morbog, onde rios luminosos encontram a forja de obsidiana. Comércio, fofoca, música e bebida. Ninguém sai até haver um plano contra os impérios humanos.',
    pool: ['sapo_guerreiro', 'soldado_imperio', 'elfo_gelo'],
    tracks: [
      T('An Invite for the Toad King', 'npc', 'Um pergaminho úmido escrito em tinta verde convida você ao salão do Rei Sapo. Ao lado do trono, um sapo velho de avental macera ervas e pós numa tigela de pedra: o curandeiro da corte.', { npc: 'rei_sapo' }),
      T('An Invite for the Northern Tribes', 'npc', 'Peles, cornos e tambores. Os chefes do Norte observam os recém-chegados com olhos duros.', { npc: 'chefe_tribal' }),
      T('The Handshaking Hall', 'haven', 'O grande salão onde todos apertam mãos e ninguém confia em ninguém. Mesas de comércio cobrem as paredes.', { loja: 'alianca', nomeHaven: 'O Salão dos Apertos de Mão' }),
      T('The Memory Pools', 'shrine', 'Poças de água negra em que flutuam lembranças de quem as tocou antes de você.', { tipo: 'memoria' }),
      T('The Ice Elves of Frostfall', 'npc', 'Elfos de pele azulada sentam em silêncio. Eles vieram de longe para lembrar a todos o que o inverno já tirou.', { npc: 'elfos_gelo' }),
      T('An Alliance Signed in Blood', 'shrine', 'Uma mesa de obsidiana, uma lâmina, um pergaminho. Todos esperam que alguém assine primeiro.', { tipo: 'alianca' }),
      T('Winter Melody', 'rest', 'Alguém toca uma melodia suave numa flauta de osso. As feridas parecem doer menos.', { sp: 'melodia' }),
      T('A Prayer to the First Gods', 'shrine', 'Um altar de pedra bruta. As tribos rezam em voz baixa a divindades que ninguém chama pelo nome.', { tipo: 'deuses' }),
      T('A Last Toast to new Brothers', 'haven', 'Canecas erguidas, pés batendo no chão. A festa dura até alguém cair, e alguém sempre cai.', { loja: 'festa', nomeHaven: 'O Último Brinde' }),
      T('Into the Night', 'combat', 'A saída dos túneis dá para a noite. Soldados do império observam das cristas, com tochas e arcos.', { foes: ['soldado_imperio'], n: [3, 4], tier: 2 })
    ],
    links: [[0, 2], [4, 6]]
  },

  rustborn: {
    nome: 'Rustborn', ano: 2025, modo: 'selvagem', tier: 3, frio: true, slug: 'rustborn', noite: [['neve', 3], ['nublado', 2], ['auroras', 1]],
    sub: 'Uma longa jornada às ruínas enterradas sob o gelo nos Ermos Congelados',
    lore: 'Sob a crosta de gelo dos Ermos Congelados jazem os restos de uma civilização esquecida, soterrada pela neve e pelo tempo. Os orcs conhecem esses lugares há muito e descem atrás de relíquias, mas as ruínas são cheias de armadilhas, artefatos estranhos e criaturas que deviam ter ficado esquecidas. Quanto mais fundo, pior. Quem volta fala de sons mecânicos nos túneis, como o tique-taque de um relógio antigo. O metal aqui nasce ferrugem.',
    pool: ['lobo_gelo', 'esqueleto_elfico', 'ghoul', 'golem_ferrugem', 'automato', 'filho_casca'],
    nota: 'As onze faixas de Rustborn seguem a ordem do disco. O texto-base vem do livro Mountain Realm Uncensored; encontros, itens e mecânicas são improvisados.',
    tracks: [
      T('Them Embers are Still Warm', 'lore', 'Uma fogueira orc, abandonada às pressas: as brasas ainda estão quentes. Pegadas largas descem para um buraco no gelo e nenhuma volta. Os orcs cavam estas ruínas atrás de relíquias, mas quem se perde lá embaixo, ninguém procura. O ar que sobe do buraco é errado, como o hálito de algo que dorme.', { xp: 15, pista: true }),
      T('The Fat Knight with Fists of Steel', 'boss', 'Um cavaleiro enorme, barriga de ferro e panelas de armadura, ocupa a trilha entre duas pedras. Os punhos são manoplas de aço maciço, e ele ri antes de golpear.', { foes: ['cavaleiro_gordo'], n: [1, 1], loot: ['manoplas_aco'], tesouro: 80, flag: 'cavaleiroGordo' }),
      T('Ivory Shield', 'loot', 'Presa numa presa de mamute fincada no gelo, um escudo de marfim polido brilha entre ossos de quem tentou pegá-lo antes.', { items: ['escudo_marfim'], tier: 3 }),
      T('Snow and Ice', 'key', 'Sob uma camada de gelo, um baú de ferro cravado em pedra guarda uma chave que parece feita de geada.', { item: 'chave_gelo', trap: 'gelo', flag: 'chaveGelo', tranca: 'ferro', trancaNome: 'baú de ferro sob o gelo' }),
      T('Out of Health Potions', 'npc', 'Um homem de casaco rasgado está sentado junto a uma lanterna fria, cercado de frascos vazios. Ele tenta sorrir quando vê você.', { npc: 'orlan' }),
      T('Skin Like Bark', 'combat', 'Troncos mortos andam sobre a neve. A pele deles é casca grossa, rachada de geada, e dentro dela algo respira devagar.', { foes: ['filho_casca'], n: [2, 3], tier: 3, surp: true }),
      T('Atop the Tower', 'dungeon', 'Uma torre de pedra e engrenagens enferrujadas se ergue do gelo. Do topo se vê toda a tundra, e de dentro vem um tique-taque lento.', { seq: ['hazard', 'combat', 'loot'], tier: 3 }),
      T('The Last Torch Burns Brighter', 'shrine', 'Numa alcova de pedra, uma única tocha queima sozinha, mais clara a cada vez que o vento tenta apagá-la. Alguém a deixou acesa para quem ainda vem.', { tipo: 'tocha' }),
      T('Rustborn', 'boss', 'Uma forma gigantesca de ferro corroído se ergue do gelo e fecha a descida. Cada passo derruba escamas vermelhas. Nada passa por ela sem cair.', { foes: ['golem_ferrugem'], n: [1, 1], loot: ['pregos_ferrugem', 'nucleo_ferrugem'], tesouro: 200, flag: 'golemMorto', bloqueia: true }),
      T('Elven Ribs', 'combat', 'Costelas élficas, brancas contra a neve, ainda seguram arcos tensos.', { foes: ['esqueleto_elfico'], n: [2, 3], tier: 3, loot: ['arco_elfico'] }),
      T('Drifting Off Into the Campfire', 'rest', 'Uma fogueira que ninguém acendeu aquece o fim da estrada. Do outro lado, uma rampa de gelo desce para as Mandíbulas de Morbog. Adormecer aqui é fácil. O tique-taque embala.', { sp: 'sonho' })
    ],
    links: []
  },

  stoneharrow: {
    nome: 'Stoneharrow', ano: 2025, modo: 'selvagem', tier: 2, frio: false, slug: 'stoneharrow', noite: [['nevoa', 4], ['nublado', 2], ['luar', 1]],
    sub: 'O Mountain Realm guarda muitas coisas quebradas',
    lore: 'Um velho homem moldado por perda e raiva, com cicatrizes que ninguém vê e um silêncio mais pesado que ouro. Suas mãos não rezam mais, apenas seguram aço, forjado para acertar velhas dívidas. A névoa esconde a vila onde foi esquecido.',
    pool: ['ghoul', 'esqueleto', 'soldado_imperio', 'goblin'],
    tracks: [
      T('A Broken Man Stands Tall', 'npc', 'Um velho de ombros largos e olhar vazio está de pé diante da névoa, segurando uma espada rachada.', { npc: 'homem_quebrado' }),
      T('Village in the Mist', 'haven', 'Casas de pedra surgem uma a uma da névoa. Ninguém na vila olha para você duas vezes.', { loja: 'vila', nomeHaven: 'Vila na Névoa' }),
      T('I Will Craft You A Sword To Slay Gods', 'forge', 'Uma forja com chaminé de ferro negro. O martelo está pendurado, esperando alguém digno dele.', { sp: 'forja' }),
      T('Banner Held High', 'npc', 'Um estandarte esfarrapado ainda se ergue sobre uma colina. Quem o segura promete lealdade a quem lutar sob ele.', { npc: 'porta_estandarte' }),
      T('The Wall Of Rusted Nails', 'key', 'Uma parede inteira coberta de pregos enferrujados, cada um um voto quebrado. Atrás dela, algo guarda uma chave.', { item: 'chave_ferrugem', trap: 'pregos', loot: ['pregos_ferrugem'], flag: 'chaveFerrugem' }),
      T('A Warm Dream By Cold Ashes', 'rest', 'Cinzas frias de uma fogueira velha. Você dorme e sonha com um calor que não existe.', { sp: 'sonho' }),
      T('Ruins In Decay', 'dungeon', 'Casas em ruínas que desmoronam um pouco mais a cada ano. O que vive nelas não gosta de visitas.', { seq: ['combat', 'loot'], tier: 2 }),
      T('Clawing Hands Beneath The Soil', 'combat', 'O chão se mexe. Mãos pálidas rasgam a terra, uma após a outra, e agarram seus tornozelos.', { foes: ['ghoul'], n: [3, 4], tier: 2 }),
      T('Fallen Gods', 'boss', 'Um deus caído, tão grande que a névoa se curva em volta dele, ainda tenta se levantar do chão.', { foes: ['deus_caido'], n: [1, 1], loot: ['aco_divino'], tesouro: 600, flag: 'deusMorto' , bloqueia: true}),
      T('Shield of Spring', 'loot', 'Um escudo coberto de musgo e flores secas jaz numa clareira onde a neve não cai.', { items: ['escudo_primavera'], tier: 2 }),
      T('Awakening', 'lore', 'Ao fim da estrada, a névoa finalmente se abre. O velho olha para o céu, e algo nele acorda.', { xp: 20, pista: true })
    ],
    links: [[1, 3]]
  },

  beastbane: {
    nome: 'Beastbane', ano: 2026, modo: 'masmorra', tier: 3, frio: false, slug: 'beastbane',
    sub: 'Nas ruínas profundas sob a montanha, uma espada foi encontrada',
    lore: 'Os anões a forjaram para enfrentar as bestas que subiam das profundezas quando pedra e selo já não bastavam. Chamaram-na Beastbane. A lâmina corta com precisão, mas o aço não fica separado da mão que o empunha: o que era necessidade vira caçada.',
    pool: ['besta_sombria', 'esqueleto', 'ghoul', 'sarcofago'],
    tracks: [
      T('The Lost Spellbook', 'loot', 'Num nicho selado, um grimório amarrado com correntes finas. As páginas sussurram quando você chega perto.', { items: ['grimorio_perdido'], trap: 'runa' }),
      T('Dwarves of the North', 'haven', 'Anões barbados forjam, bebem e discutem num salão esculpido na rocha viva. Eles te deixam descansar, por um preço.', { loja: 'anoes', nomeHaven: 'Salão dos Anões do Norte' }),
      T('Minotaur', 'boss', 'Um minotauro cego pelo escuro das profundezas avança batendo os cascos. A masmorra inteira vibra.', { foes: ['minotauro'], n: [1, 1], tesouro: 350, loot: ['machado_minotauro'], flag: 'minotauroMorto' , bloqueia: true}),
      T('Heritage', 'lore', 'Uma cripta com os nomes de gerações de anões gravados em fileiras. O último nome está inacabado.', { xp: 20, pista: true }),
      T('Charm Spell', 'npc', 'Uma feiticeira de olhos prateados sussurra encantos num canto. Ela promete não usá-los em você.', { npc: 'feiticeira' }),
      T('The Largest Of Chests', 'loot', 'Um baú do tamanho de uma carroça, cravado em ferro e pedra. O que está dentro foi forjado para matar bestas.', { sp: 'beastbane', trap: 'baú' }),
      T('Full Plate', 'combat', 'Uma armadura completa de placas está de pé num pedestal. Quando você chega perto, ela vira o elmo.', { foes: ['armadura_animada'], n: [1, 1], loot: ['placa_completa'] }),
      T('Too Quiet A Knight', 'npc', 'Um cavaleiro de armadura negra espera de pé no corredor. Ele não fala. Ele nunca fala.', { npc: 'cavaleiro_calado' }),
      T('Sarcophagus', 'combat', 'Uma tampa de pedra escorrega devagar. Do sarcófago sobe um cheiro de resina e séculos.', { foes: ['sarcofago'], n: [1, 2], tier: 3, loot: ['vestes_arcanas'] }),
      T('Opal', 'loot', 'Uma opala negra, grande como um punho, pulsa dentro de uma urna de vidro rachado.', { items: ['opala'], trap: 'runa' }),
      T('Farewell My Friend', 'npc', 'O último corredor. Um velho amigo é esperado aqui, e todos sabem que as despedidas custam caro.', { npc: 'despedida' })
    ],
    links: [[2, 5], [6, 8]]
  },

  deepcalls: {
    nome: 'The Deep Calls', ano: 2026, modo: 'masmorra', tier: 2, frio: false, slug: 'the-deep-calls', gerar: true,
    sub: 'Uma mega masmorra: uma única faixa de 12 minutos, repetida por 2 horas',
    lore: 'Criada originalmente como trilha para uma campanha de Shadowdark, para quando o grupo descia às trevas de uma mega masmorra. O crepitar das tochas é a música. Cada nível é um labirinto novo, de salas ligadas em ramais, voltas e becos, e a luz é a sua única amiga: sem ela, o escuro cobra caro. Cinco níveis, uma porta de três selos, uma coroa no fundo.',
    pool: ['enxame_noturno', 'sugador_teto', 'ratazana_cripta'],
    tracks: []
  }
};

/* Portais bidirecionais [regiaoA, idxA, regiaoB, idxB, texto] */
const PORTAIS = [
  ['shadowlorn', 0, 'frostfall', 0, 'A estrada sobe pelas montanhas até a Floresta de Casca Branca.'],
  ['frostfall', 0, 'grayshadow', 12, 'Os portões do Castelo de Grayshadow dão para a mata nevada.'],
  ['frostfall', 10, 'rustborn', 0, 'Ao norte do campo de batalha começam os Ermos Congelados.'],
  ['grayshadow', 1, 'stoneharrow', 6, 'A névoa de Grayshadow leva às Ruínas em Decadência de Stoneharrow.'],
  ['shadowlorn', 7, 'stoneharrow', 1, 'Seguir as luzes do portão leva à Vila na Névoa.'],
  ['stoneharrow', 10, 'beastbane', 0, 'Uma escadaria desce às ruínas sob a montanha.'],
  ['rustborn', 10, 'tribal', 0, 'A rampa de gelo desce às Mandíbulas de Morbog.'],
  ['tribal', 9, 'beastbane', 10, 'Túneis conectam as Mandíbulas de Morbog às ruínas anãs.']
];

const ORDEM_REGIOES = ['shadowlorn', 'frostfall', 'grayshadow', 'stoneharrow', 'rustborn', 'tribal', 'beastbane', 'deepcalls'];

/* Nomes de sala para The Deep Calls: todas as faixas conhecidas */
const NOMES_SALAS = (() => {
  const out = [];
  for (const id of ORDEM_REGIOES) for (const t of REGIOES[id].tracks) if (!t.imp) out.push(t.nome);
  return out;
})();

/* Portas nas áreas de tesouro e nas masmorras das regiões (a de Beastbane já tem o seu baú). A trilha 'loot' alterna madeira e ferro. */
(function () {
  let alt = 0;
  for (const r of Object.values(REGIOES)) {
    if (!r.tracks) continue;
    for (const t of r.tracks) {
      if (t.k === 'loot' && !t.sp) { if (alt++ % 2 === 0) t.porta = (t.tier || r.tier) > 1 ? 'ferro' : 'madeira'; }
      if (t.k === 'dungeon' && t.seq && !t.seq.includes('porta')) t.seq = t.seq.slice(0, 1).concat('porta', t.seq.slice(1));
    }
  }
})();
