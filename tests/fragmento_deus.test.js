let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} };
const ev=[]; FX=(n,o)=>ev.push({n,o:o||{}});
const dd=dado; dado=()=>{}; const sy=say; const logs=[]; say=(h)=>logs.push(h); const mr=Math.random;
criarPersonagem('T','humano','guerreiro',{FOR:14,DES:14,CON:12,INT:10,SAB:10,CAR:10}); const pc=S.pc; pc.hp=pc.maxhp=300; S.reg='deepcalls'; pc.tochaTurnos=9;
const luta=(hp)=>{ const foe=inst('deus_caido',0,1); foe.hp=hp||foe.max; C={foes:[foe],o:{},rodada:2,surp:null,fugiu:false,ordemPC:true}; ev.length=0; logs.length=0; return foe; };
const rnd=(v)=>{ Math.random=()=>v; };
/* fases por PV */
{ const g=luta(); ok(faseDeus(g)===1,'fase I cheio'); g.hp=Math.floor(g.max*.6); ok(faseDeus(g)===2,'fase II'); g.hp=Math.floor(g.max*.3); ok(faseDeus(g)===3,'fase III'); }
/* luz que falha: d6 1-2 não cega, deixa o Fragmento exposto e a CA volta no turno seguinte */
{ const g=luta(), ac0=g.ac; pc.b.cego=0; rnd(0); deusLuz(g); Math.random=mr; ok(ev.some(e=>e.n==='pulsoDivino'&&e.o.falha),'falha emite pulso falho'); ok(!pc.b.cego,'lâmpada falhando não cega'); ok(g.ac===ac0-2&&g.acFalha,'CA -2 exposto');
  rnd(0); g.hp=g.max; const r=turnoDeus(g); Math.random=mr; ok(g.ac===ac0,'CA restaurada no turno seguinte'); ok(typeof r==='boolean','turnoDeus retorna booleano'); }
/* luz normal cega se falhar a salvaguarda; clarão duplo CD 15 */
{ const g=luta(); pc.b.cego=0; rnd(.5); deusLuz(g); Math.random=mr; ok(ev.some(e=>e.n==='pulsoDivino'&&e.o.cegou===true)&&pc.b.cego===2,'pulso normal cega'); pc.b.cego=0; ev.length=0; rnd(.97); deusLuz(g); Math.random=mr; ok(ev.some(e=>e.n==='pulsoDivino'&&e.o.dupla),'clarão duplo'); }
/* anúncio de fase e conjuração: fase II só conjura, sem dano */
{ const g=luta(); g.hp=Math.floor(g.max*.6); pc.hp=300; let k=0; rnd(.7); /* d6=5 → dardo na fase II */ const r=turnoDeus(g); Math.random=mr; ok(r===true&&g.conj===true,'conjura (turno inteiro)'); ok(pc.hp===300,'conjurar não causa dano'); ok(ev.some(e=>e.n==='conjurar'&&!e.o.fim),'fx conjurar'); ok(g.fase===2&&ev.some(e=>e.n==='pulsoDivino'&&e.o.nova),'anuncia fase II');
  /* sem a vez do jogador o dardo espera */
  rnd(.1); const r2=turnoDeus(g); Math.random=mr; ok(r2===true&&pc.hp===300&&g.conj,'dardo espera a vez do jogador');
  g.vez=true; rnd(.5); turnoDeus(g); Math.random=mr; ok(pc.hp<300&&pc.hp<=300-4&&!g.conj,'dardo crítico automático: '+(300-pc.hp)); ok(ev.some(e=>e.n==='tiro'&&e.o.magico&&e.o.crit&&e.o.acerto),'tiro mágico crítico'); }
/* defender reduz à metade */
{ const g=luta(); g.hp=Math.floor(g.max*.6); g.conj=true; g.vez=true; pc.hp=300; pc.b.defender=1; rnd(.99); deusDardo(g); Math.random=mr; const d1=300-pc.hp; pc.hp=300; pc.b.defender=0; g.conj=true; rnd(.99); deusDardo(g); Math.random=mr; const d2=300-pc.hp; ok(d1>0&&d1<=Math.ceil(d2/2)+1,'defesa reduz o dardo: '+d1+' vs '+d2); }
/* interrupção ao ferir 25% */
{ const g=luta(); g.hp=Math.floor(g.max*.6); g.conj=true; g.hpConj=g.hp; ev.length=0; danoFoe(g,1); ok(!g.conj,'qualquer dano interrompe (regra OSR)'); ok(ev.some(e=>e.n==='conjurar'&&e.o.falhou),'fx falhou'); g.conj=true; g.hpConj=g.hp; ev.length=0; danoFoe(g,0); }
/* relógio de 2d6 segundos */
{ const g=luta(); g.hp=Math.floor(g.max*.6); g.conj=true; g.vez=false; rnd(0); relogioDeus(); ok(C.relogio&&C.relogio.ms===2000,'2d6 mínimo = 2s'); limpaRelogio(); ok(!C.relogio,'limpa'); rnd(.99); relogioDeus(); ok(C.relogio.ms===12000,'2d6 máximo = 12s'); limpaRelogio(); Math.random=mr;
  /* expira: perde a vez e o disparo sai */
  const fim0=fimTurnoPC; let fimC=0; fimTurnoPC=()=>{ fimC++; }; pc.hp=300; pc.b.defender=0; C.relogio={ms:1,ini:1}; rnd(.5); expiraDeus(C,g); Math.random=mr; ok(pc.hp<300&&!g.conj&&g.pula&&fimC===1,'expira: dardo dispara, pula o turno dele, jogador perde a vez');
  const hp1=pc.hp; rnd(.5); ok(turnoDeus(g)===true&&pc.hp===hp1&&!g.pula,'turno dele pulado'); Math.random=mr;
  /* C trocado: callback velho não faz nada */ g.conj=true; const C0=C; C={foes:[g],o:{}}; pc.hp=300; expiraDeus(C0,g); ok(pc.hp===300,'combate novo ignora timer velho'); C=C0;
  fimTurnoPC=fim0; }
/* lente gravitacional */
{ const g=luta(); fxErroDe(g,'espada_longa','main',false); ok(ev.some(e=>e.n==='lente'),'golpe que erra o Fragmento vira lente'); ev.length=0; const g2=luta(); g2.id='goblin'; fxErroDe(g2,'espada_longa','main',false); ok(!ev.some(e=>e.n==='lente')&&ev.some(e=>e.n==='erro'),'outros inimigos seguem com erro comum');
  const g3=luta(); ev.length=0; fxFlecha(g3,false,false,false); ok(!ev.find(e=>e.n==='flecha').o.lente,'fase I: flecha erra comum'); g3.hp=Math.floor(g3.max*.5); ev.length=0; fxFlecha(g3,false,false,false); ok(ev.find(e=>e.n==='flecha').o.lente,'fase II: flecha engolida pela lente'); ev.length=0; fxFlecha(g3,true,false,false); ok(!ev.find(e=>e.n==='flecha').o.lente,'acerto sem lente'); }
/* conjurando: CA +4 até acabar; o dardo também mira aliados */
{ const g=luta(); g.hp=Math.floor(g.max*.6); const ac0=g.ac; rnd(.7); turnoDeus(g); Math.random=mr; ok(g.conj&&g.ac===ac0+4,'conjurando: CA +4'); danoFoe(g,1); ok(!g.conj&&g.ac===ac0,'CA volta ao interromper');
  const g2=luta(); g2.hp=Math.floor(g2.max*.6); g2.conj=true; g2.vez=true; g2.acConj=true; g2.ac+=4; deusDardo(g2); ok(g2.ac===g2.m.ac,'CA volta ao disparar');
  S.pc.comp=[Object.assign({id:'irmao',max:30,hp:30},COMPANHEIROS.irmao)]; let nAl=0,nPc=0,dmgAl=false; for(let i=0;i<40;i++){ const g3=luta(); g3.conj=true; pc.hp=300; S.pc.comp[0].hp=500; ev.length=0; deusDardo(g3); if(S.pc.comp[0].hp<500) dmgAl=true; const t=ev.find(e=>e.n==='tiro'); if(t&&t.o.lado) nAl++; else nPc++; } ok(nAl>8&&nPc>8,'dardo mira jogador e aliado: '+nPc+'/'+nAl); ok(dmgAl,'aliado sofre dano'); S.pc.comp=[]; }
/* abatido durante a conjuração */
{ const g=luta(); g.hp=5; g.conj=true; g.hpConj=g.hp; ev.length=0; danoFoe(g,99); ok(g.morto&&!g.conj,'morte limpa conj'); ok(ev.some(e=>e.n==='conjurar'&&e.o.fim&&e.o.falhou),'morte dispersa a animação'); ok(MONSTROS.deus_caido.hd>=12&&MONSTROS.deus_caido.ac>=18,'mais resistente'); }
Math.random=mr; say=sy; dado=dd;
console.log(f?'FALHAS '+f:'OK unit53');
