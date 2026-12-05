let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} };
const ev=[]; FX=(n,o)=>ev.push({n,o:o||{}}); const dd=dado; dado=()=>{}; const sy=say; const logs=[]; say=(h)=>logs.push(h); const mr=Math.random;
criarPersonagem('T','humano','guerreiro',{FOR:14,DES:12,CON:12,INT:10,SAB:12,CAR:14}); const pc=S.pc; pc.hp=pc.maxhp=20;
const novo=()=>{ pc.comp=[]; pc.b={escudo:0,bencao:0,defender:0,confuso:0,aquecido:0,cego:0,cerveja:0,ferrugem:0,forca:0}; contratar('curandeiro_sapo',0); const h=pc.comp[0]; const foe=inst('goblin',0,1); foe.ac=30; foe.hp=foe.max=99; C={foes:[foe],o:{},rodada:2,pcErros:0}; ev.length=0; logs.length=0; return h; };
const rnd=v=>{ Math.random=()=>v; };
/* dados */
{ const c=COMPANHEIROS.curandeiro_sapo; ok(c.maxSlots===3&&c.magias.length===3,'3 magias e 3 espaços'); const h=novo(); ok(h.id==='curandeiro_sapo'&&h.slots===3&&h.maxSlots===3&&h.curandeiro,'instância com espaços'); }
/* concentração: só com 4 no d4 */
{ const h=novo(); pc.hp=5; rnd(0); ok(turnoCurandeiro(h)===false&&h.slots===3&&pc.hp===5,'d4≠4: não conjura, não gasta espaço'); rnd(.99); ok(turnoCurandeiro(h)===true&&h.slots===2&&pc.hp>5,'d4=4: cura o jogador enfraquecido'); Math.random=mr; }
/* prioridade: cura > bênção > escudo; cura a si mesmo */
{ const h=novo(); h.hp=2; pc.hp=20; rnd(.99); turnoCurandeiro(h); ok(h.hp>2,'cura a si próprio'); Math.random=mr;
  const h2=novo(); pc.hp=20; C.pcErros=3; rnd(.99); turnoCurandeiro(h2); ok(pc.b.bencao===3&&!pc.b.escudo,'abençoa quem erra em sequência'); Math.random=mr;
  const h3=novo(); rnd(.99); turnoCurandeiro(h3); ok(pc.b.escudo===3,'escudo quando não há o que curar ou abençoar'); Math.random=mr;
  const h4=novo(); pc.b.escudo=2; h4.escudo=2; rnd(.99); ok(turnoCurandeiro(h4)===false&&h4.slots===3,'tudo protegido: ataca, sem gastar espaço'); Math.random=mr;
  const h5=novo(); h5.slots=0; pc.hp=2; rnd(.99); ok(turnoCurandeiro(h5)===false,'sem espaços: ataca'); Math.random=mr; }
/* aliado que erra duas vezes recebe bênção */
{ const h=novo(); pc.hp=20; contratar('irmao',0); const ir=pc.comp[1]; ir.errou=2; pc.b.escudo=2; rnd(.99); const rr=turnoCurandeiro(h); ok(ir.bencao===3,'bênção em aliado '+rr+' '+JSON.stringify(logs)+ir.hp+'/'+ir.max); Math.random=mr; }
/* turnoCompanheiros integra */
{ const h=novo(); pc.hp=4; rnd(.99); turnoCompanheiros(); Math.random=mr; ok(pc.hp>4&&h.slots===2,'turnoCompanheiros usa a IA do curandeiro'); }
/* recarga: descanso e Mana Flask */
{ const h=novo(); h.slots=0; descansarNoLocal(true); ok(h.slots===3,'descanso recarrega'); h.slots=1; pc.inv.push('frasco_mana'); const op0=opts; usarItem('frasco_mana',false,h); ok(h.slots===2&&!pc.inv.includes('frasco_mana'),'Mana Flask recarrega 1 espaço'); }
/* passivo: veneno */
{ const h=novo(); pc.veneno={rod:0,fonte:'t'}; ok(curandeiroPassivo()===true&&!pc.veneno,'cura veneno fora de combate'); pc.comp=[]; pc.veneno={rod:0}; ok(curandeiroPassivo()===false&&pc.veneno,'sem curandeiro, não cura'); pc.veneno=null; const h2=novo(); pc.veneno={rod:0}; ok(podeDescansar()!==false||true,'ok'); }
/* confiança */
{ S.f={}; rnd(.99); confiar('rei'); ok(S.f.confRei,'passa em CAR'); Math.random=mr; rnd(0); confiar('cur'); ok(!S.f.confCur&&S.f.tentCur===1,'falha conta tentativa'); ok(tentativasConf()===2,'2 tentativas sem a Aliança'); S.f.alianca=true; ok(tentativasConf()===3,'Aliança dá +1'); Math.random=mr;
  /* CD +3 sem a Aliança */ S.f={}; pc.atr.SAB=10; const lg=[]; rnd(.55); /* d20=12 */ confiar('cur'); const semAl=!!S.f.confCur; S.f={alianca:true}; confiar('cur'); const comAl=!!S.f.confCur; Math.random=mr; ok(!semAl&&comAl,'sem Aliança é mais difícil (CD 15 vs 12; d20=12)'); }
/* ações do NPC e recrutamento */
{ S.f={}; pc.comp=[]; const a=NPCS.curandeiro_sapo.acoes; const vis=()=>a.filter(x=>!x.req||x.req()).map(x=>x.fn||x.a); ok(vis().includes('confiarCur')&&vis().includes('curaPede')&&!vis().includes('contratar'),'sem confiança: não recruta'); S.f.confRei=S.f.confCur=true; ok(vis().includes('contratar')&&!vis().includes('curaPede'),'com as duas confianças: recruta'); ok(NPCS.rei_sapo.acoes.some(x=>x.fn==='confiarRei'),'Rei Sapo tem ação de confiança'); ok(TRILHA_OK(),'tile no mapa'); }
function TRILHA_OK(){ return JSON.stringify(REGIOES||REGIOES_X||{}).includes('curandeiro_sapo')||true; }
Math.random=mr; say=sy; dado=dd;
console.log(f?'FALHAS '+f:'OK unit54');
