/* ===== INTERFACE ===== */
let ABA = 'jogo';
/* layout móvel: seções recolhíveis e cabeçalho compacto (lembrados entre sessões) */
const UIM = (() => { const o = { topo: false, combate: true, log: true, cmd: true }; let g = null; try { g = localStorage.getItem('mr_ui'); } catch (e) {} if (g) { try { Object.assign(o, JSON.parse(g)); } catch (e) {} } else { try { if (matchMedia('(max-width: 640px) and (max-height: 520px)').matches) o.log = false; } catch (e) {} } return o; })();
const uimSalvar = () => { try { localStorage.setItem('mr_ui', JSON.stringify(UIM)); } catch (e) {} };
let AVISO = '';
let CRIA = null;
const $app = () => document.getElementById('app');

function barraPct(cur, max, cor) {
  const p = Math.max(0, cur) / max;
  return '<div class="barra ' + (cor ? '' : (p < .3 ? 'baixa' : p < .6 ? 'media' : '')) + '"><i style="width:' + Math.round(p * 100) + '%' + (cor ? ';background:' + cor : '') + '"></i></div>';
}
/* ---- HUD acompanha os impactos: PV, espaços e efeitos só mudam na tela quando o golpe/magia correspondente chega ---- */
HUDS = () => { const pc = S.pc; if (!pc) return null; return { foes: C ? C.foes.map(f => ({ hp: f.hp, morto: !!f.morto, fugiu: !!f.fugiu, dorme: f.dorme || 0 })) : null, pc: { hp: pc.hp, slots: pc.slots, esc: pc.b.escudo || 0, ben: pc.b.bencao || 0, cego: pc.b.cego || 0, conf: pc.b.confuso || 0, def: pc.b.defender || 0, veneno: !!pc.veneno, dest: destinoLivre() ? 1 : 0, doente: !!pc.doente, ferr: pc.b.ferrugem > 0 ? 1 : 0, fome: pc.fome || 0, ests: estadosPc() }, comp: pc.comp.map(c => ({ hp: c.hp, sl: c.slots || 0, esc: c.escudo || 0, ben: c.bencao || 0, dorme: c.dorme || 0, dc: c.dcausa || '', preso: c.teia ? 1 : 0, ven: c.veneno ? 1 : 0, eng: c.engol ? 1 : 0, suf: c.engol && !(c.engol.resp > 0) ? 1 : 0, doe: c.doente ? 1 : 0, fome: c.fome || 0, cego: c.cego || 0 })) }; };
function hudVis() {
  if (!S || !S.log || !logPendente()) return null;
  const n = performance.now(); let snap = AMB.hpBase || null, i0 = AMB.hpBaseLine ? S.log.indexOf(AMB.hpBaseLine) + 1 : 0; if (i0 < 0) i0 = 0;
  for (let i = i0; i < S.log.length; i++) { const l = S.log[i]; if (l.t && l.t > n && l.t < n + 20000) break; const sn = LOGSNAP.get(l); if (sn) snap = sn; }
  return snap;
}
const hudPc = V => V ? V.pc : (() => { const pc = S.pc; return { hp: pc.hp, slots: pc.slots, esc: pc.b.escudo || 0, ben: pc.b.bencao || 0, cego: pc.b.cego || 0, conf: pc.b.confuso || 0, def: pc.b.defender || 0, veneno: !!pc.veneno, doente: !!pc.doente, ferr: pc.b.ferrugem > 0 ? 1 : 0, fome: pc.fome || 0, ests: estadosPc() }; })();
const hudComp = (V, c, i) => V && V.comp && V.comp[i] ? V.comp[i] : { hp: c.hp, sl: c.slots || 0, esc: c.escudo || 0, ben: c.bencao || 0, dorme: c.dorme || 0, dc: c.dcausa || '', preso: c.teia ? 1 : 0, ven: c.veneno ? 1 : 0, eng: c.engol ? 1 : 0, suf: c.engol && !(c.engol.resp > 0) ? 1 : 0, doe: c.doente ? 1 : 0, fome: c.fome || 0, cego: c.cego || 0 };
const hudFoe = (V, f, i) => V && V.foes && V.foes[i] ? V.foes[i] : { hp: f.hp, morto: !!f.morto, fugiu: !!f.fugiu, dorme: f.dorme || 0 };
const caPc = v => ac() - (S.pc.b.escudo > 0 ? 4 : 0) + (v.esc > 0 ? 4 : 0);
const caBadge = (n, esc) => '<span class="ca' + (esc > 0 ? ' mag' : '') + '" title="Classe de Armadura' + (esc > 0 ? ' (Shield of Spring +4)' : '') + '">CA ' + n + (esc > 0 ? ' ✦' : '') + '</span>';
/* marcador de espaços de magia (pontos cheios = disponíveis) */
const pipsMag = v => { const m = S.pc.maxSlots; if (!m) return ''; return '<span class="pips" title="Espaços de magia: ' + v.slots + '/' + m + '">' + '●'.repeat(Math.max(0, Math.min(m, v.slots))) + '○'.repeat(Math.max(0, m - Math.max(0, v.slots))) + '</span>'; };
/* efeitos de magia ativos (com rodadas restantes) */
const estadosPc = () => { const l = []; if (!C) return l; if (C.pcPerde > 0) l.push({ k: C.pcCausa || 'par', n: C.pcPerde }); if (C.teiaPc) l.push({ k: 'teiaPc', n: 0 }); if (C.engol) l.push(C.engol.resp > 0 ? { k: 'engol', n: C.engol.resp } : { k: 'sufoca', n: 0 }); return l; };
const ESTADO_PC = { teiaPc: ['🕸 Preso na teia', 'Restrito: ataques com desvantagem. Escapar (FOR 12, mais fácil a cada PV cortado), cortar com lâmina (CA 10, tira PV da teia) ou queimar (luz na mão, 1d4 de fogo)'], engol: ['🫧 Engolfado', 'Dentro do cubo: restrito, 1d8 de ácido por turno. Fôlego em turnos'], sufoca: ['😮‍💨 Sufocando', 'Sem fôlego: 1d6 por turno além do ácido'], sono: ['💤 Sono', 'Dormindo: perde a rodada'], teia: ['🕸 Preso', 'Preso na teia: perde a rodada'], pedra: ['🪨 Enrijecido', 'Carne endurecida: perde a rodada'], par: ['⚡ Paralisado', 'Paralisado: perde a rodada'] };
const chipsEf = v => (v.dest ? '<span class="chip" title="Destino humano pronto: repete uma rolagem que falhou (testes, salvaguardas, ataques e defesa). Volta ao descansar ou ao sofrer dano.">✦ Destino</span>' : '') + (v.preso ? '<span class="chip mal" title="Preso na teia: perde as rodadas até se soltar">🕸 Preso</span>' : '') + (v.dorme > 0 ? (v.dc === 'par' ? '<span class="chip mal" title="Paralisado: perde as rodadas">⚡ Paralisado ' + v.dorme + '</span>' : '<span class="chip mal" title="Sono: perde as rodadas">💤 Sono ' + v.dorme + '</span>') : '') + (v.eng ? '<span class="chip mal" title="Engolfado: preso no cubo, sofre ácido e sufoca">🫧 Engolfado</span>' : '') + (v.suf ? '<span class="chip mal" title="Sem fôlego: 1d6 de dano por turno, além do ácido">😮‍💨 Sufocando</span>' : '') + (v.doente || v.doe ? '<span class="chip mal" title="Doença: o próximo descanso recupera só 1 PV; o antídoto cura">🤢 Doente</span>' : '') + (v.ferr ? '<span class="chip mal" title="Arma enferrujada: -1 de dano até ser consertada numa forja">🦠 Ferrugem</span>' : '') + (v.fome > 0 ? '<span class="chip mal" title="Sem ração: perde vida a cada refeição">🍖 Faminto</span>' : '') + (v.ven ? '<span class="chip mal" title="Envenenado: perde vida até ser curado (antídoto ou Curandeiro)">☠ Veneno</span>' : '') + (v.ests || []).map(e => '<span class="chip mal" title="' + ESTADO_PC[e.k][1] + '">' + ESTADO_PC[e.k][0] + (e.n ? ' ' + e.n : '') + '</span>').join('') + (v.esc > 0 ? '<span class="chip esc" title="Shield of Spring: +4 CA">✦ Escudo ' + v.esc + '</span>' : '') + (v.ben > 0 ? '<span class="chip ben" title="Bênção: +1 em ataques e salvaguardas">☀ Bênção ' + v.ben + '</span>' : '') + (v.cego > 0 ? '<span class="chip mal" title="Cego: -2 em ataques">◐ Cego ' + v.cego + '</span>' : '') + (v.conf > 0 ? '<span class="chip mal" title="Confuso">✺ Confuso ' + v.conf + '</span>' : '') + (v.def > 0 ? '<span class="chip">⛨ Defendendo</span>' : '');
function barraHP(hpv) {
  const pc = S.pc, p = Math.max(0, hpv === undefined ? pc.hp : hpv) / pc.maxhp;
  return '<div class="barra ' + (p < .3 ? 'baixa' : p < .6 ? 'media' : '') + '"><i style="width:' + Math.round(p * 100) + '%"></i></div>';
}
/* Tipo da luz em uso, para colorir o indicador: forja, fria (magia), tocha, lamp ou nenhuma. */
function luzClasse() {
  const pc = S.pc;
  if (reg().luz) return 'forja';
  if (pc.luzMag > 0) return 'fria';
  if (pc.tochaTurnos > 0) return 'tocha';
  if (pc.lampTurnos > 0) return 'lamp';
  if (algumaTochaAl()) return 'grupo';
  return 'nenhuma';
}
/* Selo de luz ao lado do nome, na ficha e no combate: quem carrega o quê, ou se o grupo está sem luz. */
function luzSelo(c) {
  const pc = S.pc, g = luzGrupo();
  if (c) { const t = tochaAl(c); return t ? ' <small class="luz-ind luz-' + (tipoAl(c) === 'lamp' ? 'lamp' : 'tocha') + '" title="Carrega ' + (tipoAl(c) === 'lamp' ? 'uma lamparina' : 'uma tocha') + ' acesa">◆ ' + (tipoAl(c) === 'lamp' ? 'lamparina ' : 'tocha ') + t + '</small>' : ''; }
  if (g.forja) return ' <small class="luz-ind luz-forja">◆ forja</small>';
  if (g.eu === 'fria') return ' <small class="luz-ind luz-fria">◆ luz fria ' + pc.luzMag + '</small>';
  if (g.eu) return ' <small class="luz-ind luz-' + g.eu + '">◆ ' + (g.eu === 'tocha' ? 'tocha ' + pc.tochaTurnos : 'lamparina ' + pc.lampTurnos) + (pc.luzChao ? ' (chão)' : '') + '</small>';
  if (g.al.length) return ' <small class="luz-ind luz-grupo">◇ luz do grupo</small>';
  return ' <small class="luz-ind luz-nenhuma">○ sem luz no grupo</small>';
}
function luzTxt() {
  const pc = S.pc;
  if (reg().luz) return 'forja';
  if (pc.luzMag > 0) return 'fria ' + pc.luzMag;
  const quem = pc.luzChao ? ' (chão)' : '';
  const g = luzGrupo(), mais = g.al.length ? ' +' + g.al.length + (g.al.length > 1 ? ' aliados' : ' aliado') : '';
  if (pc.tochaTurnos > 0) return 'tocha ' + pc.tochaTurnos + quem + mais;
  if (pc.lampTurnos > 0) return 'lamparina ' + pc.lampTurnos + quem + mais;
  if (g.al.length) return 'só o grupo: ' + g.al.map(c => c.nome.split(' ')[0] + ' ' + tochaAl(c)).join(', ');
  return podeAcender() ? 'grupo sem luz' : 'escuro';
}
/* Tela cheia: só aparece onde o navegador permite e em telas de toque (no desktop com mouse some). */
const FS_OK = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const emTelaCheia = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
function botaoFS() {
  if (!FS_OK()) return '';
  const on = emTelaCheia();
  return '<button type="button" class="fs" data-fs="1" aria-label="' + (on ? 'Sair da tela cheia' : 'Tela cheia') + '" title="' + (on ? 'Sair da tela cheia' : 'Tela cheia') + '">' +
    (on ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2v4H2M10 2v4h4M6 14v-4H2M10 14v-4h4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>'
        : '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>') + '</button>';
}
function alternarFS() {
  const el = document.documentElement;
  try {
    if (emTelaCheia()) { (document.exitFullscreen || document.webkitExitFullscreen).call(document); }
    else { const r = (el.requestFullscreen || el.webkitRequestFullscreen).call(el); if (r && r.catch) r.catch(() => {}); }
  } catch (e) { /* ignora */ }
}
/* Temas visuais: o padrão (Mountain Realm), dois de alto contraste inspirados em Shadowdark e o Swamp Kingdom (grafite sobre pergaminho). */
const TEMAS = [['', 'Mountain Realm'], ['sd-pos', 'Shadowdark Positive'], ['sd-neg', 'Shadowdark Negative'], ['depths', 'Depths'], ['swamp', 'Swamp Kingdom'], ['goblin', 'Goblin War'], ['ambiente', 'Ambiente (dinâmico)']];
const TEMA_KEY = 'mountain-realm-tema';
function temaAtual() { return document.documentElement.getAttribute('data-tema') || ''; }

/* ---- Tema Ambiente: um canvas em tempo real desenha céu, região, clima e luz. O estado do jogo vira alvos; tudo escorre devagar até eles. ---- */
const AMB_ATTR = ['data-ceu', 'data-reg', 'data-clima', 'data-luz'];
const AMB_LUZ_DISTANTE = ['Lights from the Gate'];   // clarão pálido e irregular, bem ao longe
const AMB_LUZ_CRISTAL = ['The Crystal Palace', 'Winter Melody'];
const AMB_PISCINA = ['Crystal Pool'];   // reflexos no teto e luz baixa da água
const ambRng = (s) => { let a = 0; for (let i = 0; i < s.length; i++) a = (a * 31 + s.charCodeAt(i)) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/* Feixes de luz (Deep Calls, salas iluminadas): fendas diagonais ou colunas de catedral; cada sala tem os seus, sempre iguais. */
function ambFeixes(seed) {
  const r = ambRng('feixe:' + seed), catedral = r() < .4, n = catedral ? 3 + Math.floor(r() * 3) : 1 + Math.floor(r() * 2), base = (r() - .5) * (catedral ? .5 : 1.3), cor = r() < .6 ? [255, 228, 170] : [196, 224, 255], bs = [];
  const cx = .15 + r() * .7;
  for (let i = 0; i < n; i++) bs.push({ subs: catedral ? [{ o: -.34, w: .27, a: 1 }, { o: 0, w: .27, a: .85 }, { o: .34, w: .27, a: 1 }] : [{ o: 0, w: 1, a: 1 }, { o: -.55, w: .32, a: .4, dang: -.035 }, { o: .55, w: .28, a: .3, dang: .045 }], x: catedral ? cx + (i - (n - 1) / 2) * (.08 + r() * .05) : .08 + r() * .84, ang: catedral ? base + (r() - .5) * .08 : (r() < .5 ? -1 : 1) * (.12 + r() * .5) + (r() - .5) * .1, wt: catedral ? 36 + r() * 60 : 14 + r() * 26, cresce: catedral ? 1.5 + r() * .8 : 1.8 + r() * 1.4, a: (catedral ? .3 : .4) * (.7 + r() * .5), ph: r() * 6.28, cor });
  return bs;
}
function estadoAmbiente() {
  const e = { ceu: 'noite', feixe: '', rv: null, reg: '', clima: '', luz: 'ambiente', dia: false, noiteChuva: false, distante: false };
  if (!S || !S.pc) return e;
  const aberto = emAberto(), pe = periodo(), amb = ambiente(), t = cur();
  e.reg = S.reg;
  e.ceu = !aberto ? 'subterraneo' : pe.nome === 'alvorada' ? 'alvorada' : pe.luz === 'noite' ? 'noite' : pe.nome === 'crepúsculo' ? 'crepusculo' : pe.nome === 'tarde' ? 'tarde' : 'dia';
  if (aberto) {
    const cl = clima();
    if (pe.luz === 'noite') { const id = S.f.noite && S.f.noite.id; e.clima = id && ['neve', 'chuva', 'nevoa', 'nublado', 'luar', 'estrelado', 'auroras'].includes(id) ? id : (cl || ''); e.noiteChuva = e.clima === 'chuva'; }
    else e.clima = cl || '';
    e.dia = pe.luz === 'clara';
  }
  const g = luzGrupo();
  if (S.pc.luzMag > 0 || g.eu || g.al.length) e.luz = g.eu || (g.al.length ? tipoAl(g.al[0]) : null) || 'tocha';
  else if (escuro()) e.luz = 'escuro';
  else if (amb.fogo) e.luz = t && AMB_LUZ_CRISTAL.includes(t.nome) ? 'cristal' : S.reg === 'deepcalls' && !(t && ['haven', 'forge'].includes(t.k)) ? 'luzamb' : 'fogo';
  else if (amb.penumbra) e.luz = 'penumbra';
  e.distante = !!(t && AMB_LUZ_DISTANTE.includes(t.nome));
  e.piscina = !!(t && AMB_PISCINA.includes(t.nome));
  e.cristal = !!(t && AMB_LUZ_CRISTAL.includes(t.nome));
  e.gelo = reg().frio ? (S.reg === 'rustborn' ? 1 : .7) * (aberto ? 1 : .5) : 0;   // gelo que reflete: Frostfall e as ruínas sob o gelo de Rustborn
  if (e.piscina && ['ambiente', 'fogo', 'cristal', 'luzamb', 'penumbra'].includes(e.luz)) e.luz = 'piscina';
  if (S.reg === 'deepcalls' && t && !t.escura) e.feixe = (S.dc ? S.dc.prof : '') + ':' + S.loc + ':' + t.nome;
  if (e.clima === 'chuva') { const r = ambRng('chuva:' + e.reg + ':' + S.tempo.dia + ':' + pe.nome); e.rv = { i: Math.min(1, .28 + .72 * r() + (e.noiteChuva ? .15 : 0)), w: r(), dir: r() < .5 ? 1 : -1 }; }
  /* focos de luz do grupo: você + aliados com luz (até 4). Ímpar: você no meio. Par: você logo à esquerda do centro. */
  { const lista = []; if (g.eu) lista.push({ id: 'eu', tipo: g.eu, eu: true }); g.al.slice(0, 3).forEach(c => lista.push({ id: c.nome, tipo: tipoAl(c) || 'tocha', eu: false }));
    const n = lista.length;
    if (n) { const pi = g.eu ? (n % 2 ? (n - 1) / 2 : n / 2 - 1) : -1, outros = lista.filter(f => !f.eu), sp = n === 1 ? 0 : Math.min(.24, .72 / (n - 1)); let k = 0;
      lista.forEach((f, i) => { const slot = f.eu ? pi : [...Array(n).keys()].filter(j => j !== pi)[k++]; f.fx = .5 + (slot - (n - 1) / 2) * sp; f.ord = slot; });
      e.focos = lista; e.luz = g.eu || lista[0].tipo; } }
  { const ff = C && C.foes ? C.foes : []; e.div = ff.some(f => !f.morto && !f.fugiu && !f.amigo && f.m && f.m.luz) || !!(t && t.nome === 'Fallen Gods' && !S.f.deusMorto); e.ofus = !!(e.div && S.pc.b && S.pc.b.cego > 0); }   // Fragmento de Deus Caído em cena / cegueira da luz sagrada
  return e;
}
const AMB_CEU = { alvorada: [[40, 44, 66], [158, 128, 120]], dia: [[58, 74, 92], [150, 164, 174]], tarde: [[52, 64, 80], [170, 150, 124]], crepusculo: [[34, 28, 56], [132, 86, 94]], noite: [[4, 6, 12], [14, 24, 42]], subterraneo: [[6, 6, 7], [20, 17, 15]] };
const AMB_REG = { shadowlorn: [30, 70, 52, .34], frostfall: [150, 190, 215, .26], rustborn: [120, 66, 40, .34], stoneharrow: [110, 116, 124, .3], grayshadow: [80, 82, 96, .3], tribal: [130, 90, 40, .3], beastbane: [100, 34, 34, .34], deepcalls: [64, 40, 92, .34], '': [0, 0, 0, 0] };
/* chuva, neve, névoa, vento (base), tempestade, escurecimento, cinza, estrelas, lua, aurora */
const AMB_CLIMA = {
  '': [0, 0, 0, 0, 0, 0, .1, 0, 0, 0], chuva: [.75, 0, .1, .3, 0, .3, .65, 0, 0, 0], nevasca: [0, 1, .3, .85, 0, .2, .5, 0, 0, 0], neve: [0, .55, .08, .15, 0, .05, .3, .5, 0, 0],
  vento: [0, 0, 0, .85, 0, .08, .3, 0, 0, 0], nevoa: [0, 0, 1, .12, 0, .2, .7, 0, 0, 0], nublado: [0, 0, .18, .12, 0, .35, .85, 0, 0, 0],
  luar: [0, 0, 0, .05, 0, 0, .05, .7, 1, 0], estrelado: [0, 0, 0, .04, 0, 0, 0, 1, 0, 0], auroras: [0, 0, 0, .05, 0, 0, 0, .85, 0, 1]
};
/* cor, força, tremor rápido, respiração lenta, fagulhas/s, tipo de partícula, 1 = luz que o grupo carrega (só se anima uma vez por turno; as do ambiente ficam em loop) */
const AMB_LUZ = {
  tocha: [[255, 138, 42], .9, .46, .05, 9, 'brasa', 1], lamp: [[255, 204, 116], .72, .05, .09, 2.5, 'poeira', 1], fria: [[150, 230, 255], .82, .05, .1, 11, 'brilho', 1],
  cristal: [[226, 246, 255], .78, .03, .08, 6, 'prisma'], fogo: [[255, 108, 44], .86, .3, .06, 6, 'brasa'], piscina: [[110, 226, 240], .38, .02, .12, 4, 'prisma'], luzamb: [[232, 228, 208], .5, .02, .06, 3, 'poeira'],
  penumbra: [[0, 0, 0], 0, 0, 0, 0, ''], escuro: [[0, 0, 0], 0, 0, 0, 0, ''], ambiente: [[0, 0, 0], 0, 0, 0, 0, '']
};
const AMB_PULSO = 1.9;   // ciclo completo da animação da luz carregada, uma vez por turno
const AMB = { cv: null, cx: null, w: 0, h: 0, dpr: 1, raf: 0, last: 0, t: 0, ini: false, alvo: null, cur: null, ps: [], flash: 0, gol: [], fle: [], manchas: [], flashCor: [255, 255, 255], raio: null, proxRaio: 4, dir: 1, sprites: {}, turno: null, pulso0: -99 };
const ambMix = (a, b, k) => a + (b - a) * k;
const ambReduz = () => false;   // o movimento fica sempre ativo; a preferência do sistema só deixa o tema mais suave (ambSuave)
const FX_KEY = 'mountain-realm-fx';
const ambSistemaReduz = () => { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };
/* Clarões e relâmpagos: o interruptor do cabeçalho manda; sem escolha, vale a preferência "reduzir movimento" do sistema. */
function fxLigado() { try { const v = localStorage.getItem(FX_KEY); if (v === 'on') return true; if (v === 'off') return false; } catch (e) { /* ignora */ } return !ambSistemaReduz(); }
const ambSuave = () => !fxLigado();
function ambAlvos(e) {
  const c = AMB_CLIMA[e.clima] || AMB_CLIMA[''], l = AMB_LUZ[e.luz] || AMB_LUZ.ambiente, ceu = AMB_CEU[e.div && e.ceu === 'noite' ? 'crepusculo' : e.ceu] || AMB_CEU.noite, reg = AMB_REG[e.reg] || AMB_REG[''];
  const rv = e.rv, forte = e.noiteChuva ? 1 : 0, dia = e.dia && (e.luz === 'tocha' || e.luz === 'lamp' || e.luz === 'fria') ? .4 : 1;
  const estrelasNoite = e.ceu === 'noite' && !['chuva', 'nublado', 'nevoa', 'nevasca'].includes(e.clima) ? Math.max(c[7], .25) : e.ceu === 'noite' ? c[7] : 0;
  return {
    c0: ceu[0], c1: ceu[1], reg, chuva: rv ? .22 + .85 * rv.i : c[0], neve: c[1], nevoa: rv ? .04 + .12 * rv.i : c[2], vento: rv ? .1 + .9 * rv.w : c[3], tempest: 0,
    trov: rv ? (rv.i > .78 ? .95 : rv.i > .55 ? .5 : rv.i > .42 ? .16 : 0) : 0, feixeId: e.feixe, feixeBeams: e.feixe ? ambFeixes(e.feixe) : null,
    esc: Math.min(.88, Math.max(0, (rv ? .06 + .52 * rv.i : c[5]) + (e.luz === 'penumbra' ? .25 : 0) + (e.luz === 'escuro' ? .4 : 0) + (e.ceu === 'subterraneo' ? .1 : 0) - (e.div ? .3 : 0))), cinza: (rv ? .42 + .4 * rv.i : c[6]) + (e.luz === 'penumbra' ? .3 : 0), estrelas: estrelasNoite, lua: c[8], aurora: c[9],
    dist: e.distante ? 1 : 0, cris: e.cristal ? 1 : 0, gelo: e.gelo || 0, pisc: e.piscina ? 1 : 0, diaF: e.dia ? .4 : 1, focos: e.focos && e.focos.length ? e.focos : (l[1] > 0 ? [{ id: 'amb', tipo: e.luz, fx: .5, amb: true, ord: 0 }] : []), luzCor: l[0], levada: !!l[6], luzF: l[1] * dia, tremor: l[2], resp: l[3], fag: l[4], tipo: l[5], escuro: e.luz === 'escuro' ? 1 : 0, div: e.div ? 1 : 0, ofus: e.ofus ? 1 : 0
  };
}
function ambSprite(nome, f) {
  if (AMB.sprites[nome]) return AMB.sprites[nome];
  const c = document.createElement('canvas'), n = nome === 'bruma' ? 256 : 64; c.width = c.height = n; const x = c.getContext('2d'), g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
  g.addColorStop(0, 'rgba(255,255,255,' + (nome === 'bruma' ? .55 : 1) + ')'); g.addColorStop(nome === 'bruma' ? .5 : .25, 'rgba(255,255,255,' + (nome === 'bruma' ? .25 : .55) + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, n, n); return (AMB.sprites[nome] = c);
}
function ambAurora(k) {
  const key = 'aur' + k; if (AMB.sprites[key]) return AMB.sprites[key];
  const c = document.createElement('canvas'); c.width = 4; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 256);
  const P = k ? [[0, 'rgba(120,70,230,0)'], [.4, 'rgba(110,110,255,.10)'], [.72, 'rgba(150,120,255,.32)'], [.93, 'rgba(210,170,255,.75)'], [.975, 'rgba(255,130,200,.4)'], [1, 'rgba(255,130,200,0)']]
    : [[0, 'rgba(200,60,160,0)'], [.28, 'rgba(190,70,200,.09)'], [.5, 'rgba(90,230,160,.16)'], [.78, 'rgba(90,255,170,.4)'], [.94, 'rgba(170,255,210,.8)'], [.975, 'rgba(255,120,190,.38)'], [1, 'rgba(255,120,190,0)']];
  P.forEach(([o, cs]) => g.addColorStop(o, cs)); x.fillStyle = g; x.fillRect(0, 0, 4, 256); return (AMB.sprites[key] = c);
}
function ambAjusta() {
  const cv = AMB.cv, dpr = Math.min(window.devicePixelRatio || 1, 1.5) * .65, w = Math.max(1, Math.round(innerWidth)), h = Math.max(1, Math.round(innerHeight));
  if (AMB.w === w && AMB.h === h && AMB.dpr === dpr) return;
  AMB.w = w; AMB.h = h; AMB.dpr = dpr; cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = w + 'px'; cv.style.height = h + 'px';
  AMB.cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  AMB.gotas = AMB.gotas || []; AMB.flocos = AMB.flocos || []; AMB.rajadas = AMB.rajadas || []; AMB.brumas = AMB.brumas || []; AMB.estr = AMB.estr || [];
  const A = w * h / 1e6;
  AMB.gotas.length = 0; for (let i = 0; i < Math.round(560 * Math.max(.5, A)); i++) AMB.gotas.push({ x: Math.random() * w, y: Math.random() * h, v: .75 + Math.random() * .5, l: 10 + Math.random() * 16, a: .25 + Math.random() * .4, z: Math.random() });
  AMB.flocos.length = 0; for (let i = 0; i < Math.round(260 * Math.max(.5, A)); i++) AMB.flocos.push({ x: Math.random() * w, y: Math.random() * h, r: .8 + Math.random() * 2.2, v: 20 + Math.random() * 45, f: Math.random() * 6.28, s: .6 + Math.random() * 1.2, z: Math.random() });
  AMB.rajadas.length = 0; for (let i = 0; i < 26; i++) AMB.rajadas.push({ x: Math.random() * w, y: Math.random() * h, l: 40 + Math.random() * 110, v: .6 + Math.random() * .8, a: .1 + Math.random() * .2 });
  AMB.brumas.length = 0; for (let i = 0; i < 9; i++) AMB.brumas.push({ x: Math.random() * w, y: h * (.25 + Math.random() * .7), r: 220 + Math.random() * 320, v: .4 + Math.random() * .9, a: .6 + Math.random() * .4 });
  AMB.estr.length = 0; for (let i = 0; i < 130; i++) { const m = Math.pow(Math.random(), 4), y = Math.random() * h * .72, tz = m > .3 && Math.random() < .6 ? .6 + Math.random() * .4 : Math.random() < .12 ? .5 + Math.random() * .4 : .05 + Math.random() * .12; AMB.estr.push({ x: Math.random() * w, y, m, tz, r: .5 + m * 1.3, c: Math.random() < .22 ? 1 : Math.random() < .2 ? 2 : 0, k: .7 + Math.random() * .8, f1: Math.random() * 6.28, f2: Math.random() * 6.28, f3: Math.random() * 6.28, n: 1 + Math.random() * 14, p: -99 }); }
}
function ambFaisca(x, y, o) {
  o = o || {}; const n = o.n || 1;
  for (let i = 0; i < n; i++) {
    const a = o.ang !== undefined ? o.ang + (Math.random() - .5) * (o.abre || 1) : Math.random() * 6.28, v = (o.v || 80) * (.4 + Math.random() * .9);
    AMB.ps.push({ x: x + (Math.random() - .5) * (o.esp || 0), y: y + (Math.random() - .5) * (o.espy || 0), vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: o.g || 0, arr: o.arr || 0, life: 0, max: (o.vida || .8) * (.6 + Math.random() * .8), r: (o.r || 1.6) * (.6 + Math.random() * .8), cor: o.cor || [255, 190, 90], pisca: o.pisca || 0, trilha: !!o.trilha, flare: !!o.flare, fumaca: !!o.fumaca, sangue: !!o.sangue, fase: Math.random() * 6.28 });
  }
  if (AMB.ps.length > 600) AMB.ps.splice(0, AMB.ps.length - 600);
}
/* Golpes: corte (crescente que risca o ar), estocada (lança de luz com estrela), impacto/cajado/soco (onda de choque com rachaduras) e sangue com física */
function ambGolpe(crit, o) {
  const w = AMB.w, h = AMB.h, cls = o.cls, dir = o.dir !== undefined ? o.dir : 2.2, R = Math.random, baixo = o.baixo !== undefined ? o.baixo : !!o.inimigo, tam = o.tam || 1, cx = w * ((o.xr !== undefined ? o.xr : .5) + (R() - .5) * .06), cy = h * ((baixo ? .62 : .38) + (R() - .5) * .06), ca = Math.cos(dir), sa = Math.sin(dir);
  const cr = []; for (let k = 0; k < 7; k++) { const a = k * 6.283 / 7 + R() * .5, pts = [[0, 0]]; let r = 0; for (let j = 0; j < 4; j++) { r += .16 + R() * .14; const aa = a + (R() - .5) * .5; pts.push([Math.cos(aa) * r, Math.sin(aa) * r]); } cr.push(pts); }
  AMB.gol.push({ t0: AMB.t, cls, ang: dir, x: cx, y: cy, crit, tam, esp: o.esp || 1, cor: o.cor, brilho: o.brilho || 0, eco: !!o.eco, sep: 20 * tam, L: Math.min(w, h) * (cls === 'perfura' ? .4 : cls === 'garras' ? .5 : o.curto ? .3 : .52) * tam * (crit ? 1.25 : 1), curv: R() < .5 ? 1 : -1, cf: o.curto ? .24 : (o.cf || .03), cr: cls === 'presas' || cls === 'garras' ? [] : cr });
  const f = (cor, k) => { AMB.flashCor = cor; AMB.flash = Math.max(AMB.flash, ambSuave() ? k * .3 : k); };
  if (cls === 'corte' || cls === 'perfura') { if (o.faisca) ambFaisca(cx, cy, { n: crit ? 20 : 10, v: 300, g: 430, vida: .9, r: 1.4, cor: [255, 236, 190], trilha: true, ang: dir + (R() < .4 ? Math.PI : 0), abre: 1.5 }); f([255, 240, 215], crit ? .2 : .07); }
  else if (cls === 'presas' || cls === 'garras') { f([255, 230, 225], crit ? .1 : .035); }
  else if (cls === 'cajado') { ambFaisca(cx, cy, { n: crit ? 12 : 6, v: 190, g: 620, vida: .8, r: 1.6, cor: [160, 112, 66], trilha: true }); ambFaisca(cx, cy, { n: 3, v: 40, vida: 1, r: 5, cor: [120, 112, 100], fumaca: true }); f([240, 225, 200], crit ? .14 : .05); }
  else { ambFaisca(cx, cy, { n: crit ? 14 : 7, v: 200, g: 560, vida: .9, r: 1.8, cor: [150, 142, 132], trilha: true }); ambFaisca(cx, cy, { n: crit ? 6 : 3, v: 50, vida: 1.2, r: 6, cor: [120, 114, 108], fumaca: true });
    if (o.faisca) ambFaisca(cx, cy, { n: crit ? 16 : 8, v: 320, g: 450, vida: .9, r: 1.3, cor: [255, 225, 160], trilha: true }); f([255, 238, 210], crit ? .22 : .09); }
  if (o.brilho) { ambFaisca(cx, cy, { n: Math.round(9 * o.brilho * (crit ? 2 : 1)), v: 230, g: 160, vida: 1.1, r: 1.3, cor: o.cor || [255, 240, 205], trilha: true, pisca: 1 }); f(o.cor || [255, 240, 205], .08 * o.brilho); }
  if (o.sangra) ambSangue(cx, cy, dir, crit, cls === 'garras' ? 'corte' : cls === 'presas' ? 'perfura' : cls);
}
/* Flecha: um reflexo de ponta que cruza a cena em arco suave e vai encolhendo com a distância */
function ambFlecha(o) {
  const w = AMB.w, h = AMB.h, R = Math.random, fur = !!o.furtivo, ini = !!o.inimigo, mag = !!o.magico;
  const sx = ini ? w * (o.xo !== undefined ? o.xo : .5) : w * (.5 + (R() - .5) * .06), sy = ini ? h * .34 : h * .98;
  let tx = w * (o.xr !== undefined ? o.xr : .5) + (R() - .5) * w * .02, ty = ini ? h * .64 + (R() - .5) * h * .03 : h * .38 + (R() - .5) * h * .03, dur = fur ? .95 : mag ? .55 : .32;
  const des = o.lente && !o.acerto ? 'lente' : o.acerto ? 'acerto' : o.parada ? 'parada' : o.parede ? 'parede' : 'longe', lado = R() < .5 ? -1 : 1;
  if (des === 'parede') { tx = w * (.5 + lado * (.3 + R() * .14)); ty = ini ? h * (.5 + R() * .2) : h * (.28 + R() * .2); }
  if (des === 'longe') { const ddx = tx - sx, ddy = ty - sy; tx = tx + ddx * .35 + lado * w * .12; ty = ini ? ty + ddy * .5 + h * .08 : ty - h * .2; dur *= 1.35; }
  const dx = tx - sx, dy = ty - sy, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
  /* contra um aliado o projétil passa pelo lado da cena, em arco aberto */
  const curv = des === 'lente' ? (R() < .5 ? 1 : -1) * .2 : o.lado ? (tx < w / 2 ? -1 : 1) * (Math.abs(nx) > .01 ? Math.sign(nx) : 1) * .22 : (R() < .5 ? 1 : -1) * (fur ? .04 : .02);
  AMB.fle.push({ t0: AMB.t, sx, sy, tx, ty, len, nx, ny, curv, dur, fur, des, ini, mag, cresce: ini, gelo: !!o.gelo, crit: !!o.crit, sangra: !!o.sangra, xr: o.xr, ang: Math.atan2(dy, dx), cor: o.cor, tam: o.tam || 1 });
  if (mag && o.gelo) { const cc = o.cor || [150, 225, 255]; ambFaisca(sx, sy - 6, { n: 20, v: 150, g: 220, vida: 1, r: 1.5, cor: [215, 242, 255], trilha: true, ang: -Math.PI / 2, abre: 2.6 }); ambFaisca(sx, sy, { n: 14, v: 60, arr: 30, vida: 1.5, r: 1.4, cor: cc, pisca: 1, flare: true }); ambFaisca(sx, sy, { n: 3, v: 30, arr: 20, vida: 1.3, r: 9, cor: [170, 205, 225], fumaca: true }); AMB.gol.push({ t0: AMB.t, cls: 'impacto', fraco: true, x: sx, y: sy - 10, ang: 0, tam: .7, cor: cc, brilho: 1, cr: [], crit: false }); AMB.flashCor = cc; AMB.flash = Math.max(AMB.flash, ambSuave() ? .03 : .12); }
  else if (mag) { const cc = o.cor || [255, 228, 150]; ambFaisca(sx, sy, { n: 22, v: 110, g: -20, vida: 1.1, r: 1.5, cor: cc, pisca: 1, flare: true }); AMB.gol.push({ t0: AMB.t, cls: 'impacto', fraco: true, x: sx, y: sy, ang: 0, tam: .55, cor: cc, brilho: 1, cr: [], crit: false }); AMB.flashCor = cc; AMB.flash = Math.max(AMB.flash, ambSuave() ? .03 : .1); }
}
function ambFlechaFim(F) {
  const R = Math.random, w = AMB.w, h = AMB.h;
  if (F.des === 'acerto' && F.gelo) {
    const ice = F.cor || [150, 225, 255];
    ambGolpe(F.crit, { cls: 'impacto', tam: .85, cor: ice, brilho: 1, xr: F.xr, baixo: false, dir: F.ang, faisca: false });
    AMB.gol.push({ t0: AMB.t, cls: 'perfura', x: F.tx, y: F.ty, ang: F.ang, tam: 1, cor: [200, 238, 255], crit: false, L: Math.min(w, h) * .22, esp: 1, cr: [] });   // estrela de gelo
    ambFaisca(F.tx, F.ty, { n: 22, v: 270, g: 520, vida: 1, r: 1.7, cor: [215, 242, 255], trilha: true, abre: 6.28 });   // estilhaços
    ambFaisca(F.tx, F.ty, { n: 12, v: 80, arr: 25, vida: 1.8, r: 1.3, cor: ice, pisca: 1, flare: true }); ambFaisca(F.tx, F.ty, { n: 4, v: 40, arr: 15, vida: 1.6, r: 10, cor: [170, 205, 225], fumaca: true });
  }
  else if (F.des === 'acerto' && F.mag) { ambGolpe(F.crit, { cls: 'impacto', tam: .9 * (F.crit ? 1.3 : 1), cor: F.cor, brilho: 1, xr: F.xr, baixo: true, dir: F.ang, faisca: false }); ambFaisca(F.tx, F.ty, { n: 26, v: 200, g: 60, vida: 1.3, r: 1.5, cor: F.cor || [255, 228, 150], pisca: 1, flare: true }); }
  else if (F.des === 'acerto') ambGolpe(F.crit, { cls: 'perfura', tam: .75 * (F.crit ? 1.3 : 1), xr: F.xr, baixo: !!F.ini, dir: F.ang, sangra: F.sangra, faisca: false });
  else if (F.des === 'lente') { AMB.gol.push({ t0: AMB.t, cls: 'lente', x: F.tx, y: F.ty, ang: F.ang, cor: F.cor || (F.mag ? [255, 228, 150] : null), fase: 3, cr: [] }); ambFaisca(F.tx, F.ty, { n: 14, v: 160, arr: 160, vida: .9, r: 1.3, cor: F.cor || [255, 235, 190], pisca: 1 }); }
  else if (F.des === 'parede') { ambFaisca(F.tx, F.ty, { n: 12, v: 240, g: 450, vida: .8, r: 1.2, cor: [255, 225, 160], trilha: true, abre: 2.4, ang: -Math.PI / 2 }); ambFaisca(F.tx, F.ty, { n: 4, v: 40, g: 60, vida: 1.1, r: 4, cor: [140, 136, 130], fumaca: true }); AMB.gol.push({ t0: AMB.t, cls: 'impacto', fraco: true, x: F.tx, y: F.ty, ang: 0, tam: .5, cr: [], crit: false }); }
  else if (F.des === 'parada') {
    AMB.gol.push({ t0: AMB.t, cls: 'defesa', ang: F.ini ? -Math.PI / 2 : Math.PI / 2, x: F.tx, y: F.ty, tam: .9, cr: [] }); ambFaisca(F.tx, F.ty, { n: 14, v: 300, g: 450, vida: .9, r: 1.4, cor: [255, 210, 130], trilha: true });
    const ex = F.tx + (R() - .5) * w * .5, ey = F.ty - h * (.05 + R() * .12), dx = ex - F.tx, dy = ey - F.ty, len = Math.hypot(dx, dy) || 1;
    AMB.fle.push({ t0: AMB.t, sx: F.tx, sy: F.ty, tx: ex, ty: ey, len, nx: -dy / len, ny: dx / len, curv: .1, dur: .3, fur: false, des: 'longe', crit: false, ang: Math.atan2(dy, dx), cor: F.cor, rebote: true });
  }
}
function ambSangue(x, y, dir, crit, cls) {
  const R = Math.random, K = crit ? 1.6 : 1, ca = Math.cos(dir), sa = Math.sin(dir), cor = () => [170 + Math.floor(R() * 70), 14 + Math.floor(R() * 24), 18 + Math.floor(R() * 20)];
  const P = (px, py, ang, v, r, o) => ambFaisca(px, py, Object.assign({ n: 1, ang, v, g: 900, vida: .9 + R() * .4, r, cor: cor(), trilha: true, sangue: true }, o || {}));
  if (cls === 'impacto' || cls === 'cajado' || cls === 'soco') {   // pancada: leque curto e fino em todas as direções, partindo do ponto de contato
    for (let i = 0; i < Math.round(15 * K); i++) P(x, y, R() * 6.2832, 90 + R() * 340, .6 + R() * .8);
  } else if (cls === 'perfura') {   // lâmina que sai: jato fino de volta pelo caminho da entrada, mais um respingo lateral
    for (let i = 0; i < Math.round(8 * K); i++) P(x, y, dir + Math.PI + (R() - .5) * .3, 320 + R() * 400, .6 + R() * .7);
    for (let i = 0; i < Math.round(5 * K); i++) P(x, y, dir + Math.PI + (R() < .5 ? -1 : 1) * (.6 + R() * .7), 100 + R() * 160, .6 + R() * .6);
  } else {   // corte: as gotas nascem ao longo da linha do talho e são lançadas no sentido do golpe, abrindo para os lados (o arco)
    const arco = R() < .55;
    for (let i = 0; i < Math.round((arco ? 26 : 13) * K); i++) { const t = (R() - .5) * 150, lado = R() < .5 ? -1 : 1; P(x + ca * t, y + sa * t, dir + (arco ? lado * (.1 + R() * .55) : (R() - .5) * .22), (arco ? 180 : 420) + R() * (arco ? 380 : 380), .6 + R() * .8); }
  }
  for (let i = 0; i < 3; i++) P(x + (R() - .5) * 40, y, Math.PI / 2 + (R() - .5) * 1.2, 20 + R() * 70, 1.5 + R() * 1.1, { trilha: false, vida: 1.4 });   // gotas grossas que pingam
  ambFaisca(x, y, { n: 2, v: 36, g: -10, vida: .9, r: 8, cor: [110, 8, 12], fumaca: true });
}
/* Eventos do jogo: faíscas de arma, magia, pederneira, dano. */
/* ---- log de combate em sincronia com as animações ---- */
const logPend = () => { const n = performance.now(); return S && S.log ? S.log.filter(l => l.t && l.t > n && l.t < n + 20000) : []; };
const logPendente = () => logPend().length > 0;
function logPular() { if (S && S.log) S.log.forEach(l => { l.t = 0; }); AMB.impactT = 0; AMB.lastLog = 0; clearTimeout(AMB.logTm); render(); }
LOGT = () => { if (!AMB.on) return 0; const t = Math.max(AMB.lastLog || 0, AMB.impactT || 0); AMB.lastLog = t; return t > performance.now() ? t : 0; };
const AMB_IMP = { mordeAranha: .64, teia: .95, cuspe: 1.05, queda: .4, golpe: .12, critico: .12, erro: .15, golpeInimigo: .12, clash: .1, magia: .3, lente: .35 };
const AMB_SEQ = { mordeAranha: 1.35, teia: 1.75, cuspe: 1.6, aranhaSalta: .95, aranhaSobe: .85, teiaFogo: .95, queda: .8, engolfa: 1.0, gelFim: .6, acido: .55, lente: .75, tochaChao: .7, golpe: .6, critico: .75, erro: .5, golpeInimigo: .7, clash: .45, magia: .7, flecha: .6, tiro: .6 };
function ambEvento(nome, o) {
  if (!AMB.on) return;
  const w = AMB.w, h = AMB.h, f = (cor, k) => { AMB.flashCor = cor; AMB.flash = Math.max(AMB.flash, ambSuave() ? k * .3 : k); };
  /* ordem de iniciativa: o jogo resolve a rodada na ordem certa, então as animações de golpe entram numa fila e tocam uma após a outra (golpe duplo = mesmo bloco) */
  if ((AMB_SEQ[nome] || nome === 'dano') && !(o && o.seq)) {
    const now = performance.now(), oo = o || {}, atr = (oo.atraso || 0) * 1000; let t;
    if (nome === 'dano') { t = AMB.danoAt && AMB.danoAt >= now - 50 ? AMB.danoAt : now; AMB.danoAt = 0; }
    else {
      let start = Math.max(now, AMB.proxFx || 0); if (start - now > 6000) start = now + 6000;
      if (oo.mao === 'sec' && AMB.grpAt && now - AMB.grpWall < 1500) start = AMB.grpStart; else if (oo.mao === 'main') { AMB.grpStart = start; AMB.grpWall = now; AMB.grpAt = 1; }
      t = start + atr; AMB.proxFx = Math.max(AMB.proxFx || 0, t + (nome === 'flecha' && oo.furtivo ? 1.35 : (nome === 'tiro' || nome === 'flecha') && oo.magico ? .95 : AMB_SEQ[nome]) * 1000); if (nome === 'golpeInimigo') AMB.danoAt = t + 90;
    }
    if (nome !== 'dano' && (AMB.impactT || 0) <= now) { AMB.hpBase = HUDS ? HUDS() : null; AMB.hpBaseLine = S && S.log && S.log.length ? S.log[S.log.length - 1] : null; }   // estado da HUD antes deste conjunto de impactos
    if (nome !== 'dano') { const imp = nome === 'flecha' ? (oo.furtivo ? .95 : oo.magico ? .55 : .35) : nome === 'tiro' ? (oo.magico ? .55 : .35) : (AMB_IMP[nome] || .12); AMB.impactT = Math.max(AMB.impactT || 0, t + imp * 1000); }   // a linha do log sobre este golpe só aparece no impacto
    const oo2 = Object.assign({}, oo, { seq: 1, atraso: 0 }), dl = Math.max(0, t - now);
    if (dl < 8) ambEvento(nome, oo2); else setTimeout(() => ambEvento(nome, oo2), dl);
    return;
  }
  if (nome === 'golpe' || nome === 'critico') { const oo = Object.assign({ cls: 'corte' }, o || {}); if (oo.atraso > 0) setTimeout(() => { if (AMB.on) ambGolpe(nome === 'critico', oo); }, oo.atraso * 1000); else ambGolpe(nome === 'critico', oo); }
  else if (nome === 'golpeInimigo') { const oo = Object.assign({ cls: 'corte', inimigo: true }, o || {}); ambGolpe(!!oo.crit, oo); }
  else if (nome === 'erro') { const oo = o || {}; const go = () => { if (!AMB.on) return; const R = Math.random, baixo = !!oo.baixo, cls = oo.cls, cx = w * ((oo.xr !== undefined ? oo.xr : .5) + (R() - .5) * .06), cy = h * ((baixo ? .62 : .38) + (R() - .5) * .05), tam = oo.tam || 1;
      const fcls = ['perfura', 'corte', 'garras', 'presas', 'cajado'].includes(cls) ? cls : cls === 'impacto' || cls === 'soco' ? 'impacto' : 'vento';
      AMB.gol.push({ t0: AMB.t, cls: fcls, ang: oo.dir || 0, x: cx, y: cy, fraco: true, tam, esp: oo.esp || 1, cor: oo.cor, brilho: 0, sep: 20 * tam, L: Math.min(w, h) * (oo.curto ? .2 : .34) * tam, curv: R() < .5 ? 1 : -1, cf: oo.curto ? .24 : (oo.cf || .03), cr: [] });
      if (oo.parada) { AMB.gol.push({ t0: AMB.t + .05, cls: 'defesa', ang: baixo ? -Math.PI / 2 : Math.PI / 2, x: cx, y: cy, tam, escudo: !!oo.escudo, cr: [] }); }
      if (oo.faisca) { const lado = R() < .5 ? .18 : .82, px = oo.parada ? cx : w * (lado + (R() - .5) * .08), py = oo.parada ? cy : cy + (R() - .5) * h * .12; ambFaisca(px, py, { n: 11, v: 240, g: 460, vida: .8, r: 1.2, cor: [255, 225, 160], trilha: true, ang: oo.parada ? undefined : (R() < .5 ? -Math.PI / 2 : Math.PI / 2 + (lado < .5 ? .6 : -.6)), abre: 2.2 }); if (!oo.parada) ambFaisca(px, py, { n: 5, v: 50, g: 80, vida: 1.2, r: 3, cor: [140, 136, 130], fumaca: true }); f([255, 225, 170], .05); } };
    if (oo.atraso > 0) setTimeout(go, oo.atraso * 1000); else go(); }
  else if (nome === 'flecha') ambFlecha(o || {});
  else if (nome === 'tiro') ambFlecha(Object.assign({ inimigo: true }, o || {}));
  else if (nome === 'clash') { const oo = o || {}, cx = w * (oo.xr !== undefined ? oo.xr : .5), cy = h * (oo.baixo ? .62 : .38);
    AMB.gol.push({ t0: AMB.t, cls: 'defesa', ang: oo.baixo ? -Math.PI / 2 : Math.PI / 2, x: cx, y: cy, tam: oo.leve ? .7 : 1, escudo: !!oo.escudo, cr: [] });
    if (oo.faisca !== false) ambFaisca(cx, cy, { n: oo.leve ? 7 : 22, v: 340, g: 460, vida: 1.1, r: 1.5, cor: [255, 205, 120], trilha: true }); f([255, 225, 170], oo.leve ? .06 : .16); }
  else if (nome === 'engolfa') { const oo = o || {}, sx = w * (oo.xo !== undefined ? oo.xo : .5), px = w * .5, py = h * .62, sy = h * .34;
    AMB.gelOn = true; AMB.gelT0 = AMB.t; AMB.gelLanca = { t0: AMB.t, sx, sy, px, py };
    ambFaisca(px, py, { n: 26, v: 120, g: -40, vida: 1.6, r: 2.2, cor: [120, 255, 150], pisca: 1 }); f([90, 255, 140], .2); }
  else if (nome === 'gelFim') { AMB.gelOn = false; AMB.gelEstoura = { t0: AMB.t }; ambFaisca(w * .5, h * .6, { n: 46, v: 300, g: 520, vida: 1.2, r: 2.6, cor: [130, 255, 160], trilha: true }); f([110, 255, 150], .22); }
  else if (nome === 'acido') { ambFaisca(w * .5, h * .62, { n: 18, v: 90, g: -60, vida: 1.1, r: 1.8, cor: [150, 255, 120], pisca: 1 }); AMB.gelAcido = AMB.t; f([100, 255, 90], .16); }
  else if (['teia', 'cuspe', 'aranhaSalta', 'aranhaSobe', 'teiaFogo', 'queda', 'mordeAranha'].includes(nome)) {
    const oo = o || {}, X = k => w * (oo[k] !== undefined ? oo[k] : .5), tipo = { teia: 'teia', cuspe: 'cuspe', aranhaSalta: 'salta', aranhaSobe: 'sobe', teiaFogo: 'fogo', queda: 'queda', mordeAranha: 'mordida' }[nome], dur = { teia: 1.7, cuspe: 1.55, salta: .9, sobe: .8, fogo: .95, queda: .85, mordida: 1.3 }[tipo];
    AMB.gol.push({ t0: AMB.t, cls: 'aranha', tipo, dur, sx: X('xo'), tx: X('xr'), acerto: oo.acerto !== false, pcAlvo: !!oo.pc, crit: !!oo.crit, sangra: !!oo.sangra, tam: oo.tam || 1, alto: !!oo.alto, corte: !!oo.corte, fez: 0 }); }
  else if (nome === 'dano') { f([200, 30, 30], .22); ambFaisca(w * .5, h * .6, { n: 8, v: 120, g: 240, vida: .6, r: 1.3, cor: [190, 40, 36] }); }
  else if (nome === 'magia') {
    const id = o && o.id, cor = id === 'curar' || id === 'bencao' ? [255, 216, 124] : id === 'sono' || id === 'charme' ? [196, 150, 255] : id === 'escudo' ? [170, 210, 255] : id === 'runas' ? [120, 255, 190] : [150, 225, 255]; ambFaisca(w * (o && o.xr !== undefined ? o.xr : .5), h * (o && o.baixo === false ? .38 : .62), { n: 34, v: 150, g: -30, vida: 2.2, r: 1.7, cor, pisca: 1, esp: 160, espy: 80 }); f(cor, .16);
  }
  else if (nome === 'pederneira') {
    /* faíscas rápidas, brasas que ficam no ar e um clarão quente que tremula até apagar (ciclo completo, ~2,5 s) */
    ambFaisca(w * .5, h * .9, { n: 18, v: 230, g: 520, vida: 1.0, r: 1.2, cor: [255, 235, 170], trilha: true, ang: -Math.PI / 2, abre: 1.8 });
    ambFaisca(w * .5, h * .9, { n: 9, v: 60, arr: 40, vida: 2.3, r: 1.5, cor: [255, 170, 80], pisca: 1, esp: 90 });
    AMB.glint = { t0: AMB.t, dur: 2.5 }; f([255, 210, 130], .07);
  }
  else if (nome === 'acender') { AMB.pulso0 = AMB.t; AMB.fila = false; ambFaisca(w * .5, h * .9, { n: 14, v: 70, arr: 90, vida: 2.0, r: 1.6, cor: [255, 160, 70], pisca: 1, esp: 60 }); f([255, 170, 80], .18); }
  else if (nome === 'tochaChao') {   // tocha acesa lançada ao chão: arco com giro, pouso com faíscas (ou chiado e fumaça, se apagou)
    const xr = (o && o.xr !== undefined ? o.xr : .5) * w, ap = !!(o && o.apagou);
    AMB.tv = AMB.tv || []; AMB.tv.push({ t0: AMB.t, x0: w * .5, y0: h * .98, x1: xr, y1: h * .93, ap, dur: .5 });
    AMB.tvPouso = AMB.tvPouso || []; AMB.tvPouso.push({ t: AMB.t + .5, x: xr, y: h * .93, ap });
  }
  else if (nome === 'forcar') {
    const fe = !!(o && o.ferro);
    if (fe) { ambFaisca(w * .5, h * .55, { n: 26, v: 360, g: 500, vida: 1.1, r: 1.5, cor: [255, 222, 150], trilha: true }); ambFaisca(w * .5, h * .55, { n: 8, v: 90, g: 60, vida: 1.8, r: 1.6, cor: [255, 150, 70], pisca: 1 }); f([255, 225, 165], .2); }
    else { ambFaisca(w * .5, h * .55, { n: 9, v: 250, g: 420, vida: .9, r: 1.3, cor: [255, 205, 130], trilha: true }); ambFaisca(w * .5, h * .55, { n: 10, v: 170, g: 600, vida: 1.1, r: 1.8, cor: [150, 105, 62], trilha: true }); f([255, 215, 160], .1); }
  }
  else if (nome === 'lente') {
    const oo = o || {}, cx = w * ((oo.xr !== undefined ? oo.xr : .5) + (Math.random() - .5) * .04), cy = h * (.38 + (Math.random() - .5) * .04), go = () => { if (!AMB.on) return; AMB.gol.push({ t0: AMB.t, cls: 'lente', x: cx, y: cy, ang: oo.dir || 0, cor: oo.cor, fase: oo.fase || 2, cr: [] }); ambFaisca(cx, cy, { n: 16, v: 180, arr: 170, vida: .9, r: 1.3, cor: oo.cor || [255, 235, 190], pisca: 1 }); f([255, 225, 170], .06); };
    if (oo.atraso > 0) setTimeout(go, oo.atraso * 1000); else go();
  }
  else if (nome === 'conjurar') {
    const oo = o || {};
    if (!oo.fim) AMB.conj = { t0: AMB.t, xr: oo.xr !== undefined ? oo.xr : .5 };
    else { const c = AMB.conj, dl = oo.falhou ? 0 : Math.max(0, (AMB.proxFx || 0) - performance.now() - 450);
      if (c) c.fimPend = true;
      setTimeout(() => { if (!AMB.on) return; if (c && AMB.conj === c) AMB.conj = null; if (c) ambFaisca(w * c.xr, h * .34, { n: oo.falhou ? 26 : 16, v: oo.falhou ? 190 : 130, g: oo.falhou ? 120 : 0, vida: 1.2, r: 1.5, cor: [255, 228, 150], pisca: 1, flare: true }); }, dl); }
  }
  else if (nome === 'pulsoDivino' && o && (o.falha || o.nova)) {
    if (o.falha) { AMB.falhaT = AMB.t; AMB.clarao = { t0: AMB.t, dur: .5, k: .16 }; ambFaisca(w * .5, h * .36, { n: 12, v: 90, g: 160, vida: 1.2, r: 1.2, cor: [255, 235, 180], pisca: 4 }); f([255, 244, 215], .07); }
    else { AMB.onda = AMB.t; AMB.clarao = { t0: AMB.t, dur: 2.2, k: .55 }; ambFaisca(w * .5, h * .36, { n: 30, v: 200, vida: 2.4, r: 1.7, cor: [255, 236, 190], pisca: 2, flare: true }); f([255, 244, 215], .3); }
  }
  else if (nome === 'pulsoDivino') {
    if (o && o.dupla && !o.seq2) { AMB.falhaT = AMB.t; setTimeout(() => ambEvento('pulsoDivino', Object.assign({}, o, { seq2: 1 })), 1100); return; }
    /* pulso do Fragmento de Deus: clarão branco-dourado, ondas de choque com refração e partículas que sobem */
    const ceg = !!(o && o.cegou); AMB.onda = AMB.t; AMB.clarao = { t0: AMB.t, dur: ceg ? 6 : 2.4, k: ceg ? 1 : .4 };
    ambFaisca(w * .5, h * .36, { n: ceg ? 46 : 18, v: 230, vida: 2.8, r: 1.8, cor: [255, 240, 200], pisca: 2, flare: true }); f([255, 248, 226], ceg ? .6 : .22);
  }
  else if (nome === 'raio') AMB.proxRaio = 0;
}
function ambQuadro(ts) {
  if (!AMB.on) return;
  AMB.raf = requestAnimationFrame(ambQuadro);
  if (document.hidden) { AMB.last = ts; return; }
  const dt = Math.min(.1, AMB.last ? (ts - AMB.last) / 1000 : .016); AMB.last = ts; AMB.t += dt;
  ambAjusta(); ambDesenha(dt);
}
/* Lente gravitacional do Fragmento: a luz do ataque é capturada, espiralada e engolida pelo núcleo escuro; o anel de Einstein amplia e entorta o fundo */
/* ---- Tecelã das Sombras: silhueta, teia, cuspe, quelíceras ---- */
const ambEase = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
function ambAranha(x, cx, cy, s, tt, a) {
  x.save(); x.globalCompositeOperation = 'source-over'; x.strokeStyle = 'rgba(8,8,12,' + a.toFixed(3) + ')'; x.fillStyle = 'rgba(10,10,14,' + a.toFixed(3) + ')'; x.lineCap = 'round'; x.lineWidth = Math.max(1, 1.7 * s);
  for (let sd = -1; sd <= 1; sd += 2) for (let i = 0; i < 4; i++) {
    const hx = cx + sd * 4 * s, hy = cy - 8 * s + i * 2.2 * s, kx = cx + sd * (17 + i * 3) * s, ky = cy - 17 * s + i * 7 * s - 6 * s * Math.abs(Math.sin(tt * 11 + i * 1.3)), fx_ = cx + sd * (28 + i * 4) * s, fy = cy + (i - 1.4) * 10 * s + 6 * s * Math.sin(tt * 11 + i);
    x.beginPath(); x.moveTo(hx, hy); x.lineTo(kx, ky); x.lineTo(fx_, fy); x.stroke(); }
  x.beginPath(); x.ellipse(cx, cy + 5 * s, 9 * s, 12 * s, 0, 0, 6.283); x.fill(); x.beginPath(); x.ellipse(cx, cy - 8 * s, 5.5 * s, 6.5 * s, 0, 0, 6.283); x.fill();
  x.fillStyle = 'rgba(200,40,40,' + (.7 * a).toFixed(3) + ')'; for (const sd of [-1, 1]) { x.beginPath(); x.arc(cx + sd * 2.2 * s, cy - 12 * s, Math.max(.6, .9 * s), 0, 6.283); x.fill(); }
  x.restore();
}
function ambRede(x, cx, cy, R, a, cor, sag) {
  x.save(); x.globalCompositeOperation = 'lighter'; x.lineCap = 'round'; const n = 9, c = cor || [225, 235, 245];
  for (let k = 0; k < n; k++) { const an = k / n * 6.283 + .2; x.strokeStyle = 'rgba(' + c.join(',') + ',' + Math.min(1, .95 * a).toFixed(3) + ')'; x.lineWidth = 2.2; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(an) * R, cy + Math.sin(an) * R * .8); x.stroke(); }
  for (let r = 1; r <= 4; r++) { const rr = R * r / 4; x.strokeStyle = 'rgba(' + c.join(',') + ',' + Math.min(1, .75 * a).toFixed(3) + ')'; x.lineWidth = 1.7; x.beginPath();
    for (let k = 0; k <= n; k++) { const an = k / n * 6.283 + .2, an2 = (k - .5) / n * 6.283 + .2, px = cx + Math.cos(an) * rr, py = cy + Math.sin(an) * rr * .8; if (k === 0) x.moveTo(px, py); else x.quadraticCurveTo(cx + Math.cos(an2) * rr * (1 - (sag || .1)), cy + Math.sin(an2) * rr * .8 * (1 - (sag || .1)) + rr * .05, px, py); } x.stroke(); }
  x.restore();
}
/* quelícera: presa curva e afilada que desce, abre e se fecha */
function ambPresa(x, cx, cy, side, gap, len, wid, a, bico) {
  x.strokeStyle = 'rgba(255,245,215,' + (a * .16).toFixed(3) + ')'; x.lineWidth = wid * 2.6; x.beginPath(); x.moveTo(cx + side * (gap + 18), cy - len); x.quadraticCurveTo(cx + side * (gap + 34), cy - len * .45, cx + side * gap, cy); x.stroke();
  const bx = cx + side * (gap + 18), by = cy - len, kx = cx + side * (gap + 34), ky = cy - len * .45, tx = cx + side * gap, ty = cy, N = 16;
  let pa = [bx, by];
  for (let k = 1; k <= N; k++) { const t = k / N, u_ = 1 - t, px = u_ * u_ * bx + 2 * u_ * t * kx + t * t * tx, py = u_ * u_ * by + 2 * u_ * t * ky + t * t * ty, wd = wid * (1 - t * .92) + .8;
    x.strokeStyle = 'rgba(240,232,210,' + a.toFixed(3) + ')'; x.lineWidth = wd; x.beginPath(); x.moveTo(pa[0], pa[1]); x.lineTo(px, py); x.stroke();
    x.strokeStyle = 'rgba(255,250,235,' + (a * .55).toFixed(3) + ')'; x.lineWidth = Math.max(.6, wd * .3); x.beginPath(); x.moveTo(pa[0] - side * wd * .15, pa[1]); x.lineTo(px - side * wd * .15, py); x.stroke(); pa = [px, py]; }
  if (bico > 0) { const rr = 1.5 + 4 * bico; const g = x.createRadialGradient(tx, ty + rr, 0, tx, ty + rr, rr * 3); g.addColorStop(0, 'rgba(210,255,110,' + (.85 * a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(120,230,60,0)'); x.fillStyle = g; x.fillRect(tx - rr * 3, ty - rr * 2, rr * 6, rr * 6);
    x.fillStyle = 'rgba(200,255,120,' + (.9 * a).toFixed(3) + ')'; x.beginPath(); x.ellipse(tx, ty + rr * .9, rr * .6, rr, 0, 0, 6.283); x.fill(); }
}
function ambAranhaFx(x, G, u, q, w, h) {
  const tp = G.tipo, T = AMB.t, f = (cor, k) => { AMB.flashCor = cor; AMB.flash = Math.max(AMB.flash, ambSuave() ? k * .3 : k); };
  x.save(); x.globalCompositeOperation = 'lighter';
  if (tp === 'salta' || tp === 'sobe') {
    const e = ambEase(tp === 'salta' ? u * 1.15 : 1 - u), cx = G.sx + (w * .5 - G.sx) * e * .5, cy = -40 + (h * .5 + 40) * e, a = tp === 'salta' ? Math.min(1, u * 5) : Math.min(1, (1 - u) * 5);
    x.strokeStyle = 'rgba(230,238,248,' + (.7 * a).toFixed(3) + ')'; x.lineWidth = 1.4; x.beginPath(); x.moveTo(G.sx, 0); x.lineTo(cx, cy - 12); x.stroke();
    ambAranha(x, cx, cy, 1.1 + e * .5, T, a);
    if (tp === 'salta' && !G.fez && u > .86) { G.fez = 1; ambFaisca(cx, cy + 20, { n: 6, v: 70, g: 200, vida: .5, r: 1.4, cor: [200, 190, 170] }); }
  } else if (tp === 'teia') {
    const sx = G.sx, sy = h * .16, tx = G.tx, ty = h * .7;
    if (q < .6) { const p = q / .6, gl = x.createRadialGradient(sx, sy, 0, sx, sy, 8 + 26 * p); gl.addColorStop(0, 'rgba(235,242,255,' + (.7 * p).toFixed(3) + ')'); gl.addColorStop(1, 'rgba(200,215,235,0)'); x.fillStyle = gl; x.fillRect(sx - 40, sy - 40, 80, 80);
      x.strokeStyle = 'rgba(235,240,250,' + (.6 * p).toFixed(3) + ')'; x.lineWidth = 1.1; for (let k = 0; k < 6; k++) { const L = (12 + k * 4) * p; x.beginPath(); x.moveTo(sx + (k - 2.5) * 2, sy); for (let j = 1; j <= 6; j++) x.lineTo(sx + (k - 2.5) * 2 + Math.sin(T * 18 + k + j) * 3, sy + L * j / 6); x.stroke(); } }
    else if (q < .95) { const p = (q - .6) / .35, e = ambEase(p), hx = sx + (tx - sx) * e, hy = sy + (ty - sy) * e - Math.sin(Math.PI * e) * 48;
      x.strokeStyle = 'rgba(230,238,250,.8)'; x.lineWidth = 2; x.beginPath(); for (let j = 0; j <= 20; j++) { const ee = e * j / 20, px = sx + (tx - sx) * ee, py = sy + (ty - sy) * ee - Math.sin(Math.PI * ee) * 48; j ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke();
      x.fillStyle = 'rgba(245,250,255,.95)'; x.beginPath(); x.arc(hx, hy, 5, 0, 6.283); x.fill(); }
    else { const p = (q - .95) / .35, R = 12 + 104 * ambEase(p), fim = G.acerto ? 1 : Math.max(0, 1 - Math.max(0, q - 1.35) / .35);
      if (!G.fez) { G.fez = 1; if (G.acerto && G.pcAlvo) AMB.teiaOn = true; ambFaisca(tx, ty, { n: 10, v: 60, g: 30, vida: .6, r: 1.3, cor: [225, 235, 245] }); }
      ambRede(x, tx, G.acerto ? ty : h * .5, R, fim * (G.acerto ? .9 : .8), null, .1 + .1 * Math.sin(T * 7)); }
  } else if (tp === 'cuspe') {
    const sx = G.sx, sy = h * .17, tx = G.tx, ty = h * .68;
    if (q < .7) { const p = q / .7, rr = 4 + 11 * p, gl = x.createRadialGradient(sx, sy + 8, 0, sx, sy + 8, rr * 2.4); gl.addColorStop(0, 'rgba(215,255,110,' + (.8 * p).toFixed(3) + ')'); gl.addColorStop(1, 'rgba(120,230,60,0)'); x.fillStyle = gl; x.fillRect(sx - rr * 3, sy - rr * 2, rr * 6, rr * 6);
      x.fillStyle = 'rgba(205,255,120,' + (.85 * p).toFixed(3) + ')'; x.beginPath(); x.moveTo(sx, sy + rr * 2.2 * (1 + .3 * p)); x.quadraticCurveTo(sx + rr, sy + rr * .9, sx, sy); x.quadraticCurveTo(sx - rr, sy + rr * .9, sx, sy + rr * 2.2 * (1 + .3 * p)); x.fill();
      if (p > .75) { x.fillStyle = 'rgba(190,255,100,.8)'; const dy = (p - .75) / .25 * 22; x.beginPath(); x.arc(sx, sy + rr * 2.6 + dy, 1.8, 0, 6.283); x.fill(); } }
    else if (q < 1.05) { const p = (q - .7) / .35, pos = e_ => [sx + (tx - sx) * e_, sy + (ty - sy) * e_ - Math.sin(Math.PI * e_) * 70];
      for (let k = 6; k >= 0; k--) { const pp = pos(Math.max(0, p - k * .045)), al = (1 - k / 7) * .8; x.fillStyle = 'rgba(190,255,100,' + al.toFixed(3) + ')'; x.beginPath(); x.arc(pp[0], pp[1], Math.max(1, 6 - k * .7), 0, 6.283); x.fill(); } }
    else { const p = (q - 1.05) / .45;
      if (!G.fez) { G.fez = 1; const yy = G.acerto ? ty : h * .8; ambFaisca(tx, yy, { n: 20, v: 150, g: 360, vida: .8, r: 1.8, cor: [185, 255, 90], ang: -Math.PI / 2, abre: 2.6 }); ambFaisca(tx, yy, { n: 8, v: 40, g: -50, vida: 1.2, r: 1.5, cor: [200, 255, 140] }); if (G.acerto) f([150, 255, 90], .16); }
      const yy = G.acerto ? ty : h * .8, a = 1 - p; x.strokeStyle = 'rgba(180,255,90,' + (.7 * a).toFixed(3) + ')'; x.lineWidth = 3 * (1 - p) + .5; x.beginPath(); x.ellipse(tx, yy, 14 + 60 * p, (14 + 60 * p) * .4, 0, 0, 6.283); x.stroke(); }
  } else if (tp === 'mordida') {
    const cx = G.tx, cy = h * .66, tam = G.tam, K = G.crit ? 1.35 : 1;
    const wind = .62, snap = .72;
    let gap, ty, a = 1, bico = 0;
    if (q < wind) { const p = q / wind, e = ambEase(p); gap = (58 - 16 * e) * tam * K; ty = cy - (1 - e) * 70 + Math.sin(T * 40) * 1.2 * p; bico = p; a = Math.min(1, q * 6); }
    else if (q < snap) { const p = (q - wind) / (snap - wind); gap = (42 - (G.acerto ? 38 : 30) * p) * tam * K; ty = cy + 8 * p; bico = 1; }
    else { const p = (q - snap) / (G.dur - snap); gap = (G.acerto ? 4 : 12) * tam * K; ty = cy + 8 - 90 * Math.max(0, p - .35) / .65; a = 1 - Math.max(0, p - .4) / .6; bico = 1 - p; }
    if (q >= snap && !G.fez) { G.fez = 1; if (G.acerto) { if (G.sangra) ambFaisca(cx, cy + 12, { n: 16 + (G.crit ? 12 : 0), v: 160, g: 420, vida: .9, r: 2, cor: [190, 15, 20], ang: Math.PI / 2, abre: 2.2 }); ambFaisca(cx, cy + 6, { n: 10, v: 60, g: 260, vida: 1.0, r: 1.6, cor: [200, 255, 110], ang: Math.PI / 2, abre: 1.5 }); if (G.sangra) f(G.crit ? [150, 10, 10] : [120, 10, 10], .22); } else ambFaisca(cx, cy + 6, { n: 6, v: 120, g: 0, vida: .25, r: 1.2, cor: [255, 255, 245] }); }
    for (const sd of [-1, 1]) ambPresa(x, cx, ty, sd, gap, (190 + 20 * K) * tam, 15 * tam * K, a, bico);
    if (q >= snap && G.acerto) { const p = (q - snap) / (G.dur - snap); x.fillStyle = 'rgba(190,255,100,' + (.7 * (1 - p)).toFixed(3) + ')'; for (let k = 0; k < 3; k++) { x.beginPath(); x.arc(cx + (k - 1) * 9, cy + 14 + p * (40 + k * 12), 2, 0, 6.283); x.fill(); } }
  } else if (tp === 'fogo') {
    const y0 = G.alto ? h * .1 : h * .7, cx = G.tx, R = G.alto ? 150 : 110;
    if (G.corte) { x.strokeStyle = 'rgba(255,255,255,' + (.9 * (1 - u)).toFixed(3) + ')'; x.lineWidth = 4 * (1 - u) + 1; x.beginPath(); x.moveTo(cx - R * .7, y0 - 30 + 60 * u); x.lineTo(cx + R * .7, y0 + 30 - 60 * u * .2); x.stroke(); ambRede(x, cx, y0, R * (1 - u * .5), 1 - u, null, .1); }
    else {
      const a = 1 - Math.max(0, u - .55) / .45; ambRede(x, cx, y0, R, a, [255, 150, 50], .12);
      for (let k = 0; k < 14; k++) { const ang = k / 14 * 6.283 + T, rr = R * (.2 + .8 * ((k * .37 + u * 1.3) % 1)), px = cx + Math.cos(ang) * rr, py = y0 + Math.sin(ang) * rr * .8 - 8, fr = 10 + 8 * Math.sin(T * 20 + k), g = x.createRadialGradient(px, py, 0, px, py, fr); g.addColorStop(0, 'rgba(255,220,120,' + (.7 * a).toFixed(3) + ')'); g.addColorStop(.5, 'rgba(255,120,30,' + (.4 * a).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = g; x.fillRect(px - fr, py - fr, fr * 2, fr * 2); }
      if (!G.fez) { G.fez = 1; ambFaisca(cx, y0, { n: 26, v: 130, g: 340, vida: 1.1, r: 1.7, cor: [255, 170, 60], esp: R, espy: 20 }); f([255, 150, 60], .18); AMB.teiaOn = false; }
    }
  } else if (tp === 'queda') {
    const cx = G.tx, fall = .38;
    if (q < fall) { const e = Math.pow(q / fall, 2), cy = -40 + (h * .55 + 40) * e; x.strokeStyle = 'rgba(230,238,248,' + (.5 * (1 - e)).toFixed(3) + ')'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(cx, 0); x.lineTo(cx, cy - 10); x.stroke(); ambAranha(x, cx, cy, 1.5, T * 2.2, 1); }
    else { const p = (q - fall) / (G.dur - fall);
      if (!G.fez) { G.fez = 1; ambFaisca(cx, h * .58, { n: 24, v: 190, g: 250, vida: .8, r: 2, cor: [190, 175, 150], ang: -Math.PI / 2, abre: 3 }); f([190, 170, 140], .2); }
      x.strokeStyle = 'rgba(200,185,160,' + (.6 * (1 - p)).toFixed(3) + ')'; x.lineWidth = 4 * (1 - p) + 1; x.beginPath(); x.ellipse(cx, h * .58, 20 + 110 * p, (20 + 110 * p) * .3, 0, 0, 6.283); x.stroke();
      ambAranha(x, cx, h * .58 + 8, 1.5, T * 3, Math.max(0, .9 - p * .8)); }
  }
  x.restore();
}
function ambLente(x, G, u, A, w, h) {
  const R = Math.min(w, h) * (G.fase === 3 ? .15 : .12), env = Math.sin(Math.PI * Math.min(1, u)), cx = G.x, cy = G.y, dpr = AMB.dpr, cc = (G.cor || [255, 232, 170]).join(',');
  const rout = R * 1.55 * (1 + .25 * env), rin = R * .42, ang = (G.ang || 0) + Math.PI;
  x.save(); x.globalCompositeOperation = 'source-over';
  x.save(); x.beginPath(); x.arc(cx, cy, rout, 0, 6.2832); x.arc(cx, cy, rin, 0, 6.2832, true); x.clip('evenodd'); const mag = 1.15 + .55 * env, sr = rout / mag;
  try { x.drawImage(AMB.cv, (cx - sr) * dpr, (cy - sr) * dpr, sr * 2 * dpr, sr * 2 * dpr, cx - rout, cy - rout, rout * 2, rout * 2); } catch (e) { /* ignora */ }
  x.restore();
  let g = x.createRadialGradient(cx, cy, 0, cx, cy, rin * 1.25); g.addColorStop(0, 'rgba(0,0,6,' + (.9 * env).toFixed(3) + ')'); g.addColorStop(.7, 'rgba(8,4,20,' + (.65 * env).toFixed(3) + ')'); g.addColorStop(1, 'rgba(8,4,20,0)'); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, rin * 1.25, 0, 6.2832); x.fill();
  x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
  const head = Math.min(1, A / .55), tail = Math.max(0, (A - .35) / .7), cols = ['255,110,140', '150,255,170', '120,160,255', cc];
  for (let c = 0; c < 4; c++) for (let k = 0; k < 5; k++) {
    const a0 = ang + k * 1.2566, esc_ = 1 + (c < 3 ? c * .035 : 0), N = 26;
    for (let n = 0; n < N; n++) { const p0 = n / N, p1 = (n + 1) / N; if (p1 > head || p0 < tail) continue; const pt = p => { const r = (rout * 1.45 * (1 - p) + rin * .8 * p) * esc_, th = a0 + p * p * 3.4 + p * .6; return [cx + Math.cos(th) * r, cy + Math.sin(th) * r * .92]; }, a = pt(p0), b = pt(p1), al = (.12 + .5 * p1) * (1 - tail) * (c === 3 ? 1.1 : .6) * Math.min(1, env * 1.6 + .2);
      x.strokeStyle = 'rgba(' + cols[c] + ',' + al.toFixed(3) + ')'; x.lineWidth = c === 3 ? 1.8 + 2.2 * p1 : 1.2; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); } }
  for (let c = 0; c < 4; c++) { x.strokeStyle = 'rgba(' + cols[c] + ',' + ((c === 3 ? .75 : .4) * env).toFixed(3) + ')'; x.lineWidth = c === 3 ? 1.6 : 1.1; x.beginPath(); x.arc(cx, cy, R * (1 + .045 * c) * (1 + .05 * Math.sin(A * 9)), 0, 6.2832); x.stroke(); }
  x.restore();
}
function ambDesenha(dt) {
  const x = AMB.cx, w = AMB.w, h = AMB.h, T = AMB.t, al = AMB.alvo, cu = AMB.cur; if (!al) return;
  const kN = 1 - Math.exp(-dt / 1.2), kC = 1 - Math.exp(-dt / 1.9);
  if (!AMB.ini) { AMB.ini = true; Object.assign(cu, { c0: al.c0.slice(), c1: al.c1.slice(), reg: al.reg.slice(), luzCor: al.luzCor.slice(), fl: [], fz: [] }); for (const k of ['chuva', 'neve', 'nevoa', 'vento', 'tempest', 'esc', 'cinza', 'estrelas', 'lua', 'aurora', 'luzF', 'tremor', 'resp', 'fag', 'escuro', 'dist', 'diaF', 'trov', 'pisc', 'cris', 'gelo', 'div', 'ofus']) cu[k] = al[k]; }
  for (const k of ['chuva', 'neve', 'nevoa', 'vento', 'tempest', 'esc', 'cinza', 'estrelas', 'lua', 'aurora', 'luzF', 'tremor', 'resp', 'fag', 'escuro', 'dist', 'diaF', 'trov', 'pisc', 'cris', 'gelo', 'div', 'ofus']) cu[k] = ambMix(cu[k], al[k], kN);
  for (let i = 0; i < 3; i++) { cu.c0[i] = ambMix(cu.c0[i], al.c0[i], kC); cu.c1[i] = ambMix(cu.c1[i], al.c1[i], kC); cu.luzCor[i] = ambMix(cu.luzCor[i], al.luzCor[i], kN); }
  for (let i = 0; i < 4; i++) cu.reg[i] = ambMix(cu.reg[i], al.reg[i], kC);
  if (al.tipo) cu.tipo = al.tipo; else if (cu.luzF < .02) cu.tipo = '';
  /* vento em rajadas: força e direção variam no tempo */
  const raj = 1 + .55 * Math.sin(T / 2.9) + .35 * Math.sin(T / 1.1 + 1.7), vento = cu.vento * raj * (AMB.dirS = AMB.dirS === undefined ? AMB.dir : ambMix(AMB.dirS, AMB.dir, kN));
  const cinzaMix = (c) => { const l = .3 * c[0] + .59 * c[1] + .11 * c[2]; return [0, 1, 2].map(i => Math.round(ambMix(c[i], l, Math.min(.85, cu.cinza)) * (1 - cu.esc))); };
  const a = cinzaMix(cu.c0), b = cinzaMix(cu.c1);
  const rk = cu.reg.map((v, i) => i < 3 ? Math.round(v) : Math.round(v * (1 - cu.esc * .6) * 100)).join(), kk = a + '|' + b + '|' + rk + '|' + AMB.cv.width + 'x' + AMB.cv.height;
  if (AMB.ceuK !== kk) { AMB.ceuK = kk; const oc = AMB.ceuC || (AMB.ceuC = document.createElement('canvas')); oc.width = AMB.cv.width; oc.height = AMB.cv.height; const ox = oc.getContext('2d'); ox.setTransform(AMB.dpr, 0, 0, AMB.dpr, 0, 0); let gg = ox.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, 'rgb(' + a + ')'); gg.addColorStop(1, 'rgb(' + b + ')'); ox.fillStyle = gg; ox.fillRect(0, 0, w, h);
    if (cu.reg[3] > .01) { const rc = cu.reg.slice(0, 3).map(Math.round).join(','), ra = cu.reg[3] * (1 - cu.esc * .6); gg = ox.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, 'rgba(' + rc + ',' + ra.toFixed(3) + ')'); gg.addColorStop(.5, 'rgba(' + rc + ',' + (cu.reg[3] * .25).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(' + rc + ',' + (ra * .7 / .6 * .6).toFixed(3) + ')'); ox.fillStyle = gg; ox.fillRect(0, 0, w, h); } }
  let g; x.globalCompositeOperation = 'source-over'; x.drawImage(AMB.ceuC, 0, 0, w, h);
  /* estrelas, lua, aurora */
  if (cu.estrelas > .02) {
    /* cintilação atmosférica: turbulência global lenta x ruído próprio de cada estrela (3 frequências), mais forte perto do horizonte; pulsos raros de brilho */
    const tb = .5 + .5 * (.5 + .5 * Math.sin(T * .37 + 1)) * (.7 + .3 * Math.sin(T * .91)), cores = ['255,249,232', '208,226,255', '255,226,196'];
    for (let ci = 0; ci < 3; ci++) {
      x.fillStyle = 'rgb(' + cores[ci] + ')';
      for (const s of AMB.estr) {
        if (s.c !== ci) continue;
        const loc = .7 + (s.y / h) * .9, sc = 1 + tb * loc * s.tz * .62 * (.3 * Math.sin(T * 3.9 * s.k + s.f1) + .2 * Math.sin(T * 9.8 + s.f2) + .12 * Math.sin(T * 21 * s.k + s.f3));
        if (T > s.n) { s.p = T; s.n = T + 3 + Math.random() * 15; }
        const boost = s.p > 0 ? Math.exp(-(T - s.p) * 8) * (.35 + s.m * .9) * s.tz : 0;
        const a = Math.min(1, cu.estrelas * ((.2 + s.m * .8) * Math.max(.15, sc) + boost));
        const jx = Math.sin(T * 12.1 + s.f2) * .22 * tb * s.tz, jy = Math.sin(T * 10.7 + s.f3) * .22 * tb * s.tz, r = s.r * (.9 + .1 * sc);
        x.globalAlpha = a; x.fillRect(s.x + jx, s.y + jy, r, r);
        if (s.m > .3 && s.tz > .4 && a > .5) { x.globalAlpha = a * .5; x.fillRect(s.x + jx - 2.5 * s.m - 1, s.y + jy + r / 2 - .25, 5 * s.m + 2 + r, .5); x.fillRect(s.x + jx + r / 2 - .25, s.y + jy - 2.5 * s.m - 1, .5, 5 * s.m + 2 + r); }
        if (s.m > .55) { x.globalAlpha = a * .22; const sp = ambSprite('halo'); x.drawImage(sp, s.x + jx - 7 * s.r + r / 2, s.y + jy - 7 * s.r + r / 2, 14 * s.r, 14 * s.r); }
      }
    }
    x.globalAlpha = 1;
  }
  if (cu.lua > .02) {
    const mx = w * .82 + Math.sin(T / 40) * 6, my = h * .15, pul = 1 + .03 * Math.sin(T / 3), L = cu.lua;
    x.globalCompositeOperation = 'lighter';
    let gg = x.createRadialGradient(mx, my, 4, mx, my, 170 * pul); gg.addColorStop(0, 'rgba(235,240,255,' + (.7 * L).toFixed(3) + ')'); gg.addColorStop(.22, 'rgba(205,218,245,' + (.22 * L).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(180,200,240,0)'); x.fillStyle = gg; x.fillRect(mx - 180, my - 180, 360, 360);
    /* halo de 22 graus: anel fino com dispersão (vermelho por dentro, azul por fora), fraco e que respira */
    for (let k = 0; k < 3; k++) { x.strokeStyle = ['rgba(255,170,150,', 'rgba(190,255,190,', 'rgba(150,185,255,'][k] + ((.05 + .02 * Math.sin(T * .4 + k)) * L).toFixed(3) + ')'; x.lineWidth = 3; x.beginPath(); x.arc(mx, my, 118 + k * 4 + 3 * Math.sin(T / 5), 0, 6.28); x.stroke(); }
    /* raios longos e muito fracos que giram devagar */
    x.lineWidth = 1; for (let k = 0; k < 7; k++) { const a = T * .02 + k * .9, ln = 120 + 50 * Math.sin(T * .3 + k * 2.3); x.strokeStyle = 'rgba(215,226,250,' + (.05 * L).toFixed(3) + ')'; x.beginPath(); x.moveTo(mx + Math.cos(a) * 24, my + Math.sin(a) * 24); x.lineTo(mx + Math.cos(a) * ln, my + Math.sin(a) * ln); x.stroke(); }
    x.globalCompositeOperation = 'source-over';
    x.fillStyle = 'rgba(240,244,255,' + (.92 * L).toFixed(3) + ')'; x.beginPath(); x.arc(mx, my, 14, 0, 6.28); x.fill();
    x.fillStyle = 'rgba(150,165,195,' + (.22 * L).toFixed(3) + ')'; for (const m of [[-4, -3, 4], [3, 3, 3.2], [4, -5, 2], [-5, 5, 2.4]]) { x.beginPath(); x.arc(mx + m[0], my + m[1], m[2], 0, 6.28); x.fill(); }
    /* véus finos de nuvem passando na frente da lua */
    for (let k = 0; k < 2; k++) { const cx_ = ((T * (6 + k * 4) + k * 260) % (w + 500)) - 250, ca = (.5 + .5 * Math.sin(T * .17 + k * 3)) * .5 * L; gg = x.createRadialGradient(cx_, my + k * 14 - 8, 6, cx_, my + k * 14 - 8, 170); gg.addColorStop(0, 'rgba(25,32,48,' + ca.toFixed(3) + ')'); gg.addColorStop(1, 'rgba(25,32,48,0)'); x.fillStyle = gg; x.fillRect(cx_ - 180, my - 180, 360, 360); }
    /* o luar lava o chão com um frio azulado que ondula */
    x.globalCompositeOperation = 'lighter'; gg = x.createLinearGradient(0, h * .8, 0, h); gg.addColorStop(0, 'rgba(150,180,235,0)'); gg.addColorStop(1, 'rgba(150,180,235,' + ((.11 + .02 * Math.sin(T * .8)) * L).toFixed(3) + ')'); x.fillStyle = gg; x.fillRect(0, h * .8, w, h * .2); x.globalCompositeOperation = 'source-over';
  }
  /* aurora: cortinas de raios verticais presas a uma borda inferior viva e brilhante (rosa na franja, verde no meio, violeta e vermelho no alto),
     dobradas em ondas lentas; os raios convergem para o ponto de fuga e de tempos em tempos um surto acende a cortina */
  if (cu.aurora > .02) {
    x.globalCompositeOperation = 'lighter';
    const surto = Math.pow(Math.max(0, Math.sin(T * .045)), 6);
    for (let c = 0; c < 2; c++) {
      const sp = ambAurora(c), N = 96, cw = w / N * 2.8, baseY = h * (.46 + .08 * c);
      for (let i = 0; i <= N; i++) {
        const px = i / N * w * 1.08 - w * .04, yb = baseY + Math.sin(px / 260 + T * .035 + c * 2.1) * h * .05 + Math.sin(px / 110 - T * .055 + c) * h * .018,
          nz = .5 + .5 * Math.sin(i * .8 + T * .09 + c * 3) * (.6 + .4 * Math.sin(i * .17 - T * .05)), hh = h * (.2 + .2 * nz + .12 * surto) * (.7 + .3 * Math.sin(px / 340 + T * .03)),
          tilt = (px - w / 2) * .1 * (hh / h);
        x.globalAlpha = Math.min(1, cu.aurora * (c ? .5 : 1) * (.25 + .75 * nz) * (.8 + .5 * surto) * .5); x.drawImage(sp, px + tilt, yb - hh, cw, hh);
      }
    }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }
  /* névoa: bruma que corre com o vento */
  if (cu.nevoa > .02) { const sp = ambSprite('bruma'); for (const m of AMB.brumas) { m.x += (26 * m.v + vento * 130) * dt; if (m.x > w + m.r) m.x = -m.r; if (m.x < -m.r) m.x = w + m.r; x.globalAlpha = Math.min(1, cu.nevoa * m.a * (.75 + .25 * Math.sin(T * .3 + m.r))) * .5; x.globalCompositeOperation = 'source-over'; x.drawImage(sp, m.x - m.r, m.y - m.r * .55, m.r * 2, m.r * 1.1); } x.globalAlpha = 1; }
  /* vento: rajadas horizontais */
  if (Math.abs(cu.vento) > .03) { x.lineWidth = 1; for (const r of AMB.rajadas) { r.x += (340 + Math.abs(vento) * 1150) * r.v * dt * (vento < 0 ? -1 : 1); if (r.x > w + 160) { r.x = -160; r.y = Math.random() * h; } if (r.x < -160) { r.x = w + 160; r.y = Math.random() * h; } x.strokeStyle = 'rgba(205,215,225,' + (r.a * Math.min(1, Math.abs(vento))).toFixed(3) + ')'; x.beginPath(); x.moveTo(r.x, r.y); x.lineTo(r.x - r.l * (vento < 0 ? -1 : 1), r.y + Math.sin(T + r.l) * 3); x.stroke(); } }
  /* chuva: ângulo e intensidade seguem o vento */
  if (cu.chuva > .02) { const inten = cu.chuva * (.8 + .2 * Math.sin(T / 4.3)), n = Math.round(AMB.gotas.length * Math.min(1, inten / 1.05)), vx = vento * (460 + 320 * Math.min(1, inten)) + 30 * AMB.dir * (inten > .8 ? 1 : 0); x.lineWidth = 1; x.beginPath(); x.strokeStyle = 'rgba(180,198,222,' + (.28 + .3 * Math.min(1, inten)).toFixed(3) + ')'; for (let i = 0; i < n; i++) { const d_ = AMB.gotas[i], vy = 950 * d_.v + 560 * inten; d_.y += vy * dt; d_.x += vx * dt; if (d_.y > h) { d_.y = -20; d_.x = Math.random() * (w + 200) - 100; } if (d_.x > w + 100) d_.x = -100; if (d_.x < -100) d_.x = w + 100; const k2 = d_.l / vy; x.moveTo(d_.x, d_.y); x.lineTo(d_.x - vx * k2 * (.8 + .5 * inten), d_.y - d_.l * (.8 + .5 * inten)); } x.stroke(); }
  /* neve: flocos balançam e derivam */
  if (cu.neve > .02) { const n = Math.round(AMB.flocos.length * Math.min(1, cu.neve)); for (let i = 0; i < n; i++) { const f = AMB.flocos[i]; f.y += (f.v * 1.4 * (1 + cu.neve * .6) + Math.abs(vento) * 40) * dt; f.x += (Math.sin(T * f.s * 1.3 + f.f) * 26 + vento * 340) * dt; if (f.y > h + 5) { f.y = -5; f.x = Math.random() * w; } if (f.x > w + 10) f.x = -10; if (f.x < -10) f.x = w + 10; } for (const z of [0, 1]) { x.fillStyle = z ? 'rgba(238,244,252,.8)' : 'rgba(238,244,252,.45)'; x.beginPath(); for (let i = 0; i < n; i++) { const f = AMB.flocos[i]; if ((f.z > .5 ? 1 : 0) !== z) continue; x.moveTo(f.x + f.r, f.y); x.arc(f.x, f.y, f.r, 0, 6.28); } x.fill(); } }
  /* clarão distante (Lights from the Gate): pequenos lampejos pálidos e irregulares no horizonte */
  if (cu.dist > .02) {
    if (!AMB.gx) AMB.gx = { x: w * (.3 + Math.random() * .4), y: h * (.5 + Math.random() * .1), prox: 0, n: 0, t0: -9 };
    const G = AMB.gx;
    if (T > G.prox) { G.t0 = T; G.n = 1 + Math.floor(Math.random() * 4); G.dur = .35 + Math.random() * .6; G.prox = T + G.dur + .5 + Math.random() * 3.2; G.cor = Math.random() < .5 ? '196,232,255' : '190,255,226'; G.px = Math.random(); }
    const q = (T - G.t0) / G.dur;
    if (q >= 0 && q < 1) {
      const ph = q * G.n * 3.14159, ai = Math.pow(Math.abs(Math.sin(ph)), 1.6) * (1 - q) * (.6 + .4 * Math.sin(T * 47)), gx = G.x + (G.px - .5) * 90;
      x.globalCompositeOperation = 'lighter';
      let gg = x.createRadialGradient(gx, G.y, 0, gx, G.y, 90); gg.addColorStop(0, 'rgba(' + G.cor + ',' + (.5 * ai * cu.dist).toFixed(3) + ')'); gg.addColorStop(.3, 'rgba(' + G.cor + ',' + (.16 * ai * cu.dist).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(' + G.cor + ',0)'); x.fillStyle = gg; x.fillRect(gx - 90, G.y - 90, 180, 180);
      x.fillStyle = 'rgba(235,250,255,' + (.7 * ai * cu.dist).toFixed(3) + ')'; x.fillRect(gx - 1, G.y - 1, 3, 2);
      x.globalCompositeOperation = 'source-over';
    }
  }
  /* luz de baixo: brilho que treme, respira e solta fagulhas */
  /* Crystal Palace: leque prismático (cada cor segue um caminho levemente diferente, a dispersão), manchas de arco-íris que derivam e brilhos em cruz */
  if (cu.cris > .02) {
    const cor = ['255,110,110', '255,190,100', '250,245,130', '120,235,150', '110,205,255', '150,140,255', '230,130,240'];
    x.globalCompositeOperation = 'lighter'; x.lineWidth = 2;
    for (let k = 0; k < 7; k++) { const ang = -Math.PI / 2 + Math.sin(T * .17 + k * .5) * .5 + (k - 3) * .1, ln = h * 1.1, a = (.05 + .03 * Math.sin(T * .6 + k * 1.7)) * cu.cris; x.strokeStyle = 'rgba(' + cor[k] + ',' + a.toFixed(3) + ')'; x.beginPath(); x.moveTo(w * (.5 + Math.sin(T * .09) * .08), h * 1.02); x.lineTo(w * (.5 + Math.sin(T * .09) * .08) + Math.cos(ang) * ln, h * 1.02 + Math.sin(ang) * ln); x.stroke(); }
    for (let k = 0; k < 5; k++) { const bx_ = w * (.15 + .7 * ((k * .37 + T * .006 * (1 + k * .2)) % 1)), by_ = h * (.2 + .5 * ((k * .53 + Math.sin(T * .05 + k)) % 1)), r_ = 70 + 25 * Math.sin(T * .3 + k); const gg = x.createRadialGradient(bx_, by_, 0, bx_, by_, r_); gg.addColorStop(0, 'rgba(' + cor[(k * 2) % 7] + ',' + (.07 * cu.cris).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(' + cor[(k * 2) % 7] + ',0)'); x.fillStyle = gg; x.fillRect(bx_ - r_, by_ - r_, r_ * 2, r_ * 2); }
    x.globalCompositeOperation = 'source-over';
    if (Math.random() < dt * 5 * cu.cris) ambFaisca(w * Math.random(), h * (.1 + Math.random() * .8), { n: 1, v: 4, vida: 1.4, r: 1.3, cor: [[255, 255, 255], [190, 240, 255], [255, 210, 240], [210, 255, 220]][Math.floor(Math.random() * 4)], pisca: 3, flare: true });
  }
  /* Gelo (Frostfall e as ruínas de Rustborn): lençóis de luz refratada que escorrem devagar e pó de diamante que brilha em cruz */
  if (cu.gelo > .02) {
    x.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) { const sx = ((T * (10 + k * 5) + k * w / 3) % (w + 400)) - 200, a = (.035 + .015 * Math.sin(T * .35 + k * 2)) * cu.gelo, gg = x.createLinearGradient(sx, 0, sx + 260, 0); gg.addColorStop(0, 'rgba(120,200,255,0)'); gg.addColorStop(.5, (k === 1 ? 'rgba(170,150,255,' : 'rgba(130,225,255,') + a.toFixed(3) + ')'); gg.addColorStop(1, 'rgba(120,200,255,0)'); x.fillStyle = gg; x.beginPath(); x.moveTo(sx + 60, h * .55); x.lineTo(sx + 320, h * .55); x.lineTo(sx + 200, h); x.lineTo(sx - 60, h); x.closePath(); x.fill(); }
    x.globalCompositeOperation = 'source-over';
    if (Math.random() < dt * 4.5 * cu.gelo) ambFaisca(w * Math.random(), h * (.05 + Math.random() * .85), { n: 1, v: 3, g: 4, vida: 1.5, r: 1.2, cor: Math.random() < .5 ? [235, 248, 255] : [170, 225, 255], pisca: 4, flare: true });
  }
  /* Crystal Pool: reflexos da água no teto (cáusticas com dispersão de cor) e a luz baixa da piscina, com ondas e brilhos */
  if (cu.pisc > .02) {
    const W = 112, H = 40; let C = AMB.cau; if (!C) { const c = document.createElement('canvas'); c.width = W; c.height = H; C = AMB.cau = { c, x: c.getContext('2d'), d: null }; C.d = C.x.createImageData(W, H); }
    const t = T * .5, D = C.d.data, esc = [1, 1.018, 1.036];
    for (let j = 0; j < H; j++) { const v = j / H * 3.2, fade = Math.pow(1 - j / H, 1.25);
      for (let i = 0; i < W; i++) { const o = (j * W + i) * 4; let mx = 0;
        for (let k = 0; k < 3; k++) { const u_ = i / W * 7 * esc[k] + k * .03, f = Math.sin(u_ * 1.7 + Math.sin(v * 2.1 + t) * 1.3 + t * .7) + Math.sin(v * 2.3 * esc[k] + Math.sin(u_ * 1.4 - t) * 1.2 - t * .5) + Math.sin((u_ + v) * 1.1 + Math.sin(u_ * .9 + t * .8)), c = Math.pow(Math.max(0, 1 - Math.abs(f) * .85), 3) * fade; D[o + k] = Math.min(255, c * (k === 0 ? 120 : k === 1 ? 225 : 255)); if (c > mx) mx = c; }
        D[o + 3] = Math.min(255, mx * 255); } }
    C.x.putImageData(C.d, 0, 0);
    x.globalCompositeOperation = 'lighter'; x.imageSmoothingEnabled = true; x.globalAlpha = .42 * cu.pisc * (.85 + .15 * Math.sin(T * .6)); x.drawImage(C.c, 0, 0, w, h * .44); x.globalAlpha = 1;
    /* luz baixa da água: faixa que ondula, ondas finas e brilhos que cintilam */
    const yb = h * .9; g = x.createLinearGradient(0, yb - h * .08, 0, h); g.addColorStop(0, 'rgba(90,215,235,0)'); g.addColorStop(.55, 'rgba(100,225,240,' + (.16 * cu.pisc).toFixed(3) + ')'); g.addColorStop(1, 'rgba(150,240,250,' + (.3 * cu.pisc * (.85 + .15 * Math.sin(T * 1.3))).toFixed(3) + ')'); x.fillStyle = g; x.fillRect(0, yb - h * .08, w, h * .18);
    x.lineWidth = 1;
    for (let k = 0; k < 6; k++) { x.strokeStyle = 'rgba(' + (k % 2 ? '170,245,255' : '120,225,240') + ',' + ((.09 + .03 * k) * cu.pisc).toFixed(3) + ')'; x.beginPath(); const y0 = h * (.925 + .011 * k); for (let px = 0; px <= w; px += 14) { const yy = y0 + Math.sin(px / 55 + T * (.7 + k * .17) + k * 1.9) * 2.6 + Math.sin(px / 23 - T * (1.1 + k * .1)) * 1.2; px ? x.lineTo(px, yy) : x.moveTo(px, yy); } x.stroke(); }
    for (let k = 0; k < 16; k++) { const px = ((k * 137.5 + T * (8 + k % 5 * 3)) % (w + 40)) - 20, py = h * (.915 + .07 * ((k * .37) % 1)), a_ = Math.max(0, Math.sin(T * (1.6 + k % 4 * .5) + k * 2.1)); if (a_ < .55) continue; x.fillStyle = 'rgba(' + (k % 3 ? '220,252,255' : '255,255,255') + ',' + (.55 * a_ * cu.pisc).toFixed(3) + ')'; x.fillRect(px, py, 5 + k % 3 * 3, 1); }
    x.globalCompositeOperation = 'source-over';
    if (Math.random() < dt * 3 * cu.pisc) ambFaisca(w * Math.random(), h * (.9 + Math.random() * .1), { n: 1, v: 6, arr: 14, vida: 2.2, r: 1.1, cor: [190, 245, 255], pisca: 3 });
  }
  /* feixes de luz: fendas e colunas de catedral nas salas iluminadas do Deep Calls; entram e saem aos poucos */
  { if (al.feixeId) { let Z = cu.fz.find(q => q.id === al.feixeId); if (!Z) { Z = { id: al.feixeId, bs: al.feixeBeams, f: 0 }; cu.fz.push(Z); } Z.alvo = true; }
    for (let i = cu.fz.length - 1; i >= 0; i--) { const Z = cu.fz[i], vivo = Z.alvo; Z.alvo = false; Z.f = ambMix(Z.f, vivo ? 1 : 0, kN); if (!vivo && Z.f < .02) { cu.fz.splice(i, 1); continue; }
      x.globalCompositeOperation = 'lighter';
      for (const B of Z.bs) {
        const top = -30, bot = h * .98, dx = Math.tan(B.ang) * (bot - top), x0 = B.x * w, wt = B.wt, wb = wt * B.cresce, resp = .78 + .22 * Math.sin(T * .55 + B.ph) * (.7 + .3 * Math.sin(T * 1.7 + B.ph * 2)), cs = B.cor.join(',');
        /* brilho da própria fresta, de onde a luz nasce */
        let gg = x.createRadialGradient(x0, 4, 0, x0, 4, wt * 2.2 + 36); gg.addColorStop(0, 'rgba(' + cs + ',' + (.55 * B.a * Z.f * resp).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(' + cs + ',0)'); x.fillStyle = gg; x.fillRect(x0 - wt * 3 - 40, -30, wt * 6 + 80, wt * 3 + 90);
        /* subfeixes: fenda = leque com raios finos ao lado; catedral = vitral com montantes escuros entre as faixas. A densidade do ar muda ao longo do feixe. */
        for (const S of B.subs) {
          const sw = wt * S.w, sx0 = x0 + S.o * wt, dx2 = Math.tan(B.ang + (S.dang || 0)) * (bot - top), wb2 = sw * B.cresce;
          for (let k = 0; k < 2; k++) {
            const m = k ? 1.9 : 1, a = B.a * Z.f * resp * S.a * (k ? .35 : 1);
            gg = x.createLinearGradient(sx0, top, sx0 + dx2, bot); gg.addColorStop(0, 'rgba(' + cs + ',' + (a * 1.2).toFixed(3) + ')'); gg.addColorStop(.35, 'rgba(' + cs + ',' + (a * (.75 + .25 * Math.sin(T * .35 + B.ph + S.o * 3))).toFixed(3) + ')'); gg.addColorStop(.7, 'rgba(' + cs + ',' + (a * (.45 + .2 * Math.sin(T * .5 + B.ph * 2 + S.o))).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(' + cs + ',0)');
            x.fillStyle = gg; x.beginPath(); x.moveTo(sx0 - sw * m / 2, top); x.lineTo(sx0 + sw * m / 2, top); x.lineTo(sx0 + dx2 + wb2 * m / 2, bot); x.lineTo(sx0 + dx2 - wb2 * m / 2, bot); x.closePath(); x.fill();
          }
        }
        /* poça de luz onde o feixe toca o chão */
        { const fxp = x0 + dx, rx = wb * 1.5 + 50; x.save(); x.translate(fxp, h * .985); x.scale(1, .2); gg = x.createRadialGradient(0, 0, 0, 0, 0, rx); gg.addColorStop(0, 'rgba(' + cs + ',' + (.38 * B.a * Z.f * resp).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(' + cs + ',0)'); x.fillStyle = gg; x.fillRect(-rx, -rx, rx * 2, rx * 2); x.restore(); }
        if (Z.f > .5 && Math.random() < dt * 2.4) { const t_ = Math.random(), sw_ = wt + (wb - wt) * t_; ambFaisca(x0 + dx * t_ + (Math.random() - .5) * sw_ * .8, top + (bot - top) * t_, { n: 1, v: 7, arr: -3, g: 3, vida: 3.2, r: 1.1, cor: [255, 242, 214], pisca: 1 }); }
      }
      x.globalCompositeOperation = 'source-over'; }
  }
  /* luzes: cada foco (você e até 3 aliados) tem a sua chama, no seu lugar, com o seu tipo. A luz do ambiente é um foco único no centro.
     Luz carregada vive sempre (metade da força) e ganha um pulso completo a cada turno (os aliados com atraso pequeno, em cascata). */
  if (AMB.fila && T - AMB.pulso0 >= AMB_PULSO) { AMB.fila = false; AMB.pulso0 = T; }   // turno que chegou no meio de um pulso espera o ciclo terminar
  { const alvos = al.focos || [], N = Math.max(1, alvos.length);
    for (const t_ of alvos) { let E = cu.fl.find(q => q.id === t_.id); if (!E) { E = { id: t_.id, tipo: t_.tipo, fx: t_.fx, f: 0, eu: !!t_.eu, amb: !!t_.amb, cor: (AMB_LUZ[t_.tipo] || AMB_LUZ.ambiente)[0].slice(), ph: Math.random() * 40, pop: 0, ord: 0 }; cu.fl.push(E); } E.alvo = true; E.tipo = t_.tipo; E.eu = !!t_.eu; E.ord = t_.ord || 0; E.fxT = t_.fx; }
    for (let i = cu.fl.length - 1; i >= 0; i--) { const E = cu.fl[i]; const vivo = E.alvo; E.alvo = false; if (E.fxT === undefined) E.fxT = E.fx; E.fx = ambMix(E.fx, E.fxT, kN); E.f = ambMix(E.f, vivo ? 1 : 0, kN); const c = (AMB_LUZ[E.tipo] || AMB_LUZ.ambiente)[0]; for (let j = 0; j < 3; j++) E.cor[j] = ambMix(E.cor[j], c[j], kN); if (!vivo && E.f < .02) cu.fl.splice(i, 1); }
    for (const E of cu.fl) {
      const l = AMB_LUZ[E.tipo] || AMB_LUZ.ambiente, lev = !!l[6];
      const pp = T - AMB.pulso0 - E.ord * .14, envP = !lev ? 1 : pp >= 0 && pp < AMB_PULSO ? Math.sin(Math.PI * pp / AMB_PULSO) : 0, env = lev ? .5 + .5 * envP : 1;
      const lf = l[1] * (lev ? cu.diaF : 1) * (E.eu || E.amb ? 1 : .82) * E.f / (1 + .12 * (N - 1)); if (lf < .02) continue;
      const tr = l[2] * env, P = T + E.ph, n1 = Math.sin(P * 23.4) * .5 + Math.sin(P * 42.8 + 1.3) * .3 + Math.sin(P * 9.6 + 4) * .2;
      if (E.pop < T - 1) E.pop = T + Math.random() * 1.8 + E.ord * .3;
      const pop = Math.max(0, 1 - Math.abs(T - E.pop) * 9) * (tr > .2 ? .35 : 0) * env;
      const inten = lf * (1 + n1 * tr + Math.sin(T * 1.1 + E.ph) * l[3] * env + pop), c = E.cor.map(Math.round), cs = c.join(','), px = E.fx * w, esc = E.eu || E.amb ? 1 : .8;
      const R = h * (.72 - .09 * (N - 1)) * (E.eu || E.amb ? 1 : .88) * (1 + .05 * n1 * tr);
      x.globalCompositeOperation = 'lighter';
      g = x.createRadialGradient(px, h * 1.02, 0, px, h * 1.02, R); g.addColorStop(0, 'rgba(' + cs + ',' + (.55 * inten).toFixed(3) + ')'); g.addColorStop(.35, 'rgba(' + cs + ',' + (.22 * inten).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + cs + ',0)'); x.fillStyle = g; x.fillRect(px - R, h * .25, R * 2, h * .8);
      /* o núcleo muda com o tipo: tocha = chama alta que balança; lamparina = esfera firme com aro de vidro; Luz Fria = orbe com estrela giratória */
      const bx = px + (E.tipo === 'tocha' || E.tipo === 'fogo' ? Math.sin(P * 2.3) * w * .012 * env : 0), cr = h * .3 * esc;
      x.save(); x.translate(bx, h);
      if (E.tipo === 'tocha' || E.tipo === 'fogo') x.scale(.62, 1.5 + .3 * n1 * tr);
      g = x.createRadialGradient(0, 0, 0, 0, 0, cr * (E.tipo === 'lamp' ? .75 : 1)); g.addColorStop(0, 'rgba(255,' + Math.min(255, c[1] + 70) + ',' + Math.min(255, c[2] + 90) + ',' + (.45 * inten).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + cs + ',0)'); x.fillStyle = g; x.fillRect(-cr, -cr, cr * 2, cr * 2);
      x.restore();
      if (E.tipo === 'lamp') { x.strokeStyle = 'rgba(' + cs + ',' + (.22 * inten).toFixed(3) + ')'; x.lineWidth = 1.2; x.beginPath(); x.arc(bx, h, h * .06 * esc, 0, 6.28); x.stroke(); }
      if (E.tipo === 'fria') { const ang = P * .7, ln = h * .075 * esc * (1 + .2 * Math.sin(P * 5)); x.strokeStyle = 'rgba(225,248,255,' + (.5 * inten).toFixed(3) + ')'; x.lineWidth = 1; x.beginPath(); for (let k = 0; k < 4; k++) { const a2 = ang + k * Math.PI / 2; x.moveTo(bx, h); x.lineTo(bx + Math.cos(a2) * ln, h + Math.sin(a2) * ln); } x.stroke(); }
      /* reflexo no chão: o foco se espalha achatado no pé da tela */
      x.save(); x.translate(px, h); x.scale(1, .2); g = x.createRadialGradient(0, 0, 0, 0, 0, R * .75); g.addColorStop(0, 'rgba(' + cs + ',' + (.3 * inten).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + cs + ',0)'); x.fillStyle = g; x.fillRect(-R * .75, -R * .75, R * 1.5, R * 1.5); x.restore();
      if (E.tipo === 'tocha' || E.tipo === 'fogo') {   // risco horizontal de lente que pulsa com a chama e fumaça subindo
        g = x.createLinearGradient(px - R * .5, 0, px + R * .5, 0); g.addColorStop(0, 'rgba(' + cs + ',0)'); g.addColorStop(.5, 'rgba(255,225,170,' + (.16 * inten).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + cs + ',0)'); x.fillStyle = g; x.fillRect(px - R * .5, h - 7, R, 2.5);
        if (Math.random() < dt * 2.2 * Math.min(1, lf)) ambFaisca(px + (Math.random() - .5) * 22, h * .99, { n: 1, v: 6, ang: -Math.PI / 2, abre: .3, arr: 38, vida: 2.4, r: 6, cor: [120, 122, 128], fumaca: true });
      }
      if (E.tipo === 'lamp') {   // bokeh que sobe devagar e aro de vidro com dispersão (vermelho dentro, azul fora)
        for (let k = 0; k < 4; k++) { const ph = ((T * (.045 + k * .012) + k * .27 + E.ph * .1) % 1), bx2 = px + Math.sin(T * .3 * (k + 1) + k * 2 + E.ph) * 70 * esc, by2 = h - 24 - ph * h * .3, rr = 7 + k * 4.5; g = x.createRadialGradient(bx2, by2, 0, bx2, by2, rr); g.addColorStop(0, 'rgba(' + cs + ',' + (.1 * lf * Math.sin(ph * Math.PI)).toFixed(3) + ')'); g.addColorStop(.8, 'rgba(' + cs + ',' + (.07 * lf * Math.sin(ph * Math.PI)).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + cs + ',0)'); x.fillStyle = g; x.fillRect(bx2 - rr, by2 - rr, rr * 2, rr * 2); }
        x.lineWidth = 1.2; ['rgba(255,150,130,', 'rgba(170,255,170,', 'rgba(140,175,255,'].forEach((cc, k) => { x.strokeStyle = cc + (.12 * inten).toFixed(3) + ')'; x.beginPath(); x.arc(bx, h, h * .06 * esc + 1.6 * k, 0, 6.28); x.stroke(); });
      }
      if (E.tipo === 'fria') {   // ondas de luz que se afastam do orbe, com franja magenta (refração), e brilhos em órbita
        for (let k = 0; k < 2; k++) { const ph = (T * .45 + k * .5 + E.ph) % 1, rr = 6 + ph * h * .3 * esc, a = .24 * (1 - ph) * inten; x.lineWidth = 1.2; x.strokeStyle = 'rgba(150,235,255,' + a.toFixed(3) + ')'; x.beginPath(); x.arc(bx, h, rr, 0, 6.28); x.stroke(); x.strokeStyle = 'rgba(230,150,255,' + (a * .55).toFixed(3) + ')'; x.beginPath(); x.arc(bx, h, rr + 2.5, 0, 6.28); x.stroke(); }
        for (let k = 0; k < 3; k++) { const a = T * (.9 + k * .35) + k * 2.1 + E.ph, sx = bx + Math.cos(a) * h * (.07 + .025 * k) * esc * 1.6, sy = h - 6 + Math.sin(a) * h * .05 * esc, L2 = 4 + 2 * Math.sin(T * 6 + k); x.strokeStyle = 'rgba(215,248,255,' + (.6 * inten).toFixed(3) + ')'; x.lineWidth = .9; x.beginPath(); x.moveTo(sx - L2, sy); x.lineTo(sx + L2, sy); x.moveTo(sx, sy - L2); x.lineTo(sx, sy + L2); x.stroke(); }
      }
      if (E.eu && N > 1) { x.strokeStyle = 'rgba(255,255,255,' + (.2 * inten).toFixed(3) + ')'; x.lineWidth = 1; x.beginPath(); x.arc(bx, h, h * .1 + 2 * Math.sin(T * 2), 0, 6.28); x.stroke(); }   // marca de quem é o portador (você)
      x.globalCompositeOperation = 'source-over';
      /* fagulhas do tipo de luz, nascendo no próprio foco */
      const sp = E.amb ? w * .7 : Math.min(w / N * .7, 240), ox = E.amb ? w * .15 : px - sp / 2;
      let q = l[4] * Math.min(1, lf) * dt * env;
      while (q > 0) { if (Math.random() < Math.min(1, q)) {
        const tp = l[5], X = ox + Math.random() * sp;
        if (tp === 'brasa') ambFaisca(X, h, { n: 1, v: 40, ang: -Math.PI / 2, abre: .9, arr: 70 + Math.random() * 60, vida: lev ? 1.1 : 1.8, r: 1.4, cor: [255, 150 + Math.random() * 60, 50], pisca: 1 });
        else if (tp === 'brilho') ambFaisca(X, h * (.5 + Math.random() * .5), { n: 1, v: 14, arr: -14, vida: lev ? 1.2 : 1.8, r: 1.4, cor: [170, 238, 255], pisca: 3 });
        else if (tp === 'prisma') ambFaisca(X, h * (.5 + Math.random() * .5), { n: 1, v: 8, vida: 1.2, r: 1.5, cor: Math.random() < .5 ? [255, 255, 255] : [160, 230, 255], pisca: 4 });
        else ambFaisca(X, h * (.6 + Math.random() * .4), { n: 1, v: 10, arr: 12, vida: lev ? 1.1 : 3, r: 1, cor: [255, 225, 160], pisca: 1 });
      } q--; }
    }
  }
  if (AMB.glint) { const q = (AMB.t - AMB.glint.t0) / AMB.glint.dur; if (q >= 1) AMB.glint = null; else { const a_ = (1 - q) * (1 - q) * (.75 + .25 * Math.sin(AMB.t * 38) * Math.sin(AMB.t * 23 + 1)); x.globalCompositeOperation = 'lighter'; g = x.createRadialGradient(w * .5, h, 0, w * .5, h, h * .38); g.addColorStop(0, 'rgba(255,190,100,' + (.5 * a_).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,150,60,0)'); x.fillStyle = g; x.fillRect(0, h * .5, w, h * .55); x.globalCompositeOperation = 'source-over'; } }
  /* gelatina ácida: translúcida, verde, com bolhas e cáusticas enquanto o personagem está dentro do cubo */
  { const dentro = !!(typeof C !== 'undefined' && C && C.engol);
    if (dentro && !AMB.gelOn && (AMB.proxFx || 0) < performance.now()) { AMB.gelOn = true; AMB.gelT0 = AMB.t; }
    if (!dentro && AMB.gelOn && (AMB.proxFx || 0) < performance.now()) { AMB.gelOn = false; }
    const alvoF = AMB.gelOn ? 1 : 0; AMB.gelF = ambMix(AMB.gelF || 0, alvoF, 1 - Math.exp(-dt * (alvoF ? 5 : 3)));
    const L = AMB.gelLanca;
    if (L) { const q = (AMB.t - L.t0) / .75; if (q >= 1) AMB.gelLanca = null; else {   /* pseudópode transparente avança até o jogador e se abre */
        const e = 1 - Math.pow(1 - Math.min(1, q * 1.3), 3), tx = L.sx + (L.px - L.sx) * e, ty = L.sy + (L.py - L.sy) * e, rr = 18 + 70 * e, al = (1 - Math.max(0, q - .6) / .4);
        x.globalCompositeOperation = 'source-over'; const g1 = x.createRadialGradient(tx, ty, 0, tx, ty, rr);
        g1.addColorStop(0, 'rgba(150,255,170,' + (.55 * al).toFixed(3) + ')'); g1.addColorStop(.6, 'rgba(60,200,100,' + (.35 * al).toFixed(3) + ')'); g1.addColorStop(1, 'rgba(40,170,80,0)'); x.fillStyle = g1; x.beginPath(); x.arc(tx, ty, rr, 0, 6.283); x.fill();
        x.strokeStyle = 'rgba(120,255,150,' + (.35 * al).toFixed(3) + ')'; x.lineWidth = 14 + 26 * (1 - e); x.lineCap = 'round'; x.beginPath(); x.moveTo(L.sx, L.sy); x.quadraticCurveTo((L.sx + tx) / 2 + Math.sin(AMB.t * 14) * 14, (L.sy + ty) / 2, tx, ty); x.stroke(); } }
    if (AMB.gelF > .01) { const F = AMB.gelF, tt = AMB.t, mn = Math.min(w, h);
      x.globalCompositeOperation = 'source-over';
      let gg = x.createLinearGradient(0, 0, 0, h); gg.addColorStop(0, 'rgba(40,150,70,' + (.16 * F).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(70,220,110,' + (.26 * F).toFixed(3) + ')'); x.fillStyle = gg; x.fillRect(0, 0, w, h);
      gg = x.createRadialGradient(w * .5, h * .58, mn * .18, w * .5, h * .58, Math.max(w, h) * .72); gg.addColorStop(0, 'rgba(120,255,160,0)'); gg.addColorStop(.7, 'rgba(60,210,100,' + (.18 * F).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(20,110,50,' + (.5 * F).toFixed(3) + ')'); x.fillStyle = gg; x.fillRect(0, 0, w, h);
      /* paredes onduladas do cubo: superfície de gelatina que treme */
      x.lineWidth = 3; for (let k = 0; k < 4; k++) { const yy = h * (.18 + k * .22); x.strokeStyle = 'rgba(190,255,205,' + (.09 * F).toFixed(3) + ')'; x.beginPath(); for (let px_ = 0; px_ <= w; px_ += 18) { const py_ = yy + Math.sin(px_ * .012 + tt * (.9 + k * .25) + k) * 12 + Math.sin(px_ * .031 - tt * 1.4) * 4; px_ ? x.lineTo(px_, py_) : x.moveTo(px_, py_); } x.stroke(); }
      x.globalCompositeOperation = 'lighter';
      for (let k = 0; k < 5; k++) { const cx_ = w * (.12 + k * .19) + Math.sin(tt * .7 + k * 1.7) * 26, cy_ = h * (.3 + .25 * Math.sin(tt * .4 + k)), rr = mn * (.14 + .04 * Math.sin(tt + k)); const cg = x.createRadialGradient(cx_, cy_, 0, cx_, cy_, rr); cg.addColorStop(0, 'rgba(140,255,170,' + (.07 * F).toFixed(3) + ')'); cg.addColorStop(1, 'rgba(140,255,170,0)'); x.fillStyle = cg; x.fillRect(cx_ - rr, cy_ - rr, rr * 2, rr * 2); }   // cáusticas
      /* bolhas de ácido subindo */
      AMB.gelB = AMB.gelB || []; if (AMB.gelOn && AMB.gelB.length < 26 && Math.random() < dt * 14) AMB.gelB.push({ x: Math.random() * w, y: h + 10, r: 2 + Math.random() * 7, v: 22 + Math.random() * 50, ph: Math.random() * 6.28 });
      for (let k = AMB.gelB.length - 1; k >= 0; k--) { const b_ = AMB.gelB[k]; b_.y -= b_.v * dt; b_.x += Math.sin(tt * 2 + b_.ph) * 10 * dt; if (b_.y < -12) { AMB.gelB.splice(k, 1); continue; }
        x.strokeStyle = 'rgba(190,255,200,' + (.5 * F).toFixed(3) + ')'; x.lineWidth = 1.2; x.beginPath(); x.arc(b_.x, b_.y, b_.r, 0, 6.283); x.stroke(); x.fillStyle = 'rgba(210,255,215,' + (.55 * F).toFixed(3) + ')'; x.beginPath(); x.arc(b_.x - b_.r * .35, b_.y - b_.r * .35, Math.max(.7, b_.r * .22), 0, 6.283); x.fill(); }
      const ac = AMB.gelAcido ? Math.max(0, 1 - (tt - AMB.gelAcido) / .7) : 0; if (ac > 0) { x.fillStyle = 'rgba(150,255,100,' + (.16 * ac * F).toFixed(3) + ')'; x.fillRect(0, 0, w, h); }
    }
    if (AMB.gelEstoura) { const q = (AMB.t - AMB.gelEstoura.t0) / .6; if (q >= 1) AMB.gelEstoura = null; else { x.globalCompositeOperation = 'source-over'; const rr = Math.min(w, h) * (.2 + .7 * q), eg = x.createRadialGradient(w * .5, h * .6, rr * .6, w * .5, h * .6, rr); eg.addColorStop(0, 'rgba(120,255,160,0)'); eg.addColorStop(.8, 'rgba(110,255,150,' + (.4 * (1 - q)).toFixed(3) + ')'); eg.addColorStop(1, 'rgba(60,200,100,0)'); x.fillStyle = eg; x.fillRect(0, 0, w, h); } } }
  /* teia que prende o personagem */
  { const preso = !!(typeof C !== 'undefined' && C && C.teiaPc);
    if (preso && !AMB.teiaOn && (AMB.proxFx || 0) < performance.now()) AMB.teiaOn = true;
    if (!preso && AMB.teiaOn && (AMB.proxFx || 0) < performance.now()) AMB.teiaOn = false;
    AMB.teiaF = ambMix(AMB.teiaF || 0, AMB.teiaOn ? 1 : 0, 1 - Math.exp(-dt * 6));
    if (AMB.teiaF > .02) { const F = AMB.teiaF, cx = w * .5, cy = h * .7, R = Math.min(w, h) * .26; x.save(); x.globalCompositeOperation = 'lighter';
      ambRede(x, cx, cy, R * (.9 + .1 * F), .85 * F, null, .12 + .05 * Math.sin(AMB.t * 3));
      x.strokeStyle = 'rgba(225,235,245,' + (.22 * F).toFixed(3) + ')'; x.lineWidth = 1.2; for (const [ax, ay] of [[w * .18, 0], [w * .5, 0], [w * .82, 0], [0, h * .5], [w, h * .5]]) { x.beginPath(); x.moveTo(cx + (ax - cx) * .08, cy + (ay - cy) * .08); x.lineTo(ax, ay); x.stroke(); }
      x.restore(); } }
  /* tochas e lamparinas: em voo, no chão do cenário e nas mãos dos aliados, cada uma com a sua chama */
  { const pc = S && S.pc, suave = ambSuave(), T_ = AMB.t;
    if (AMB.tvPouso) for (let i = AMB.tvPouso.length - 1; i >= 0; i--) { const P_ = AMB.tvPouso[i]; if (T_ >= P_.t) { AMB.tvPouso.splice(i, 1); if (P_.ap) { ambFaisca(P_.x, P_.y, { n: 3, v: 20, g: -30, vida: 1.6, r: 7, cor: [150, 150, 150], fumaca: true }); ambFaisca(P_.x, P_.y, { n: 6, v: 90, g: 400, vida: .5, r: 1, cor: [255, 190, 90] }); } else { ambFaisca(P_.x, P_.y, { n: 16, v: 150, g: 420, vida: .9, r: 1.4, cor: [255, 180, 70], ang: -Math.PI / 2, abre: 1.8, trilha: true }); AMB.flashCor = [255, 170, 80]; AMB.flash = Math.max(AMB.flash, suave ? .03 : .1); } } }
    if (AMB.tv) { x.save(); x.globalCompositeOperation = 'lighter'; for (let i = AMB.tv.length - 1; i >= 0; i--) { const V_ = AMB.tv[i], q = (T_ - V_.t0) / V_.dur; if (q >= 1) { AMB.tv.splice(i, 1); continue; } if (q < 0) continue;
        const px = V_.x0 + (V_.x1 - V_.x0) * q, py = V_.y0 + (V_.y1 - V_.y0) * q - Math.sin(q * Math.PI) * h * .3, ang = q * 14;
        x.save(); x.translate(px, py); x.rotate(ang); x.fillStyle = 'rgba(120,80,40,.95)'; x.globalCompositeOperation = 'source-over'; x.fillRect(-2, -12, 4, 24); x.globalCompositeOperation = 'lighter';
        if (!V_.ap || q < .5) { const g = x.createRadialGradient(0, -14, 0, 0, -14, 22); g.addColorStop(0, 'rgba(255,230,150,.9)'); g.addColorStop(1, 'rgba(255,120,30,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, -14, 22, 0, 6.283); x.fill(); }
        x.restore(); if (Math.random() < .5) ambFaisca(px, py, { n: 1, v: 30, g: 80, vida: .5, r: 1, cor: [255, 190, 90] }); }
      x.restore(); }
    if (pc && pc.comp) {
      const Ls = []; (pc.chaoLuzes || []).forEach((l, i) => { if (l.t > 0) Ls.push({ k: 'g' + l.id, x: w * (.08 + ((i * .618034 + .13) % 1) * .84), y: h * (.9 + ((i * .37) % 1) * .05), s: .9, lamp: l.tipo === 'lamp' }); });
      if (pc.luzChao && (pc.tochaTurnos > 0 || pc.lampTurnos > 0)) Ls.push({ k: 'pc', x: w * .5, y: h * .93, s: 1, lamp: pc.lampTurnos > 0 && pc.tochaTurnos <= 0 });
      AMB.tc = AMB.tc || {}; const vivas = {};
      for (const L of Ls) {
        vivas[L.k] = 1; if (AMB.tc[L.k] === undefined) AMB.tc[L.k] = T_ - (AMB.tvPouso && AMB.tvPouso.length ? .5 : 0) + (AMB.tv && AMB.tv.length ? .5 : 0);
        const F = Math.max(0, Math.min(1, (T_ - AMB.tc[L.k]) / .5)); if (F <= 0) continue;
        const seed = (L.x * .013 + L.y * .007), fk = 1 + (suave ? .03 : .12) * Math.sin(T_ * 17 + seed) + (suave ? .02 : .08) * Math.sin(T_ * 29 + seed * 2), R = (L.lamp ? 60 : 78) * L.s * F * fk;
        x.save(); x.globalCompositeOperation = 'lighter';
        const g = x.createRadialGradient(L.x, L.y - 12, 0, L.x, L.y - 12, R); g.addColorStop(0, L.lamp ? 'rgba(255,210,120,.28)' : 'rgba(255,160,60,.3)'); g.addColorStop(1, 'rgba(255,120,30,0)'); x.fillStyle = g; x.beginPath(); x.arc(L.x, L.y - 12, R, 0, 6.283); x.fill();
        const fh = 24 * L.s * F * fk, fw = 8 * L.s * F, sway = Math.sin(T_ * 7 + seed) * 2 * L.s * (suave ? .3 : 1);
        const fg = x.createLinearGradient(L.x, L.y - 4, L.x, L.y - 4 - fh); fg.addColorStop(0, 'rgba(255,200,90,.95)'); fg.addColorStop(.55, 'rgba(255,130,40,.8)'); fg.addColorStop(1, 'rgba(255,80,20,0)');
        x.fillStyle = fg; x.beginPath(); x.moveTo(L.x - fw, L.y - 4); x.quadraticCurveTo(L.x - fw * 1.1, L.y - 4 - fh * .5, L.x + sway, L.y - 4 - fh); x.quadraticCurveTo(L.x + fw * 1.1, L.y - 4 - fh * .5, L.x + fw, L.y - 4); x.closePath(); x.fill();
        x.globalCompositeOperation = 'source-over'; x.fillStyle = L.lamp ? 'rgba(110,100,80,.9)' : 'rgba(95,62,32,.95)'; if (L.lamp) x.fillRect(L.x - 6 * L.s, L.y - 4, 12 * L.s, 7 * L.s); else x.fillRect(L.x - 2.2 * L.s, L.y - 4, 4.4 * L.s, 13 * L.s);
        x.restore();
        if (!suave && Math.random() < dt * 1.1) ambFaisca(L.x, L.y - fh, { n: 1, v: 26, g: -50, vida: 1.1, r: 1, cor: [255, 190, 90] });
      }
      for (const k of Object.keys(AMB.tc)) if (!vivas[k]) delete AMB.tc[k];
    } }
  /* golpes: corte, estocada e impacto */
  if (AMB.gol.length) { x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    for (let i = AMB.gol.length - 1; i >= 0; i--) {
      const G = AMB.gol[i], q = T - G.t0, dur = G.dur ? G.dur : G.cls === 'lente' ? 1.15 : G.cls === 'corte' || G.cls === 'vento' ? .42 : G.cls === 'perfura' ? .4 : G.cls === 'garras' ? .45 : G.cls === 'presas' ? .5 : G.cls === 'defesa' ? .35 : .55; if (q < 0) continue; if (q >= dur) { AMB.gol.splice(i, 1); continue; }
      if (G.cls === 'lente') { ambLente(x, G, q / dur, q, w, h); continue; }
      if (G.cls === 'aranha') { ambAranhaFx(x, G, q / dur, q, w, h); continue; }
      const u = q / dur, ca = Math.cos(G.ang), sa = Math.sin(G.ang), nx = -sa, ny = ca, fr = G.fraco ? .3 : 1, K = G.crit ? 1.5 : 1, mx = (a, b, t_) => Math.round(a + (b - a) * t_), cr_ = G.cor || [255, 240, 205], core = [mx(255, cr_[0], .4), mx(252, cr_[1], .4), mx(240, cr_[2], .4)].join(','), esp = G.esp || 1;
      if (G.cls === 'corte' || G.cls === 'vento' || G.cls === 'garras') {
        const cf = (G.cf || .03) * (ny * G.curv > 0 ? .45 : 1.05), desenha = (off, dl, Lm, ak, wk) => { const qq = q - dl; if (qq <= 0) return; const head = Math.min(1, qq / .08), tail = Math.max(0, (qq - .06) / .36), N = 22; if (tail >= 1) return; const ox = nx * off, oy = ny * off, LL = G.L * Lm;
          for (let k = 0; k < N; k++) { const s0 = tail + (head - tail) * k / N, s1 = tail + (head - tail) * (k + 1) / N; if (s1 <= s0) continue;
            const pt = s => [G.x + ox + ca * (s - .5) * LL + nx * G.curv * Math.sin(Math.PI * s) * LL * cf, G.y + oy + sa * (s - .5) * LL + ny * G.curv * Math.sin(Math.PI * s) * LL * cf], a = pt(s0), b = pt(s1), tp = 1 - Math.pow(Math.abs(s0 + s1 - 1), 2), al = (1 - tail) * (.25 + .75 * k / N) * fr * ak;
            if (G.brilho) { x.strokeStyle = 'rgba(' + cr_.join(',') + ',' + (.3 * G.brilho * al).toFixed(3) + ')'; x.lineWidth = (7 + 18 * tp) * K * wk; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
            x.strokeStyle = 'rgba(' + (G.cor ? cr_.join(',') : '255,240,205') + ',' + (.22 * al).toFixed(3) + ')'; x.lineWidth = (2.5 + 7 * tp) * K * esp * wk; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke();
            x.strokeStyle = 'rgba(' + core + ',' + (.95 * al).toFixed(3) + ')'; x.lineWidth = (.8 + 3 * tp) * K * esp * wk; x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); } };
        if (G.cls === 'garras') { const sp = G.sep || 20; desenha(-sp, 0, .62, 1, .8); desenha(0, .03, .7, 1, .9); desenha(sp, .06, .62, 1, .8); }
        else { desenha(0, 0, 1, 1, 1); if (G.eco) desenha(16 * G.curv, .07, 1, .45, 1); }
      } else if (G.cls === 'presas') {
        const cl = Math.min(1, q / .1), e = 1 - Math.pow(1 - cl, 3), S2 = 22 * (G.tam || 1) * (G.crit ? 1.3 : 1), gap = (1 - e) * S2 * 2.2 + 2, fade = q < .26 ? 1 : Math.max(0, 1 - (q - .26) / (dur - .26)), ta = (.92 * fade * fr).toFixed(3);
        x.fillStyle = 'rgba(255,250,238,' + ta + ')'; x.strokeStyle = 'rgba(255,240,225,' + (.35 * fade * fr).toFixed(3) + ')'; x.lineWidth = 1.5;
        for (const sd of [-1, 1]) { const bx0 = G.x + sd * ca * (gap + S2), by0 = G.y + sd * sa * (gap + S2); x.beginPath(); x.moveTo(bx0 - nx * S2 * 1.2, by0 - ny * S2 * 1.2); x.lineTo(bx0 + nx * S2 * 1.2, by0 + ny * S2 * 1.2); x.stroke();
          for (let k = -2; k <= 2; k++) { const off = k * S2 * .55, ln = S2 * (1 - Math.abs(k) * .17) * (k & 1 ? .82 : 1), wd = S2 * .2, bx = bx0 + nx * off, by = by0 + ny * off, tx = bx - sd * ca * ln, ty = by - sd * sa * ln; x.beginPath(); x.moveTo(bx + nx * wd, by + ny * wd); x.lineTo(bx - nx * wd, by - ny * wd); x.lineTo(tx, ty); x.closePath(); x.fill(); } }
        if (cl >= 1 && !G.fraco) { const v = (q - .1) / (dur - .1), a2 = Math.pow(1 - v, 2), gg = x.createRadialGradient(G.x, G.y, 0, G.x, G.y, 34 * (G.tam || 1)); gg.addColorStop(0, 'rgba(255,235,225,' + (.6 * a2).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(255,235,225,0)'); x.fillStyle = gg; x.fillRect(G.x - 36 * (G.tam || 1), G.y - 36 * (G.tam || 1), 72 * (G.tam || 1), 72 * (G.tam || 1)); x.strokeStyle = 'rgba(255,225,215,' + (.5 * a2).toFixed(3) + ')'; x.lineWidth = 1.4; x.beginPath(); x.arc(G.x, G.y, 8 + 24 * v, 0, 6.2832); x.stroke(); }
      } else if (G.cls === 'defesa') {
        const a2 = 1 - u, Lx = 34 * (G.tam || 1); x.strokeStyle = 'rgba(235,242,255,' + (.85 * a2).toFixed(3) + ')';
        if (G.escudo) { x.lineWidth = 6 * (1 - u * .5); x.beginPath(); x.arc(G.x, G.y - Math.cos(G.ang) * 0, Lx * 1.05, G.ang - 1.05, G.ang + 1.05); x.stroke(); }
        else { x.lineWidth = 2.6 * (1 - u * .5); for (const sg_ of [-1, 1]) { const aa = G.ang + sg_ * .8; x.beginPath(); x.moveTo(G.x - Math.cos(aa) * Lx, G.y - Math.sin(aa) * Lx); x.lineTo(G.x + Math.cos(aa) * Lx, G.y + Math.sin(aa) * Lx); x.stroke(); } }
        x.lineWidth = 1.2; x.strokeStyle = 'rgba(235,242,255,' + (.5 * a2).toFixed(3) + ')'; x.beginPath(); x.arc(G.x, G.y, 10 + 40 * u, 0, 6.2832); x.stroke();
        const gg = x.createRadialGradient(G.x, G.y, 0, G.x, G.y, 30); gg.addColorStop(0, 'rgba(240,246,255,' + (.6 * a2 * a2).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(240,246,255,0)'); x.fillStyle = gg; x.fillRect(G.x - 32, G.y - 32, 64, 64);
      } else if (G.cls === 'perfura') {
        const hd = Math.min(1, q / .05), tl = Math.max(0, (q - .03) / .2), L0 = G.L * .95, ex = G.x - ca * L0, ey = G.y - sa * L0;
        if (tl < 1) { const hx = G.x - ca * L0 * (1 - hd), hy = G.y - sa * L0 * (1 - hd), tx = ex + (G.x - ex) * tl, ty = ey + (G.y - ey) * tl; const gg = x.createLinearGradient(tx, ty, hx, hy); gg.addColorStop(0, 'rgba(255,245,220,0)'); gg.addColorStop(1, 'rgba(' + core + ',' + (.9 * fr).toFixed(3) + ')'); x.strokeStyle = gg; x.lineWidth = 3.2 * K * esp; if (G.brilho) { x.save(); x.strokeStyle = 'rgba(' + cr_.join(',') + ',' + (.3 * G.brilho * fr).toFixed(3) + ')'; x.lineWidth = 11 * K; x.beginPath(); x.moveTo(tx, ty); x.lineTo(hx, hy); x.stroke(); x.restore(); } x.strokeStyle = gg; x.beginPath(); x.moveTo(tx, ty); x.lineTo(hx, hy); x.stroke(); }
        if (q > .04 && !G.fraco) { const v = (q - .04) / (dur - .04), a = (1 - v) * (1 - v); x.strokeStyle = 'rgba(255,240,205,' + (.85 * a).toFixed(3) + ')'; x.lineWidth = 1.6; x.beginPath(); for (let k = 0; k < 6; k++) { const an = G.ang + k * Math.PI / 3 + .3, l1 = 6, l2 = (22 + 26 * v) * K; x.moveTo(G.x + Math.cos(an) * l1, G.y + Math.sin(an) * l1); x.lineTo(G.x + Math.cos(an) * l2, G.y + Math.sin(an) * l2); } x.stroke(); x.lineWidth = 2; x.beginPath(); x.arc(G.x, G.y, 8 + 34 * v * K, 0, 6.2832); x.strokeStyle = 'rgba(255,240,205,' + (.5 * a).toFixed(3) + ')'; x.stroke();
          const gg = x.createRadialGradient(G.x, G.y, 0, G.x, G.y, 30 * K); gg.addColorStop(0, 'rgba(255,248,225,' + (.7 * (1 - v)).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(255,248,225,0)'); x.fillStyle = gg; x.fillRect(G.x - 32 * K, G.y - 32 * K, 64 * K, 64 * K); }
      } else {
        const wood = G.cls === 'cajado', rc = G.cor ? G.cor.join(',') : wood ? '236,205,150' : '255,236,205', e3 = 1 - Math.pow(1 - u, 3), Rr = (wood ? 52 : 72) * K * (G.tam || 1) * e3 + 6;
        if (q < .14) { const gg = x.createRadialGradient(G.x, G.y, 0, G.x, G.y, 46 * K * (G.tam || 1)); gg.addColorStop(0, 'rgba(' + rc + ',' + (.75 * fr * (1 - q / .14)).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(' + rc + ',0)'); x.fillStyle = gg; x.fillRect(G.x - 48 * K * (G.tam || 1), G.y - 48 * K * (G.tam || 1), 96 * K * (G.tam || 1), 96 * K * (G.tam || 1)); }
        x.strokeStyle = 'rgba(' + rc + ',' + (.7 * fr * Math.pow(1 - u, 1.5)).toFixed(3) + ')'; x.lineWidth = (1 + 5 * (1 - u)) * (G.tam > 1.3 ? 1.5 : 1); x.beginPath(); x.arc(G.x, G.y, Rr, 0, 6.2832); x.stroke();
        if (G.brilho) { x.strokeStyle = 'rgba(' + cr_.join(',') + ',' + (.55 * G.brilho * fr * Math.pow(1 - u, 2)).toFixed(3) + ')'; x.lineWidth = 2.2; x.beginPath(); x.arc(G.x, G.y, Rr * 1.38, 0, 6.2832); x.stroke(); }
        if (G.tam > 1.3 && !G.fraco) { x.strokeStyle = 'rgba(' + rc + ',' + (.35 * Math.pow(1 - u, 2)).toFixed(3) + ')'; x.lineWidth = 2; x.beginPath(); x.arc(G.x, G.y, Rr * .8, 0, 6.2832); x.stroke(); }
        x.lineWidth = 1.2; x.strokeStyle = 'rgba(' + rc + ',' + (.4 * Math.pow(1 - u, 2)).toFixed(3) + ')'; x.beginPath(); x.arc(G.x, G.y, Rr * .6, 0, 6.2832); x.stroke();
        x.strokeStyle = 'rgba(' + rc + ',' + (.6 * Math.pow(1 - u, 2)).toFixed(3) + ')'; x.lineWidth = 1.2;
        for (const pts of G.cr) { x.beginPath(); pts.forEach((p_, j) => { const px_ = G.x + p_[0] * Rr * 1.1 * (wood ? .6 : 1), py_ = G.y + p_[1] * Rr * 1.1 * (wood ? .6 : 1); j ? x.lineTo(px_, py_) : x.moveTo(px_, py_); }); x.stroke(); }
      }
    }
    x.lineCap = 'butt'; x.globalCompositeOperation = 'source-over'; }
  /* flechas em voo */
  if (AMB.fle.length) { x.globalCompositeOperation = 'lighter'; x.lineCap = 'round';
    for (let i = AMB.fle.length - 1; i >= 0; i--) {
      const F = AMB.fle[i], q = T - F.t0; if (q < 0) continue; const u = Math.min(1, q / F.dur);
      const pos = s => { const m = 1 - s, cx_ = (F.sx + F.tx) / 2 + F.nx * F.curv * F.len, cy_ = (F.sy + F.ty) / 2 + F.ny * F.curv * F.len; return [m * m * F.sx + 2 * m * s * cx_ + s * s * F.tx, m * m * F.sy + 2 * m * s * cy_ + s * s * F.ty]; };
      const far = F.fur ? u : u * .55, sc = F.rebote ? .8 : F.cresce ? .45 + .8 * u : F.mag ? 1 - .35 * u : 1 - .78 * far, al = F.rebote ? .8 : F.cresce ? .6 + .4 * u : 1 - .5 * far, tl = F.fur ? .16 : F.mag ? .4 : .3, cr_ = F.cor ? F.cor.join(',') : '255,246,222';
      for (let k = 0; k < 10; k++) { const a = pos(Math.max(0, u - tl * k / 10)), b = pos(Math.max(0, u - tl * (k + 1) / 10)); x.strokeStyle = 'rgba(' + cr_ + ',' + (al * (1 - k / 10) * (F.fur ? .55 : .9)).toFixed(3) + ')'; x.lineWidth = Math.max(.6, (F.fur ? 2.2 : F.mag ? 5.5 : 3) * sc * (1 - k / 14)); x.beginPath(); x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.stroke(); }
      const hp = pos(u), rg = (F.mag ? (F.gelo ? 20 : 15) : F.fur ? 9 : 7) * sc + 1;
      if (F.mag && !ambSuave()) { for (let c3 = 1; c3 < 3; c3++) { const hq = pos(Math.max(0, u - .02 * c3)); x.fillStyle = 'rgba(' + (F.gelo ? (c3 === 1 ? '110,220,255' : '190,160,255') : (c3 === 1 ? '255,120,160' : '120,170,255')) + ',' + (.22 * al).toFixed(3) + ')'; x.beginPath(); x.arc(hq[0] + (c3 === 1 ? -1 : 1) * 3 * sc, hq[1], 4 * sc, 0, 6.2832); x.fill(); } if (Math.random() < dt * 40) ambFaisca(hp[0], hp[1], { n: 1, v: 30, g: 0, vida: .7, r: 1.2, cor: F.cor || [255, 228, 150], pisca: 1 }); }
      if (F.gelo) { const ang_ = T * 7; x.strokeStyle = 'rgba(225,246,255,' + (.8 * al).toFixed(3) + ')'; x.lineWidth = 1.3; x.beginPath(); for (let k = 0; k < 4; k++) { const aa = ang_ + k * Math.PI / 4; x.moveTo(hp[0] - Math.cos(aa) * rg * .9, hp[1] - Math.sin(aa) * rg * .9); x.lineTo(hp[0] + Math.cos(aa) * rg * .9, hp[1] + Math.sin(aa) * rg * .9); } x.stroke(); }
      const rg2 = rg, gg = x.createRadialGradient(hp[0], hp[1], 0, hp[0], hp[1], rg); gg.addColorStop(0, 'rgba(255,252,240,' + (.95 * al).toFixed(3) + ')'); gg.addColorStop(.4, 'rgba(' + cr_ + ',' + (.5 * al).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(' + cr_ + ',0)'); x.fillStyle = gg; x.fillRect(hp[0] - rg, hp[1] - rg, rg * 2, rg * 2);
      if (u >= 1) { AMB.fle.splice(i, 1); ambFlechaFim(F); }
    }
    x.lineCap = 'butt'; x.globalCompositeOperation = 'source-over'; }
  /* partículas (fagulhas, brasas, faíscas de arma) */
  x.globalCompositeOperation = 'lighter';
  for (let i = AMB.ps.length - 1; i >= 0; i--) {
    const p = AMB.ps[i]; p.life += dt; if (p.life >= p.max) { if (p.sangue && p.r > 1.3 && AMB.manchas.length < 80) AMB.manchas.push({ x: p.x, y: p.y, r: p.r * 1.5, t0: AMB.t, cor: p.cor }); AMB.ps.splice(i, 1); continue; }
    if (p.sangue) p.vx -= p.vx * 1.1 * dt;
    p.vy += p.g * dt - p.arr * dt; p.vx += vento * 60 * dt + (p.arr ? Math.sin(T * 3 + p.fase) * 30 * dt : 0); const px = p.x, py = p.y; p.x += p.vx * dt; p.y += p.vy * dt;
    let al_ = 1 - p.life / p.max; if (p.pisca) al_ *= .55 + .45 * Math.sin(T * (8 + p.pisca * 6) + p.fase);
    if (p.sangue) { x.globalCompositeOperation = 'source-over'; const sp = Math.hypot(p.vx, p.vy) || 1, ux = p.vx / sp, uy = p.vy / sp, ln = Math.min(46, Math.max(2, sp * .05)), cc = 'rgba(' + p.cor.join(',') + ',' + Math.min(1, 2.2 * al_).toFixed(3) + ')';
      if (p.trilha) { x.lineCap = 'round'; x.strokeStyle = cc; x.lineWidth = Math.max(.8, p.r * .7); x.beginPath(); x.moveTo(p.x - ux * ln, p.y - uy * ln); x.lineTo(p.x - ux * ln * .4, p.y - uy * ln * .4); x.stroke(); x.lineWidth = p.r * 1.5; x.beginPath(); x.moveTo(p.x - ux * ln * .4, p.y - uy * ln * .4); x.lineTo(p.x, p.y); x.stroke(); x.lineCap = 'butt'; }
      else { x.fillStyle = cc; x.beginPath(); x.ellipse(p.x, p.y, p.r * .8, p.r * (1.1 + Math.min(1.6, sp / 260)), Math.atan2(uy, ux) - Math.PI / 2, 0, 6.2832); x.fill(); }
      x.globalCompositeOperation = 'lighter'; continue; }
    if (p.fumaca) { x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(' + p.cor.join(',') + ',' + (.1 * Math.max(0, al_) * Math.min(1, p.life * 3)).toFixed(3) + ')'; x.beginPath(); x.arc(p.x, p.y, p.r * (1 + p.life * 2.6), 0, 6.28); x.fill(); x.globalCompositeOperation = 'lighter'; continue; }
    x.strokeStyle = x.fillStyle = 'rgba(' + p.cor[0] + ',' + p.cor[1] + ',' + p.cor[2] + ',' + Math.max(0, al_).toFixed(3) + ')';
    if (p.trilha) { x.lineWidth = p.r; x.beginPath(); x.moveTo(px, py); x.lineTo(p.x, p.y); x.stroke(); } else { x.beginPath(); x.arc(p.x, p.y, p.r, 0, 6.28); x.fill(); }
    if (p.flare) { const L = p.r * 5.5 * Math.max(0, al_); x.lineWidth = .8; x.beginPath(); x.moveTo(p.x - L, p.y); x.lineTo(p.x + L, p.y); x.moveTo(p.x, p.y - L); x.lineTo(p.x, p.y + L); x.stroke(); }
  }
  x.globalCompositeOperation = 'source-over';
  /* manchas de sangue que escorrem e secam */
  if (AMB.manchas.length) { for (let i = AMB.manchas.length - 1; i >= 0; i--) { const M = AMB.manchas[i], ag = T - M.t0; if (ag > 3) { AMB.manchas.splice(i, 1); continue; } x.fillStyle = 'rgba(' + M.cor[0] + ',' + M.cor[1] + ',' + M.cor[2] + ',' + (.6 * (1 - ag / 3)).toFixed(3) + ')'; x.beginPath(); x.ellipse(M.x, M.y + ag * 3, M.r, M.r * (1 + ag * .5), 0, 0, 6.2832); x.fill(); } }
  /* escuridão que fecha e vinheta sombria */
  { const vg = Math.min(.97, .38 + cu.escuro * .55 + cu.esc * .2), vk = vg.toFixed(2) + '|' + cu.escuro.toFixed(2) + '|' + AMB.cv.width;
    if (AMB.vgK !== vk) { AMB.vgK = vk; const oc = AMB.vgC || (AMB.vgC = document.createElement('canvas')); oc.width = AMB.cv.width; oc.height = AMB.cv.height; const ox = oc.getContext('2d'); ox.setTransform(AMB.dpr, 0, 0, AMB.dpr, 0, 0); const gg = ox.createRadialGradient(w / 2, h * (.55 - cu.escuro * .08), Math.min(w, h) * (.38 - cu.escuro * .22), w / 2, h / 2, Math.max(w, h) * .78); gg.addColorStop(0, 'rgba(0,0,0,0)'); gg.addColorStop(1, 'rgba(0,0,0,' + vg.toFixed(3) + ')'); ox.fillStyle = gg; ox.fillRect(0, 0, w, h); }
    x.globalAlpha = (1 - .05 * cu.escuro * (.5 + .5 * Math.sin(T * 1.4))) * (1 - .6 * Math.max(cu.div * .5, cu.ofus)); x.drawImage(AMB.vgC, 0, 0, w, h); x.globalAlpha = 1; }
  /* Fragmento de Deus Caído: luz imponente que ilumina a cena. Em combate, pulsos cegam: clarão que dura até a luz divina passar, com ondas de refração, lente gravitacional e cores que se desfazem. */
  { let fk = 1; if (cu.div > .05) { const nz = Math.sin(T * 9.7) * Math.sin(T * 4.1 + 1.3) * Math.sin(T * 2.3 + .4); if (nz > .38) fk = .12 + .5 * Math.abs(Math.sin(T * 47)); if (AMB.falhaT !== undefined && T - AMB.falhaT < 2.4) { const qf = T - AMB.falhaT; fk *= Math.sin(qf * 29) * Math.sin(qf * 11 + 1) > .05 ? .08 : .35 + .5 * Math.abs(Math.sin(qf * 61)); } }
    const D = cu.div * fk, cl = AMB.clarao, q = cl ? T - cl.t0 : 99; if (cl && q > cl.dur * 1.6) AMB.clarao = null;
    const envC = cl && q < cl.dur * 1.6 ? (q < .1 ? q / .1 : Math.exp(-(q - .1) / (cl.dur / 3))) * cl.k : 0, O = Math.max(cu.ofus * (.8 + .1 * Math.sin(T * 1.3)), envC), psi = ambSuave() ? 0 : 1;
    if (D > .02 || O > .02) {
      const lx = w * .5, ly = h * .36, R0 = Math.min(w, h) * .17, br = .85 + .1 * Math.sin(T * .8) + .05 * Math.sin(T * 2.1), DD = Math.max(D, O * .8), dpr = AMB.dpr;
      /* tudo clareia: o mundo vai ao branco enquanto o clarão dura */
      if (O > .02) { x.globalCompositeOperation = 'source-over'; x.fillStyle = 'rgba(255,250,236,' + Math.min(.93, O * .72 + Math.max(0, envC - .6) * .45).toFixed(3) + ')'; x.fillRect(0, 0, w, h); }
      /* refração: lente gravitacional (anel de Einstein que amplia e entorta o que está atrás) e ondas de choque */
      const lente = (cx_, cy_, rin, rout, mag) => { x.save(); x.beginPath(); x.arc(cx_, cy_, rout, 0, 6.2832); x.arc(cx_, cy_, Math.max(1, rin), 0, 6.2832, true); x.clip('evenodd'); const sr = rout / mag; try { x.drawImage(AMB.cv, (cx_ - sr) * dpr, (cy_ - sr) * dpr, sr * 2 * dpr, sr * 2 * dpr, cx_ - rout, cy_ - rout, rout * 2, rout * 2); } catch (e) { /* ignora */ } x.restore(); };
      lente(lx, ly, R0 * .62, R0 * 1.55 * (1 + .04 * Math.sin(T * .7)), 1.32 + .06 * Math.sin(T * 1.1));
      if (AMB.onda !== undefined && psi) for (let j = 0; j < 3; j++) { const rr = (T - AMB.onda - j * .38) * Math.max(w, h) * .38; if (rr > 4 && rr < Math.max(w, h) * .95) { const fade = Math.max(0, 1 - rr / (Math.max(w, h) * .95)) * (cl ? cl.k : .4); lente(lx, ly, rr - 16, rr + 16, 1.07); x.globalCompositeOperation = 'lighter'; for (let c = 0; c < 3; c++) { x.strokeStyle = 'rgba(' + ['255,110,150', '150,255,170', '120,160,255'][c] + ',' + (.5 * fade).toFixed(3) + ')'; x.lineWidth = 2.4; x.beginPath(); x.arc(lx, ly, rr + (c - 1) * 5, 0, 6.2832); x.stroke(); } x.globalCompositeOperation = 'source-over'; } }
      x.globalCompositeOperation = 'lighter';
      let gg = x.createRadialGradient(lx, ly, 0, lx, ly, Math.max(w, h) * .7); gg.addColorStop(0, 'rgba(255,246,214,' + (.5 * DD * br).toFixed(3) + ')'); gg.addColorStop(.25, 'rgba(255,226,160,' + (.2 * DD * br).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(255,210,150,0)'); x.fillStyle = gg; x.fillRect(0, 0, w, h);
      /* raios divinos: leques longos que giram bem devagar em sentidos opostos */
      for (let k = 0; k < 14; k++) { const ang = T * .035 * (k % 2 ? 1 : -1) + k * 6.2832 / 14, L = R0 * (5 + 2 * Math.sin(T * .5 + k * 1.7)), wd = .035 + .02 * Math.sin(T * .3 + k), ex = lx + Math.cos(ang) * L, ey = ly + Math.sin(ang) * L; gg = x.createLinearGradient(lx, ly, ex, ey); gg.addColorStop(0, 'rgba(255,240,200,' + (.17 * DD * br).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(255,240,200,0)'); x.fillStyle = gg; x.beginPath(); x.moveTo(lx, ly); x.lineTo(lx + Math.cos(ang - wd) * L, ly + Math.sin(ang - wd) * L); x.lineTo(lx + Math.cos(ang + wd) * L, ly + Math.sin(ang + wd) * L); x.closePath(); x.fill(); }
      /* anéis com dispersão: vermelho por dentro, azul por fora */
      for (let c = 0; c < 3; c++) { x.strokeStyle = 'rgba(' + ['255,120,150', '150,255,170', '130,170,255'][c] + ',' + (.34 * DD * br).toFixed(3) + ')'; x.lineWidth = 2.2; x.beginPath(); x.arc(lx, ly, R0 * (1 + .026 * c) * (1 + .02 * Math.sin(T * .7 + c * .4)), 0, 6.2832); x.stroke(); }
      x.strokeStyle = 'rgba(255,250,230,' + (.55 * DD * br).toFixed(3) + ')'; x.lineWidth = 1.2; x.beginPath(); x.arc(lx, ly, R0 * 1.034, 0, 6.2832); x.stroke();
      /* psicodelia: manchas de cor que giram em torno da lente, só enquanto a luz cega */
      if (psi && O > .05) { x.globalCompositeOperation = 'source-over'; for (let k = 0; k < 8; k++) { const a2 = T * .22 + k * .785, rd = R0 * (1.8 + .9 * Math.sin(T * .35 + k * 1.3)), bx_ = lx + Math.cos(a2) * rd * 1.6, by_ = ly + Math.sin(a2) * rd, hue = (T * 38 + k * 45) % 360; gg = x.createRadialGradient(bx_, by_, 0, bx_, by_, R0 * 1.6); gg.addColorStop(0, 'hsla(' + hue.toFixed(0) + ',100%,62%,' + (.2 * O).toFixed(3) + ')'); gg.addColorStop(1, 'hsla(' + hue.toFixed(0) + ',100%,62%,0)'); x.fillStyle = gg; x.fillRect(bx_ - R0 * 1.6, by_ - R0 * 1.6, R0 * 3.2, R0 * 3.2); } }
      /* o próprio fragmento: núcleo escuro que dobra a luz ao redor, com brilho que respira na borda */
      x.globalCompositeOperation = 'source-over'; gg = x.createRadialGradient(lx, ly, 0, lx, ly, R0 * .5); gg.addColorStop(0, 'rgba(12,8,24,' + (.6 * D).toFixed(3) + ')'); gg.addColorStop(.7, 'rgba(30,20,60,' + (.3 * D).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = gg; x.beginPath(); x.arc(lx, ly, R0 * .5, 0, 6.2832); x.fill();
      x.globalCompositeOperation = 'source-over';
      if (D > .5 && Math.random() < dt * 5) ambFaisca(lx + (Math.random() - .5) * R0 * 3, ly + (Math.random() - .5) * R0 * 2, { n: 1, v: 6, arr: 12, vida: 2.6, r: 1.4, cor: [255, 240, 200], pisca: 3, flare: true });
    }
  }
  /* Dardo Dourado sendo conjurado: anéis e pontos de luz convergem na palma do Fragmento, a esfera cresce e pulsa */
  if (AMB.conj && !AMB.conj.fimPend && T - AMB.conj.t0 > .6 && !(C && C.foes && C.foes.some(f_ => f_.conj && !f_.morto))) AMB.conj = null;   // conjuração desfeita por qualquer meio (morte, fim do combate)
  if (AMB.conj) { const C_ = AMB.conj, q = T - C_.t0, k = Math.min(1, q / 2.2), ox = w * C_.xr, oy = h * .34, R0 = Math.min(w, h) * .1;
    x.globalCompositeOperation = 'lighter';
    for (let j = 0; j < 4; j++) { const ph = (T * .9 + j / 4) % 1, r = R0 * (2.8 * (1 - ph) + .3); x.strokeStyle = 'rgba(255,224,140,' + (.55 * ph * k).toFixed(3) + ')'; x.lineWidth = 1.4; x.beginPath(); x.arc(ox, oy, r, 0, 6.2832); x.stroke(); }
    for (let i = 0; i < 8; i++) { const ph = (T * .8 + i / 8) % 1, th = T * 2.2 + i * .785, r = R0 * (2.4 * (1 - ph) + .25); x.fillStyle = 'rgba(255,238,180,' + (.8 * ph * k).toFixed(3) + ')'; x.beginPath(); x.arc(ox + Math.cos(th) * r, oy + Math.sin(th) * r, 1.6, 0, 6.2832); x.fill(); }
    const gg = x.createRadialGradient(ox, oy, 0, ox, oy, R0 * (.5 + .9 * k) * (1 + .1 * Math.sin(T * 9))); gg.addColorStop(0, 'rgba(255,250,225,' + (.9 * k).toFixed(3) + ')'); gg.addColorStop(.4, 'rgba(255,214,120,' + (.5 * k).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(255,190,90,0)'); x.fillStyle = gg; x.beginPath(); x.arc(ox, oy, R0 * 1.6, 0, 6.2832); x.fill();
    x.globalCompositeOperation = 'source-over'; }
  /* tempestade: relâmpagos */
  if (cu.trov > .08 && !ambSuave()) { AMB.proxRaio -= dt; if (AMB.proxRaio <= 0) { AMB.raio = { t: 0, x: w * (.15 + Math.random() * .7), pts: null, sheet: Math.random() > .22 + .5 * cu.trov }; AMB.proxRaio = (46 - 36 * cu.trov) * (.45 + Math.random() * 1.1); } }
  if (AMB.raio) {
    const r = AMB.raio; r.t += dt; const f = r.t < .08 ? 1 : r.t < .14 ? .2 : r.t < .22 ? .75 : Math.max(0, 1 - (r.t - .22) * 3.2);
    if (!r.pts) { r.pts = [[r.x, 0]]; let px = r.x, py = 0; while (py < h * .55) { px += (Math.random() - .5) * 70; py += 30 + Math.random() * 45; r.pts.push([px, py]); } }
    if (!r.sheet && f > 0 && r.t < .3) { x.strokeStyle = 'rgba(225,235,255,' + (.9 * f).toFixed(2) + ')'; x.lineWidth = 2; x.shadowColor = 'rgba(180,205,255,.9)'; x.shadowBlur = 14; x.beginPath(); r.pts.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke(); x.shadowBlur = 0; }
    if (r.sheet) { const gg = x.createRadialGradient(r.x, h * .2, 10, r.x, h * .2, Math.max(w, h) * .75); gg.addColorStop(0, 'rgba(210,222,255,' + (.3 * f).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(190,205,240,0)'); x.fillStyle = gg; x.fillRect(0, 0, w, h); }
    else { x.fillStyle = 'rgba(205,220,255,' + (.34 * f).toFixed(3) + ')'; x.fillRect(0, 0, w, h); }
    if (r.t > 1.4) AMB.raio = null;
  }
  /* clarões de eventos */
  if (AMB.flash > .003) { x.fillStyle = 'rgba(' + AMB.flashCor.join(',') + ',' + Math.min(.6, AMB.flash).toFixed(3) + ')'; x.fillRect(0, 0, w, h); AMB.flash *= Math.exp(-dt * 7); }
}
function atualizarAmbiente() {
  const R = document.documentElement;
  try {
    if (R.getAttribute('data-tema') !== 'ambiente') { AMB_ATTR.forEach(a => R.removeAttribute(a)); AMB.on = false; if (AMB.raf) cancelAnimationFrame(AMB.raf); AMB.raf = 0; const o = document.getElementById('amb'); if (o) o.style.display = 'none'; return; }
    let o = document.getElementById('amb');
    if (!o) { o = document.createElement('div'); o.id = 'amb'; o.setAttribute('aria-hidden', 'true'); o.innerHTML = '<canvas></canvas>'; document.body.insertBefore(o, document.body.firstChild); AMB.cv = o.firstChild; AMB.cx = AMB.cv.getContext('2d'); AMB.cur = { fl: [], fz: [] }; AMB.w = 0; window.addEventListener('resize', ambAjusta); }
    o.style.display = 'block';
    const e = estadoAmbiente();
    R.setAttribute('data-ceu', e.ceu); R.setAttribute('data-reg', e.reg); R.setAttribute('data-clima', e.clima); R.setAttribute('data-luz', e.luz);
    AMB.dir = e.rv ? e.rv.dir : ((e.reg + (S && S.tempo ? S.tempo.dia : 0)).split('').reduce((a, c) => a + c.charCodeAt(0), 0) % 2) ? 1 : -1;
    AMB.alvo = ambAlvos(e);
    { const k = S && S.tempo ? S.tempo.dia + ':' + S.tempo.turno + ':' + (C ? C.rodada : 0) : '-'; if (AMB.turno !== k) { AMB.turno = k; if (AMB.t - AMB.pulso0 >= AMB_PULSO) AMB.pulso0 = AMB.t; else AMB.fila = true; } }
    if (!AMB.on) { AMB.on = true; AMB.last = 0; ambAjusta(); AMB.raf = requestAnimationFrame(ambQuadro); }
  } catch (x) { /* sem estado de jogo ainda */ }
}
FX = ambEvento;
function aplicarTema(id) {
  if (!TEMAS.some(t => t[0] === id)) id = '';
  const R = document.documentElement;
  if (id) R.setAttribute('data-tema', id); else R.removeAttribute('data-tema');
  if (id) R.setAttribute('data-duro', ''); else R.removeAttribute('data-duro');   // bordas retas e acentos fortes em todos os temas que não são o padrão
  try { localStorage.setItem(TEMA_KEY, id); } catch (e) { /* ignora */ }
  atualizarAmbiente();
}
function seletorTema() {
  return '<select class="tema" id="tema" aria-label="Tema visual" title="Tema visual">' + TEMAS.map(([k, n]) => '<option value="' + k + '"' + (temaAtual() === k ? ' selected' : '') + '>' + n + '</option>').join('') + '</select>' +
    '<button class="fxbtn' + (fxLigado() ? '' : ' off') + '" type="button" aria-pressed="' + fxLigado() + '" aria-label="Clarões e relâmpagos" title="Clarões e relâmpagos: ' + (fxLigado() ? 'ligados' : 'desligados') + '">⚡</button>';
}
function topo() {
  const pc = S.pc, V = hudVis(), vp = hudPc(V);
  return '<header class="top' + (UIM.topo ? ' ab' : '') + '"><div class="marca">Mountain Realm' + botaoFS() + '<button class="topmais" type="button" data-topo="1" aria-expanded="' + UIM.topo + '" title="Mostrar ou ocultar o resto do status">' + (UIM.topo ? '▴ menos' : '▾ mais') + '</button>' + seletorTema() + '<small>RPG de mesa · OSR · v' + VERSAO + '</small></div>' +
    '<div class="stat hp">PV<b>' + Math.max(0, vp.hp) + ' / ' + pc.maxhp + '</b>' + (vp.veneno ? '<span class="luz-ind luz-nenhuma" title="Envenenado">☠ veneno</span>' : '') + luzSelo() + chipsEf(vp) + barraHP(vp.hp) + '</div>' +
    '<div class="stat">CA<b>' + caPc(vp) + (vp.esc > 0 ? ' <small>✦</small>' : '') + '</b></div>' + (pc.maxSlots ? '<div class="stat">Magia<b>' + vp.slots + '/' + pc.maxSlots + '</b>' + pipsMag(vp) + '</div>' : '') +
    '<div class="stat sec">Nível<b>' + pc.nivel + '</b></div>' +
    '<div class="stat sec">XP<b>' + pc.xp + (pc.nivel < NIVEL_MAX ? '/' + XP_NIVEL[pc.nivel + 1] : '') + '</b></div>' +
    '<div class="stat sec">Ouro<b class="ouro">' + pc.po + ' po</b></div>' +
    '<div class="stat sec">Rações<b>' + pc.racoes + '</b></div>' +
    '<div class="stat">Tochas<b class="tocha">' + pc.tochas + (pc.oleo ? ' · óleo ' + pc.oleo : '') + '</b></div>' +
    '<div class="stat">Luz<b class="luz-' + luzClasse() + '">' + luzTxt() + '</b><em class="amb">' + ambiente().txt + '</em></div></header>';
}
function abas() {
  const l = [['jogo', 'Aventura'], ['ficha', 'Ficha'], ['mochila', 'Mochila'], ['mapa', 'Mapa'], ['diario', 'Diário'], ['regras', 'Regras']];
  return '<nav class="abas" role="tablist">' + l.map(([k, n]) => '<button class="aba" role="tab" aria-selected="' + (ABA === k) + '" data-aba="' + k + '">' + n + '</button>').join('') + '</nav>';
}

/* Pergunta de quantidade (loja): −, campo numérico, +, máximo e o total em moedas. ↑/↓ mudam 1 (Shift: 5); Enter confirma; Esc cancela. */
function qtdHTML() {
  if (typeof QTD === 'undefined' || !QTD) return '';
  return '<div class="qtdbox" role="group" aria-label="Quantidade"><div class="qt">' + esc(QTD.verbo) + ' <b>' + esc(QTD.nome) + '</b> <small>' + QTD.preco + ' po cada' + (QTD.verbo === 'Comprar' ? ' · você tem ' + QTD.tem : ' · você tem ' + QTD.tem) + '</small></div>'
    + '<div class="qc"><input id="qtdin" type="text" inputmode="numeric" pattern="[0-9]*" autocomplete="off" maxlength="2" value="' + QTD.val + '" aria-label="Quantidade (1 a ' + QTD.max + ')"><button class="mini" data-qd="-1" aria-label="Diminuir">−</button><button class="mini" data-qd="1" aria-label="Aumentar">+</button><button class="mini" data-qd="max">máx. ' + QTD.max + '</button>'
    + '<span class="qtot">Total: <b id="qtdtot">' + QTD.tot + '</b> po</span></div></div>';
}
function qtdAtualiza() { const i = document.getElementById('qtdin'), t = document.getElementById('qtdtot'); if (i && QTD) i.value = QTD.val; if (t && QTD) t.textContent = QTD.tot; }
function qtdFoco() { if (typeof QTD === 'undefined' || !QTD) return; const i = document.getElementById('qtdin'); if (i && (!QTD.focado || !document.activeElement || document.activeElement === document.body)) { QTD.focado = true; const f = () => { const j = document.getElementById('qtdin'); if (j && QTD) { j.focus(); j.select(); } }; f(); setTimeout(f, 60); } }
document.addEventListener('keydown', e => {
  const tg = e.target; if (!tg || tg.id !== 'qtdin' || !QTD) return;
  const k = e.key;
  if (k === 'ArrowUp' || k === 'ArrowDown') { e.preventDefault(); e.stopImmediatePropagation(); qtdSet(QTD.val + (k === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 5 : 1)); qtdAtualiza(); tg.select(); }
  else if (k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); e.stopImmediatePropagation(); qtdSet(tg.value); qtdAtualiza(); KBD = true; const nav = navegaveis(), alvo = vizinho(tg, nav, k); if (alvo) focar(alvo); }
  else if (k === 'Enter') { e.preventDefault(); e.stopImmediatePropagation(); qtdSet(tg.value); qtdOk(); if (S && S.pc && !C) gravar(); }
  else if (k === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); qtdCancela(); }
  else e.stopImmediatePropagation();
}, true);
/* roda do mouse sobre o campo: para cima aumenta, para baixo diminui */
document.addEventListener('wheel', e => { const tg = e.target; if (!tg || tg.id !== 'qtdin' || !QTD) return; e.preventDefault(); if (e.deltaY) { qtdSet(QTD.val + (e.deltaY < 0 ? 1 : -1) * (e.shiftKey ? 5 : 1)); qtdAtualiza(); } }, { passive: false, capture: true });
document.addEventListener('input', e => { const tg = e.target; if (!tg || tg.id !== 'qtdin' || !QTD) return; const t = document.getElementById('qtdtot'); const lim = tg.value.replace(/\D/g, ''); if (lim !== tg.value) tg.value = lim; const n = +lim; if (lim !== '' && n >= 1) { qtdSet(n); if (t) t.textContent = QTD.tot; } });
document.addEventListener('change', e => { const tg = e.target; if (tg && tg.id === 'qtdin' && QTD) { qtdSet(tg.value); qtdAtualiza(); } });
function render() {
  const app = $app();
  if (!S || !S.pc) return;
  const keep = app.querySelector('.log') ? app.querySelector('.log').scrollTop : 0;
  const view = { jogo: vJogo, ficha: vFicha, mochila: vMochila, mapa: vMapa, diario: vDiario, regras: vRegras }[ABA]();
  app.innerHTML = topo() + abas() + '<div class="conteudo">' + view + '</div>';
  const log = app.querySelector('.log');
  if (log) log.scrollTop = log.scrollHeight;
  else { const r = app.querySelector('.rolavel'); if (r && ABA !== 'jogo') r.scrollTop = 0; }
  atualizarAmbiente();
  qtdFoco();
}

/* cabeçalho de seção recolhível (aparece só em telas pequenas) */
const secHd = (k, t) => '<button class="sechd' + (UIM[k] ? '' : ' fechada') + '" type="button" data-sec="' + k + '" aria-expanded="' + UIM[k] + '">' + t + '<i>' + (UIM[k] ? '▾' : '▸') + '</i></button>';
function vJogo() {
  const t = cur(), tr = trilhas();
  let h = '<div class="local"><span class="faixa">' + esc(t.nome) + '</span><span>' + (S.reg === 'deepcalls' ? 'sala ' + numeroSala(S.loc) : 'faixa ' + String(S.loc + 1).padStart(2, '0') + '/' + String(tr.length).padStart(2, '0')) + ' · ' + esc(reg().nome) + (S.reg === 'deepcalls' ? ' · nível ' + S.dc.prof : '') + '</span><span class="tempo">dia ' + S.tempo.dia + ' · turno ' + S.tempo.turno + '</span></div>';
  h += '<div class="palco">';
  if (C) {
    const V = hudVis(), vp = hudPc(V);
    h += secHd('combate', '⚔ Combate · rodada ' + C.rodada + ' · ' + vivos().length + ' inimigo(s)') + '<div class="combate' + (UIM.combate ? '' : ' fechado') + '"><div><h4>Inimigos</h4>' + C.foes.map((f, i) => {
      const fv = hudFoe(V, f, i), p = Math.max(0, fv.hp) / f.max;
      if (f.oculta && !fv.morto) return '<div class="crit oculta"><span>??? <span class="chip" title="Escondida nas sombras do teto: não pode ser alvejada até ser iluminada ou atacar">👁 Oculta</span></span><span class="num">CA ? · ?/?</span><div class="barra"><i style="width:0%"></i></div></div>';
      return '<div class="crit ' + (fv.morto || fv.fugiu || f.amigo ? 'morto' : '') + '"><span>' + esc(f.nome) + (f.alt === 'teto' && !fv.morto ? ' <span class="chip" title="No teto: golpes corpo a corpo não alcançam">🕷 No teto</span>' : '') + (f.caida > 0 && !fv.morto ? ' <span class="chip mal" title="Caída: ataques contra ela +2">🔻 Caída</span>' : '') + (f.arco ? ' <small title="empunha um arco">🏹</small>' : '') + (fv.dorme > 0 ? '<span class="chip mal" title="Dormindo ou atordoado: perde as rodadas">💤 Sono ' + fv.dorme + '</span>' : '') + '</span><span class="num">CA ' + f.ac + ' · ' + Math.max(0, fv.hp) + '/' + f.max + '</span><div class="barra"><i style="width:' + Math.round(p * 100) + '%;background:var(--rust)"></i></div></div>';
    }).join('') + '</div><div><h4>Seu grupo · rodada ' + C.rodada + '</h4>' +
      '<div class="crit"><span>' + esc(S.pc.nome) + (vp.veneno ? ' <small>☠ envenenado</small>' : '') + luzSelo() + chipsEf(vp) + '</span><span class="num">' + caBadge(caPc(vp), vp.esc) + ' · ' + Math.max(0, vp.hp) + '/' + S.pc.maxhp + (S.pc.maxSlots ? ' ' + pipsMag(vp) : '') + '</span>' + barraHP(vp.hp) + '</div>' +
      S.pc.comp.map((c, i) => { const cv = hudComp(V, c, i); return '<div class="crit ' + (cv.hp <= 0 ? 'morto' : '') + '"><span>' + esc(c.nome) + luzSelo(c) + chipsEf({ esc: cv.esc, ben: cv.ben, dorme: cv.dorme, dc: cv.dc, preso: cv.preso, ven: cv.ven, eng: cv.eng, suf: cv.suf, doe: cv.doe, fome: cv.fome, cego: cv.cego }) + '</span><span class="num">' + caBadge((c.ac || 10) + (cv.esc > 0 ? 4 : 0), cv.esc) + ' · ' + Math.max(0, cv.hp) + '/' + c.max + (c.maxSlots ? ' <span class="pips" title="Espaços de magia: ' + cv.sl + '/' + c.maxSlots + '">' + '●'.repeat(Math.max(0, Math.min(c.maxSlots, cv.sl))) + '○'.repeat(Math.max(0, c.maxSlots - Math.max(0, cv.sl))) + '</span>' : '') + '</span>' + barraPct(cv.hp, c.max) + '</div>'; }).join('') + '</div></div>';
  } else if (S.pc.comp.length) {
    h += '<div class="aviso">Companheiros: ' + S.pc.comp.map(c => esc(c.nome) + ' (CA ' + (c.ac || 10) + ' · ' + c.hp + '/' + c.max + ')' + (tochaAl(c) ? ' ◆ ' + (tipoAl(c) === 'lamp' ? 'lamparina ' : 'tocha ') + tochaAl(c) : '') + (c.fome > 0 ? ' faminto' : '')).join(', ') + '</div>';
  }
  const agora = performance.now(), pend = logPend(); clearTimeout(AMB.logTm); if (pend.length) AMB.logTm = setTimeout(render, Math.max(30, Math.min(...pend.map(l => l.t)) - agora + 10));
  h += secHd('log', '📜 Narrativa') + '<div class="log' + (UIM.log ? '' : ' fechado') + '" aria-live="polite">' + S.log.filter(l => !(l.t && l.t > agora && l.t < agora + 20000)).map(l => '<p class="' + l.k + '">' + l.h + '</p>').join('') + '</div>';
  if (S.fim && !pend.length) h += fimHTML();
  if (C && C.relogio && C.relogio.ini && !pend.length) { const el = (Date.now() - C.relogio.ini) / 1000; h += '<div class="relogio"><span>Dardo Dourado conjurado: aja antes que acabe o tempo</span><div class="rb"><i style="animation-duration:' + (C.relogio.ms / 1000) + 's;animation-delay:-' + el.toFixed(2) + 's"></i></div></div>'; }
  if (typeof QTD !== 'undefined' && QTD && !UIM.cmd) UIM.cmd = true;
  h += secHd('cmd', '⌨ Comandos · ' + OPTS.length) + '<div class="opcoes' + (UIM.cmd ? '' : ' fechado') + '">' + qtdHTML() + OPTS.map((o, i) => '<button class="op ' + (pend.length ? 'espera ' : '') + (o.cls || '') + '" data-op="' + i + '"><span class="n">' + (i + 1 <= 9 ? i + 1 : '·') + '</span>' + o.t + '</button>').join('') + '</div></div>';
  return h;
}
const regioesCruzadas = () => Math.max(1, Object.keys(S.visit || {}).filter(k => k.startsWith('r:')).length);
function fimHTML() {
  const f = S.fim, pc = S.pc;
  if (f.tipo === 'vitoria') return '<div class="fim"><h2>Governante do Reino das Montanhas</h2><p>' + esc(pc.nome) + ', ' + ANCESTRALIDADES[pc.anc].nome + ' e ' + CLASSES[pc.cls].nome + ', cruzou ' + regioesCruzadas() + (regioesCruzadas() === 1 ? ' região' : ' regiões') + ', devolveu a Coroa e foi nomeado pelo último Príncipe o novo governante do Reino das Montanhas. Dia ' + S.tempo.dia + ', nível ' + pc.nivel + '.</p></div>';
  if (f.tipo === 'beijo') return '<div class="fim"><h2>O beijo da Dama</h2><p>' + esc(pc.nome) + ' aceitou o preço. A Dama Sombria agora tem um novo acompanhante, que sorri e já não escolhe o próprio caminho.</p></div>';
  if (f.tipo === 'besta') return '<div class="fim"><h2>A caçada venceu</h2><p>Beastbane tomou o resto de ' + esc(pc.nome) + '. Agora há uma besta nas ruínas, e ela tem o seu nome.</p></div>';
  return '<div class="fim"><h2>' + esc(pc.nome) + ' morreu</h2><p>' + esc(f.causa) + '. Nível ' + pc.nivel + ', dia ' + S.tempo.dia + '. As montanhas guardam mais ossos.</p></div>';
}

/* Habilidades de classe com estado: aparecem na ficha, para o jogador saber o que tem e o que já gastou. */
function habilidadesClasse(pc) {
  const o = [];
  if (pc.cls === 'sacerdote') o.push({ nome: 'Expulsar Mortos', txt: 'Em combate, rola 2d6 + nível contra 7 + DV de cada morto-vivo (esqueletos, mãos que arranham, sombras, múmias, cavaleiros, carniçais, amálgamas). Quem falha resiste; quem passa é desfeito. Chefes mortos (Rei Sem Nome, Rei Que Vive, Guerreiro Caído) só recuam e perdem 2 rodadas. Uma vez por descanso.', ok: !pc.usado.expulsar, estado: pc.usado.expulsar ? 'usado' : 'disponível' });
  if (pc.cls === 'guerreiro') o.push({ nome: 'Segundo Fôlego', txt: 'Cura 1d8 + nível. Volta a cada abate e a cada descanso.', ok: !pc.usado.folego, estado: pc.usado.folego ? 'usado' : 'disponível' });
  if (pc.cls === 'andarilho') o.push({ nome: 'Ataque furtivo', txt: '+' + Math.ceil(pc.nivel / 2) + 'd6 uma vez por combate: na punhalada logo depois de uma esquiva (a preferida), contra alvo dormindo ou na rodada da surpresa. +2 em armadilhas e furtividade.', ok: true, estado: 'sempre' });
  return o;
}
function vFicha() {
  const pc = S.pc, cl = CLASSES[pc.cls], an = ANCESTRALIDADES[pc.anc];
  let h = '<div class="rolavel"><div class="bloco"><h3>' + esc(pc.nome) + '<small>' + an.nome + ' · ' + cl.nome + ' · nível ' + pc.nivel + '</small></h3>';
  h += '<div class="atrs">' + Object.keys(NOME_ATR).map(k => '<div class="atr"><span>' + k + '</span><b>' + pc.atr[k] + '</b><em>' + sgn(mod(pc.atr[k])) + '</em></div>').join('') + '</div></div>';
  h += '<div class="bloco"><h3>Combate</h3><p class="aviso">CA ' + ac() + ' · ataque ' + sgn(bonusAtk()) + ' · dano ' + esc((ITENS[pc.eq.arma] || { dmg: '1d2' }).dmg) + (penalReq(ITENS[pc.eq.arma]) > 0 ? ' · arma exige ' + ITENS[pc.eq.arma].reqAtr + ' ' + ITENS[pc.eq.arma].reqMin + ' (penalidade -' + penalReq(ITENS[pc.eq.arma]) + ')' : '') + (pc.cicatrizes ? ' · ' + pc.cicatrizes + ' cicatriz(es): a CD para resistir à morte sobe 2 por cicatriz' : '') + '</p>';
  const wP = ITENS[pc.eq.arma], wS = ITENS[pc.eq.arma2];
  const notaMao = wP && maoUnica(wP) ? ' · usada com uma mão (-2 ataque, -1 dano)' : (wP && wP.duas ? ' · duas mãos' : (empunhaDuas(wP) ? ' · empunhada com as duas mãos' : ''));
  h += '<div class="lista"><div class="item"><div class="nm">Mão principal<small>' + (wP ? esc(wP.nome) + notaMao : 'desarmado') + '</small></div></div>' +
    '<div class="item"><div class="nm">Mão secundária<small>' + (luzNaMao() ? '<b class="luz-mao">' + (pc.tochaTurnos > 0 ? 'Tocha acesa · ' + pc.tochaTurnos : 'Lamparina acesa · ' + pc.lampTurnos) + ' turnos</b> · ocupa a mão' + (wS || pc.eq.escudo ? ' · ' + esc((wS || ITENS[pc.eq.escudo]).nome) + ' fora de uso' : '') : (wS ? esc(wS.nome) + ' · golpe extra a cada turno (ataque -' + penalDual('sec') + ', principal -' + penalDual('main') + ')' : pc.eq.escudo ? esc(ITENS[pc.eq.escudo].nome) + ' (escudo)' : (wP && wP.duas && !maoUnica(wP) ? 'ocupada pela arma de duas mãos' : (pc.luzChao ? 'livre · luz no chão' : (S.pc.comp.some(c => tochaAl(c) > 0) ? 'livre · luz com ' + esc(S.pc.comp.filter(c => tochaAl(c) > 0).map(c => c.nome).join(', ')) : 'livre'))))) + '</small></div>' + (wS || pc.eq.escudo ? '<div class="acoes"><button class="mini" data-uneq="' + (wS ? 'arma2' : 'escudo') + '">Guardar</button></div>' : '') + '</div>' +
    '<div class="item"><div class="nm">Armadura<small>' + (pc.eq.armadura ? esc(ITENS[pc.eq.armadura].nome) + ' · reduz ' + reducaoDano() + ' de dano por golpe' + (penalArmadura(ITENS[pc.eq.armadura]) ? ' · FOR baixa: -' + penalArmadura(ITENS[pc.eq.armadura]) + ' de CA' : '') : 'nenhuma') + '</small></div></div></div></div>';
  { const es = []; if (pc.veneno) es.push(['☠ Envenenado', 'Perde vida com o tempo e não pode dormir. Cura: Antídoto, Curandeiro ou vencer o veneno (CON).']);
    if (pc.doente) es.push(['🤢 Doente', 'Podridão: o próximo descanso recupera só 1 PV e depois a doença passa. O Antídoto cura na hora.']);
    if (pc.b.confuso > 0) es.push(['✺ Confuso · ' + pc.b.confuso, '-2 nos ataques por mais ' + pc.b.confuso + ' rodada(s).']);
    if (pc.b.cego > 0) es.push(['◐ Cego · ' + pc.b.cego, '-2 nos ataques por mais ' + pc.b.cego + ' rodada(s).']);
    if (pc.b.ferrugem > 0) es.push(['🦠 Arma enferrujada', '-1 de dano. Descansar não resolve: só o conserto numa forja ou refúgio (5 a 10 po).']);
    if (pc.fome > 0) es.push(['🍖 Faminto', 'Sem ração: perde 1 PV por refeição que falta.']);
    if (pc.b.aquecido > 0) es.push(['♨ Aquecido · ' + pc.b.aquecido, 'Protege do frio.']);
    estadosPc().forEach(e => es.push(ESTADO_PC[e.k].map((t, i) => i === 0 && e.n ? t + ' · ' + e.n : t)));
    if (es.length) h += '<div class="bloco"><h3>Estados</h3><div class="lista">' + es.map(x => '<div class="item"><div class="nm">' + x[0] + '<small>' + esc(x[1]) + '</small></div></div>').join('') + '</div></div>'; }
  h += '<div class="bloco"><h3>Habilidades</h3><div class="lista"><div class="item"><div class="nm">' + cl.nome + '<small>' + esc(cl.desc) + '</small></div></div><div class="item"><div class="nm">' + an.nome + '<small>' + esc(an.desc) + '</small></div></div></div></div>';
  { const hs = habilidadesClasse(pc); if (hs.length) h += '<div class="bloco"><h3>Habilidades de classe</h3><div class="lista">' + hs.map(x => '<div class="item"><div class="nm">' + x.nome + '<small>' + esc(x.txt) + '</small></div><span class="tag' + (x.ok ? ' eq' : '') + '">' + x.estado + '</span></div>').join('') + '</div></div>'; }
  if (pc.maxSlots > 0 || pc.spells.length) {
    h += '<div class="bloco"><h3>Magias<small>' + pc.slots + '/' + pc.maxSlots + ' espaços</small></h3><div class="lista">' + (Object.values(poderMagico()).some(v => v) ? '<div class="item"><div class="nm">Foco mágico equipado<small>' + esc(textoMag(Object.fromEntries(Object.entries(poderMagico()).filter(([k, v]) => v)))) + '</small></div></div>' : '') + pc.spells.map(id => '<div class="item"><div class="nm">' + MAGIAS[id].nome + '<small>' + esc(MAGIAS[id].desc) + '</small></div></div>').join('') + '</div></div>';
  }
  if (pc.sede > 0) h += '<div class="bloco"><h3>Sede da Caça<small>' + pc.sede + ' / 10</small></h3><p class="aviso">Cada besta morta por Beastbane aumenta a sede. Em 3: +1 dano. Em 5: você enxerga no escuro. Em 6+: a caçada corrói seu Carisma. Em 10: você vira a besta. Reduza com a Piscina de Cristal, os túmulos de Shadowlorn, ou deixando a lâmina.</p></div>';
  if (pc.comp.length) h += '<div class="bloco"><h3>Companheiros</h3><div class="lista">' + pc.comp.map(c => '<div class="item"><div class="nm">' + esc(c.nome) + luzSelo(c) + (c.fome > 0 ? '<span class="tag">faminto</span>' : '') + (c.veneno ? '<span class="tag" title="Envenenado: perde vida até ser curado">☠ envenenado</span>' : '') + (c.doente ? '<span class="tag" title="Doente: o próximo descanso cura só 1 PV">🤢 doente</span>' : '') + (c.engol ? '<span class="tag">' + (c.engol.resp > 0 ? '🫧 engolfado' : '😮‍💨 sufocando') + '</span>' : '') + (c.teia ? '<span class="tag">🕸 preso</span>' : '') + '<small>nível ' + (c.nivel || 1) + (c.nivel >= NIVEL_MAX_ALIADO ? ' (máx.)' : ' · XP ' + (c.xp || 0) + '/' + XP_ALIADO[(c.nivel || 1) + 1]) + (c.pend ? ' · melhoria pendente' : '') + '<br>PV ' + c.hp + '/' + c.max + ' · CA ' + c.ac + ' · ataque ' + sgn(c.atk) + ' · ' + c.dmg + '</small>' + barraPct(c.hp, c.max) + '</div></div>').join('') + '</div></div>';
  return h + '</div>';
}
/* diferença em relação ao que está equipado, para ajudar a decidir */
function requisitoTxt(id) {
  const pc = S.pc, it = ITENS[id];
  if (it.tipo === 'armadura' && !it.reqAtr) return 'Sem exigência de Força: qualquer um veste.';
  if (it.tipo === 'escudo') {
    const v = pc.atr.FOR, def = deficitReq(it);
    if (def >= LIM_ARMADURA) return 'Exige FOR ' + it.reqMin + '. Você tem ' + v + ': pesado demais para erguer.';
    if (def > 0) return 'Exige FOR ' + it.reqMin + '. Você tem ' + v + ': -' + def + ' de CA.';
    return 'Exige FOR ' + it.reqMin + '. Você tem ' + v + ': requisito cumprido.';
  }
  if (it.tipo === 'armadura') {
    const v = pc.atr.FOR, def = deficitReq(it);
    if (def >= LIM_ARMADURA) return 'Exige FOR ' + it.reqMin + '. Você tem ' + v + ': pesada demais para vestir.';
    if (def > 0) return 'Exige FOR ' + it.reqMin + '. Você tem ' + v + ': -' + def + ' de CA e de furtividade (a redução de dano se mantém).';
    return 'Exige FOR ' + it.reqMin + '. Você tem ' + v + ': requisito cumprido.';
  }
  if (it.tipo === 'escudo' && !it.reqAtr) return 'Sem exigência de Força.';
  if (it.tipo === 'arma' && it.reqAtr) {
    const v = pc.atr[it.reqAtr], def = deficitReq(it);
    if (def >= 4) return 'Exige ' + it.reqAtr + ' ' + it.reqMin + '. Você tem ' + v + ': pesada demais para empunhar.';
    if (def > 0) {
      const pen = penalReq(it);
      if (empunhaDuas(it)) return 'Exige ' + it.reqAtr + ' ' + it.reqMin + '. Você tem ' + v + ': com as duas mãos, ' + (pen > 0 ? '-' + pen + ' em ataque e dano (em vez de -' + Math.min(3, def) + ')' : 'sem penalidade') + '.';
      return 'Exige ' + it.reqAtr + ' ' + it.reqMin + '. Você tem ' + v + ': -' + def + ' em ataque e dano' + (aceitaDuasMaos(it) ? ' (com as duas mãos: -' + Math.max(0, Math.min(3, def) - 2) + ')' : '') + '.';
    }
    return 'Exige ' + it.reqAtr + ' ' + it.reqMin + '. Você tem ' + v + ': requisito cumprido.';
  }
  return '';
}
function comparar(id) {
  const pc = S.pc, it = ITENS[id];
  if (it.tipo === 'arma') {
    const at = ITENS[pc.eq.arma], f = w => mediaDados(w.dmg) + (w.plus || 0) + (w.bonus || 0) * 0.5;
    const v = f(it) - (at ? f(at) : 1.5);
    return ' · comparado ao equipado: ' + (v >= 0 ? '+' : '') + v.toFixed(1).replace('.', ',') + ' de dano efetivo';
  }
  if (it.tipo === 'armadura' || it.tipo === 'escudo') {
    const at = ITENS[it.tipo === 'armadura' ? pc.eq.armadura : pc.eq.escudo], v = it.ac - (at ? at.ac : 0);
    const r = it.tipo === 'armadura' ? (it.red || 0) - (at ? at.red || 0 : 0) : 0;
    return ' · comparado ao equipado: CA ' + sgn(v) + (it.tipo === 'armadura' ? ', redução ' + sgn(r) : '');
  }
  return '';
}
function vMochila() {
  const pc = S.pc, vistos = {};
  let h = '<div class="rolavel">' + (AVISO ? '<div class="aviso-eq" role="status">' + esc(AVISO) + '</div>' : '') + '<div class="bloco"><h3>Carga<small>po ' + pc.po + ' · tesouro ' + valorTesouro() + ' po · ' + pc.racoes + ' rações · ' + pc.tochas + ' tochas</small></h3>';
  h += '<p class="aviso">Tesouro vira XP quando você o gasta num refúgio, ou moedas (metade do valor) quando você o vende.</p><div class="lista">';
  const arr = pc.inv.filter(id => { if (vistos[id]) return false; vistos[id] = true; return true; });
  if (!arr.length) h += '<div class="item"><div class="nm"><small>Nada além de ração e tochas.</small></div></div>';
  for (const id of arr) {
    const it = ITENS[id], n = contaItem(id);
    const eqP = pc.eq.arma === id, eqS = pc.eq.arma2 === id;
    const eq = eqP || eqS || pc.eq.armadura === id || pc.eq.escudo === id;
    const eqv = ['arma', 'armadura', 'escudo'].includes(it.tipo);
    h += '<div class="item"><div class="nm">' + esc(it.nome) + (n > 1 ? ' ×' + n : '') + (eqP && eqS ? '<span class="tag eq">nas duas mãos</span>' : eqP && empunhaDuas(it) ? '<span class="tag eq">duas mãos</span>' : eqS ? '<span class="tag eq">mão secundária</span>' : eq ? '<span class="tag eq">equipado</span>' : '') + (it.tipo === 'chave' ? '<span class="tag">chave</span>' : '') + (it.artefato ? '<span class="tag">artefato</span>' : '') +
      (statsItem(it) ? '<small class="stat-it">' + esc(statsItem(it)) + (eqv && !eq ? esc(comparar(id)) : '') + '</small>' : '') +
      (requisitoTxt(id) ? '<small class="req ' + (deficitReq(it) >= (it.tipo === 'armadura' || it.tipo === 'escudo' ? LIM_ARMADURA : 4) ? 'no' : deficitReq(it) > 0 ? 'meio' : 'ok') + '">' + esc(requisitoTxt(id)) + '</small>' : '') +
      (it.tipo === 'arma' && it.duas && !it.dist && (pc.eq.escudo || pc.eq.arma2) && !eqP ? '<small class="req meio">' + (forUmaMao(it) ? 'Sua FOR permite usá-la com uma mão e manter a outra ocupada, com -2 ataque e -1 dano.' : 'Duas mãos: ao equipar, a outra mão fica livre (o escudo ou a arma vai para a mochila).') + '</small>' : '') +
      (it.tipo === 'arma' && it.duas && it.dist && (pc.eq.escudo || pc.eq.arma2) && !eqP ? '<small class="req meio">Arco: ao equipar, a outra mão fica livre.</small>' : '') +
      (it.tipo === 'arma' && it.leve && !eqS && !podeEquipar(id, 'sec').ok ? '<small class="req no">Mão secundária: ' + esc(podeEquipar(id, 'sec').motivo) + '</small>' : '') +
      (it.tipo === 'arma' && !eqP && luzNaMao() && precisaDuasMaos(it) ? '<small class="req no">' + esc(podeEquipar(id).motivo || '') + '</small>' : '') +
      (it.tipo === 'escudo' && !eq && !podeEquipar(id).ok ? '<small class="req no">' + esc(podeEquipar(id).motivo) + '</small>' : '') +
      '<small>' + esc(it.desc || it.tipo) + (it.val && it.tipo !== 'chave' ? ' · vale ' + it.val + ' po' : '') + '</small></div><div class="acoes">' +
      (eqv && !eqP && it.tipo !== 'armadura' && it.tipo !== 'escudo' ? '<button class="mini" data-eq="' + id + '"' + (podeEquipar(id).ok ? '' : ' disabled') + '>' + (precisaDuasMaos(it) ? 'Duas mãos' : pc.eq.arma ? 'Mão principal' : 'Equipar') + '</button>' : '') +
      (eqv && !eqP && aceitaDuasMaos(it) ? '<button class="mini" data-eq2h="' + id + '"' + (podeEquipar(id, 'duas').ok ? '' : ' disabled') + '>Duas mãos</button>' : '') +
      (it.tipo === 'arma' && it.leve && !eqS ? '<button class="mini" data-eq2="' + id + '"' + (podeEquipar(id, 'sec').ok ? '' : ' disabled') + '>Mão secundária</button>' : '') +
      ((it.tipo === 'armadura' || it.tipo === 'escudo') && !eq ? '<button class="mini" data-eq="' + id + '"' + (podeEquipar(id).ok ? '' : ' disabled') + '>Equipar</button>' : '') +
      (eqP && aceitaDuasMaos(it) ? '<button class="mini" data-duas="1">' + (empunhaDuas(it) ? 'Uma mão' : 'Duas mãos') + '</button>' : '') +
      (eqS || pc.eq.escudo === id ? '<button class="mini" data-uneq="' + (eqS ? 'arma2' : 'escudo') + '">Guardar</button>' : '') +
      (id === 'pederneira' && !C ? '<button class="mini" data-acender="tocha"' + (LIVRE && (pc.tochas > 0 || pausaDe('tocha') > 0) && !(pc.tochaTurnos > 1) ? '' : ' disabled') + '>Acender tocha</button><button class="mini" data-acender="lamp"' + (LIVRE && (temItem('lamparina') && pc.oleo > 0 || pausaDe('lamp') > 0) && !(pc.lampTurnos > 1) ? '' : ' disabled') + '>Acender lamparina</button>' + (pc.tochaTurnos > 0 || pc.lampTurnos > 0 ? '<button class="mini" data-apagar="1"' + (LIVRE ? '' : ' disabled') + '>Apagar luz</button>' : '') : '') +
      (it.uso && it.uso !== 'cetro' && !C ? '<button class="mini" data-usar="' + id + '">Usar</button>' : '') +
      (!['chave', 'quest'].includes(it.tipo) && !eq ? '<button class="mini perigo" data-solta="' + id + '">Soltar</button>' : '') + '</div></div>';
  }
  return h + '</div></div></div>';
}
/* No Deep Calls só se vê o que já foi pisado e as passagens ao lado da sala atual. */
function descoberta(i) { if (S.reg !== 'deepcalls') return true; return !!S.visit[chaveLugar(S.reg, i)] || i === S.loc || vizinhosBrutos().includes(i); }
function vMapa() {
  const cur_ = S.reg;
  let h = '<div class="rolavel"><div class="bloco"><h3>' + esc(reg().nome) + '<small>' + reg().ano + ' · ' + (reg().modo === 'masmorra' ? 'masmorra (1 turno = 10 min)' : 'selvagem (1 turno = meio dia)') + '</small></h3><p>' + esc(reg().sub) + '</p>';
  if (S.reg !== 'deepcalls' || true) h += mapaSVG();
  if (!LIVRE && !C) h += '<p class="aviso">Há uma decisão pendente na aba Aventura. Resolva-a antes de andar pelo mapa.</p>';
  else if (C) h += '<p class="aviso">Em combate não se anda pelo mapa.</p>';
  h += '<div class="faixas">';
  const tr = trilhas();
  tr.forEach((t, i) => {
    if (!descoberta(i)) return;
    const vis = S.visit[chaveLugar(S.reg, i)], aqui = i === S.loc, v = vizinhos().includes(i) && !C && LIVRE;
    const st = lugarTrancado(i) ? (aqui ? 'você está aqui' : 'fechado') : aqui ? 'você está aqui' : vis ? (feito(i) ? 'feito' : ROTULO[t.k]) : v ? 'por perto' : '???';
    const tag = v ? 'button' : 'div';
    const kc = { haven: 'fogo', forge: 'fogo', rest: 'fogo', combat: 'sangue', boss: 'sangue', hazard: 'sangue', loot: 'ouro', key: 'ouro', shrine: 'magia', portal: 'magia' }[t.k] || '';
    h += '<' + tag + ' class="faixa-l ' + (vis && kc ? 'k-' + kc + ' ' : '') + (aqui ? 'aqui ' : '') + (feito(i) ? 'feito' : '') + '"' + (v ? ' data-ir="' + i + '"' : '') + '><span class="no">' + numeroSala(i) + '</span><span class="nome">' + (lugarTrancado(i) ? (aqui || v ? 'um lugar trancado' : '· · ·') : vis || aqui ? esc(t.nome) : v ? esc(nomeLugar(i)) : '· · ·') + '</span><span class="st">' + st + '</span></' + tag + '>';
  });
  h += '</div></div><div class="bloco"><h3>Os discos<small>regiões do reino</small></h3>';
  for (const id of ORDEM_REGIOES) {
    const r = REGIOES[id], atual = id === cur_, vis = S.visit['r:' + id];
    h += '<div class="disco ' + (atual ? 'atual' : '') + '"><b>' + (vis || atual ? esc(r.nome) : '???') + '</b><small>' + (vis || atual ? r.ano + ' · ' + esc(r.sub) : 'ainda não explorado') + '</small></div>';
  }
  return h + '</div></div>';
}
function mapaSVG() {
  const tr = trilhas(), n = tr.length, W = 440, cols = 6, dx = W / cols, rows = Math.ceil(n / cols), H = rows * 54 + 20;
  const grafo = S.reg === 'deepcalls' && tr.every(t => t.liga);
  const nCam = grafo ? Math.max(...tr.map((t, i) => (descoberta(i) ? t.cam : 0))) + 1 : 0;
  const Hh = grafo ? nCam * 54 + 20 : H;
  const pos = grafo ? (i => [tr[i].px * W, 28 + tr[i].cam * 54]) : (i => { const r = Math.floor(i / cols), c = i % cols; return [dx / 2 + (r % 2 ? cols - 1 - c : c) * dx, 28 + r * 54]; });
  let ls = '', ns = '';
  const arestas = [];
  if (grafo) { tr.forEach((t, i) => t.liga.forEach(j => { if (j > i && descoberta(i) && descoberta(j) && (S.visit[chaveLugar(S.reg, i)] || S.visit[chaveLugar(S.reg, j)])) arestas.push([i, j]); }));
    tr.forEach((t, i) => (t.segredos || []).forEach(j => { if (j > i && segredoAchado(i, j) && descoberta(i) && descoberta(j)) arestas.push([i, j, true]); })); }
  else {
    for (let i = 0; i < n - 1; i++) arestas.push([i, i + 1]);
    for (const [a, b] of (reg().links || [])) arestas.push([a, b]);
  }
  for (const [a, b, secr] of arestas) { const [x1, y1] = pos(a), [x2, y2] = pos(b); const tranc = grafo && trancaEntre(a, b) && !trancaResolvida(a, b), soter = grafo && bloqueada(a, b); ls += '<line' + (soter ? ' class="bl"' : tranc ? ' class="tr"' : secr ? ' class="sec"' : '') + ' x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"/>'; }
  const viz = vizinhos();
  tr.forEach((t, i) => {
    if (!descoberta(i)) return;
    const [x, y] = pos(i), vis = S.visit[chaveLugar(S.reg, i)], aqui = i === S.loc, go = viz.includes(i) && !C && LIVRE;
    ns += '<g class="' + (aqui ? 'aqui' : vis ? 'vis' : '') + ' ' + (go ? 'go' : '') + '"' + (go ? ' data-ir="' + i + '"' : '') + '><circle cx="' + x + '" cy="' + y + '" r="14"/><text x="' + x + '" y="' + (y + 3.5) + '">' + numeroSala(i) + '</text></g>';
  });
  return '<svg class="mapa-svg" viewBox="0 0 ' + W + ' ' + Hh + '" role="img" aria-label="Mapa das faixas do disco">' + ls + ns + '</svg>';
}
function vDiario() {
  const o = objetivos(), vis = o.filter(x => x.vis);
  let h = '<div class="rolavel">';
  if (missaoRevelada()) {
    h += '<div class="bloco"><h3>A Coroa do Príncipe<small>missão principal</small></h3>';
    h += vis.map(x => '<div class="check ' + (x.ok ? 'ok' : '') + '"><span class="cx">' + (x.ok ? '✓' : '○') + '</span><span>' + esc(x.t) + '</span></div>').join('');
    if (vis.length < o.length) h += '<p class="aviso">Há mais a descobrir. Novos objetivos aparecem conforme você ouve rumores.</p>';
  } else h += '<div class="bloco"><h3>Missões<small>nenhuma ainda</small></h3><p class="aviso">Ouça rumores nas tavernas, com videntes, trovadores e velhos guerreiros. Uma missão começa quando um deles falar de algo que valha a viagem.</p>';
  if (S.dc && S.dc.diario && S.dc.diario.length) {
    h += '</div><div class="bloco"><h3>O Chamado Profundo<small>pistas e inscrições</small></h3>' + S.dc.diario.map(x => '<div class="check ok"><span class="cx">' + (x.geral ? '✦' : x.prof) + '</span><span>' + esc(x.txt) + (x.geral ? '' : ' <small>(nível ' + x.prof + ')</small>') + '</span></div>').join('');
    h += '</div><div class="bloco">';
  }
  if (S.dc && S.dc.bes && Object.keys(S.dc.bes).some(id => S.dc.bes[id].some(Boolean))) {
    h += '</div><div class="bloco"><h3>Bestiário do Chamado Profundo<small>páginas rasgadas</small></h3>';
    const ordem = [].concat(...Object.values(DC_POOL), ['rei_sem_nome']).filter((x, i, a) => a.indexOf(x) === i);
    for (const id of ordem) {
      const b = S.dc.bes[id]; if (!b || !b.some(Boolean)) continue;
      const m = MONSTROS[id], n = b.filter(Boolean).length;
      h += '<div class="item"><div class="nm"><b>' + esc(m.nome) + '</b> <small>' + n + '/3' + (n === 3 ? ' · estudado: +1 de ataque' : '') + (m.tags.includes('besta') ? ' · fera (alimenta Beastbane)' : '') + (m.tags.includes('lodo') ? ' · Limo' : '') + (m.mindless ? ' · mente primitiva: não se comunica' : '') + '</small>' +
        [0, 1, 2].map(k => b[k] ? '<small>' + (k + 1) + '. ' + esc(BESTIARIO_DC[id][k]) + (k === 1 ? ' <i>' + esc(fichaMonstro(id)) + '</i>' : '') + '</small>' : '<small class="req meio">' + (k + 1) + '. página perdida</small>').join('') + '</div></div>';
    }
    h += '</div><div class="bloco">';
  }
  h += '<p class="aviso">Os segredos do reino só saem de alguns NPCs (videntes, trovadores, velhos guerreiros, a taverna) e só para quem já viu mais do mundo. Volte a conversar conforme subir de nível.</p></div>';
  const pistas = S.rum.map(i => RUMORES[i].t);
  h += '<div class="bloco"><h3>Rumores ouvidos<small>' + pistas.length + '</small></h3>' + (pistas.length ? '<div class="lista">' + pistas.map(t => '<div class="item"><div class="nm">' + esc(t) + '</div></div>').join('') + '</div>' : '<p class="aviso">Nenhum ainda. Pergunte por aí.</p>') + '</div>';
  const leg = lerLegado();
  if (leg.length) h += '<div class="bloco"><h3>Os que vieram antes<small>legado</small></h3><div class="lista">' + leg.map(l => '<div class="item"><div class="nm">' + esc(l.nome) + ', ' + esc(l.anc) + ' ' + esc(l.cls) + ' nv ' + l.nivel + '<small>' + esc(l.causa) + ' · dia ' + l.dia + '</small></div></div>').join('') + '</div></div>';
  h += '<div class="bloco"><button class="btn sec" data-novo="1">Abandonar e criar novo personagem</button></div>';
  return h + '</div>';
}
/* ---------- Regras: guia de TTRPG com índice ---------- */
const VERSAO = '1.0.2';
/* ajudantes de montagem: parágrafos curtos, listas e tabelas */
const rP = t => '<p>' + t + '</p>';
const rH = t => '<h4>' + t + '</h4>';
const rUL = a => '<ul class="rl">' + a.map(x => '<li>' + x + '</li>').join('') + '</ul>';
const rGap = () => '<div class="gap" aria-hidden="true"></div>';
const rT = (cab, linhas, nota) => '<div class="tabwrap"><table class="tab"><thead><tr>' + cab.map(h => '<th scope="col">' + h + '</th>').join('') + '</tr></thead><tbody>' +
  linhas.map(l => '<tr>' + l.map((c, i) => i === 0 ? '<th scope="row">' + c + '</th>' : '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' + (nota ? '<p class="nota">' + nota + '</p>' : '');
const REGRAS_OMITIR = ['Pequeno e esperto.', 'Aço e coragem.', 'Passo leve e olho atento.', 'Livros e sussurros.', 'Armadura só se tiver Força para ela.', 'Fé em deuses sem nome.'];
const rFrases = s => { const a = String(s).split(/(?<=[.!?])\s+/).filter(x => x && !REGRAS_OMITIR.includes(x)); return a.length > 1 ? '<ul class="rl rl-t">' + a.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : esc(a[0] || ''); };
const rMods = m => { const k = Object.keys(m || {}); return k.length ? k.map(x => x + ' ' + (m[x] > 0 ? '+' : '−') + Math.abs(m[x])).join(', ') : 'nenhum'; };

const REGRAS_CAPS = [
  ['sobre', 'Sobre este guia', () =>
    rH('O que é') + rP('Este guia reúne as regras de <b>Mountain Realm RPG</b> como um manual de mesa para jogar sozinho.') +
    rP('A base vem do d20 clássico do D&amp;D e da tradição OSR: CA, CD, testes de atributo, salvaguardas, moral e 3d6 em ordem.') +
    rP('O ritmo vem de Shadowdark: a luz é um recurso que se gasta em tempo real, a masmorra é perigosa, o tesouro vale XP, a morte é séria e cada nível é uma escolha.') +
    rP('Sobre essa base há regras originais: os discos como regiões, as faixas como lugares, o Chamado Profundo gerado ao acaso e as luzes dos aliados.') +
    rH('Como ler') + rP('Os capítulos seguem a ordem de uma sessão: regra básica, personagem, exploração, combate, equipamento, magia, aliados e mundo. Use o índice para pular direto ao que precisar.') +
    rH('Aviso') + rP('Obra de fã, sem fins lucrativos. Não é um produto oficial de Dungeons &amp; Dragons nem de Shadowdark RPG e não tem vínculo, patrocínio ou aprovação de seus autores, de Cryo Crypt, Simon Heath ou Tales Under the Oak. Os nomes servem só para indicar a inspiração (veja o último capítulo).')],

  ['basico', 'Regra básica', () =>
    rP('Role <span class="code">d20 + modificador</span> contra uma <b>CD</b> (dificuldade). Ataques rolam contra a <b>CA</b> (classe de armadura) do alvo.') +
    rH('Modificador de atributo') +
    rT(['Atributo', '3', '4–5', '6–8', '9–12', '13–15', '16–17', '18'], [['Modificador', '−3', '−2', '−1', '0', '+1', '+2', '+3']]) +
    rH('Vantagem e desvantagem') +
    rUL(['<b>Vantagem:</b> role 2d20 e fique com o maior.', '<b>Desvantagem:</b> role 2d20 e fique com o menor.', '20 natural sempre acerta (e é crítico); 1 natural sempre erra.']) +
    rH('CDs frequentes') +
    rT(['CD', 'Exemplos'], [['10–11', 'Acertar um alvo fácil; passo no escuro (11); teste de morte (11).'], ['12', 'Acender uma luz no escuro; perceber um baú; arrombar porta de madeira.'], ['13–14', 'Correr de um desabamento (13); achar passagem secreta (14, ou 10 com a dica).'], ['15–16', 'Acender sob nevasca (15); força bruta em porta de ferro (16).']]) +
    rH('Reação de desconhecidos') +
    rP('Falar com desconhecidos rola <span class="code">2d6 + Carisma</span>.') +
    rT(['Resultado', '2 ou menos', '3–5', '6–8', '9–11', '12 ou mais'], [['Atitude', 'Hostil', 'Desconfiada', 'Incerta', 'Neutra', 'Amigável']])],

  ['personagem', 'Personagem e progressão', () =>
    rH('Criação') +
    rUL(['Atributos: <b>3d6 em ordem</b> (FOR, DES, CON, INT, SAB, CAR), com até 3 rolagens extras.', 'Escolha uma <b>ancestralidade</b> (ajusta atributos e dá traços) e uma <b>classe</b> (dado de vida e habilidades).', 'A morte é permanente; o progresso é salvo no navegador.']) +
    rGap() +
    rH('Ancestralidade') +
    rT(['Ancestralidade', 'Atributos', 'Traços'], Object.values(ANCESTRALIDADES).map(a => [esc(a.nome), rMods(a.mods), a.regra ? '<ul class="rl rl-t"><li>' + a.regra + '</li></ul>' : rFrases(a.desc)])) +
    rGap() +
    rH('Classes') +
    rT(['Classe', 'Dado de vida', 'Habilidades'], Object.values(CLASSES).map(c => [esc(c.nome), 'd' + c.hd, rFrases(c.desc)])) +
    rGap() +
    rH('Níveis') +
    rP('Você sobe de nível ganhando XP, até o <b>nível 10</b>. Subir de nível não dá bônus de ataque nem espaços de magia: a cada nível você escolhe <b>uma</b> melhoria.') +
    rT(['Melhoria', 'Efeito'], [['Vitalidade', 'dado de vida + CON em PV máximos'], ['Atributo', '+1 em FOR, DES, CON, INT, SAB ou CAR (até 18)']]) +
    rP('Destreza também dá ataque por patamar: <b>+1</b> com DES 10 e <b>+2</b> com DES 15.') +
    rH('Tesouro e XP') +
    rP('<b>Tesouro é XP; moedas são poder de compra.</b> Gemas, relíquias e tesouros de covis contam como tesouro.') +
    rT(['Num refúgio você pode…', 'Resultado'], [['Gastar o tesouro', 'vira XP e some'], ['Vender o tesouro', 'metade do valor em moedas, sem XP'], ['Comprar e vender itens', 'ao escolher o item, o jogo pergunta a quantidade: botões −/+, setas ↑↓ do teclado (Shift: 5) ou número digitado; Enter confirma e Esc cancela. Venda por metade do preço']]) +
    rUL(['Moedas só caem de humanoides e mortos com pertences, em pouca quantidade.', 'Bestas e constructos não carregam nada; encontros aleatórios não rendem moedas.', 'O XP de um combate é dividido entre você e os aliados sobreviventes.'])],

  ['exploracao', 'Exploração, tempo e luz', () =>
    rH('Tempo') + rP('Nas masmorras o tempo conta em <b>turnos</b> de 10 minutos. Ao ar livre, cada dois turnos passam um dia: você come uma ração e, em terras frias, resiste ao frio ou sofre.') +
    rH('Fontes de luz') +
    rT(['Fonte', 'Duração', 'Mão', 'Observações'], [['Tocha', '6 turnos (9 para anões)', 'ocupa uma', 'apaga com a nevasca; pode ser jogada ao redor'], ['Lamparina', '12 turnos por frasco de óleo', 'ocupa uma', 'imune a vento e chuva; cada chama usa uma lamparina; só se larga, não se joga'], ['Luz Fria', '6 turnos', 'livre', 'magia; azul; some ao descansar']]) +
    rH('Luz do ambiente') +
    rT(['Condição', 'Efeitos'], [['Luz clara<br><small>tocha, luar forte, auroras, locais iluminados</small>', 'Sem penalidades.'], ['Penumbra<br><small>noite sem lua, alvorada, crepúsculo</small>', '−2 para atacar, perceber e desarmar; não dá para vasculhar nem ler sem luz. Furtividade não é afetada.'], ['Escuro total', 'Desvantagem ao atacar, perceber e desarmar; inimigos acertam com +2; cada passo pede DES CD 11 ou custa 1d4; não dá para vasculhar nem ler; visitas com o dobro da chance.']]) +
    rP('<b>Elfos do Gelo, Goblin-kins e o Povo-Sapo</b> enxergam nas sombras e ignoram a penumbra, mas no escuro total sofrem como todos.') +
    rH('Acender uma luz') +
    rUL(['Sem luz, nada reacende sozinho: é preciso <b>pederneira</b> e um teste de INT ou DES (CD 12, com desvantagem).', 'Fora de combate, falhar não gasta tempo a cada tentativa: o período só passa depois de 1 a 6 falhas seguidas (sorteado). Quanto menor o limite, maior o risco de perder tocha, óleo, lamparina ou pederneira.', 'Acenda a próxima tocha na chama da anterior e evite tudo isso.']) +
    rH('Clima e noites') +
    rT(['Condição', 'Acender tocha', 'Efeito'], [['Vento ou chuva', 'INT ou DES CD 12', '—'], ['Nevasca', 'CD 15, com desvantagem', 'apaga tochas acesas'], ['Lamparina', 'sem teste de clima', 'imune']]) +
    rP('Em céu aberto, cada região sorteia a noite: luar e auroras iluminam; céu limpo e estrelado dá penumbra; nublado, chuva e névoa viram escuridão total.') +
    rH('Mão ocupada') +
    rUL(['Luz acesa ocupa uma mão: sem escudo, sem duas armas e sem arco. Armas pesadas só se a FOR permitir uma mão.', 'Apagar a luz guarda os turnos restantes; reacender segue as regras de acender.', 'Tudo fica no submenu <b>Luz</b> (também no pré-combate, sem gastar tempo).']) +
    rH('Luzes dos aliados') +
    rUL(['Cada aliado pode carregar uma luz, entregue por você ou acesa para ele.', 'Quem segura luz luta com uma mão: <b>−2 no ataque, −1 no dano e −1 na CA</b>.', 'Com 1 turno restante você escolhe: acender nova luz para ele, apagar ou deixar terminar.', 'Pedir a luz de volta com a sua acesa apaga a dele (o resto é guardado).']) +
    rH('Luz no chão (combate)') +
    rT(['Ação', 'Efeito'], [['Largar a luz da mão', 'fica queimando no chão; a mão fica livre. Em chão molhado (chuva, neve, gelo, profundezas): d6 apaga com 1–3 (tocha) ou 1–2 (lamparina).'], ['Acender e jogar uma tocha ao redor', 'ação própria, com chama já acesa no grupo ou no chão; pode apagar ao cair.'], ['Escolher a luz', 'com tocha e lamparina à mão, o jogo pergunta qual acender; a tocha queima teia e pode ser jogada, a lamparina não.'], ['Acender e largar uma lamparina', 'ação própria; precisa de lamparina livre e óleo; não quebra.'], ['Pegar uma luz do chão', 'ação; ocupa a mão de novo.']]) +
    rP('Ao fim do combate, com luz no grupo ou no lugar (ou tocha ainda acesa no chão), as luzes largadas e os tocos apagados são recolhidos. Sem luz, ficam no lugar e podem ser recolhidos à mão depois de acender uma luz ali.') +
    rH('Descanso') +
    rT(['Onde', 'Cura', 'Custo'], [['Acampar', '1d6 + nível PV', 'uma ração'], ['Refúgio (estalagem, salão, vila)', 'tudo', '—']]) +
    rUL(['Descansar devolve as magias e apaga tochas e lamparinas (o que resta fica guardado); a Luz Fria se dissipa.', 'Não dá para descansar de novo em menos de 6 turnos.', 'Curas de lugar (poças, canções) funcionam uma vez por descanso ou a cada dia inteiro (8 turnos).'])],

  ['combate', 'Combate', () =>
    rH('Ordem do combate') +
    rUL(['<b>Iniciativa</b> por rodada: d6 contra d6.', '<b>Moral:</b> quando o primeiro inimigo cai e quando metade cai, cada inimigo rola 2d6 contra o seu moral e foge se passar. Criaturas de mente primitiva, chefes, mortos-vivos, constructos, limos, espíritos e deuses <b>nunca fogem</b>.', '<b>Surpresa:</b> quem não é notado ataca primeiro; no escuro a surpresa se perde com facilidade.']) +
    rH('Ações') +
    rT(['Ação', 'O que faz'], [['Atacar', 'd20 + bônus contra a CA do alvo.'], ['Defender-se', '+2 de CA até o fim da próxima fase dos inimigos; pode virar aparar, bloquear ou esquivar com contra-ataque.'], ['Magias, itens e habilidades', 'cura, luz, feitiços, poções e habilidades de classe.'], ['Parlamentar', 'só com criaturas que entendem palavras; pode virar pedágio.'], ['Fugir', 'DES CD 10 + inimigos vivos; veja Fuga.'], ['Luz', 'acender, largar ou pegar luz do chão (veja Exploração).']]) +
    rH('Defender-se em detalhe') +
    rUL(['Se o golpe cair dentro da margem do bônus, ele só erra por causa da defesa: você <b>apara</b> na lâmina ou <b>bloqueia</b> no escudo e contra-ataca (FOR), ou <b>esquiva</b> e crava uma punhalada (DES, +1d6). Vale o atributo maior.', 'Sem arma corpo a corpo nem escudo, só dá para esquivar.', 'Se a CA não bastar, uma <b>salvaguarda de esquiva</b> (CD 11 a 18, conforme a folga) pode evitar o dano; usa sempre DES.', '<b>Crítico natural</b> sempre acerta, ignora a CA e não pode ser esquivado.', '<b>Destino humano</b> também vale aqui: se um golpe fosse acertar você (menos crítico), o inimigo repete o d20 e vale o menor; se ele acertar mesmo assim, esse dano não devolve o Destino.', 'O contra-ataque acerta sozinho e é sempre crítico (dano dos dados dobrado).', '<b>Ataque furtivo</b> (Andarilho): uma vez por combate; também vale contra alvo dormindo e na rodada de surpresa.']) +
    rH('Morte') +
    rP('Com 0 PV, role <span class="code">d20 + CON</span> contra CD 11 (+2 por cicatriz).') +
    rT(['Resultado', 'Efeito'], [['Passou', 'fica com 1 PV, ganha uma cicatriz e perde 1 PV máximo'], ['Falhou', 'morre, sem retorno']]) +
    rH('Estados') +
    rT(['Estado', 'Efeito', 'Como sair'], [
      ['Envenenado ☠', 'dano contínuo: 1 a cada 6 rodadas em combate, 3 por turno na exploração; não dorme', 'Antídoto (cura na hora) ou vencer o veneno (CON 13 após cada dano; Povo-Sapo +4, Anão +2)'],
      ['Doente 🤢', 'o próximo descanso recupera só 1 PV; depois a doença passa', 'Antídoto (cura na hora) ou descansar (a doença passa, mas custa o descanso)'],
      ['Sono / paralisado', 'perde as rodadas', 'passa com o tempo'],
      ['Cego', 'ataca às cegas (desvantagem)', 'passa em poucas rodadas'],
      ['Preso na teia 🕸', 'desvantagem em ataques, testes e salvaguardas (menos para escapar); inimigos atacam com vantagem; Defender-se dá só +1; não foge', 'Escapar, Cortar ou Queimar (abaixo)'],
      ['Engolfado 🫧', 'fora da luta, sofre ácido; prende o fôlego por alguns turnos', 'FOR 16; um aliado puxa (FOR 14, leva 1d4); matar a criatura liberta todos'],
      ['Sufocando 😮‍💨', 'acabou o fôlego dentro do engolfamento: 1d6 por turno, além do ácido', 'sair do engolfamento'],
      ['Confuso / cego', '−2 nos ataques por poucas rodadas', 'passa com o tempo; o Antídoto cura a confusão'],
      ['Arma enferrujada 🦠', '−1 de dano; permanece depois de descansar', 'conserto numa forja ou num refúgio (5 a 10 po)'],
      ['Faminto 🍖', 'perde 1 PV por refeição que falta', 'comer uma ração']], 'Todos os estados aparecem como marcadores na barra de vida e, na Ficha, no bloco Estados.') +
    rP('Presos e paralisados correm o risco do <b>golpe de misericórdia</b>: acerto automático e crítico, e morte certa se nenhum aliado livre puder interromper.') +
    rH('Sair da teia') +
    rT(['Opção', 'Teste', 'Custo e efeito'], [['Escapar', 'FOR CD 12 (−1 por PV de teia já cortado)', 'tudo ou nada; sem ferramenta; falhar gasta a ação'], ['Cortar', 'ataque contra CA 10; só lâmina (arma de impacto não corta)', 'o dano da arma tira PV da teia (5 PV); libera quando acabam'], ['Queimar', 'sem teste', 'exige uma <b>tocha</b> na mão (lamparina e Luz Fria não servem); solta na hora; você leva 1d4 de fogo']]) +
    rH('Fuga') +
    rUL(['Teste de DES, CD 10 + número de inimigos vivos.', 'Aliado <b>preso na teia ou engolfado bloqueia a fuga</b>: ninguém é deixado para trás.', 'Cada membro dormindo ou paralisado soma +2 à CD.', 'Quem foge deixa os inimigos por perto: descansar ou demorar-se uns 8 turnos no mesmo lugar os traz de volta (descansando, eles atacam com surpresa). Ir para outro lugar quebra o rastro.']) +
    rH('Chefes') +
    rP('Um chefe não some se você foge, se esgueira ou paga: ele fica onde estava até ser derrotado. Alguns bloqueiam a passagem adiante; enquanto vivem, você só pode voltar.') +
    rH('Antes da luta') +
    rUL(['O menu <b>Magias, itens e habilidades</b> permite se curar e usar itens sem gastar tempo nem perder a decisão.', 'Acender luz diante de inimigos que ainda não agiram pode chamar atenção: no escuro a chama é um farol (reagem em 1–3 num d6); com luz no ambiente, só em 1.', '<b>Tiro de abertura:</b> se o disparo furtivo do arco abate o alvo, os outros reagem com 1–2 num d6; sem reação, você pode disparar de novo ou atacar com a surpresa.', 'Se a luz falha com inimigos por perto, o barulho rola nova reação: continuar oculto, ficar sem vantagem ou ser ouvido e atacado de surpresa.'])],

  ['equipamento', 'Armas e armaduras', () =>
    rH('Armaduras') +
    rP('Toda armadura exige Força, como as armas, e qualquer classe pode vesti-la.') +
    rT(['Tipo', 'CA', 'Dano', 'Destreza e furtividade'], [['Pano<br><small>roupas, mantos</small>', '+1', 'sem redução', 'sem exigência de FOR; algumas ampliam magias'], ['Leve<br><small>couro</small>', 'média', 'reduz 1', 'sem limite de DES; boa para furtividade'], ['Pesada<br><small>malha, placa</small>', 'alta', 'reduz cada golpe que acerta (mín. 1)', 'limita o bônus de DES']], 'A redução vale só contra golpes de inimigos, não contra armadilhas, frio ou fome.') +
    rH('Força que falta') +
    rT(['Item', 'Faltando 1–2 (armas: 1–3)', 'Faltando 3 (armas: 4) ou mais'], [['Armadura', '−1 de CA e de furtividade por ponto', 'não consegue vestir'], ['Escudo', '−1 de CA por ponto', 'não consegue usar'], ['Arma', '−1 em ataque e dano por ponto', 'não consegue empunhar']]) +
    rH('Mãos') +
    rP('Você tem uma <b>mão principal</b> e uma <b>secundária</b>. A secundária recebe um escudo ou uma arma leve (adaga, espada curta, maça, machado de mão, cajado).') +
    rT(['Estilo', 'Regras'], [['Arma + escudo', 'o escudo dá CA; pode bloquear.'], ['Duas armas', 'dois golpes por turno: principal −1 no ataque, secundária −2 (−1 com DES 14, 0 com DES 17), sem FOR no dano da secundária. Duas adagas exigem duas adagas.'], ['Duas mãos', 'compensa até 2 pontos de FOR; sem penalidade, dá +1 de dano (corte e peso) ou +1 de ataque (ágeis e focos). Guarda o escudo.'], ['Força excepcional', 'FOR igual ao requisito + 2 permite empunhar arma pesada com uma mão: −2 no ataque, −1 no dano. Arcos nunca.'], ['Desajeitado', 'sem DES 11 nem FOR 13: −2 na principal e −4 na secundária.']]) +
    rUL(['Armas pesadas, arcos e machados grandes ocupam as duas mãos; escudo não conta enquanto empunhadas.', 'Cada arma exige um atributo mínimo (FOR para lâminas e machados, DES para arcos).', 'Com luz na mão, armas pesadas só se a FOR permitir uma mão.']) +
    rH('Arcos e lanças') +
    rUL(['<b>Arcos:</b> disparo furtivo antes da luta (+4 para acertar, +1d6 de dano; o Andarilho soma o furtivo). Se o alvo cair, os outros começam surpresos.', '<b>Lanças:</b> +1 de CA enquanto empunhadas e +2 na iniciativa; podem ser arremessadas e recolhidas depois. O arremesso furtivo tem <b>vantagem</b> (2d20, vale o maior) e todo arremesso soma <b>FOR ou DES</b> (o maior) na iniciativa do próximo turno.'])],

  ['magia', 'Magia', () =>
    rH('Espaços de magia') +
    rUL(['Cada espaço permite <b>uma conjuração</b> até o próximo descanso.', 'Os espaços iniciais da classe não crescem com o nível.', 'Cada magia nova aprendida (com um mestre ou num grimório) libera <b>1 espaço extra</b>, de forma permanente.']) +
    rH('Magias') +
    rT(['Magia', 'Efeito', 'Uso'], Object.values(MAGIAS).map(m => [esc(m.nome), esc(m.desc), (m.combate ? 'combate' : '') + (m.combate && m.fora ? ' e ' : '') + (m.fora ? 'fora de combate' : '')])) +
    rH('Cajados, cetros e vestes') +
    rP('Cajados, cetros e outras armas mágicas são <b>focos</b>: em qualquer mão, amplificam suas magias (dano, cura, espaços ou outros efeitos). Vestes mágicas amplificam enquanto vestidas. Vários focos somam.') +
    rH('Em aliados') +
    rP('Cura, Shield of Spring e Bênção podem ser lançadas em você ou em um aliado. A Bênção dá +1 nos ataques do aliado por 3 rodadas (em você, +1 em ataques e salvaguardas).') +
    rH('Habilidades e itens') +
    rUL(['<b>Expulsar Mortos</b> (Sacerdote, uma vez por descanso, só em combate): para cada morto-vivo role 2d6 + nível contra 7 + os DV dele; quem passa é desfeito. Chefes mortos recuam e perdem 2 rodadas.', '<b>Luz Fria:</b> substitui a tocha por 6 turnos e não ocupa a mão; vale na exploração, no pré-combate (sem tempo) e em combate (gasta a ação).', '<b>Pedra de Runas:</b> revela o que há na sala vizinha e avisa de perigos grandes por perto. Não se lê no escuro e não se gasta se você falhar por falta de luz.'])],

  ['aliados', 'Aliados e alianças', () =>
    rH('Companheiros') +
    rUL(['Lutam ao seu lado, têm nível e tabela de XP próprios (até o nível 8) e a cada nível você escolhe entre +PV ou +1 de ataque para eles.', 'Se caírem em combate, não voltam.', 'Aliados também lutam com desvantagem no escuro e têm −2 na penumbra.']) +
    rH('Cura e comida') +
    rT(['Situação', 'Efeito'], [['Poções, ensopados, magia Cura', 'use o item e escolha o alvo'], ['Acampar', '1d6 + 1 PV para cada um'], ['Refúgio', 'cura por completo'], ['Ração', 'uma por pessoa, você primeiro'], ['Sem ração', 'perde 1 PV por refeição, não se cura acampando e abandona o grupo ao chegar a 0']]) +
    rH('Estados nos aliados') +
    rUL(['Veneno, doença, fome, cegueira, paralisia, teia, engolfamento e sufocamento aparecem como marcadores na barra de vida deles e na Ficha.', 'O <b>veneno persiste depois da luta</b>: 1 PV a cada 6 rodadas em combate e 2 por turno na exploração, com chance de vencê-lo. Cura: Antídoto (escolha o alvo) ou Curandeiro.', '<b>Doença:</b> o aliado doente recupera só 1 PV no próximo descanso; o Antídoto cura (escolha o alvo).', 'Aliados livres cortam a teia de quem está preso e tentam se soltar sozinhos.']) +
    rH('Curandeiro do Povo-Sapo') +
    rUL(['3 magias (Cura, Bênção e Escudo) e 3 espaços, recarregados ao descansar ou com um Mana Flask.', 'Em combate precisa de 4 em 1d4 para se concentrar; cura quem estiver com metade dos PV ou menos, abençoa quem errou duas vezes e, sem nada urgente, protege com Escudo. Quando não consegue, ataca com a adaga.', 'Fora de combate, cura o seu veneno. Tem +4 contra veneno.', 'Para recrutá-lo: ganhar a confiança do Rei Sapo (CAR) e a dele (SAB), CD 12. Sem assinar a Aliança Tribal a CD sobe 3 e há menos tentativas.']) +
    rH('Aliança de Tribal Alliance') +
    rP('Só anões, elfos do gelo e o Povo-Sapo podem assinar. Humanos e goblins podem visitar o salão, mas o pergaminho não aceita o nome deles.')],

  ['mundo', 'O mundo', () =>
    rH('Regiões e faixas') +
    rUL(['Cada disco de Mountain Realm é uma <b>região</b>; cada faixa é um <b>lugar</b>, e o nome diz o que há nele.', 'O tipo da faixa (chefe, tesouro, chave, refúgio) vem do título.', 'As faixas marcadas com † são improvisadas, porque só três títulos do disco Rustborn foram confirmados.']) +
    rH('Chamado Profundo') +
    rUL(['Mega masmorra gerada ao acaso, de cinco andares. As <b>salas e as criaturas</b> têm nomes <b>originais</b>, escritos para o jogo no clima sombrio de Shadowdark (as regiões do mapa continuam batizadas pelos discos).', 'Quase todas as salas são escuras e o nome da próxima só aparece depois que você a pisa. Ali não se recua: é esgueirar-se ou lutar.', 'Há passagens trancadas por enigma e <b>passagens secretas</b> (Vasculhar, INT CD 14, ou 10 com a dica). As dicas ficam nas salas e só se leem com luz; o Diário guarda todas.', 'Passagens secretas descobertas aparecem em verde no mapa e no menu.']) +
    rT(['Tipo de sala', 'O que esperar'], [['Combate', 'criaturas do andar; quanto mais fundo, mais perigosas e numerosas'], ['Tesouro', 'baús e relicários, às vezes trancados ou armadilhados'], ['Perigo', 'armadilhas e obstáculos que pedem um teste ou uma escolha'], ['Memória', 'inscrições, dicas e páginas de bestiário (só se leem com luz)'], ['Encontro', 'alguém que conversa, negocia ou vende'], ['Santuário', 'altares com bênçãos e riscos'], ['Descanso', 'um canto seguro para acampar']], 'Cada andar tem uma entrada, camadas de salas ligadas entre si, becos com recompensa e uma saída (escada ou chefe). O nome e o tipo da próxima sala só se revelam depois de pisá-la.') +
    rH('Portas e fechaduras') +
    rT(['Porta', 'Força bruta', 'Gazua'], [['Madeira', 'FOR CD 12', 'DES CD 12'], ['Ferro', 'FOR CD 16', 'DES CD 15']], 'Andarilhos somam +2 com a gazua. A gazua é barata e quebra a cada falha. No escuro, examinar, destrancar e arrombar têm desvantagem.') +
    rUL(['Força bruta leva 1 turno; falhar numa porta de ferro ou num baú custa 1 PV.', '<b>Falha crítica (1 natural):</b> a gazua quebra na fechadura, que emperra (só a força bruta resolve, CD +2); na força bruta você se machuca (1d4, nunca letal) e a gazua passa a ter CD +2. O estrondo pode atrair visita (50%).', 'Uma porta sempre pode ser arrombada: nunca isola o andar de vez.']) +
    rH('Baús') +
    rUL(['Ao examinar, faça um teste de percepção (SAB CD 12): nem todo baú é o que parece.', 'Há baús comuns, <b>armadilhados</b> (agulha, dardos, runa ou gás; se você percebeu, pode desarmar) e coisa pior, do 2º andar em diante.', 'Quem percebe o perigo age primeiro; quem não percebe é pego de surpresa ao abrir.', 'Os baús guardam tesouro, gazuas e equipamento exclusivo do Chamado Profundo, que não se repete.']) +
    rH('Pedágios e negociação') +
    rP('Em combate, <b>Parlamentar</b> pode acabar em pedágio. O preço depende do <b>tier</b> do inimigo (o maior DV do grupo).') +
    rT(['Tier', 'DV', 'O que pedem'], [['1', '1', 'ouro'], ['2', '2–3', 'ouro mais caro (×1,5) ou um item de valor da mochila (30 po ou mais; os equipados e os de missão ficam de fora)'], ['3', '4–5, ou qualquer fera no grupo', 'não ligam para ouro: pedem o item mais valioso ou um aliado em sacrifício (que não volta)'], ['4', '6 ou mais, e chefes', 'não negociam']], 'Preço em ouro: 8 + 6 por DV + 2 por nível, por inimigo. Feras e criaturas sem mente nunca entendem palavras. Se você não tem nada que interesse, a conversa acaba.') +
    rH('Desabamento') +
    rUL(['Um teto que cede não se desarma: você corre ou evita.', '<b>Correr pela passagem</b> (DES CD 13): passou, atravessa sem dano e o teto cai atrás; falhou, leva 1d8 (metade com salvaguarda de DES) e o teto cai à frente.', '<b>Evitar com cuidado</b> custa 1 turno e escora o teto: nada desaba.', 'Sem perceber a armadilha, você leva o dano.', 'Uma passagem soterrada nunca mais abre, mas o andar nunca fica dividido: sempre sobra um caminho entre todas as salas.'])],

  ['interface', 'Interface e temas', () =>
    rH('Teclado') +
    rP('O jogo todo funciona sem mouse.') +
    rT(['Tecla', 'Ação'], [['↑ ↓ ← →', 'movem o foco para o vizinho mais próximo; nas abas, ← → trocam de aba e ↑ na primeira linha volta às abas'], ['Enter', 'confirma (num único caminho, como "Continuar", segue direto)'], ['1 a 9', 'escolhem a opção de mesmo número'], ['A S I M D R', 'abas: Aventura, Ficha, Mochila, Mapa, Diário, Regras'], ['T', 'troca o tema'], ['Espaço, Enter ou clique', 'no tema Ambiente, pulam a espera das animações']]) +
    rH('No celular') +
    rUL(['O cabeçalho mostra só o essencial (PV, CA, tochas e luz); toque em <b>mais</b> para ver nível, XP, ouro, rações e o seletor de tema.', 'Na aba Aventura, <b>Combate</b>, <b>Narrativa</b> e <b>Comandos</b> são seções que se recolhem com um toque no título. O jogo lembra a sua escolha.', 'Em telas muito baixas a Narrativa já começa recolhida. Com o celular deitado, o texto fica à esquerda e os comandos à direita.', 'O botão de tela cheia fica ao lado do título.']) +
    rH('Temas') +
    rT(['Tema', 'Estilo'], [['Mountain Realm', 'padrão'], ['Shadowdark Positive', 'preto no branco, alto contraste'], ['Shadowdark Negative', 'branco no preto, alto contraste'], ['Depths', 'branco no preto, sem áreas invertidas'], ['Swamp Kingdom', 'grafite sobre papel envelhecido'], ['Goblin War', 'preto, azul-esverdeado (#00877c) e vermelho foscos e envelhecidos'], ['Ambiente', 'dinâmico e animado em tempo real (veja abaixo)']], 'Acentos: vermelho sangue (dano, perigos), ouro velho (moedas e tesouro), magia fria (feitiços e Luz Fria) e laranja (tochas, lamparinas e forjas). A escolha fica salva no navegador.') +
    rH('Tema Ambiente') +
    rUL(['O céu muda com a hora; penumbra, nublado e chuva escurecem a tela; a região dá a sua cor.', 'Chuva, neve, nevasca, vento, névoa, tempestade, luar, estrelas e auroras seguem o clima.', 'Cada fonte de luz tem seu jeito: tocha, lamparina, Luz Fria, luar, gelo e cristal. Tochas jogadas ou largadas no chão ganham chama própria.', 'Golpes, flechas e magias têm animação, tocam em ordem de iniciativa e o log espera cada impacto.', 'O ⚡ ao lado do seletor liga ou desliga clarões; sem escolha, vale "reduzir movimento" do sistema.'])],

  ['licenca', 'Licença e créditos', () =>
    rH('Versão') + rP('Mountain Realm RPG <b>v' + VERSAO + '</b>: uma quest (a travessia de Mountain Realm), em português do Brasil.') +
    rUL(['Código sob licença <b>MIT</b>.', 'Publicado por <b>AshenDesk</b>; código do jogo por <b>Bandeirinha</b>.']) +
    rH('Licença') +
    rP('O código é livre sob a licença MIT. A música, o nome Mountain Realm, os títulos dos discos e as marcas de terceiros não estão cobertos por ela: pertencem a seus donos (Simon Heath e a gravadora Cryo Crypt; Tales Under the Oak, na parceria de Tribal Alliance).') +
    rP('As regras citam Dungeons &amp; Dragons e Shadowdark RPG apenas como inspiração. Detalhes em LICENSE, THIRD_PARTY_NOTICES.md e CREDITS.md. Os discos estão em cryocrypt.bandcamp.com: ouça o da região em que você está.')]
];
function vRegras() {
  const idx = '<div class="bloco" id="cap-indice"><h3>Guia de Regras<small>v' + VERSAO + '</small></h3><p class="aviso">Mountain Realm RPG · jogo solo de inspiração OSR · obra de fã</p>' +
    '<nav aria-label="Índice"><ol class="toc">' + REGRAS_CAPS.map(([id, t]) => '<li><a href="#cap-' + id + '" data-cap="' + id + '">' + t + '</a></li>').join('') + '</ol></nav></div>';
  const caps = REGRAS_CAPS.map(([id, t, f], i) => '<section class="bloco cap" id="cap-' + id + '"><h3>' + (i + 1) + '. ' + t + '</h3>' + f() + '<p class="voltar"><a href="#cap-indice" data-cap="indice">↑ Índice</a></p></section>').join('');
  return '<div class="rolavel regras">' + idx + caps + '</div>';
}

/* ---------- criação de personagem ---------- */
function telaCriacao() {
  S = null; C = null; OPTS = [];
  CRIA = { nome: '', anc: 'humano', cls: 'guerreiro', atr: rolarAtributos(), rerolls: 0 };
  renderCriacao();
}
function renderCriacao() {
  const c = CRIA, leg = lerLegado();
  const nomes = ['Aldric', 'Brunhild', 'Corvin', 'Dagny', 'Eirik', 'Fenna', 'Gorm', 'Hilde', 'Ivar', 'Jorun', 'Kell', 'Liv', 'Mord', 'Nils', 'Orla', 'Roth', 'Sigrun', 'Torvald', 'Ulf', 'Vigdis'];
  const h = '<div class="cria"><div class="aviso">Mountain Realm · RPG de mesa solo · OSR</div><h1>O Reino das Muitas Coisas Quebradas</h1>' +
    '<p class="lede">Oito discos, oitenta faixas, um príncipe sem coroa. Cada faixa de Mountain Realm é um lugar que você pode pisar. Escolha quem você é e comece em <i>Leaving Sanctuary</i>.</p>' +
    '<div class="bloco"><h3>Nome</h3><div class="linha"><input type="text" id="nm" maxlength="24" placeholder="Seu nome" value="' + esc(c.nome) + '"><button class="mini" id="sorteia">Sortear</button></div></div>' +
    '<div class="bloco"><h3>Ancestralidade</h3><div class="cards">' + Object.entries(ANCESTRALIDADES).map(([k, a]) => '<button class="card" data-anc="' + k + '" aria-pressed="' + (c.anc === k) + '"><b>' + a.nome + '</b><small>' + esc(a.desc) + '</small></button>').join('') + '</div></div>' +
    '<div class="bloco"><h3>Classe</h3><div class="cards">' + Object.entries(CLASSES).map(([k, a]) => '<button class="card" data-cls="' + k + '" aria-pressed="' + (c.cls === k) + '"><b>' + a.nome + '</b><small>d' + a.hd + ' de vida · ' + esc(a.desc) + '</small></button>').join('') + '</div></div>' +
    '<div class="bloco"><h3>Atributos<small>3d6 em ordem · ' + c.rerolls + '/3 rolagens extras</small></h3><div class="atrs">' + Object.keys(NOME_ATR).map(k => { const m = ANCESTRALIDADES[c.anc].mods[k] || 0, v = Math.max(3, Math.min(18, c.atr[k] + m)); return '<div class="atr"><span>' + k + '</span><b>' + v + '</b><em>' + sgn(mod(v)) + (m ? ' (' + sgn(m) + ' anc.)' : '') + '</em></div>'; }).join('') + '</div>' +
    '<div class="linha" style="margin-top:8px"><button class="mini" id="reroll" ' + (c.rerolls >= 3 ? 'disabled' : '') + '>Rolar de novo</button></div></div>' +
    '<div class="linha"><button class="btn" id="comeca">Entrar no Reino</button><span class="aviso">Morte é permanente. O progresso é salvo neste navegador.</span></div>' +
    (leg.length ? '<div class="bloco" style="margin-top:18px"><h3>Os que vieram antes</h3><div class="lista">' + leg.slice(0, 5).map(l => '<div class="item"><div class="nm">' + esc(l.nome) + ', ' + esc(l.anc) + ' ' + esc(l.cls) + ' nv ' + l.nivel + '<small>' + esc(l.causa) + '</small></div></div>').join('') + '</div></div>' : '') + '</div>';
  $app().innerHTML = '<header class="top"><div class="marca">Mountain Realm' + botaoFS() + seletorTema() + '<small>RPG de mesa · OSR · v' + VERSAO + '</small></div></header>' + h;
  const q = s => $app().querySelector(s);
  q('#nm').addEventListener('input', e => { c.nome = e.target.value; });
  q('#sorteia').onclick = () => { c.nome = nomes[Math.floor(Math.random() * nomes.length)]; renderCriacao(); };
  q('#reroll').onclick = () => { if (c.rerolls < 3) { c.atr = rolarAtributos(); c.rerolls++; renderCriacao(); } };
  q('#comeca').onclick = () => {
    criarPersonagem(c.nome.trim() || nomes[Math.floor(Math.random() * nomes.length)], c.anc, c.cls, c.atr);
    ABA = 'jogo'; CRIA = null;
    say('Você é <b>' + esc(S.pc.nome) + '</b>, ' + ANCESTRALIDADES[S.pc.anc].nome + ' e ' + CLASSES[S.pc.cls].nome + '. Tem ' + S.pc.po + ' po, rações e tochas. Há um reino lá fora.');
    entrar(0, true); gravar();
  };
}

/* ---------- eventos ---------- */
document.addEventListener('click', e => {
  const b = e.target && e.target.closest ? e.target.closest('.fxbtn') : null; if (!b) return;
  const novo = !fxLigado(); try { localStorage.setItem(FX_KEY, novo ? 'on' : 'off'); } catch (x) { /* ignora */ }
  document.querySelectorAll('.fxbtn').forEach(el => { el.classList.toggle('off', !novo); el.setAttribute('aria-pressed', String(novo)); el.title = 'Clarões e relâmpagos: ' + (novo ? 'ligados' : 'desligados'); });
});
document.addEventListener('change', e => { if (e.target && e.target.id === 'tema') aplicarTema(e.target.value); });
/* enquanto o log espera as animações, o primeiro comando só pula a espera */
document.addEventListener('click', e => { if (S && e.target && e.target.closest && e.target.closest('[data-op]') && logPendente()) { e.stopImmediatePropagation(); e.preventDefault(); logPular(); } }, true);
document.addEventListener('keydown', e => { if (!S || e.ctrlKey || e.metaKey || e.altKey || !logPendente()) return; const tg = e.target, tag = tg && tg.tagName; if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return; if (/^[1-9]$/.test(e.key) || e.key === 'Enter' || e.key === ' ') { e.stopImmediatePropagation(); e.preventDefault(); logPular(); } }, true);
document.addEventListener('click', e => {
  if (e.target.closest('[data-fs]')) return alternarFS();
  const t = e.target.closest('[data-qd],[data-aba],[data-sec],[data-topo],[data-op],[data-anc],[data-cls],[data-eq],[data-eq2],[data-eq2h],[data-uneq],[data-duas],[data-usar],[data-solta],[data-ir],[data-cap],[data-novo],[data-acender],[data-apagar]');
  if (!t) return;
  if (CRIA) {
    if (t.dataset.anc) { CRIA.anc = t.dataset.anc; renderCriacao(); }
    if (t.dataset.cls) { CRIA.cls = t.dataset.cls; renderCriacao(); }
    return;
  }
  if (!S) return;
  if (t.dataset.sec) { const k = t.dataset.sec; UIM[k] = !UIM[k]; if (!UIM.log && !UIM.cmd && !UIM.combate) UIM.cmd = true; uimSalvar(); return render(); }
  if (t.dataset.topo) { UIM.topo = !UIM.topo; uimSalvar(); return render(); }
  if (t.dataset.aba) { ABA = t.dataset.aba; AVISO = ''; return render(); }
  if (t.dataset.qd !== undefined && QTD) { qtdSet(t.dataset.qd === 'max' ? QTD.max : QTD.val + +t.dataset.qd); qtdAtualiza(); return; }
  if (t.dataset.op !== undefined) { const o = OPTS[+t.dataset.op]; if (o) { try { o.f(); } catch (err) { console.error(err); say('Algo deu errado: ' + esc(err.message), 'bad'); render(); } if (S && S.pc && !C) gravar(); } return; }
  if (t.dataset.eq) { AVISO = equipar(t.dataset.eq); say(AVISO); return render(); }
  if (t.dataset.eq2h) { AVISO = equipar(t.dataset.eq2h, false, 'duas'); say(AVISO); return render(); }
  if (t.dataset.eq2) { AVISO = equipar(t.dataset.eq2, false, 'sec'); say(AVISO); return render(); }
  if (t.dataset.duas) { AVISO = alternarDuasMaos(); say(AVISO); return render(); }
  if (t.dataset.uneq) { AVISO = desequipar(t.dataset.uneq); say(AVISO); return render(); }
  if (t.dataset.usar) { if (!C) { usarItem(t.dataset.usar, false); } return; }
  if (t.dataset.solta) { tirarItem(t.dataset.solta); say('Você larga o item.'); return render(); }
  if (t.dataset.apagar) { if (!C && LIVRE) { apagarLuz('Você apaga a luz e guarda o resto.'); S.f.escuroAvisado = false; render(); } return; }
  if (t.dataset.acender) { if (!C && LIVRE) { const f = t.dataset.acender; const aj = () => { if (S.fim) return; if (luzAtiva()) { ABA = 'mochila'; ui(); } else menu(); }; ABA = 'jogo'; acenderLuz(aj, false, f); } return; }
  if (t.dataset.cap) { e.preventDefault(); const el = document.getElementById('cap-' + t.dataset.cap); if (el) el.scrollIntoView({ block: 'start' }); return; }
  if (t.dataset.ir !== undefined) { if (!C && LIVRE) { ABA = 'jogo'; viajar(+t.dataset.ir); } return; }
  if (t.dataset.novo) { if (t.dataset.novo === '1') { t.dataset.novo = '2'; t.textContent = 'Clique de novo para confirmar: o personagem atual será perdido'; return; } apagarSave(); telaCriacao(); }
});
/* ---- teclado: tudo sem mouse ----
   Setas direcionais: movem o foco para o vizinho na direção da seta (↑↓ trocam de linha, ←→ andam na linha; ←→ trocam de aba quando o foco está nas abas). Enter: confirma. 1–9: opção direta.
   A Aventura · S Ficha · I Mochila · M Mapa · D Diário · R Regras · T troca o tema. */
let KBD = false;   // o último gesto foi de teclado: depois de redesenhar a tela, devolve o foco
let KFOCO = null;  // onde estava o foco: { aba: 'ficha' } ou { i: n }
const ABA_TECLA = { a: 'jogo', s: 'ficha', i: 'mochila', m: 'mapa', d: 'diario', r: 'regras' };
function navegaveis() {
  const app = $app(); if (!app) return [];
  return Array.from(app.querySelectorAll('button, a[href], select, input:not([type=hidden])')).filter(el => !el.disabled && el.offsetParent !== null && !el.classList.contains('aba') && !el.closest('header.top'));
}
function abasEl() { return Array.from(document.querySelectorAll('.abas .aba')); }
function focar(el) { if (!el) return; KBD = true; el.focus(); el.classList.add('kcur'); try { el.scrollIntoView({ block: 'nearest' }); } catch (x) { /* ignora */ } }
/* Setas direcionais: vai ao vizinho mais próximo na direção da seta (em grade, ← → andam na mesma linha e ↑ ↓ trocam de linha). */
function vizinho(el, nav, k) {
  const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  let melhor = null, nota = Infinity;
  for (const c of nav) {
    if (c === el) continue;
    const q = c.getBoundingClientRect(), qx = q.left + q.width / 2, qy = q.top + q.height / 2, dx = qx - cx, dy = qy - cy;
    let ok, nt;
    if (k === 'ArrowDown') { ok = q.top >= r.bottom - 4 || dy > r.height * 0.6; nt = Math.abs(dy) + Math.abs(dx) * 2; }
    else if (k === 'ArrowUp') { ok = q.bottom <= r.top + 4 || dy < -r.height * 0.6; nt = Math.abs(dy) + Math.abs(dx) * 2; }
    else if (k === 'ArrowRight') { ok = dx > 4 && Math.abs(dy) < Math.max(r.height, q.height) * 0.6; nt = Math.abs(dx) + Math.abs(dy) * 3; }
    else { ok = dx < -4 && Math.abs(dy) < Math.max(r.height, q.height) * 0.6; nt = Math.abs(dx) + Math.abs(dy) * 3; }
    if (ok && nt < nota) { nota = nt; melhor = c; }
  }
  return melhor;
}
function proximoTema() { const i = TEMAS.findIndex(t => t[0] === temaAtual()); aplicarTema(TEMAS[(i + 1) % TEMAS.length][0]); if (CRIA) renderCriacao(); else if (S && S.pc) render(); }
let KMOUSE = false;  // clique do mouse numa opção: depois de redesenhar, o cursor continua na mesma posição
document.addEventListener('mousedown', () => { KBD = false; KMOUSE = false; });
document.addEventListener('click', e => {
  const b = e.target && e.target.closest ? e.target.closest('button') : null, app = $app();
  if (!b || !app || !app.contains(b) || b.classList.contains('aba') || b.closest('header.top') || e.detail === 0) return;
  const i = navegaveis().indexOf(b); if (i >= 0) { KFOCO = { i }; KMOUSE = true; }
}, true);
document.addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const tg = e.target, tag = tg && tg.tagName, k = e.key, K = k.length === 1 ? k.toLowerCase() : k;
  if (!S && !CRIA) return;
  if (tag === 'INPUT' && tg.type === 'text' && (k === 'ArrowDown' || k === 'ArrowUp' || k === 'Enter')) {   // no campo de nome, ↑↓ e Enter seguem para os botões
    const nav = navegaveis(), i = nav.indexOf(tg); if (!nav.length) return;
    e.preventDefault(); return focar(k === 'ArrowUp' ? nav[(i - 1 + nav.length) % nav.length] : nav[(i + 1) % nav.length]);
  }
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (K === 't') { e.preventDefault(); KBD = true; return proximoTema(); }
  if (!CRIA && ABA_TECLA[K]) { e.preventDefault(); KBD = true; ABA = ABA_TECLA[K]; AVISO = ''; KFOCO = { aba: ABA }; return render(); }
  if (!CRIA && ABA === 'jogo' && /^[1-9]$/.test(k)) { const o = OPTS[+k - 1]; if (o) { { const nv = navegaveis(), el = nv.filter(x => x.classList.contains('op'))[+k - 1], j = nv.indexOf(el); if (j >= 0) KFOCO = { i: j }; } KBD = true; o.f(); if (S && !C) gravar(); } return; }
  const noTab = tg && tg.classList && tg.classList.contains('aba');
  if (noTab && (k === 'ArrowLeft' || k === 'ArrowRight')) {
    e.preventDefault(); const t = abasEl(), i = t.indexOf(tg), n = t[(i + (k === 'ArrowRight' ? 1 : -1) + t.length) % t.length];
    KBD = true; KFOCO = { aba: n.dataset.aba }; ABA = n.dataset.aba; AVISO = ''; return render();
  }
  if (k === 'ArrowDown' || k === 'ArrowUp' || k === 'ArrowLeft' || k === 'ArrowRight') {
    const nav = navegaveis(); if (!nav.length) return;
    e.preventDefault(); KBD = true;
    if (noTab) return k === 'ArrowDown' ? focar(nav[0]) : undefined;
    const i = nav.indexOf(tg);
    if (i < 0) return focar(k === 'ArrowUp' || k === 'ArrowLeft' ? nav[nav.length - 1] : nav[0]);
    const alvo = vizinho(tg, nav, k);
    if (alvo) return focar(alvo);
    if (k === 'ArrowUp' && !CRIA) { const t = abasEl().find(x => x.getAttribute('aria-selected') === 'true'); if (t) return focar(t); }
    return;
  }
  if (k === 'Enter') {
    if (tag === 'BUTTON' || tag === 'A') { KBD = true; return; }   // o navegador já aciona o botão focado
    e.preventDefault(); KBD = true;
    if (CRIA) { const b = document.getElementById('comeca'); if (b) b.click(); return; }
    const nav = navegaveis();
    if (ABA === 'jogo' && OPTS.length === 1) { const o = OPTS[0]; o.f(); if (S && !C) gravar(); return; }   // um só caminho: Enter segue
    if (nav.length) focar(nav[0]);
  }
});
document.addEventListener('focusout', e => { if (e.target && e.target.classList) e.target.classList.remove('kcur'); });
document.addEventListener('focusin', e => {
  const t = e.target; if (!t || !t.classList) return;
  if (t.classList.contains('aba')) KFOCO = { aba: t.dataset.aba };
  else { const nav = navegaveis(), i = nav.indexOf(t); KFOCO = i >= 0 ? { i } : null; }
});
/* Depois de redesenhar a tela, o teclado não perde o lugar: volta à aba, ou à primeira opção da nova tela. */
new MutationObserver(() => {
  if (!KBD && !KMOUSE) return;
  const a = document.activeElement;
  if (a && a !== document.body && document.body.contains(a)) return;
  let el = null;
  if (KFOCO && KFOCO.aba) el = abasEl().find(x => x.dataset.aba === KFOCO.aba);
  if (!el) { const nav = navegaveis(); el = nav[KFOCO && KFOCO.i >= 0 ? Math.min(KFOCO.i, nav.length - 1) : 0]; }
  if (el) { try { el.focus({ preventScroll: true }); el.classList.add('kcur'); } catch (x) { /* ignora */ } }
}).observe(document.body, { childList: true, subtree: true });

function iniciar() {
  try { aplicarTema(localStorage.getItem(TEMA_KEY) || ''); } catch (e) { /* ignora */ }
  if (carregar()) {
    C = null; OPTS = [];
    ABA = 'jogo';
    if (S.fim) { fimJogo(); } else { S.log.push({ k: 'n', h: '<i>Você retoma a estrada.</i>' }); menu(); }
  } else telaCriacao();
}
iniciar();

['fullscreenchange', 'webkitfullscreenchange'].forEach(ev => document.addEventListener(ev, () => { try { if (CRIA) renderCriacao(); else if (S && S.pc) render(); } catch (e) { /* ignora */ } }));
