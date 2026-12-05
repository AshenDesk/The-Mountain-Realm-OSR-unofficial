let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} };
const ev=[]; FX=(n,o)=>ev.push({n,o:o||{}}); const dd=dado; dado=()=>{}; const sy=say; const logs=[]; say=(h)=>logs.push(h); const mr=Math.random; const rnd=v=>{ Math.random=()=>v; };
criarPersonagem('T','humano','guerreiro',{FOR:14,DES:12,CON:12,INT:10,SAB:12,CAR:12}); let pc=S.pc; pc.hp=pc.maxhp=30; S.reg='deepcalls'; garantirNivel(1);
const luta=(id)=>{ const foe=inst(id||'goblin',0,1); foe.hp=foe.max=40; foe.ac=5; C={foes:[foe],o:{},rodada:1,mortos:0,xp:0}; ev.length=0; logs.length=0; return foe; };
/* sono: rolagem de 1d6 visível */
{ const dl=[]; dado=(h)=>dl.push(h); const dm=inst('dama_sombria',0,1); C={foes:[dm],o:{},rodada:1,pcPerde:0,ordemPC:true}; pc.comp=[]; rnd(0); try{ turnoInimigos(()=>{}); }catch(e){} Math.random=mr; ok(dl.some(h=>/Sono: d6\[1\]/.test(h)),'mostra a rolagem de 1d6 do Sono'); dado=()=>{}; }
/* arqueiros: sorteio permanente, marcado, com drop */
{ let a=0,n=0; for(let i=0;i<200;i++){ const e=inst('esqueleto_elfico',0,1); const t1=tipoTiro(e); const t2=tipoTiro(e); ok(t1===t2,'permanente'); if(t1) a++; n++; } ok(a>80&&a<160,'~60% dos Costelas Élficas usam arco: '+a);
  ok(tipoTiro(inst('lobo',0,1))===null&&tipoTiro(inst('deus_caido',0,1))===null,'feras e o Fragmento não usam arco');
  rnd(0); const g=inst('goblin',0,1),g2=inst('goblin',1,2); g.arco=undefined; Math.random=mr; const lg=[]; say=(h)=>lg.push(h); iniciarCombate([inst('esqueleto_elfico',0,2),inst('esqueleto_elfico',1,2)],{tier:1,loot:false,onWin:()=>{},onFlee:()=>{}}); say=(h)=>logs.push(h);
  ok(C.foes.some(x=>x.arco!==undefined),'sorteio no início do combate');
  /* drop */ const e=inst('esqueleto_elfico',0,1); e.arco=true; C={foes:[e],o:{loot:false},rodada:1,mortos:0,xp:0}; matar(e); ok(C.arcoCaiu,'arqueiro caído marca o drop'); const antes=pc.inv.filter(i=>i==='arco_curto').length; vitoria(); ok(pc.inv.filter(i=>i==='arco_curto').length===antes+1,'arco cai do arqueiro'); }
/* contra-ataque com arco e sem lâmina: apunhala com flecha */
{ pc.inv=['arco_curto','racao']; pc.eq.arma='arco_curto'; pc.eq.duasMaos=true; ok(!laminaNaMochila(),'sem lâminas'); const g=luta(); atacarFoe(g,false,'main',{contra:true}); ok(logs.some(l=>/apunhala .* com uma flecha/.test(l)),'narra a apunhalada'); ok(!ev.some(e=>e.n==='flecha')&&ev.some(e=>e.n==='golpe'||e.n==='critico'),'animação de estocada, não de disparo');
  pc.inv.push('adaga'); ok(laminaNaMochila(),'com lâmina'); const g2=luta(); atacarFoe(g2,false,'main',{contra:true}); ok(!logs.some(l=>/apunhala/.test(l)),'com lâmina na mochila não narra a apunhalada'); }
/* lança */
{ pc.inv=['lanca','racao']; pc.eq={arma:'lanca',arma2:null,armadura:null,escudo:null,duasMaos:false}; const g=luta(); rnd(.99); const r=arremessarLanca(g,false); Math.random=mr; ok(r==='morto'||r==='ferido','lança acerta'); ok(!pc.inv.includes('lanca')&&!pc.eq.arma,'sai da mão e da mochila'); ok(C.lancas.length===1&&ev.some(e=>e.n==='flecha'&&e.o.tam===1.7),'projétil de lança');
  /* alvo abatido: recuperável em combate */
  g.hp=1; g.morto=false; C.lancas[0].alvo=g; matar(g); ok(C.lancas.some(l=>!l.fim&&l.alvo.morto),'recuperável ao abater o alvo'); devolverLanca(C.lancas[0],'ok'); ok(pc.inv.includes('lanca')&&pc.eq.arma==='lanca','recuperada e reequipada');
  /* fim da luta: recolhe ou perde (1 em 6) */
  const g3=luta(); rnd(.99); arremessarLanca(g3,false); Math.random=mr; rnd(.5); devolverLancas(true); Math.random=mr; ok(pc.inv.includes('lanca'),'recolhida após o combate'); 
  const g4=luta(); rnd(.99); arremessarLanca(g4,false); Math.random=mr; rnd(0); devolverLancas(true); Math.random=mr; ok(!pc.inv.includes('lanca'),'1 em 6: perdida'); 
  pc.inv=['lanca']; pc.eq.arma='lanca'; const g5=luta(); rnd(.99); arremessarLanca(g5,false); Math.random=mr; devolverLancas(false); ok(!pc.inv.includes('lanca'),'fuga: deixa para trás');
  /* furtivo pré-combate */ pc.inv=['lanca']; pc.eq.arma='lanca'; const g6=luta(); C.o={abertura:'lanca'}; rnd(.99); const rr=disparoAbertura(); Math.random=mr; ok(['morto','ferido'].includes(rr),'abertura furtiva com lança'); C.surp=null; const op0=OPTS; }
/* várias lanças: arremessa de novo, mesmo com outra arma na mão */
{ pc.inv=['lanca','lanca','lanca','espada_longa']; pc.eq={arma:'espada_longa',arma2:null,armadura:null,escudo:null,duasMaos:false}; const g=luta(); g.hp=g.max=200; rnd(.99); arremessarLanca(g,false); arremessarLanca(g,false); Math.random=mr; ok(pc.inv.filter(i=>i==='lanca').length===1,'duas lanças saíram'); ok(pc.eq.arma==='espada_longa','arma equipada preservada'); ok(C.lancas.length===2,'duas lanças no campo');
  C.lancas.forEach(l=>{l.alvo.morto=true;}); rnd(.5); devolverLancas(true); Math.random=mr; ok(pc.inv.filter(i=>i==='lanca').length===3&&pc.eq.arma==='espada_longa','recolhe todas e mantém a espada');
  pc.inv=['lanca','lanca']; pc.eq.arma='lanca'; const g2=luta(); g2.hp=g2.max=200; rnd(.99); arremessarLanca(g2,false); Math.random=mr; ok(pc.eq.arma==='lanca'&&pc.inv.length===1,'com outra na mochila continua armado'); rnd(.99); arremessarLanca(g2,false); Math.random=mr; ok(!pc.eq.arma,'última lança: mão vazia'); }
Math.random=mr; say=sy; dado=dd;
console.log(f?'FALHAS '+f:'OK unit57');
