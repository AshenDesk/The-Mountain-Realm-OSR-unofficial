/* ===== CENAS: exploração, lugares, armadilhas, tesouros, lojas ===== */
COMPANHEIROS.homem_quebrado = { nome: 'O Homem Quebrado', hp: 14, ac: 13, atk: 4, dmg: '1d10', custo: 0 };

const ROTULO = { lore: 'Lugar', hazard: 'Perigo', combat: 'Combate', boss: 'Chefe', loot: 'Tesouro', key: 'Chave', npc: 'Encontro', haven: 'Refúgio', rest: 'Descanso', shrine: 'Santuário', dungeon: 'Masmorra', portal: 'Portal', forge: 'Forja', finale: 'Final', stairs: 'Escada' };
const DC_NPCS = ['dc_voz', 'dc_viuva', 'dc_cronista', 'dc_pastor', 'dc_afinador'];
const REPETE = ['npc', 'haven', 'rest', 'forge', 'portal', 'stairs'];

/* ---------- navegação ---------- */
/* No Deep Calls o escuro esconde o que há adiante: só se sabe o nome de salas já pisadas, reveladas por runas ou iluminadas. */
/* Lugar atrás de porta ou tranca: nome e texto só aparecem depois de destrancar. */
function lugarTrancado(i) {
  const t = trilhas()[i], ab = (S.f && S.f.abertos) || {}, kp = chaveLugar(S.reg, i);
  return !!((t.porta && !ab[kp + ':porta']) || (t.tranca && !ab[kp + ':tranca']));
}
function nomeVisivel(i) {
  if (lugarTrancado(i)) return false;
  if (S.reg !== 'deepcalls') return true;
  const t = S.dc.salas[i];
  return !t.escura || !!S.visit[chaveLugar(S.reg, i)] || revelado(i) || i === S.loc;
}
function nomeLugar(i) { return nomeVisivel(i) ? trilhas()[i].nome : lugarTrancado(i) ? 'um lugar trancado' : 'uma passagem no escuro'; }
function numeroSala(i) { const t = trilhas()[i]; return S.reg === 'deepcalls' ? (t.ord ? String(t.ord).padStart(2, '0') : '··') : String(i + 1).padStart(2, '0'); }
function vizinhosBrutos() {
  if (S.reg === 'deepcalls') { const t = S.dc.salas[S.loc]; if (t && t.liga) { const l = t.liga.filter(j => !bloqueada(S.loc, j)); for (const j of (t.segredos || [])) if (segredoAchado(S.loc, j) && !bloqueada(S.loc, j)) l.push(j); return l.sort((x, y) => x - y); } }
  const n = trilhas().length, out = new Set();
  if (S.loc > 0) out.add(S.loc - 1);
  if (S.loc < n - 1) out.add(S.loc + 1);
  for (const [a, b] of (reg().links || [])) { if (a === S.loc) out.add(b); if (b === S.loc) out.add(a); }
  return [...out].sort((a, b) => a - b);
}
function vizinhos() {
  const l = vizinhosBrutos();
  return bloqueado() ? l.filter(j => j < S.loc) : l;
}
/* ---------- Ler Runas: revela o que há nas salas ligadas à atual ---------- */
const revelado = i => !!(S.rev && S.rev[chaveLugar(S.reg, i)]);
const TIPO_SANTUARIO = { alianca: 'mesa da Aliança', deuses: 'altar dos primeiros deuses', memoria: 'poça de memórias', morte: 'voz que chama', tumulos: 'túmulos de irmãos', tocha: 'tocha que não apaga', ferrugem: 'estátua de ferrugem' };
const ETAPA = { hazard: 'armadilha', combat: 'combate', loot: 'tesouro', porta: 'porta' };
function detalheLugar(t) {
  const base = detalheBase(t), ex = [];
  if (t.porta) ex.push((FECHOS[t.porta] || FECHOS.madeira).porta.nome);
  if (t.tranca) ex.push('trancado');
  return base + (ex.length ? ' · ' + ex.join(', ') : '');
}
function detalheBase(t) {
  const trapNome = k => (k && ARMADILHAS[k] ? ARMADILHAS[k].nome : 'armadilha desconhecida');
  const foesTxt = () => {
    const m = MONSTROS[(t.foes || [])[0]]; if (!m) return 'inimigos';
    const [a, b] = Array.isArray(t.n) ? t.n : [t.n || 1, t.n || 1];
    return (a === b ? a : a + '-' + b) + '× ' + m.nome + (t.surp ? ' (emboscada possível)' : '');
  };
  const itens = () => (t.items || t.loot || []).map(id => ITENS[id] ? ITENS[id].nome : id);
  switch (t.k) {
    case 'combat': return foesTxt();
    case 'boss': return foesTxt() + (t.bloqueia ? ', bloqueia a passagem' : '');
    case 'hazard': return trapNome(t.trap);
    case 'loot': if (t.bau) return 'baú' + (t.bau.tranca ? ' ' + t.bau.tranca : '') + ' · tesouro de tier ' + (t.tier || 1); return (itens().length ? itens().join(', ') : 'tesouro de tier ' + (t.tier || 1)) + (t.trap ? ' · protegido por ' + trapNome(t.trap) : '') + (t.assombra ? ' · pode estar assombrado' : '') + (t.sino ? ' · um sino que atrai coisas' : '');
    case 'key': return (ITENS[t.item] ? ITENS[t.item].nome : 'uma chave') + (t.trap ? ' · protegida por ' + trapNome(t.trap) : '');
    case 'npc': return NPCS[t.npc] ? NPCS[t.npc].nome : 'alguém';
    case 'dungeon': return 'masmorra de ' + (t.seq || []).length + ' etapas (' + (t.seq || []).map(k => ETAPA[k] || k).join(', ') + ')';
    case 'shrine': return TIPO_SANTUARIO[t.tipo] || 'santuário';
    case 'haven': return 'refúgio' + (t.loja ? ' com loja' : '');
    case 'rest': return 'lugar de descanso';
    case 'forge': return 'forja';
    case 'portal': return 'passagem para o Chamado Profundo';
    case 'stairs': return 'escada';
    case 'finale': return 'o fim da jornada';
    default: return 'nada que ameace';
  }
}
/* Devolve true se o Rei Sem Nome percebeu a magia e o combate começou (quem chamou não deve continuar). A Pedra/magia só se gasta se as runas puderem ser lidas. */
function lerRunasAgora() {
  if (escuro()) { say('As runas não se leem no escuro. Acenda uma luz.', 'bad'); ui(); return false; }
  S.rev = S.rev || {};
  const vz = vizinhosBrutos(), linhas = [], R = S.f.rei;
  const reiPerto = S.reg === 'deepcalls' && !C && reiAtivo() && R.prof === S.dc.prof;
  for (const j of vz) { S.rev[chaveLugar(S.reg, j)] = true; const v = trilhas()[j]; linhas.push('<b>' + esc(v.nome) + '</b> (' + ROTULO[v.k] + (feito(j) ? ', já feito' : '') + '): ' + esc(feito(j) ? 'nada de novo' : detalheLugar(v)) + (reiPerto && R.sala === j ? ' <b class="perigo">· o Rei Sem Nome está aqui, procurando às cegas</b>' : '')); }
  if (!linhas.length) say('As runas não mostram nada além de onde você está.'); else say('Runas brilham e mostram as salas ligadas a esta:<br>' + linhas.join('<br>'), 'good');
  if (reiPerto && R.sala === S.loc) { say('<b>As runas pulsam, e o Rei Sem Nome sente a magia.</b> Ele estava aqui, na mesma sala, e vira o rosto que não tem na sua direção.', 'bad'); reiConfronto(ui, true); return true; }
  return false;
}
function portaisAqui() {
  const out = [];
  if (bloqueado()) return out;
  for (const p of PORTAIS) {
    if (p[0] === S.reg && p[1] === S.loc) out.push({ reg: p[2], loc: p[3], txt: p[4] });
    if (p[2] === S.reg && p[3] === S.loc) out.push({ reg: p[0], loc: p[1], txt: p[4] });
  }
  return out;
}
/* ---------- subir de nível: escolhas pendentes (jogador e aliados) ---------- */
function menuNivel() {
  const pc = S.pc;
  if (typeof ABA !== 'undefined') ABA = 'jogo';
  const volta = () => { if (pendencias() > 0) menuNivel(); else menu(); };
  const o = [];
  if (pc.pend > 0) {
    say('<b>Nível ' + pc.nivel + '</b>: ' + (pc.pend > 1 ? pc.pend + ' melhorias pendentes. ' : '') + 'escolha uma melhoria.');
    o.push(B('Vitalidade <small>+1d' + CLASSES[pc.cls].hd + ' + CON (mín. 1) PV máximos</small>', () => { escolherPV(); volta(); }));
    for (const k of ATR_ESCOLHA) {
      if (pc.atr[k] >= ATR_MAX) continue;
      const v = pc.atr[k], mAntes = mod(v), mDepois = mod(v + 1);
      let nota = 'modificador ' + sgn(mAntes) + (mDepois !== mAntes ? ' → ' + sgn(mDepois) : ' (sem mudança ainda)');
      if (k === 'DES' && (v + 1 === 10 || v + 1 === 15)) nota += ' · +' + (v + 1 >= 15 ? 2 : 1) + ' de ataque';
      else if (k === 'FOR') nota += ' · ajuda a cumprir exigências de armas e armaduras';
      o.push(B(NOME_ATR[k] + ' ' + v + ' → ' + (v + 1) + ' <small>' + nota + '</small>', () => { escolherAtributo(k); volta(); }));
    }
    if (o.length === 1) say('Seus atributos já estão no máximo: só resta vitalidade.');
    return opts(o);
  }
  const c = pc.comp.find(x => (x.pend || 0) > 0);
  say('<b>' + esc(c.nome) + '</b> (nível ' + c.nivel + (c.pend > 1 ? ', ' + c.pend + ' melhorias pendentes' : '') + ') pode melhorar.');
  opts([
    B('Vida <small>+3 ou +4 PV máximos</small>', () => { aliadoPV(c); volta(); }),
    B('Ataque <small>+1 de ataque (agora ' + sgn(c.atk) + ')</small>', () => { aliadoAtk(c); volta(); })
  ]);
}
/* Acender, trocar e apagar luzes no menu da Aventura. */
function opcoesLuz(o, volta, semTempo, ctx) {
  volta = volta || menu;
  { const pc0 = S.pc, k0 = chaveLugar(S.reg, S.loc), ts = (S.f.tocosCena && S.f.tocosCena[k0]) || [];
    if (!C && ts.length && (pc0.tochaTurnos > 0 || pc0.lampTurnos > 0 || algumaTochaAl() || pc0.luzMag > 0)) o.push(B('Recolher ' + (ts.length > 1 ? ts.length + ' tocos largados' : 'o toco largado') + ' aqui <small>à luz da sua chama · ficam guardados · ' + ts.reduce((a_, x) => a_ + x.t, 0) + ' turnos no total</small>', () => { ts.forEach(x => guardarToco(x.tipo, x.t)); delete S.f.tocosCena[k0]; say('Você junta ' + (ts.length > 1 ? 'os ' + ts.length + ' tocos largados' : 'o toco largado') + ' no chão.', 'good'); volta(); })); }
  const pc = S.pc;
  if (reg().luz) return;
  const lampOk = (pc.lampTurnos > 0 || lampLivres() > 0) && pc.oleo > 0;
  const custo = u => { const cl = u === 'tocha' ? clima() : null; if (escuro()) return temItem('pederneira') ? ('INT ou DES CD 12, desvantagem' + (semTempo ? '' : ' · 1 turno se falhar')) : 'sem pederneira, impossível'; if (cl) return 'INT ou DES CD ' + (cl === 'nevasca' ? '15, desvantagem' : '12') + ' (' + cl + ')'; return luzAtiva() || ambiente().fogo || temItem('pederneira') ? 'grátis' : 'sem pederneira, impossível'; };
  const lit = pc.tochaTurnos > 0 ? 'tocha' : pc.lampTurnos > 0 ? 'lamp' : null;
  const troca = lit ? 'Trocar por ' : 'Acender ';
  if (pausaDe('tocha') > 0 && lit !== 'tocha') o.push(B('Reacender o toco da tocha <small>' + pausaDe('tocha') + ' turnos guardados · ' + custo('tocha') + '</small>', () => acenderLuz(volta, false, 'tocha-pausa', semTempo, ctx), 'mov'));
  if (pausaDe('lamp') > 0 && lit !== 'lamp') o.push(B('Reacender a lamparina <small>' + pausaDe('lamp') + ' turnos de óleo guardados · ' + custo('lamp') + '</small>', () => acenderLuz(volta, false, 'lamp-pausa', semTempo, ctx), 'mov'));
  if (pc.tochas > 0) o.push(B(troca + 'uma tocha nova <small>' + pc.tochas + ' na mochila · ' + custo('tocha') + (lit ? ' · a luz atual fica guardada' : '') + '</small>', () => acenderLuz(volta, false, 'tocha-nova', semTempo, ctx), 'mov'));
  if (lampOk) o.push(B(troca + 'a lamparina com óleo novo <small>' + pc.oleo + ' frasco(s) · ' + custo('lamp') + (lit ? ' · a luz atual fica guardada' : '') + '</small>', () => acenderLuz(volta, false, 'lamp-nova', semTempo, ctx), 'mov'));
  if (lit) o.push(B('Apagar ' + (lit === 'tocha' ? 'a tocha' : 'a lamparina') + ' <small>guarda ' + (lit === 'tocha' ? pc.tochaTurnos : pc.lampTurnos) + ' turnos: pausa o consumo, mas deixa o ambiente sem luz</small>', () => { apagarLuz('Você apaga a luz e guarda o resto.'); S.f.escuroAvisado = false; volta(); }));
}
/* Submenu "Luz": tochas, lamparinas, toco guardado e passar a luz a um aliado. Funciona na Aventura e no pré-combate (sem gastar tempo). */
function menuLuz(volta, semTempo, ctx) {
  const o = [];
  opcoesLuz(o, volta, semTempo, ctx);
  opcoesLuzAliado(o, false, volta);
  o.forEach(b => { b.cls = b.cls || 'luz'; });
  if (!o.length) say('Não há nada a fazer com a luz agora: sem tochas, óleo, toco guardado ou luz acesa.');
  o.push(B('Voltar', volta));
  opts(o);
}
/* Entrada do submenu para colocar em qualquer lista de opções; devolve undefined se não houver o que fazer. */
function entradaLuz(volta, semTempo, ctx) {
  if (ctx) PRE_CTX = ctx;
  const pc = S.pc, tmp = [];
  if (reg().luz) return null;
  opcoesLuz(tmp, volta, semTempo, ctx); opcoesLuzAliado(tmp, false, volta);
  if (!tmp.length) return null;
  const aceso = pc.tochaTurnos > 0 ? 'tocha acesa' : pc.lampTurnos > 0 ? 'lamparina acesa' : algumaTochaAl() ? 'luz só com aliados' : escuro() ? 'escuro' : 'sem luz própria';
  return B('Luz <small>' + aceso + (semTempo ? ' · não gasta tempo' : '') + ' · acender, trocar, apagar, passar a um aliado</small>', () => menuLuz(volta, semTempo, ctx), 'luz');
}

/* Fim de combate / troca de cena: as luzes largadas no chão são recolhidas (os tocos ficam guardados) se houver luz no grupo ou no lugar para achá-las. Sem luz, ficam onde caíram, como loot do lugar. */
/* fim de combate: com luz no grupo, no lugar ou ainda acesa no chão, os tocos que ficaram no chão aqui são recolhidos sozinhos; sem luz, só à mão, na exploração */
function recolherTocosCena() {
  const pc = S.pc, k = chaveLugar(S.reg, S.loc), ts = (S.f.tocosCena && S.f.tocosCena[k]) || [];
  if (!ts.length) return;
  const tem = pc.luzMag > 0 || pc.tochaTurnos > 0 || pc.lampTurnos > 0 || algumaTochaAl() || reg().luz || !!ambiente().luz || luzNoChao();
  if (!tem) return;
  ts.forEach(x => guardarToco(x.tipo, x.t)); delete S.f.tocosCena[k];
  say('Com luz para procurar, você <b>recolhe ' + (ts.length > 1 ? 'os ' + ts.length + ' tocos' : 'o toco') + '</b> que ficaram no chão.', 'good');
}
function recolherLuz(chave) {
  const pc = S.pc, l = chaoLuzes();
  if (l.length) {
    const tem = pc.luzMag > 0 || pc.tochaTurnos > 0 || pc.lampTurnos > 0 || algumaTochaAl() || reg().luz || !!ambiente().luz || luzNoChao();
    const n = l.length;
    if (tem) { l.forEach(x => guardarToco(x.tipo, x.t)); say('Você recolhe ' + (n > 1 ? n + ' luzes largadas' : 'a luz largada') + ' no chão: os tocos ficam guardados.'); }
    else { const k = chave || chaveLugar(S.reg, S.loc); S.f.tocosCena = S.f.tocosCena || {}; S.f.tocosCena[k] = (S.f.tocosCena[k] || []).concat(l.map(x => ({ tipo: x.tipo, t: x.t }))); say('<small>Sem luz para procurar, ' + (n > 1 ? 'as ' + n + ' luzes largadas ficam' : 'a luz largada fica') + ' onde caíram. Acenda uma tocha aqui para recolhê-las.</small>', 'bad'); }
    pc.chaoLuzes = [];
  }
  if (pc.luzChao) { pc.luzChao = false; if (pc.tochaTurnos > 0 || pc.lampTurnos > 0) say('Você recolhe a luz do chão.'); } }
function menu() {
  PRE = null; PRE_OPTS = null; DESTINO = null;
  if (S.fim) return fimJogo();
  if (!C) recolherLuz();
  if (!C && pendencias() > 0) return menuNivel();
  checarSede();
  if (S.fim) return fimJogo();
  const t = cur(), tr = trilhas(), o = [];
  for (const i of vizinhos()) {
    const v = tr[i], vis = S.visit[chaveLugar(S.reg, i)], trancada = S.reg === 'deepcalls' && trancaEntre(S.loc, i) && !trancaResolvida(S.loc, i);
    o.push(B('Ir para <b>' + esc(nomeLugar(i)) + '</b> <small>' + (lugarTrancado(i) ? 'fechado' : vis || revelado(i) ? ROTULO[v.k] + (feito(i) ? ' · feito' : '') + (revelado(i) && !feito(i) && !lugarTrancado(i) ? ' · ' + esc(detalheLugar(v)) : '') : 'ainda não visitado') + '</small>', () => viajar(i), 'mov'));
    if (trancada) o[o.length - 1].t = o[o.length - 1].t.replace('</small>', ' · trancada por enigma</small>');
    if (S.reg === 'deepcalls' && (cur().segredos || []).includes(i) && segredoAchado(S.loc, i)) { o[o.length - 1].t = o[o.length - 1].t.replace('</small>', ' · <span class="secx">passagem secreta</span></small>'); o[o.length - 1].cls = 'mov sec'; }
    { const pm = portaEntre(S.loc, i); if (pm && !dcRes()['p:' + chaveAresta(S.loc, i)]) o[o.length - 1].t = o[o.length - 1].t.replace('</small>', ' · ' + FECHOS[pm].porta.nome + ' trancada</small>'); }
  }
  for (const p of portaisAqui()) {
    o.push(B('Atravessar para <b>' + REGIOES[p.reg].nome + '</b> <small>' + esc(p.txt) + '</small>', () => atravessar(p), 'mov'));
  }
  if (S.reg === 'deepcalls' && S.loc === 0) o.push(B('Subir a escada', subirEscada, 'mov'));
  if (REPETE.includes(t.k) && t.k !== 'stairs') o.push(B(t.k === 'npc' ? 'Falar de novo' : t.k === 'haven' ? 'Usar o refúgio' : t.k === 'rest' ? 'Descansar aqui' : t.k === 'portal' ? 'Olhar a escada' : 'Voltar à cena', cena));
  else if (t.k === 'stairs') o.push(B('Olhar a escada', cena));
  else if (!feito() && !['lore'].includes(t.k)) o.push(B('Voltar ao que ficou pendente aqui', cena));
  { const e = entradaLuz(menu, false); if (e) o.push(e); }
  o.push(B('Vasculhar o lugar <small>1 turno</small>', vasculhar));
  o.push(B('Acampar <small>1 ração, risco de visitas</small>', acampar));
  o.push(B('Magia, itens e habilidades', menuFora));
  OPTS = o; LIVRE = true;
  gravar();
  ui();
}
function viajar(i) {
  if (C || !LIVRE) return;
  const tr_ = trancaEntre(S.loc, i);
  const passar = () => {
    const pt = portaEntre(S.loc, i);
    if (pt && !dcRes()['p:' + chaveAresta(S.loc, i)]) { const a = S.loc; return cenaFechada({ tipo: 'porta', mat: pt, id: 'p:' + chaveAresta(a, i) }, () => { dcRes()['p:' + chaveAresta(a, i)] = true; seguirPara(i); }, menu); }
    seguirPara(i);
  };
  if (tr_ && !trancaResolvida(S.loc, i)) return cenaEnigma(tr_, S.loc, i, passar);
  passar();
}
function seguirPara(i) {
  say('Você segue para <b>' + esc(nomeLugar(i)) + '</b>.');
  DESTINO = i;
  /* O tempo passa primeiro: a escuridão que vale é a do momento em que você chega, não a de quando saiu. */
  avancar(1, () => {
    if (escuro()) {
      say(emAberto() ? 'Não há lua nem luz: você avança às cegas pelo descampado, sem ver o chão, rumo a <b>' + esc(nomeLugar(i)) + '</b>.' : 'Está escuro: você tateia a parede, às cegas, até <b>' + esc(nomeLugar(i)) + '</b>.', 'bad');
      const r = teste('DES', 11, 0, 'Andar no escuro');
      if (!r.ok) { const n = d(4); say(emAberto() ? 'Seu pé engata numa raiz e você rola num barranco.' : 'Você tropeça numa pedra solta e bate forte.', 'bad'); sofrer(n, 'queda no escuro'); if (S.fim) return fimJogo(); }
    }
    entrar(i);
  });
}
function atravessar(p) {
  say(esc(p.txt));
  avancar(2, () => { S.reg = p.reg; S.loc = p.loc; entrar(p.loc, true); });
}
function entrar(i, novaRegiao) {
  recolherLuz(chaveLugar(S.reg, S.loc));
  if (S.reg === 'deepcalls' && S.dc && S.dc.salas) S.dc.ant = { prof: S.dc.prof, loc: S.loc };
  S.loc = i; DESTINO = null;
  if (S.f.fuga && S.f.fuga.chave !== chaveLugar(S.reg, i)) S.f.fuga = null;
  recolherLuz();
  const k = chaveLugar(S.reg, i), t = cur();
  if (novaRegiao || !S.visit['r:' + S.reg]) {
    S.visit['r:' + S.reg] = true;
    say('<b>' + esc(reg().nome) + '</b> <small>(' + reg().ano + ')</small>. ' + esc(reg().lore), 'lore');
    if (reg().nota) say('<small>' + esc(reg().nota) + '</small>');
  }
  if (S.reg === 'deepcalls' && t.apaga && !S.visit[k] && (S.pc.tochaTurnos > 0 || S.pc.lampTurnos > 0 || algumaTochaAl())) { const g = luzGrupo(); S.pc.tochaTurnos = 0; S.pc.lampTurnos = 0; apagarLuzesAl(); say('Uma corrente gelada varre a sala e <b>apaga ' + (g.al.length && g.eu ? 'as luzes do grupo' : g.al.length ? 'a luz do grupo' : 'sua luz') + '</b>.', 'bad'); }
  S.visit[k] = true;
  if (S.reg === 'deepcalls' && !t.ord) t.ord = Math.max(0, ...S.dc.salas.map(x => x.ord || 0)) + 1;
  if (lugarTrancado(i)) say('<b class="tr">' + numeroSala(i) + ' · ?</b> <small>O caminho está fechado.</small>', 'titulo');
  else descreverLugar(i);
  if (S.reg === 'deepcalls' && reiCacando() && S.f.rei.prof === S.dc.prof && S.f.rei.sala === i && reiAchar(cena)) return;
  cena();
}
function descreverLugar(i) {
  const t = trilhas()[i];
  say('<b class="tr">' + numeroSala(i) + ' · ' + esc(t.nome) + '</b>', 'titulo');
  say(esc(t.txt), 'lore');
  if (S.reg === 'deepcalls') lerPistasSala();
}
function cena() {
  const t = cur();
  if (!REPETE.includes(t.k) && feito()) { say('Já não há mais nada aqui.'); return menu(); }
  const f = { lore: cenaLore, hazard: cenaHazard, combat: cenaCombate, boss: cenaCombate, loot: cenaLoot, key: cenaChave, npc: cenaNpc, haven: cenaHaven, rest: cenaDescanso, shrine: cenaSantuario, dungeon: cenaDungeon, portal: cenaPortal, forge: cenaForja, finale: cenaFinal, stairs: cenaEscada }[t.k];
  const ab = (S.f.abertos = S.f.abertos || {}), kp = chaveLugar(S.reg, S.loc);
  if (t.porta && !ab[kp + ':porta']) return cenaFechada({ tipo: 'porta', mat: t.porta, nome: t.portaNome, id: kp + ':porta' }, () => { ab[kp + ':porta'] = true; if (!lugarTrancado(S.loc)) descreverLugar(S.loc); cena(); }, menu);
  if (t.tranca && !ab[kp + ':tranca']) return cenaFechada({ tipo: 'bau', mat: t.tranca, nome: t.trancaNome, id: kp + ':tranca' }, () => { ab[kp + ':tranca'] = true; if (!lugarTrancado(S.loc)) descreverLugar(S.loc); cena(); }, menu);
  f(t);
}
function fimCena() { marcar(); menu(); }
function acampar() {
  if (!podeDescansar()) return C ? ui() : menu();
  say('Você monta um acampamento improvisado.');
  avancar(2, () => { descansarNoLocal(false); menu(); });
}
function vasculhar() {
  if (escuro()) { say('Você não enxerga nada. Acenda uma luz antes de vasculhar.', 'bad'); return menu(); }
  if (penumbraCega()) { say('Na penumbra você não distingue o que é espólio e o que é pedra. Acenda uma luz para vasculhar.', 'bad'); return menu(); }
  S.f.vasc = S.f.vasc || {};
  const k = chaveLugar(S.reg, S.loc);
  avancar(1, () => {
    if (S.f.vasc[k]) { say('Você já vasculhou tudo aqui.'); return menu(); }
    S.f.vasc[k] = true;
    const r = teste('INT', 12, 0, 'Procurar', 'percepcao');
    if (r.ok) { const l = rolarLoot(reg().tier); aplicarLoot(l, 'Entre as pedras você acha algo.'); } else say('Nada além de poeira.');
    procurarSegredo();
    menu();
  });
}
function checarSede() {
  const pc = S.pc;
  if (pc.sede >= 10) { S.fim = { tipo: 'besta' }; registrarLegado('virou a besta de Beastbane'); return; }
  if (pc.sede >= 6 && pc.eq.arma === 'beastbane' && S.f['sede' + pc.sede] === undefined) {
    S.f['sede' + pc.sede] = true;
    const s = salvaguarda('SAB', 10 + pc.sede, 'a caçada');
    if (!s.ok && pc.atr.CAR > 3) { pc.atr.CAR--; say('Você rosna sem perceber. Seu rosto já não convence ninguém (-1 CAR).', 'bad'); }
  }
}
function menuFora() {
  if (PRE) return menuPre(PRE);
  const pc = S.pc, o = [];
  for (const id of pc.spells) { const m = MAGIAS[id]; if (!m.fora) continue; o.push(B('<b>' + m.nome + '</b> <small>' + m.desc + '</small>', () => { const antes = OPTS; lancar(id, false); if (OPTS === antes) menuFora(); }, 'mag')); }
  habilidades(o, false);
  for (const b of itensUsaveis(false)) o.push(b);
  o.push(B('Voltar', menu));
  if (o.length === 1) say('Você não tem nada útil para usar agora.');
  o.refazer = menuFora;   // depois de usar um item, a lista é refeita (sem repetir o que acabou)
  opts(o);
}

/* ---------- portas, fechaduras e baús trancados ---------- */
/* f = { tipo: 'porta'|'bau', mat: 'madeira'|'ferro', nome?, dcF?, dcG? }. Força arromba (1 turno, pode machucar); a gazua pede Destreza e quebra a cada falha. */
function cenaFechada(f, aberto, desistir) {
  const m = (FECHOS[f.mat] || FECHOS.madeira)[f.tipo || 'porta'], nome = f.nome || m.nome;
  /* Falhas críticas (1 natural) deixam marcas que ficam: emperrada = só força, com CD +2; entortada = gazua com CD +2. */
  const est = () => { if (!f.id) return (f._e = f._e || {}); S.f.fechos = S.f.fechos || {}; return (S.f.fechos[f.id] = S.f.fechos[f.id] || {}); };
  const dcF = () => (f.dcF || m.for) + (est().emperrada ? 2 : 0), dcG = () => (f.dcG || m.gz) + (est().entortada ? 2 : 0);
  if (escuro()) say('<small>Está escuro: você tateia a fechadura sem ver. Acender uma luz ajudaria.</small>', 'bad');
  say((m.art === 'A' ? 'A ' : 'O ') + '<b>' + esc(nome) + '</b> está ' + (m.art === 'A' ? 'trancada' : 'trancado') + '.' + (f.extra ? ' ' + esc(f.extra) : ''));
  const abrir = (como) => { say(como, 'good'); ganharXP(5); aberto(); };
  /* O estrondo de uma falha crítica pode atrair visita. */
  const estrondo = () => { if (d(6) <= 3) { say('O estrondo ecoa pelas pedras. Algo ouviu.', 'bad'); return aposAnim(() => encontro(menuF), 1000); } menuF(); };
  const menuF = () => {
    const o = [], n = contaItem('gazua'), e = est();
    o.push(B('Forçar com força bruta <small>FOR, CD ' + dcF() + ' · 1 turno' + (e.emperrada ? ' · fechadura emperrada' : '') + (escuro() ? ' · no escuro: desvantagem' : '') + '</small>', () => { if (S.pc.eq && S.pc.eq.arma) fx('forcar', { ferro: f.mat === 'ferro' || f.tipo === 'bau' }); aposAnim(() => avancar(1, () => {   // arma contra a tranca: faíscas primeiro; o tempo (e qualquer encontro) só depois da animação
      const r = teste('FOR', dcF(), 0, 'Forçar ' + nome, 'forcar');
      if (r.ok) return abrir('Com um tranco forte, ' + (m.art === 'A' ? 'a tranca cede.' : 'a tampa cede.'));
      const duro = f.mat === 'ferro' || f.tipo === 'bau';
      if (r.nat === 1) {
        const dm = Math.max(0, Math.min(d(4), S.pc.hp - 1));
        say('<b>Falha crítica.</b> Você escorrega no tranco, ' + (dm ? 'bate forte' : 'quase desmaia') + ' e entorta o ferrolho: a gazua vai ficar mais difícil.', 'bad');
        e.entortada = true; if (dm) sofrer(dm, 'forçar a fechadura'); if (S.fim) return fimJogo();
        return estrondo();
      }
      if (duro) { if (S.pc.hp > 3) { say('A ' + (f.tipo === 'bau' ? 'tampa' : 'porta') + ' não cede, e você machuca o ombro.', 'bad'); sofrer(1, 'forçar a fechadura'); if (S.fim) return fimJogo(); } else say('Não cede. Seu corpo já não aguenta outra investida.', 'bad'); }
      else say('A madeira geme, mas aguenta.', 'bad');
      menuF();
    })); }));
    if (n && !e.emperrada) o.push(B('Destrancar com gazua <small>DES, CD ' + dcG() + ' · quebra se falhar · você tem ' + n + (e.entortada ? ' · ferrolho entortado' : '') + (escuro() ? ' · no escuro: desvantagem' : '') + '</small>', () => avancar(1, () => {
      const r = teste('DES', dcG(), 0, 'Arrombar com gazua', 'gazua');
      if (r.ok) return abrir('A gazua gira, e a tranca estala. Aberta.');
      tirarItem('gazua'); const sobra = contaItem('gazua');
      if (r.nat === 1) {
        say('<b>Falha crítica.</b> A gazua quebra <b>dentro</b> da fechadura e a ponta fica presa: ela emperrou. Só a força bruta resolve agora (CD +2).', 'bad');
        e.emperrada = true; return estrondo();
      }
      say('A gazua <b>quebra</b> na fechadura.' + (sobra ? ' Restam ' + sobra + '.' : ' Era a última.'), 'bad');
      menuF();
    })));
    else if (!n) say('<small>Você não tem gazua. Só resta a força bruta.</small>');
    else say('<small>A fechadura está emperrada: a gazua não entra mais.</small>');
    o.push(B('Deixar para lá', desistir));
    opts(o);
  };
  menuF();
}

/* ---------- armadilhas ---------- */
function armadilha(tipo, cont, ja) {
  const a = ARMADILHAS[tipo];
  const p = ja === undefined ? teste('SAB', 12, 0, 'Perceber', 'armadilha') : { ok: ja };   // ja: percepção já rolada antes (ex.: ao examinar um baú)
  if (p.ok) {
    say('Você percebe: <b>' + a.nome + '</b>.');
    if (a === ARMADILHAS.desabamento) {   // um teto que cai não se desarma: corre-se ou evita-se
      return opts([
        B('Correr pela passagem <small>DES, CD ' + a.dc + ' · se passar, o teto cai pelas suas costas</small>', () => {
          const r = teste('DES', a.dc, 0, 'Correr do desabamento', 'armadilha');
          if (r.ok) { say('Você <b>corre</b> e atravessa antes que o teto ceda.', 'good'); ganharXP(10); desabaPassagem('tras'); cont(); } else { say('Você tropeça no meio da corrida.', 'bad'); disparar(a, cont, 'frente'); }
        }),
        B('Evitar com cuidado <small>+1 turno · escora o teto e passa sem desabar</small>', () => avancar(1, () => { say('Você escora o teto e passa com cuidado.'); cont(); }))
      ]);
    }
    return opts([
      B('Desarmar <small>DES, CD ' + a.dc + '</small>', () => {
        const r = teste('DES', a.dc, 0, 'Desarmar', 'armadilha');
        if (r.ok) { say('Desarmada.', 'good'); ganharXP(10); cont(); } else disparar(a, cont);
      }),
      B('Contornar com cuidado <small>+1 turno</small>', () => avancar(1, () => { say('Você passa com cuidado.'); cont(); }))
    ]);
  }
  say('Você não percebe a tempo.', 'bad');
  disparar(a, cont);
}
function disparar(a, cont, lado) {
  say(esc(a.texto), 'bad');
  if (a.dano === '0') return avancar(2, cont);
  const s = salvaguarda(a.atr, a.dc, a.nome, a.atr === 'CON' || a.veneno ? 'veneno' : '');
  const dm = rolar(a.dano).total;
  sofrer(s.ok ? Math.floor(dm / 2) : dm, a.nome);
  if (S.fim) return fimJogo();
  if (a.veneno && !s.ok) envenenar(a.nome);
  if (a === ARMADILHAS.desabamento) desabaPassagem(lado || (d(2) === 1 ? 'tras' : 'frente'));   // sem aviso, tanto pode cair à frente quanto pelas costas
  cont();
}
/* Desabamento no Chamado Profundo: uma passagem da sala fica soterrada para sempre (de preferência a por onde você veio), sem nunca isolar parte do andar. */
const bloqueada = (a, b) => S.reg === 'deepcalls' && !!S.dc && !!dcRes()['b:' + chaveAresta(a, b)];
function podeSoterrar(a, b) {
  const niv = S.dc.salas, vis = new Set([0]), q = [0];
  while (q.length) { const x = q.pop(); for (const y of niv[x].liga) { if ((x === a && y === b) || (x === b && y === a) || bloqueada(x, y)) continue; if (!vis.has(y)) { vis.add(y); q.push(y); } } }
  return niv.every((t, i) => !t.liga.length || vis.has(i));
}
function desabaPassagem(lado) {
  if (S.reg !== 'deepcalls') return;
  const i = S.loc, t = S.dc.salas[i], ant = S.dc.ant, cands = [];
  const tras = ant && ant.prof === S.dc.prof && t.liga.includes(ant.loc) ? ant.loc : null, outras = embaralhar(t.liga.filter(j => j !== tras));
  if (lado === 'frente') { cands.push(...outras); if (tras !== null) cands.push(tras); } else { if (tras !== null) cands.push(tras); cands.push(...outras); }
  for (const j of cands) {
    if (bloqueada(i, j) || !podeSoterrar(i, j)) continue;
    dcRes()['b:' + chaveAresta(i, j)] = true;
    const atras = j === tras;
    say('<b>O teto desaba ' + (atras ? 'pelas suas costas' : 'à sua frente') + ' e a passagem para ' + esc(nomeLugar(j)) + ' fica soterrada.</b> Não há mais como passar por ali.', 'bad');
    return;
  }
  say('<small>Pedras caem por todo lado, mas nenhuma passagem se fecha de vez.</small>');
}

/* ---------- tesouro ---------- */
function rolarLoot(tier) {
  const out = { itens: [], tes: 0 }, r = d(100);
  if (r <= 35) out.tes = rolar('2d6').total * 5 * tier;
  else if (r <= 50) out.itens.push(pick(['ensopado', 'pocao_cura', 'antidoto', 'tomo_runas', 'pergaminho_sono']));
  else if (r <= 65) out.itens.push(pick(['adaga', 'machado', 'lanca', 'espada_curta', 'espada_longa', 'maca']));
  else if (r <= 75) out.itens.push(pick(['couro', 'escudo', 'cota_malha']));
  else if (r <= 85) out.tes = rolar('2d6').total * 10 * tier;
  else if (r <= 95) { const n = d(3), id = pick(['racao', 'tocha', 'oleo', 'oleo', 'pederneira']); for (let i = 0; i < n; i++) out.itens.push(id); }
  else out.itens.push(pick(['frasco_mana', 'capa_pele', 'pocao_cura']));
  return out;
}
function aplicarLoot(l, intro) {
  if (intro) say(intro);
  if (l.tes) { S.pc.tesouro += l.tes; say('Tesouro estimado: <b>' + l.tes + ' po</b> (gaste num refúgio para virar XP, ou troque por po real).', 'good'); }
  for (const id of l.itens) darItem(id);
  if (!l.tes && !l.itens.length) say('Nada de valor.');
}
function darLoot(tier) { if (d(6) > 3) return say('Nada de útil entre os restos.'); aplicarLoot(rolarLoot(tier), 'Você revista os restos.'); }

function cenaLoot(t) {
  if (t.sp === 'beastbane') return cenaBeastbane(t);
  if (t.bau) return cenaBau(t);
  const saque = () => {
    for (const id of (t.items || [])) darItem(id);
    if (!t.items || d(6) <= 3) aplicarLoot(rolarLoot(t.tier || reg().tier));
    ganharXP(10);
    const fim = () => fimCena();
    if (t.assombra && d(6) <= 3) {
      say('As cinzas se levantam. Esqueletos de oferendas atacam!', 'bad');
      return iniciarCombate(montarInimigos(['esqueleto'], [2, 2]), { tier: 1, onWin: fim, onFlee: () => menu() });
    }
    if (t.sino) {
      return opts([B('Tocar o sino', () => {
        say('O som viaja pelo gelo. ');
        if (d(6) <= 3) { say('Algo responde.', 'bad'); iniciarCombate(montarInimigos(['lobo_gelo'], [2, 3]), { tier: 3, onWin: fim, onFlee: () => menu() }); }
        else { say('<i>"' + esc(rumor()) + '"</i> sussurra o eco.'); fim(); }
      }), B('Deixar o sino em paz', fim)]);
    }
    fim();
  };
  opts([B('Revistar o lugar', () => (t.trap ? armadilha(t.trap, saque) : saque())), B('Deixar para lá', menu)]);
}
/* ---------- baús do Chamado Profundo: comuns, armadilhados ou mímicos ---------- */
function conteudoBau(tier) {
  S.f.bauDado = S.f.bauDado || {};
  const livres = (DC_BAU[tier] || DC_BAU[1]).filter(id => !temItem(id) && !S.f.bauDado[id] && S.pc.eq.arma !== id);
  const l = { itens: [], tes: rolar('2d6').total * 5 * tier + 10 * tier };
  if (livres.length && d(100) <= 55) { const id = pick(livres); S.f.bauDado[id] = true; l.itens.push(id); }
  if (d(100) <= 40) { const n = d(3); for (let i = 0; i < n; i++) l.itens.push('gazua'); }
  if (!l.itens.length) l.itens.push(pick(['pocao_cura', 'antidoto', 'tocha', 'oleo']));
  return l;
}
function cenaBau(t, fim) {
  fim = fim || fimCena;
  const b = t.bau, tier = t.tier || 1, ab = (S.f.abertos = S.f.abertos || {}), kp = chaveLugar(S.reg, S.loc), kb = kp + ':bau';
  const m = FECHOS[b.tranca || 'madeira'].bau, nomeB = b.tranca ? m.nome : 'baú de madeira reforçada';
  S.f.bauVisto = S.f.bauVisto || {};
  const conteudo = () => { aplicarLoot(conteudoBau(tier), 'A tampa se ergue.'); ganharXP(10 * tier); fim(); };
  const mimico = (surp) => {
    const foes = montarInimigos(['mimico_bau'], [1, 1]);
    if (surp === 'pc') say('Você ataca primeiro: o baú ainda finge ser baú.', 'good');
    else say('A tampa se abre com <b>dentes</b>. Era um <b>Baú Faminto</b>!', 'bad');
    iniciarCombate(foes, { tier, loot: false, surp, onWin: () => { say('Entre os restos do mímico há algo que ele guardava.'); conteudo(); }, onFlee: () => menu() });
  };
  const abrir = () => {
    if (b.tipo === 'mimico') return mimico(S.f.bauVisto[kb] === 'mimico' ? 'pc' : 'foe');
    if (b.tipo === 'armadilha') return armadilha(b.trap, conteudo, S.f.bauVisto[kb] === 'armadilha');
    conteudo();
  };
  const destrancar = () => { if (b.tranca && !ab[kb + ':tr']) return cenaFechada({ tipo: 'bau', mat: b.tranca, id: kb }, () => { ab[kb + ':tr'] = true; abrir(); }, menu); abrir(); };
  if (!S.f.bauVisto[kb]) {
    const p = teste('SAB', 12 + (b.tipo === 'mimico' ? 1 : 0), 0, 'Examinar o baú', 'exame');
    S.f.bauVisto[kb] = p.ok && b.tipo !== 'normal' ? b.tipo : 'nada';
    if (p.ok && b.tipo === 'mimico') say('Você nota que a madeira <b>respira</b>: a tampa sobe e desce, bem devagar. Isto não é um baú.', 'good');
    else if (p.ok && b.tipo === 'armadilha') say('Há um fio fino preso à tampa, e uma agulha esperando no fecho.', 'good');
    else say(p.ok ? 'Nada de estranho: é só ' + (m.art === 'O' ? 'um ' : 'um ') + nomeB + '.' : 'Parece um baú comum.');
  }
  const v = S.f.bauVisto[kb];
  if (v === 'mimico') return opts([B('Atacar o Baú Faminto primeiro <small>você ganha a iniciativa</small>', () => mimico('pc')), B('Recuar', menu)]);
  opts([B('Abrir o ' + nomeB + (b.tranca && !ab[kb + ':tr'] ? ' <small>trancado</small>' : ''), destrancar), B('Deixar para lá', menu)]);
}

function cenaBeastbane(t) {
  say('Um baú do tamanho de uma carroça. Cravado com ferro, selado com runas anãs.');
  const abre = () => {
    armadilha('baú', () => {
      say('A tampa cede. Dentro, sobre pele de lobo, repousa uma lâmina de aço escuro. <b>Beastbane.</b>', 'good');
      darItem('beastbane'); ganharXP(150);
      aplicarLoot(rolarLoot(3));
      say('<i>Ela é mais leve do que deveria. E mais quente.</i>');
      S.f.beastbane = true; fimCena();
    });
  };
  cenaFechada({ tipo: 'bau', mat: 'ferro', nome: 'baú anão', dcF: 14, dcG: 14, id: chaveLugar(S.reg, S.loc) + ':beast' }, abre, menu);
}

/* ---------- lugares simples ---------- */
function cenaLore(t) {
  if (t.xp) ganharXP(t.xp);
  if (t.pista) say('<i>"' + esc(rumor()) + '"</i>');
  if (t.forragem) {
    return opts([B('Forragear <small>SAB, CD 12</small>', () => { const r = teste('SAB', 12, 0, 'Forragear', 'percepcao'); if (r.ok) { const n = d(3); S.pc.racoes += n; say('Você colhe comida: +' + n + ' rações.', 'good'); } else say('Nada comestível.'); fimCena(); }), B('Seguir', fimCena)]);
  }
  fimCena();
}
function cenaHazard(t) { armadilha(t.trap || pick(Object.keys(ARMADILHAS)), fimCena); }
function cenaPortal(t) {
  opts([B('Descer ao Chamado Profundo', descerDeepCalls, 'mov'), B('Ainda não', menu)]);
}

function cenaChave(t) {
  const pegar = () => {
    darItem(t.item); S.f[t.flag] = true; ganharXP(50);
    for (const id of (t.loot || [])) darItem(id);
    say('<i>Você tem agora uma das chaves dos Três Selos.</i>');
    fimCena();
  };
  opts([B('Aproximar-se da chave', () => (t.trap ? armadilha(t.trap, pegar) : pegar())), B('Recuar', menu)]);
}

function cenaDungeon(t) {
  const kp = chaveLugar(S.reg, S.loc), prog = (S.f.seqProg = S.f.seqProg || {});
  const n0 = t.seq.length, ret = prog[kp] && prog[kp].length < n0;
  opts([B((ret ? 'Retomar a exploração' : 'Explorar') + ' <small>' + (prog[kp] ? prog[kp].length : n0) + ' etapas</small>', () => rodarSeq((prog[kp] || t.seq).slice(), t, n0 - (prog[kp] ? prog[kp].length : n0) + 1)), B('Evitar', menu)]);
}
function rodarSeq(resto, t, n) {
  const kp = chaveLugar(S.reg, S.loc), prog = (S.f.seqProg = S.f.seqProg || {});
  if (!resto.length) { delete prog[kp]; say('Você termina de explorar.', 'good'); ganharXP(15 * (t.tier || 1)); return fimCena(); }
  const k = resto.shift(), prox = () => { prog[kp] = resto.slice(); rodarSeq(resto, t, n + 1); };
  prog[kp] = [k].concat(resto);   // se você recuar, a masmorra volta a esta etapa
  avancar(1, () => {
    if (k === 'porta') { const mat = t.tier > 1 && n % 2 === 0 ? 'ferro' : 'madeira'; say('Etapa ' + n + ': uma <b>' + FECHOS[mat].porta.nome + '</b> fecha o caminho.'); cenaFechada({ tipo: 'porta', mat, id: kp + ':seq' + n }, prox, () => menu()); }
    else if (k === 'hazard') { say('Etapa ' + n + ': uma passagem estreita.'); armadilha(pick(['poço', 'desabamento', 'dardos', 'runa', 'gas']), prox); }
    else if (k === 'combat') {
      const pool = reg().pool, id = pick(pool.filter(x => MONSTROS[x].hd <= S.pc.nivel + 2).concat(pool[0]));
      const foes = montarInimigos([id], [1, 2 + (t.tier > 2 ? 1 : 0)]);
      say('Etapa ' + n + ': ' + foes.length + '× ' + foes[0].m.nome + ' no caminho.');
      iniciarCombate(foes, { tier: t.tier, loot: true, onWin: prox, onFlee: () => menu() });
    } else { say('Etapa ' + n + ': uma câmara intacta.'); aplicarLoot(rolarLoot(t.tier || 1)); aplicarLoot(rolarLoot(t.tier || 1)); prox(); }
  });
}

/* ---------- combate de lugar ---------- */
function cenaCombate(t) {
  const foes = montarInimigos(t.foes, t.n);
  const m = foes[0].m, chefe = t.k === 'boss' || !!m.boss, rei = foes[0].id === 'rei_sem_nome';
  if (rei && S.f.rei && S.f.rei.coroa) {
    say(S.f.rei.fase === 'dorme' ? '<small>O Rei Sem Nome ainda não notou a falta da Coroa. Por pouco tempo.</small>' : '<small>O trono está vazio. Só restam marcas arrastadas no pó.</small>');
    return menu();
  }
  const chave = chaveLugar(S.reg, S.loc);
  /* Chefes não somem: fugir, esgueirar-se ou pagar não os derrota. Só a vitória marca o lugar como feito. */
  const sobra = () => { if (chefe) { say('<small>' + esc(m.nome) + ' continua aqui' + (t.bloqueia ? ' e bloqueia o caminho adiante' : '') + '.</small>'); return menu(); } fimCena(); };
  const passe = () => { if (chefe && t.bloqueia) { S.f.passe = S.f.passe || {}; S.f.passe[chave] = true; } sobra(); };
  const o = { tier: t.tier || reg().tier, loot: t.loot, tesouro: t.tesouro, flag: t.flag, onWin: fimCena, onFlee: () => { if (chefe) say('Você recua, ferido no orgulho. ' + esc(m.nome) + ' fica onde estava' + (t.bloqueia ? ', ainda bloqueando o caminho' : '') + '.', 'bad'); menu(); } };
  if (chefe) o.parley = false;
  const lutar = (surp) => {
    if (rei && reiDormindo()) { foes[0].dorme = 3; surp = 'pc'; say('O Rei dorme: o seu primeiro golpe o pega desprevenido.', 'good'); }
    S.f.reiSono = null; o.surp = surp; iniciarCombate(foes, o);
  };
  if (t.surp && d(6) <= 2) { say('<b>Emboscada!</b>', 'bad'); return lutar('foe'); }
  /* Obstáculo real: chefes, locais de tier 3+ e bandos de 3+ não deixam recuar. Só furtividade ou combate (ou conversa) abrem o caminho. */
  const obstaculo = S.reg === 'deepcalls' ? true : (t.obstaculo !== undefined ? t.obstaculo : (chefe || (t.tier || 1) >= 3 || foes.length >= 3));
  /* Cubo de Gelatina: percepção antes de tudo. Falhou: o cubo ocupa a passagem, não dá para se esgueirar e avançar é cair na armadilha de engolfamento. */
  let gelCego = false;
  if (foes.some(f => f.m.gel)) {
    const luzBoa = !escuro() && !ambiente().penumbra, cdG = luzBoa ? 10 : 15;
    const s = teste('SAB', cdG, 0, 'Notar o cubo transparente (' + (luzBoa ? 'luz boa' : 'luz fraca') + ')', 'percepcao');
    if (s.ok) { o.cuboVisto = true; say('<small>Você <b>nota o contorno do cubo</b> e o brilho das coisas dentro dele antes de encostar.</small>', 'good'); }
    else { gelCego = true; o.cuboOculto = true; }
  }
  const escolhas = () => {
    const l = [temArco()
      ? B('Disparar de longe <small>tiro furtivo com arco antes da luta</small>', () => { o.abertura = true; lutar(null); }, 'atk')
      : B('Atacar', () => lutar(d(6) <= 2 ? 'pc' : null), 'atk')];
    if (S.pc.inv.includes('lanca')) l.push(B('Arremessar a lança' + (S.pc.inv.filter(i => i === 'lanca').length > 1 ? ' <small>(' + S.pc.inv.filter(i => i === 'lanca').length + ' lanças)</small>' : '') + ' <small>ataque furtivo de longe antes da luta</small>', () => { o.abertura = 'lanca'; lutar(null); }, 'atk'));
    if (!m.mindless && !m.tags.includes('besta') && S.reg !== 'deepcalls' && m.id !== 'deus_caido' && !foes.some(f => f.id === 'deus_caido')) l.push(B('Negociar', () => {
      const n = reacao(m.boss ? -3 : t.parley ? 1 : 0);
      if (n >= 3) { say(foes.length === 1 ? 'Ele te deixa passar.' : 'Eles te deixam passar.', 'good'); if (n === 4) say('<i>"' + esc(rumor()) + '"</i>'); return passe(); }
      if (n === 2) { const preco = precoPedagioPre(foes); say((foes.length === 1 ? 'Ele quer' : 'Eles querem') + ' <b>' + preco + ' po</b> para deixar você passar.'); return opts([B('Pagar ' + preco + ' po', () => { if (S.pc.po >= preco) { S.pc.po -= preco; say(foes.length === 1 ? 'Ele se afasta.' : 'Eles se afastam.'); passe(); } else { say('Sem moedas.', 'bad'); lutar(null); } }), B('Lutar', () => lutar(null))]); }
      say('A conversa fracassa.', 'bad'); lutar(null);
    }));
    /* Chefe que bloqueia o caminho não se esgueira: ele fica de pé onde a passagem estreita. */
    if (!(chefe && t.bloqueia) && !gelCego) l.push(B('Esgueirar-se <small>furtivo, CD ' + (11 + foes.length) + '</small>', () => { const r = teste('DES', 11 + foes.length, 0, 'Esgueirar-se', 'furtivo'); if (r.ok) { say('Você passa sem ser visto.', 'good'); sobra(); } else { say(foes.length === 1 ? 'Ele ouve você.' : 'Eles ouvem você.', 'bad'); lutar('foe'); } }));
    if (!obstaculo) l.push(B('Recuar', menu));
    if (rei) l.push(B('Roubar a Coroa <small>DES/furtividade CD ' + cdCoroa(foes[0]) + (reiDormindo() ? ' · ele dorme' : ' · ele está desperto: mais difícil') + '</small>', () => roubarCoroaPre(foes[0], lutar), 'atk'));
    { const volta = rei ? () => escolhas() : () => opts(l), e = entradaLuz(volta, true, { o, foes }); if (e) l.push(e); const e2 = entradaPre(volta); if (e2) l.push(e2); }
    opts(l);
  };
  if (gelCego) {
    say('O corredor à frente parece vazio, <b>estranhamente limpo e úmido</b>, sem poeira nem teias. Nada se mexe.');
    say('<small>Você não percebe nada de errado. Mas <b>não há como se esgueirar</b> por onde algo que você não vê ocupa a passagem.</small>', 'dim');
    const lg = [B('Avançar pelo corredor', () => lutar(null))];
    if (!obstaculo) lg.push(B('Recuar', menu));
    { const volta = () => opts(lg), e = entradaLuz(volta, true, { o, foes }); if (e) lg.push(e); }
    return opts(lg);
  }
  say((t.k === 'boss' ? '<b>' + esc(m.nome) + '</b>' : foes.length + '× ' + esc(m.nome)) + ' à frente. <small>' + (m.esp ? esc(m.esp) : '') + (m.tags.includes('besta') && (S.pc.eq.arma === 'beastbane' || S.pc.eq.arma2 === 'beastbane') ? ' <i>Fera: alimenta a Sede da Caça de Beastbane.</i>' : '') + '</small>');
  if (foes.some(f => f.id === 'deus_caido')) say('<i>Uma luz imponente enche o vale e <b>falha</b>, acende e falha, como uma lâmpada prestes a morrer. No centro, o Fragmento do Deus Caído dobra o ar à sua volta.</i>', 'bad');
  if (obstaculo) say('<small>' + (S.reg === 'deepcalls' ? 'Lá embaixo não se recua: é esgueirar-se ou lutar.' : 'Não há como contorná-los: o caminho passa por aqui.') + '</small>');
  if (t.opt && !obstaculo) { const l0 = [B('Enfrentar', escolhas), B('Evitar', menu)]; const e0 = entradaLuz(() => opts(l0), true, { o, foes }); if (e0) l0.push(e0); const e1 = entradaPre(() => opts(l0)); if (e1) l0.push(e1); return opts(l0); }
  escolhas();
}
/* Espera a animação ambiente terminar antes de seguir (sem tela ou com efeitos desligados, segue na hora). */
function aposAnim(fn, ms) { if (typeof AMB !== 'undefined' && AMB && AMB.on && !ambSuave()) { opts([]); const t = setTimeout(fn, ms || 1100); return t; } return fn(); }
function encontroAleatorio(cont) {
  const r = reg(), pool = S.reg === 'deepcalls' ? DC_POOL[S.dc.prof] : r.pool;
  const cand = pool.filter(id => MONSTROS[id].hd <= S.pc.nivel + 2);
  const id = pick(cand.length ? cand : pool), m = MONSTROS[id];
  const n = Math.max(1, Math.min(4, Math.round((S.pc.nivel + d(2) - 1) / m.hd)));
  const foes = []; for (let i = 0; i < n; i++) foes.push(inst(id, i, n));
  say('Você encontra ' + n + '× <b>' + esc(m.nome) + '</b>.');
  const fim = () => { if (S.fim) return fimJogo(); if (cont) cont(); else menu(); };
  const o = { tier: r.tier, onWin: fim, onFlee: fim, loot: false };
  const nv = (m.mindless || m.tags.includes('besta')) ? 1 : reacao(0);
  const hostil = nv <= 1;
  if (hostil) o.surp = d(6) <= 2 ? 'foe' : (d(6) <= 2 ? 'pc' : null);
  if (nv <= 2) {
    const surp = hostil ? o.surp : 'pc';
    const arco = temArco() && surp !== 'foe';
    const l = [B(arco ? 'Disparar de longe <small>tiro furtivo com arco antes da luta</small>' : 'Atacar' + (hostil ? '' : ' primeiro'), () => { o.surp = surp; if (arco) o.abertura = true; iniciarCombate(foes, o); }, 'atk')];
    if (!hostil) l.push(B('Negociar', () => { const k = reacao(-1); if (k >= 3) { say(foes.length === 1 ? 'Ele segue seu caminho.' : 'Eles seguem seu caminho.'); fim(); } else { say(foes.length === 1 ? 'Ele não gosta de você.' : 'Eles não gostam de você.', 'bad'); iniciarCombate(foes, o); } }));
    l.push(B('Esgueirar-se <small>' + (hostil ? (foes.length === 1 ? 'ele está alerta' : 'eles estão alertas') + ' · CD 13' : 'CD 12') + '</small>', () => { const k = teste('DES', hostil ? 13 : 12, 0, 'Esgueirar-se', 'furtivo'); if (k.ok) { say(foes.length === 1 ? 'Ele não percebe você.' : 'Eles não percebem você.'); fim(); } else { say(foes.length === 1 ? 'Ele percebe você!' : 'Eles percebem você!', 'bad'); o.surp = 'foe'; o.abertura = false; iniciarCombate(foes, o); } }));
    { const volta = () => opts(l), e = entradaLuz(volta, true, { o, foes }); if (e) l.push(e); const e2 = entradaPre(volta); if (e2) l.push(e2); }
    return opts(l);
  }
  if (nv === 3) { say(foes.length === 1 ? 'Ele te ignora e segue seu caminho.' : 'Eles te ignoram e seguem seu caminho.'); return fim(); }
  say((foes.length === 1 ? 'Ele se mostra amigável. ' : 'Eles se mostram amigáveis. ') + '<i>"' + esc(rumor()) + '"</i>', 'good');
  fim();
}

/* ---------- refúgios, lojas ---------- */
function cenaHaven(t) {
  const pc = S.pc, fonte = t.loja === 'anoes' ? 'anoes' : 'taverna', v = valorTesouro();
  say('<b>' + esc(t.nomeHaven || t.nome) + '</b>: um lugar seguro. Aqui o tesouro vira glória ou moedas.');
  const o = [
    B('Dormir numa cama <small>5 po · cura total</small>', () => { if (!podeDescansar()) return C ? ui() : cenaHaven(t); if (pc.po < 5) { say('Você não tem 5 po.', 'bad'); return cenaHaven(t); } pc.po -= 5; descansarNoLocal(true); cenaHaven(t); }),
    B('Gastar o tesouro <small>' + v + ' po de tesouro → ' + v + ' XP · as moedas somem</small>', () => { if (valorTesouro() <= 0) say('Você não carrega nada de valor.'); else gastarTesouro(); cenaHaven(t); }),
    B('Vender o tesouro <small>' + v + ' po de tesouro → ' + Math.floor(v / 2) + ' po em moedas · sem XP</small>', () => { if (valorTesouro() <= 0) say('Você não carrega nada de valor.'); else venderTesouro(); cenaHaven(t); }),
    B('Comprar e vender', () => loja(LOJAS[t.loja], () => cenaHaven(t))),
    B('Ouvir os rumores <small>2 po</small>', () => {
      if (pc.po < 2) { say('Sem moedas.', 'bad'); return cenaHaven(t); }
      const sec = segredosDe(fonte);
      if (sec.length) { pc.po -= 2; say('<i>"' + esc(revelar(sec[0])) + '"</i>', 'good'); }
      else {
        const cor = corLocal();
        if (cor) { pc.po -= 2; say('<i>"' + esc(cor) + '"</i>'); if (segredosFuturos(fonte)) say('<small>Quem serve a bebida lhe lança um olhar demorado, como quem guarda algo melhor para quem já viu mais do mundo.</small>'); }
        else say('Ninguém tem nada novo a contar, e você guarda suas moedas.');
      }
      cenaHaven(t);
    }),
    B('Seguir viagem', () => { marcar(); menu(); })
  ];
  if (pc.b.ferrugem) { const cp = t.loja === 'anoes' ? 5 : 10; o.splice(o.length - 1, 0, B('Consertar a arma enferrujada <small>' + cp + ' po · ' + (t.loja === 'anoes' ? 'os anões' : 'um ferreiro local') + ' devolvem o gume</small>', () => { if (pc.po >= cp) { pc.po -= cp; pc.b.ferrugem = 0; say('A ferrugem sai a golpes de lima e óleo. <b>A lâmina volta ao gume.</b>', 'good'); } else say('Você não tem ' + cp + ' po.', 'bad'); cenaHaven(t); })); }
  opts(o);
}
/* Quantidade de compra/venda: ao escolher o item, a tela pergunta quantas unidades (botões −/+, ↑↓ no teclado ou número digitado). */
let QTD = null;
const contaTudo = id => id === 'racao' ? S.pc.racoes : id === 'tocha' ? S.pc.tochas : id === 'oleo' ? (S.pc.oleo || 0) : contaItem(id);
const qtdClamp = n => { n = Math.floor(+n); if (!(n >= 1)) n = 1; return Math.min(n, QTD ? QTD.max : 1); };
function qtdSet(n) { if (!QTD) return; QTD.val = qtdClamp(n); QTD.tot = QTD.val * QTD.preco; }
function qtdOk() { if (!QTD) return; const q = QTD, n = q.val; QTD = null; q.conf(n); }
function qtdCancela() { if (!QTD) return; const q = QTD; QTD = null; q.voltar(); }
function pedirQtd(q) {
  QTD = Object.assign({ val: 1, tot: q.preco }, q);
  opts([B('Confirmar', qtdOk, 'atk'), B('Cancelar', qtdCancela)]);
}
function loja(ids, voltar) {
  const pc = S.pc, o = [];
  QTD = null;
  for (const id of ids) {
    const it = ITENS[id], max = Math.min(99, Math.floor(pc.po / Math.max(1, it.val)));
    const compra = n => {
      const tot = it.val * n;
      if (pc.po < tot) say('Moedas insuficientes: ' + n + '× ' + it.nome + ' custa ' + tot + ' po.', 'bad');
      else { pc.po -= tot; for (let i = 0; i < n; i++) darItem(id, i > 0); if (n > 1) say('Comprado: <b>' + n + '× ' + esc(it.nome) + '</b> por ' + tot + ' po.', 'good'); }
      loja(ids, voltar);
    };
    o.push(B('Comprar <b>' + it.nome + '</b> <small>' + it.val + ' po' + (statsItem(it) ? ' · ' + statsItem(it) : '') + (it.desc ? ' · ' + it.desc : '') + (['armadura', 'escudo'].includes(it.tipo) ? ' · ' + requisitoTxt(id) : '') + '</small>', () => {
      if (max < 1) { say('Moedas insuficientes: ' + it.nome + ' custa ' + it.val + ' po.', 'bad'); return loja(ids, voltar); }
      if (max === 1) return compra(1);
      pedirQtd({ verbo: 'Comprar', nome: it.nome, preco: it.val, max, tem: contaTudo(id), conf: compra, voltar: () => loja(ids, voltar) });
    }));
  }
  o.push(B('Vender itens', () => vender(ids, voltar)));
  o.push(B('Voltar', voltar));
  opts(o);
}
function vender(ids, voltar) {
  const pc = S.pc, o = [];
  QTD = null;
  const lista = [...new Set([...pc.inv, ...(pc.racoes > 0 ? ['racao'] : []), ...(pc.tochas > 0 ? ['tocha'] : []), ...(pc.oleo > 0 ? ['oleo'] : [])])].filter(id => { const it = ITENS[id]; return it && it.val && !['chave', 'quest', 'tesouro'].includes(it.tipo); });
  for (const id of lista) {
    const it = ITENS[id], tem = contaTudo(id), p = Math.max(1, Math.floor(it.val / 2));
    const venda = n => {
      for (let i = 0; i < n; i++) { if (id === 'racao') pc.racoes--; else if (id === 'tocha') pc.tochas--; else if (id === 'oleo') pc.oleo--; else tirarItem(id); }
      pc.po += p * n; say('Vendido: ' + (n > 1 ? n + '× ' : '') + it.nome + ' por ' + p * n + ' po.'); vender(ids, voltar);
    };
    o.push(B('Vender <b>' + it.nome + '</b> <small>' + p + ' po' + (tem > 1 ? ' cada · você tem ' + tem : '') + '</small>', () => {
      if (tem === 1) return venda(1);
      pedirQtd({ verbo: 'Vender', nome: it.nome, preco: p, max: Math.min(99, tem), tem, conf: venda, voltar: () => vender(ids, voltar) });
    }));
  }
  o.push(B('Voltar', () => loja(ids, voltar)));
  opts(o);
}

function cenaDescanso(t) {
  const pc = S.pc, o = [];
  if (t.sp === 'lago') {
    o.push(B('Beber da piscina <small>cura total, uma vez por visita</small>', () => {
      const kLago = 'lago:' + chaveLugar(S.reg, S.loc);
      if (!curaLivre(kLago)) say('A água está turva: você já bebeu. Descanse ou espere um dia inteiro.');
      else { marcarCura(kLago); curar(pc.maxhp); if (pc.sede > 0) { pc.sede = Math.max(0, pc.sede - 2); say('A água lava a caçada de você.', 'good'); } }
      cenaDescanso(t);
    }));
  }
  o.push(B('Descansar em segurança', () => { if (!podeDescansar()) return C ? ui() : cenaDescanso(t); descansarNoLocal(true); if (t.sp === 'sonho') say('<i>' + esc(pick(SONHOS)) + '</i>'); if (t.sp === 'melodia') { pc.b.cerveja = 6; say('A melodia fica na sua cabeça (+1 em testes sociais).'); } if (t.sp === 'manha') say('A manhã chega devagar. Você se sente inteiro.'); marcar(); menu(); }));
  o.push(B('Seguir viagem', menu));
  opts(o);
}

/* ---------- santuários ---------- */
function cenaSantuario(t) {
  const pc = S.pc, fim = fimCena;
  const sair = B('Ir embora', menu);
  const tipos = {
    morte: () => opts([B('Responder ao chamado <small>SAB, CD 13</small>', () => {
      const r = salvaguarda('SAB', 13, 'o chamado');
      if (r.ok) { say('Você não responde. A voz se cala, e deixa uma palavra: <i>"' + esc(rumor()) + '"</i>', 'good'); ganharXP(25); fim(); }
      else { say('Seu nome sai da sua boca em outra voz.', 'bad'); sofrer(rolar('1d6').total, 'o chamado'); if (S.fim) return fimJogo(); fim(); }
    }), sair]),
    tumulos: () => opts([B('Prestar homenagem', () => { say('Você se ajoelha diante dos túmulos. Algo se aquieta.', 'good'); pc.maxhp++; pc.hp++; if (pc.sede) pc.sede = Math.max(0, pc.sede - 2); ganharXP(15); fim(); }), sair]),
    memoria: () => opts([B('Beber da memória <small>INT, CD 12</small>', () => {
      const r = teste('INT', 12, 0, 'Memória');
      if (r.ok) { say('Lembranças que não são suas: <i>"' + esc(rumor()) + '"</i>', 'good'); ganharXP(30); }
      else { say('Você esquece algo importante e perde um espaço de magia até descansar.', 'bad'); pc.slots = Math.max(0, pc.slots - 1); }
      fim();
    }), sair]),
    alianca: () => {
      if (S.f.alianca) { say('O pergaminho já tem seu nome.'); return fim(); }
      if (!['anao', 'elfo', 'sapo'].includes(pc.anc)) {
        say('A mesa de obsidiana espera sangue, mas o pergaminho tem três nomes de povos: <b>os anões do Norte, os elfos do gelo e o Povo-Sapo</b>. Os chefes olham para você e balançam a cabeça. A Aliança não aceita a sua assinatura.', 'bad');
        return opts([B('Ir embora', menu)]);
      }
      const povo = { anao: 'os anões do Norte', elfo: 'os elfos do gelo', sapo: 'o Povo-Sapo' }[pc.anc];
      opts([B('Assinar com sangue <small>perde 1d4 PV</small>', () => {
        sofrer(rolar('1d4').total, 'a lâmina'); if (S.fim) return fimJogo();
        S.f.alianca = true; S.rep.sapos++; S.rep.tribos++; S.rep.elfos++;
        say('<b>A Aliança está selada.</b> Você assina por ' + povo + ', e as tribos, o Povo-Sapo e os elfos do gelo passam a responder por você.', 'good');
        if (pc.comp.length < 3) { pc.comp.push(Object.assign({ id: 'guerreiro_tribo', max: COMPANHEIROS.guerreiro_tribo.hp }, COMPANHEIROS.guerreiro_tribo)); say('Um guerreiro tribal oferece sua lâmina.', 'good'); }
        ganharXP(100); fim();
      }), sair]);
    },
    deuses: () => opts([
      B('Rezar sem oferenda <small>SAB, CD 12</small>', () => { const r = teste('SAB', 12, 0, 'Oração'); if (r.ok) { pc.b.bencao = 5; curar(rolar('1d6').total); say('Uma bênção antiga cobre você.', 'good'); } else say('Ninguém responde.'); fim(); }),
      B('Oferecer 50 po <small>benção garantida</small>', () => { if (pc.po < 50) { say('Você não tem 50 po.', 'bad'); return cenaSantuario(t); } pc.po -= 50; const g = d(4); if (g === 1) { curar(pc.maxhp); } else if (g === 2) { pc.maxhp++; pc.hp++; say('+1 PV máximo.', 'good'); } else if (g === 3) { pc.slots = pc.maxSlots; say('Seus espaços de magia se renovam.', 'good'); } else { ganharXP(60); } say('Os Primeiros Deuses aceitam.', 'good'); fim(); }),
      sair]),
    tocha: () => opts([
      B('Acender uma tocha na última chama <small>+2 tochas, luz plena, cura 1d6</small>', () => {
        pc.tochas += 2; pc.tochaTurnos = Math.max(pc.tochaTurnos, duracaoTocha()); curar(rolar('1d6').total);
        say('A chama passa de tocha em tocha sem se gastar. <i>Ela queima mais forte quanto mais escuro fica.</i>', 'good'); ganharXP(20); fim();
      }), sair]),
    ferrugem: () => opts([
      B('Coletar a ferrugem <small>DES, CD 12</small>', () => { const r = teste('DES', 12, 0, 'Coletar'); if (r.ok) { darItem('pregos_ferrugem'); say('A ferrugem endurece em pregos.'); } else { say('A ferrugem queima sua mão.', 'bad'); sofrer(rolar('1d4').total, 'ferrugem'); if (S.fim) return fimJogo(); } fim(); }), sair])
  };
  (tipos[t.tipo] || (() => fim()))();
}

/* ---------- forja e final ---------- */
function cenaForja(t) {
  const pc = S.pc, o = [];
  if (S.f.espadaForjada) say('O martelo está pendurado de novo. A forja ainda está quente.');
  else if (temItem('pregos_ferrugem') && temItem('aco_divino') && temItem('nucleo_ferrugem')) {
    o.push(B('Forjar a Espada que Mata Deuses <small>50 po</small>', () => {
      if (pc.po < 50) { say('O ferreiro cobra 50 po pelo carvão.', 'bad'); return cenaForja(t); }
      pc.po -= 50; tirarItem('pregos_ferrugem'); tirarItem('aco_divino'); tirarItem('nucleo_ferrugem'); darItem('mata_deuses'); S.f.espadaForjada = true; ganharXP(200);
      say('O martelo canta toda a noite. Pela manhã há uma lâmina pronta, vermelha de ferrugem e dourada de divino.', 'good');
      cenaForja(t);
    }));
  } else {
    const falta = [['pregos_ferrugem', 'Pregos Enferrujados (a Parede, em Stoneharrow, ou o Golem)'], ['aco_divino', 'Aço Divino (Fallen Gods)'], ['nucleo_ferrugem', 'o Núcleo Enferrujado do Golem (Rustborn)']].filter(x => !temItem(x[0])).map(x => '<b>' + x[1] + '</b>');
    say('Para forjar a espada falta' + (falta.length > 1 ? 'm' : '') + ': ' + falta.join(', ') + '.');
  }
  if (pc.b.ferrugem) o.push(B('Consertar a arma enferrujada <small>5 po</small>', () => { if (pc.po >= 5) { pc.po -= 5; pc.b.ferrugem = 0; say('A lâmina volta ao gume.', 'good'); } else say('Sem moedas.', 'bad'); cenaForja(t); }));
  o.push(B('Sair da forja', menu));
  opts(o);
}
function cenaFinal(t) {
  if (!temItem('coroa')) {
    S.f.pistaPrincipe = true;
    say('O trono está vazio e o príncipe espera. Falta algo que só existe no fundo do Chamado Profundo.');
    return fimCena0();
  }
  const pc = S.pc, vivo = !S.f.principeMorto;
  S.f.testemunhas = 7 + (S.f.alianca ? 4 : 0) + (pc.comp.length ? 1 : 0);   // nunca mais que uma dúzia
  say('<b>O Salão do Trono.</b> Alguém preparou a cerimônia: tapetes velhos lavados na chuva, tochas novas nos suportes quebrados, o trono limpo de musgo. ' +
      'Estão presentes apenas <b>' + S.f.testemunhas + '</b> representantes, chefes das tribos do Norte, enviados do império' + (S.f.alianca ? ' e o Povo-Sapo, que assinou a Aliança' : '') + '. Ninguém fala. ' +
      (vivo ? 'Ao lado do trono, o Espectro do Príncipe espera, de armadura élfica e mãos vazias.' : 'Ao lado do trono, o lugar do Espectro está vazio. A névoa ainda lembra o contorno dele.'), 'lore');
  opts([B('Aproximar-se do trono com a Coroa', () => finalCoroa(1)), B('Esperar', menu)]);
}
function finalCoroa(passo) {
  const pc = S.pc, vivo = !S.f.principeMorto;
  if (passo === 1) {
    say(vivo ? 'Você estende a Coroa, o ouro velho pesando como uma lápide. O espectro olha para ela por muito tempo. <i>"Era isso que eu usava na cabeça."</i> A voz dele já não é de quem procura.'
             : 'Você ergue a Coroa diante do trono vazio. As testemunhas esperam que alguém a reclame. O silêncio se alonga.');
    return opts([B('Colocar a Coroa nas mãos do Príncipe', () => finalCoroa(2)), B('Esperar', menu)]);
  }
  if (passo === 2) {
    say(vivo ? '<b>O Príncipe não a toma.</b> <i>"Não vim ser coroado. Vim ver quem a traria."</i> Ele olha o salão, as tribos, o império, as paredes caídas, e reconhece o que ninguém ousava dizer: a sua linhagem acabou. ' +
               'Depois olha para você, para as cicatrizes, para a estrada de oito discos, e para o que o trouxe até aqui. <i>"A jornada, o ímpeto, a coragem. O reino precisa de quem atravessou o escuro, não de quem dormiu nele."</i>'
             : 'Um dos chefes do Norte dá um passo à frente e fala pelos outros: a linhagem do Príncipe acabou, e o reino precisa de quem atravessou o escuro. Os enviados do império assentem, devagar.');
    return opts([B('Aceitar a Coroa', () => finalCoroa(3)), B('Hesitar', () => { say('<i>"Hesitar é o que os reis bons fazem,"</i> diz ' + (vivo ? 'o Príncipe' : 'o chefe') + '. O salão espera.'); finalCoroa(2); })]);
  }
  tirarItem('coroa'); S.f.coroaDevolvida = true; S.f.governante = true; ganharXP(500);
  S.fim = { tipo: 'vitoria' }; registrarLegado('foi coroado governante do Reino das Montanhas');
  say('<b>' + esc(pc.nome) + ' é coroado governante do Reino das Montanhas.</b> ' + (vivo ? 'O Príncipe ergue a Coroa com as mãos de névoa e a pousa na sua cabeça. Quando ele sorri, já não está procurando nada. A névoa sobe, o espectro se desfaz em luz pálida e o Reino Caído respira.' : 'Os chefes se ajoelham, um a um, e o salão respira.'), 'good');
  fimJogo();
}
function fimCena0() { menu(); }

/* ---------- Chamado Profundo ---------- */
const DC_TXT = {
  combat: ['Um corredor estreito onde algo respira.', 'Uma sala larga, cheia de sombras que se movem.', 'Um cruzamento de túneis. Garras arranham pedra.'],
  loot: ['Uma câmara arrombada, mas nem tanto.', 'Um nicho coberto de teias, com algo que brilha.', 'Uma sala de oferendas esquecidas.'],
  hazard: ['O piso parece solto.', 'Marcas de queimadura nas paredes.', 'O ar tem um cheiro doce e errado.'],
  lore: ['Silêncio. Só o crepitar da tocha.', 'Inscrições gastas cobrem as paredes.', 'Uma sala vazia. Já foi uma sala de festa.'],
  npc: ['Alguém espera, de pé, na sombra.'],
  shrine: ['Um altar baixo, com marcas de joelhos.'],
  rest: ['Um canto seco, quase confortável.']
};
/* Nomes de sala no tom de Shadowdark, amarrados ao reino: cada tipo tem o seu repertório. */
const DC_NOMES = {
  combat: ['O Salão dos Ossos Cantantes', 'Corredor das Mil Garras', 'A Garganta de Morbog', 'Câmara dos Guardiões Sem Nome', 'O Poço dos Soldados Caídos', 'Galeria da Armadura Vazia', 'Sala das Lanças Enferrujadas', 'O Covil do Troll Menor', 'A Fenda dos Rangidos', 'O Matadouro do Rei Morto', 'Pátio das Sentinelas de Gelo', 'Câmara do Cerco Eterno'],
  loot: ['A Cripta dos Tributos Esquecidos', 'Nicho do Ferreiro Afogado', 'Tesouraria de Casca Branca', 'O Relicário Rachado', 'Sala das Urnas de Opala', 'Ossuário de Bronze', 'O Cofre do Príncipe Sem Coroa', 'Alcova das Moedas Mudas'],
  hazard: ['O Assoalho que Respira', 'Câmara da Chuva de Cinzas', 'A Ponte sobre Nada', 'Corredor das Mil Agulhas', 'Sala do Eco Mentiroso', 'O Poço sem Fundo', 'A Garganta do Vento Surdo', 'Passagem dos Dentes de Pedra', 'Câmara do Lago Negro'],
  lore: ['Biblioteca dos Dedos Cortados', 'Salão das Canções Perdidas', 'A Câmara do Último Disco', 'Sala dos Frisos Apagados', 'Átrio das Cem Tochas Mortas', 'A Galeria dos Retratos Sem Rosto', 'O Escritório do Cronista Afogado', 'Sala dos Mapas que Mudam'],
  npc: ['A Taverna Sob a Pedra', 'O Fogão do Eremita', 'Alcova do Coveiro Cantor', 'Nicho do Vidente Cego', 'A Mesa do Último Banquete'],
  shrine: ['Capela do Deus Sem Rosto', 'Altar dos Irmãos Tombados', 'O Santuário da Última Chama', 'Poço dos Votos Quebrados', 'Nave dos Primeiros Deuses'],
  rest: ['Abrigo do Mineiro Morto', 'Alcova Seca', 'Canto do Viajante Perdido', 'A Lareira Sem Fumaça', 'Nicho dos Sonhos Quietos']
};
function embaralhar(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/* Gera um nível como grafo: uma entrada, camadas de 2-3 salas, ligações cruzadas, laterais, becos com recompensa e uma saída (escada ou chefe). */
function gerarGrafo(prof) {
  const out = [], liga = [];
  const usados = new Set();
  /* Os moradores do Deep Calls não se repetem entre os cinco níveis: cada um aparece em um único andar. */
  S.f.dcNpcs = S.f.dcNpcs || {}; S.f.dcNpcs[prof] = [];
  const npcLivres = () => { const fora = [].concat(...Object.entries(S.f.dcNpcs).filter(([p]) => +p !== prof).map(([, v]) => v)).concat(S.f.dcNpcs[prof]); return DC_NPCS.filter(x => !fora.includes(x)); };
  const fila = {}; for (const k in DC_NOMES) fila[k] = embaralhar(DC_NOMES[k].slice());
  const nomeDe = k => { let n = fila[k].pop(); if (!n) { n = pick(DC_NOMES[k]) + ' ' + ['II', 'III', 'IV', 'V'][d(4) - 1]; } if (usados.has(n)) n += ' (fundo)'; usados.add(n); return n; };
  const tier = prof >= 4 ? 3 : prof >= 2 ? 2 : 1;
  const sala = (k, extra) => {
    if (k === 'npc' && (S.f.dcNpcs[prof].length >= 1 || !npcLivres().length)) k = 'lore';   // no máximo um morador por andar, e nenhum que já more em outro
    const nome = nomeDe(k), base = { nome, k, txt: pick(DC_TXT[k]) };
    if (k === 'combat') Object.assign(base, { foes: [pick(DC_POOL[prof])], n: [1, 1 + Math.ceil(prof / 2)], tier, loot: true });
    else if (k === 'loot') {
      const r = d(100), tipo = prof >= 2 && r <= 25 ? 'mimico' : r <= 55 ? 'armadilha' : 'normal', ferro = prof >= 3 ? d(2) === 1 : d(6) === 1;
      Object.assign(base, { tier, bau: { tipo, trap: tipo === 'armadilha' ? pick(['baú', 'dardos', 'runa', 'gas']) : undefined, tranca: d(2) === 1 ? (ferro ? 'ferro' : 'madeira') : undefined } });
      if (d(6) <= 2) base.porta = prof >= 3 && d(2) === 1 ? 'ferro' : 'madeira';
      base.txt += ' Um baú ' + (base.bau.tranca === 'ferro' ? 'cravejado de ferro' : 'de madeira reforçada') + ' repousa num canto.';
    }
    else if (k === 'hazard') { Object.assign(base, { trap: pick(['poço', 'runa', 'dardos', 'desabamento', 'gas']) }); if (d(6) <= 2) { base.apaga = true; base.txt += ' Há uma corrente de ar fria e viva.'; } }
    else if (k === 'lore') Object.assign(base, { xp: 5 * prof });
    else if (k === 'npc') { const id = pick(npcLivres()); S.f.dcNpcs[prof].push(id); Object.assign(base, { npc: id }); }
    else if (k === 'shrine') Object.assign(base, { tipo: pick(['morte', 'tumulos', 'deuses']) });
    else if (k === 'rest') Object.assign(base, { sp: 'acampa' });
    return Object.assign(base, extra || {});
  };
  const ligar = (a, b) => { if (a === b) return; if (!liga[a]) liga[a] = new Set(); if (!liga[b]) liga[b] = new Set(); liga[a].add(b); liga[b].add(a); };
  // entrada
  out.push({ nome: prof === 1 ? 'Dungeon Stairs' : 'Escada (nível ' + prof + ')', k: 'lore', txt: prof === 1 ? 'Degraus de pedra se afundam no escuro. Daqui para baixo, só tochas e a música do crepitar.' : 'A escada termina numa sala pequena. Os degraus de volta sobem para o nível ' + (prof - 1) + '.', cam: 0 });
  const camadas = [[0]], L = 3 + prof;
  const tipos = ['combat', 'combat', 'combat', 'loot', 'hazard', 'hazard', 'lore', 'npc', 'shrine', 'rest'];
  let temRest = false, temLoot = false;
  for (let c = 1; c <= L; c++) {
    const w = c === 1 ? 2 : pick([2, 2, 3, 3]), ids = [];
    for (let k = 0; k < w; k++) {
      let tp = pick(tipos);
      if (c === 1 && k === 0) tp = 'combat';
      if (c === 2 && !temLoot && k === 0) tp = 'loot';
      if (c === Math.ceil(L / 2) && !temRest && k === w - 1) tp = 'rest';
      if (tp === 'rest') temRest = true; if (tp === 'loot') temLoot = true;
      out.push(Object.assign(sala(tp), { cam: c })); ids.push(out.length - 1);
    }
    camadas.push(ids);
  }
  // becos: salas de recompensa penduradas numa sala do meio (criados antes da saída, que fica sempre no último índice)
  const becos = [], nBecos = Math.min(5, 1 + Math.floor(prof / 2) + (prof >= 3 ? 1 : 0));   // do 3º andar em diante, mais becos
  for (let b = 0; b < nBecos; b++) {
    const c = 1 + Math.floor(Math.random() * L), pai = pick(camadas[c]);
    const tp = pick(['loot', 'loot', 'shrine', 'npc', 'rest']);
    const novo = sala(tp, { beco: true, txt: 'Um beco sem saída. ' + pick(DC_TXT[tp]) });
    if (tp === 'loot') novo.tier = tier + 1;
    out.push(novo); becos.push({ id: out.length - 1, c, pai });
  }
  // saída
  const saida = prof < 5
    ? { nome: prof === 4 ? 'Porta dos Três Selos' : 'Escada para o nível ' + (prof + 1), k: 'stairs', txt: prof === 4 ? 'Uma porta de pedra negra com três fechaduras: bronze, ferrugem e gelo.' : 'Uma escada em espiral desce mais fundo.' }
    : { nome: 'O Trono Sem Nome', k: 'boss', txt: 'Um rei sem rosto, sentado de costas. A Coroa do Príncipe repousa a seus pés.', foes: ['rei_sem_nome'], n: [1, 1], loot: ['coroa'], tesouro: 800, flag: 'coroaTomada', tier: 4 };
  out.push(saida); camadas.push([out.length - 1]);
  // ligações entre camadas consecutivas: cada sala tem pelo menos 1 saída e 1 entrada
  for (let c = 0; c < camadas.length - 1; c++) {
    const A = camadas[c], Bc = camadas[c + 1];
    for (const a of A) ligar(a, pick(Bc));
    for (const b of Bc) if (!liga[b] || ![...liga[b]].some(x => A.includes(x))) ligar(b, pick(A));
    if (A.length > 1 && Bc.length > 1 && d(6) <= 3) ligar(pick(A), pick(Bc)); // atalho cruzado
  }
  // laterais (voltas): salas vizinhas na mesma camada
  for (let c = 1; c <= L; c++) { const A = camadas[c]; for (let k = 0; k + 1 < A.length; k++) if (d(6) <= 2) ligar(A[k], A[k + 1]); }
  for (const b of becos) { ligar(b.pai, b.id); camadas[b.c].push(b.id); }
  // posições para o mapa
  camadas.forEach((ids, c) => { ids.forEach((id, k) => { out[id].px = (k + 1) / (ids.length + 1); out[id].cam = c; }); });
  out.forEach((t, i) => { t.escura = i === 0 ? Math.random() < 0.5 : Math.random() < 0.9; });
  out.forEach((t, i) => { t.liga = [...(liga[i] || [])].sort((x, y) => x - y); });
  return out;
}
function garantirNivel(p) {
  if (!S.dc.niveis) S.dc.niveis = {};
  if (!S.dc.niveis[p]) S.dc.niveis[p] = gerarNivel(p);
  S.dc.salas = S.dc.niveis[p]; S.dc.prof = p;
}
function descerDeepCalls() {
  say('Você desce os degraus. A luz do dia some atrás de você.');
  avancar(1, () => { S.reg = 'deepcalls'; S.f.descida = true; garantirNivel(1); entrar(0, true); });
}
function subirEscada() {
  if (S.dc.prof === 1) {
    if (reiAtivo()) reiEscapou(); say('Você sobe os degraus de volta ao frio de Frostfall.'); S.reg = 'frostfall'; return entrar(1); }
  garantirNivel(S.dc.prof - 1); entrar(S.dc.salas.length - 1);
}
function cenaEscada(t) {
  if (S.dc.prof === 4 && !S.f.selosAbertos) {
    say('A porta tem três fechaduras: <b>bronze</b>, <b>ferrugem</b> e <b>gelo</b>.');
    return opts([B('Usar as três chaves', () => {
      const falta = ['chave_bronze', 'chave_ferrugem', 'chave_gelo'].filter(k => !temItem(k));
      if (falta.length) { say('Faltam chaves: ' + falta.map(k => ITENS[k].nome).join(', ') + '.', 'bad'); return menu(); }
      ['chave_bronze', 'chave_ferrugem', 'chave_gelo'].forEach(tirarItem);
      S.f.selosAbertos = true; ganharXP(200);
      say('Três cliques, uma só batida. <b>Os Três Selos se abrem.</b>', 'good');
      cenaEscada(t);
    }), B('Voltar', menu)]);
  }
  opts([B('Descer', () => { say('Você desce mais fundo.'); avancar(1, () => { garantirNivel(S.dc.prof + 1); entrar(0); }); }, 'mov'), B('Ainda não', menu)]);
}

/* ---------- Enigmas do Chamado Profundo: passagens trancadas, passagens secretas e dicas ---------- */
const dcRes = () => { S.dc.res = S.dc.res || {}; return S.dc.res; };
const chaveAresta = (a, b) => S.dc.prof + ':' + Math.min(a, b) + '-' + Math.max(a, b);
function portaEntre(a, b) { if (S.reg !== 'deepcalls' || !S.dc || !S.dc.salas) return null; const t = S.dc.salas[a]; const x = t && (t.portas || []).find(z => z.j === b); return x ? x.mat : null; }
function trancaEntre(a, b) { const t = S.dc.salas[a]; const x = t && (t.trancas || []).find(z => z.j === b); return x ? x.p : null; }
const trancaResolvida = (a, b) => !!dcRes()['t:' + chaveAresta(a, b)];
const segredoAchado = (a, b) => !!dcRes()['s:' + chaveAresta(a, b)];

const SIMBOLOS = [['Sol', 'Lua', 'Estrela'], ['Gelo', 'Fogo', 'Ferro'], ['Coroa', 'Espada', 'Cajado'], ['Corvo', 'Lobo', 'Sapo'], ['Raiz', 'Osso', 'Cinza']];
const CHARADAS = [
  { q: 'Tenho cidades, mas não tenho casas. Tenho montanhas, mas não tenho árvores. Tenho água, mas não tenho peixes.', r: 'Um mapa', e: ['Um sonho', 'Um disco'], dica: 'Os antigos desenhavam o reino antes de pisá-lo.' },
  { q: 'Quanto mais você tira de mim, maior eu fico.', r: 'Um buraco', e: ['Uma dívida', 'Uma sombra'], dica: 'Os mineiros sabiam: o que se cava não se enche.' },
  { q: 'Vivo quando como e morro quando bebo.', r: 'O fogo', e: ['Um lobo', 'O gelo'], dica: 'Alguém a sua frente carregava a resposta na mão.' },
  { q: 'Sou o que resta quando a tocha morre, e já estava aqui antes de ela acender.', r: 'A escuridão', e: ['A cinza', 'A fumaça'], dica: 'Você a conhece bem: ela mora nos corredores.' },
  { q: 'Se você diz o meu nome, eu desapareço.', r: 'O silêncio', e: ['O eco', 'Um segredo'], dica: 'Nesta masmorra, quem fala demais desperta o que dorme.' },
  { q: 'Ando sem pés, choro sem olhos e levo as folhas sem mãos.', r: 'O vento', e: ['Uma sombra', 'Um fantasma'], dica: 'Procure uma fresta: ela fala por ele.' },
  { q: 'Quem me faz não me usa. Quem me compra não me quer. Quem me usa não me vê.', r: 'Um caixão', e: ['Uma coroa', 'Uma espada'], dica: 'A resposta é o que o coveiro entrega, e nunca leva para casa.' },
  { q: 'O que desce sem nunca subir?', r: 'A chuva', e: ['A fumaça', 'O vapor'], dica: 'Lá em cima, na estrada, o céu já ensinou isso.' },
  { q: 'Tenho folhas, mas não sou árvore. Conto histórias, mas não tenho voz.', r: 'Um livro', e: ['A neve', 'Um eco'], dica: 'O Cronista Afogado escreve o seu, folha por folha.' },
  { q: 'Quanto mais seca, mais molha.', r: 'A toalha', e: ['A chuva', 'A neve'], dica: 'Pense em algo humilde, que você usa depois de um banho.' }
];
/* Estátuas: só uma diz a verdade. Gera três falas até a solução ser única (força bruta). */
function gerarVerdade() {
  const portas = ['esquerda', 'do meio', 'direita'];
  const solucoes = sts => {
    const out = [];
    for (let seg = 0; seg < 3; seg++) for (let v = 0; v < 3; v++) {
      const verdade = [v === 0, v === 1, v === 2];
      const ok = sts.every((s, i) => {
        const val = s.k === 'seg' ? seg === s.x : s.k === 'nseg' ? seg !== s.x : s.k === 'ver' ? verdade[s.x] : !verdade[s.x];
        return val === verdade[i];
      });
      if (ok) out.push(seg);
    }
    return out;
  };
  for (let tent = 0; tent < 500; tent++) {
    const sts = [0, 1, 2].map(i => {
      const k = pick(['seg', 'nseg', 'ver', 'fal']);
      let x = Math.floor(Math.random() * 3); if ((k === 'ver' || k === 'fal') && x === i) x = (i + 1) % 3;
      return { k, x };
    });
    if (!sts.some(s => s.k === 'ver' || s.k === 'fal')) continue;
    const sol = solucoes(sts);
    if (sol.length === 1) return { tipo: 'verdade', sts, seguro: sol[0], portas };
  }
  return { tipo: 'verdade', sts: [{ k: 'seg', x: 0 }, { k: 'seg', x: 0 }, { k: 'seg', x: 1 }], seguro: 1, portas };
}
const falaEstatua = (s, portas) => s.k === 'seg' ? 'A porta ' + portas[s.x] + ' é a segura.' : s.k === 'nseg' ? 'A porta ' + portas[s.x] + ' não é a segura.' : s.k === 'ver' ? 'A estátua ' + portas[s.x] + ' diz a verdade.' : 'A estátua ' + portas[s.x] + ' mente.';
/* Sequência de três símbolos: as dicas ficam espalhadas pelo andar. */
function gerarOrdem(prof) {
  const simb = pick(SIMBOLOS), perm = embaralhar([0, 1, 2]);   // perm[pos] = índice do símbolo na posição pos
  const pos = s => perm.indexOf(s);
  const cands = [];
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) if (a !== b && pos(a) < pos(b)) cands.push({ f: p => p.indexOf(a) < p.indexOf(b), t: '"' + simb[a] + '" vem antes de "' + simb[b] + '".' });
    if (pos(a) === 1) cands.push({ f: p => p.indexOf(a) === 1, t: '"' + simb[a] + '" ocupa o meio.' });
    if (pos(a) !== 0) cands.push({ f: p => p.indexOf(a) !== 0, t: '"' + simb[a] + '" nunca abre a sequência.' });
    if (pos(a) !== 2) cands.push({ f: p => p.indexOf(a) !== 2, t: '"' + simb[a] + '" nunca fecha a sequência.' });
  }
  const todas = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
  for (let tent = 0; tent < 200; tent++) {
    const esc_ = embaralhar(cands.slice()), usadas = [];
    let rest = todas;
    for (const c of esc_) { if (rest.length === 1) break; const nr = rest.filter(c.f); if (nr.length < rest.length) { usadas.push(c.t); rest = nr; } }
    if (rest.length === 1 && usadas.length <= 3) return { p: { tipo: 'ordem', simb, resp: perm.slice() }, dicas: usadas };
  }
  return { p: { tipo: 'ordem', simb, resp: perm.slice() }, dicas: cands.slice(0, 3).map(c => c.t) };
}
const GERAIS = [
  'Gravado a ponta de faca: "Charadas dos antigos falam de coisas simples: fogo, vento, sombra, silêncio."',
  'Um rabisco ao pé da parede: "Entre três estátuas, só uma diz a verdade. Ouça o que elas dizem umas das outras."',
  'Alguém escreveu com carvão: "Onde o ar está parado, a parede é parede. Onde ele se mexe, há uma fresta."',
  'Inscrição gasta: "Portas de enigma não matam, mas mordem. Examine antes de tentar."',
  'Riscos feitos por mãos trêmulas: "A luz mostra o que a pedra esconde. No escuro, até a verdade é cega."',
  'Num canto, cinzas e uma frase: "Quem vasculha duas vezes encontra o que quem vasculha uma vez deixa passar."'
];
const alcancaveis = (n, ignora) => {   // salas alcançáveis da entrada sem usar as arestas bloqueadas
  const vis = new Set([0]), q = [0];
  while (q.length) { const x = q.pop(); for (const y of n[x].liga) { if (ignora.has(Math.min(x, y) + '-' + Math.max(x, y))) continue; if (!vis.has(y)) { vis.add(y); q.push(y); } } }
  return vis;
};
function plantarEnigmas(out, prof) {
  const n = out.length, exit = n - 1;
  let uid = 0; const novoId = () => prof + '.' + (uid++);
  // 1) sala secreta (antes da saída, que fica sempre no último índice) pendurada numa sala do meio
  const meio = out.map((t, i) => i).filter(i => i !== 0 && i !== exit && !out[i].beco);
  const pai = pick(meio);
  const sec = { nome: pick(['A Câmara Que Não Existe', 'O Cofre Sob a Pedra', 'A Sala dos Que Não Voltaram', 'O Nicho Tapado do Cronista', 'A Câmara da Luz Parada']), k: 'loot', txt: 'Uma sala selada há muito. O pó aqui nunca foi pisado. Um baú trancado guarda o fundo da câmara.', tier: Math.min(4, 2 + prof), cam: out[pai].cam, secreta: true, escura: true, bau: { tipo: 'normal', tranca: prof >= 2 ? 'ferro' : 'madeira' } };
  out.splice(exit, 0, sec);
  const idSec = exit, exit2 = exit + 1;
  out.forEach(t => { if (t.liga) t.liga = t.liga.map(j => (j === exit ? exit2 : j)); });
  out[idSec].liga = []; out[pai].segredos = [idSec]; out[idSec].segredos = [pai];
  // 2) atalho secreto entre duas salas distantes
  if (prof >= 2) {
    let pares = [];
    for (let a = 1; a < exit2; a++) for (let b = a + 1; b < exit2; b++) if (a !== idSec && b !== idSec && Math.abs(out[a].cam - out[b].cam) >= 2 && !out[a].liga.includes(b)) pares.push([a, b]);
    const nAtalhos = prof >= 3 ? prof - 1 : 1;   // do 3º andar em diante, mais passagens secretas
    for (let k = 0; k < nAtalhos && pares.length; k++) { const [a, b] = pick(pares); (out[a].segredos = out[a].segredos || []).push(b); (out[b].segredos = out[b].segredos || []).push(a); pares = pares.filter(([x, y]) => !(x === a && y === b)); }
  }
  // 3) passagens trancadas por enigma, sem desconectar o andar
  const trancadas = new Set(), lista = [];
  const arestas = []; out.forEach((t, i) => (t.liga || []).forEach(j => { if (j > i) arestas.push([i, j]); }));
  for (const [a, b] of embaralhar(arestas.slice())) {
    if (lista.length >= (prof >= 3 ? 2 : 1) + Math.floor(prof / 2)) break;   // do 3º andar em diante, mais enigmas
    if (a === 0 && out[0].liga.length < 2) continue;
    const k = a + '-' + b, t2 = new Set(trancadas); t2.add(k);
    const alc = alcancaveis(out, t2);
    const preciso = out.map((t, i) => i).filter(i => i !== idSec && !out[i].secreta);
    if (preciso.every(i => alc.has(i))) { trancadas.add(k); lista.push([a, b]); }
  }
  { // 3b) portas de madeira ou ferro nas passagens (sempre podem ser arrombadas, então nunca isolam o andar)
    const ocupadas = new Set(lista.map(([a, b]) => a + '-' + b)), alvo = 1 + Math.floor(prof / 2);
    let n = 0;
    for (const [a, b] of embaralhar(arestas.slice())) {
      if (n >= alvo) break;
      if (ocupadas.has(a + '-' + b) || (a === 0 && out[0].liga.length < 2)) continue;
      const mat = prof >= 3 && d(2) === 1 ? 'ferro' : 'madeira';
      (out[a].portas = out[a].portas || []).push({ j: b, mat }); (out[b].portas = out[b].portas || []).push({ j: a, mat }); n++;
    }
  }
  const livres = [...alcancaveis(out, trancadas)].filter(i => i !== exit2 && out[i].k !== 'boss' && !out[i].secreta);
  const poePista = (txt, extra) => { const i = pick(livres); (out[i].pistas = out[i].pistas || []).push(Object.assign({ id: novoId(), txt }, extra || {})); };
  for (const [a, b] of lista) {
    const tipo = pick(['charada', 'ordem', 'verdade', 'ordem']);
    let p;
    if (tipo === 'charada') {
      const c = pick(CHARADAS), ops = embaralhar([c.r].concat(c.e));
      p = { tipo, q: c.q, ops, ok: ops.indexOf(c.r) };
      poePista('Um rabisco ao lado de uma charada: "' + c.dica + '"');
    } else if (tipo === 'verdade') p = gerarVerdade();
    else { const g = gerarOrdem(prof); p = g.p; g.dicas.forEach(t => poePista('Uma inscrição sobre os três símbolos (' + p.simb.join(', ') + '): ' + t)); }
    (out[a].trancas = out[a].trancas || []).push({ j: b, p }); (out[b].trancas = out[b].trancas || []).push({ j: a, p });
  }
  // 4) dicas dos segredos: a sala onde a fresta está
  const segs = [];
  out.forEach((t, i) => (t.segredos || []).forEach(j => { if (j > i) segs.push([i, j]); }));
  for (const [a, b] of segs) {
    const alvo = (out[a].secreta ? b : a), ch = prof + ':' + Math.min(a, b) + '-' + Math.max(a, b);
    poePista('Gravado perto do chão: "Uma corrente de ar fria escapa das frestas na parede de ' + out[alvo].nome + '. Vasculhe lá com calma."', { seg: ch, sala: alvo });
  }
  // 4b) páginas do bestiário: criaturas deste andar e do próximo; a sala secreta guarda uma
  { const bes = S.dc.bes || {}, ids = [], vistos = new Set();
    for (const id of [].concat(DC_POOL[prof] || [], DC_POOL[prof + 1] || [], prof === 5 ? ['rei_sem_nome'] : [])) if (!vistos.has(id) && BESTIARIO_DC[id]) { vistos.add(id); ids.push(id); }
    const pares = []; ids.forEach((id, k) => [0, 1, 2].forEach(p => { if (!(bes[id] && bes[id][p])) pares.push({ m: id, p, w: (DC_POOL[prof] || []).includes(id) ? 0 : 1, r: Math.random() }); }));
    pares.sort((a, b) => (a.w - b.w) || (a.r - b.r));
    const escolhidas = pares.slice(0, 3 + (prof >= 3 ? 1 : 0));
    escolhidas.forEach((n, k) => { const sala = k === 0 ? idSec : pick(livres); (out[sala].pistas = out[sala].pistas || []).push({ id: novoId(), txt: 'Página do bestiário', nota: { m: n.m, p: n.p } }); }); }
  // 5) dicas gerais
  for (const t of embaralhar(GERAIS.slice()).slice(0, 2)) poePista(t, { geral: true });
  // posições do mapa (recalcula com a sala secreta)
  const porCam = {}; out.forEach((t, i) => { (porCam[t.cam] = porCam[t.cam] || []).push(i); });
  for (const c in porCam) porCam[c].forEach((id, k) => { out[id].px = (k + 1) / (porCam[c].length + 1); });
  return out;
}
function gerarNivel(prof) { return plantarEnigmas(gerarGrafo(prof), prof); }

/* ---------- bestiário ---------- */
const estudado = id => { const b = S.dc && S.dc.bes && S.dc.bes[id]; return !!(b && b[0] && b[1] && b[2]); };
function fichaMonstro(id) { const m = MONSTROS[id]; return 'PV ' + (m.pvFixo ? m.pvFixo : 'médios ' + Math.round(m.hd * 4.5) + ' (' + m.hd + 'd8)') + ' · CA ' + m.ac + ' · ataque ' + sgn(m.atk) + ' · dano ' + m.dmg + ' · moral ' + m.mor + ' · vale ' + m.xp + ' XP'; }
function revelarNota(p) {
  S.dc.bes = S.dc.bes || {};
  const arr = S.dc.bes[p.nota.m] = S.dc.bes[p.nota.m] || [false, false, false], m = MONSTROS[p.nota.m];
  if (arr[p.nota.p]) { say('<small>Uma página rasgada do bestiário, mas você já tinha essa parte (' + esc(m.nome) + ').</small>'); return; }
  arr[p.nota.p] = true;
  say('<b>Página rasgada do bestiário</b> · ' + esc(m.nome) + ' <small>(parte ' + (p.nota.p + 1) + ' de 3)</small><br><i>' + esc(BESTIARIO_DC[p.nota.m][p.nota.p]) + '</i>' + (p.nota.p === 1 ? '<br><small>' + esc(fichaMonstro(p.nota.m)) + '</small>' : ''), 'lore');
  if (arr[0] && arr[1] && arr[2]) say('Você reuniu o capítulo inteiro. Agora conhece <b>' + esc(m.nome) + '</b>: <b>+1 de ataque</b> contra ele. Anotado no Diário.', 'good');
  else say('<small>Anotado no Diário.</small>');
}

/* ---------- pistas ---------- */
function revelarPista(p, salaNome) {
  const r = dcRes(); r['p:' + p.id] = true;
  if (p.nota) return revelarNota(p);
  S.dc.diario = S.dc.diario || [];
  S.dc.diario.push({ prof: S.dc.prof, txt: p.txt, geral: !!p.geral });
  say('<i>' + esc(p.txt) + '</i>', 'lore');
  if (p.seg) { r['dica:' + p.seg] = true; if (S.f.vasc) delete S.f.vasc[chaveLugar('deepcalls', p.sala)]; say('<small>Anotado no Diário. Vale vasculhar essa sala outra vez.</small>'); }
  else say('<small>Anotado no Diário.</small>');
}
function lerPistasSala() {
  if (S.reg !== 'deepcalls') return;
  const t = cur(); if (!t || !(t.pistas || []).length) return;
  const r = dcRes(), novas = t.pistas.filter(p => !r['p:' + p.id]);
  if (!novas.length) return;
  if (escuro()) { say('Há marcas gravadas nas paredes, mas no escuro você não consegue lê-las. Acenda uma luz.', 'bad'); return; }
  novas.forEach(p => revelarPista(p));
}
function pistasPendentes() {
  const r = dcRes(); const out = [];
  S.dc.salas.forEach(t => (t.pistas || []).forEach(p => { if (!r['p:' + p.id]) out.push(p); }));
  return out;
}
/* Um NPC sussurra uma pista que ainda não foi lida. */
function pistaDeNpc() {
  const pend = pistasPendentes();
  if (!pend.length) return false;
  const prefer = pend.filter(p => !p.geral); revelarPista(pick(prefer.length ? prefer : pend));
  return true;
}

/* ---------- a cena do enigma ---------- */
function cenaEnigma(p, a, b, ok) {
  const r = dcRes(), chave = chaveAresta(a, b);
  const penal = () => { const n = d(6); say('O mecanismo trava e <b>morde</b>: lascas de pedra e ferrugem.', 'bad'); sofrer(n, 'enigma'); if (S.fim) return fimJogo(); };
  const resolve = () => { r['t:' + chave] = true; ganharXP(10 * S.dc.prof); say('<b>Clique.</b> A passagem se abre.', 'good'); ok(); };
  const voltar = B('Deixar para lá', menu);
  let eliminadas = [];
  const mostrar = () => {
    const o = [];
    if (p.tipo === 'charada') {
      p.ops.forEach((t, i) => { if (!eliminadas.includes(i)) o.push(B('Responder: <b>' + esc(t) + '</b>', () => { if (i === p.ok) resolve(); else { eliminadas.push(i); penal(); if (!S.fim) mostrar(); } })); });
      o.push(B('Examinar a inscrição <small>INT CD 13: descarta uma resposta errada · 1 turno</small>', () => avancar(1, () => { const t = teste('INT', 13, 0, 'Examinar o enigma'); if (t.ok) { const erradas = p.ops.map((x, i) => i).filter(i => i !== p.ok && !eliminadas.includes(i)); if (erradas.length > 1) { eliminadas.push(pick(erradas)); say('Uma das respostas não combina com as marcas: você a descarta.', 'good'); } else say('Você não ganha mais nada com isso.'); } else say('As marcas não dizem nada.', 'bad'); mostrar(); })));
    } else if (p.tipo === 'ordem') {
      const perms = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]];
      perms.forEach(pm => o.push(B('Puxar: <b>' + pm.map(i => p.simb[i]).join(' → ') + '</b>', () => { if (pm.join() === p.resp.join()) resolve(); else { penal(); if (!S.fim) mostrar(); } })));
    } else {
      p.portas.forEach((nome, i) => { if (!eliminadas.includes(i)) o.push(B('Abrir a porta <b>' + esc(nome) + '</b>', () => { if (i === p.seguro) resolve(); else { eliminadas.push(i); penal(); if (!S.fim) mostrar(); } })); });
      o.push(B('Estudar as estátuas <small>INT CD 13: descarta uma porta errada · 1 turno</small>', () => avancar(1, () => { const t = teste('INT', 13, 0, 'Estudar as estátuas'); if (t.ok) { const erradas = [0, 1, 2].filter(i => i !== p.seguro && !eliminadas.includes(i)); if (erradas.length > 1) { eliminadas.push(pick(erradas)); say('Uma das portas tem marcas de arranhões do lado de dentro. Você a descarta.', 'good'); } else say('Você já descartou o que dava.'); } else say('Elas só olham de volta.', 'bad'); mostrar(); })));
    }
    o.push(voltar);
    opts(o);
  };
  if (escuro()) { say('Há algo na porta, mas no escuro você só toca pedra fria. Acenda uma luz para ler o enigma.', 'bad'); return menu(); }
  if (p.tipo === 'charada') say('Uma porta de pedra com uma boca entalhada. A boca sussurra: <i>"' + esc(p.q) + '"</i>');
  else if (p.tipo === 'ordem') say('Uma porta com três alavancas, marcadas <b>' + p.simb.join('</b>, <b>') + '</b>. Elas precisam ser puxadas numa ordem certa. Em algum lugar deste andar, alguém gravou como.');
  else { say('Três estátuas guardam três portas. Só uma porta é segura, e só uma estátua diz a verdade. Uma inscrição avisa: <i>"Ouça-as."</i>'); p.sts.forEach((s, i) => say('Estátua <b>' + esc(p.portas[i]) + '</b>: <i>"' + esc(falaEstatua(s, p.portas)) + '"</i>')); }
  mostrar();
}

/* Vasculhar também procura passagens ocultas na sala (só no Chamado Profundo). */
function procurarSegredo() {
  if (S.reg !== 'deepcalls') return;
  const t = cur(), ocultos = (t.segredos || []).filter(j => !segredoAchado(S.loc, j));
  if (!ocultos.length) return;
  const ch = chaveAresta(S.loc, ocultos[0]), dica = !!dcRes()['dica:' + ch];
  const r = teste('INT', dica ? 10 : 14, 0, 'Procurar passagens', 'percepcao');
  if (r.ok) { dcRes()['s:' + ch] = true; say('Uma lâmina de pedra gira sem barulho. <b>Uma passagem oculta!</b>', 'good'); }
}

/* ---------- O Rei Sem Nome: a coroa roubada e o perseguidor ----------
   Um teste difícil de DES/furtividade rouba a Coroa em pré-combate ou em combate: CD 19 com o Rei desperto, CD 15 se algo o derrubou (sono ou encanto).
   Depois ele caça o jogador pelos cinco andares até a saída do andar 1. Em cada turno ele anda às cegas pelo grafo da masmorra
   (90% dos passos seguem o rastro da Coroa; 1d10 = 1 anda ao acaso) e sempre usa as escadas que alcança; na mesma sala, a luz o denuncia e, no escuro, vale um teste difícil de furtividade.
   A vida dele persiste entre os encontros. */
let DESTINO = null;
const reiR = () => (S.f && S.f.rei) || null;
const reiAtivo = () => { const R = reiR(); return !!(R && (R.fase === 'dorme' || R.fase === 'caca')); };
const reiCacando = () => { const R = reiR(); return !!(R && R.fase === 'caca'); };
const reiDormindo = () => { const z = S.f.reiSono; return !!(z && S.tempo.turno - z.turno < 4); };
function reiNoTrono() { const t = S.reg === 'deepcalls' && S.dc.prof === 5 && S.dc.salas && S.dc.salas[S.loc]; return !!(t && t.foes && t.foes[0] === 'rei_sem_nome'); }
/* Furtar a Coroa: CD 19 com o Rei desperto, 15 se ele estiver dormindo (qualquer efeito de sono ou de encanto que o derrube facilita). */
const cdCoroa = f => ((f && f.dorme > 0) || reiDormindo()) ? 15 : 19;
function roubarCoroaPre(f, lutar) {
  const dormia = reiDormindo(), r = teste('DES', cdCoroa(f), 0, 'Roubar a Coroa', 'furtivo');
  if (!r.ok) { S.f.reiSono = null; say(dormia ? 'O ouro velho tilinta. <b>O Rei Sem Nome abre os olhos.</b>' : 'O ouro velho tilinta. <b>O Rei Sem Nome vira o rosto que não tem</b> na sua direção.', 'bad'); return lutar('foe'); }
  coroaFurtada(f, 'pre', dormia);
  menu();
}
function roubarCoroaCombate(f) {
  const dormia = f.dorme > 0, r = teste('DES', cdCoroa(f), 0, 'Roubar a Coroa', 'furtivo');
  if (!r.ok) { f.dorme = 0; say(dormia ? 'Seus dedos roçam o ouro velho e <b>' + esc(f.nome) + ' abre os olhos</b>.' : 'Seus dedos roçam o ouro velho, mas <b>' + esc(f.nome) + '</b> afasta a sua mão.', 'bad'); return fimTurnoPC(); }
  coroaFurtada(f, 'combate');
  fimTurnoPC();
}
function coroaFurtada(f, modo, dormia) {
  const idx = S.dc.salas.length - 1;
  darItem('coroa'); S.f.coroaTomada = true; S.f.reiSono = null;
  S.f.rei = { coroa: true, fase: modo === 'combate' ? 'combate' : 'dorme', hp: Math.max(1, f.hp), max: f.max, levantou: !!f.levantou, prof: 5, sala: idx, chave: 'dc5:' + idx, acorda: S.tempo.turno + 1, espera: 0 };
  say('<b>A Coroa do Príncipe é sua.</b> O ouro velho pesa como uma lápide. ' + (modo === 'combate' ? (dormia ? 'O Rei continua adormecido, por enquanto.' : 'O Rei, em meio à luta, ainda não percebeu.') : 'O Rei ainda não percebeu. Saia daqui antes que perceba.'), 'good');
  say('<small>Quando acordar, o Rei vai caçá-lo, às cegas, pela masmorra inteira. A saída é a escada do andar 1.</small>');
  if (modo === 'combate' && C) {
    C.o.loot = [];
    const ow = C.o.onWin;
    C.o.onWin = () => { reiFimCombate(f, true); if (ow) ow(); else menu(); };
    C.o.onFlee = () => { reiFimCombate(f, false); reiFugir(); };
  }
}
function reiFimCombate(f, venceu) {
  const R = reiR(); if (!R) return;
  R.hp = Math.max(0, f.hp); R.levantou = !!f.levantou;
  if (venceu || f.morto) { R.fase = 'morto'; S.f.reiSemNomeMorto = true; if (R.chave) S.feito[R.chave] = true; }
  else { R.fase = 'caca'; R.espera = 2; }
}
function reiFugir() {
  const lig = (S.dc.salas[S.loc] && S.dc.salas[S.loc].liga) || [];
  const livres = lig.filter(j => !(trancaEntre(S.loc, j) && !trancaResolvida(S.loc, j)) && !bloqueada(S.loc, j));
  const i = pick(livres.length ? livres : lig);
  if (i === undefined) return menu();
  say('Você corre para <b>' + esc(nomeLugar(i)) + '</b> com a Coroa apertada contra o peito. Atrás de você, o Rei Sem Nome recomeça a procurar, às cegas.', 'bad');
  avancar(1, () => entrar(i));
}
function nivelDC(p) { S.dc.niveis = S.dc.niveis || {}; if (!S.dc.niveis[p]) S.dc.niveis[p] = gerarNivel(p); return S.dc.niveis[p]; }
const bloqueadaEm = (prof, a, b) => !!dcRes()['b:' + prof + ':' + Math.min(a, b) + '-' + Math.max(a, b)];
function distDC(niv, de, prof) {   // com prof, ignora as passagens soterradas (o Rei não atravessa o desabamento)
  const dist = { [de]: 0 }, q = [de];
  while (q.length) { const a = q.shift(); for (const b of niv[a].liga) if (dist[b] === undefined && !(prof && bloqueadaEm(prof, a, b))) { dist[b] = dist[a] + 1; q.push(b); } }
  return dist;
}
function reiMover() {
  const R = S.f.rei, niv = nivelDC(R.prof), aqui = niv[R.sala];
  const op = aqui.liga.filter(s => !bloqueadaEm(R.prof, R.sala, s)).map(s => ({ p: R.prof, s }));   // o Rei não atravessa o que o desabamento soterrou
  const sobe = (R.sala === 0 && R.prof > 1) ? { p: R.prof - 1, s: nivelDC(R.prof - 1).length - 1 } : null;
  const desce = (R.sala === niv.length - 1 && R.prof < 5) ? { p: R.prof + 1, s: 0 } : null;
  if (sobe) op.push(sobe); if (desce) op.push(desce);
  if (!op.length) return;   // sala sem ligações visíveis: ele fica onde está
  /* Escadas: assim que as alcança no sentido certo, ele sempre as usa. Nos demais passos, 1d10: 1 = anda ao acaso (pode acertar por sorte); 2 a 10 = segue o rastro (90%). */
  let esc_ = null;
  if (sobe && R.prof > S.dc.prof) esc_ = sobe;
  else if (desce && R.prof < S.dc.prof) esc_ = desce;
  else if (d(10) > 1) {
    const alvo = R.prof === S.dc.prof ? (DESTINO !== null ? DESTINO : S.loc) : (R.prof > S.dc.prof ? 0 : niv.length - 1);
    const dist = distDC(niv, alvo, R.prof), mesmos = op.filter(x => x.p === R.prof);
    if (!mesmos.length) return;
    const m = Math.min(...mesmos.map(x => dist[x.s] === undefined ? 99 : dist[x.s]));
    esc_ = pick(mesmos.filter(x => (dist[x.s] === undefined ? 99 : dist[x.s]) === m));
  }
  if (!esc_) esc_ = pick(op);
  const trocou = esc_.p !== R.prof;
  R.prof = esc_.p; R.sala = esc_.s;
  if (trocou && R.prof === S.dc.prof) say('<small>Passos pesados chegam pela escada.</small>', 'bad');
}
function reiTick(cont) {
  const R = reiR();
  if (!R || S.reg !== 'deepcalls') return false;
  if (R.fase === 'dorme') {
    if (S.tempo.turno >= R.acorda) { R.fase = 'caca'; R.espera = 0; say('<b>Um som sem boca atravessa a pedra.</b> O Rei Sem Nome acordou e sente a falta da Coroa. Ele começa a procurá-lo, às cegas, pelos corredores.', 'bad'); }
    return false;
  }
  if (R.fase !== 'caca') return false;
  if (R.espera > 0) { R.espera--; return false; }
  reiMover();
  return reiProcurar(cont);
}
function reiProcurar(cont) {
  const R = S.f.rei;
  if (R.prof !== S.dc.prof) return false;
  const aqui = DESTINO !== null ? DESTINO : S.loc;
  if (R.sala === aqui) return DESTINO !== null ? false : reiAchar(cont);
  const dist = distDC(S.dc.salas, aqui)[R.sala];
  if (dist === 1) say('<small>Passos pesados na sala ao lado. Um arrastar de ouro velho.</small>', 'bad');
  else if (dist === 2 && Math.random() < 0.5) say('<small>Algo grande anda por perto, tateando as paredes.</small>', 'bad');
  return false;
}
/* Mesma sala: a luz denuncia; no escuro, teste difícil de furtividade (sem a desvantagem do escuro, que já é o motivo do teste). Devolve true se começou o combate. */
function reiAchar(cont) {
  if (!escuro()) { say('A luz o denuncia. <b>O Rei Sem Nome vira o rosto que não tem</b> na sua direção.', 'bad'); reiConfronto(cont, false); return true; }
  const r = teste('DES', 15, 0, 'Esconder-se do Rei', 'furtivo', { semEscuro: true });
  if (r.ok) { say('Você prende a respiração. O Rei passa a um palmo de você, procurando às cegas.', 'good'); return false; }
  say('Ele pára. O rosto que não tem se vira devagar para você.', 'bad');
  reiConfronto(cont, true);
  return true;
}
function reiConfronto(cont, surpreende) {
  const R = S.f.rei, f = inst('rei_sem_nome', 0, 1);
  f.max = R.max || f.max; f.hp = Math.min(f.max, Math.max(1, R.hp)); f.levantou = !!R.levantou;
  R.fase = 'combate';
  iniciarCombate([f], { tier: 4, loot: false, parley: false, surp: surpreende ? 'foe' : undefined,
    onWin: () => { reiFimCombate(f, true); (cont || menu)(); },
    onFlee: () => { reiFimCombate(f, false); reiFugir(); } });
}
function reiEscapou() {
  const R = reiR(); if (!R) return;
  R.fase = 'fim'; S.f.coroaFugida = true;
  say('<b>Você cruza o limiar.</b> O Rei Sem Nome não passa da escada: a luz do dia o desfaz como névoa, e ele volta ao trono que não é mais dele. A Coroa é sua.', 'good');
  ganharXP(300);
}
