/* Mountain Realm: biblioteca de console para jogar e testar o Mountain Realm (regiões, Deep Calls, combate, aliados e finais).
   Cole no console do DevTools (com o contexto do frame do jogo selecionado) e use MR.guia(). */
(() => {
  const log = (m) => console.log('%c[MR] ' + m, 'color:#5ad2ff;font-weight:bold');
  const aviso = (m) => console.warn('[MR] ' + m);
  const tela = () => { try { ui(); } catch (e) { /* sem tela */ } };
  const vivo = () => typeof S !== 'undefined' && S && S.pc;
  const R = {};

  /* ---------------- builds ---------------- */
  /* atr: atributos-base (a ancestralidade soma por cima). plano: ordem dos atributos ao subir de nível; pv: sobe PV a cada N escolhas. */
  const B = {
    guerreiro: {
      muralha: {
        nome: 'Muralha', anc: 'anao', atr: { FOR: 15, DES: 10, CON: 15, INT: 8, SAB: 10, CAR: 8 }, plano: ['CON', 'FOR', 'CON'], pv: 2,
        arma: 'espada_longa', escudo: 'escudo', armadura: 'cota_malha', itens: ['pocao_cura', 'pocao_cura', 'antidoto'], comp: ['soldado'],
        desc: 'Anão de armadura e escudo. Segura a linha, aguenta o escuro e ganha tochas extras (anões queimam 50% mais devagar).'
      },
      carniceiro: {
        nome: 'Carniceiro', anc: 'humano', atr: { FOR: 16, DES: 11, CON: 14, INT: 8, SAB: 8, CAR: 8 }, plano: ['FOR', 'CON', 'DES'], pv: 3,
        arma: 'machado_grande', armadura: 'couro', itens: ['pocao_cura', 'pocao_cura'], comp: [],
        desc: 'Machado de duas mãos e Segundo Fôlego. Cada abate recarrega a cura; ótimo para salas com um só monstro grande.'
      }
    },
    andarilho: {
      sombra: {
        nome: 'Sombra', anc: 'elfo', atr: { FOR: 8, DES: 16, CON: 11, INT: 12, SAB: 12, CAR: 9 }, plano: ['DES', 'SAB', 'CON'], pv: 3,
        arma: 'arco_elfico', armadura: 'couro', itens: ['pocao_cura', 'pergaminho_sono', 'tomo_runas'], comp: [],
        desc: 'Arco élfico, furtividade e armadilhas. Elfo do Gelo enxerga na penumbra e evita lutas que não precisa travar.'
      },
      ladrao: {
        nome: 'Ladrão de Tumbas', anc: 'goblin', atr: { FOR: 9, DES: 15, CON: 11, INT: 12, SAB: 12, CAR: 10 }, plano: ['DES', 'CON', 'SAB'], pv: 3,
        arma: 'espada_curta', arma2: 'adaga', armadura: 'couro', itens: ['pocao_cura', 'tomo_runas', 'tomo_runas'], comp: [],
        desc: 'Duas lâminas, +2 em armadilhas. Goblin-kin ignora a penumbra e acha o que está escondido.'
      }
    },
    mago: {
      gelo: {
        nome: 'Canhão de Gelo', anc: 'humano', atr: { FOR: 8, DES: 14, CON: 12, INT: 16, SAB: 11, CAR: 9 }, plano: ['INT', 'CON', 'DES'], pv: 2,
        arma: 'cajado_geada', armadura: 'vestes_arcanas', magias: ['dardo', 'luz', 'escudo', 'sono'], itens: ['frasco_mana', 'frasco_mana', 'pocao_cura'], comp: ['soldado'],
        desc: 'Dardo Gélido e Escudo; Luz Fria para não depender de tochas. Um aliado segura a frente.'
      },
      escriba: {
        nome: 'Escriba de Runas', anc: 'elfo', atr: { FOR: 8, DES: 14, CON: 11, INT: 16, SAB: 12, CAR: 10 }, plano: ['INT', 'SAB', 'CON'], pv: 2,
        arma: 'cajado_runico', armadura: 'vestes_arcanas', magias: ['runas', 'luz', 'sono', 'charme', 'dardo'], itens: ['pergaminho_sono', 'tomo_runas', 'frasco_mana'], comp: [],
        desc: 'Runas, Sono e Charme para resolver sem lutar. Ideal para estudar o Deep Calls e seus enigmas.'
      }
    },
    sacerdote: {
      curandeiro: {
        nome: 'Curandeiro', anc: 'sapo', atr: { FOR: 10, DES: 10, CON: 13, INT: 9, SAB: 16, CAR: 12 }, plano: ['SAB', 'CON', 'DES'], pv: 2,
        arma: 'maca', escudo: 'escudo', armadura: 'couro', magias: ['curar', 'bencao', 'luz'], itens: ['pocao_cura', 'antidoto', 'antidoto'], comp: ['soldado', 'viajante'],
        desc: 'Curar e Bênção para o grupo, Expulsar Mortos contra os que não descansam. Povo-Sapo resiste a veneno e esporos.'
      },
      cruzado: {
        nome: 'Cruzado das Cinzas', anc: 'humano', atr: { FOR: 14, DES: 10, CON: 14, INT: 8, SAB: 14, CAR: 10 }, plano: ['SAB', 'FOR', 'CON'], pv: 3,
        arma: 'maca', escudo: 'escudo_marfim', armadura: 'cota_malha', magias: ['curar', 'bencao', 'luz', 'escudo'], itens: ['pocao_cura', 'pocao_cura'], comp: [],
        desc: 'Cota de malha, escudo de marfim e magias de proteção. Mais vida e golpes firmes, menos cura para os outros.'
      }
    }
  };
  R.B = B;

  R.builds = () => {
    const linhas = [];
    for (const c in B) for (const k in B[c]) { const b = B[c][k]; linhas.push({ classe: c, build: k, nome: b.nome, anc: b.anc, arma: b.arma + (b.arma2 ? ' + ' + b.arma2 : ''), armadura: b.armadura, magias: (b.magias || []).join(','), aliados: b.comp.join(',') || '-' }); }
    console.table(linhas); return linhas.length + ' builds';
  };

  /* Cria o personagem pronto. R.criar('guerreiro','muralha',{nivel:4, prof:2, tochas:8, ouro:300, nome:'Teste'}) */
  R.criar = (cls, build, o = {}) => {
    const b = (B[cls] || {})[build];
    if (!b) return aviso('Build inexistente. Use MR.builds().');
    const anc = o.anc || b.anc;
    criarPersonagem(o.nome || b.nome, anc, cls, b.atr);
    const pc = S.pc;
    for (const m of (b.magias || [])) if (!pc.spells.includes(m)) aprenderMagia(m);
    /* Personalização: o.arma, o.arma2, o.escudo, o.armadura trocam o equipo da build ('nenhum' ou null tira a peça). */
    const kit = {};
    for (const k of ['arma', 'arma2', 'escudo', 'armadura']) {
      let v = o[k] !== undefined ? o[k] : b[k];
      if (v === 'nenhum' || v === 'nenhuma' || v === null) v = null;
      if (v && (!ITENS[v] || ITENS[v].tipo !== (k === 'armadura' ? 'armadura' : k === 'escudo' ? 'escudo' : 'arma'))) { aviso(k + ': item inválido (' + v + '), mantida a peça da build.'); v = b[k] || null; }
      kit[k] = v;
    }
    if (kit.arma) { /* armas de duas mãos e arcos soltam a outra mão ao equipar */ }
    for (const id of Object.values(kit).filter(Boolean)) if (!temItem(id)) darItem(id, true);
    if (kit.armadura) equipar(kit.armadura, true); else if (o.armadura !== undefined) desequipar('armadura');
    if (kit.escudo) equipar(kit.escudo, true); else if (o.escudo !== undefined) desequipar('escudo');
    if (kit.arma) equipar(kit.arma, true); else if (o.arma !== undefined) desequipar('arma');
    if (kit.arma2) equipar(kit.arma2, true, 'sec'); else if (o.arma2 !== undefined) desequipar('arma2');
    { const eq = pc.eq; const perdeu = ['arma', 'arma2', 'escudo', 'armadura'].filter(k => kit[k] && eq[k] !== kit[k]);
      if (perdeu.length) aviso('Conflito de mãos ou exigência: ' + perdeu.map(k => k + '=' + kit[k]).join(', ') + ' não ficou equipado (arcos e armas de duas mãos soltam o escudo e a mão secundária).'); }
    for (const id of b.itens) darItem(id, true);
    pc.tochas = o.tochas !== undefined ? o.tochas : 8; pc.oleo = o.oleo || 0; pc.racoes = o.racoes !== undefined ? o.racoes : 10;
    if (o.lamparinas !== undefined) { const nl = Math.max(0, Math.min(9, Math.floor(+o.lamparinas) || 0)); pc.inv = pc.inv.filter(x => x !== 'lamparina'); for (let i = 0; i < nl; i++) darItem('lamparina', true); }
    else if (o.lamparina || o.oleo) { if (!temItem('lamparina')) darItem('lamparina', true); }
    { const np = o.pederneira === false ? 0 : (o.pederneira === true || o.pederneira === undefined) ? 1 : Math.max(0, Math.floor(+o.pederneira) || 0); pc.inv = pc.inv.filter(x => x !== 'pederneira'); for (let i = 0; i < np; i++) darItem('pederneira', true); }
    pc.po = o.ouro !== undefined ? o.ouro : 100;
    if (o.chaves) {
      const ks = Array.isArray(o.chaves) ? o.chaves : ['chave_bronze', 'chave_ferrugem', 'chave_gelo'].slice(0, Math.max(0, Math.min(3, +o.chaves || 0)));
      for (const k of ks) if (ITENS[k] && !temItem(k)) darItem(k, true);
    }
    R._plano = b;
    R.nivel(o.nivel || 1);
    R.aliados(o.aliados || b.comp, true);
    if (o.pocoes !== undefined) { pc.inv = pc.inv.filter(x => x !== 'pocao_cura'); for (let i = 0; i < Math.max(0, Math.min(99, Math.floor(+o.pocoes) || 0)); i++) darItem('pocao_cura', true); }
    if (o.gazuas !== undefined) { pc.inv = pc.inv.filter(x => x !== 'gazua'); for (let i = 0; i < Math.max(0, Math.min(99, Math.floor(+o.gazuas) || 0)); i++) darItem('gazua', true); }
    if (o.pv) { pc.maxhp = Math.max(1, Math.floor(o.pv)); }
    if (cls === 'sacerdote') { pc.minSlots = pc.spells.length; pc.maxSlots = espacosTotal(pc); }   // sacerdote: ao menos um espaço por magia aprendida
    pc.hp = pc.maxhp; pc.slots = pc.maxSlots; pc.usado = {};
    S.log = [];
    if (o.prof) R.dc.ir(o.prof); else { entrar(0, true); }
    log(b.nome + ' (' + anc + ' ' + cls + ') nível ' + pc.nivel + ', PV ' + pc.maxhp + ', CA ' + ac() + '.' + (o.prof ? ' Deep Calls, nível ' + o.prof + '.' : ''));
    return pc;
  };

  /* Sobe de nível e gasta os pontos pendentes seguindo o plano da build (alterna PV e atributos). */
  R.nivel = (n) => {
    const pc = S.pc, plano = (R._plano && R._plano.plano) || ['FOR', 'CON', 'DES'], pvCada = (R._plano && R._plano.pv) || 2;
    n = Math.max(1, Math.min(NIVEL_MAX, n));
    if (pc.nivel < n) ganharXP(XP_NIVEL[n] - pc.xp);
    let i = 0, tent = 0;
    while ((pc.pend || 0) > 0 && tent++ < 200) {
      if (pvCada && (i % pvCada === pvCada - 1)) escolherPV();
      else { const k = plano[i % plano.length]; if (!escolherAtributo(k)) escolherPV(); }
      i++;
    }
    pc.hp = pc.maxhp; pc.slots = pc.maxSlots = espacosTotal(pc);
    tela(); return 'nível ' + pc.nivel;
  };

  /* ---------------- recursos ---------------- */
  R.pv = (n) => { n = Math.max(1, Math.floor(n)); S.pc.maxhp = S.pc.hp = n; tela(); return 'PV máx ' + n; };
  R.status = () => { const pc = S.pc; console.table({ nome: pc.nome, cls: pc.cls, anc: pc.anc, nivel: pc.nivel, xp: pc.xp, hp: pc.hp + '/' + pc.maxhp, ca: ac(), po: pc.po, tochas: pc.tochas, oleo: pc.oleo, racoes: pc.racoes, luz: JSON.stringify({ tocha: pc.tochaTurnos, lamp: pc.lampTurnos, fria: pc.luzMag }), reg: S.reg, sala: S.loc, andar: S.dc && S.dc.prof, turno: S.tempo.turno, per: S.tempo.per, aliados: pc.comp.map(c => c.nome).join(',') }); console.table(pc.atr); return 'ok'; };
  R.passar = (n = 1) => { avancar(n, () => { tela(); }); return n + ' turno(s) passaram'; };
  R.hp = () => { S.pc.hp = S.pc.maxhp; S.pc.slots = S.pc.maxSlots; S.pc.usado = {}; tela(); return 'PV ' + S.pc.hp; };
  R.imortal = (on = true) => { const pc = S.pc; if (on) { pc._hp0 = pc._hp0 || pc.maxhp; pc.maxhp = pc.hp = 999; } else { pc.maxhp = pc._hp0 || pc.maxhp; pc.hp = pc.maxhp; delete pc._hp0; } tela(); return 'PV máx ' + pc.maxhp; };
  R.ouro = (n = 500) => { S.pc.po += n; tela(); return S.pc.po + ' po'; };
  R.xp = (n = 100) => { ganharXP(n); tela(); return 'XP ' + S.pc.xp; };
  R.tochas = (n = 10) => { S.pc.tochas += n; tela(); return S.pc.tochas + ' tochas'; };
  R.oleo = (n = 5) => { if (!temItem('lamparina')) darItem('lamparina', true); S.pc.oleo = (S.pc.oleo || 0) + n; tela(); return 'lamparina + ' + S.pc.oleo + ' óleo'; };
  R.racoes = (n = 10) => { S.pc.racoes += n; tela(); return S.pc.racoes + ' rações'; };
  R.itens = (...ids) => { for (const id of ids.flat()) { if (!ITENS[id]) { aviso('item desconhecido: ' + id); continue; } darItem(id, true); } tela(); return S.pc.inv.length + ' itens'; };
  R.equipar = (id, mao) => { if (!temItem(id)) darItem(id, true); const m = equipar(id, true, mao); tela(); return m; };
  R.magia = (...ids) => { for (const id of ids.flat()) { if (!MAGIAS[id]) { aviso('magia desconhecida: ' + id); continue; } aprenderMagia(id); } if (S.pc.cls === 'sacerdote') { S.pc.minSlots = S.pc.spells.length; S.pc.maxSlots = espacosTotal(S.pc); } S.pc.slots = S.pc.maxSlots; tela(); return S.pc.spells.join(', '); };
  /* Aliados (até 3). Cada item é um id ('soldado') ou um objeto { id, nome, nivel, hp, atk, ac, dmg }.
     Vazio ou nulo = campo padrão do aliado. nivel (1 a 10) acrescenta +4 PV por nível e +1 de ataque a cada 2 níveis acima do 1º, a menos que hp/atk sejam dados.
     R.aliados([...]) troca a companhia; o segundo argumento true só acrescenta o que falta (usado por R.criar). */
  R.aliados = (lista = [], soAcrescenta = false) => {
    if (!vivo()) return aviso('Crie um personagem primeiro.');
    const pc = S.pc, ids = Object.keys(COMPANHEIROS);
    if (!soAcrescenta) pc.comp = [];
    for (const it of (Array.isArray(lista) ? lista : [lista]).slice(0, 3)) {
      const o = typeof it === 'string' ? { id: it } : (it || {});
      if (!COMPANHEIROS[o.id]) { aviso('aliado inválido: ' + o.id + '. Use: ' + ids.join(', ')); continue; }
      if (soAcrescenta && !o.nome && !o.nivel && o.hp === undefined && o.atk === undefined && o.ac === undefined && !o.dmg && pc.comp.some(x => x.id === o.id)) continue;
      const base = COMPANHEIROS[o.id], n = Math.max(1, Math.min(10, Math.floor(+o.nivel) || 1));
      if (!contratar(o.id, 0)) { aviso('Já são 3 aliados.'); break; }
      const a = pc.comp[pc.comp.length - 1];
      a.nivel = n;
      a.max = o.hp !== undefined ? Math.max(1, Math.floor(+o.hp)) : base.hp + 4 * (n - 1);
      a.atk = o.atk !== undefined ? Math.floor(+o.atk) : base.atk + Math.floor((n - 1) / 2);
      if (o.ac !== undefined) a.ac = Math.floor(+o.ac);
      if (o.dmg) a.dmg = String(o.dmg);
      if (o.nome) a.nome = String(o.nome);
      a.hp = a.max;
    }
    tela(); return pc.comp.map(x => x.nome + ' (nv ' + (x.nivel || 1) + ', PV ' + x.max + ', atq +' + x.atk + ', CA ' + x.ac + ', ' + x.dmg + ')').join(' | ') || 'sem aliados';
  };
  R.aliado = (id = 'soldado') => { contratar(id, 0); tela(); return S.pc.comp.map(c => c.nome).join(', '); };
  R.chaves = () => { ['chave_bronze', 'chave_ferrugem', 'chave_gelo'].forEach(k => { if (!temItem(k)) darItem(k, true); }); tela(); return 'três chaves'; };
  R.atributo = (k, v) => { S.pc.atr[k] = v; tela(); return JSON.stringify(S.pc.atr); };
  R.ancestralidade = (anc) => { if (!ANCESTRALIDADES[anc]) return aviso('use: ' + Object.keys(ANCESTRALIDADES).join(', ')); S.pc.anc = anc; tela(); return anc; };

  /* ---------------- luz, hora do dia e clima ---------------- */
  R.iluminacao = (o = {}) => { const pc = S.pc; if (o.tochas !== undefined) pc.tochas = o.tochas; if (o.lamparinas !== undefined) { const nl = Math.max(0, Math.min(9, Math.floor(+o.lamparinas) || 0)); pc.inv = pc.inv.filter(x => x !== 'lamparina'); for (let i = 0; i < nl; i++) darItem('lamparina', true); } if (o.oleo !== undefined) { pc.oleo = o.oleo; if (o.oleo > 0 && o.lamparinas === undefined && !temItem('lamparina')) darItem('lamparina', true); } if (o.lamparina === true && !temItem('lamparina')) darItem('lamparina', true); if (o.lamparina === false) pc.inv = pc.inv.filter(x => x !== 'lamparina'); if (o.pederneira !== undefined) { const np = o.pederneira === false ? 0 : o.pederneira === true ? 1 : Math.max(0, Math.floor(+o.pederneira) || 0); pc.inv = pc.inv.filter(x => x !== 'pederneira'); for (let i = 0; i < np; i++) darItem('pederneira', true); } tela(); return 'tochas ' + pc.tochas + ', óleo ' + (pc.oleo || 0) + ', lamparinas ' + contaItem('lamparina') + ', pederneiras ' + contaItem('pederneira'); };
  R.luz = {
    tocha: () => { const pc = S.pc; pc.lampTurnos = 0; pc.luzMag = 0; pc.tochaTurnos = duracaoTocha(); tela(); return 'tocha acesa'; },
    lamp: () => { const pc = S.pc; if (!temItem('lamparina')) darItem('lamparina', true); pc.oleo = Math.max(pc.oleo || 0, 1); pc.tochaTurnos = 0; pc.luzMag = 0; pc.lampTurnos = 12; tela(); return 'lamparina acesa'; },
    fria: (n = 12) => { const pc = S.pc; pc.tochaTurnos = 0; pc.lampTurnos = 0; pc.luzMag = n; tela(); return 'Luz Fria ' + n; },
    apagar: () => { const pc = S.pc; pc.tochaTurnos = pc.lampTurnos = pc.luzMag = 0; tela(); return 'escuro, se o ambiente for escuro'; }
  };
  const NOITES_ID = ['luar', 'auroras', 'estrelado', 'nublado', 'chuva', 'nevoa', 'neve'];
  R.hora = (i) => { const nomes = PERIODOS.map(p => p.nome || p); if (i === undefined) return nomes.map((n, k) => k + ' ' + n).join(' | '); S.tempo.per = i; tela(); return 'período ' + i; };
  R.noite = (id) => { if (!NOITES_ID.includes(id)) return aviso('use: ' + NOITES_ID.join(', ')); S.f.noite = { dia: S.tempo.dia, reg: S.reg, id }; tela(); return 'noite: ' + id; };
  R.descansar = () => { S.tempo.ultDesc = -99; S.f.cura = {}; S.f.fuga = null; descansarNoLocal(true); tela(); return 'descansou'; };
  R.limparFuga = () => { S.f.fuga = null; S.f.tentLuz = null; S.tempo.ultDesc = -99; S.f.cura = {}; return 'rastro, tentativas e limites de descanso zerados'; };

  /* ---------------- combate ---------------- */
  R.combate = {
    matar: () => { if (typeof C === 'undefined' || !C) return aviso('Fora de combate.'); for (let i = 0; i < 4 && vivos().length; i++) vivos().forEach(f => danoFoe(f, 9999, true)); fimTurnoPC(); return 'inimigos derrotados'; },
    fraco: () => { if (!C) return aviso('Fora de combate.'); vivos().forEach(f => { f.hp = 1; }); tela(); return 'inimigos com 1 PV'; },
    ver: () => { if (!C) return aviso('Fora de combate.'); console.table(vivos().map(f => ({ nome: f.nome, hp: f.hp, ca: f.ac, atk: f.atk, dmg: f.dmg, tags: (f.tags || []).join(',') }))); return vivos().length + ' inimigos'; },
    iniciar: (id = 'goblin', n = 1) => { iniciarCombate(montarInimigos([id], n), { loot: false, onWin: menu, onFlee: menu }); return 'combate com ' + id; }
  };
  R.monstros = () => Object.keys(MONSTROS).join(', ');

  /* ---------------- Deep Calls ---------------- */
  const salasAtuais = () => S.dc.salas;
  R.dc = {
    ir: (prof = 1) => {
      prof = Math.max(1, Math.min(5, prof));
      S.dc = S.dc || { prof: 1, salas: [] };
      garantirNivel(prof); S.reg = 'deepcalls'; entrar(0, true); return 'Deep Calls, nível ' + prof;
    },
    mapa: () => {
      const s = salasAtuais();
      console.table(s.map((t, i) => ({
        i, nome: t.nome, tipo: t.k, liga: (t.liga || []).join(','), segredos: (t.segredos || []).join(','), trancas: (t.trancas || []).map(x => x.j + ':' + (x.p && x.p.tipo || 'enigma')).join(','),
        escura: t.escura ? 'sim' : '', visitada: S.visit[chaveLugar('deepcalls', i)] ? 'sim' : '', aqui: i === S.loc ? '◄' : ''
      })));
      return 'nível ' + S.dc.prof + ': ' + s.length + ' salas (a última, ' + (s.length - 1) + ', é a escada)';
    },
    revelar: () => { S.rev = S.rev || {}; salasAtuais().forEach((t, i) => { S.rev[chaveLugar('deepcalls', i)] = true; }); tela(); return 'nomes de todas as salas revelados'; },
    destrancar: () => { const r = S.dc.res = S.dc.res || {}; let n = 0; salasAtuais().forEach((t, a) => (t.trancas || []).forEach(x => { const k = 't:' + S.dc.prof + ':' + Math.min(a, x.j) + '-' + Math.max(a, x.j); if (!r[k]) { r[k] = true; n++; } })); tela(); return n + ' passagens destrancadas'; },
    segredos: () => { const r = S.dc.res = S.dc.res || {}; let n = 0; salasAtuais().forEach((t, a) => (t.segredos || []).forEach(j => { const k = 's:' + S.dc.prof + ':' + Math.min(a, j) + '-' + Math.max(a, j); if (!r[k]) { r[k] = true; n++; } })); tela(); return n + ' passagens secretas achadas'; },
    abrirTudo: () => { R.dc.revelar(); R.dc.destrancar(); R.dc.segredos(); return 'andar aberto'; },
    sala: (i) => { const s = salasAtuais(); if (!s[i]) return aviso('sala inexistente'); entrar(i); return 'sala ' + i + ': ' + s[i].nome; },
    saida: () => { const s = salasAtuais(); entrar(s.length - 1); return 'escada de descida'; },
    descer: () => { garantirNivel(S.dc.prof + 1); entrar(0, true); return 'nível ' + S.dc.prof; },
    novo: () => { delete S.dc.niveis[S.dc.prof]; garantirNivel(S.dc.prof); entrar(0, true); return 'andar regenerado'; },
    moradores: () => { const out = []; Object.keys(S.dc.niveis || {}).forEach(p => (S.dc.niveis[p].salas || S.dc.niveis[p]).forEach((t, i) => { if (t && t.k === 'npc') out.push({ andar: p, sala: i, nome: t.nome, morador: t.npc }); })); console.table(out); return out.length + ' moradores nos andares gerados'; },
    chefe: () => { garantirNivel(5); S.reg = 'deepcalls'; entrar(0, true); const s = salasAtuais(); entrar(s.length - 1); return 'andar 5, sala final'; },
    rei: {
      status: () => { const r = S.f.rei; if (!r) return 'sem caçada: o Rei ainda guarda a Coroa'; console.log(JSON.stringify(r)); return 'fase ' + r.fase + ' · andar ' + r.prof + ' sala ' + r.sala + ' · PV ' + r.hp + '/' + r.max; },
      dormir: () => { if (!reiNoTrono()) return aviso('vá primeiro ao Trono Sem Nome (MR.dc.chefe())'); S.f.reiSono = { turno: S.tempo.turno }; tela(); return 'o Rei dorme por 4 turnos: Roubar a Coroa cai de CD 19 para CD 15'; },
      roubar: () => { garantirNivel(5); S.reg = 'deepcalls'; S.loc = S.dc.salas.length - 1; S.visit[chaveLugar('deepcalls', S.loc)] = true; coroaFurtada(inst('rei_sem_nome', 0, 1), 'pre'); menu(); return 'coroa roubada; o Rei acorda em ' + (S.f.rei.acorda - S.tempo.turno) + ' turnos'; },
      acordar: () => { if (!S.f.rei) return aviso('a Coroa ainda não foi roubada'); S.f.rei.fase = 'caca'; S.f.rei.espera = 0; return 'o Rei caça'; },
      pos: (p, s) => { if (!S.f.rei) return aviso('a Coroa ainda não foi roubada'); S.f.rei.prof = p; S.f.rei.sala = s; return 'Rei no andar ' + p + ', sala ' + s; },
      onde: () => { const r = S.f.rei; if (!r) return aviso('sem caçada'); const d = r.prof === S.dc.prof ? distDC(S.dc.salas, S.loc)[r.sala] : null; return 'Rei: andar ' + r.prof + ' sala ' + r.sala + (d === null ? ' (outro andar)' : ' · distância ' + d); }
    },
    pistas: () => { const t = S.dc.salas[S.loc]; console.log(JSON.stringify(t.pistas || [], null, 1)); return (t.pistas || []).length + ' pistas nesta sala'; },
    bestiario: () => { S.dc.bes = S.dc.bes || {}; Object.keys(MONSTROS).forEach(id => { S.dc.bes[id] = [true, true, true]; }); tela(); return 'bestiário completo'; }
  };

  /* ---------------- viagem rápida: Tribal Alliance ---------------- */
  const faixaDe = (reg, nome) => REGIOES[reg].tracks.findIndex(t => t.nome === nome);
  R.tribal = {
    /* MR.tribal.ir() vai ao começo; .ir(i) a qualquer faixa (0 a 9, veja MR.faixas('tribal')) */
    ir: (i = 0) => R.ir('tribal', i),
    rei: () => R.ir('tribal', faixaDe('tribal', 'An Invite for the Toad King')),
    chefe: () => R.ir('tribal', faixaDe('tribal', 'An Invite for the Northern Tribes')),
    salao: () => R.ir('tribal', faixaDe('tribal', 'The Handshaking Hall')),
    mesa: () => R.ir('tribal', faixaDe('tribal', 'An Alliance Signed in Blood')),
    /* alianca(true|false): marca a Aliança Tribal como assinada (ou não). Muda a CD das confianças. */
    alianca: (v = true) => { S.f.alianca = !!v; tela(); return 'Aliança Tribal ' + (v ? 'assinada' : 'não assinada') + ' (confiança: CD ' + (v ? 12 : 15) + ', ' + (2 + (v ? 1 : 0)) + ' tentativas)'; },
    /* confianca(rei, curandeiro): dá a confiança do Rei Sapo e do Curandeiro; zera as tentativas */
    confianca: (rei = true, cur = true) => { S.f.confRei = !!rei; S.f.confCur = !!cur; S.f.tentRei = 0; S.f.tentCur = 0; delete S.f.curaOk; tela(); return 'Rei Sapo: ' + (rei ? 'confia' : 'não') + ' · Curandeiro: ' + (cur ? 'confia' : 'não'); },
    /* curandeiro(): confiança dada e já no Rei Sapo, com a opção grátis de convidar o Curandeiro */
    curandeiro: () => { R.tribal.confianca(true, true); S.pc.comp = S.pc.comp.filter(c => c.id !== 'curandeiro_sapo'); return R.tribal.rei(); },
    /* reiniciar(): zera confiança, tentativas e convite (para testar do zero) */
    reiniciar: () => { ['confRei', 'confCur', 'tentRei', 'tentCur', 'curaOk'].forEach(k => delete S.f[k]); S.pc.comp = S.pc.comp.filter(c => c.id !== 'curandeiro_sapo'); tela(); return 'confiança e convite do Curandeiro zerados'; }
  };
  R.curandeiro = () => R.aliados([{ id: 'curandeiro_sapo' }], true);

  /* ---------------- inimigos que usam Sono ---------------- */
  R.sono = {
    lista: () => 'usam Sono: ' + Object.keys(MONSTROS).filter(id => MONSTROS[id].sono).join(', '),
    dama: (n = 1) => R.combate.iniciar('dama_sombria', n),
    costelas: (n = 1) => R.combate.iniciar('esqueleto_elfico', n),
    ambos: () => { iniciarCombate(montarInimigos(['dama_sombria', 'esqueleto_elfico'], 1), { loot: false, onWin: menu, onFlee: menu }); return 'Dama Sombria + Costelas Élficas'; },
    recarga: () => { if (!C) return aviso('Fora de combate.'); C.ultSono = -99; return 'espera do Sono zerada'; },
    elfo: () => R.ancestralidade('elfo'),
    humano: () => R.ancestralidade('humano')
  };

  /* ---------------- mais receitas de teste ---------------- */
  R.deus = () => R.ir('stoneharrow', faixaDe('stoneharrow', 'Fallen Gods'));
  R.luar = () => { R.hora(0); return R.noite('luar') + ' (Monges-fungo ficam mais perigosos sob o luar)'; };
  R.lancas = (n = 3) => { if (!vivo()) return aviso('Crie um personagem primeiro.'); for (let i = 0; i < n; i++) darItem('lanca', true); tela(); return 'lanças na bolsa: ' + contaItem('lanca'); };
  R.arqueiros = (id = 'soldado_imperio', n = 2) => { if (!MONSTROS[id]) return aviso('monstro inexistente: ' + id); iniciarCombate(montarInimigos([id], n), { loot: true, onWin: menu, onFlee: menu }); return id + ' x' + n + ' (quem sorteou arco aparece marcado com 🏹)'; };
  R.destino = (v = true) => { S.pc.usado = S.pc.usado || {}; S.pc.usado.destino = !v; tela(); return 'Destino ' + (v ? 'disponível' : 'gasto') + ' (humano; recarrega ao descansar ou sofrer dano)'; };

  /* Cubo de Gelatina: MR.cubo() abre a luta no escuro (teste de notar CD 15; se falhar, já começa engolfado). MR.cubo(false) na luz. MR.engolfar() engolfa agora. */
  R.cubo = (escuro = true) => { if (!vivo()) return aviso('Crie um personagem primeiro.'); if (escuro) { try { S.dc.salas[S.loc].escura = true; } catch (e) { /* fora do Deep Calls */ } R.luz.apagar(); } iniciarCombate(montarInimigos(['gelatina_fria'], 1), { loot: true, onWin: menu, onFlee: menu }); return 'Cubo de Gelatina ' + (escuro ? 'no escuro' : 'na luz'); };
  R.engolfar = () => { if (!C) return aviso('Fora de combate.'); const g = vivos().find(f => f.m.gel); if (!g) return aviso('Sem cubo na luta.'); engolfar(g, true); tela(); return 'engolfado'; };

  /* Tecelã das Sombras: MR.tecela(escuro=true, n=1) abre a luta (no escuro ela começa oculta no teto e pode emboscar). MR.teia() prende você agora; MR.teto() leva todas ao teto; MR.derrubar() faz cair; MR.luzTeto() ilumina o teto. */
  R.tecela = (escuro = true, n = 1) => { if (!vivo()) return aviso('Crie um personagem primeiro.'); if (escuro) { try { S.dc.salas[S.loc].escura = true; } catch (e) { /* fora do Deep Calls */ } R.luz.apagar(); } iniciarCombate(montarInimigos(['tecela_sombras'], n), { loot: true, onWin: menu, onFlee: menu }); return 'Tecelã das Sombras x' + n + (escuro ? ' no escuro' : ' na luz'); };
  R.teia = () => { if (!C) return aviso('Fora de combate.'); C.teiaPc = { pv: 5, max: 5 }; menuCombate(); return 'você está preso na teia'; };
  R.teto = () => { if (!C) return aviso('Fora de combate.'); vivos().filter(f => f.m.aranha).forEach(f => { f.alt = 'teto'; f.oculta = tetoEscuro(); }); menuCombate(); return 'aranhas no teto'; };
  R.derrubar = () => { if (!C) return aviso('Fora de combate.'); const f = vivos().find(x => x.m.aranha); if (!f) return aviso('Sem aranha na luta.'); f.alt = 'chao'; f.caida = 1; f.oculta = false; fx('queda', { xr: slotFoe(f) }); menuCombate(); return 'aranha derrubada'; };
  R.luzTeto = () => { if (!C) return aviso('Fora de combate.'); C.tetoLuz = true; menuCombate(); return 'teto iluminado'; };

  R.rei = R.dc.rei;

  /* ---------------- mundo: viajar, final, testes ---------------- */
  R.regioes = () => { console.table(ORDEM_REGIOES.map(id => ({ id, nome: REGIOES[id].nome, faixas: REGIOES[id].tracks.length, aqui: id === S.reg ? '◄' : '' }))); return 'MR.ir(regiao, faixa)  ·  MR.faixas(regiao) lista as faixas'; };
  R.faixas = (reg = S.reg) => { if (!REGIOES[reg]) return aviso('use: ' + ORDEM_REGIOES.join(', ')); console.table(REGIOES[reg].tracks.map((t, i) => ({ i, nome: t.nome, tipo: t.k }))); return REGIOES[reg].nome; };
  R.ir = (reg, i = 0) => {
    if (!REGIOES[reg]) return aviso('regiao desconhecida. use: ' + ORDEM_REGIOES.join(', '));
    if (reg === 'deepcalls') return R.dc.ir(i || 1);
    if (!REGIOES[reg].tracks[i]) return aviso('faixa inexistente (0 a ' + (REGIOES[reg].tracks.length - 1) + ')');
    C = null; S.reg = reg; entrar(i, true); return REGIOES[reg].nome + ' · ' + REGIOES[reg].tracks[i].nome;
  };
  R.regiaoVisitada = (...regs) => { (regs.length ? regs : ORDEM_REGIOES).flat().forEach(r => { S.visit['r:' + r] = true; }); tela(); return Object.keys(S.visit).filter(k => k.startsWith('r:')).length + ' regiões marcadas como visitadas'; };
  R.final = {
    /* Leva a Coroa e vai direto ao trono. opts: { alianca, aliado, principeMorto, regioes } */
    preparar: (o = {}) => {
      if (!S || !S.pc) return aviso('Crie um personagem primeiro (MR.criar).');
      if (!temItem('coroa')) darItem('coroa', true);
      S.f.coroaTomada = true; S.f.coroaDevolvida = false; S.fim = null;
      S.f.alianca = !!o.alianca; S.f.principeMorto = !!o.principeMorto; S.f.principeNoTrono = true;
      if (o.aliado) contratar('soldado', 0);
      R.regiaoVisitada(o.regioes || ORDEM_REGIOES);
      const i = REGIOES.shadowlorn.tracks.findIndex(t => t.k === 'finale');
      C = null; S.reg = 'shadowlorn'; entrar(i, true);
      return 'No trono (Returning the Crown), com a Coroa. Escolha "Aproximar-se do trono com a Coroa".';
    },
    principe: () => { if (!S || !S.pc) return aviso('Crie um personagem primeiro.'); const i = REGIOES.shadowlorn.tracks.findIndex(t => t.npc === 'principe'); C = null; S.reg = 'shadowlorn'; entrar(i, true); return 'Spirit of the Elven Prince (com a Coroa na bolsa ele não está mais aqui)'; },
    coroa: () => { if (!temItem('coroa')) darItem('coroa', true); S.f.coroaTomada = true; tela(); return 'Coroa na bolsa'; },
    semCoroa: () => { tirarItem('coroa'); S.f.coroaTomada = false; S.f.principeNoTrono = false; tela(); return 'Coroa removida'; },
    vitoria: () => { if (!S || !S.pc) return aviso('Crie um personagem primeiro.'); S.fim = { tipo: 'vitoria' }; fimJogo(); return 'tela de vitória (teste visual)'; }
  };

  /* ---------------- pedágios ---------------- */
  /* MR.pedagio('goblin', 3) abre um combate e vai direto à cobrança do pedágio (sem o teste de reação). 'dama_sombria' cobra o beijo. */
  R.pedagio = (id = 'goblin', n = 1) => { if (!vivo()) return aviso('Crie um personagem primeiro.'); if (!MONSTROS[id]) return aviso('monstro inexistente: ' + id); iniciarCombate(montarInimigos([id], n), { loot: false, onWin: menu, onFlee: menu }); pedagioTier(vivos()) >= 4 ? say('Este grupo não negocia (tier 4).', 'bad') : pedagio(vivos()); tela(); return id + ' x' + n + ', tier ' + pedagioTier(vivos()); };
  /* ---------------- portas, fechaduras e baús ---------------- */
  R.gazua = (n = 3) => { if (!vivo()) return aviso('Crie um personagem primeiro.'); for (let i = 0; i < n; i++) darItem('gazua', true); tela(); return 'gazuas na bolsa: ' + contaItem('gazua'); };
  R.porta = (mat = 'madeira') => { if (!vivo()) return aviso('Crie um personagem primeiro.'); if (!FECHOS[mat]) return aviso("material: 'madeira' ou 'ferro'"); cenaFechada({ tipo: 'porta', mat }, () => { say('(teste) A porta abriu.', 'good'); menu(); }, menu); tela(); return 'porta de ' + mat; };
  R.bau = (tipo = 'normal', o = {}) => { if (!vivo()) return aviso('Crie um personagem primeiro.'); if (!['normal', 'armadilha', 'mimico'].includes(tipo)) return aviso("tipo: 'normal', 'armadilha' ou 'mimico'"); const k = chaveLugar(S.reg, S.loc) + ':bau'; if (S.f.bauVisto) delete S.f.bauVisto[k]; if (S.f.abertos) delete S.f.abertos[k + ':tr']; cenaBau({ tier: o.tier || 2, bau: { tipo, trap: o.trap || 'baú', tranca: o.tranca } }, () => { menu(); }); tela(); return 'baú ' + tipo + (o.tranca ? ' trancado (' + o.tranca + ')' : ''); };
  /* ---------------- bênção em aliados ---------------- */
  R.bencao = {
    preparar: () => { if (!vivo() || S.pc.cls !== 'sacerdote') R.criar('sacerdote', 'curandeiro', { nivel: 3 }); if (!S.pc.comp.some(x => x.hp > 0)) contratar('soldado', 0); R.magia('bencao'); S.pc.slots = S.pc.maxSlots = Math.max(S.pc.maxSlots || 0, 6); tela(); return 'Sacerdote com Bênção e aliado prontos. Entre num combate e lance Bênção no aliado.'; },
    turnos: () => { if (!vivo()) return 'sem personagem'; const r = (C && C.rodada) || '-'; return 'rodada ' + r + ' | você: ' + (S.pc.b.bencao || 0) + ' | ' + (S.pc.comp.map(c => c.nome + ': ' + (c.bencao || 0)).join(' | ') || 'sem aliados'); },
    passar: () => { if (!C) return 'sem combate'; proximaRodada(); tela(); return R.bencao.turnos(); }
  };
  /* ---------------- veneno ---------------- */
  R.veneno = (on = true) => { if (!vivo()) return aviso('Crie um personagem primeiro.'); if (on) { S.pc.veneno = null; envenenar('console'); } else curarVeneno('veneno removido (só o Antídoto faz isso no jogo)'); tela(); return on ? 'envenenado: 3 PV por turno na exploração, 1 PV a cada 6 rodadas em combate' : 'curado'; };

  /* ---------------- Expulsar Mortos ---------------- */
  const mortosIds = () => Object.keys(MONSTROS).filter(id => MONSTROS[id].tags.includes('morto'));
  const chanceExp = (nivel, hd) => { let n = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) if (a + b + nivel >= 7 + hd) n++; return Math.round(n / 36 * 100) + '%'; };
  const sacerdote = (nivel) => { if (!vivo() || S.pc.cls !== 'sacerdote') R.criar('sacerdote', 'curandeiro', { nivel: nivel || 5 }); else if (nivel) R.nivel(nivel); S.pc.usado.expulsar = false; return S.pc; };
  const luta = (ids) => { C = null; iniciarCombate(ids.map((id, i) => inst(id, i, ids.length)), { loot: false, onWin: menu, onFlee: menu }); };
  R.expulsar = {
    /* Tabela: cada morto-vivo, DV, CD (7+DV) e a chance de sucesso por nível. */
    tabela: () => { console.table(mortosIds().map(id => { const m = MONSTROS[id]; return { id, nome: m.nome, DV: m.hd, CD: 7 + m.hd, chefe: m.boss ? 'sim (só recua)' : '', 'nv1': chanceExp(1, m.hd), 'nv3': chanceExp(3, m.hd), 'nv5': chanceExp(5, m.hd), 'nv8': chanceExp(8, m.hd), 'nv10': chanceExp(10, m.hd) }; })); return mortosIds().length + ' mortos-vivos'; },
    /* Uma luta contra um morto-vivo, com um Sacerdote (o seu, ou um novo). Depois escolha Habilidades > Expulsar Mortos. */
    teste: (id = 'esqueleto', nivel) => { if (!mortosIds().includes(id)) return aviso('use: ' + mortosIds().join(', ')); sacerdote(nivel); luta([id]); return 'combate contra ' + MONSTROS[id].nome + ' (CD ' + (7 + MONSTROS[id].hd) + ')'; },
    /* Todos os mortos-vivos comuns de uma vez (ou, com chefes:true, só os chefes mortos). */
    horda: (nivel, chefes = false) => { const ids = mortosIds().filter(id => !!MONSTROS[id].boss === !!chefes); sacerdote(nivel); luta(ids); return ids.length + ' inimigos: ' + ids.join(', '); },
    chefes: (nivel) => R.expulsar.horda(nivel, true),
    /* Teste automático, um a um: força o sucesso e depois a falha em cada morto-vivo e confere o resultado. Substitui o combate atual. */
    auto: () => {
      const pc = sacerdote(10), hp0 = pc.hp, max0 = pc.maxhp, rnd = Math.random, fim0 = fimTurnoPC, nv = pc.nivel, tab = [];
      pc.hp = pc.maxhp = 9999;
      for (const id of mortosIds()) {
        const res = { id, DV: MONSTROS[id].hd, chefe: MONSTROS[id].boss ? 'sim' : '' };
        for (const modo of ['sucesso', 'falha']) {
          pc.usado.expulsar = false; pc.nivel = modo === 'sucesso' ? 10 : 1; luta([id]); const f = C.foes[0];
          Math.random = () => (modo === 'sucesso' ? 0.99 : 0); fimTurnoPC = () => {};   // sem a fase dos inimigos, para ler o resultado limpo
          try { expulsarMortos(); } catch (e) { res[modo] = 'ERRO ' + e.message; } finally { Math.random = rnd; fimTurnoPC = fim0; }
          res[modo] = res[modo] || (f.morto ? 'desfeito' : f.dorme > 0 ? 'recuou (' + f.dorme + ' rodadas)' : 'resistiu');
          const esperado = modo === 'falha' ? 'resistiu' : (MONSTROS[id].boss ? 'recuou (2 rodadas)' : 'desfeito');
          if (res[modo] !== esperado) res[modo] += ' ✗ (esperado ' + esperado + ')';
        }
        tab.push(res);
      }
      C = null; pc.nivel = nv; pc.hp = hp0; pc.maxhp = max0; menu(); console.table(tab);
      const erros = tab.filter(r => /✗|ERRO/.test(r.sucesso + r.falha)).length;
      return erros ? erros + ' resultado(s) fora do esperado, veja a tabela' : 'OK: ' + tab.length + ' mortos-vivos conferidos (sucesso e falha)';
    }
  };

  /* ---------------- estado ---------------- */
  R.salvar = () => { gravar(); return 'salvo'; };
  R.resetar = () => { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignora */ } location.reload(); };
  R.tema = (id) => { aplicarTema(id); return 'tema ' + (id || 'Mountain Realm'); };

  R.guia = () => {
    console.log([
      'MR.builds()                         lista as 8 builds',
      "MR.criar('guerreiro','muralha',{nivel:4, prof:2, tochas:8, ouro:300})   cria e já desce ao Deep Calls",
      "  opções extras: pv, racoes, oleo (frascos), lamparinas:3 (quantidade de lamparinas; 0 tira todas; lamparina:true = 1), pederneira:3 (quantidade; 0 tira todas), chaves (0 a 3), arma, arma2, escudo, armadura ('nenhum' tira a peça), aliados:['soldado']",
      "MR.iluminacao({tochas:10, oleo:5, lamparinas:3, pederneira:4})",
      'MR.nivel(n)  MR.pv(n)  MR.status()  MR.passar(n)  MR.hp()  MR.imortal()  MR.xp(n)  MR.ouro(n)  MR.tochas(n)  MR.oleo(n)  MR.racoes(n)',
      "MR.itens('pocao_cura','tomo_runas')  MR.magia('sono')  MR.aliado('curandeiro_sapo')  MR.aliados([{id:'soldado',nivel:4,hp:30,atk:5}, 'curandeiro_sapo'])  MR.equipar(id)  MR.chaves()",
      "MR.luz.tocha() | .lamp() | .fria(n) | .apagar()      MR.hora(i)   MR.noite('luar')",
      'MR.dc.ir(n)  .mapa()  .revelar()  .destrancar()  .segredos()  .abrirTudo()  .sala(i)  .saida()  .descer()  .novo()  .pistas()  .moradores()  .chefe()  .bestiario()  .rei.status() .rei.dormir() .rei.roubar() .rei.acordar() .rei.pos(p,s) .rei.onde()',
      "MR.combate.ver() | .matar() | .fraco() | .iniciar('goblin', 2)      MR.monstros()",
      "MR.regioes()  MR.faixas('shadowlorn')  MR.ir('shadowlorn', 13)  MR.regiaoVisitada('frostfall', ...)",
      'FINAL: MR.final.preparar({alianca:true, aliado:true})  .principe()  .coroa()  .semCoroa()  .vitoria()',
      "TRIBAL ALLIANCE: MR.tribal.ir(i) .rei() .chefe() .salao() .mesa() .alianca(true|false) .confianca(true,true) .curandeiro() .reiniciar()   MR.curandeiro()  (aliado direto)",
      "SONO (inimigos): MR.sono.lista() .dama(n) .costelas(n) .ambos() .recarga() .elfo() .humano()      MR.destino(true|false)",
      "TECELÃ DAS SOMBRAS: MR.tecela(escuro=true, n=1)  MR.teia()  MR.teto()  MR.derrubar()  MR.luzTeto()",
      "CUBO DE GELATINA: MR.cubo(escuro=true)  MR.engolfar()  (dentro: Escapar FOR 13, aliado puxa; MR.combate.matar() liberta)",
      "MAIS: MR.deus() (Fragmento de Deus)  MR.luar()  MR.lancas(n)  MR.arqueiros('soldado_imperio', 2)",
      'MR.pedagio(id, n)   (vai direto à cobrança: goblin tier 1, dama_sombria cobra o beijo)',
      'MR.gazua(n)  MR.porta(\'madeira\'|\'ferro\')  MR.bau(\'normal\'|\'armadilha\'|\'mimico\', {tranca:\'ferro\', tier:3})',
      'MR.bencao.preparar() | .turnos() | .passar()      (Bênção em aliados)',
      'MR.veneno()  (envenena)   MR.veneno(false)  (cura)',
      "EXPULSAR MORTOS (sacerdote): MR.expulsar.tabela()  .teste('esqueleto', 5)  .horda(5)  .chefes(8)  .auto()",
      'MR.descansar()  MR.limparFuga()  MR.salvar()  MR.resetar()  MR.tema("sd-neg")'
    ].join('\n')); return 'ok';
  };

  window.MR = R;
  log('Biblioteca carregada. Digite MR.guia() para a lista de comandos e MR.builds() para as builds.');
})();
