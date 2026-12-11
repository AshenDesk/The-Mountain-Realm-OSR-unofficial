/* ===== COMBATE, MAGIAS E ITENS ===== */
let OPTS = [];
let C = null;
let LIVRE = false; /* true só quando o menu livre está na tela: nenhuma decisão pendente */
const opts = (l) => { OPTS = l; LIVRE = false; ui(); };
const B = (t, f, cls = '') => ({ t, f, cls });

function temArco() { const w = ITENS[S.pc.eq.arma]; return !!(w && w.dist && w.duas && !luzNaMao()); }
function inst(id, k, n) {
  const m = MONSTROS[id];
  let hp = 0;
  for (let i = 0; i < m.hd; i++) hp += d(8);
  hp = Math.max(1, m.pvFixo || hp);
  return { id, nome: m.nome + (n > 1 ? ' ' + (k + 1) : ''), hp, max: hp, ac: m.ac, atk: m.atk, dmg: m.dmg, mor: m.mor, xp: m.xp, tags: m.tags, m, dorme: 0, morto: false, fugiu: false, amigo: false, flut: m.gel ? d(4) : 0 };
}
function montarInimigos(ids, nn) {
  const id = pick(ids);
  const n = Array.isArray(nn) ? nn[0] + Math.floor(Math.random() * (nn[1] - nn[0] + 1)) : (nn || 1);
  const out = [];
  for (let i = 0; i < n; i++) out.push(inst(id, i, n));
  return out;
}
const vivos = () => C.foes.filter(f => !f.morto && !f.fugiu && !f.amigo);
/* Narração no singular quando só resta um inimigo: sg('Eles riem', 'Ele ri'). */
const umSo = () => !!C && vivos().length === 1;
const sg = (plural, singular) => (umSo() ? singular : plural);
const compVivos = () => S.pc.comp.filter(c => c.hp > 0);

/* ---- animações de golpe (só visual): classe da arma, sangue, faíscas e direções ---- */
const RFX = Math.random.bind(Math);   // fonte própria: os efeitos nunca mexem nas rolagens
const ARMA_CLS = { adaga: 'perfura', adaga_sombra: 'perfura', lanca: 'perfura', maca: 'impacto', martelo_runico: 'impacto', pa: 'impacto', manoplas_aco: 'impacto', cajado: 'cajado', cajado_runico: 'cajado', cajado_geada: 'cajado', cetro_rei: 'cajado' };
const armaCls = id => !id ? 'soco' : (ARMA_CLS[id] || 'corte');
const ARMA_MACHADO = ['machado', 'machado_grande', 'machado_minotauro'];
/* a forma do golpe: armas de corte (menos machados) também estocam; armas de estocada também cortam */
function armaForma(id) {
  const cls = armaCls(id), r = RFX();
  if (cls === 'corte' && !ARMA_MACHADO.includes(id) && r < .3) return 'perfura';
  if (cls === 'perfura' && r < (id === 'lanca' ? .25 : .35)) return 'corte';
  return cls;
}
const armaMagica = w => !!(w && (w.plus > 0 || w.mag));
const sangraFoe = f => !f.tags.some(t => ['morto', 'constructo', 'lodo', 'espirito', 'fungo', 'deus'].includes(t));
const maoId = mao => { const eq = S.pc.eq; return mao === 'sec' ? eq.arma2 : eq.arma; };
function dirGolpe(mao, D, cls, aliado) {
  const j = a => (RFX() - .5) * a, sec = mao === 'sec', dual = !aliado && dualAtivo();
  if (cls === 'perfura') return dual ? (D ? (sec ? -.35 : Math.PI + .35) + j(.7) : (sec ? 0 : Math.PI)) : (RFX() < .5 ? Math.PI : 0) + j(.8);
  if (dual) return D ? (sec ? .95 + j(.9) : 2.2 + j(.9)) : (sec ? .95 : 2.2);   // dois braços: golpes oblíquos que se cruzam
  if (cls === 'impacto' || cls === 'cajado' || cls === 'soco') return RFX() < .5 ? Math.PI / 2 + j(.7) : (RFX() < .5 ? .95 : 2.2) + j(.5);
  return RFX() < .8 ? (RFX() < .5 ? .95 : 2.2) + j(.6) : (RFX() < .5 ? 0 : Math.PI) + j(.5);
}
/* aparência de cada arma: tamanho do corte/impacto, espessura (machados são largos), cor e brilho das armas mágicas */
const ARMA_FX = {
  adaga: { tam: .7, esp: .8 }, adaga_sombra: { tam: .75, esp: .9, cor: [170, 120, 255], brilho: .5 }, espada_curta: { tam: .8 }, espada_longa: { tam: 1 },
  lamina_eco: { tam: 1.05, cor: [150, 230, 255], brilho: .6, eco: true }, beastbane: { tam: 1.15, cor: [255, 170, 90], brilho: .8 }, mata_deuses: { tam: 1.4, esp: 1.5, cor: [255, 226, 140], brilho: 1, eco: true },
  machado: { tam: .8, esp: 1.7, cf: .07 }, machado_grande: { tam: 1.15, esp: 2.2, cf: .07 }, machado_minotauro: { tam: 1.3, esp: 2.4, cf: .07, cor: [255, 140, 70], brilho: .6 },
  lanca: { tam: 1 }, maca: { tam: 1 }, pa: { tam: .9 }, martelo_runico: { tam: 1.7, cor: [130, 190, 255], brilho: .8 }, cajado: { tam: .75 }, cajado_runico: { tam: .85, cor: [160, 220, 255], brilho: .4 }, cajado_geada: { tam: .85, cor: [170, 225, 255], brilho: .4 }, cetro_rei: { tam: .9, cor: [255, 220, 150], brilho: .5 }, manoplas_aco: { tam: .85 }, soco: { tam: .6 }
};
const fxArma = id => Object.assign({ tam: 1 }, ARMA_FX[id || 'soco'] || {});
/* posições na tela: inimigos em cima (lado a lado), o grupo embaixo (você no centro, aliados nos lados) */
const slotFoe = f => { const l = (C && C.foes ? C.foes : []).filter(x => !x.fugiu && !x.amigo), n = l.length, i = l.indexOf(f); return i < 0 || n < 2 ? .5 : Math.max(.2, Math.min(.8, .5 + (i - (n - 1) / 2) * .2)); };
const slotAlvo = al => !al || al.pc ? .5 : [.3, .7, .15][Math.max(0, S.pc.comp.indexOf(al.c)) % 3];
/* arma de cada aliado: compatível com o dano (d4 adaga/cajado, d6 espada curta/maça/lança/machado, d8 espada longa, d10 machado grande, 2d6 martelo) */
const ARMA_ALIADO = { sapo: 'lanca', viajante: 'maca', irmao: 'espada_longa', soldado: 'espada_longa', guerreiro_tribo: 'espada_longa', velho_amigo: 'espada_longa' };
const ARMAS_DMG = { '1d4': ['adaga', 'cajado'], '1d6': ['espada_curta', 'maca', 'lanca', 'machado'], '1d8': ['espada_longa'], '1d10': ['machado_grande'], '2d6': ['martelo_runico'] };
function armaAliado(c) {
  if (ARMA_ALIADO[c.id]) return ARMA_ALIADO[c.id];
  const l = ARMAS_DMG[c.dmg] || ['espada_curta']; let h = 0; for (const ch of String(c.id || c.nome)) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return l[h % l.length];
}
function fxGolpeDe(f, id, mao, crit, aliado) {
  const w = ITENS[id], cls = armaForma(id), D = !aliado && dualAtivo() ? C.dualFx : null, A = fxArma(id);
  const sang = sangraFoe(f) && RFX() < ({ corte: .6, perfura: .55, impacto: .22 }[cls] || 0) + (crit ? .35 : 0);
  const fai = (!f.tags.includes('besta') || f.aco) && cls !== 'cajado' && cls !== 'soco' && RFX() < (cls === 'impacto' ? .3 : .45) + (crit ? .2 : 0);
  fx(crit ? 'critico' : 'golpe', { cls, arma: id, tam: A.tam, esp: A.esp, cf: A.cf, cor: A.cor, brilho: A.brilho, eco: A.eco, xr: slotFoe(f), curto: cls === 'corte' && (id === 'adaga' || id === 'adaga_sombra'), mao, crit: !!crit, dir: dirGolpe(aliado ? 'main' : mao, D, cls, aliado), atraso: D && mao === 'sec' ? D.atraso : 0, sangra: sang, faisca: fai, magica: armaMagica(w) });
}
const fxGolpe = (f, mao, crit) => fxGolpeDe(f, maoId(mao), mao, crit, false);
/* o inimigo apara o golpe que erra o alvo (só quem empunha arma) */
const inimigoApara = f => ['corte', 'perfura', 'impacto'].includes(formaInimigo(f)) && !(f.tags || []).includes('besta') && !(f.tags || []).includes('lodo') && RFX() < .4;
/* disparo de arco: a flecha viaja (devagar e distante no disparo furtivo, rápida em combate) e acerta, é aparada, bate na parede ou se perde longe */
function fxFlecha(f, acerto, crit, furtivo, ex) {
  const A = fxArma(maoId('main')), parada = !acerto && inimigoApara(f);
  fx('flecha', Object.assign({ acerto, crit: !!crit, furtivo: !!furtivo, xr: slotFoe(f), lente: !acerto && f.id === 'deus_caido' && faseDeus(f) >= 2, parede: !acerto && !parada && RFX() < .5, parada, sangra: acerto && sangraFoe(f) && RFX() < .55 + (crit ? .35 : 0), cor: A.cor }, ex || {}));
}
function fxErroDe(f, id, mao, aliado) {
  const cls = armaForma(id), D = !aliado && dualAtivo() ? C.dualFx : null, A = fxArma(id), parada = f ? inimigoApara(f) : false;
  if (f && f.id === 'deus_caido') return fx('lente', { xr: slotFoe(f), dir: dirGolpe(aliado ? 'main' : mao, D, cls, aliado), cor: A.cor, fase: faseDeus(f), atraso: D && mao === 'sec' ? D.atraso : 0 });   // a defesa do Fragmento: a luz do golpe é capturada e entortada
  fx('erro', { cls, arma: id, tam: A.tam, esp: A.esp, cf: A.cf, cor: A.cor, brilho: A.brilho, xr: f ? slotFoe(f) : .5, curto: cls === 'corte' && (id === 'adaga' || id === 'adaga_sombra'), mao, dir: dirGolpe(aliado ? 'main' : mao, D, cls, aliado), atraso: D && mao === 'sec' ? D.atraso : 0, parada, faisca: cls !== 'cajado' && cls !== 'soco' && RFX() < (parada ? .6 : .35) });
}
const fxErro = (mao, f) => fxErroDe(f, maoId(mao), mao, false);
/* forma do ataque de cada monstro, pelo nome: presas (mordida), garras, impacto (punhos, patas, maças) ou arma de corte/estocada */
const FORMA_INIM = { lobo: 'presas', lobo_gelo: 'presas', ratazana_cripta: 'presas', verme_obsidiana: 'presas', basilisco_fendas: 'presas', sugador_teto: 'presas', enxame_noturno: 'presas', rastejador_parede: 'presas', tecela_sombras: 'presas', mimico_bau: 'presas', devorador_luz: 'presas',
  troll_neve: 'garras', besta_sombria: 'garras', ghoul: 'garras', carnical_rastejante: 'garras', sombra_faminta: 'garras', espectro_principe: 'garras', arauto_sem_rosto: 'garras', dama_sombria: 'garras',
  rei_troll: 'impacto', golem_ferrugem: 'impacto', armadura_animada: 'impacto', gelatina_fria: 'impacto', amalgama_ossos: 'impacto', monge_fungo: 'impacto', coveiro: 'impacto', deus_caido: 'impacto', sarcofago: 'impacto',
  sapo_guerreiro: 'perfura', elfo_gelo: 'perfura', esqueleto_elfico: 'perfura', fauno_hostil: 'perfura' };
function formaInimigo(f) {
  let b = FORMA_INIM[f.id]; const t = f.tags || [], nm = (f.nome || '').toLowerCase();
  if (!b) b = /lobo|rato|ratazana|verme|cobra|serpente|aranha|tecel|sugador|enxame|basilisco|c[aã]o|mordedor/.test(nm) ? 'presas' : /garra|m[ãa]o|urso|troll|carni|ghoul|sombra|espectro|arauto/.test(nm) ? 'garras' : /golem|armadura|gelatina|ossos|monge|coveiro|m[uú]mia|gigante|ogro/.test(nm) ? 'impacto' : t.includes('besta') ? 'garras' : t.includes('constructo') || t.includes('lodo') ? 'impacto' : t.includes('espirito') ? 'garras' : 'corte';
  if (b === 'presas' && RFX() < .2) return 'garras';
  if (b === 'garras' && t.includes('besta') && RFX() < .25) return 'presas';
  return b;
}
const fxInimTam = f => .75 + ((f.m && f.m.hd) || 1) * .1;
function dirInimigo(forma) { return forma === 'perfura' || forma === 'presas' ? Math.PI / 2 + (RFX() - .5) * 1.0 : (RFX() < .5 ? .6 + RFX() * .5 : 2.0 + RFX() * .5) + (RFX() < .15 ? 0 : .35); }
/* alguns monstros também atiram: arcos (esqueletos, goblins, elfos, cavaleiros...) e o Fragmento de Deus Caído lança um dardo mágico */
const TIRO_INIM = [[/esqueleto_elfico|elfo_gelo/, .6], [/goblin|esqueleto|soldado|fauno|sapo_guerreiro/, .35], [/cavaleiro|guerreiro_caido/, .2]];
/* Arqueiros: no começo do combate cada inimigo que pode usar arco é sorteado, e a escolha é permanente: quem empunha o arco atira em todo ataque e deixa o arco ao cair. */
function sorteioArco(f) {
  if (f.id === 'deus_caido' || (f.tags || []).includes('besta')) return false;
  for (const [re, p] of TIRO_INIM) if (re.test(f.id || '')) return RFX() < p;
  return false;
}
function tipoTiro(f) {
  if (f.arco === undefined) f.arco = sorteioArco(f);
  return f.arco ? 'flecha' : null;
}
function fxTiroInimigo(f, tp, al, acerto, crit, parada, sangra) {
  fx('tiro', { magico: tp === 'dardo', cor: tp === 'dardo' ? [255, 228, 150] : undefined, xo: slotFoe(f), xr: slotAlvo(al), lado: !!(al && !al.pc), acerto, crit: !!crit, parada: !!parada, parede: !acerto && !parada && RFX() < .5, sangra: !!sangra && tp !== 'dardo', tam: fxInimTam(f) });
}
/* golpe do inimigo no personagem ou num aliado (parte de baixo da tela), sangue a favor do golpe */
function fxInimigo(f, dm, crit, al) {
  if (f.m && f.m.aranha) return fx('mordeAranha', { xr: slotAlvo(al), acerto: true, crit: !!crit, sangra: RFX() < .5 + Math.min(.3, (dm || 0) * .04) + (crit ? .3 : 0), tam: .85 + ((f.m.hd || 1) * .08) });
  const forma = formaInimigo(f), sang = RFX() < .5 + Math.min(.35, (dm || 0) * .04) + (crit ? .3 : 0), tp = tipoTiro(f);
  if (tp) return fxTiroInimigo(f, tp, al, true, crit, false, sang);
  fx('golpeInimigo', { cls: forma, tam: fxInimTam(f), xr: slotAlvo(al), baixo: true, dir: dirInimigo(forma), crit: !!crit, sangra: sang });
}
/* o inimigo erra: golpe no ar (embaixo); com defesa, o alvo apara (faíscas) */
function fxErroInimigo(f, al, parada) {
  if (f.m && f.m.aranha) return fx('mordeAranha', { xr: slotAlvo(al), acerto: false, tam: .85 + ((f.m.hd || 1) * .08) });
  const tp = tipoTiro(f); if (tp) return fxTiroInimigo(f, tp, al, false, false, parada, false);
  const forma = formaInimigo(f);
  fx('erro', { cls: forma, tam: fxInimTam(f), xr: slotAlvo(al), baixo: true, dir: dirInimigo(forma), parada: !!parada, faisca: !!parada && forma !== 'presas' && forma !== 'garras' && RFX() < .6 });
}
/* ---- Cubo de Gelatina: transparente, engolfa, paralisa com o ácido e apaga tochas ---- */
const FLUT = ['', 'moedas de ouro espalhadas pelo corpo gelatinoso', 'uma arma de metal boa, com o cabo para fora', 'um anel de ouro ainda preso a um osso de dedo limpo', 'uma chave de ferro, presa no meio do corpo'];
function cuboIntro(gs) {
  const pc = S.pc, g = gs[0];
  C.cubo = { recuos: d(6), recuou: false };   // quantas vezes o grupo consegue se afastar antes de ter que fugir ou enfrentar
  say('<small>O chão, as paredes e o teto aqui estão <b>anormalmente limpos e úmidos</b>, sem poeira nem teias. No meio do caminho, o brilho de ' + FLUT[g.flut] + ': <b>' + esc(g.nome) + '</b> flutua isca no corpo transparente.</small>');
  if (C.o.cuboOculto) { say('Você avança pelo corredor limpo e <b>esbarra numa parede viva</b>: a passagem estava ocupada pelo cubo.', 'bad'); engolfar(g, true); return; }
  if (C.o.cuboVisto) return;
  if (C.surp === 'foe' || C.o.semEmboscada) return;
  const fraca = escuro() || !!ambiente().penumbra;
  if (!fraca) { say('<small>Na luz boa, o contorno do cubo aparece antes do contato.</small>', 'dim'); return; }
  const s = teste('SAB', 15, 0, 'Notar o cubo transparente antes do contato', 'percepcao');
  if (s.ok) { say('Você <b>nota o cubo</b> antes de encostar nele.', 'good'); return; }
  say('Você <b>não vê o cubo</b> até o pseudópode tocar o seu rosto.', 'bad');
  engolfar(g, true);
}
/* aliado engolfado: fora de combate até se soltar (FOR CD 16 por conta própria), ser puxado ou o cubo morrer; sofre ácido e sufoca */
function engolfarAl(f, c) {
  const r = d(20) + 2, ok_ = r >= 13;
  dado(esc(c.nome) + ' tenta se esquivar do cubo: d20+2 = ' + r + ' vs DES 13 → ' + (ok_ ? '<span class="ok">esquiva</span>' : '<span class="no">falha</span>'));
  if (ok_) { say(esc(c.nome) + ' se joga para trás e o cubo não o alcança.', 'good'); return false; }
  c.engol = { f, resp: 2, turnos: 0 }; f.segura = c;
  fx('engolfa', { xo: slotFoe(f), xr: slotAlvo({ c }) });
  say('<b>' + esc(f.nome) + ' engolfa ' + esc(c.nome) + '.</b> Ele fica preso dentro do corpo gelatinoso, sem poder agir. Mate o cubo, puxe-o para fora ou espere que ele se solte.', 'bad');
  return true;
}
function digerirAl(f) {
  const c = f.segura; if (!c || c.hp <= 0 || !c.engol) { f.segura = null; return false; }
  const dm = rolar('1d8').total; c.hp -= dm; fx('acido'); say('O ácido de ' + esc(f.nome) + ' queima <b>' + esc(c.nome) + '</b> por dentro (' + dm + ').', 'bad');
  c.engol.turnos++;
  if (c.engol.resp > 0) c.engol.resp--; else { const sf = rolar('1d6').total; c.hp -= sf; say(esc(c.nome) + ' sufoca: ' + sf + '.', 'bad'); }
  if (c.hp <= 0) { say('<b>' + esc(c.nome) + ' morre dentro do cubo.</b>', 'bad'); c.engol = null; f.segura = null; }
  return true;
}
function libertarAl(c, txt) { if (!c.engol) return; if (c.engol.f) c.engol.f.segura = null; c.engol = null; fx('gelFim'); if (txt) say(txt, 'good'); }
/* o cubo avança sempre: cada turno tenta engolfar alguém (salvaguarda de DES). Se o grupo se afastou neste turno, ele só desliza e não alcança ninguém. */
function turnoCubo(f) {
  if (f.segura) { if (digerirAl(f)) return true; }
  if (C.cubo && C.cubo.recuou) { say('<b>' + esc(f.nome) + '</b> desliza para a frente, mas o grupo já se afastou: ele <b>não alcança ninguém</b> neste turno.', 'good'); return true; }
  const livres = [].concat(C.engol ? [] : [{ pc: true }], compVivos().filter(c => !c.engol).map(c => ({ c })));
  if (!livres.length) return false;
  const al = pick(livres);
  say('<small><b>' + esc(f.nome) + '</b> avança sem parar, na direção de ' + (al.pc ? 'você' : '<b>' + esc(al.c.nome) + '</b>') + '.</small>');
  const e = al.pc ? engolfar(f, false) : engolfarAl(f, al.c);
  return !!e || !!S.fim;
}
function engolfar(f, auto) {
  const pc = S.pc;
  if (C.engol) return false;
  if (!auto) { const s = salvaguarda('DES', 13, 'o cubo engolfa'); if (s.ok) { say('Você se joga para trás e o cubo não consegue te engolfar.', 'good'); return false; } }
  C.engol = { f, resp: Math.max(1, mod(pc.atr.CON)), turnos: 0 };
  fx('engolfa', { xo: slotFoe(f) });
  say('<b>' + esc(f.nome) + ' engolfa você.</b> Restrito dentro do corpo gelatinoso, você prende a respiração por ' + C.engol.resp + ' turno(s). Ataques seus ficam com desvantagem.', 'bad');
  apagaSeLuz(f);
  return true;
}
function apagaSeLuz(f) { const pc = S.pc; if (pc.tochaTurnos > 0 || pc.lampTurnos > 0) apagarLuz('<b>' + esc(f.nome) + '</b> apaga e destrói a sua chama. Escuridão.'); }
function toqueAcido(f) {
  if (!f.m.paralisaAcido || C.pcPerde > 0) return;
  const s = salvaguarda('CON', 12, 'o toque paralisante');
  if (!s.ok) { C.pcPerde = d(4); C.pcCausa = 'par'; say('O ácido entorpece seus músculos: <b>paralisado por ' + C.pcPerde + ' rodada(s)</b>.', 'bad'); }
}
/* o cubo age sobre quem está dentro: 1d8 de ácido, falta de ar e toque paralisante */
function digerir(f) {
  const E = C.engol; if (!E || E.f !== f) return false;
  fx('acido'); const dm = rolar('1d8').total; say('O ácido de ' + esc(f.nome) + ' queima você por dentro (1d8 = ' + dm + ').', 'bad'); sofrer(dm, f.nome); if (S.fim) return true;
  E.turnos++;
  if (E.resp > 0) { E.resp--; if (E.resp === 0) say('<b>Seu fôlego acaba.</b> Você começa a sufocar.', 'bad'); }
  else { const sf = rolar('1d6').total; say('Sufocando: ' + sf + ' de dano.', 'bad'); sofrer(sf, 'sufocamento'); if (S.fim) return true; }
  toqueAcido(f);
  return true;
}
function libertar(txt) { if (!C.engol) return; C.engol = null; fx('gelFim'); say(txt, 'good'); }
function menuEngolfado() {
  const pc = S.pc, E = C.engol, f = E.f, o = [];
  say('<small>Você está <b>dentro do cubo</b> (' + (E.resp > 0 ? 'fôlego: ' + E.resp + ' turno(s)' : 'sufocando') + '). Dentro dele, só dá para escapar, bater de dentro ou usar o que tem à mão.</small>', 'bad');
  o.push(B('Escapar à força <small>FOR CD 16 · gasta a ação</small>', () => { const s = teste('FOR', 16, 0, 'Arrancar-se de dentro do cubo', 'forca'); if (s.ok) libertar('Você se arranca de dentro do cubo, ofegando.'); else say('A gelatina segura você.', 'bad'); fimTurnoPC(); }, 'atk'));
  o.push(B('Golpear o cubo por dentro <small>' + f.hp + '/' + f.max + ' PV, CA ' + f.ac + ' · desvantagem</small>', () => { ataqueCompleto(f); fimTurnoPC(); }, 'atk'));
  o.push(B('Magia / habilidade', menuMagiaCombate));
  o.push(B('Usar item', menuItensCombate));
  opts(o);
}
/* ---- Tecelã das Sombras: emboscada do teto, teia à distância, cuspe, bote e fogo ---- */
const visiveis = () => vivos().filter(f => !f.oculta);
const fonteFogo = () => { const pc = S.pc; return pc.tochaTurnos > 0 || pc.lampTurnos > 0; };
const tetoEscuro = () => { const a = ambiente(); return !!(a.escuro || a.penumbra) && !C.tetoLuz && !(S.pc.luzMag > 0); };
const alvoPresoPC = () => !!C.teiaPc;
const presosAl = () => compVivos().filter(c => c.teia);
function aranhaIntro(sps) {
  const pc = S.pc, esc_ = tetoEscuro();
  sps.forEach(f => { f.alt = 'teto'; f.teiaOk = true; f.oculta = false; f.caida = 0; });
  say('<small>Fios escuros cruzam o teto: <b>' + (sps.length > 1 ? 'tecelãs esperam' : 'a Tecelã espera') + ' lá em cima</b>, onde a luz não chega.</small>', 'bad');
  if (!esc_) return;
  sps.forEach(f => { f.oculta = true; });
  if (C.o.semEmboscada) return;
  const s = teste('SAB', 13, 0, 'Notar movimento no teto escuro', 'percepcao');
  if (s.ok) { say('Um brilho de olhos denuncia a aranha no alto. Você <b>não é pego de surpresa</b>.', 'good'); sps.forEach(f => { f.oculta = false; }); return; }
  say('Nada se mexe. <b>Algo desce do escuro.</b>', 'bad'); C.surp = 'foe'; sps.forEach(f => { f.emb = true; });
}
function venenoAranha(f) {
  const pc = S.pc, s = salvaguarda('CON', 12, 'o veneno da aranha', 'veneno');
  if (s.ok) return;
  const x = rolar('1d4').total; say('O veneno queima suas veias: <b>+' + x + ' de dano</b>.', 'bad'); sofrer(x, 'veneno da aranha'); if (S.fim) return;
  if (s.total <= 12 - 5 && !(C.pcPerde > 0)) { C.pcPerde = d(4); C.pcCausa = 'par'; say('Sua boca dormente não responde: <b>paralisado por ' + C.pcPerde + ' rodada(s)</b>.', 'bad'); }
  envenenar('aranha');
}
function revelaAranha(f, txt) { if (f.oculta) { f.oculta = false; if (txt) say(txt, 'bad'); } }
/* a vez da aranha: devolve true se ela gastou a ação aqui, false se parte para a mordida (com f.vant, f.furt, f.alvoFix) */
function turnoAranha(f) {
  const pc = S.pc, nm = '<b>' + esc(f.nome) + '</b>';
  f.vant = false; f.furt = false; f.alvoFix = null;
  if (f.caida > 0) { f.caida--; say(nm + ' se debate de costas, caída no chão, e perde a vez.', 'good'); return true; }
  if (!f.teiaOk) { const r = d(6); dado(esc(f.nome) + ' tece mais fios: d6[' + r + '] <small>(5–6 e a teia recarrega)</small>'); if (r >= 5) f.teiaOk = true; }
  const livres = [].concat(C.teiaPc ? [] : [{ pc: true }], compVivos().filter(c => !c.teia).map(c => ({ c })));
  const presos = [].concat(C.teiaPc ? [{ pc: true }] : [], presosAl().map(c => ({ c })));
  if (f.alt === 'chao') {
    if (f.hp * 2 <= f.max || d(6) <= 2) { f.alt = 'teto'; if (tetoEscuro()) f.oculta = true; say(nm + ' <b>sobe pela parede</b> como se o chão a queimasse' + (f.oculta ? ' e some no escuro do teto.' : ', de volta ao teto.'), 'bad'); fx('aranhaSobe', { xo: slotFoe(f) }); return true; }
    return false;
  }
  if (f.emb) { f.emb = false; return bote(f, 'Do escuro do teto, ' + nm + ' <b>salta sobre você</b>, as quelíceras abertas.'); }
  { const lz = luzesAlvo(); if (f.teiaOk && lz.length) { const mira = pc.luzChao || C.tetoLuz || d(6) >= 4; if (mira) return teiaNaLuz(f, pc.luzChao ? lz.find(x => x.pc) || pick(lz) : pick(lz)); } }
  if (f.teiaOk && livres.length) {
    const al = pick(livres), alvoAC = al.pc ? ac() : al.c.ac - acLuzAl(al.c), r = d(20), t = r + f.atk + 2;
    revelaAranha(f);
    const hit = r === 20 || (r > 1 && t >= alvoAC);
    fx('teia', { xo: slotFoe(f), xr: slotAlvo(al), acerto: hit, pc: !!al.pc });
    f.teiaOk = false;
    dado(esc(f.nome) + ' lança teia: d20[' + r + ']' + sgn(f.atk + 2) + ' = ' + t + ' vs CA ' + alvoAC + ' → ' + (hit ? '<span class="no">acerta</span>' : '<span class="ok">erra</span>'));
    if (hit) { if (al.pc) { C.teiaPc = { pv: 5, max: 5 }; say(nm + ' lança um fio grosso: a <b>teia prende você</b> (5 PV de fios). Restrito, você ataca com desvantagem. <b>Escapar</b> (FOR 12, tudo ou nada), <b>cortar</b> (CA 10, a arma tira PV da teia) ou <b>queimar</b> (luz na mão; você se queima).', 'bad'); } else { al.c.teia = { pv: 5, max: 5 }; say(nm + ' prende <b>' + esc(al.c.nome) + '</b> na teia.', 'bad'); } }
    else say('A teia se cola na parede ' + (al.pc ? 'atrás de você' : 'atrás de ' + esc(al.c.nome)) + ', sem acertar.', 'good');
    return true;
  }
  if (presos.length) return bote(f, nm + ' sente o fio tremer e <b>salta sobre ' + (presos[0].pc ? 'você' : esc(presos[0].c.nome)) + '</b>, que não pode se mexer.', presos[0]);
  const r = d(6); dado(esc(f.nome) + ' decide no teto: d6[' + r + '] <small>(1–2 espreita · 3–4 cospe · 5–6 bote)</small>');
  if (r <= 2) { f.preparo = 1; if (tetoEscuro()) { f.oculta = true; say(nm + ' <b>some nas sombras</b> do teto e fica à espreita.', 'bad'); } else say(nm + ' anda pelo teto e espera a hora do bote.', 'bad'); return true; }
  if (r <= 4) {
    const al = pick(livres.length ? livres : presos), alvoAC = al.pc ? ac() : al.c.ac - acLuzAl(al.c), rr = d(20), t = rr + f.atk;
    revelaAranha(f);
    const hit = rr === 20 || (rr > 1 && t >= alvoAC);
    fx('cuspe', { xo: slotFoe(f), xr: slotAlvo(al), acerto: hit });
    dado(esc(f.nome) + ' cospe veneno: d20[' + rr + ']' + sgn(f.atk) + ' = ' + t + ' vs CA ' + alvoAC + ' → ' + (hit ? '<span class="no">acerta</span>' : '<span class="ok">erra</span>'));
    if (!hit) { say('O cuspe chia no chão, fazendo a pedra fumegar.', 'good'); return true; }
    const dm = rolar('1d4').total;
    if (al.pc) { sofrer(dm, 'cuspe de veneno'); if (S.fim) return true; const s = salvaguarda('CON', 12, 'o veneno cuspido', 'veneno'); if (!s.ok) { const x = rolar('1d4').total; say('O veneno arde: <b>+' + x + ' de dano</b> e seus olhos lacrimejam (cego por 1 rodada).', 'bad'); sofrer(x, 'veneno'); pc.b.cego = Math.max(pc.b.cego || 0, 1); } }
    else { al.c.hp -= dm + rolar('1d4').total; say(esc(al.c.nome) + ' é atingido pelo veneno.', 'bad'); if (al.c.hp <= 0) say('<b>' + esc(al.c.nome) + ' tomba.</b>', 'bad'); else { const sv = d(20) + 2 + bonusVenAl(al.c); if (sv < 12) { envenenarAl(al.c, 'aranha'); al.c.cego = 2; say(esc(al.c.nome) + ' fica <b>cego</b> por 2 rodadas.', 'bad'); } } }
    return true;
  }
  return bote(f, nm + ' <b>se solta do teto</b> num salto.');
}
/* luzes que a tecelã pode mirar: a sua (mão ou chão) e as tochas e lamparinas dos aliados */
const luzesAlvo = () => { const pc = S.pc, l = []; if (fonteFogo()) l.push({ pc: true }); compVivos().forEach(c => { const L = pc.tochasAl && pc.tochasAl[c.nome]; if (L && L.t > 0) l.push({ c, L }); }); chaoLuzes().forEach(x => { if (x.t > 0) l.push({ chao: x }); }); return l; };
/* a tecelã mira a chama: tocha ou lamparina na mão (CA 12) ou caída no chão (CA 10). Acertando, o fio abafa a chama; o toco fica guardado. */
function teiaNaLuz(f, al) {
  const pc = S.pc, nm = '<b>' + esc(f.nome) + '</b>';
  const dono = al && al.c ? al.c : null, ch = al && al.chao ? al.chao : null, noChao = !!ch || (!dono && !!pc.luzChao), lamp = dono ? al.L.tipo === 'lamp' : ch ? ch.tipo === 'lamp' : (pc.lampTurnos > 0 && pc.tochaTurnos <= 0);
  const alvoAC = noChao ? 10 : 12, r = d(20), t = r + f.atk + 2, hit = r === 20 || (r > 1 && t >= alvoAC), obj = lamp ? 'lamparina' : 'tocha';
  revelaAranha(f);
  fx('teia', { xo: slotFoe(f), xr: noChao ? .5 : slotAlvo(dono ? { c: dono } : { pc: true }), acerto: hit, pc: !noChao && !dono });
  f.teiaOk = false;
  dado(esc(f.nome) + ' lança teia na ' + obj + (dono ? ' de ' + esc(dono.nome) : noChao ? ' no chão' : ' em sua mão') + ': d20[' + r + ']' + sgn(f.atk + 2) + ' = ' + t + ' vs CA ' + alvoAC + ' → ' + (hit ? '<span class="no">acerta</span>' : '<span class="ok">erra</span>'));
  if (!hit) { say('O fio passa rente à chama e se cola na parede, chamuscado.', 'good'); return true; }
  if (ch) { const l = chaoLuzes(); const i = l.indexOf(ch); if (i >= 0) { guardarToco(ch.tipo, ch.t); l.splice(i, 1); } C.tetoLuz = !!(pc.luzChao || luzNoChao() || pc.luzMag > 0); say(nm + ' prende a ' + obj + ' caída num fio e <b>abafa a chama</b>.' + (luzAtiva() ? '' : ' Escuro.'), 'bad'); return true; }
  if (dono) { apagarLuzAl(dono, nm + ' prende a ' + obj + ' de <b>' + esc(dono.nome) + '</b> num fio e <b>abafa a chama</b>.'); return true; }
  C.tetoLuz = !!(pc.luzMag > 0 || luzNoChao());
  apagarLuz(nm + ' prende a ' + obj + ' num fio e <b>abafa a chama</b>. Escuro. O toco ainda pode ser reacendido' + (noChao ? ' (pegue-o do chão)' : '') + '.');
  return true;
}
function bote(f, txt, alvo) {
  f.furt = !!(f.oculta || f.preparo); f.preparo = 0; f.vant = true; f.alt = 'chao'; f.oculta = false; if (alvo) f.alvoFix = alvo;
  say(txt, 'bad'); fx('aranhaSalta', { xo: slotFoe(f) });
  return false;
}
/* fogo na teia do teto: derruba a aranha. Óleo é gasto; a tocha arremessada pode apagar no ar e cai no chão: é preciso gastar uma ação para pegá-la de volta. */
const limApaga = () => { const pc = S.pc, lamp = pc.lampTurnos > 0 && pc.tochaTurnos <= 0, molhado = !!clima() || !!reg().frio || S.reg === 'deepcalls'; return { lamp, molhado, lim: molhado ? (lamp ? 2 : 3) : (lamp ? 0 : 1) }; };
function queimarTeiaTeto(f) {
  const pc = S.pc, oleo = false;   // só tocha queima teia: lamparina e óleo não servem
  {
    /* a tocha da mão sai voando: a mão fica livre e ela cai no chão (queimando, se não apagar). Acender outra é uma ação à parte. */
    const L = limApaga(), r = d(6), lim = L.lim + 1, tn = pc.tochaTurnos;
    say('Você <b>arremessa a tocha</b> na teia do teto. Sua mão fica livre.');
    dado('Arremessar a tocha d6[' + r + '] <small>(apaga em 1-' + lim + ' pelo vento do arremesso)</small>');
    if (r <= lim) {
      pc.tochaTurnos = 0; pc.luzChao = false; S.f.escuroAvisado = false; deixarToco('tocha', tn, 'A chama morre no ar. A tocha cai <b>apagada</b> no chão e a teia nem esquenta. O toco <b>fica no chão</b>: recolha-o depois, com luz.');
      fx('tochaChao', { xr: slotFoe(f), apagou: true }); vivos().forEach(x => { x.oculta = false; }); return;
    }
    pc.tochaTurnos = 0; pc.luzChao = false; porLuzNoChao('tocha', tn);
    C.tetoLuz = true; fx('tochaChao', { xr: slotFoe(f) });
  }
  vivos().forEach(x => { x.oculta = false; });
  const s = teste('DES', 10, 0, 'Acertar a teia do teto (CA 10)', 'arremesso');
  fx('teiaFogo', { xr: slotFoe(f), alto: true });
  const cai = !oleo ? ' A tocha ficou caída no chão.' : '';
  if (!s.ok) { say('A chama passa rente e se perde no escuro. <b>A teia segue inteira</b>, mas o teto agora está iluminado.' + cai, 'bad'); return; }
  const dm = rolar('2d6').total + (oleo ? rolar('1d6').total : 0);
  say('A teia pega fogo e <b>se rompe</b>: ' + esc(f.nome) + ' despenca do teto! <b>Queda: ' + dm + ' de dano.</b>' + cai, 'good');
  f.alt = 'chao'; f.caida = 1; f.teiaOk = false; f.oculta = false; f.emb = false;
  fx('queda', { xr: slotFoe(f) });
  f.hp -= dm; f.dorme = 0; if (f.hp > 0) interrompeDardo(f); else matar(f, true);
}
/* tocha apagada que cai: fica no chão do lugar (loot), não volta para a mochila */
function deixarToco(tipo, t, txt) { S.f.tocosCena = S.f.tocosCena || {}; const k = chaveLugar(S.reg, S.loc); (S.f.tocosCena[k] = S.f.tocosCena[k] || []).push({ tipo, t }); if (txt) say(txt, 'bad'); }
/* acende uma tocha ou lamparina nova na chama do grupo e a larga no chão: sem limite além do estoque */
function largarNova(tipo) {
  const pc = S.pc, lamp = tipo === 'lamp', L = limApaga(), molhado = L.molhado, lim = molhado ? (lamp ? 2 : 3) : (lamp ? 0 : 1), r = d(6);
  let t;
  if (lamp) { pc.oleo--; t = duracaoLamparina(); } else { pc.tochas--; t = duracaoTocha(); }
  dado('Largar ' + (lamp ? 'a lamparina' : 'a tocha') + ' acesa d6[' + r + '] ' + (molhado ? 'no chão molhado' : 'no chão seco') + ' (apaga em 1-' + lim + ')');
  const xr = .12 + RFX() * .76;
  if (r <= lim) { deixarToco(tipo, t, 'Você acende ' + (lamp ? 'uma lamparina e a põe no chão: no chão molhado a chama não pega' : 'uma tocha e a joga ao redor: ela chia') + ' e <b>se apaga</b>. ' + (lamp ? 'A lamparina não quebra, mas o óleo se perde e ela' : 'O toco') + ' <b>fica no chão</b>.'); fx('tochaChao', { xr, apagou: true }); }
  else { porLuzNoChao(tipo, t); say('Você acende ' + (lamp ? 'uma lamparina' : 'uma tocha') + (lamp ? ' e a põe no chão com cuidado: <b>' : ' e a joga ao redor: <b>') + chaoLuzes().length + ' luz(es) queimando no chão</b>.', 'good'); fx('tochaChao', { xr }); }
}
function libertarDaTeia(alvo, como) {
  if (alvo.pc) { C.teiaPc = null; say(como, 'good'); } else { alvo.c.teia = false; say(como, 'good'); }
}
const teiaDe = a => a.pc ? C.teiaPc : a.c.teia;
const cdEscape = a => { const W = teiaDe(a); return 12 - (W && W.max ? W.max - W.pv : 0); };
const laminaEmMao = () => { const w = armaDe('main'); return !!(w && !w.dist && !['impacto', 'cajado'].includes(ARMA_CLS[S.pc.eq.arma])); };
/* cortar: ataque contra CA 10 e o dano da arma tira PV da teia (5 PV); ela só cede quando os PV acabam */
function cortarTeia(a, nomeAl) {
  const pc = S.pc, W = teiaDe(a), b = bonusAtk(false, 'main'), r = destinoAtaque(d(20), b, 10, false), t = r + b, hit = r === 20 || (r > 1 && t >= 10);
  dado('Cortar a teia d20[' + r + ']' + sgn(b) + ' = ' + t + ' vs CA 10 → ' + (hit ? '<span class="ok">corta</span>' : '<span class="no">erra</span>'));
  if (!hit) { say('A lâmina escorrega nos fios.', 'bad'); return; }
  const dm = danoArma([], false, 'main').total; W.pv -= dm;
  fx('teiaFogo', { xr: a.pc ? .5 : slotAlvo(a), corte: true });
  if (W.pv <= 0) libertarDaTeia(a, a.pc ? 'Você corta os últimos fios e se solta.' : 'Você corta a teia de <b>' + esc(nomeAl) + '</b>.');
  else say('Você rasga <b>' + dm + '</b> de fio: restam <b>' + W.pv + '/' + W.max + ' PV</b> de teia. Ainda prende' + (a.pc ? ', mas o escape fica mais fácil (CD ' + cdEscape(a) + ')' : '') + '.', 'good');
}
/* queimar: sem teste, na hora, mas exige luz na mão e a chama morde quem está colado nos fios */
function queimarTeia(a, nomeAl) {
  fx('teiaFogo', { xr: a.pc ? .5 : slotAlvo(a) });
  if (a.pc) { libertarDaTeia(a, 'A teia <b>queima num estalo</b> e solta você.'); const x = rolar('1d4').total; say('A chama morde sua pele: <b>' + x + ' de dano de fogo</b>.', 'bad'); sofrer(x, 'fogo da teia'); }
  else { libertarDaTeia(a, 'A chama come a teia: <b>' + esc(nomeAl) + '</b> está livre.'); const x = rolar('1d4').total; a.c.hp -= x; say(esc(nomeAl) + ' se queima (' + x + ').', 'bad'); if (a.c.hp <= 0) say('<b>' + esc(nomeAl) + ' tomba.</b>', 'bad'); }
}
/* só uma tocha acesa na mão queima teia (lamparina, Luz Fria e óleo não servem) */
const tochaNaMao = () => { const pc = S.pc; return !pc.luzChao && pc.tochaTurnos > 0; };
const MENU_TEIA = () => {
  const pc = S.pc, o = [];
  const fim = () => { if (!S.fim) fimTurnoPC(); };
  if (C.teiaPc) {
    const W = C.teiaPc;
    o.push(B('Escapar da teia <small>FOR CD ' + cdEscape({ pc: true }) + ' · tudo ou nada, sem ferramenta, sem dano</small>', () => { const s = teste('FOR', cdEscape({ pc: true }), 0, 'Arrancar-se da teia', 'forca', { semTeia: true }); if (s.ok) libertarDaTeia({ pc: true }, 'Você rasga a teia e se solta.'); else say('Os fios grudam ainda mais.', 'bad'); fim(); }, 'atk'));
    if (laminaEmMao()) o.push(B('Cortar a teia <small>CA 10 · dano da arma tira PV da teia (' + W.pv + '/' + W.max + ') · só lâmina</small>', () => { cortarTeia({ pc: true }); fim(); }, 'atk'));
    if (tochaNaMao()) o.push(B('Queimar a teia <small>tocha na mão · sem teste, solta na hora · você leva 1d4 de fogo</small>', () => { queimarTeia({ pc: true }); fim(); }, 'atk'));
  }
  for (const c of presosAl()) {
    const a = { c };
    if (laminaEmMao()) o.push(B('Cortar a teia de <b>' + esc(c.nome) + '</b> <small>CA 10 · ' + c.teia.pv + '/' + c.teia.max + ' PV de teia</small>', () => { cortarTeia(a, c.nome); fim(); }));
    if (tochaNaMao()) o.push(B('Queimar a teia de <b>' + esc(c.nome) + '</b> <small>solta na hora · ' + esc(c.nome) + ' leva 1d4 de fogo</small>', () => { queimarTeia(a, c.nome); fim(); }));
  }
  const sp = visiveis().filter(f => f.m.aranha && f.alt === 'teto');   // aranha oculta (e a teia dela) não pode ser alvo
  if (sp.length && tochaNaMao()) o.push(B('Queimar a teia do teto <small>arremessa a tocha da mão: pode apagar no ar e cai no chão, sua mão fica livre · só tocha queima teia · DES CD 10 · derruba a aranha e ilumina o teto</small>', () => { const go = f => { queimarTeiaTeto(f); fim(); }; if (sp.length === 1) go(sp[0]); else opts(sp.map(f => B(esc(f.nome) + ' <small>' + f.hp + '/' + f.max + '</small>', () => go(f))).concat([B('Voltar', menuCombate)])); }, 'atk'));
  return o;
};
function iniciarCombate(foes, o = {}) {
  PRE = null; PRE_OPTS = null;
  C = { foes, o, rodada: 0, mortos: 0, xp: 0, moral1: false, moral2: false, pcPerde: 0, furtivoUsado: false, surp: (o.ruido !== undefined ? (o.ruido === 'nada' ? null : o.ruido) : o.surp) || null, ordemPC: true };
  say('<b>Combate:</b> ' + foes.map(f => esc(f.nome)).join(', ') + '.', 'bad');
  { const ar = foes.filter(f => tipoTiro(f)); if (ar.length) say('<small>🏹 ' + ar.map(f => esc(f.nome)).join(', ') + (ar.length > 1 ? ' empunham arcos' : ' empunha um arco') + ' e atiram de longe.</small>', 'bad'); }
  { const mm = luarForte() ? foes.filter(f => f.m.esporos) : []; if (mm.length) { mm.forEach(f => { f.luar = true; f.atk += 2; f.dmg = '1d6'; const x = d(4); f.hp += x; f.max += x; }); say('<b>A lua cheia banha os monges:</b> os capuzes incham e os esporos brilham em prata. Eles ficam <b>mais perigosos</b> (+2 ataque, dano 1d6, esporos CD 14).', 'bad'); } }
  { const g = foes.filter(f => f.m.gel); if (g.length) cuboIntro(g); }
  { const sp = foes.filter(f => f.m.aranha); if (sp.length) aranhaIntro(sp); }
  if (typeof estudado === 'function' && foes.some(f => estudado(f.id))) say('<small>Você estudou esta criatura no bestiário: +1 de ataque contra ela.</small>');
  const pc = S.pc;
  pc.b.defender = 0;
  if (o.solo) say('É um duelo. Seus companheiros recuam.');
  if (o.abertura && C.surp !== 'foe') return aberturaLoop();
  proximaRodada();
}
/* Tiros de abertura: se o disparo abate o alvo e ninguém reage (d6 3+), dá para atirar de novo, no próximo alvo, ainda sem ser visto. */
function aberturaLoop() {
  const r = disparoAbertura();
  if (S.fim) return fimJogo();
  if (r !== 'morto' || !vivos().length) return proximaRodada();
  const lanca = !!(C.o && C.o.abertura === 'lanca');
  if (d(6) <= 2) { C.surp = null; say(sg('Os outros ouvem o corpo cair e <b>reagem</b>: vão atrás de você.', 'O outro ouve o corpo cair e <b>reage</b>: vai atrás de você.'), 'bad'); return proximaRodada(); }
  say('Ninguém reage. ' + sg('Os outros ainda não sabem', 'O outro ainda não sabe') + ' de onde veio ' + (lanca ? 'a lança' : 'a flecha') + '.', 'good');
  C.surp = 'pc';
  const o2 = [B('Partir para cima <small>começa o combate, com a surpresa</small>', () => proximaRodada())];
  if (!lanca) o2.unshift(B('Disparar de novo <small>tiro furtivo no próximo alvo</small>', aberturaLoop, 'atk'));
  else if (S.pc.inv.includes('lanca')) o2.unshift(B('Arremessar outra lança <small>furtivo, com vantagem, no próximo alvo</small>', aberturaLoop, 'atk'));
  opts(o2);
}
function proximaRodada() {
  if (S.fim) return fimJogo();
  if (!vivos().length) return vitoria();
  C.rodada++;
  if (C.rodada > 1 && venenoCombate()) return;
  const pcB = S.pc.b;
  if (C.rodada > 1) {
    const FIM = { escudo: 'O escudo mágico em torno de você se desfaz.', bencao: 'A bênção sobre você se dissipa.', confuso: 'Sua cabeça clareia: a confusão passou.', cego: 'Sua visão volta ao normal.' };
    for (const k of ['escudo', 'bencao', 'confuso', 'cego']) if (pcB[k] > 0) { pcB[k]--; if (pcB[k] === 0) say(FIM[k], 'dim'); }
    for (const c of S.pc.comp) {
      if (c.escudo > 0) { c.escudo--; if (c.escudo === 0 && c.hp > 0) say('O escudo mágico de <b>' + esc(c.nome) + '</b> se desfaz.', 'dim'); }
      if (c.bencao > 0) { c.bencao--; if (c.bencao === 0 && c.hp > 0) say('A bênção sobre <b>' + esc(c.nome) + '</b> se dissipa.', 'dim'); }
    }
  }
  /* 'defender' não zera aqui: vale até o fim da próxima fase dos inimigos (turnoInimigos), quer eles ajam antes ou depois de você. */
  const wIni = ITENS[S.pc.eq.arma];
  const iniL = C.iniLanca || 0; C.iniLanca = 0;
  let i1 = d(6) + (wIni && wIni.alcance ? 2 : 0) + iniL, i2 = d(6);
  if (C.surp === 'pc' && C.rodada === 1) { i1 = 7; i2 = 0; }
  if (C.surp === 'foe' && C.rodada === 1) { i1 = 0; i2 = 7; }
  C.ordemPC = i1 >= i2;
  if (C.surp && C.rodada === 1) say(C.surp === 'pc' ? '<i>' + sg('Você pega os inimigos de surpresa.', 'Você pega o inimigo de surpresa.') + '</i>' : '<i>' + sg('Os inimigos surpreendem você.', 'O inimigo surpreende você.') + '</i>', C.surp === 'pc' ? 'good' : 'bad');
  else dado('Iniciativa: você d6[' + i1 + ']' + (wIni && wIni.alcance ? ' (lança +2)' : '') + (iniL ? ' (arremesso +' + iniL + ')' : '') + ' vs inimigos d6[' + i2 + ']' + (C.ordemPC ? ' → você age primeiro' : ' → eles agem primeiro'));
  if (!C.ordemPC) return turnoInimigos(() => { if (S.fim) return fimJogo(); menuCombate(); });
  menuCombate();
}
/* Largar a luz: ela fica queimando no chão e a mão fica livre. Em chão molhado (chuva, neve, gelo, as profundezas) d6 1-3 apaga; a lamparina só apaga com 1-2. */
function largarLuz() {
  const pc = S.pc, lamp = pc.lampTurnos > 0 && pc.tochaTurnos <= 0;
  const molhado = !!clima() || !!reg().frio || S.reg === 'deepcalls';
  const lim = molhado ? (lamp ? 2 : 3) : (lamp ? 0 : 1), r = d(6);
  dado('Largar ' + (lamp ? 'a lamparina' : 'a tocha') + ' d6[' + r + '] ' + (molhado ? 'no chão molhado' : 'no chão seco') + ' (apaga em 1-' + lim + ')');
  if (r <= lim) { apagarLuz('A luz chia e <b>se apaga</b> ao tocar o chão. Breu total. O toco ainda pode ser reacendido.'); }
  else { pc.luzChao = true; say('A luz fica queimando no chão. Suas mãos estão livres.'); }
  fimTurnoPC();
}
/* acender em combate: com tocha e lamparina à mão, o jogador escolhe qual acender */
function acenderEmCombate() {
  const pc = S.pc, tocha = pc.tochas > 0 || pausaDe('tocha') > 0, lamp = ((lampLivres() > 0 || pc.lampTurnos > 0) && pc.oleo > 0) || pausaDe('lamp') > 0;
  if (tocha && lamp) {
    return opts([
      B('Acender uma tocha <small>' + pc.tochas + ' na mochila' + (pausaDe('tocha') > 0 ? ' · ou reacender o toco guardado' : '') + ' · queima teia e pode ser jogada</small>', () => acenderLuz(null, true, 'tocha')),
      B('Acender uma lamparina <small>' + pc.oleo + ' frasco(s) · não queima teia, não se joga, resiste a vento e chuva</small>', () => acenderLuz(null, true, 'lamp')),
      B('Voltar', menuCombate)]);
  }
  acenderLuz(null, true);
}
function menuCombate() {
  if (C.pcPerde > 0) { C.pcPerde--; say(({ sono: 'Você dorme profundamente e perde a rodada.', teia: 'Você se debate preso na teia e perde a rodada.', pedra: 'Seu corpo ainda está endurecido: você perde a rodada.' })[C.pcCausa] || 'Você está paralisado e perde a rodada.', 'bad'); if (C.pcPerde <= 0) { C.pcSono = false; C.pcCausa = null; } return fimTurnoPC(); }
  const pc = S.pc, o = [];
  const vs = vivos();
  if (!C.relogio && vs.some(f => f.conj)) relogioDeus();
  const w = ITENS[pc.eq.arma];
  if (C.cubo) C.cubo.recuou = false;
  if (C.engol) return menuEngolfado();
  if (!tetoEscuro()) vs.forEach(f => { if (f.oculta) { f.oculta = false; say('<small>A luz alcança o teto: <b>' + esc(f.nome) + '</b> não tem mais onde se esconder.</small>', 'good'); } });
  const preso = presoPelaLuz();
  if (vs.some(f => f.oculta)) say('<small>Você não vê a aranha: só sente fios se mexendo lá em cima. Ilumine o teto (Luz, jogar fogo) ou espere o bote.</small>', 'bad');
  const noTeto = vs.filter(f => !f.oculta && f.alt === 'teto'); if (noTeto.length && !(w && w.dist)) say('<small>' + noTeto.map(f => esc(f.nome)).join(', ') + ' está no teto: <b>golpes corpo a corpo não alcançam</b>. Arco, lança arremessada, Dardo Mágico ou fogo na teia sim.</small>', 'bad');
  for (const x of MENU_TEIA()) o.push(x);
  if (preso) say('<small>Sua mão está ocupada com a luz: ' + esc(w.nome) + ' exige as duas. Largue a luz para lutar.</small>', 'bad');
  for (const f of (preso ? [] : visiveis().filter(f => f.alt !== 'teto' || (w && w.dist)).slice(0, 5))) o.push(B('Atacar <b>' + esc(f.nome) + '</b> <small>' + f.hp + '/' + f.max + ' PV, CA ' + f.ac + (dualAtivo() ? ' · 2 golpes' : '') + '</small>', () => { ataqueCompleto(f); fimTurnoPC(); }, 'atk'));
  if (!preso && pc.inv.includes('lanca') && visiveis().length) o.push(B('Arremessar a <b>lança</b>' + (pc.inv.filter(i => i === 'lanca').length > 1 ? ' <small>(' + pc.inv.filter(i => i === 'lanca').length + ' lanças)</small>' : '') + ' <small>ataque à distância (FOR) · recupere ao abater o alvo ou depois da luta (pode se perder)</small>', () => opts(visiveis().slice(0, 5).map(f => B('Arremessar em <b>' + esc(f.nome) + '</b> <small>' + f.hp + '/' + f.max + ' PV, CA ' + f.ac + '</small>', () => { arremessarLanca(f, false); fimTurnoPC(); }, 'atk')).concat([B('Voltar', menuCombate)])), 'atk'));
  if (!preso && (C.lancas || []).some(l => !l.fim && l.alvo.morto)) o.push(B('Recuperar a <b>lança</b> <small>o alvo caiu · gasta a ação</small>', () => { const l = C.lancas.find(x => !x.fim && x.alvo.morto); devolverLanca(l, 'Você arranca a lança do corpo de ' + esc(l.alvo.nome) + '.'); fimTurnoPC(); }));
  { const rei = vs.find(f => f.id === 'rei_sem_nome');
    if (rei && !(S.f.rei && S.f.rei.coroa) && !preso) o.push(B('Roubar a Coroa <small>DES/furtividade CD ' + cdCoroa(rei) + (rei.dorme > 0 ? ' · ele dorme' : ' · ele está desperto: mais difícil') + ' · gasta a ação</small>', () => roubarCoroaCombate(rei), 'atk')); }
  if (luzNaMao() && (preso || pc.eq.escudo || pc.eq.arma2 || pc.eq.duasMaos)) o.push(B('Largar a luz no chão <small>libera a mão · no chão molhado pode apagar</small>', largarLuz, preso ? 'atk' : ''));
  if (!pc.luzChao && !luzNaMao() && chaoLuzes().some(l => l.t > 0)) o.push(B('Pegar uma tocha do chão <small>' + chaoLuzes().filter(l => l.t > 0).length + ' queimando · gasta a ação, ocupa a mão</small>', () => { const l = chaoLuzes(), k = l.findIndex(x => x.t > 0), x = l.splice(k, 1)[0]; if (x.tipo === 'lamp') pc.lampTurnos = x.t; else pc.tochaTurnos = x.t; say('Você pega ' + (x.tipo === 'lamp' ? 'a lamparina' : 'a tocha') + ' do chão.'); fimTurnoPC(); }));
  if (pc.luzChao && luzAtiva()) o.push(B('Pegar a luz do chão <small>gasta a ação, ocupa a mão</small>', () => { pc.luzChao = false; say('Você pega a luz de volta.'); fimTurnoPC(); }));
  if (!C.solo && (!pc.luzChao)) opcoesLuzAliado(o, true);
  o.push(B('Magia / habilidade', menuMagiaCombate));
  o.push(B('Usar item', menuItensCombate));
  if (luzAtiva() && !escuro() && (pc.tochas > 0 || lampNovaOk())) {
    const n = chaoLuzes().length;
    if (pc.tochas > 0) o.push(B('Acender uma tocha e jogar ao redor <small>' + pc.tochas + ' na mochila · ' + (n ? n + ' já no chão · ' : '') + 'acesa na chama do grupo · gasta a ação · no chão molhado pode apagar</small>', () => { largarNova('tocha'); fimTurnoPC(); }));
    if (lampNovaOk()) o.push(B('Acender uma lamparina e largá-la no chão <small>' + lampLivres() + ' lamparina(s) livre(s) · ' + pc.oleo + ' frasco(s) · lamparina não se joga: é posta no chão, sem quebrar · gasta a ação</small>', () => { largarNova('lamp'); fimTurnoPC(); }));
  }
  if (C.cubo && vs.some(f => f.m.gel)) {
    for (const c of compVivos().filter(x => x.engol)) o.push(B('Puxar <b>' + esc(c.nome) + '</b> para fora do cubo <small>FOR CD 14 · você leva 1d4 de ácido · gasta a ação</small>', () => { const s = teste('FOR', 14, 0, 'Puxar ' + c.nome + ' de dentro do cubo', 'forca'); const x = rolar('1d4').total; say('O ácido respinga em você: ' + x + '.', 'bad'); sofrer(x, 'ácido do cubo'); if (S.fim) return; if (s.ok) libertarAl(c, 'Você arranca <b>' + esc(c.nome) + '</b> de dentro do cubo.'); else say('A gelatina segura ' + esc(c.nome) + '.', 'bad'); fimTurnoPC(); }, 'atk'));
    if (C.cubo.recuos > 0) o.push(B('Se afastar do cubo <small>restam ' + C.cubo.recuos + ' recuo(s) · ele não alcança ninguém neste turno · gasta a ação</small>', () => { C.cubo.recuos--; C.cubo.recuou = true; say('O grupo <b>recua</b>, abrindo distância do cubo.' + (C.cubo.recuos > 0 ? '' : ' <b>Não há mais para onde recuar:</b> agora é fugir ou enfrentar.'), 'good'); fimTurnoPC(); }));
    else say('<small>O grupo não tem mais para onde recuar: <b>fugir ou enfrentar</b> (com risco de ser engolfado).</small>', 'bad');
  }
  if (escuro() && podeAcender()) o.push(B('Acender uma luz <small>no escuro: INT ou DES CD 12 com desvantagem, gasta a ação</small>', acenderEmCombate));
  else if (!escuro() && luzAtiva() && pc.luzMag <= 0 && pc.tochaTurnos <= 0 && pc.lampTurnos <= 0 && podeAcender()) o.push(B('Acender mais uma luz <small>' + ((pc.tochas > 0 || pausaDe('tocha') > 0) && (lampNovaOk() || pausaDe('lamp') > 0) ? 'tocha ou lamparina (você escolhe)' : pc.tochas > 0 || pausaDe('tocha') > 0 ? 'tocha' : 'lamparina') + ' · a chama do grupo ou do chão serve de fogo, sem teste · gasta a ação · depois pode entregá-la a outro aliado</small>', acenderEmCombate));
  o.push(B('Defender-se <small>+2 CA · aparar, bloquear ou esquivar</small>', () => { pc.b.defender = 1; say('Você se defende.' + (C.teiaPc ? ' <small>Preso na teia: pouco espaço para se mexer (+1 CA no lugar de +2).</small>' : '')); fimTurnoPC(); }));
  if (C.o.parley !== false && !C.solo && vs.some(f => !f.m.mindless && !f.tags.includes('besta'))) o.push(B('Parlamentar', parlamentar));
  if (!C.o.semFuga && !C.teiaPc) { const bl = presosFuga(); o.push(B('Fugir' + (bl.length ? ' <small>bloqueado: ' + bl.map(x => esc(x.nome)).join(', ') + (bl.length > 1 ? ' estão presos ou engolfados' : ' está preso ou engolfado') + '</small>' : ''), fugir)); }
  opts(o);
}
function fimTurnoPC() {
  limpaRelogio(); for (const f of C.foes) if (f.conj) f.vez = true;   // agiu a tempo: o dardo conjurado dispara no turno do Fragmento
  if (S.fim) return fimJogo();
  if (!vivos().length) return vitoria();
  turnoCompanheiros();
  if (!vivos().length) return vitoria();
  moralCheck();
  if (!vivos().length) return vitoria();
  if (C.ordemPC) return turnoInimigos(() => { if (S.fim) return fimJogo(); proximaRodada(); });
  proximaRodada();
}

/* ---- ataques ---- */
/* há alguma lâmina (corte ou estocada) na mochila? */
const laminaNaMochila = () => S.pc.inv.some(id => { const it = ITENS[id]; return it && it.tipo === 'arma' && !it.dist && !['impacto', 'cajado'].includes(ARMA_CLS[id]); });
function atacarFoe(f, forcaAuto, mao, ex) {
  const pc = S.pc, w = armaDe(mao), dist = !!(w && w.dist);
  const rot = dualAtivo() ? (mao === 'sec' ? 'Mão secundária' : 'Mão principal') + ' · ' : '';
  const b = bonusAtk(dist, mao) + (ex && ex.des && !dist ? mod(pc.atr.DES) - mod(pc.atr.FOR) : 0) + (C.surp === 'pc' && C.rodada === 1 ? 2 : 0) + (f.dorme > 0 ? 4 : 0) + (f.caida > 0 ? 2 : 0) + (typeof estudado === 'function' && estudado(f.id) ? 1 : 0);
  const auto = !!(ex && ex.contra);   // contra-ataque depois de aparar, bloquear ou esquivar: acerta sempre e é crítico automático (sem rolagem)
  const cego_ = !auto && (escuro() || !!C.engol || !!C.teiaPc);
  const r1 = auto ? 0 : d(20), r2 = cego_ ? d(20) : r1;
  let r = Math.min(r1, r2);
  if (cego_) say('<small>' + (C.engol ? 'Restrito dentro do cubo' : C.teiaPc ? 'Preso na teia' : 'No escuro, você ataca às cegas') + ' (desvantagem): d20[' + r1 + ',' + r2 + '].</small>', 'bad');
  r = destinoAtaque(r, b, f.ac, auto);
  const t = r + b, crit = auto || r === 20, falha = !auto && r === 1;
  let hit = auto || forcaAuto || crit || (!falha && t >= f.ac);
  C.pcErros = hit ? 0 : (C.pcErros || 0) + 1;   // sequência de erros: o Curandeiro abençoa quem erra muito
  if (hit && dist && !auto && f.id === 'deus_caido' && faseDeus(f) >= 2 && d(6) <= (f.conj ? 4 : 3)) { hit = false; say('<small>A luz do disparo é <b>engolida pela singularidade</b> do Fragmento: a flecha se curva e some.</small>', 'bad'); }
  const apunhala = auto && dist && !laminaNaMochila();   // arco na mão e nenhuma lâmina na mochila: a flecha vira punhal
  if (auto) dado(rot + 'Contra-ataque: <span class="ok">acerto crítico automático!</span>');
  else dado(rot + 'Ataque d20[' + r + ']' + sgn(b) + ' = ' + t + ' vs CA ' + f.ac + ' → ' + (hit ? '<span class="ok">acerta' + (crit ? ' (crítico!)' : '') + '</span>' : '<span class="no">erra</span>'));
  if (apunhala) say('Sem lâmina à mão, você <b>apunhala ' + esc(f.nome) + ' com uma flecha</b>, segurando-a como uma adaga.', 'good');
  if (!hit) { if (dist) fxFlecha(f, false, false, false); else fxErro(mao, f); return; }
  if (apunhala) fxGolpeDe(f, 'adaga', 'main', true, false); else if (dist) fxFlecha(f, true, crit, false); else fxGolpe(f, mao, crit);
  let dm = danoArma(f.tags, dist, mao);
  if (crit) dm.total += dm.rolls.reduce((a, x) => a + x, 0);
  /* Ataque furtivo: uma vez por combate. Vale na punhalada pós-esquiva (sempre), contra alvo dormindo e na rodada da surpresa. Um aliado ao lado já não basta: assim a vantagem fica guardada para a apunhalada. */
  if (pc.cls === 'andarilho' && !C.furtivoUsado && ((ex && ex.backstab) || f.dorme > 0 || (C.surp === 'pc' && C.rodada === 1))) {
    const fr = rolar(Math.ceil(pc.nivel / 2) + 'd6');
    dm.total += fr.total; C.furtivoUsado = true;
    dado('Ataque furtivo +' + fr.total);
  }
  if (ex && ex.backstab) { const bs = rolar('1d6'); dm.total += bs.total; dado('Punhalada pelas costas +' + bs.total); }
  danoFoe(f, dm.total, true);
}
/* Com duas armas, uma rolagem de ataque para cada mão no mesmo turno. */
function ataqueCompleto(f) {
  /* duas armas não mágicas: os dois golpes saem em sequência lenta, rápida ou juntos */
  C.dualFx = dualAtivo() && !armaMagica(armaDe('main')) && !armaMagica(armaDe('sec')) ? { atraso: [.45, .14, 0][Math.floor(RFX() * 3)] } : null;
  atacarFoe(f, false, 'main');
  if (!dualAtivo()) return;
  const alvos = vivos();
  if (!alvos.length) return;
  atacarFoe(alvos.includes(f) ? f : alvos[0], false, 'sec');
}
/* Tiro de abertura com arco: ataque furtivo antes da luta, contra inimigos vistos à frente. */
/* Lança arremessada (em combate ou furtivamente no pré-combate): sai da mão, cai com o alvo e pode ser recuperada. */
function arremessarLanca(alvo, furtivo) {
  const pc = S.pc, eqOld = pc.eq.arma, duasOld = pc.eq.duasMaos;
  if (eqOld !== 'lanca') { pc.eq.arma = 'lanca'; pc.eq.duasMaos = false; }   // saca a lança da mochila só para o arremesso
  const b = bonusAtk(false, 'main') + (alvo.dorme > 0 ? 4 : 0);
  /* furtivo = vantagem (2d20, vale o maior); no escuro ou preso na teia = desvantagem; as duas se anulam */
  const cego = escuro() || !!C.teiaPc, vant = !!furtivo, duplo = cego !== vant, r1 = d(20), r2 = duplo ? d(20) : r1, r = destinoAtaque(cego ? Math.min(r1, r2) : Math.max(r1, r2), b, alvo.ac, false), t = r + b, crit = r === 20;
  const hit = crit || (r > 1 && t >= alvo.ac);
  say(furtivo ? 'Você ergue a lança e a arremessa de longe em <b>' + esc(alvo.nome) + '</b>, sem ser visto.' : 'Você <b>arremessa a lança</b> em <b>' + esc(alvo.nome) + '</b>.');
  dado((furtivo ? 'Arremesso furtivo' : 'Arremesso') + (duplo ? (cego ? ' (desvantagem)' : ' (vantagem)') : '') + ' d20[' + (duplo ? r1 + ',' + r2 : r) + ']' + sgn(b) + ' = ' + t + ' vs CA ' + alvo.ac + ' → ' + (hit ? '<span class="ok">acerta' + (crit ? ' (crítico!)' : '') + '</span>' : '<span class="no">erra</span>'));
  fxFlecha(alvo, hit, crit, furtivo, { tam: 1.7 });
  let dm = hit ? danoArma(alvo.tags, false, 'main') : null, tot = 0;
  if (hit) { tot = dm.total; if (crit) tot += dm.rolls.reduce((a, x) => a + x, 0); if (furtivo) { tot += rolar('1d6').total; dado('Dano furtivo do arremesso: +1d6'); }
    if (pc.cls === 'andarilho' && !C.furtivoUsado && furtivo) { const fr = rolar(Math.ceil(pc.nivel / 2) + 'd6'); tot += fr.total; C.furtivoUsado = true; dado('Furtivo do Andarilho +' + fr.total); } }
  C.iniLanca = Math.max(0, mod(pc.atr.FOR), mod(pc.atr.DES)); if (C.iniLanca) say('<small>O arremesso lhe dá impulso: <b>+' + C.iniLanca + ' na iniciativa</b> do próximo turno.</small>', 'dim');
  tirarItem('lanca'); if (eqOld !== 'lanca') { pc.eq.arma = eqOld; pc.eq.duasMaos = duasOld; } C.lancas = C.lancas || []; const reg_ = { alvo, acertou: hit, fim: false }; C.lancas.push(reg_);
  say(pc.eq.arma ? '<small>A lança deixa a sua mão' + (pc.inv.includes('lanca') ? ' (' + pc.inv.filter(i => i === 'lanca').length + ' restantes)' : '') + '.</small>' : '<small>A lança deixa a sua mão: você fica <b>sem arma</b> até recuperá-la.</small>', 'dim');
  if (!hit) { say('A lança passa de raspão e crava no chão, atrás do alvo.' + (furtivo ? ' ' + sg('Os inimigos percebem você.', 'O inimigo percebe você.') : ''), 'bad'); if (furtivo) C.surp = null; return 'errou'; }
  danoFoe(alvo, tot, true);
  if (alvo.morto) { if (furtivo) C.surp = 'pc'; say('A lança atravessa o alvo, que cai sem um grito.', 'good'); return 'morto'; }
  say('A lança fica cravada em ' + esc(alvo.nome) + '.', 'dim');
  return 'ferido';
}
function devolverLanca(l, txt) {
  const pc = S.pc; l.fim = true; darItem('lanca', true); say(txt, 'good');
  if (!pc.eq.arma) say(equipar('lanca'));
}
/* Fim da luta: cada lança arremessada é recolhida (1 em 6 se perde de vez); quem foge deixa tudo para trás. */
function devolverLancas(venceu) {
  for (const l of (C && C.lancas) || []) {
    if (l.fim) continue;
    if (!venceu) { l.fim = true; say('Você deixa a <b>lança</b> para trás.', 'bad'); continue; }
    if (d(6) === 1) { l.fim = true; say('A <b>lança</b> está torta e rachada demais: ' + (l.acertou ? 'quebrou no golpe.' : 'sumiu no breu.') + ' Perdida.', 'bad'); continue; }
    devolverLanca(l, 'Você recolhe a <b>lança</b>' + (l.acertou ? ' do corpo caído.' : ' do chão.'));
  }
}
function disparoAbertura() {
  const pc = S.pc, alvo = vivos()[0];
  if (!alvo) return null;
  if (C.o && C.o.abertura === 'lanca') return arremessarLanca(alvo, true);
  const b = bonusAtk(true, 'main') + 4;
  const r = destinoAtaque(escuro() ? Math.min(d(20), d(20)) : d(20), b, alvo.ac, false), t = r + b, crit = r === 20;
  const hit = crit || (r > 1 && t >= alvo.ac);
  say('Você mira de longe em <b>' + esc(alvo.nome) + '</b>, sem ser visto.');
  dado('Disparo furtivo d20[' + r + ']' + sgn(b) + ' = ' + t + ' vs CA ' + alvo.ac + ' → ' + (hit ? '<span class="ok">acerta' + (crit ? ' (crítico!)' : '') + '</span>' : '<span class="no">erra</span>'));
  fxFlecha(alvo, hit, crit, true);
  if (!hit) { say(sg('A flecha erra e os inimigos percebem você.', 'A flecha erra e o inimigo percebe você.'), 'bad'); C.surp = null; return 'errou'; }
  const dm = danoArma(alvo.tags, true, 'main');
  let tot = dm.total + rolar('1d6').total;
  if (crit) tot += dm.rolls.reduce((a, x) => a + x, 0);
  if (pc.cls === 'andarilho' && !C.furtivoUsado) { const fr = rolar(Math.ceil(pc.nivel / 2) + 'd6'); tot += fr.total; C.furtivoUsado = true; dado('Furtivo do Andarilho +' + fr.total); }
  dado('Dano furtivo do arco: +1d6');
  danoFoe(alvo, tot, true);
  if (alvo.morto) { C.surp = 'pc'; say('O alvo cai sem um grito.', 'good'); return 'morto'; }
  return 'ferido';
}
function danoFoe(f, n, doPC) {
  f.hp -= n; f.dorme = 0;
  say('Você causa <b>' + n + '</b> de dano em ' + esc(f.nome) + '.', 'good');
  if (f.hp > 0) interrompeDardo(f);
  if (f.hp <= 0) matar(f);
}
function matar(f, aliado) {
  if (f.m.levanta && !f.levantou) {
    f.levantou = true; f.hp = Math.ceil(f.max / 2);
    say('<b>' + esc(f.nome) + '</b> se levanta de novo, mais furioso.', 'bad');
    return;
  }
  f.morto = true; C.mortos++; C.xp += f.xp; if (f.arco) C.arcoCaiu = true;
  if (C.engol && C.engol.f === f) libertar('O cubo se desfaz em gosma e você cai, liberto.');
  if (f.segura) libertarAl(f.segura, 'O cubo se desfaz em gosma: <b>' + esc(f.segura.nome) + '</b> cai, liberto.');
  if (f.conj) { fimConj(f); limpaRelogio(); fx('conjurar', { fim: true, falhou: true }); }   // abatido durante a conjuração: o dardo se dispersa
  if (!aliado && S.pc.cls === 'guerreiro' && S.pc.usado.folego) { S.pc.usado.folego = false; say('<small>O abate renova o seu fôlego: <b>Segundo Fôlego</b> disponível.</small>', 'good'); }
  say(esc(f.nome) + ' cai.', 'good');
  if ((S.pc.eq.arma === 'beastbane' || S.pc.eq.arma2 === 'beastbane') && f.tags.includes('besta')) {
    S.pc.sede++;
    say('Beastbane vibra na sua mão. <i>Sede da Caça ' + S.pc.sede + '.</i>', 'bad');
    if (S.pc.sede === 5) say('Seus olhos enxergam no escuro. Seu nariz acha sangue a léguas.', 'bad');
  }
}
/* quem nunca teme nem foge: mente primitiva (cubo, enxame, esqueleto...), chefes, mortos-vivos, constructos, limos, espíritos e deuses */
const semMoral = f => !!(f.m.mindless || f.m.boss || (f.tags || []).some(t => ['morto', 'constructo', 'lodo', 'espirito', 'deus'].includes(t)));
function moralCheck() {
  const total = C.foes.length, mortos = C.foes.filter(f => f.morto || f.fugiu).length;
  const gatilho = (!C.moral1 && mortos >= 1) || (!C.moral2 && mortos * 2 >= total && total > 1);
  if (!gatilho) return;
  if (!C.moral1 && mortos >= 1) C.moral1 = true;
  if (!C.moral2 && mortos * 2 >= total && total > 1) C.moral2 = true;
  for (const f of vivos()) {
    if (semMoral(f)) continue;
    const r = d(6) + d(6);
    if (r > f.mor) { f.fugiu = true; say(esc(f.nome) + ' perde a coragem e foge.', 'good'); }
  }
}
/* Curandeiro: precisa de 4 em 1d4 para se concentrar. Cura quem estiver enfraquecido (ou ele mesmo); senão abençoa quem erra em sequência; senão protege com escudo. Sem magia útil, ataca. */
function turnoCurandeiro(c) {
  if (!(c.maxSlots > 0) || c.slots <= 0) return false;
  const pc = S.pc, vivosC = compVivos();
  const al = [{ pc: true, nome: pc.nome, hp: pc.hp, max: pc.maxhp, ben: pc.b.bencao, esc: pc.b.escudo, err: C.pcErros || 0 }].concat(vivosC.map(x => ({ c: x, nome: x.nome, hp: x.hp, max: x.max, ben: x.bencao, esc: x.escudo, err: x.errou || 0 })));
  const fracos = al.filter(a => a.hp > 0 && a.hp * 2 <= a.max).sort((a, b) => a.hp / a.max - b.hp / b.max);
  const errantes = al.filter(a => a.err >= 2 && !(a.ben > 0)).sort((a, b) => b.err - a.err);
  const semEscudo = al.filter(a => !(a.esc > 0)).sort((a, b) => (a.pc ? 0 : a.c === c ? 2 : 1) - (b.pc ? 0 : b.c === c ? 2 : 1));
  let id = null, alvo = null;
  if (fracos.length) { id = 'curar'; alvo = fracos[0]; } else if (errantes.length) { id = 'bencao'; alvo = errantes[0]; } else if (semEscudo.length) { id = 'escudo'; alvo = semEscudo[0]; }
  if (!id) return false;
  const r = d(4);
  dado(esc(c.nome) + ' tenta se concentrar: d4[' + r + '] <small>(precisa de 4)</small> → ' + (r === 4 ? '<span class="ok">firme</span>' : '<span class="no">distraído</span>'));
  if (r !== 4) { say(esc(c.nome) + ' perde a concentração no meio do tumulto e empunha a adaga.', 'dim'); return false; }
  c.slots--;
  const eu = alvo.c === c, quem = alvo.pc ? 'você' : eu ? 'si mesmo' : '<b>' + esc(alvo.nome) + '</b>';
  fx('magia', { id, xr: alvo.pc ? .5 : slotAlvo({ c: alvo.c }), baixo: true });
  if (id === 'curar') { const n = rolar('1d6').total + 1; say(esc(c.nome) + ' reza e <b>cura</b> ' + quem + '.', 'good'); curarAlvo(n, alvo.pc ? 'pc' : alvo.c); }
  else if (id === 'bencao') { if (alvo.pc) pc.b.bencao = 3; else alvo.c.bencao = 3; say(esc(c.nome) + ' abençoa ' + quem + ', que vinha errando (+1 nos ataques).', 'good'); }
  else { if (alvo.pc) pc.b.escudo = 3; else alvo.c.escudo = 3; say(esc(c.nome) + ' ergue um <b>escudo de flores de gelo</b> sobre ' + quem + ' (+4 CA).', 'good'); }
  return true;
}
function turnoCompanheiros() {
  let puxou = false;
  for (const c of compVivos()) {
    if (c.dorme > 0) { c.dorme--; say(esc(c.nome) + (c.dcausa === 'par' ? ' está paralisado.' : ' dorme.'), 'dim'); if (c.dorme <= 0) c.dcausa = null; continue; }
    const cegoAg = c.cego > 0; if (cegoAg) c.cego--;
    if (c.engol) { const r = d(20) + 2; dado(esc(c.nome) + ' se debate dentro do cubo: d20+2 = ' + r + ' vs FOR 16'); if (r >= 16) libertarAl(c, esc(c.nome) + ' se arranca do cubo.'); else say(esc(c.nome) + ' continua preso.', 'bad'); continue; }
    if (C.engol && !puxou) { puxou = true; const r = d(20) + 2, ok_ = r >= 14, ac_ = rolar('1d4').total; dado(esc(c.nome) + ' puxa você para fora: d20+2 = ' + r + ' vs CD 14 → ' + (ok_ ? '<span class="ok">consegue</span>' : '<span class="no">falha</span>')); c.hp -= ac_; say(esc(c.nome) + ' sofre ' + ac_ + ' de ácido no processo.', 'bad'); if (c.hp <= 0) say('<b>' + esc(c.nome) + ' tomba.</b>', 'bad'); else if (ok_) libertar(esc(c.nome) + ' arranca você de dentro do cubo.'); continue; }
    if (c.teia) { const cd = cdEscape({ c }), r = d(20) + 2; dado(esc(c.nome) + ' se debate na teia: d20+2 = ' + r + ' vs CD ' + cd); if (r >= cd) { c.teia = false; say(esc(c.nome) + ' se solta da teia.', 'good'); } else say(esc(c.nome) + ' continua preso.', 'bad'); continue; }
    if (C.teiaPc && !c.curandeiro) { const r = d(20) + (c.atk || 0); dado(esc(c.nome) + ' corta a teia que prende você: d20' + sgn(c.atk || 0) + ' = ' + r + ' vs CA 10'); if (r >= 10) { C.teiaPc.pv -= rolar('1d6').total; if (C.teiaPc.pv <= 0) libertarDaTeia({ pc: true }, esc(c.nome) + ' corta a teia: você está livre.'); else say(esc(c.nome) + ' rasga os fios: restam ' + C.teiaPc.pv + '/' + C.teiaPc.max + ' PV de teia.', 'good'); } else say(esc(c.nome) + ' não consegue cortar a teia.', 'bad'); continue; }
    { const pr = !C.teiaPc && !c.curandeiro ? presosAl().find(x => x !== c && !x.engol) : null;
      if (pr) { const r = d(20) + (c.atk || 0); dado(esc(c.nome) + ' corta a teia de ' + esc(pr.nome) + ': d20' + sgn(c.atk || 0) + ' = ' + r + ' vs CA 10'); if (r >= 10) { const W = pr.teia; W.pv -= rolar('1d6').total; if (W.pv <= 0) libertarDaTeia({ c: pr }, esc(c.nome) + ' corta a teia de <b>' + esc(pr.nome) + '</b>: ele está livre.'); else say(esc(c.nome) + ' rasga os fios de ' + esc(pr.nome) + ': restam ' + W.pv + '/' + W.max + ' PV de teia.', 'good'); } else say(esc(c.nome) + ' não consegue cortar a teia.', 'bad'); continue; } }
    const alvos = visiveis().filter(f => f.alt !== 'teto');
    if (!vivos().length) return;
    if (c.curandeiro && turnoCurandeiro(c)) continue;
    if (!alvos.length) { say(esc(c.nome) + ' não alcança a aranha no teto e espera, de olho nos fios.', 'dim'); continue; }
    const f = pick(alvos), esc_ = escuro(), pen_ = !luzAtiva() && ambiente().penumbra;
    const ra = d(20), rb = esc_ ? d(20) : ra, r = Math.min(ra, rb);
    if (esc_) say('<small>' + esc(c.nome) + ' ataca às cegas (desvantagem): d20[' + ra + ',' + rb + '].</small>');
    const t = r + c.atk + (c.bencao > 0 ? 1 : 0) - (pen_ ? 2 : 0) - (tochaAl(c) > 0 ? PENAL_LUZ_ALIADO : 0) - (cegoAg ? 2 : 0);
    if (r === 20 || (r > 1 && t >= f.ac)) {
      const rl = rolar(c.dmg); let dm = rl.total;
      if (r === 20) dm += rl.rolls.reduce((a, x) => a + x, 0);
      if (tochaAl(c) > 0) dm = Math.max(1, dm - PENAL_DANO_LUZ_ALIADO);
      fxGolpeDe(f, armaAliado(c), 'main', r === 20, true);
      f.hp -= dm; f.dorme = 0; if (f.hp > 0) interrompeDardo(f);
      c.errou = 0; say(esc(c.nome) + ' acerta ' + esc(f.nome) + (r === 20 ? ' <span class="ok">(crítico!)</span>' : '') + ' (' + dm + ').');
      if (f.hp <= 0) matar(f, true);
    } else { c.errou = (c.errou || 0) + 1; fxErroDe(f, armaAliado(c), 'main', true); say(esc(c.nome) + ' erra.'); }
  }
}
/* Com escudo equipado dá para bloquear mesmo com uma arma na outra mão; tendo os dois, vale um ou outro. */
function bloqueiaComEscudo(lamina, escudo) { return escudo && (!lamina || d(2) === 1); }
/* ---- Fragmento de Deus Caído: fases, luz que falha, Dardo Dourado e lente gravitacional ---- */
/* regra OSR: quem conjura e leva dano antes de terminar perde a magia (sem teste, sem porcentagem) */
function fimConj(f) { f.conj = false; f.vez = false; if (f.acConj) { f.ac -= 4; f.acConj = false; } }
function interrompeDardo(f) { if (!f.conj) return; fimConj(f); limpaRelogio(); say('O golpe rompe a concentração do Fragmento: o <b>Dardo Dourado se desfaz</b> em fagulhas antes de partir.', 'good'); fx('conjurar', { fim: true, falhou: true }); }
const faseDeus = f => f.hp * 3 > f.max * 2 ? 1 : f.hp * 3 > f.max ? 2 : 3;
function limpaRelogio() { if (C) { clearTimeout(C.relTm); C.relogio = null; } }
/* O jogador tem 2d6 segundos (tempo real) para agir depois que o Dardo é conjurado. Passou disso, perde a vez e o disparo sai. */
function relogioDeus() {
  const cc = C, f = vivos().find(x => x.conj); if (!f) return;
  const ms = (d(6) + d(6)) * 1000; cc.relogio = { ms, ini: 0 };
  const arma = () => {
    if (C !== cc || S.fim || !cc.relogio) return;
    if (typeof logPendente === 'function' && logPendente()) { cc.relTm = setTimeout(arma, 250); if (cc.relTm.unref) cc.relTm.unref(); return; }   // o tempo só corre depois que o log termina de narrar
    cc.relogio.ini = Date.now(); cc.relTm = setTimeout(() => expiraDeus(cc, f), ms); if (cc.relTm.unref) cc.relTm.unref();
    if (typeof render === 'function') try { render(); } catch (e) { /* sem tela */ }
  };
  arma();
}
function expiraDeus(cc, f) {
  if (C !== cc || S.fim || !cc.relogio || !f.conj || f.morto) return;
  cc.relogio = null; opts([]);
  say('Você hesita. <b>O tempo acabou:</b> você perde a vez e o Dardo Dourado dispara.', 'bad');
  deusDardo(f); f.pula = true;
  if (S.fim) return fimJogo();
  fimTurnoPC();
}
function deusDardo(f) {
  const pc = S.pc; fimConj(f);
  const al = pick([{ pc: true }].concat(compVivos().map(c => ({ c }))));   // o dardo também pode mirar um aliado
  const r = rolar('2d6'); let dm = r.total + r.rolls.reduce((a, x) => a + x, 0) + (faseDeus(f) === 3 ? 2 : 0);
  dado('Dardo Dourado: ' + r.total + ' ×2 (crítico) ' + (faseDeus(f) === 3 ? '+2 ' : '') + '= ' + dm + ' <span class="no">· acerto crítico automático</span>');
  say('O <b>Dardo Dourado</b> parte da mão do Fragmento' + (al.pc ? '' : ' e atravessa o campo até <b>' + esc(al.c.nome) + '</b>') + ' e não erra.', 'bad');
  fxTiroInimigo(f, 'dardo', al, true, true, false, false); fx('conjurar', { fim: true });
  if (!al.pc) {
    al.c.hp -= dm; say(esc(al.c.nome) + ' sofre ' + dm + '.', 'bad');
    if (al.c.hp <= 0) say('<b>' + esc(al.c.nome) + ' tomba.</b>', 'bad');
    S.pc.comp = S.pc.comp.filter(c => c.hp > 0); return;
  }
  if (pc.b.defender > 0) { dm = Math.ceil(dm / 2); say('<small>Você se defende e absorve metade do impacto.</small>'); }
  const red = reducaoDano(); if (red > 0) { const bruto = dm; dm = Math.max(1, dm - red); say('<small>A armadura absorve ' + (bruto - dm) + ' de dano.</small>'); }
  sofrer(dm, f.nome);
}
function deusLuz(f) {
  const r = d(6);
  if (r <= 2) {
    dado('Luz Sagrada d6[' + r + ']: <span class="ok">falha</span>');
    say('A Luz Sagrada tenta acender, <b>pisca e falha</b> como uma lâmpada velha. Sem o brilho, o Fragmento fica exposto (CA −2 até o turno dele).', 'good');
    fx('pulsoDivino', { falha: true }); f.ac -= 2; f.acFalha = true;
  } else if (r <= 5) {
    say('A Luz Sagrada estremece... apaga... e <b>acende de uma vez</b>, branca.', 'bad');
    const s = salvaguarda('SAB', 13, 'luz sagrada'); fx('pulsoDivino', { cegou: !s.ok });
    if (!s.ok) { pc_cego(2); }
  } else {
    say('A Luz Sagrada <b>pisca duas vezes</b> e então explode num clarão sem sombra.', 'bad');
    const s = salvaguarda('SAB', 13, 'luz sagrada'); fx('pulsoDivino', { cegou: !s.ok, dupla: true });
    if (!s.ok) pc_cego(3);
  }
}
function pc_cego(n) { S.pc.b.cego = Math.max(S.pc.b.cego || 0, n); say('A luz cega você (-2 em ataques).', 'bad'); }
/* retorna true se o turno inteiro foi gasto numa habilidade especial; false para seguir no corpo a corpo */
function turnoDeus(f) {
  const fase = faseDeus(f);
  if (f.acFalha) { f.ac += 2; f.acFalha = false; }
  if (f.fase !== fase) {
    f.fase = fase;
    if (fase === 2) { say('<b>O Fragmento se ergue.</b> A luz dele começa a falhar e a piscar; a névoa gira em volta, e ele passa a conjurar um <b>Dardo Dourado</b>. Flechas e raios agora podem ser engolidos.', 'bad'); fx('pulsoDivino', { nova: true }); }
    else if (fase === 3) { say('<b>A singularidade se fecha.</b> A luz é puxada para dentro dele. Golpes duplos, dardos mais fortes, e quase tudo que você dispara se curva em direção ao núcleo.', 'bad'); fx('pulsoDivino', { nova: true }); }
  }
  if (f.pula) { f.pula = false; return true; }
  if (f.conj) {
    if (!f.vez) { say('O Dardo Dourado aguarda, <i>carregado</i>, na mão do Fragmento.', 'dim'); return true; }
    deusDardo(f); return true;
  }
  const r = d(6), acao = fase === 1 ? (r <= 4 ? 'corpo' : 'luz') : fase === 2 ? (r <= 2 ? 'corpo' : r === 3 ? 'luz' : 'dardo') : (r === 1 ? 'corpo' : r <= 3 ? 'luz' : 'dardo');
  if (acao === 'corpo') return false;
  if (acao === 'luz') { deusLuz(f); return true; }
  f.conj = true; f.vez = false; f.hpConj = f.hp; f.ac += 4; f.acConj = true; fx('conjurar', { xr: slotFoe(f) });
  say('<b>O Fragmento conjura o Dardo Dourado.</b> Esferas de luz convergem na palma dele: gasta o turno só nisso, mas o disparo <b>acerta crítico automático</b>. Aja <b>logo</b> (você tem 2d6 segundos) ou perde a vez. Enquanto conjura, a luz e a matéria são sugadas para a esfera: <b>CA +4</b> e flechas e raios são engolidos com mais facilidade. Mas qualquer dano que ele sofrer antes do disparo <b>desfaz a magia</b>.', 'bad');
  return true;
}
/* Sono lançado por inimigo (Dama Sombria, Costelas Élficas): em vez de atacar, põe um alvo para dormir por 2 rodadas. Elfos são imunes. */
function sonoInimigo(f) {
  const pc = S.pc, al = pick([{ pc: true }].concat(compVivos().map(c => ({ c }))));
  if (C.rodada - (C.ultSono === undefined ? -9 : C.ultSono) < 4) return false;   // intervalo: o grupo sempre tem rodadas livres entre dois Sonos
  if (al.pc ? C.pcPerde > 0 : al.c.dorme > 0) return false;   // quem já dorme (ou está paralisado) não é alvo: sem sono em sequência
  C.ultSono = C.rodada;
  say(esc(f.nome) + ' <b>lança Sono</b> sobre ' + (al.pc ? 'você' : '<b>' + esc(al.c.nome) + '</b>') + '.', 'bad');
  fx('magia', { id: 'sono', xr: al.pc ? .5 : slotAlvo({ c: al.c }), baixo: true });
  if (al.pc) {
    if (pc.anc === 'elfo') { say('Sangue élfico: você <b>é imune ao sono</b>.', 'good'); return true; }
    const s = salvaguarda('SAB', 13, 'Sono');
    if (!s.ok) { C.pcPerde = 2; C.pcSono = true; C.pcCausa = 'sono'; say('Suas pálpebras pesam e você <b>adormece</b>.', 'bad'); } else say('Você resiste ao sono.', 'good');
  } else { al.c.dorme = 2; say(esc(al.c.nome) + ' adormece.', 'bad'); }
  return true;
}
function turnoInimigos(cont) {
  const pc = S.pc;
  for (const f of vivos()) {
    if (f.dorme > 0) { f.dorme--; say(esc(f.nome) + ' dorme.'); continue; }
    if (f.m.regen && f.hp < f.max) { f.hp = Math.min(f.max, f.hp + f.m.regen); }
    if (f.m.sono && C.rodada - (C.ultSono === undefined ? -9 : C.ultSono) >= 4) { const rs = d(6); dado(esc(f.nome) + ' tenta lançar Sono: d6[' + rs + '] <small>(1–2 lança)</small>'); if (rs <= 2 && sonoInimigo(f)) continue; }
    if (f.id === 'deus_caido') { const r = turnoDeus(f); if (S.fim) return; if (r) continue; }
    if (f.m.engolfa && C.engol && C.engol.f === f) { digerir(f); if (S.fim) return; continue; }
    if (f.m.gel) { const rg = turnoCubo(f); if (S.fim) return; if (rg) continue; }
    if (f.m.aranha) { const ra = turnoAranha(f); if (S.fim) return; if (ra) continue; }
    const nAtq = f.m.dupla || (f.id === 'deus_caido' && f.fase === 3) ? 2 : 1;
    for (let k = 0; k < nAtq; k++) {
      if (S.fim) return;
      if (f.morto || f.fugiu) break;
      const alvos = [{ pc: true }].concat(compVivos().map(c => ({ c })));
      const al = f.alvoFix || pick(alvos);
      const alvoAC = al.pc ? ac() : al.c.ac + (al.c.escudo > 0 ? 4 : 0) - acLuzAl(al.c);
      const bEsc = escuro() ? 2 : 0;
      const presaAl = f.m.aranha && (al.pc ? !!C.teiaPc : !!al.c.teia);
      const coup = f.m.aranha && al.pc && !!C.teiaPc && C.pcPerde > 0 && C.pcCausa === 'par';
      if (coup && !compVivos().some(c => !c.teia && !c.dorme)) {
        say('<b>' + esc(f.nome) + '</b> cai sobre você, preso e paralisado, e crava as quelíceras sem pressa. Ninguém pode interrompê-la: <b>ela se alimenta</b>.', 'bad');
        sofrer(9999, 'a Tecelã que se alimentou de você'); return;
      }
      let r = d(20); if (f.vant || presaAl) { const r2 = d(20); dado(esc(f.nome) + ' ataca com vantagem' + (presaAl && !f.vant ? ' (presa na teia)' : '') + ': d20[' + r + ',' + r2 + ']'); r = Math.max(r, r2); }
      if (coup) { r = 20; say('<small><b>Golpe de misericórdia:</b> preso e paralisado, você não se defende. Acerto automático, crítico.</small>', 'bad'); }
      if (al.pc && !coup) r = destinoDefesa(r, r + f.atk + bEsc, alvoAC);
      const t = r + f.atk + bEsc;
      const hit = r === 20 || (r > 1 && t >= alvoAC);
      const defende = al.pc && pc.b.defender > 0;
      const empate = defende && r > 1 && r < 20 && t >= alvoAC - 2 && t < alvoAC;   // o golpe cairia na CA normal mas esbarra na margem do +2 da defesa
      if (al.pc) dado(esc(f.nome) + ' ataca: d20[' + r + ']' + sgn(f.atk) + ' = ' + t + ' vs sua CA ' + alvoAC + ' → ' + (hit ? '<span class="no">acerta' + (r === 20 ? ' (crítico!)' : '') + '</span>' : '<span class="ok">erra</span>'));
      else dado(esc(f.nome) + ' ataca ' + esc(al.c.nome) + ' d20[' + r + ']' + sgn(f.atk) + ' = ' + t + ' vs CA ' + alvoAC + ' → ' + (hit ? '<span class="no">acerta' + (r === 20 ? ' (crítico!)' : '') + '</span>' : '<span class="ok">erra</span>'));
      if (empate) {   // o golpe esbarra na margem do +2 da defesa: apara (FOR) na lâmina ou no escudo, ou esquiva (DES), conforme o atributo maior
        const w = armaDe('main'), lamina = !!(w && !w.dist), escudo = !!(S.pc.eq.escudo && ITENS[S.pc.eq.escudo]), parar = (lamina || escudo) && mod(pc.atr.FOR) >= mod(pc.atr.DES);
        const comEscudo = bloqueiaComEscudo(lamina, escudo);
        if (parar && !comEscudo) { say('Você <b>apara</b> o golpe de ' + esc(f.nome) + ' na lâmina e responde com um <b>contra-ataque</b> (FOR).', 'good'); fx('clash', { faisca: RFX() < .7, baixo: true, xr: .5 }); atacarFoe(f, false, 'main', { contra: true }); }
        else if (parar) { say('Você <b>bloqueia</b> o golpe de ' + esc(f.nome) + ' com o escudo e responde com um <b>contra-ataque</b> (FOR).', 'good'); fx('clash', { faisca: RFX() < .5, baixo: true, xr: .5, escudo: true }); atacarFoe(f, false, 'main', { contra: true }); }
        else { say('Você <b>esquiva</b> de ' + esc(f.nome) + ' e crava um <b>golpe pelas costas</b> (DES).', 'good'); atacarFoe(f, false, 'main', { des: true, backstab: true, contra: true }); }
        continue;
      }
      if (hit && defende && r !== 20) {   // se a defesa não bastou: salvaguarda de esquiva, sempre com o modificador de DES. Crítico natural ignora a CA e também a esquiva
        const cd = Math.min(18, 10 + Math.max(1, t - alvoAC)), s = teste('DES', cd, 0, 'Salvaguarda de esquivar do golpe', 'salva');
        if (s.ok) { say('Sua defesa não bastou, mas você <b>se joga de lado</b> e o golpe passa de raspão.', 'good'); fx('clash', { leve: true, baixo: true, xr: .5, faisca: RFX() < .3 }); continue; }
      }
      if (!hit) { fxErroInimigo(f, al, defende && al.pc ? true : (!al.pc && RFX() < .35)); continue; }   // golpe no ar; a defesa que funcionou às vezes solta faíscas
      let dm = rolar(f.dmg).total;
      if (f.m.investida && C.rodada === 1) dm += 4;
      if (f.furt) { const fu = rolar('1d6').total; dm += fu; say('<small>Bote das sombras: +' + fu + ' de dano furtivo.</small>', 'bad'); }
      if (r === 20) dm *= 2;
      if (al.pc) {
        fxInimigo(f, dm, r === 20, al);
        const red = reducaoDano();
        if (red > 0) { const bruto = dm; dm = Math.max(1, dm - red); say('<small>A armadura absorve ' + (bruto - dm) + ' de dano.</small>'); }
        sofrer(dm, f.nome);
        if (S.fim) return;
        efeitosEspeciais(f, dm);
      } else {
        fxInimigo(f, dm, r === 20, al);
        let venAl = false;
        if (f.m.aranha) { const sv = d(20) + 2 + bonusVenAl(al.c); dado(esc(al.c.nome) + ' resiste ao veneno: d20+' + (2 + bonusVenAl(al.c)) + ' = ' + sv + ' vs CD 12' + (al.c.curandeiro ? ' <small>(Povo-Sapo: +4)</small>' : '')); if (sv < 12) { dm += rolar('1d4').total; venAl = true; if (sv <= 7 && !(al.c.dorme > 0)) { al.c.dorme = d(4); al.c.dcausa = 'par'; } } }
        al.c.hp -= dm;
        if (venAl && al.c.hp > 0) { envenenarAl(al.c, 'aranha'); if (al.c.dcausa === 'par' && al.c.dorme > 0) say('<b>' + esc(al.c.nome) + ' fica paralisado</b> por ' + al.c.dorme + ' rodada(s).', 'bad'); }
        say(esc(al.c.nome) + ' sofre ' + dm + (f.m.aranha ? ' (mordida e veneno)' : '') + '.', 'bad');
        if (f.m.doenca && al.c.hp > 0 && !al.c.doente) { const cdD = f.id === 'ratazana_cripta' ? 11 : 12, svD = d(20) + 2 + bonusVenAl(al.c); dado(esc(al.c.nome) + ' resiste à podridão: d20+' + (2 + bonusVenAl(al.c)) + ' = ' + svD + ' vs CD ' + cdD); if (svD < cdD) { al.c.doente = true; say('<b>' + esc(al.c.nome) + '</b> adoece: uma podridão lenta entra no corpo.', 'bad'); } }
        if (al.c.hp <= 0) { say('<b>' + esc(al.c.nome) + ' tomba.</b>', 'bad'); }
        else if (tochaAl(al.c) > 0) {   // as criaturas que apagam chamas também atacam a luz dos aliados
          const m = f.m, nmL = tipoAl(al.c) === 'lamp' ? 'lamparina' : 'tocha';
          if (m.apagaSempre) apagarLuzAl(al.c, '<b>' + esc(f.nome) + '</b> devora a ' + nmL + ' de ' + esc(al.c.nome) + '.');
          else if (m.apagaluz) { const cdA = m.apagaCD || 12, rA = d(20) + 2; dado('Proteger a chama de ' + esc(al.c.nome) + ' d20+2 = ' + rA + ' vs CD ' + cdA + (rA >= cdA ? ' → <span class="ok">protege</span>' : ' → <span class="no">falha</span>')); if (rA < cdA) apagarLuzAl(al.c, 'A ' + nmL + ' de ' + esc(al.c.nome) + ' se apaga!'); }
        }
      }
    }
  }
  vivos().forEach(x => { x.vant = false; x.furt = false; x.alvoFix = null; });
  S.pc.comp = S.pc.comp.filter(c => c.hp > 0);
  pc.b.defender = 0;
  cont();
}
function efeitosEspeciais(f, dm) {
  const pc = S.pc, m = f.m;
  if (m.engolfa) toqueAcido(f);
  if (m.apagaSempre && (pc.tochaTurnos > 0 || pc.lampTurnos > 0)) apagarLuz('<b>' + esc(f.nome) + '</b> devora a sua chama. Escuridão.');
  else if (m.apagaluz && (pc.tochaTurnos > 0 || pc.lampTurnos > 0)) { const s = salvaguarda('DES', m.apagaCD || 12, 'proteger a chama'); if (!s.ok) apagarLuz('A sua luz se apaga! Escuridão.'); }
  if (m.aranha) venenoAranha(f);
  if (m.olhar) { const s = salvaguarda('CON', 13, 'o olhar'); if (!s.ok) { C.pcPerde = 1; C.pcCausa = 'pedra'; say('Sua carne endurece. Você mal consegue se mexer.', 'bad'); } }
  if (m.sangra) { f.hp = Math.min(f.max, f.hp + Math.max(1, dm || 1)); say('<small>' + esc(f.nome) + ' bebe seu sangue e se cura.</small>', 'bad'); }
  if (m.voz) { const s = salvaguarda('SAB', 14, 'a voz'); if (!s.ok) { pc.b.cego = 2; say('A voz sem boca quebra sua concentração (-2 em ataques).', 'bad'); } }
  if (m.drenaFOR) { const s = salvaguarda('CON', 12, 'drenar força'); if (!s.ok && pc.atr.FOR > 3) { pc.atr.FOR--; say('Sua força diminui (-1 FOR).', 'bad'); } }
  if (m.par) { const s = salvaguarda('SAB', 12, 'paralisia'); if (!s.ok) { C.pcPerde = 1; C.pcCausa = 'par'; say('Garras frias paralisam você.', 'bad'); } }
  if (m.esporos) { const s = salvaguarda('CON', f.luar ? 14 : 12, 'esporos', 'veneno'); if (!s.ok) { pc.b.confuso = 3; say('Esporos nublam sua mente.', 'bad'); envenenar('esporos'); } }
  if (m.beijo) { const s = salvaguarda('SAB', 13, 'o beijo'); if (!s.ok) { if (d(2) === 1) { const n = d(4); say('A Dama escolhe <b>ferir</b>: o beijo drena sua vida.', 'bad'); sofrer(n, 'Dark Kiss'); f.hp = Math.min(f.max, f.hp + n); } else { const n = d(4) + 1; say('A Dama escolhe <b>se curar</b>: o beijo cobra a sua vida máxima.', 'bad'); perderMaxPV(1); f.hp = Math.min(f.max, f.hp + n); say('<small>' + esc(f.nome) + ' recupera ' + n + ' PV.</small>', 'dim'); } } }
  if (m.ferrugem) { const s = salvaguarda('DES', 13, 'ferrugem'); if (!s.ok && !pc.b.ferrugem) { pc.b.ferrugem = 99; say('Sua arma enferruja: <b>-1 de dano até ser consertada numa forja</b>.', 'bad'); } }
  if (m.doenca) { const s = salvaguarda('CON', f.id === 'ratazana_cripta' ? 11 : 12, 'podridão'); if (!s.ok) { pc.doente = true; say('Uma podridão lenta entra em você.', 'bad'); } }
  if (m.luz && f.id !== 'deus_caido') { const s = salvaguarda('SAB', 13, 'luz sagrada'); fx('pulsoDivino', { cegou: !s.ok }); if (!s.ok) { pc.b.cego = 2; say('A luz cega você (-2 em ataques).', 'bad'); } }
  if (f.id === 'rei_sem_nome') { say('A alma dói.', 'bad'); sofrer(1, 'O Rei Sem Nome'); }
  if (f.id === 'espectro_principe') { const s = salvaguarda('CON', 12, 'drenar força'); if (!s.ok && pc.atr.FOR > 3) { pc.atr.FOR--; say('Sua força diminui (-1 FOR).', 'bad'); } }
}

/* ---- ações ---- */
function parlamentar() {
  const vs = vivos();
  if (vs.every(f => f.m.mindless || f.tags.includes('besta'))) { say(sg('Eles não entendem palavras.', 'Ele não entende palavras.'), 'bad'); return fimTurnoPC(); }
  if (pedagioTier(vs) >= 4) { say(sg('Eles não negociam: para eles você é presa, não freguês.', 'Ele não negocia: para ele você é presa, não freguês.'), 'bad'); return fimTurnoPC(); }
  say('Você ergue as mãos e tenta falar.');
  const n = reacao(vs.some(f => f.m.boss) ? -3 : -1);
  if (n === 0) { say(sg('Eles riem. A conversa acaba.', 'Ele ri. A conversa acaba.'), 'bad'); return fimTurnoPC(); }
  if (n === 1) { say(sg('Eles não confiam em você.', 'Ele não confia em você.')); return fimTurnoPC(); }
  if (n === 2) return pedagio(vs);
  if (n === 3) { say(sg('Eles baixam as armas e abrem caminho.', 'Ele baixa a arma e abre caminho.'), 'good'); return paz(false); }
  say(sg('Eles se mostram amigáveis.', 'Ele se mostra amigável.'), 'good');
  say('<i>"' + esc(rumor()) + '"</i>');
  paz(true);
}
/* ---- pedágios: quanto mais forte o grupo, mais caro e mais cruel o preço ----
   Tier 1 (HD 1): ouro. Tier 2 (HD 2-3): ouro mais caro ou um item de valor. Tier 3 (HD 4-5, ou fera no grupo): ouro não interessa;
   pedem um item valioso ou um aliado em sacrifício. Tier 4 (HD 6+ ou chefe): não negociam. A Dama Sombria cobra um beijo. */
function pedagioTier(vs) {
  if (vs.some(f => f.m.boss)) return 4;
  const hd = Math.max(...vs.map(f => f.m.hd || 1));
  return hd >= 6 ? 4 : hd >= 4 ? 3 : hd >= 2 ? 2 : 1;
}
/* Preço em ouro de um pedágio antes da luta: cresce com o DV, o nível e o tier. Chefes cobram caro (x3). */
function precoPedagioPre(vs) {
  const hd = Math.max(...vs.map(f => f.m.hd || 1)), tier = pedagioTier(vs);
  const mult = [0, 1, 1.5, 2, 3][tier];
  return Math.round((8 + 6 * hd + 2 * S.pc.nivel) * vs.length * mult);
}
function itensDeValor() {
  const pc = S.pc, eq = Object.values(pc.eq || {});
  return [...new Set(pc.inv)].filter(id => { const it = ITENS[id]; return it && ['arma', 'armadura', 'escudo', 'artefato', 'tesouro', 'anel'].includes(it.tipo) && (it.val || 0) >= 30 && !(eq.includes(id) && contaItem(id) < 2); })
    .sort((a, b) => ITENS[a].val - ITENS[b].val);
}
function pedagio(vs) {
  const pc = S.pc;
  if (vs.some(f => f.id === 'deus_caido')) { say('O Fragmento de Deus não aceita ouro nem troca: não há preço que a luz dele aceite.', 'bad'); return fimTurnoPC(); }
  if (vs.some(f => f.m.beijo)) return pedagioBeijo(vs);
  const n = vs.length, hd = Math.max(...vs.map(f => f.m.hd || 1));
  let tier = pedagioTier(vs);
  if (vs.some(f => f.tags.includes('besta'))) tier = Math.max(tier, 3);   // feras não ligam para ouro
  const ouro = Math.round((8 + 6 * hd + 2 * pc.nivel) * n * (tier === 2 ? 1.5 : 1));
  const itens = itensDeValor(), aliados = pc.comp.filter(c => c.hp > 0);
  const recusar = B('Recusar', () => { say('Você recusa.'); fimTurnoPC(); });
  const sai = () => { say(sg('Eles recebem o pagamento e se afastam.', 'Ele recebe o pagamento e se afasta.')); paz(false); };
  let tipo = 'ouro';
  if (tier === 2 && itens.length && d(2) === 1) tipo = 'item';
  if (tier === 3) tipo = itens.length && (!aliados.length || d(2) === 1) ? 'item' : aliados.length ? 'aliado' : 'nada';
  if (tipo === 'nada') { say(sg('Eles olham sua bolsa e seu grupo, e nada ali lhes interessa. A conversa acaba.', 'Ele olha sua bolsa e seu grupo, e nada ali lhe interessa. A conversa acaba.'), 'bad'); return fimTurnoPC(); }
  if (tipo === 'ouro') {
    say(sg('Eles querem', 'Ele quer') + ' um pedágio: <b>' + ouro + ' po</b>.');
    return opts([B('Pagar ' + ouro + ' po', () => { if (pc.po >= ouro) { pc.po -= ouro; sai(); } else { say('Você não tem tanto.', 'bad'); fimTurnoPC(); } }), recusar]);
  }
  if (tipo === 'item') {
    const id = tier >= 3 ? itens[itens.length - 1] : itens[0], it = ITENS[id];
    say(tier >= 3 ? sg('Eles ignoram o ouro e apontam', 'Ele ignora o ouro e aponta') + ' para <b>' + esc(it.nome) + '</b> na sua mochila.' : sg('Eles querem algo melhor que moedas:', 'Ele quer algo melhor que moedas:') + ' <b>' + esc(it.nome) + '</b>, da sua mochila.');
    return opts([B('Entregar ' + esc(it.nome) + ' <small>vale ' + it.val + ' po</small>', () => { tirarItem(id); say('Você entrega <b>' + esc(it.nome) + '</b>.', 'bad'); sai(); }), recusar]);
  }
  const a = aliados[aliados.length - 1];
  say(sg('Eles não querem', 'Ele não quer') + ' ouro nem bugigangas: querem <b>' + esc(a.nome) + '</b>, como sacrifício.');
  opts([B('Entregar ' + esc(a.nome) + ' <small>não volta</small>', () => { pc.comp.splice(pc.comp.indexOf(a), 1); say('<b>' + esc(a.nome) + '</b> é levado para a escuridão. Você não olha para trás.', 'bad'); sai(); }), recusar]);
}
function pedagioBeijo(vs) {
  const pc = S.pc;
  /* Ela oferece um único beijo, sorteado na hora (e mantido se o menu for redesenhado). Cada tipo traz ganho e risco próprios. Sem ferida a curar, o beijo é sempre o que fere. */
  const f0 = vs[0];
  if (!f0.beijoTipo) f0.beijoTipo = (pc.hp < pc.maxhp && pc.maxhp > 2 && d(2) === 1) ? 'cura' : 'fere';
  say('A <b>Dama Sombria</b> sorri com a boca fria. Ela não quer ouro: quer <b>um beijo</b>, e a energia vital que vem com ele.');
  const fecha = (cd, risco) => {
    if (S.fim) return fimJogo();
    const s = salvaguarda('SAB', cd, 'vontade');
    if (!s.ok) {
      if (pc.atr.SAB > 3) { pc.atr.SAB--; say('Sua vontade racha (-1 SAB).', 'bad'); }
      if (d(6) <= risco) {
        say('<b>Você sorri. Já não é você quem decide.</b> Seus passos seguem a Dama escuridão adentro.', 'bad');
        S.fim = { tipo: 'beijo', causa: 'perdeu a vontade para a Dama Sombria' };
        registrarLegado('perdeu a vontade para a Dama Sombria');
        return fimJogo();
      }
    }
    say('Ela se afasta, saciada, e abre caminho.');
    paz(false);
  };
  const o = [];
  if (f0.beijoTipo === 'cura') {
    say('<small>Ela repara nas suas feridas e oferece <b>um beijo que cura</b>: as feridas se fecham, mas o preço sai da raiz da sua vida.</small>');
    o.push(B('Aceitar o beijo que cura <small>cura todos os PV · −2 PV máximos para sempre · vontade CD 14, risco 3 em 6 de se perder</small>', () => {
      say('Os lábios dela são gelo, mas as feridas se fecham. O preço sai da raiz da sua vida.', 'bad');
      curar(pc.maxhp); perderMaxPV(2);
      fecha(14, 3);
    }));
  } else {
    say('<small>Ela oferece <b>um beijo que fere</b>: tira o calor do seu corpo, mas só isso. A vontade é o risco menor.</small>');
    o.push(B('Aceitar o beijo que fere <small>2d6 PV · vontade CD 13, risco 2 em 6 de se perder</small>', () => {
      say('Os lábios dela são gelo. Algo em você escorre para dentro dela.', 'bad');
      sofrer(rolar('2d6').total, 'beijo da Dama Sombria');
      fecha(13, 2);
    }));
  }
  o.push(B('Recusar', () => { say('Você recusa. Ela inclina a cabeça, sem pressa.'); fimTurnoPC(); }));
  opts(o);
}
function paz(amigavel) {
  C.xp += amigavel ? Math.floor(vivos().reduce((a, f) => a + f.xp, 0) / 2) : 0;
  for (const f of vivos()) f.amigo = true;
  C.paz = true;
  vitoria();
}
/* ninguém é deixado para trás: aliado preso na teia ou engolfado impede a fuga */
const presosFuga = () => compVivos().filter(x => x.teia || x.engol);
function fugir() {
  const bl = presosFuga();
  if (bl.length) { say('Você não abandona ' + bl.map(x => '<b>' + esc(x.nome) + '</b>').join(', ') + (bl.length > 1 ? ', presos' : ', preso') + ' ou engolfado' + (bl.length > 1 ? 's' : '') + ': <b>a fuga está bloqueada</b>. Solte-' + (bl.length > 1 ? 'os' : 'o') + ' ou vença a luta.', 'bad'); return menuCombate(); }
  limpaRelogio();
  const n = vivos().length;
  /* tecelãs e cubos: quem está paralisado ou dormindo fica para trás e perseguir quem foge é fácil: +2 de CD por membro incapacitado (presos e engolfados bloqueiam a fuga) */
  const presosG = (C.foes.some(f => f.m && (f.m.aranha || f.m.gel))) ? compVivos().filter(x => x.dorme > 0).length + (C.pcPerde > 0 ? 1 : 0) : 0;
  if (presosG) say('<small>Há ' + presosG + (presosG > 1 ? ' do grupo presos, paralisados ou engolfados' : ' do grupo preso, paralisado ou engolfado') + ': a fuga fica mais difícil (+' + presosG * 2 + ' de CD).</small>', 'bad');
  const r = teste('DES', 10 + n + presosG * 2, 0, 'Fuga', 'furtivo');
  if (r.ok) {
    say('Você escapa.', 'good'); devolverLancas(false);
    /* O Rei Sem Nome tem o seu próprio rastro (perseguidor da masmorra): não entra na fuga comum. */
    const resto = vivos().filter(x => x.id !== 'rei_sem_nome');
    S.f.fuga = resto.length ? { chave: chaveLugar(S.reg, S.loc), turno: S.tempo.turno, espera: 0, foes: resto.map(x => ({ id: x.id, hp: x.hp, nome: x.nome })) } : null;
    if (resto.length) say('<small>' + (resto.length === 1 ? 'O inimigo continua por perto' : 'Os inimigos continuam por perto') + ': não descanse nem demore aqui.</small>');
    const f = C.o.onFlee;
    C = null; S.pc.b.escudo = S.pc.b.bencao = 0; S.pc.comp.forEach(c => { c.escudo = 0; c.bencao = 0; c.errou = 0; c.dorme = 0; c.cego = 0; c.dcausa = null; });
    if (f) return f();
    return avancar(1, menu);
  }
  say(sg('Eles cortam seu caminho.', 'Ele corta seu caminho.'), 'bad');
  fimTurnoPC();
}
function vitoria() {
  limpaRelogio();
  const o = C.o, pc = S.pc;
  curaElfo(); devolverLancas(true); if (typeof recolherTocosCena === 'function') recolherTocosCena();
  const paz = C.paz;
  if (!paz) say('<b>Vitória.</b>', 'good');
  { const n = 1 + compVivos().length, bruto = C.xp, parte = bruto > 0 ? Math.max(1, Math.floor(bruto / n)) : 0;
    if (n > 1 && bruto > 0) say('<small>O XP do combate (' + bruto + ') é dividido entre ' + n + ': ' + parte + ' para cada.</small>');
    ganharXP(parte); darXPAliados(parte); }
  /* Moedas só caem de quem carrega moedas (humanoides e mortos com pertences), nunca de bestas ou constructos,
     e nunca em encontros aleatórios (loot: false). Vão direto para as moedas, em quantidade pequena. */
  let moedas = 0;
  if (!paz && o.loot !== false) for (const f of C.foes) {
    const t = f.m.tesouro || 0;
    if (!f.morto || t <= 0 || f.tags.includes('besta') || f.tags.includes('constructo')) continue;
    moedas += Math.floor(t * (0.25 + Math.random() * 0.5));
  }
  if (!paz) for (const f of C.foes) if (f.m.gel && f.morto) {
    const t = f.flut;
    if (t === 1) { const po = d(6) * 10; pc.po += po; say('Do corpo desfeito do cubo: <b>' + po + ' po</b>.', 'good'); }
    else if (t === 2) { const id = pick(['espada_longa', 'espada_curta', 'maca', 'escudo']); darItem(id, true); say('Do corpo desfeito do cubo: <b>' + esc(ITENS[id].nome) + '</b>, intacto.', 'good'); }
    else if (t === 3) { darItem('anel_ouro_osso', true); say('Do corpo desfeito do cubo: <b>um anel de ouro</b> (40 po).', 'good'); }
    else if (t === 4) { darItem('chave_ferro', true); say('Do corpo desfeito do cubo: <b>uma chave de ferro</b>.', 'good'); }
  }
  if (C.arcoCaiu && !paz) { darItem('arco_curto', true); say('Entre os caídos, um <b>arco curto</b> ainda inteiro. Você o recolhe.', 'good'); }
  if (moedas) { pc.po += moedas; say('Nos bolsos dos caídos: <b>' + moedas + ' po</b>.', 'good'); }
  if (!paz) {
    if (o.tesouro) { pc.tesouro += o.tesouro; say('O tesouro do covil: <b>' + o.tesouro + ' po</b>.', 'good'); }
    if (Array.isArray(o.loot)) for (const id of o.loot) darItem(id);
    else if (o.loot === true) darLoot(o.tier || reg().tier);
  }
  if (o.flag) S.f[o.flag] = true;
  if (escudoAtivo() && escudoAtivo().cura && !paz) { const c = d(4); curar(c, true); say('O escudo floresce e cura ' + c + ' PV.', 'good'); }
  for (const k of ['escudo', 'bencao', 'confuso', 'cego', 'defender']) pc.b[k] = 0;
  pc.comp.forEach(c => { c.escudo = 0; c.bencao = 0; c.errou = 0; c.dorme = 0; c.cego = 0; c.dcausa = null; });
  const w = o.onWin;
  C = null;
  if (w) w(); else menu();
}

/* ---- magia e habilidades ---- */
function gastarSlot() {
  const pc = S.pc;
  if (pc.slots <= 0) { say('Você não tem espaços de magia.', 'bad'); return false; }
  pc.slots--; return true;
}
function menuMagiaCombate() {
  const pc = S.pc, o = [];
  for (const id of pc.spells) { const m = MAGIAS[id]; if (!m.combate) continue; o.push(B('<b>' + m.nome + '</b> <small>' + m.desc + '</small>', () => lancar(id, true), 'mag')); }
  habilidades(o, true);
  o.push(B('Voltar', menuCombate));
  if (o.length === 1) say('Você não tem magias ou habilidades úteis agora.');
  opts(o);
}
function escolherAlvo(fn) {
  const vs = visiveis();
  if (!vs.length) { say('Você não vê nenhum alvo.', 'bad'); return menuMagiaCombate(); }
  if (vs.length === 1) return fn(vs[0]);
  opts(vs.map(f => B(esc(f.nome) + ' <small>' + f.hp + '/' + f.max + '</small>', () => fn(f))).concat([B('Voltar', menuMagiaCombate)]));
}
function lancar(id, emCombate, gratis) {
  const fxm = (alvo, baixo) => fx('magia', { id, xr: alvo && alvo.m ? slotFoe(alvo) : alvo && alvo.nome ? slotAlvo({ c: alvo }) : .5, baixo: baixo !== false });   // a animação só toca depois de escolhido o alvo
  const pc = S.pc, m = MAGIAS[id];
  const fim = () => { if (emCombate) fimTurnoPC(); else { ui(); } };
  if (!gratis && pc.slots <= 0) { say('Sem espaços de magia.', 'bad'); return emCombate ? menuMagiaCombate() : ui(); }
  if (id === 'runas' && escuro()) { say('As runas não se leem no escuro. Acenda uma luz.', 'bad'); return emCombate ? menuMagiaCombate() : ui(); }
  if (!emCombate && (id === 'dardo' || id === 'sono')) { say('Não há alvos agora.'); return ui(); }
  if (!emCombate && id === 'charme') { if (!gratis) gastarSlot(); S.f.charme = true; say('Você sussurra o encanto. Na próxima conversa, +4 na reação.', 'good'); return ui(); }
  if (id === 'dardo') return escolherAlvo(f => { if (!gratis) gastarSlot(); if (f.id === 'deus_caido' && faseDeus(f) >= 2 && d(6) <= (f.conj ? 4 : 3)) { fx('flecha', { magico: true, gelo: true, cor: [150, 225, 255], acerto: false, lente: true, xr: slotFoe(f), tam: 1.1 }); say('O raio de gelo é <b>capturado e esticado</b> pela lente gravitacional do Fragmento: nenhum dano.', 'bad'); return fim(); } fx('flecha', { magico: true, gelo: true, cor: [150, 225, 255], acerto: true, xr: slotFoe(f), tam: 1.1 }); if (f.m.imuneFrio) { say('O raio de gelo <b>é absorvido</b> pela gelatina fria: nenhum dano.', 'bad'); return fim(); } const pm = poderMagico(), dm = rolar('1d6').total + pc.nivel + pm.dano; say('Um raio de gelo atinge ' + esc(f.nome) + (pm.dano ? ' <small>(foco +' + pm.dano + ')</small>' : '') + '.'); danoFoe(f, dm); fim(); });
  if (id === 'sono') {
    if (!gratis) gastarSlot(); fxm(null, false);
    const pmS = poderMagico().sono; let orc = rolar('2d8').total + pc.nivel + pmS * 2;
    dado('Sono: orçamento de ' + orc + ' DV');
    for (const f of visiveis().sort((a, b) => a.m.hd - b.m.hd)) {
      if (f.m.hd <= pc.nivel + 1 + pmS && !f.m.mindless && !f.tags.includes('morto') && !f.tags.includes('constructo') && f.m.hd <= orc) { f.dorme = 3; orc -= f.m.hd; say(esc(f.nome) + ' adormece.', 'good'); }
    }
    return fim();
  }
  if (id === 'charme') return escolherAlvo(f => {
    if (!gratis) gastarSlot(); fxm(f, false);
    if (!f.tags.includes('humanoide') || f.m.mindless) { say('Isso não pode ser encantado.', 'bad'); return fim(); }
    const r = d(20) + f.m.hd;
    if (r < 12 + poderMagico().charme + Math.max(0, mod(Math.max(pc.atr.INT, pc.atr.CAR)))) { f.amigo = true; say(esc(f.nome) + ' olha para você como um velho amigo.', 'good'); C.xp += Math.floor(f.xp / 2); }
    else say(esc(f.nome) + ' resiste ao encanto.', 'bad');
    fim();
  });
  if (id === 'curar' && pc.comp.some(x => x.hp > 0) ) {
    return escolherAlvoCura('Lançar Cura', a => { fxm(a === 'pc' ? null : a); lancarCura(a, emCombate, gratis); }, () => { if (emCombate) menuMagiaCombate(); else menuFora(); });
  }
  if (id === 'escudo' && pc.comp.some(x => x.hp > 0)) {
    return escolherAlvoCura('Lançar Shield of Spring', a => {
      if (!gratis && !gastarSlot()) return emCombate ? menuMagiaCombate() : menuFora();
      fxm(a === 'pc' ? null : a);
      if (a === 'pc') { pc.b.escudo = 3; say('Uma casca de flores de gelo cobre você (+4 CA).', 'good'); }
      else { a.escudo = 3; say('Uma casca de flores de gelo cobre <b>' + esc(a.nome) + '</b> (+4 CA).', 'good'); }
      fim();
    }, () => { if (emCombate) menuMagiaCombate(); else menuFora(); });
  }
  if (id === 'bencao' && pc.comp.some(x => x.hp > 0)) {
    return escolherAlvoCura('Lançar Bênção', a => {
      if (!gratis && !gastarSlot()) return emCombate ? menuMagiaCombate() : menuFora();
      fxm(a === 'pc' ? null : a);
      if (a === 'pc') { pc.b.bencao = 3; say('Uma bênção morna desce sobre você (+1 em ataques e salvaguardas).', 'good'); }
      else { a.bencao = 3; say('Uma bênção morna desce sobre <b>' + esc(a.nome) + '</b> (+1 nos ataques).', 'good'); }
      fim();
    }, () => { if (emCombate) menuMagiaCombate(); else menuFora(); });
  }
  if (!gratis) gastarSlot();
  fxm(null);
  if (id === 'escudo') { pc.b.escudo = 3; say('Uma casca de flores de gelo cobre você (+4 CA).', 'good'); return fim(); }
  if (id === 'bencao') { pc.b.bencao = 3; say('Uma bênção morna desce sobre você.', 'good'); return fim(); }
  if (id === 'curar') { curarAlvo(rolar('1d6').total + pc.nivel + poderMagico().cura, 'pc'); return fim(); }
  if (id === 'luz') { const t = 6 + poderMagico().luz, escuroAntes = escuro(); pc.luzMag = t; say('Uma luz azul se acende no ar. Dura ' + t + ' turnos.', 'good'); if (!emCombate && PRE && reagirLuz(PRE_CTX, escuroAntes)) return; return fim(); }
  if (id === 'runas') { if (lerRunasAgora()) return; return fim(); }
}
function lancarCura(alvo, emCombate, gratis) {
  const pc = S.pc;
  if (!gratis && !gastarSlot()) return emCombate ? menuMagiaCombate() : ui();
  curarAlvo(rolar('1d6').total + pc.nivel + poderMagico().cura, alvo);
  if (emCombate) fimTurnoPC(); else menuFora();
}
/* Expulsar Mortos: 2d6 + nível contra 7 + DV de cada inimigo morto-vivo. Os comuns são desfeitos; os chefes mortos (Rei Sem Nome, Rei Que Vive, Guerreiro Caído) apenas recuam e perdem 2 rodadas. */
function expulsarMortos() {
  const pc = S.pc, mortos = vivos().filter(f => f.tags.includes('morto'));
  if (!mortos.length) { say('Não há mortos aqui. A fé fica guardada.'); return emCombate_menu(); }
  pc.usado.expulsar = true;
  say('Você ergue o símbolo e uma luz de cinzas varre o chão: <b>Expulsar Mortos</b>.', 'good');
  for (const f of mortos) {
    const r = d(6) + d(6) + pc.nivel, cd = 7 + f.m.hd;
    dado('Expulsar ' + esc(f.nome) + ': 2d6+nível = ' + r + ' vs ' + cd);
    if (r < cd) { say(esc(f.nome) + ' resiste à luz.', 'bad'); continue; }
    if (f.m.boss) { f.dorme = 2; say('A luz força ' + esc(f.nome) + ' a recuar. Ele perde 2 rodadas.', 'good'); continue; }
    f.hp = 0; f.levantou = true; matar(f); say('Luz de cinzas desfaz ' + esc(f.nome) + '.', 'good');
  }
  fimTurnoPC();
}
const emCombate_menu = () => (typeof menuCombate === 'function' ? menuCombate() : ui());
function habilidades(o, emCombate) {
  const pc = S.pc;
  if (pc.cls === 'guerreiro' && !pc.usado.folego) o.push(B('<b>Segundo Fôlego</b> <small>cura 1d8+nível</small>', () => { if (pc.usado.folego) { say('Você já usou o Segundo Fôlego. Ele volta com um abate ou um descanso.', 'bad'); return emCombate ? menuCombate() : (PRE ? menuPre(PRE) : menuFora()); } pc.usado.folego = true; curar(rolar('1d8').total + pc.nivel); if (emCombate) fimTurnoPC(); else if (PRE) menuPre(PRE); else menuFora(); }));
  if (pc.cls === 'sacerdote' && !pc.usado.expulsar && emCombate && vivos().some(f => f.tags.includes('morto'))) o.push(B('<b>Expulsar Mortos</b> <small>2d6+nível contra 7+DV de cada morto · chefes só recuam · 1 vez por descanso</small>', () => expulsarMortos()));
  if (temItem('cetro_rei') && !pc.usado.cetro && emCombate) o.push(B('<b>Scepter</b> <small>ordem: um humanoide perde 2 rodadas</small>', () => {
    pc.usado.cetro = true;
    escolherAlvo(f => { if (f.tags.includes('humanoide')) { f.dorme = 2; say('"Ajoelhe." ' + esc(f.nome) + ' hesita.', 'good'); } else say('Nada acontece.', 'bad'); fimTurnoPC(); });
  }));
}
function menuItensCombate() {
  const o = itensUsaveis(true);
  o.push(B('Voltar', menuCombate));
  opts(o);
}
function itensUsaveis(emCombate) {
  const pc = S.pc, o = [], vistos = {};
  for (const id of pc.inv) {
    const it = ITENS[id];
    if (!it.uso || vistos[id] || it.uso === 'grimorio' && emCombate || it.uso === 'ensopado' && (emCombate || C) || it.uso === 'cetro') continue;
    vistos[id] = true;
    o.push(B('<b>' + it.nome + '</b>' + (contaItem(id) > 1 ? ' ×' + contaItem(id) : '') + ' <small>' + it.desc + '</small>', () => { usarItem(id, emCombate); }));
  }
  return o;
}
/* Cura em você ou num aliado vivo. */
function curarAlvo(n, alvo) {
  if (!alvo || alvo === 'pc') { curar(n); return; }
  const antes = alvo.hp;
  alvo.hp = Math.min(alvo.max, alvo.hp + n);
  say(esc(alvo.nome) + ' recupera <b>' + (alvo.hp - antes) + '</b> PV.', 'good');
}
/* Usar item ou magia de cura em aliado fora de combate não pode cancelar um encontro pendente (pré-combate): guarda as opções de origem e as devolve. */
let OPTS_ORIGEM = null, LIVRE_ORIGEM = false;
/* Pré-combate: magias, itens e habilidades sem sair da decisão pendente (não gastam tempo). */
let PRE = null, PRE_OPTS = null;
function opcoesPre() {
  const pc = S.pc, o = [];
  for (const id of pc.spells) { const m = MAGIAS[id]; if (!m.fora) continue; o.push(B('<b>' + m.nome + '</b> <small>' + m.desc + '</small>', () => lancar(id, false), 'mag')); }
  habilidades(o, false);
  for (const b of itensUsaveis(false)) o.push(b);
  return o;
}
function entradaPre(volta) {
  if (!opcoesPre().length) return null;
  return B('Magias, itens e habilidades <small>não gasta tempo</small>', () => menuPre(volta));
}
function menuPre(volta) {
  PRE = volta; PRE_OPTS = null;
  const o = opcoesPre();
  o.push(B('Voltar', () => { PRE = null; PRE_OPTS = null; volta(); }));
  if (o.length === 1) say('Não há nada útil para usar agora.');
  opts(o); PRE_OPTS = OPTS;
}
function voltarOrigem() {
  if (PRE) { OPTS_ORIGEM = null; if (typeof ABA !== 'undefined') ABA = 'jogo'; return menuPre(PRE); }
  if (OPTS_ORIGEM && OPTS_ORIGEM.refazer) { const rf = OPTS_ORIGEM.refazer; OPTS_ORIGEM = null; if (typeof ABA !== 'undefined') ABA = 'jogo'; return rf(); }
  if (OPTS_ORIGEM) { OPTS = OPTS_ORIGEM; LIVRE = LIVRE_ORIGEM; OPTS_ORIGEM = null; if (typeof ABA !== 'undefined') ABA = 'jogo'; return ui(); }
  menu();
}
function escolherAlvoCura(titulo, fn, voltar) {
  const pc = S.pc, vivosAl = pc.comp.filter(c => c.hp > 0);
  if (!vivosAl.length) return fn('pc');
  if (typeof ABA !== 'undefined') ABA = 'jogo';
  const o = [B(titulo + ' em <b>você</b> <small>' + Math.max(0, pc.hp) + '/' + pc.maxhp + ' PV</small>', () => fn('pc'))];
  for (const c of vivosAl) o.push(B(titulo + ' em <b>' + esc(c.nome) + '</b> <small>' + c.hp + '/' + c.max + ' PV</small>', () => fn(c)));
  o.push(B('Cancelar', voltar || (() => { if (C) menuCombate(); else voltarOrigem(); })));
  opts(o);
}
function usarItem(id, emCombate, alvo) {
  const pc = S.pc, it = ITENS[id];
  const gastar = () => tirarItem(id);
  const fim = () => { if (emCombate) fimTurnoPC(); else if (PRE) menuPre(PRE); else if (alvo !== undefined) voltarOrigem(); else if (OPTS && OPTS.refazer) OPTS.refazer(); else ui(); };
  if (!pc.inv.includes(id)) { say('Você já usou isso.', 'bad'); return emCombate ? menuCombate() : fim(); }
  if (it.uso === 'ensopado' && (emCombate || C)) { say('O ensopado está quente demais e pede calma. Só dá para comer fora de combate.', 'bad'); return emCombate ? menuCombate() : fim(); }
  if (it.uso === 'mana' && alvo === undefined) {
    const h = pc.comp.find(c => c.hp > 0 && c.maxSlots > 0 && c.slots < c.maxSlots);
    if (h) {
      if (!emCombate && !C) { OPTS_ORIGEM = OPTS; LIVRE_ORIGEM = LIVRE; }
      if (typeof ABA !== 'undefined') ABA = 'jogo';
      return opts([B('Recarregar <b>' + esc(h.nome) + '</b> <small>' + h.slots + '/' + h.maxSlots + ' espaços</small>', () => usarItem(id, emCombate, h)), B('Usar em <b>você</b>' + (pc.maxSlots > 0 ? ' <small>' + pc.slots + '/' + pc.maxSlots + ' espaços</small>' : ' <small>1d6 PV</small>'), () => usarItem(id, emCombate, 'pc')), B('Cancelar', () => { if (emCombate) menuCombate(); else voltarOrigem(); })]);
    }
  }
  if (it.uso === 'antidoto' && alvo === undefined && pc.comp.some(c => c.hp > 0 && (c.veneno || c.doente))) {
    if (!emCombate && !C) { OPTS_ORIGEM = OPTS; LIVRE_ORIGEM = LIVRE; }
    return escolherAlvoCura('Dar ' + it.nome, a => usarItem(id, emCombate, a));
  }
  if ((it.uso === 'curar' || it.uso === 'ensopado') && alvo === undefined && pc.comp.some(c => c.hp > 0)) {
    if (!emCombate && !C) { OPTS_ORIGEM = OPTS; LIVRE_ORIGEM = LIVRE; }
    return escolherAlvoCura('Usar ' + it.nome, a => usarItem(id, emCombate, a));
  }
  switch (it.uso) {
    case 'curar': gastar(); curarAlvo(rolar('2d6').total, alvo); break;
    case 'ensopado': gastar(); curarAlvo(rolar('1d6').total, alvo); if (!alvo || alvo === 'pc') { pc.b.aquecido = 4; say('O calor do ensopado afasta o frio.'); } break;
    case 'antidoto': if (alvo && alvo !== 'pc') { gastar(); alvo.veneno = null; alvo.cego = 0; alvo.doente = false; say('Você dá o antídoto a <b>' + esc(alvo.nome) + '</b>: o veneno e a doença são <b>curados</b>.', 'good'); break; } gastar(); pc.b.confuso = 0; pc.doente = false; say('Os esporos se dissipam.', 'good'); curarVeneno('O antídoto <b>cura o veneno</b>.'); break;
    case 'cerveja': gastar(); curar(1); pc.b.cerveja = 6; say('Você se sente expansivo.'); break;
    case 'mana':
      if (alvo && alvo.maxSlots) { gastar(); alvo.slots = Math.min(alvo.maxSlots, alvo.slots + 1); say('A luz azul restaura um espaço de magia de <b>' + esc(alvo.nome) + '</b> (' + alvo.slots + '/' + alvo.maxSlots + ').', 'good'); break; }
      gastar();
      if (pc.maxSlots > 0) { pc.slots = Math.min(pc.maxSlots, pc.slots + 1); say('A luz azul restaura um espaço de magia.', 'good'); }
      else curar(rolar('1d6').total);
      break;
    case 'chifre':
      if (!emCombate) { say('O chifre ecoa na distância. Nada responde.'); return ui(); }
      if (pc.usosChifre <= 0) { say('O chifre está rachado. Espere o descanso.', 'bad'); return fim(); }
      pc.usosChifre--; say('O Chifre dos Goblins ruge.', 'good');
      for (const f of vivos()) { if (semMoral(f)) continue; if (d(6) + d(6) > f.mor - 2) { f.fugiu = true; say(esc(f.nome) + ' foge aterrorizado.', 'good'); } }
      break;
    case 'p_sono': if (escuro() || penumbraCega()) { say('Com tão pouca luz você não consegue ler o pergaminho. Acenda uma luz.', 'bad'); return ui(); }
      if (!emCombate) { say('Não há alvos.'); return ui(); } gastar(); return lancar('sono', true, true);
    case 'runas': if (escuro()) { say('As runas não se leem no escuro. Acenda uma luz.', 'bad'); return ui(); } gastar(); if (lerRunasAgora()) return; break;
    case 'grimorio': return lerGrimorio();
    default: return ui();
  }
  fim();
}
function lerGrimorio() {
  const pc = S.pc;
  if (escuro() || penumbraCega()) { say('Com tão pouca luz as letras se perdem. Acenda uma luz para ler.', 'bad'); return ui(); }
  const novos = Object.keys(MAGIAS).filter(k => !pc.spells.includes(k));
  tirarItem('grimorio_perdido');
  if (novos.length) { const s = pick(novos); aprenderMagia(s); say('As páginas se reescrevem na sua mente. Você aprende <b>' + MAGIAS[s].nome + '</b> e ganha <b>1 espaço de magia</b> a mais.', 'good'); }
  else say('Nada novo para aprender.');
  ganharXP(50);
  ui();
}
