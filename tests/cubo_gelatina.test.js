let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} };
const seq=a=>{ let i=0; Math.random=()=>a[Math.min(i++,a.length-1)]; };
const ev=[]; FX=(n,o)=>ev.push({n,o:o||{}}); const dd=dado; dado=()=>{}; const sy=say; const logs=[]; say=(h)=>logs.push(h); const mr=Math.random; const rnd=v=>{ Math.random=()=>v; };
criarPersonagem('T','humano','guerreiro',{FOR:14,DES:12,CON:12,INT:10,SAB:12,CAR:12}); let pc=S.pc; pc.hp=pc.maxhp=30; S.reg='deepcalls'; garantirNivel(1);
const luta=(id)=>{ const foe=inst(id||'goblin',0,1); foe.hp=foe.max=40; foe.ac=5; C={foes:[foe],o:{},rodada:1,mortos:0,xp:0}; ev.length=0; logs.length=0; return foe; };
const mkc=()=>{ const g=inst('gelatina_fria',0,1); C={foes:[g],o:{},rodada:1,pcPerde:0,ordemPC:true}; pc.comp=[]; pc.hp=pc.maxhp=40; return g; };
{ const g=inst('gelatina_fria',0,1); ok(g.ac===10&&g.atk===3&&g.xp===90&&g.max===34,'ficha básica, com mais vida (34 PV)'); ok(g.flut>=1&&g.flut<=4,'tesouro 1d4'); }
/* engolfar: DES falha */
{ const g=mkc(); pc.atr.DES=10; rnd(0); engolfar(g,false); Math.random=mr; ok(!!C.engol&&C.engol.resp>=1,'engolfado com fôlego = mod CON (mín 1)'); }
{ const g=mkc(); rnd(.99); engolfar(g,false); Math.random=mr; ok(!C.engol,'passa na salvaguarda de DES: não engolfa'); }
/* digerir: ácido + fôlego + sufocar */
{ const g=mkc(); pc.atr.CON=10; C.engol={f:g,resp:1,turnos:0}; const h=pc.hp; rnd(.99); digerir(g); Math.random=mr; ok(pc.hp<h&&C.engol.resp===0,'1d8 ácido e fôlego acaba'); const h2=pc.hp; rnd(.99); digerir(g); Math.random=mr; ok(h2-pc.hp>=2,'sufocando: ácido + 1d6'); }
/* paralisia por ácido: CON 12 */
{ const g=mkc(); rnd(0); toqueAcido(g); Math.random=mr; ok(C.pcPerde>=1&&C.pcPerde<=4&&C.pcCausa==='par','toque paralisa 1d4'); }
{ const g=mkc(); rnd(.99); toqueAcido(g); Math.random=mr; ok(C.pcPerde===0,'resiste ao toque'); }
/* turno do cubo engolfado: sem ataque normal, só digere */
{ const g=mkc(); C.engol={f:g,resp:3,turnos:0}; const dl=[]; dado=(h)=>dl.push(h); rnd(.5); try{ turnoInimigos(()=>{}); }catch(e){} Math.random=mr; dado=()=>{}; ok(!dl.some(h=>/ataca: d20/.test(h)),'não ataca: digere'); ok(C.engol.turnos===1,'contou o turno'); }
/* tocha apagada ao engolfar */
{ const g=mkc(); pc.tochaTurnos=8; engolfar(g,true); ok(pc.tochaTurnos===0,'tocha apagada e perdida'); }
/* escapar e aliado puxar */
{ const g=mkc(); C.engol={f:g,resp:3,turnos:0}; libertar('x'); ok(!C.engol,'libertar'); }
{ const g=mkc(); C.engol={f:g,resp:3,turnos:0}; pc.comp=[{id:'soldado',nome:'S',hp:20,max:20,ac:12,atk:1,dmg:'1d6'}]; rnd(.99); turnoCompanheiros(); Math.random=mr; ok(!C.engol&&pc.comp[0].hp<20,'aliado puxa com sucesso e queima'); C.engol={f:g,resp:3,turnos:0}; pc.comp[0].hp=20; rnd(0); turnoCompanheiros(); Math.random=mr; ok(!!C.engol&&pc.comp[0].hp<20,'aliado falha e também queima'); pc.comp=[]; }
/* imunidade a frio */
/* morrer: libera */
{ const g=mkc(); C.engol={f:g,resp:3,turnos:0}; g.hp=1; danoFoe(g,99,true); ok(!C.engol&&g.morto,'abater o cubo liberta'); }
/* imunidades por tipo */
{ const m=MONSTROS.gelatina_fria; ok(m.mindless&&m.imuneFrio&&m.apagaSempre,'imune a mente, frio e apaga fogo'); }
/* pré-combate: falhou na percepção, o cubo ocupa a passagem */
{ ambiente=()=>({txt:'escuridão',luz:false,fogo:false,escuro:true}); C=null; pc.comp=[]; S.fim=false;
  rnd(0); cenaCombate({k:'enc',foes:['gelatina_fria'],n:1}); Math.random=mr;
  const t=OPTS.map(x=>x.t||x.label||'').join('|'); ok(/Avançar/.test(t)&&!/Esgueirar/.test(t)&&!/Atacar/.test(t),'falhou: sem esgueirar, só avançar');
  const av=OPTS.find(x=>/Avançar/.test(x.t||x.label||'')); rnd(.99); try{ av.fn?av.fn():av.f&&av.f(); }catch(e){ console.log(e.message); } Math.random=mr;
  ok(C&&C.engol,'avançar: engolfado (armadilha)'); }
{ ambiente=()=>({txt:'escuridão',luz:false,fogo:false,escuro:true}); C=null; pc.comp=[]; S.fim=false;
  rnd(.99); cenaCombate({k:'enc',foes:['gelatina_fria'],n:1}); Math.random=mr;
  const t=OPTS.map(x=>x.t||x.label||'').join('|'); ok(/Esgueirar/.test(t)&&!/Avançar pelo/.test(t),'notou: opções normais'); }
/* v116: avanço do cubo, recuo, aliado engolfado */
{ ambiente=()=>({txt:'luz',luz:true,fogo:false,escuro:false}); C=null; pc.comp=[{id:'soldado',nome:'Sol',hp:30,max:30,ac:12,atk:1,dmg:'1d6'}]; S.fim=false; pc.hp=pc.maxhp=40;
  iniciarCombate([inst('gelatina_fria',0,1)],{semEmboscada:true,cuboVisto:true}); const g=C.foes[0]; C.engol=null; C.pcPerde=0; S.fim=false; pc.hp=pc.maxhp=40; pc.comp.forEach(x=>{x.engol=null;x.hp=30}); g.segura=null;
  ok(C.cubo&&C.cubo.recuos>=1&&C.cubo.recuos<=6,'cubo: d6 de recuos no início');
  C.cubo.recuou=true; const h0=pc.hp; ok(turnoCubo(g)===true&&!C.engol&&pc.hp===h0,'grupo recuou: cubo não alcança ninguém'); C.cubo.recuou=false;
  const c=pc.comp[0]; seq([0]); const r=engolfarAl(g,c); Math.random=mr; ok(r&&c.engol&&g.segura===c,'aliado pode ser engolfado'); 
  const hh=c.hp; seq([.5]); turnoCubo(g); Math.random=mr; ok(c.hp<hh,'cubo digere o aliado engolfado');
  seq([.99]); matar(g,false); Math.random=mr; ok(!c.engol,'matar o cubo liberta o aliado');
  C=null; }
{ ambiente=()=>({txt:'luz',luz:true,fogo:false,escuro:false}); C=null; pc.comp=[{id:'soldado',nome:'Sol',hp:30,max:30,ac:12,atk:1,dmg:'1d6'}]; S.fim=false; pc.hp=pc.maxhp=40;
  iniciarCombate([inst('gelatina_fria',0,1)],{semEmboscada:true,cuboVisto:true}); C.engol=null; C.pcPerde=0; S.fim=false; C.cubo.recuos=2; menuCombate(); let t=OPTS.map(x=>x.t||x.label||'').join('|'); ok(/Se afastar do cubo/.test(t)&&/restam 2/.test(t),'opção Se afastar do cubo');
  C.cubo.recuos=0; menuCombate(); t=OPTS.map(x=>x.t||x.label||'').join('|'); ok(!/Se afastar do cubo/.test(t),'sem recuos: só fugir ou enfrentar');
  C.engol=null; C.pcPerde=0; pc.comp[0].engol={f:C.foes[0],resp:2,turnos:0}; let cd=null; const tt=teste; teste=(a,c2)=>{ if(cd===null) cd=c2; return {ok:false,total:0}; }; fugir(); teste=tt; ok(cd===null,'fugir bloqueado com aliado engolfado'); pc.comp[0].engol=null; pc.comp[0].dorme=2; cd=null; const tt2=teste; teste=(a,c2)=>{ if(cd===null) cd=c2; return {ok:false,total:0}; }; fugir(); teste=tt2; ok(cd===10+1+2,'fugir: +2 de CD com aliado paralisado ('+cd+')'); C=null; pc.comp=[]; }
{ const g=inst('gelatina_fria',0,1); ok(g.tags.includes('lodo')&&g.m.mindless,'cubo é Limo de mente primitiva'); }
Math.random=mr; say=sy; dado=dd;
console.log(f?'FALHAS '+f:'OK unit59');
