/* ===== MOTOR: dados, personagem, tempo, luz, persistência ===== */
let S = null;
const SAVE_KEY = 'mountain-realm-osr-v1';
const LEGADO_KEY = 'mountain-realm-osr-legado';

const d = n => 1 + Math.floor(Math.random() * n);
const pick = a => a[Math.floor(Math.random() * a.length)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const sgn = n => (n >= 0 ? '+' : '') + n;
const mod = v => (v <= 3 ? -3 : v <= 5 ? -2 : v <= 8 ? -1 : v <= 12 ? 0 : v <= 15 ? 1 : v <= 17 ? 2 : 3);

function rolar(expr) {
  const m = String(expr).match(/^(\d+)d(\d+)([+-]\d+)?$/);
  if (!m) return { total: Number(expr) || 0, rolls: [] };
  const n = +m[1], f = +m[2], b = m[3] ? +m[3] : 0;
  const rolls = [];
  for (let i = 0; i < n; i++) rolls.push(d(f));
  return { total: Math.max(0, rolls.reduce((a, x) => a + x, 0) + b), rolls };
}

/* O que está nas mãos ou no corpo precisa estar na mochila, para poder ser trocado ou solto. Corrige equipo dado por comandos de console (S.pc.eq.arma = ...). */
function sincronizarEquipo() {
  const pc = S && S.pc; if (!pc || !pc.eq) return;
  for (const slot of ['arma', 'arma2', 'armadura', 'escudo']) {
    const id = pc.eq[slot];
    if (!id) continue;
    if (!ITENS[id]) { pc.eq[slot] = null; continue; }
    const precisa = slot === 'arma2' && pc.eq.arma === id ? 2 : 1;
    while (pc.inv.filter(x => x === id).length < precisa) pc.inv.push(id);
  }
}
function ui() {
  try { sincronizarEquipo(); } catch (e) { /* sem personagem */ }
  /* Submenu de pré-combate: depois de usar algo, a lista é refeita para não mostrar itens ou usos já gastos. */
  if (typeof PRE !== 'undefined' && PRE && PRE_OPTS && OPTS === PRE_OPTS && !C && S && !S.fim) return menuPre(PRE);
  if (typeof render === 'function') render();
}
/* O log espera as animações: a interface define LOGT, que devolve a hora (ms) em que a linha deve aparecer, na ordem dos impactos. */
let LOGT = null, HUDS = null;
const LOGSNAP = new WeakMap();   // foto da HUD (PV, espaços, efeitos) no instante de cada linha adiada; não vai para o save
function say(h, k = 'n') { const l = { k, h }; try { const t = LOGT ? LOGT() : 0; if (t) { l.t = t; if (HUDS) LOGSNAP.set(l, HUDS()); } } catch (e) { /* sem interface */ } S.log.push(l); if (S.log.length > 260) S.log.shift(); }
function dado(txt) { say(txt, 'd'); }

const reg = () => REGIOES[S.reg];
const trilhas = () => (S.reg === 'deepcalls' ? S.dc.salas : reg().tracks);
const cur = () => trilhas()[S.loc];
const chaveLugar = (r, i) => (r === 'deepcalls' ? 'dc' + S.dc.prof + ':' + i : r + ':' + i);
const feito = (i = S.loc) => !!S.feito[chaveLugar(S.reg, i)];
/* Chefe que bloqueia a passagem: enquanto vive (e ninguém lhe abriu passe), só se pode voltar. */
const bloqueado = () => { const t = cur(); return !!(t && t.bloqueia && !feito() && !(S.f.passe && S.f.passe[chaveLugar(S.reg, S.loc)])); };
const marcar = (i = S.loc) => { S.feito[chaveLugar(S.reg, i)] = true; };

/* ---------- inventário ---------- */
function temItem(id) { return S.pc.inv.includes(id); }
function contaItem(id) { return S.pc.inv.filter(x => x === id).length; }
function darItem(id, silencioso) {
  const pc = S.pc;
  if (id === 'racao') pc.racoes++;
  else if (id === 'tocha') pc.tochas++;
  else if (id === 'oleo') pc.oleo = (pc.oleo || 0) + 1;
  else pc.inv.push(id);
  if (!silencioso) say('Você recebe: <b>' + esc(ITENS[id].nome) + '</b>.', 'good');
  const it = ITENS[id];
  if (it && it.tipo === 'arma' && !pc.eq.arma && podeEquipar(id).ok) { const m = equipar(id); if (!silencioso) say(m); }
  if (id === 'chifre_goblin') pc.usosChifre = 2;
}
function tirarItem(id) {
  const i = S.pc.inv.indexOf(id);
  if (i >= 0) S.pc.inv.splice(i, 1);
  const eq = S.pc.eq;
  for (const k of ['arma', 'arma2', 'armadura', 'escudo']) if (eq[k] === id && !S.pc.inv.includes(id)) eq[k] = null;
  if (!eq.arma) eq.duasMaos = false;
  if (eq.arma && eq.arma === eq.arma2 && contaItem(eq.arma) < 2) eq.arma2 = null;
  if (S.pc.maxSlots !== undefined) reajustarEspacos();
}
/* ---------- mãos: arma principal, mão secundária (arma leve ou escudo) ---------- */
/* Quantos pontos faltam no atributo exigido pela arma (0 se cumpre o requisito). */
const LIM_ARMADURA = 3;
/* Penalidade por FOR abaixo do exigido na armadura (1-2 pontos); com 3 ou mais ela nem é vestida. */
function penalArmadura(it) { return it && (it.tipo === 'armadura' || it.tipo === 'escudo') ? Math.min(LIM_ARMADURA - 1, deficitReq(it)) : 0; }
/* Redução de dano por golpe: a da armadura. FOR baixa tira CA e furtividade, mas não a redução. */
function reducaoDano() { const ar = ITENS[S.pc.eq.armadura]; return ar ? (ar.red || 0) : 0; }
function deficitReq(it) {
  if (!it || !it.reqAtr) return 0;
  return Math.max(0, it.reqMin - S.pc.atr[it.reqAtr]);
}
/* Penalidade aplicada em ataque e dano: no máximo -3 (com 4+ faltando a arma nem é empunhada, exceto o kit inicial). */
function penalReq(it) { return Math.min(3, Math.max(0, deficitReq(it) - (empunhaDuas(it) ? 2 : 0))); }
/* Armas de uma mão (espada longa, lança, cajado, armas menores) podem ser empunhadas com as duas mãos: compensa até 2 pontos de FOR faltando.
   A FOR mínima para empunhar continua valendo: faltando 4 ou mais, nem com duas mãos. */
const aceitaDuasMaos = it => !!(it && it.tipo === 'arma' && !it.duas && !it.dist);
/* Pegada de duas mãos sem penalidade de FOR (sobrando ou compensada) concede +1 de ataque ou de dano, conforme a arma. */
function duasMaosReais(it) {
  const eq = S.pc.eq;
  if (!it || ITENS[eq.arma] !== it) return false;
  if (it.duas && !it.dist) return !(eq.escudo || eq.arma2 || luzNaMao());   /* arma pesada empunhada como deve: com as duas mãos */
  return empunhaDuas(it);
}
function bonus2m(it) {
  const z = { atk: 0, dano: 0 };
  if (!duasMaosReais(it) || penalReq(it) > 0) return z;
  if (it.bonus2m === 'dano') z.dano = 1; else z.atk = 1;
  return z;
}
function empunhaDuas(it) { const eq = S.pc.eq; return !!(eq.duasMaos && aceitaDuasMaos(it) && ITENS[eq.arma] === it && !eq.escudo && !eq.arma2 && !luzNaMao()); }
function alternarDuasMaos() {
  const pc = S.pc, w = ITENS[pc.eq.arma];
  if (!aceitaDuasMaos(w)) return 'Esta arma não pode ser empunhada com as duas mãos.';
  if (!pc.eq.duasMaos && luzNaMao()) return 'Uma das suas mãos segura a luz acesa: largue-a ou apague-a para empunhar ' + w.nome + ' com as duas.';
  if (pc.eq.duasMaos) { pc.eq.duasMaos = false; return 'Você volta a empunhar ' + w.nome + ' com uma mão só.'; }
  if (deficitReq(w) >= 4) return 'Nem com as duas mãos: ' + w.nome + ' exige ' + w.reqAtr + ' ' + w.reqMin + ' e você tem ' + pc.atr[w.reqAtr] + '.';
  let m = 'Você empunha ' + w.nome + ' com as duas mãos.';
  if (pc.eq.escudo) { m += ' O escudo vai para a mochila.'; pc.eq.escudo = null; }
  if (pc.eq.arma2) { m += ' A arma da mão secundária vai para a mochila.'; pc.eq.arma2 = null; }
  pc.eq.duasMaos = true;
  const pen = penalReq(w), sem = Math.min(3, deficitReq(w));
  if (sem > 0) m += ' Compensa FOR baixa: penalidade de -' + sem + (pen > 0 ? ' cai para -' + pen : ' some') + '.';
  const b2 = bonus2m(w);
  if (b2.atk || b2.dano) m += ' Sem penalidade de FOR, a pegada de duas mãos dá +1 de ' + (b2.dano ? 'dano' : 'ataque') + '.';
  return m;
}
/* Força excepcional (exigência +2) deixa usar uma arma pesada em uma mão só, com perda de eficiência. Arcos nunca. */
function forUmaMao(it) { return !!(it && it.duas && !it.dist && S.pc.atr.FOR >= it.reqMin + 2); }
/* A arma pesada está de fato numa mão só (a outra mão tem escudo ou arma). */
function maoUnica(w) { const eq = S.pc.eq; return !!(w && w.duas && !w.dist && (eq.escudo || eq.arma2 || luzNaMao()) && forUmaMao(w)); }
/* Arma que só se maneja com as duas mãos: arco, ou arma pesada demais para uma mão. Com a luz na mão, não dá. */
function precisaDuasMaos(w) { return !!(w && w.duas && (w.dist || !forUmaMao(w))); }
function presoPelaLuz() { return luzNaMao() && precisaDuasMaos(ITENS[S.pc.eq.arma]); }
/* Pode combinar duas armas: precisa de destreza ou força boas. */
function podeDual() { return true; }
/* Sem DES 11 nem FOR 13 você ainda luta com duas armas leves, mas de forma desajeitada (penalidade maior). */
function desajeitado() { const a = S.pc.atr; return a.DES < 11 && a.FOR < 13; }
function dualAtivo() { const eq = S.pc.eq; if (luzNaMao()) return false; if (!eq.arma2 || !ITENS[eq.arma2] || !ITENS[eq.arma]) return false; const w = ITENS[eq.arma]; return !w.duas || forUmaMao(w); }
/* Penalidade de ataque ao lutar com duas armas: mão principal -1; secundária -2, menos com DES alta. */
function penalDual(mao) {
  if (desajeitado()) return mao === 'sec' ? 4 : 2;
  if (mao !== 'sec') return 1;
  const des = S.pc.atr.DES;
  return des >= 17 ? 0 : des >= 14 ? 1 : 2;
}
function armaDe(mao) { const eq = S.pc.eq; return ITENS[mao === 'sec' ? eq.arma2 : eq.arma]; }

function podeEquipar(id, mao) {
  const pc = S.pc, it = ITENS[id];
  if (it.tipo === 'arma') {
    const def = deficitReq(it);
    if (def >= 4) return { ok: false, motivo: 'Pesada demais: exige ' + it.reqAtr + ' ' + it.reqMin + ' e você tem ' + pc.atr[it.reqAtr] + '.' };
    if (luzNaMao() && mao !== 'sec' && (precisaDuasMaos(it) || (mao === 'duas' && aceitaDuasMaos(it)))) return { ok: false, motivo: it.nome + ' exige as duas mãos e uma delas segura a luz acesa. Largue ou apague a luz antes.' };
    if (mao === 'sec') {
      if (!it.leve) return { ok: false, motivo: it.nome + ' não é uma arma leve para a mão secundária. Só adaga, espada curta, maça, machado de mão e cajado.' };
      const w = ITENS[pc.eq.arma];
      if (!w) return { ok: true };
      if (w.dist) return { ok: false, motivo: 'Arcos pedem as duas mãos.' };
      if (w.duas && !forUmaMao(w)) return { ok: false, motivo: w.nome + ' ocupa as duas mãos. Só com FOR ' + (w.reqMin + 2) + ' ou mais dá para usá-la com uma mão.' };
      if (contaItem(id) < (pc.eq.arma === id ? 2 : 1)) return { ok: false, motivo: 'Você precisa de duas unidades de ' + it.nome + ' para usar uma em cada mão.' };
    }
  }
  if (it.tipo === 'armadura' && deficitReq(it) >= LIM_ARMADURA) return { ok: false, motivo: 'Pesada demais: exige FOR ' + it.reqMin + ' e você tem ' + pc.atr.FOR + '.' };
  if (it.tipo === 'escudo') {
    if (deficitReq(it) >= LIM_ARMADURA) return { ok: false, motivo: 'Pesado demais para erguer: exige FOR ' + it.reqMin + ' e você tem ' + pc.atr.FOR + '.' };
    const w = ITENS[pc.eq.arma];
    if (w && w.duas && !forUmaMao(w)) return { ok: false, motivo: 'Suas duas mãos estão ocupadas por ' + w.nome + '. Só com FOR ' + (w.reqMin + 2) + ' ou mais dá para usá-la com uma mão.' };
  }
  return { ok: true };
}
function equipar(id, forcar, mao) { const m = equiparBase(id, forcar, mao); reajustarEspacos(); return m; }
function equiparBase(id, forcar, mao) {
  const pc = S.pc, it = ITENS[id];
  const p = forcar ? { ok: true } : podeEquipar(id, mao);
  if (!p.ok) return p.motivo;
  if (it.tipo === 'arma' && mao === 'duas' && !aceitaDuasMaos(it)) return 'Esta arma não pode ser empunhada com as duas mãos.';
  if (it.tipo === 'arma' && mao === 'duas') { const r = equiparBase(id, forcar); if (ITENS[pc.eq.arma] !== it) return r; return pc.eq.duasMaos ? r : r + ' ' + alternarDuasMaos(); }
  if (it.tipo === 'arma' && mao === 'sec' && !pc.eq.arma) return equipar(id, forcar);
  if (it.tipo === 'arma' && mao === 'sec') {
    let m = 'Você empunha ' + it.nome + ' na mão secundária.';
    if (pc.eq.duasMaos) { pc.eq.duasMaos = false; m += ' A arma principal volta a uma mão só.'; }
    if (pc.eq.escudo) { m += ' O escudo vai para a mochila.'; pc.eq.escudo = null; }
    pc.eq.arma2 = id;
    m += ' Dois golpes por turno: principal -' + penalDual('main') + ', secundária -' + penalDual('sec') + ' no ataque (sem bônus de FOR no dano da secundária).' + (desajeitado() ? ' Sem DES 11 ou FOR 13 você luta de forma desajeitada: a penalidade é maior.' : '');
    return m;
  }
  if (it.tipo === 'arma') {
    let m = 'Você empunha ' + it.nome + '.';
    if (it.duas && it.dist && (pc.eq.escudo || pc.eq.arma2)) { m += ' Arcos pedem as duas mãos, então a outra mão fica livre.'; pc.eq.escudo = null; pc.eq.arma2 = null; }
    else if (it.duas && !forUmaMao(it) && (pc.eq.escudo || pc.eq.arma2)) { m += ' Ela usa as duas mãos, então a outra mão fica livre (o item vai para a mochila).'; pc.eq.escudo = null; pc.eq.arma2 = null; }
    else if (it.duas && forUmaMao(it) && (pc.eq.escudo || pc.eq.arma2)) m += ' Sua força permite usá-la com uma mão só, mas você perde eficiência (-2 ataque, -1 dano). Guarde a outra mão para empunhá-la com as duas.';
    if (pc.eq.arma2 && !it.duas && pc.eq.arma2 === id && contaItem(id) < 2) pc.eq.arma2 = null;
    const def = penalReq(it);
    if (def > 0) m += ' Você não atinge ' + it.reqAtr + ' ' + it.reqMin + ': -' + def + ' em ataque e dano.';
    if (pc.eq.arma !== id) pc.eq.duasMaos = false;
    pc.eq.arma = id; return m;
  }
  if (it.tipo === 'armadura') { pc.eq.armadura = id; return 'Você veste ' + it.nome + '.'; }
  if (it.tipo === 'escudo') {
    let m = 'Você ergue ' + it.nome + '.';
    if (pc.eq.duasMaos) { pc.eq.duasMaos = false; m += ' A arma principal volta a uma mão só.'; }
    if (pc.eq.arma2) { m += ' A arma da mão secundária vai para a mochila.'; pc.eq.arma2 = null; }
    const w = ITENS[pc.eq.arma];
    if (w && w.duas && forUmaMao(w)) m += ' ' + w.nome + ' passa a ser usada com uma mão só (-2 ataque, -1 dano).';
    pc.eq.escudo = id; return m;
  }
  return '';
}
function desequipar(slot) { const m = desequiparBase(slot); reajustarEspacos(); return m; }
function desequiparBase(slot) {
  const pc = S.pc, id = pc.eq[slot];
  if (!id) return '';
  pc.eq[slot] = null;
  if (slot === 'arma') pc.eq.duasMaos = false;
  return ITENS[id].nome + ' volta para a mochila.' + (slot !== 'arma2' && slot !== 'escudo' ? '' : ' Sua outra mão fica livre.');
}
/* Escudo só vale com a mão livre. */
function escudoAtivo() {
  const pc = S.pc, w = ITENS[pc.eq.arma], es = ITENS[pc.eq.escudo];
  return es && !(w && w.duas && !forUmaMao(w)) && !luzNaMao() ? es : null;
}

/* ---------- atributos derivados ---------- */
function resisteFrio() {
  const pc = S.pc;
  return pc.anc === 'elfo' || pc.inv.some(i => ITENS[i].resiste === 'frio') || pc.b.aquecido > 0;
}
/* Itens de mochila que valem sem equipar (anéis, capas): CA e furtividade, uma vez por tipo de item. */
function bonusCAItens() { let b = 0; for (const id of new Set(S.pc.inv)) { const it = ITENS[id]; if (it && it.tipo === 'artefato' && it.ca) b += it.ca; } return b; }
function bonusFurtivoItens() { let b = 0; for (const id of new Set(S.pc.inv)) { const it = ITENS[id]; if (it && it.tipo === 'artefato' && it.furtivo) b += it.furtivo; } return b; }
function ac() {
  const pc = S.pc;
  const ar = ITENS[pc.eq.armadura];
  const md = mod(pc.atr.DES);
  let a = 10 + (ar && ar.desMax !== undefined ? Math.min(md, ar.desMax) : md);
  if (ar) a += ar.ac - penalArmadura(ar);
  const arma = ITENS[pc.eq.arma];
  const es = escudoAtivo(); if (es) a += es.ac - penalArmadura(es);
  if (arma && arma.caBonus) a += arma.caBonus;
  a += bonusCAItens();
  if (pc.b.escudo > 0) a += 4;
  if (pc.b.defender > 0) a += (typeof C !== 'undefined' && C && C.teiaPc) ? 1 : 2;
  return a;
}
/* Luz do lugar. Lugares com fogo ou cristais brilham sozinhos; masmorras e tumbas são escuridão; céu aberto é dia ou noite (meio dia por turno). */
/* Os oito períodos do dia. Em céu aberto cada turno passa um deles. luz: 'clara' | 'penumbra' | 'noite' (a noite depende da condição sorteada da região). */
const PERIODOS = [
  { nome: 'alvorada', luz: 'penumbra' }, { nome: 'manhã', luz: 'clara' }, { nome: 'meio-dia', luz: 'clara' }, { nome: 'tarde', luz: 'clara' },
  { nome: 'crepúsculo', luz: 'penumbra' }, { nome: 'noite', luz: 'noite' }, { nome: 'meia-noite', luz: 'noite' }, { nome: 'madrugada', luz: 'noite' }
];
const periodo = () => { const t = S.tempo; if (t.per === undefined) t.per = t.cont % 2 === 0 ? 1 : 5; return PERIODOS[t.per]; };
const ehNoite = () => periodo().luz === 'noite';
const LUZ_NOMES = ['The Crystal Palace', 'Crystal Pool', 'The Last Torch Burns Brighter', 'Drifting Off Into the Campfire', 'Winter Melody'];
function ambiente() {
  const r = reg(), t = (typeof trilhas === 'function' && S.dc !== undefined || S.reg !== 'deepcalls') ? cur() : null;
  const fogo = !!(r.luz || (t && (['haven', 'forge'].includes(t.k) || LUZ_NOMES.includes(t.nome))));
  if (t && t.nome === 'Fallen Gods' && !S.f.deusMorto) return { txt: 'luz divina do Fragmento', luz: true, fogo: true, escuro: false };   // o Fragmento ilumina o cenário, até a noite, até ser vencido
  if (fogo) return { txt: 'luz ambiente', luz: true, fogo: true, escuro: false };
  if (S.reg === 'deepcalls' && t && !t.escura) return { txt: 'luz ambiente', luz: true, fogo: true, escuro: false };
  if (r.modo === 'masmorra' || (t && t.k === 'dungeon')) return { txt: 'escuridão', luz: false, fogo: false, escuro: true };
  const cl = clima(), nomeCl = { chuva: 'chuva', vento: 'vento', nevasca: 'nevasca' };
  const pe = periodo();
  if (pe.luz === 'clara') return { txt: pe.nome + (cl ? ' · ' + nomeCl[cl] : ''), luz: true, fogo: false, escuro: false };
  if (pe.luz === 'penumbra') return { txt: pe.nome + ' · penumbra' + (cl ? ' · ' + nomeCl[cl] : ''), luz: false, fogo: false, escuro: false, penumbra: true };
  const n = condNoite();
  return { txt: pe.nome + ' · ' + n.nome, luz: n.luz === 'clara', fogo: false, escuro: n.luz === 'escura', penumbra: n.luz === 'penumbra', noite: true };
}
/* Cada região tem uma pequena tabela de condições de noite, sorteada uma vez por noite. Sem tabela, vale o padrão. */
function condNoite() {
  const r = reg(), tab = r.noite || [['estrelado', 2], ['nublado', 1], ['luar', 1]];
  S.f.noite = S.f.noite || {};
  if (S.f.noite.dia !== S.tempo.dia || S.f.noite.reg !== S.reg) {
    const bag = []; for (const [id, w] of tab) for (let i = 0; i < w; i++) bag.push(id);
    S.f.noite = { dia: S.tempo.dia, reg: S.reg, id: pick(bag) };
  }
  return NOITES[S.f.noite.id];
}
/* Escuro de verdade: lugar sem luz própria e nenhuma chama ou luz com você. */
/* Elfo do Gelo enxerga bem nas sombras: no escuro puro sofre só -2 (sem desvantagem), ignora a penumbra, e é menos denunciado. */
function visaoElfo() { return !!(S && S.pc && (S.pc.anc === 'elfo' || S.pc.anc === 'goblin' || S.pc.anc === 'sapo')); }
/* Penumbra que atrapalha quem não enxerga nas sombras (elfos, Goblin-kins e Povo-Sapo a ignoram). */
function penumbraCega() { return !luzAtiva() && !!ambiente().penumbra && !visaoElfo(); }
/* Em céu aberto não há parede para tatear: o escuro é de campo, de raiz, toco e barranco. */
/* lua cheia: noite aberta com o céu de luar */
function luarForte() { try { return emAberto() && periodo().luz === 'noite' && condNoite() === NOITES.luar; } catch (e) { return false; } }
function emAberto() { const t = cur(); return !(reg().modo === 'masmorra' || S.reg === 'deepcalls' || (t && t.k === 'dungeon')); }
function escuro() { return !luzAtiva() && ambiente().escuro; }
function luzAtiva() {
  const pc = S.pc;
  if (reg().luz) return true;
  if (pc.luzMag > 0 || pc.tochaTurnos > 0 || pc.lampTurnos > 0 || algumaTochaAl() || luzNoChao()) return true;
  if (pc.sede >= 5 && pc.eq.arma === 'beastbane') return true;
  return false;
}
/* Destreza dá bônus de ataque por patamar: +1 com DES 10, +2 com DES 15. Não há bônus de ataque por nível. */
function bonusDesAtk() { const des = S.pc.atr.DES; return des >= 15 ? 2 : des >= 10 ? 1 : 0; }
function bonusAtk(dist, mao) {
  const pc = S.pc, w = armaDe(mao) || {};
  const usaDes = dist || w.dist;
  let b = bonusDesAtk() + mod(usaDes ? pc.atr.DES : pc.atr.FOR) + (w.bonus || 0) - penalReq(w) + bonus2m(w).atk;
  if (maoUnica(w)) b -= 2;
  if (dualAtivo()) b -= penalDual(mao === 'sec' ? 'sec' : 'main');
  if (pc.b.bencao > 0) b++;
  if (pc.b.confuso > 0) b -= 2;
  if (pc.b.cego > 0) b -= 2;
  if (!luzAtiva()) { const am = ambiente(); if (am.penumbra && !visaoElfo()) b -= 2; }
  return b;
}
function danoArma(alvoTags, dist, mao) {
  const pc = S.pc, w = armaDe(mao), idArma = mao === 'sec' ? pc.eq.arma2 : pc.eq.arma;
  let r = w ? rolar(w.dmg) : rolar('1d2');
  const modFor = (w && w.dist) || mao === 'sec' ? 0 : mod(pc.atr.FOR);
  let t = r.total + modFor + ((w && w.plus) || 0);
  if (w && w.vsTag && alvoTags && alvoTags.includes(w.vsTag)) {
    const x = w.vsDice ? rolar(w.vsDice).total : (w.vsPlus || 0);
    t += x; dado('Contra ' + (TAG_NOME[w.vsTag] || w.vsTag) + ': +' + x + ' de dano');
  }
  if (w && w.invest && typeof C !== 'undefined' && C && !C.investUsado) { C.investUsado = true; const x = rolar(w.invest).total; t += x; dado('Investida do machado: +' + x); }
  if (idArma === 'beastbane' && pc.sede >= 3) t += 1;
  if (pc.b.ferrugem > 0) t -= 1;
  t -= penalReq(w); t += bonus2m(w).dano;
  if (maoUnica(w)) t -= 1;
  return { total: Math.max(1, t), rolls: r.rolls };
}
/* bônus de salvaguarda vindo de itens: escudo equipado e artefatos carregados */
function bonusSalvaItens() {
  const pc = S.pc, vistos = {};
  let b = 0;
  const es = escudoAtivo(); if (es && es.salva) b += es.salva;
  for (const id of pc.inv) { const it = ITENS[id]; if (it.tipo === 'artefato' && it.salva && !vistos[id]) { vistos[id] = true; b += it.salva; } }
  return b;
}
const TAG_NOME = { besta: 'bestas', deus: 'deuses', morto: 'mortos' };
const mediaDados = x => { const m = String(x).match(/^(\d+)d(\d+)$/); return m ? (+m[1]) * (+m[2] + 1) / 2 : 0; };
/* texto de atributos de um item, mostrado na mochila e nas lojas */
function statsItem(it) {
  const p = [];
  if (it.tipo === 'arma') {
    const plus = it.plus || 0;
    p.push('Dano ' + it.dmg + (plus ? sgn(plus) : '') + ' (média ' + (mediaDados(it.dmg) + plus).toFixed(1).replace('.', ',') + ')');
    p.push('Ataque ' + sgn(it.bonus || 0));
    p.push(it.dist ? 'À distância, usa DES' : 'Corpo a corpo, usa FOR');
    if (it.duas && it.dist) p.push('Duas mãos, sempre (arco)');
    else if (it.duas) p.push('Duas mãos: sem penalidade de FOR, +1 de ' + (it.bonus2m === 'atk' ? 'ataque' : 'dano') + ' (com FOR ' + (it.reqMin + 2) + '+ vale em uma: -2 ataque, -1 dano, sem bônus)');
    if (aceitaDuasMaos(it)) p.push('Duas mãos: compensa até 2 pontos de FOR faltando; sem penalidade, +1 de ' + (it.bonus2m === 'dano' ? 'dano' : 'ataque'));
    if (it.leve) p.push('Leve: serve na mão secundária');
    if (it.dist) p.push('Disparo furtivo antes do combate');
    if (it.caBonus) p.push('CA +' + it.caBonus + ' enquanto empunhada');
    if (it.alcance) p.push('Alcance: +2 na iniciativa');
    if (it.reqAtr) p.push('Exige ' + it.reqAtr + ' ' + it.reqMin);
    if (it.vsTag) p.push((it.vsDice ? '+' + it.vsDice : sgn(it.vsPlus || 0)) + ' de dano contra ' + (TAG_NOME[it.vsTag] || it.vsTag));
    if (it.mag) p.push(textoMag(it.mag));
    if (it.invest) p.push('Investida: +' + it.invest + ' no 1º golpe do combate');
  } else if (it.tipo === 'armadura') {
    p.push('CA ' + sgn(it.ac));
    p.push(it.red ? 'Reduz ' + it.red + ' de dano por golpe' : 'Não reduz dano');
    p.push(it.desMax !== undefined ? 'Limite de DES +' + it.desMax + ' na CA' : 'Sem limite de DES');
    if (it.furtivo) p.push('Furtividade ' + sgn(it.furtivo));
    if (it.resiste === 'frio') p.push('Imune ao frio');
    p.push(it.reqAtr ? 'Exige ' + it.reqAtr + ' ' + it.reqMin : 'Sem exigência de Força');
    if (it.mag) p.push(textoMag(it.mag));
  } else if (it.tipo === 'escudo') {
    p.push('CA ' + sgn(it.ac));
    if (it.resiste === 'frio') p.push('Imune ao frio (na mochila)');
    p.push(it.reqAtr ? 'Exige ' + it.reqAtr + ' ' + it.reqMin : 'Sem exigência de Força');
    if (it.salva) p.push('Salvaguardas ' + sgn(it.salva));
    if (it.cura) p.push('Cura 1d4 PV após cada vitória');
    p.push('Ocupa a mão secundária');
  } else if (it.tipo === 'artefato') {
    if (it.ca) p.push('CA ' + sgn(it.ca) + ' (vale na mochila, sem equipar)');
    if (it.furtivo) p.push('Furtividade ' + sgn(it.furtivo));
    if (it.salva) p.push('Salvaguardas ' + sgn(it.salva));
    if (it.resiste === 'frio') p.push('Imune ao frio');
  }
  return p.join(' · ');
}

function textoMag(m) {
  const p = [];
  if (m.dano) p.push('+' + m.dano + ' dano de magia');
  if (m.cura) p.push('+' + m.cura + ' cura de magia');
  if (m.slots) p.push('+' + m.slots + ' espaço' + (m.slots > 1 ? 's' : '') + ' de magia');
  if (m.sono) p.push('Sono afeta +' + m.sono + ' DV');
  if (m.luz) p.push('Luz Fria +' + m.luz + ' turnos');
  if (m.charme) p.push('+' + m.charme + ' no Charm Spell');
  return 'Amplifica magias quando empunhado ou vestido: ' + p.join(', ');
}

/* ---------- testes e salvaguardas ---------- */
/* Destino humano: uma habilidade só. Repete uma rolagem de d20 que falhou e fica com o valor mais favorável.
   Vale em testes, salvaguardas, ataques (inclusive furtivos e arremessos) e na defesa (golpe que acertaria você).
   Volta a cada descanso e sempre que você sofre dano. */
const destinoLivre = () => { const pc = S.pc; return !!pc && pc.anc === 'humano' && pc.usado && !pc.usado.destino; };
const destinoUsar = () => { if (!destinoLivre()) return false; S.pc.usado.destino = true; return true; };
/* ataque que erra: repete o d20 e fica com o maior (b = bônus total, ac = CA do alvo) */
function destinoAtaque(r, b, ac, auto) {
  if (auto || r === 20 || (r > 1 && r + b >= ac) || !destinoUsar()) return r;
  const r2 = d(20), nr = Math.max(r, r2);
  dado('✦ <b>Destino humano</b>: o ataque falhou, repete o d20 (' + r + ' e ' + r2 + ' → ' + nr + ')');
  return nr;
}
/* golpe inimigo que acertaria você: o inimigo repete o d20 e vale o menor */
function destinoDefesa(r, t, ac, atk, bonus) {
  if (r === 20 || !(r > 1 && t >= ac) || !destinoUsar()) return r;
  const r2 = d(20), nr = Math.min(r, r2);
  if (nr === 20 || (nr > 1 && nr + (t - r) >= ac)) S.pc.usado.semVolta = true;   // o golpe acertou mesmo assim: esse dano não devolve o Destino
  dado('✦ <b>Destino humano</b>: o golpe ia acertar, o inimigo repete o d20 (' + r + ' e ' + r2 + ' → vale ' + nr + ')');
  return nr;
}
function teste(atr, dc, extra = 0, label = '', tag = '', opt = {}) {
  const pc = S.pc;
  let b = mod(pc.atr[atr]) + extra;
  if (tag === 'gazua') { if (pc.cls === 'andarilho') b += 2; }
  if (tag === 'armadilha') { if (pc.cls === 'andarilho') b += 2; if (pc.anc === 'goblin') b += 2; }
  if (tag === 'furtivo') { if (pc.cls === 'andarilho') b += 2; const ar = ITENS[pc.eq.armadura]; if (ar) b += (ar.furtivo || 0) - penalArmadura(ar); b += bonusFurtivoItens(); }
  if (tag === 'percepcao' && pc.anc === 'elfo') b += 1;
  /* Luz fraca atrapalha perceber e desarmar: penumbra -2 (menos para elfos, Goblin-kins e Povo-Sapo); no escuro, desvantagem para todos. */
  let pen = '';
  if ((tag === 'percepcao' || tag === 'armadilha') && penumbraCega()) { b -= 2; pen = 'Penumbra: −2'; }
  if (tag === 'veneno') { if (pc.anc === 'sapo') b += 4; if (pc.anc === 'anao') b += 2; }
  if (tag === 'social') { if (pc.b.cerveja > 0) b += 1; }
  if (tag === 'salva') b += Math.floor(pc.nivel / 2) + (pc.b.bencao > 0 ? 1 : 0) + bonusSalvaItens();
  let r = d(20), usouDestino = false;
  if (typeof C !== 'undefined' && C && C.teiaPc && !opt.semTeia) { const r2 = d(20); dado('Preso na teia, tudo tem desvantagem: d20[' + r + ',' + r2 + '→' + Math.min(r, r2) + ']'); r = Math.min(r, r2); }
  if (pen) dado('<small>' + pen + ' em ' + (tag === 'armadilha' ? 'desarmar' : 'percepção') + '.</small>');
  if ((tag === 'percepcao' || tag === 'armadilha') && escuro()) { const r2 = d(20); dado('No escuro, perceber e desarmar têm desvantagem: d20[' + r + ',' + r2 + '→' + Math.min(r, r2) + ']'); r = Math.min(r, r2); }
  if (['furtivo', 'gazua', 'forcar', 'exame'].includes(tag) && escuro() && !opt.semEscuro) { const r2 = d(20); dado('No escuro, ' + (tag === 'furtivo' ? 'furtividade e fuga' : 'fechaduras, portas e baús') + ' têm desvantagem: d20[' + r + ',' + r2 + '→' + Math.min(r, r2) + ']'); r = Math.min(r, r2); }
  if (r + b < dc && !opt.semDestino && destinoUsar()) {
    usouDestino = true;
    const r2 = d(20); dado('Destino humano: repete a rolagem e fica com o maior (' + r + ' e ' + r2 + ' → ' + Math.max(r, r2) + ')'); r = Math.max(r, r2);
  }
  const total = r + b, ok = total >= dc;
  dado('<b>' + esc(label || atr) + '</b> d20[' + r + ']' + sgn(b) + ' = ' + total + ' vs CD ' + dc + ' → ' + (ok ? '<span class="ok">sucesso</span>' : '<span class="no">falha</span>') + (usouDestino ? ' ✦' : ''));
  return { ok, total, nat: r };
}
const salvaguarda = (atr, dc, label, tag = '') => teste(atr, dc, 0, 'Salvaguarda de ' + (label || NOME_ATR[atr]), tag === '' ? 'salva' : tag);
function reacao(extra = 0) {
  const pc = S.pc;
  let b = mod(pc.atr.CAR) + extra;
  if (S.f.alianca) b += 1;
  if (temItem('cetro_rei')) b += 1;
  if (pc.b.cerveja > 0) b += 1;
  if (S.f.charme) { b += 4; S.f.charme = false; }
  const r = d(6) + d(6), t = r + b;
  const nivel = t <= 2 ? 0 : t <= 5 ? 1 : t <= 8 ? 2 : t <= 11 ? 3 : 4;
  dado('Reação 2d6[' + r + ']' + sgn(b) + ' = ' + t + ' → ' + ['hostil', 'desconfiado', 'incerto', 'neutro', 'amigável'][nivel]);
  return nivel;
}

/* ---------- vida, morte, XP ---------- */
function curar(n, silencioso) {
  const pc = S.pc, antes = pc.hp;
  pc.hp = Math.min(pc.maxhp, pc.hp + n);
  if (!silencioso) say('+' + (pc.hp - antes) + ' PV.', 'good');
}
/* Veneno e esporos: dano contínuo até ser curado (só o Antídoto cura) ou vencido por CON 13. Em combate: 1 de dano a cada 6 rodadas. Em exploração: 3 de dano por turno. Não dá para descansar envenenado. */
const VENENO_CD = 13;
function envenenar(fonte) {
  const pc = S.pc;
  if (pc.veneno) { say('<small>O veneno já corre em você.</small>', 'bad'); return; }
  pc.veneno = { rod: 0, fonte: fonte || '' };
  say('<b>Envenenado!</b> ' + (S.tempo && C ? 'Você perde 1 PV a cada 6 rodadas' : 'Você perde 3 PV por turno') + ' até tomar um Antídoto ou vencer o veneno (CON ' + VENENO_CD + ').', 'bad');
}
function curarVeneno(msg) { const pc = S.pc; if (!pc.veneno) return false; pc.veneno = null; if (msg) say(msg, 'good'); return true; }
function resistirVeneno() {
  const s = salvaguarda('CON', VENENO_CD, 'o veneno', 'veneno');
  if (s.ok) { S.pc.veneno = null; say('Seu corpo vence o veneno.', 'good'); return true; }
  return false;
}
/* 3 de dano por turno de exploração; depois do dano, uma chance de vencê-lo. Devolve true se o personagem morreu. */
/* Passivo do Curandeiro do Rei Sapo: fora de combate, cura o veneno de quem viaja com ele. */
function curandeiroPassivo() {
  const pc = S.pc; if (!pc || !pc.veneno) return false;
  const h = pc.comp.find(c => c.hp > 0 && c.curandeiro); if (!h) return false;
  pc.veneno = null; say('<b>' + esc(h.nome) + '</b> reconhece o veneno, mistura ervas e um pó do pântano e <b>cura o seu veneno</b>.', 'good'); return true;
}
function venenoExploracao() {
  venenoAliados(false);
  const pc = S.pc; if (!pc.veneno || S.fim) return false;
  if (curandeiroPassivo()) return false;
  sofrer(3, 'veneno'); if (S.fim) return true;
  resistirVeneno(); return false;
}
/* Veneno nos aliados: dura até curar (antídoto, Curandeiro) ou vencer a salvaguarda. Em combate 1 de dano a cada 6 rodadas; na exploração 2 por turno. */
/* o Curandeiro é do Povo-Sapo: +4 contra veneno, como o personagem sapo */
const bonusVenAl = c => (c && c.curandeiro ? 4 : 0);
function envenenarAl(c, fonte) {
  if (c.veneno) return false;
  c.veneno = { rod: 0, fonte: fonte || '' };
  say('<b>' + esc(c.nome) + ' está envenenado.</b> Perde vida aos poucos até ser curado (antídoto) ou vencer o veneno.', 'bad'); return true;
}
function venenoAliados(emCombate) {
  const pc = S.pc; if (!pc || !pc.comp) return;
  const h = pc.comp.find(c => c.hp > 0 && c.curandeiro);
  for (const c of pc.comp) {
    if (c.hp <= 0 || !c.veneno) continue;
    if (h && h !== c && !emCombate) { c.veneno = null; say('<b>' + esc(h.nome) + '</b> cura o veneno de <b>' + esc(c.nome) + '</b> com ervas do pântano.', 'good'); continue; }
    let dano = 0;
    if (emCombate) { c.veneno.rod = (c.veneno.rod || 0) + 1; if (c.veneno.rod < 6) continue; c.veneno.rod = 0; dano = 1; } else dano = 2;
    c.hp -= dano; say('O veneno cobra de <b>' + esc(c.nome) + '</b>: ' + dano + ' de dano.', 'bad');
    if (c.hp <= 0) { say('<b>' + esc(c.nome) + ' tomba envenenado.</b>', 'bad'); continue; }
    const r = d(20) + 2 + bonusVenAl(c); if (r >= VENENO_CD) { c.veneno = null; say('<b>' + esc(c.nome) + '</b> vence o veneno.', 'good'); }
  }
}
/* Em combate, a cada 6 rodadas, 1 de dano (e a chance de vencê-lo). Devolve true se o combate terminou com a morte do personagem. */
function venenoCombate() {
  venenoAliados(true);
  const pc = S.pc; if (!pc.veneno) return false;
  pc.veneno.rod = (pc.veneno.rod || 0) + 1;
  if (pc.veneno.rod < 6) return false;
  pc.veneno.rod = 0; sofrer(1, 'veneno');
  if (S.fim) { fimJogo(); return true; }
  resistirVeneno(); return false;
}
/* Efeitos visuais do tema Ambiente: a interface registra o ouvinte em FX; sem ele (testes), não faz nada. */
let FX = null;
const fx = (n, o) => { try { if (FX) FX(n, o); } catch (e) { /* ignora */ } };
/* custo em vida máxima (beijo da Dama Sombria): permanente */
function perderMaxPV(n) { const pc = S.pc; n = Math.min(n, pc.maxhp - 1); if (n <= 0) return 0; pc.maxhp -= n; pc.hp = Math.min(pc.hp, pc.maxhp); say('Seu limite de vida encolhe: <b>−' + n + ' PV máximos</b>, para sempre.', 'bad'); return n; }
/* Elfo do Gelo, passivo: uma vez por dia (relógio do jogo), na primeira chance em que estiver ferido, cura 1d6 sem precisar descansar. */
function curaElfo() { const pc = S && S.pc; if (!pc || pc.anc !== 'elfo' || pc.hp <= 0 || pc.hp >= pc.maxhp || pc.elfoDia === S.tempo.dia || S.fim) return false; pc.elfoDia = S.tempo.dia; const n = d(6); curar(n, true); say('O frio dos Ermos sussurra uma antiga canção e a dor cede: <b>Cura do Gelo</b> (+' + n + ' PV).', 'good'); return true; }
function sofrer(n, causa) {
  const pc = S.pc;
  if (S.fim) return;
  n = Math.max(0, n);
  if (n) { fx('dano'); if (pc.usado && pc.usado.semVolta) { delete pc.usado.semVolta; } else if (pc.anc === 'humano' && pc.usado && pc.usado.destino) { pc.usado.destino = false; say('<small>O sofrimento acende a teimosia humana: o <b>Destino</b> está disponível de novo.</small>', 'good'); } }
  pc.hp -= n;
  if (n) say('Você sofre <b>' + n + '</b> de dano' + (causa ? ' (' + esc(causa) + ')' : '') + '.', 'bad');
  if (pc.hp <= 0) aoZerar(causa);
}
function aoZerar(causa) {
  const pc = S.pc;
  const dc = 11 + pc.cicatrizes * 2;
  let r0 = d(20), tot0 = r0 + mod(pc.atr.CON);
  if (tot0 < dc && destinoUsar()) { const r2 = d(20); dado('✦ <b>Destino humano</b>: repete o teste de morte (' + r0 + ' e ' + r2 + ' → ' + Math.max(r0, r2) + ')'); r0 = Math.max(r0, r2); }
  const r = r0 + mod(pc.atr.CON);
  dado('<b>À beira da morte</b> d20+CON = ' + r + ' vs CD ' + dc + ' → ' + (r >= dc ? '<span class="ok">resiste</span>' : '<span class="no">cai</span>'));
  if (r >= dc) {
    pc.hp = 1; pc.cicatrizes++; pc.maxhp = Math.max(1, pc.maxhp - 1);
    say('Você se agarra à vida por um fio. Uma nova cicatriz (-1 PV máximo).', 'bad');
  } else {
    S.fim = { tipo: 'morte', causa: causa || 'ferimentos' };
    say('<b>Você morre.</b>', 'bad');
    registrarLegado('morreu: ' + (causa || 'ferimentos'));
  }
}
const NIVEL_MAX = 10;
function ganharXP(n) {
  const pc = S.pc;
  if (n <= 0) return;
  pc.xp += n; say('+' + n + ' XP.', 'good');
  while (pc.nivel < NIVEL_MAX && pc.xp >= XP_NIVEL[pc.nivel + 1]) subirNivel();
}
/* Espaços de magia: os iniciais da classe + 1 por magia aprendida além das iniciais. Subir de nível não dá espaços. */
function espacosMax(pc) { const cl = CLASSES[pc.cls]; return cl.slots(1) + Math.max(0, pc.spells.length - cl.spells.length); }
function aprenderMagia(id) {
  const pc = S.pc; if (pc.spells.includes(id)) return false;
  pc.spells.push(id); pc.maxSlots++; pc.slots++; return true;
}
/* Poder mágico dos focos empunhados (cajados, cetros). */
function poderMagico() {
  const pc = S.pc, r = { dano: 0, cura: 0, slots: 0, sono: 0, luz: 0, charme: 0 };
  for (const id of [pc.eq.arma, pc.eq.arma2, pc.eq.armadura]) { const it = ITENS[id]; if (it && it.mag) for (const k in it.mag) r[k] = (r[k] || 0) + it.mag[k]; }
  return r;
}
function espacosTotal(pc) { return Math.max(espacosMax(pc) + (pc.spells.length ? poderMagico().slots : 0), pc.minSlots || 0); }
/* Ao empunhar ou guardar um foco, os espaços de magia acompanham. */
function reajustarEspacos() {
  const pc = S.pc, alvo = espacosTotal(pc), dif = alvo - pc.maxSlots;
  if (!dif) return;
  pc.maxSlots = alvo; pc.slots = Math.max(0, Math.min(alvo, pc.slots + dif));
}
const ATR_ESCOLHA = ['FOR', 'DES', 'CON', 'INT', 'SAB', 'CAR'];
const ATR_MAX = 18;
/* Subir de nível não dá nada sozinho: cada nível fica pendente até o jogador escolher entre PV e +1 num atributo. */
function subirNivel() {
  const pc = S.pc;
  pc.nivel++;
  pc.pend = (pc.pend || 0) + 1;
  pc.maxSlots = espacosTotal(pc);
  say('<b>Nível ' + pc.nivel + '!</b> Escolha o que melhora: PV ou +1 num atributo.', 'good');
}
function escolherPV() {
  const pc = S.pc, cl = CLASSES[pc.cls], g = Math.max(1, d(cl.hd) + mod(pc.atr.CON));
  pc.maxhp += g; pc.hp += g; pc.pend--;
  say('Você escolhe vitalidade: <b>+' + g + ' PV máximos</b>.', 'good');
}
function escolherAtributo(k) {
  const pc = S.pc;
  if (pc.atr[k] >= ATR_MAX) return false;
  pc.atr[k]++; pc.pend--;
  let extra = '';
  if (k === 'DES' && (pc.atr.DES === 10 || pc.atr.DES === 15)) extra = ' Destreza ' + pc.atr.DES + ': +' + (pc.atr.DES >= 15 ? 2 : 1) + ' de ataque.';
  say('Você escolhe ' + NOME_ATR[k] + ': <b>' + k + ' ' + pc.atr[k] + '</b> (modificador ' + sgn(mod(pc.atr[k])) + ').' + extra, 'good');
  return true;
}
/* Aliados: XP e nível próprios (até 8). Cada nível pendente vira +PV ou +1 de ataque, à escolha do jogador. */
function darXPAliados(n) {
  if (!(n > 0)) return;
  for (const c of S.pc.comp) {
    if (c.hp <= 0) continue;
    c.nivel = c.nivel || 1; c.xp = (c.xp || 0) + n;
    while (c.nivel < NIVEL_MAX_ALIADO && c.xp >= XP_ALIADO[c.nivel + 1]) { c.nivel++; c.pend = (c.pend || 0) + 1; say('<b>' + esc(c.nome) + '</b> chega ao nível ' + c.nivel + '! Escolha como ele melhora.', 'good'); }
  }
}
function aliadoPV(c) { const g = 3 + Math.floor(d(4) / 2); c.max += g; c.hp += g; c.pend--; say(esc(c.nome) + ' fica mais resistente: <b>+' + g + ' PV máximos</b>.', 'good'); }
function aliadoAtk(c) { c.atk++; c.pend--; say(esc(c.nome) + ' luta melhor: <b>ataque ' + sgn(c.atk) + '</b>.', 'good'); }
const pendencias = () => (S && S.pc ? (S.pc.pend || 0) + S.pc.comp.reduce((a, c) => a + (c.pend || 0), 0) : 0);

/* ---------- personagem ---------- */
function rolarAtributos() {
  const r = {};
  for (const k of Object.keys(NOME_ATR)) r[k] = d(6) + d(6) + d(6);
  return r;
}
function criarPersonagem(nome, anc, cls, base) {
  const atr = Object.assign({}, base), a = ANCESTRALIDADES[anc], cl = CLASSES[cls];
  for (const k in a.mods) atr[k] = Math.max(3, Math.min(18, atr[k] + a.mods[k]));
  const hp0 = Math.max(1, cl.hd + mod(atr.CON));
  const pc = {
    nome: nome || 'Sem Nome', anc, cls, nivel: 1, xp: 0, hp: hp0, maxhp: hp0, atr,
    inv: ['pederneira'], eq: { arma: null, arma2: null, armadura: null, escudo: null, duasMaos: false },
    po: d(6) + d(6) + 10, tesouro: 0, racoes: 4, tochas: 3, tochaTurnos: 0, luzMag: 0, oleo: 0, lampTurnos: 0, pausa: { tocha: 0, lamp: 0 },
    spells: cl.spells.slice(), slots: cl.slots(1), maxSlots: cl.slots(1),
    comp: [], b: { escudo: 0, bencao: 0, defender: 0, confuso: 0, aquecido: 0, cego: 0, cerveja: 0, ferrugem: 0, forca: 0 },
    usado: {}, cicatrizes: 0, sede: 0, doente: false, usosChifre: 0
  };
  C = null; OPTS = []; LIVRE = false;
  S = {
    v: 1, pc, reg: 'shadowlorn', loc: 0, tempo: { turno: 0, dia: 1, cont: 0, per: 1 }, f: {}, feito: {}, visit: {},
    rep: { sapos: 0, tribos: 0, elfos: 0 }, log: [], rum: [], dc: { prof: 1, salas: [] }, fim: null, criado: Date.now()
  };
  for (const id of cl.kit) { darItem(id, true); if (['arma', 'armadura', 'escudo'].includes(ITENS[id].tipo)) equipar(id, true); }
  darItem('pocao_cura', true); darItem('ensopado', true);
  if (pc.eq.arma === null) { const w = pc.inv.find(i => ITENS[i].tipo === 'arma'); if (w) pc.eq.arma = w; }
  return pc;
}

/* ---------- tempo, luz, fome, frio ---------- */
function duracaoTocha() { return S.pc.anc === 'anao' ? 9 : 6; }
const pc0 = () => S.pc;
function duracaoLamparina() { return S.pc.anc === 'anao' ? 18 : 12; }
/* A luz queima turno a turno. Quando acaba, a escuridão chega: acender outra tocha NÃO é automático. */
/* Tochas próprias dos aliados: cada um carrega a sua (uma mão só), queimam ao mesmo tempo que a luz do jogador. */
/* Saves antigos: a luz entregue a um aliado vira uma luz dele; tochas de aliado eram só números. */
function migrarLuzAliados(pc) {
  pc.tochasAl = pc.tochasAl || {};
  for (const n of Object.keys(pc.tochasAl)) if (typeof pc.tochasAl[n] === 'number') pc.tochasAl[n] = { tipo: 'tocha', t: pc.tochasAl[n] };
  if (pc.luzAliado) { const tipo = pc.tochaTurnos > 0 ? 'tocha' : 'lamp', t = tipo === 'tocha' ? pc.tochaTurnos : pc.lampTurnos; if (t > 0) { pc.tochasAl[pc.luzAliado] = { tipo, t }; if (tipo === 'tocha') pc.tochaTurnos = 0; else pc.lampTurnos = 0; } pc.luzAliado = null; }
}
function tochaAl(c) { const t = S.pc.tochasAl && c && S.pc.tochasAl[c.nome]; return t && t.t > 0 ? t.t : 0; }
function tipoAl(c) { const t = S.pc.tochasAl && c && S.pc.tochasAl[c.nome]; return t ? t.tipo : null; }
function algumaTochaAl() { const pc = S.pc; return !!pc.tochasAl && pc.comp.some(c => c.hp > 0 && pc.tochasAl[c.nome] && pc.tochasAl[c.nome].t > 0); }
/* Estado da luz do grupo: própria (tocha, lamparina ou fria), de aliados, ou nenhuma. */
function luzGrupo() {
  const pc = S.pc, al = pc.comp.filter(c => c.hp > 0 && tochaAl(c) > 0);
  const eu = pc.luzMag > 0 ? 'fria' : pc.tochaTurnos > 0 ? 'tocha' : pc.lampTurnos > 0 ? 'lamp' : null;
  return { eu, al, forja: !!reg().luz, algum: !!(eu || al.length || reg().luz || luzNoChao()) };
}
/* Apaga as luzes dos aliados (vento, corrente, descanso) guardando o que resta de cada uma. */
function apagarLuzesAl(motivo) {
  const pc = S.pc; if (!algumaTochaAl()) return false;
  for (const n of Object.keys(pc.tochasAl)) guardarToco(pc.tochasAl[n].tipo, pc.tochasAl[n].t);
  pc.tochasAl = {}; if (motivo) say(motivo, 'bad'); return true;
}
/* Um inimigo ataca a luz de um aliado: guarda o toco e avisa se o grupo ficou no escuro. */
function apagarLuzAl(c, motivo) {
  const pc = S.pc, L = pc.tochasAl && pc.tochasAl[c.nome]; if (!L || !(L.t > 0)) return false;
  guardarToco(L.tipo, L.t); delete pc.tochasAl[c.nome]; say(motivo, 'bad');
  if (!luzGrupo().algum && ambiente().escuro) say('<b>Escuridão.</b> O grupo ficou sem luz.', 'bad');
  return true;
}
function guardarToco(tipo, t) { const pc = S.pc; pc.pausa = pc.pausa || { tocha: 0, lamp: 0 }; pc.pausa[tipo] = (pc.pausa[tipo] || 0) + t; }
/* Cada aliado pode levar uma luz (tocha ou lamparina), que queima junto com a sua. No último turno, como na luz do jogador, o jogador é avisado (avisoLuzAliado). */
function queimarTochasAl() {
  const pc = S.pc; if (!pc.tochasAl) return;
  for (const nome of Object.keys(pc.tochasAl)) {
    const L = pc.tochasAl[nome], c = pc.comp.find(x => x.nome === nome && x.hp > 0);
    if (!L || !(L.t > 0)) { delete pc.tochasAl[nome]; continue; }
    if (!c) {   // aliado caído: a luz volta para você, se tiver a mão livre; senão fica guardada
      delete pc.tochasAl[nome];
      if (!(pc.tochaTurnos > 0 || pc.lampTurnos > 0)) { if (L.tipo === 'lamp') pc.lampTurnos = L.t; else pc.tochaTurnos = L.t; pc.luzChao = false; say('Você recolhe a luz de ' + esc(nome) + ' caído.'); } else guardarToco(L.tipo, L.t);
      continue;
    }
    L.t--; S.f.escuroAvisado = false;
    const nm = L.tipo === 'lamp' ? 'A lamparina' : 'A tocha';
    if (L.t === 1) { say('<small>' + nm + ' de ' + esc(nome) + ' está nas últimas.</small>', 'bad'); (S.f.avisoLuz = S.f.avisoLuz || []).push(nome); }
    if (L.t <= 0) { delete pc.tochasAl[nome]; say(nm + ' de <b>' + esc(nome) + '</b> apaga.', 'bad'); }
  }
}
/* Pergunta o que fazer com a luz de um aliado que está para acabar. Depois continua o que estava em curso (cont). */
function avisoLuzAliado(cont) {
  const pc = S.pc, fila = (S.f.avisoLuz || []).filter(n => pc.tochasAl && pc.tochasAl[n] && pc.tochasAl[n].t > 0 && pc.comp.some(c => c.nome === n && c.hp > 0));
  S.f.avisoLuz = fila.slice(1);
  if (!fila.length) { if (cont) cont(); return; }
  const nome = fila[0], L = pc.tochasAl[nome], nm = L.tipo === 'lamp' ? 'lamparina' : 'tocha', prox = () => avisoLuzAliado(cont);
  say('<b>A ' + nm + ' de ' + esc(nome) + ' está para acabar</b> (resta ' + L.t + ' turno).', 'bad');
  const o = [];
  if (pc.tochas > 0) o.push(B('Acender uma tocha nova para <b>' + esc(nome) + '</b> <small>' + pc.tochas + ' na mochila · acesa na chama que já arde, sem teste</small>', () => { pc.tochas--; pc.tochasAl[nome] = { tipo: 'tocha', t: duracaoTocha() }; say('Você acende uma tocha nova na chama que morre e a entrega a <b>' + esc(nome) + '</b>.', 'good'); prox(); }, 'luz'));
  if (lampNovaOk()) o.push(B('Dar uma lamparina com óleo novo a <b>' + esc(nome) + '</b> <small>' + pc.oleo + ' frasco(s)</small>', () => { pc.oleo--; pc.tochasAl[nome] = { tipo: 'lamp', t: duracaoLamparina() }; say('Você acende a lamparina com óleo novo e a entrega a <b>' + esc(nome) + '</b>.', 'good'); prox(); }, 'luz'));
  o.push(B('Apagar a luz de <b>' + esc(nome) + '</b> <small>guarda o que resta</small>', () => { guardarToco(L.tipo, L.t); delete pc.tochasAl[nome]; say('Você manda apagar a ' + nm + ' de ' + esc(nome) + ' e guarda o toco.'); prox(); }, 'luz'));
  o.push(B('Deixar terminar', () => { say('Você deixa a ' + nm + ' de ' + esc(nome) + ' terminar.'); prox(); }));
  opts(o);
}
function queimarLuz() {
  const pc = S.pc;
  if (reg().luz) return;
  queimarTochasAl(); queimarChao();
  if (pc.luzMag > 0) { pc.luzMag--; if (pc.luzMag === 0) say('A luz fria se apaga.', 'bad'); S.f.escuroAvisado = false; return; }
  if (pc.tochaTurnos > 0) {
    pc.tochaTurnos--; S.f.escuroAvisado = false;
    if (pc.tochaTurnos === 1) say('A tocha está nas últimas. Acenda a próxima na chama antes que ela morra.', 'bad');
    if (pc.tochaTurnos === 0) say('A tocha apaga. <b>Escuridão.</b>', 'bad');
    return;
  }
  if (pc.lampTurnos > 0) {
    pc.lampTurnos--; S.f.escuroAvisado = false;
    if (pc.lampTurnos === 1) say('A lamparina tosse: o óleo está acabando.', 'bad');
    if (pc.lampTurnos === 0) say('A lamparina se apaga. <b>Escuridão.</b>', 'bad');
    return;
  }
  if (reg().modo !== 'masmorra' || algumaTochaAl() || luzNoChao()) return;
  if (!S.f.escuroAvisado) { say('Sem luz. A escuridão fecha como uma mão. Você tateia: ataques com desvantagem, passos incertos, e algo escuta.', 'bad'); S.f.escuroAvisado = true; }
}
/* Teste de atributo (melhor entre os listados), opcionalmente com desvantagem: rola dois d20 e fica o menor. */
function testeDesv(atrs, dc, label, desv = true) {
  const pc = S.pc;
  const atr = atrs.reduce((a, b) => (mod(pc.atr[b]) > mod(pc.atr[a]) ? b : a));
  const b = mod(pc.atr[atr]), r1 = d(20), r2 = desv ? d(20) : r1;
  let r = Math.min(r1, r2);
  if (r + b < dc && destinoUsar()) { const n1 = d(20), n2 = desv ? d(20) : n1, nr = Math.min(n1, n2); dado('✦ <b>Destino humano</b>: repete a rolagem (' + r + ' e ' + nr + ' → ' + Math.max(r, nr) + ')'); r = Math.max(r, nr); }
  const total = r + b, ok = total >= dc;
  dado('<b>' + esc(label) + '</b> (' + atr + (desv ? ', desvantagem' : '') + ') d20[' + (desv ? r1 + ',' + r2 + '→' + r : r) + ']' + sgn(b) + ' = ' + total + ' vs CD ' + dc + ' → ' + (ok ? '<span class="ok">sucesso</span>' : '<span class="no">falha</span>'));
  return { ok, nat: r };
}
/* Clima ao ar livre: vento nas terras frias, chuva na estrada de Shadowlorn, nevasca depois do evento. Masmorras não têm clima. */
function clima() {
  if (reg().modo === 'masmorra') return null;
  if (S.f.nevascaAte !== undefined && S.tempo.turno <= S.f.nevascaAte) return 'nevasca';
  let ceuLimpo = false;   // de noite o tempo é o da noite sorteada: luar, estrelas e auroras não têm chuva; nublado e névoa também não
  if (ehNoite()) { const n = condNoite(); if (n.clima) return n.clima; ceuLimpo = true; }
  if (reg().frio) return 'vento';
  if (S.reg === 'shadowlorn' && !ceuLimpo) return 'chuva';
  return null;
}
const NOME_CLIMA = { nevasca: 'a nevasca', vento: 'o vento forte', chuva: 'a chuva' };
/* A luz ocupa uma mão (tocha ou lamparina acesa, a não ser que esteja no chão). A luz mágica não. */
/* Luzes largadas no chão, sem limite: cada uma queima sozinha, ilumina o grupo e pode ser abafada pela teia. */
const chaoLuzes = () => { const pc = S.pc; if (!pc.chaoLuzes) pc.chaoLuzes = []; return pc.chaoLuzes; };
const luzNoChao = () => !!(S.pc && S.pc.chaoLuzes && S.pc.chaoLuzes.some(l => l.t > 0));
function porLuzNoChao(tipo, t) { const pc = S.pc; pc.chaoSeq = (pc.chaoSeq || 0) + 1; chaoLuzes().push({ tipo, t, id: pc.chaoSeq }); }
function queimarChao() {
  const pc = S.pc, l = chaoLuzes(); if (!l.length) return;
  for (let i = l.length - 1; i >= 0; i--) { l[i].t--; if (l[i].t <= 0) { say('Uma ' + (l[i].tipo === 'lamp' ? 'lamparina' : 'tocha') + ' largada no chão <b>se apaga</b>.', 'bad'); l.splice(i, 1); } }
}
function luzNaMao() { const pc = S.pc; return !pc.luzChao && (pc.tochaTurnos > 0 || pc.lampTurnos > 0); }
/* Aliado que carrega a luz acesa (ele luta com uma mão só: -2 de ataque). Se morre, parte ou a luz apaga, a luz volta a você. */
const PENAL_LUZ_ALIADO = 2;   // ataque
const PENAL_CA_LUZ_ALIADO = 1, PENAL_DANO_LUZ_ALIADO = 1;   // quem segura luz luta com uma mão só: guarda pior e golpe mais fraco
const acLuzAl = c => (tochaAl(c) > 0 ? PENAL_CA_LUZ_ALIADO : 0);
/* lamparinas: cada chama precisa de uma lamparina de verdade; óleo sozinho não basta. Lamparina acesa (na mão, no chão ou com aliado) está em uso. */
const lampEmUso = () => { const pc = S.pc; return (pc.lampTurnos > 0 ? 1 : 0) + chaoLuzes().filter(l => l.tipo === 'lamp' && l.t > 0).length + Object.values(pc.tochasAl || {}).filter(L => L.tipo === 'lamp' && L.t > 0).length; };
const lampLivres = () => contaItem('lamparina') - lampEmUso();
const lampNovaOk = () => lampLivres() > 0 && S.pc.oleo > 0;
/* Opções para passar a luz de mão em mão: cada aliado leva no máximo uma (tocha ou lamparina). Pedir de volta apaga e guarda a luz do aliado se você já tiver luz própria acesa. */
function opcoesLuzAliado(o, emCombate, volta) {
  const pc = S.pc, fim = () => (emCombate ? fimTurnoPC() : (volta || menu)());
  pc.tochasAl = pc.tochasAl || {};
  const vivosAl = pc.comp.filter(x => x.hp > 0), tem = c => pc.tochasAl[c.nome] && pc.tochasAl[c.nome].t > 0;
  const propria = () => pc.tochaTurnos > 0 || pc.lampTurnos > 0;
  for (const c of vivosAl.filter(tem)) {
    const L = pc.tochasAl[c.nome], nm = L.tipo === 'lamp' ? 'a lamparina' : 'a tocha';
    o.push(B('Pedir de volta ' + nm + ' de <b>' + esc(c.nome) + '</b> <small>' + L.t + ' turnos · ' + (propria() ? 'você já tem luz acesa: a dele é apagada e guardada' : 'ele volta a lutar com as duas mãos') + '</small>', () => {
      if (propria()) { guardarToco(L.tipo, L.t); say('Você já tem luz própria: ' + nm + ' de ' + esc(c.nome) + ' é apagada e o toco fica guardado.'); }
      else { if (L.tipo === 'lamp') pc.lampTurnos = L.t; else pc.tochaTurnos = L.t; pc.luzChao = false; say('Você toma ' + nm + ' de ' + esc(c.nome) + '.'); }
      delete pc.tochasAl[c.nome]; fim();
    }));
  }
  if (propria()) for (const c of vivosAl.filter(x => !tem(x))) o.push(B('Entregar a luz a <b>' + esc(c.nome) + '</b> <small>sua mão fica livre · ' + esc(c.nome) + ' ataca com -' + PENAL_LUZ_ALIADO + ', dano -' + PENAL_DANO_LUZ_ALIADO + ' e CA -' + PENAL_CA_LUZ_ALIADO + ' (uma mão só) · uma luz por aliado</small>', () => {
    const tipo = pc.tochaTurnos > 0 ? 'tocha' : 'lamp', t = tipo === 'tocha' ? pc.tochaTurnos : pc.lampTurnos;
    pc.tochasAl[c.nome] = { tipo, t }; if (tipo === 'tocha') pc.tochaTurnos = 0; else pc.lampTurnos = 0; pc.luzChao = false;
    say('Você passa ' + (tipo === 'tocha' ? 'a tocha' : 'a lamparina') + ' a <b>' + esc(c.nome) + '</b>. Sua mão está livre; ele luta com uma mão só.'); fim();
  }));
}
function pausaDe(b) { const p = S.pc.pausa; return p && p[b] > 0 ? p[b] : 0; }
function podeAcender() {
  const pc = S.pc;
  return pc.tochas > 0 || (temItem('lamparina') && pc.oleo > 0) || pausaDe('tocha') > 0 || pausaDe('lamp') > 0;
}
/* Apagar a luz guarda o que resta: a tocha ou o óleo só voltam a queimar quando você reacende. */
function apagarLuz(motivo) {
  const pc = S.pc; pc.pausa = pc.pausa || { tocha: 0, lamp: 0 };
  const t = pc.tochaTurnos, l = pc.lampTurnos;
  if (!(t > 0 || l > 0)) return false;
  if (t > 0) pc.pausa.tocha += t;
  if (l > 0) pc.pausa.lamp += l;
  pc.tochaTurnos = 0; pc.lampTurnos = 0; pc.luzChao = false;
  if (motivo) say(motivo, 'bad');
  return true;
}
/* Falhar no escuro com inimigos por perto faz barulho (pederneira, sussurros de pânico). Nova rolagem de reação, estilo Shadowdark:
   10+ ainda oculto e com a iniciativa · 7-9 oculto, sem iniciativa de ninguém · 4-6 eles ouvem e têm a iniciativa · 3 ou menos eles avançam já. Cada falha seguida piora (-2). */
function reacaoRuido(ctx, desastre) {
  const o = ctx.o, foes = ctx.foes, m = foes[0].m;
  o.falhasRuido = (o.falhasRuido || 0) + 1;
  let b = -2 * (o.falhasRuido - 1);
  if (m.tags.includes('besta')) b -= 1;
  if (foes.length >= 3) b -= 1;
  if (desastre) b -= 2;
  const causa = desastre || d(2) === 1 ? 'sussurros de pânico escapam da sua boca' : 'a pederneira tilinta contra o aço';
  const r = d(6) + d(6), t = r + b;
  dado('Reação ao barulho (' + causa + ') 2d6[' + r + ']' + sgn(b) + ' = ' + t);
  const um = foes.filter(f => !f.morto).length === 1;
  if (t >= 10) { o.ruido = 'pc'; say('Nada se mexe. ' + (um ? 'Ele não ouviu' : 'Eles não ouviram') + ': você segue <b>oculto e com a iniciativa</b>.', 'good'); }
  else if (t >= 7) { o.ruido = 'nada'; say('Algo se agita no escuro, mas não achou você. <b>Ninguém tem a iniciativa.</b>'); }
  /* Quem toma a iniciativa começa o combate: os inimigos agem primeiro, com a surpresa. */
  else if (t >= 4) { o.ruido = 'foe'; say((um ? 'Uma cabeça se vira na sua direção: ele ouviu e <b>toma a iniciativa</b>.' : 'Cabeças se viram na sua direção: eles ouviram e <b>tomam a iniciativa</b>.') + ' <b>O combate começa, com ' + (um ? 'ele' : 'eles') + ' na frente.</b>', 'bad'); o.abertura = false; iniciarCombate(foes, o); return 'combate'; }
  else { o.ruido = 'foe'; say((um ? 'Ele se lança' : 'Eles se lançam') + ' sobre o barulho! <b>Combate imediato, com ' + (um ? 'ele' : 'eles') + ' na frente.</b>', 'bad'); o.abertura = false; iniciarCombate(foes, o); return 'combate'; }
}
/* Acender uma luz. fonte: 'tocha' | 'lamp' (usa o toco guardado primeiro, se houver), 'tocha-nova' | 'lamp-nova' (sempre uma nova), 'tocha-pausa' | 'lamp-pausa' (só o toco guardado).
   Acender outra luz guarda a que estava acesa. Em lugar com fogo é grátis; no escuro exige pederneira e teste (INT ou DES, CD 12, desvantagem).
   Ao ar livre, tocha sob vento ou chuva pede teste (CD 12); na nevasca, CD 15 com desvantagem. Lamparina é imune ao clima. Cada tentativa que falha custa 1 turno. */
/* Acender uma luz diante de inimigos que ainda não agiram (pré-combate) pode atrair a atenção deles: no escuro a chama é um farol (d6 1-3); com luz no ambiente, só d6 1. Quem reage parte para o combate sem surpresa. Sem reação, a vantagem da surpresa ainda se perde no escuro. Devolve true se o combate começou. */
let PRE_CTX = null;
function reagirLuz(ctx, escuroAntes) {
  if (!ctx || C || !ctx.foes || !ctx.foes.length || ctx.foes.every(f => f.morto)) return false;
  const o = ctx.o, surpPC = o.ruido === 'pc' || (o.ruido === undefined && o.surp === 'pc'), alerta = o.ruido === 'foe' || (o.ruido === undefined && o.surp === 'foe');
  if (alerta) return false;   // eles já sabem
  const lim = escuroAntes ? 3 : 1, r = d(6);
  dado('Reação à luz d6[' + r + '] (reagem em 1-' + lim + ')');
  if (r <= lim) {
    say('<b>A luz chama a atenção.</b> ' + (ctx.foes.filter(f => !f.morto).length === 1 ? 'O inimigo reage e vem' : 'Os inimigos reagem e vêm') + ' na sua direção.', 'bad');
    o.ruido = 'nada'; PRE = null; PRE_OPTS = null;
    ctx.foes.forEach(f => { f.dorme = 0; });
    if (S.f.reiSono) S.f.reiSono = null;
    iniciarCombate(ctx.foes, o);
    return true;
  }
  if (escuroAntes && surpPC) { o.ruido = 'nada'; say('A chama revela a sua posição: a vantagem da surpresa se perde, mas ninguém reage ainda.', 'bad'); }
  else say('<small>Ninguém parece notar a luz.</small>');
  return false;
}
function acenderLuz(cont, emCombate, fonte, semTempo, ctx) {
  const pc = S.pc; pc.pausa = pc.pausa || { tocha: 0, lamp: 0 };
  const sai = () => (emCombate ? fimTurnoPC() : (cont || menu)());
  const lampOk = (pc.lampTurnos > 0 || lampLivres() > 0) && pc.oleo > 0, tochaOk = pc.tochas > 0;
  const base = f => (f || '').split('-')[0], modoF = f => (f || '').split('-')[1] || '';
  let usa = base(fonte), modo = modoF(fonte), pausa = false;
  if (!usa) {   // automático
    if (pausaDe('lamp') > 0 && pc.lampTurnos <= 0) usa = 'lamp'; else if (pausaDe('tocha') > 0 && pc.tochaTurnos <= 0) usa = 'tocha';
    else usa = lampOk && (!tochaOk || (pc.lampTurnos <= 0 && pc.tochaTurnos <= 0)) ? 'lamp' : tochaOk ? 'tocha' : null;
  }
  if (usa) {
    if (modo !== 'nova' && pausaDe(usa) > 0 && (usa === 'tocha' ? pc.tochaTurnos <= 0 : pc.lampTurnos <= 0)) pausa = true;
    else if (modo === 'pausa') usa = null;
    else if (!(usa === 'lamp' ? lampOk : tochaOk)) usa = null;
  }
  if (!usa) { say(fonte && base(fonte) === 'lamp' ? 'Sem lamparina ou sem óleo.' : fonte && base(fonte) === 'tocha' ? 'Você não tem tochas.' : 'Sem tochas nem óleo: não há como acender.', 'bad'); return sai(); }
  const acender = () => {
    fx('acender');
    let turnos;
    if (pausa) { turnos = pc.pausa[usa]; pc.pausa[usa] = 0; }
    else if (usa === 'lamp') { pc.oleo--; turnos = duracaoLamparina(); }
    else { pc.tochas--; turnos = duracaoTocha(); }
    apagarLuz();   // a luz que estava acesa fica guardada, sem desperdício
    if (usa === 'lamp') { pc.lampTurnos = turnos; say(pausa ? 'Você reacende a lamparina. <small>' + turnos + ' turnos de óleo.</small>' : 'A lamparina pega, estável. <small>' + turnos + ' turnos de óleo.</small>', 'good'); }
    else { pc.tochaTurnos = turnos; say(pausa ? 'Você reacende o toco da tocha. <small>' + turnos + ' turnos.</small>' : 'A tocha pega. A chama crepita e as sombras recuam.', 'good'); }
    pc.luzChao = false; S.f.escuroAvisado = false;
  };
  const noEscuro = escuro(), cl = usa === 'tocha' ? clima() : null;
  const chama = luzAtiva() || ambiente().fogo;   // já há fogo à mão ou no lugar
  if (!chama && !temItem('pederneira')) { say('Sem pederneira você não faz fogo. As faíscas nunca vêm.', 'bad'); return sai(); }
  if (!chama) fx('pederneira');
  if (!noEscuro && !cl) { acender(); if (semTempo && ctx && reagirLuz(ctx, false)) return; return sai(); }
  const dc = cl === 'nevasca' ? 15 : 12, desv = noEscuro || cl === 'nevasca';
  say(noEscuro ? 'Você tateia por faíscas na escuridão.' : 'Você protege a chama com o corpo, mas ' + NOME_CLIMA[cl] + ' puxa a tocha.');
  const r = testeDesv(['INT', 'DES'], dc, noEscuro ? 'Acender no escuro' : 'Acender sob ' + NOME_CLIMA[cl].replace(/^(a|o) /, ''), desv);
  if (r.ok) {
    S.f.tentLuz = null;
    acender();
    if (semTempo && ctx && reagirLuz(ctx, noEscuro)) return;
    return sai();
  }
  if (r.nat === 1 && noEscuro && !pausa) {
    if (pc.tochas > 0 && d(2) === 1) { pc.tochas--; say('A tocha escorrega e some no escuro. <b>1 tocha perdida.</b>', 'bad'); }
    else say('A pederneira escapa dos dedos e tilinta longe. Você perde tempo a procurar.', 'bad');
  } else say(noEscuro ? 'Só faíscas mortas. A luz não pega.' : 'A chama morre antes de pegar. ' + (NOME_CLIMA[cl][0] === 'a' ? 'A ' : 'O ') + NOME_CLIMA[cl].slice(2) + ' venceu.', 'bad');
  if (emCombate) return fimTurnoPC();
  if (semTempo && ctx && noEscuro) { if (reacaoRuido(ctx, r.nat === 1) === 'combate') return; }
  if (semTempo) return (cont || menu)();   // pré-combate: a decisão pendente continua de pé
  /* Fora de combate o tempo só passa depois de 1 a 6 tentativas falhas (sorteado ao começar a insistir). Quanto menor o limite,
     mais rápido o período escorre e mais provável é perder material para justificá-lo. */
  const tl = S.f.tentLuz = S.f.tentLuz || { n: 0, lim: d(6) };
  tl.n++;
  if (tl.n < tl.lim) { say('<small>Você insiste: tentativa ' + tl.n + '. Ainda há tempo para mais uma.</small>'); return (cont || menu)(); }
  const lim = tl.lim; S.f.tentLuz = null;
  say('<small>Depois de ' + tl.n + ' tentativa' + (tl.n > 1 ? 's' : '') + ' o tempo escorre.</small>');
  if (!(r.nat === 1 && noEscuro && !pausa) && d(7) > lim) perdaTentativa(usa, pausa);
  avancar(1, () => { (cont || menu)(); });
}
/* Insistir em acender consome material: tocha escorrega ou lamparina cai, óleo derrama, pederneira lasca. */
function perdaTentativa(usa, pausa) {
  const pc = S.pc, x = d(6);
  if (usa === 'lamp' && !pausa && x === 1 && temItem('lamparina')) { tirarItem('lamparina'); say('A lamparina escorrega e se parte nas pedras. <b>Lamparina perdida.</b>', 'bad'); return; }
  if (usa === 'lamp' && !pausa && x <= 4 && pc.oleo > 0) { pc.oleo--; say('O óleo derrama nos dedos e se perde no chão. <b>1 óleo perdido.</b>', 'bad'); return; }
  if (usa === 'tocha' && !pausa && x <= 3 && pc.tochas > 0) { pc.tochas--; say('A tocha cai e rola para longe, perdida no escuro. <b>1 tocha perdida.</b>', 'bad'); return; }
  if (temItem('pederneira')) { tirarItem('pederneira'); say('O sílex lasca de tanto bater. <b>Pederneira perdida.</b>' + (temItem('pederneira') ? '' : ' Sem outra, você não faz mais fogo.'), 'bad'); }
}
/* Cada ração alimenta uma pessoa. Você come primeiro; os aliados dividem o que sobrar.
   Aliado sem ração perde 1 PV por refeição e abandona o grupo se chegar a 0. Devolve os aliados que ficaram sem comer. */
function alimentarAliados() {
  const pc = S.pc, comeram = [], famintos = [];
  for (const c of pc.comp) {
    if (pc.racoes > 0) { pc.racoes--; c.fome = 0; comeram.push(c); } else famintos.push(c);
  }
  if (comeram.length) say(comeram.map(c => esc(c.nome)).join(', ') + (comeram.length > 1 ? ' comem uma ração cada.' : ' come uma ração.'));
  for (const c of famintos) {
    c.fome = (c.fome || 0) + 1; c.hp -= 1;
    if (c.hp <= 0) say('<b>' + esc(c.nome) + '</b>, faminto e sem forças, abandona o grupo.', 'bad');
    else say(esc(c.nome) + ' está sem comer e perde 1 PV <small>(' + c.hp + '/' + c.max + ')</small>.', 'bad');
  }
  pc.comp = pc.comp.filter(c => c.hp > 0);
  return famintos;
}
function comer() {
  const pc = S.pc;
  if (pc.racoes > 0) { pc.racoes--; say('Você come uma ração.'); pc.fome = 0; }
  else { pc.fome = (pc.fome || 0) + 1; say('Sem rações. A fome rói você.', 'bad'); sofrer(1, 'fome'); }
  if (!S.fim) alimentarAliados();
}
function frio() {
  const pc = S.pc;
  if (!reg().frio) return;
  if (resisteFrio()) { say('O frio não passa pelo seu agasalho.'); return; }
  const r = salvaguarda('CON', 12, 'frio');
  if (!r.ok) { const n = d(4); sofrer(n, 'frio'); }
}
function encontro(cont) { if (typeof encontroAleatorio === 'function') encontroAleatorio(cont); else if (cont) cont(); }
function avancar(n, cont) {
  const r = reg();
  for (let i = 0; i < n; i++) {
    S.tempo.turno++; S.tempo.cont++; S.f.tentLuz = null;
    if (venenoExploracao()) return fimJogo();   // o veneno cobra antes de qualquer visita ou perigo do turno
    if (perseguido()) {
      S.f.fuga.espera = (S.f.fuga.espera || 0) + 1;
      if (S.f.fuga.espera >= 2 && d(6) <= S.f.fuga.espera - 1) return reencontroFuga(cont, false);
      if (S.f.fuga.espera === 1) say('<small>Você ouve os perseguidores ao longe. Não convém ficar aqui.</small>', 'bad');
    }
    if (typeof reiTick === 'function' && reiTick(cont)) return;
    if (r.modo === 'masmorra') {
      queimarLuz();
      const noEscuro = escuro();
      if (noEscuro || S.tempo.cont % 2 === 0) {
        const t = d(6);
        /* No escuro a ronda é todo turno e a chance é o dobro: 1 e 2 chamam visita (e o 3 também se o grupo já perdeu a luz há tempo). */
        if (t === 1 || (noEscuro && t <= 2)) { say('Algo se aproxima.', 'bad'); return encontro(cont); }
      }
    } else {
      queimarLuz();
      S.tempo.per = (S.tempo.per + 1) % 8; curaElfo();
      if (S.tempo.per === 0) S.tempo.dia++;
      if (S.tempo.cont % 2 === 0) { comer(); frio(); }
      if (S.tempo.per === 0) say('<small><b>Alvorada.</b> O céu clareia devagar, ainda sem sol.</small>');
      else if (S.tempo.per === 1) say('<small><b>Manhã.</b> A luz do dia volta.</small>');
      else if (S.tempo.per === 4) say('<small><b>Crepúsculo.</b> A luz se esvai e as formas viram manchas.</small>');
      else if (S.tempo.per === 5) { const n = condNoite(); say('<small><b>Noite:</b> ' + n.nome + '. ' + n.txt + '</small>'); }
      if (S.fim) return;
      const t = d(6);
      if (t === 1 || (t === 2 && escuro())) { say(escuro() ? 'Algo se move no escuro, e se aproxima.' : 'A estrada traz companhia indesejada.', 'bad'); return encontro(cont); }
      if (t === 2 && r.frio && !resisteFrio()) {
        say('O vento muda. Uma nevasca fecha o caminho.', 'bad');
        S.f.nevascaAte = S.tempo.turno + 2;
        apagarLuzesAl('A nevasca <b>apaga as luzes dos seus aliados</b>.');
        if (pc0().tochaTurnos > 0) { const t0 = pc0().tochaTurnos; pc0().tochaTurnos = 0; pc0().pausa = pc0().pausa || { tocha: 0, lamp: 0 }; pc0().pausa.tocha += t0; say('A nevasca <b>apaga sua tocha</b>. O toco ainda serve. Lamparinas, com o vidro, aguentam.', 'bad'); }
        const s = salvaguarda('CON', 12, 'nevasca');
        if (!s.ok) sofrer(d(4), 'nevasca');
      }
    }
    if (S.fim) return;
  }
  if (S.f.avisoLuz && S.f.avisoLuz.length) return avisoLuzAliado(cont);
  if (cont) cont();
}
/* Fontes de cura (poças, canções, descansos) não se repetem até haver um descanso de verdade ou passar um dia inteiro (8 turnos). */
function curaLivre(chave) {
  const e = (S.f.cura || {})[chave];
  return !e || e.desc !== (S.tempo.nDesc || 0) || S.tempo.turno - e.turno >= 8;
}
function marcarCura(chave) { S.f.cura = S.f.cura || {}; S.f.cura[chave] = { desc: S.tempo.nDesc || 0, turno: S.tempo.turno }; }
/* Um descanso completo (que devolve Segundo Fôlego, magias e fôlego) só vale se você tiver ficado desperto por uns 6 turnos desde o último. */
/* Quem foge deixa os inimigos vivos para trás: descansar ou demorar-se no mesmo lugar (por uns 8 turnos) os traz de volta. */
function perseguido() {
  const fg = S.f.fuga;
  if (!fg) return false;
  if (S.tempo.turno - fg.turno >= 8 || fg.chave !== chaveLugar(S.reg, S.loc)) { S.f.fuga = null; return false; }
  return true;
}
function reencontroFuga(cont, dormindo) {
  const fg = S.f.fuga; S.f.fuga = null;
  const foes = fg.foes.map(x => { const f = inst(x.id, 0, 1); f.hp = Math.min(f.max, Math.max(1, x.hp)); f.nome = x.nome; return f; });
  const so1 = foes.length === 1;
  say(dormindo ? (so1 ? '<b>Ele seguiu seu rastro.</b> Você baixa a guarda e ele cai sobre você.' : '<b>Eles seguiram seu rastro.</b> Você baixa a guarda e eles caem sobre você.') : (so1 ? '<b>Ele seguiu seu rastro</b> e encontra você parado no mesmo lugar.' : '<b>Eles seguiram seu rastro</b> e encontram você parado no mesmo lugar.'), 'bad');
  const volta = () => (cont || menu)();
  iniciarCombate(foes, { tier: reg().tier, loot: false, surp: dormindo ? 'foe' : undefined, onWin: volta, onFlee: volta });
}
function podeDescansar() {
  if (S.pc.veneno && !curandeiroPassivo()) { say('O veneno queima por dentro: <b>não dá para dormir envenenado</b>. Só um Antídoto resolve (curas e magias não removem veneno).', 'bad'); return false; }
  if (typeof reiAtivo === 'function' && reiAtivo()) { say('O Rei Sem Nome está à solta com a sua marca. Dormir agora é oferecer o pescoço: só saindo da masmorra, ou acabando com ele.', 'bad'); return false; }
  if (perseguido()) { reencontroFuga(menu, true); return false; }
  const u = S.tempo.ultDesc;
  if (u !== undefined && S.tempo.turno - u < 6) { say('Você descansou há pouco e não consegue dormir de novo. Fique em atividade por uns ' + (6 - (S.tempo.turno - u)) + ' turnos antes de outro descanso: Segundo Fôlego e magias só voltam com um descanso de verdade.', 'bad'); return false; }
  return true;
}
function descansarNoLocal(abrigo) {
  const pc = S.pc;
  /* Dormindo com a luz acesa, o fogo atrai visitas e queima à toa: tochas e lamparinas são apagadas (o que resta fica guardado) e a Luz Fria se dissipa. */
  { const apagou = apagarLuz(), fria = pc.luzMag > 0, tAl = algumaTochaAl(); if (fria) pc.luzMag = 0; if (tAl) { for (const n of Object.keys(pc.tochasAl)) guardarToco(pc.tochasAl[n].tipo, pc.tochasAl[n].t); pc.tochasAl = {}; }
    if (apagou || fria || tAl) say('Para dormir sem atrair visitas nem gastar a chama, você ' + [apagou ? 'apaga a luz' : '', tAl ? 'manda apagar as tochas dos aliados' : '', fria ? 'deixa a Luz Fria se dissipar' : ''].filter(Boolean).join(' e ') + '.'); }
  S.tempo.nDesc = (S.tempo.nDesc || 0) + 1; S.tempo.turno += 8; S.tempo.ultDesc = S.tempo.turno;
  S.tempo.dia++; S.tempo.per = 0;
  const comeu = abrigo || pc.racoes > 0;
  if (!abrigo) { if (pc.racoes > 0) { pc.racoes--; say('Você come uma ração antes de dormir.'); } else say('Sem rações. Seu sono é inquieto.', 'bad'); }
  const famintos = abrigo ? [] : alimentarAliados();
  for (const c of pc.comp) { if (c.maxSlots) c.slots = c.maxSlots; if (c.doente && c.hp > 0) { c.doente = false; if (abrigo) c.fome = 0; else if (!famintos.includes(c)) c.hp = Math.min(c.max, c.hp + 1); say('A podridão segura a recuperação de <b>' + esc(c.nome) + '</b>.', 'bad'); } else if (abrigo) { c.hp = c.max; c.fome = 0; } else if (!famintos.includes(c)) c.hp = Math.min(c.max, c.hp + d(6) + 1); }
  let cura = 0;
  if (abrigo) cura = pc.maxhp;
  else if (comeu) cura = Math.max(1, d(6) + pc.nivel + Math.max(0, mod(pc.atr.CON)));
  else cura = 1;
  if (pc.doente) { cura = 1; pc.doente = false; say('A podridão da múmia segura sua recuperação.', 'bad'); }
  curar(cura, true);
  say('Você descansa e recupera ' + cura + ' PV.', 'good'); curaElfo();
  pc.slots = pc.maxSlots; pc.usado = {}; pc.b = { escudo: 0, bencao: 0, defender: 0, confuso: 0, aquecido: 0, cego: 0, cerveja: 0, ferrugem: pc.b.ferrugem || 0, forca: 0 };
  if (pc.usosChifre !== undefined && temItem('chifre_goblin') && pc.usosChifre < 2) pc.usosChifre = Math.min(2, pc.usosChifre + 1);
}

/* ---------- tesouro e XP por ouro (OSR) ---------- */
function valorTesouro() {
  const pc = S.pc;
  let v = pc.tesouro;
  for (const id of pc.inv) if (ITENS[id].tipo === 'tesouro') v += ITENS[id].val;
  return v;
}
/* Gastar o tesouro dá XP e consome o valor: não devolve moedas. */
function gastarTesouro() {
  const pc = S.pc, v = valorTesouro();
  if (v <= 0) return 0;
  pc.inv = pc.inv.filter(id => ITENS[id].tipo !== 'tesouro');
  pc.tesouro = 0;
  say('Você gasta <b>' + v + ' po</b> em banquetes, doações e histórias contadas. As moedas somem; a fama fica.', 'good');
  ganharXP(v);
  return v;
}
/* Vender o tesouro dá moedas (metade do valor) e nenhum XP. */
function venderTesouro() {
  const pc = S.pc, v = valorTesouro();
  if (v <= 0) return 0;
  const p = Math.floor(v / 2);
  pc.inv = pc.inv.filter(id => ITENS[id].tipo !== 'tesouro');
  pc.tesouro = 0; pc.po += p;
  say('Você vende o tesouro por <b>' + p + ' po</b> em moedas (metade do valor, sem XP).', 'good');
  return p;
}

/* ---------- missões e rumores ---------- */
/* Segredos: só saem de fontes certas e do nível mínimo. Sem segredo à mão, devolve cor local (ou null se não houver mais nada). */
function segredosDe(fonte) {
  return RUMORES.map((r, i) => i).filter(i => RUMORES[i].flag && !S.rum.includes(i) && RUMORES[i].fontes.includes(fonte) && S.pc.nivel >= RUMORES[i].min);
}
function segredosFuturos(fonte) {
  return RUMORES.some((r, i) => r.flag && !S.rum.includes(i) && r.fontes.includes(fonte) && S.pc.nivel < r.min);
}
function revelar(i) {
  if (!S.rum.includes(i)) S.rum.push(i);
  const r = RUMORES[i];
  if (r.flag) S.f[r.flag] = true;
  return r.t;
}
function corLocal() {
  const livres = RUMORES.map((r, i) => i).filter(i => !RUMORES[i].flag && !S.rum.includes(i));
  return livres.length ? revelar(pick(livres)) : null;
}
function rumor(fonte) {
  const sec = fonte ? segredosDe(fonte) : [];
  if (sec.length) return revelar(sec[0]);
  return corLocal() || 'Ninguém tem mais nada novo a contar.';
}
/* O Diário revela os objetivos aos poucos: a missão só aparece no primeiro rumor sobre a Coroa; cada pista abre o seu objetivo. */
function missaoRevelada() { const f = S.f || {}; return !!(f.pistaCoroa || f.coroaDevolvida || temItem('coroa')); }
function objetivos() {
  const f = S.f, pc = S.pc, o = [
    { t: 'Descobrir o rumor da Coroa', ok: !!f.pistaCoroa, p: 'pistaCoroa' },
    { t: 'Recuperar a Coroa do Príncipe', ok: temItem('coroa') || !!f.coroaDevolvida, p: 'pistaCoroa' },
    { t: 'Achar a escadaria para o Chamado Profundo', ok: !!(S.dc && S.dc.salas && S.dc.salas.length) || !!f.descida, p: 'pistaEscadas' },
    { t: 'Devolver a Coroa em Returning the Crown', ok: !!f.coroaDevolvida, p: 'pistaPrincipe' },
    { t: 'Bronze Key', ok: !!f.chaveBronze || temItem('chave_bronze') || !!f.selosAbertos, p: 'pistaBronze' },
    { t: 'Chave Enferrujada', ok: !!f.chaveFerrugem || temItem('chave_ferrugem') || !!f.selosAbertos, p: 'pistaFerrugem' },
    { t: 'Chave de Gelo', ok: !!f.chaveGelo || temItem('chave_gelo') || !!f.selosAbertos, p: 'pistaGelo' },
    { t: 'Abrir a Porta dos Três Selos', ok: !!f.selosAbertos, p: 'pistaSelos' }
  ];
  o.forEach(x => { x.vis = !!(f[x.p] || x.ok); });
  return o;
}
function registrarLegado(causa) {
  try {
    const arr = JSON.parse(localStorage.getItem(LEGADO_KEY) || '[]');
    arr.unshift({ nome: S.pc.nome, cls: CLASSES[S.pc.cls].nome, anc: ANCESTRALIDADES[S.pc.anc].nome, nivel: S.pc.nivel, causa, dia: S.tempo.dia });
    localStorage.setItem(LEGADO_KEY, JSON.stringify(arr.slice(0, 12)));
  } catch (e) { /* sem armazenamento */ }
}
function lerLegado() { try { return JSON.parse(localStorage.getItem(LEGADO_KEY) || '[]'); } catch (e) { return []; } }

/* ---------- persistência ---------- */
function gravar() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* ignora */ } }
function carregar() {
  try { const j = localStorage.getItem(SAVE_KEY); if (j) { S = JSON.parse(j); if (S && S.pc) { const mx = espacosTotal(S.pc); if (S.pc.maxSlots !== mx) { S.pc.slots = Math.max(0, Math.min(mx, S.pc.slots + mx - S.pc.maxSlots)); S.pc.maxSlots = mx; } migrarLuzAliados(S.pc); if (!S.pc.pausa) S.pc.pausa = { tocha: 0, lamp: 0 }; if (S.tempo && S.tempo.per === undefined) S.tempo.per = S.tempo.cont % 2 === 0 ? 1 : 5; if (S.pc.oleo === undefined) { S.pc.oleo = 0; S.pc.lampTurnos = 0; if (!S.pc.inv.includes('pederneira')) S.pc.inv.push('pederneira'); } const w = ITENS[S.pc.eq.arma]; if (w && w.duas && S.pc.eq.escudo && !forUmaMao(w)) S.pc.eq.escudo = null; S.pc.inv = S.pc.inv.map(x => x === 'manto_viajante' ? 'capa_viajante' : x); if (S.pc.eq.armadura === 'manto_viajante') S.pc.eq.armadura = null; const ar0 = ITENS[S.pc.eq.armadura]; if (ar0 && deficitReq(ar0) >= LIM_ARMADURA) S.pc.eq.armadura = null; const es0 = ITENS[S.pc.eq.escudo]; if (es0 && deficitReq(es0) >= LIM_ARMADURA) S.pc.eq.escudo = null; } return !!(S && S.pc); } } catch (e) { /* ignora */ }
  return false;
}
function apagarSave() { try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* ignora */ } }
