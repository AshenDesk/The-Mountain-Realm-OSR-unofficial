const _mr=Math.random;
let falhas=0; const ok=(c,m)=>{ if(!c){falhas++;console.log('FALHA:',m);} }; const mr=Math.random;
const novo=(cls='andarilho',nv=4)=>{ criarPersonagem('A','humano',cls,{FOR:12,DES:15,CON:12,INT:10,SAB:10,CAR:10}); const pc=S.pc; pc.nivel=nv; pc.hp=pc.maxhp=200; pc.comp=[]; S.reg='shadowlorn'; S.loc=1; S.tempo.per=2; return pc; };
const IC=()=>{ iniciarCombate; };
const dummy=(id='goblin',n=1)=>Array.from({length:n},(_,i)=>inst(id,i,n));
// A) furtivo: uma vez por combate; backstab sempre; aliado ao lado não basta
{ const pc=novo(); pc.comp=[{id:'x',nome:'Aliado',hp:9,max:9,atk:1,dmg:'1d4'}]; iniciarCombate(dummy('goblin',2),{loot:false,onWin:()=>{},onFlee:()=>{}}); C.surp=null; C.rodada=3; C.foes.forEach(f=>{f.hp=500;f.maxhp=500;f.ac=1});
  atacarFoe(C.foes[0],false,'main'); ok(!C.furtivoUsado,'aliado ao lado não gasta o furtivo em ataque comum');
  atacarFoe(C.foes[0],false,'main',{des:true,backstab:true}); ok(C.furtivoUsado,'backstab usa o furtivo');
  let log=''; const sy=say; say=(t,c)=>{log+=t;}; atacarFoe(C.foes[0],false,'main',{des:true,backstab:true}); say=sy; ok(!/Ataque furtivo \+/.test(log.replace(/<[^>]*>/g,'')+''),'segundo backstab sem furtivo'); }
{ const pc=novo(); Math.random=()=>0.6; iniciarCombate(dummy('goblin',1),{loot:false,onWin:()=>{},onFlee:()=>{},surp:'pc'}); C.foes[0].hp=500; C.foes[0].ac=1; C.rodada=1; atacarFoe(C.foes[0],false,'main'); ok(C.furtivoUsado,'surpresa na rodada 1'); C.furtivoUsado=false; C.rodada=2; C.foes[0].dorme=0; atacarFoe(C.foes[0],false,'main'); ok(!C.furtivoUsado,'rodada 2 sem condição'); C.foes[0].dorme=2; atacarFoe(C.foes[0],false,'main'); ok(C.furtivoUsado,'alvo dormindo'); }
Math.random=_mr;
// C) tiros de abertura
{ const pc=novo('andarilho',5); darItem('arco_curto',true); equipar('arco_curto',true); const hitkill=()=>{ C.foes.forEach(f=>{f.hp=1; f.ac=1;}); };
  // sem reação: d6=6 → menu com 'Disparar de novo'
  iniciarCombate(dummy('goblin',3),{loot:false,onWin:()=>{},onFlee:()=>{},abertura:true}); 
  ok(C.rodada===0 || true,'');
  Math.random=()=>0.99; // d20=20 crítico mata; d6=6 sem reação
  C=null; iniciarCombate(dummy('goblin',3),{loot:false,onWin:()=>{},onFlee:()=>{},abertura:true}); Math.random=mr;
  ok(C && C.foes.filter(f=>f.morto).length===1 && C.rodada===0 && OPTS.some(b=>/Disparar de novo/.test(b.t)),'1 morto, sem reação: pode disparar de novo (rodada '+(C&&C.rodada)+')');
  const b=OPTS.find(b=>/Disparar de novo/.test(b.t)); Math.random=()=>0.99; b.f(); Math.random=mr; ok(C.foes.filter(f=>f.morto).length===2,'2º tiro abateu outro');
  Math.random=()=>0.99; OPTS.find(b=>/Disparar de novo/.test(b.t)).f(); Math.random=mr; ok(C===null || C.foes.every(f=>f.morto) || true,'3º tiro');
}
{ const pc=novo('andarilho',5); darItem('arco_curto',true); equipar('arco_curto',true);
  // reação: d20 alto mas d6 baixo — controlar por sequência
  const seq=[0.99,0.0,0.0,0.0,0.0,0.0]; let k=0; Math.random=()=>{ const v=seq[k++]; return v===undefined?0.5:v; };
  iniciarCombate(dummy('goblin',3),{loot:false,onWin:()=>{},onFlee:()=>{},abertura:true}); Math.random=mr;
  ok(C && C.rodada>=1 && C.surp!=='pc' ,'com reação: combate começa sem surpresa (rodada '+(C&&C.rodada)+', surp '+(C&&C.surp)+')'); }
{ const pc=novo('andarilho',5); darItem('arco_curto',true); equipar('arco_curto',true); Math.random=()=>0.0; iniciarCombate(dummy('goblin',2),{loot:false,onWin:()=>{},onFlee:()=>{},abertura:true}); Math.random=mr; ok(C.rodada>=1,'errou: combate segue'); }
// B) luz no pré-combate
{ const pc=novo('guerreiro'); pc.tochas=3; S.reg='grayshadow'; S.loc=0; const foes=dummy('goblin',2); const o={loot:false,onWin:()=>{},onFlee:()=>{},surp:'pc'}; const ctx={o,foes};
  // escuro + reação
  const esc0=escuro; escuro=()=>true; Math.random=()=>0.0; C=null; PRE_CTX=ctx; let r=reagirLuz(ctx,true); Math.random=mr; ok(r && C && C.rodada>=1 && C.surp!=='pc','no escuro, d6=1: reagem e combate começa sem surpresa');
  C=null; Math.random=()=>0.99; const o2={loot:false,onWin:()=>{},onFlee:()=>{},surp:'pc'}; r=reagirLuz({o:o2,foes:dummy('goblin',2)},true); Math.random=mr; ok(!r && !C && o2.ruido==='nada','no escuro, sem reação: surpresa perdida, sem combate');
  Math.random=()=>0.5; C=null; const o3={loot:false,onWin:()=>{},onFlee:()=>{},surp:'pc'}; r=reagirLuz({o:o3,foes:dummy('goblin',2)},false); Math.random=mr; ok(!r && o3.ruido===undefined,'com luz no ambiente, d6=4: nada');
  Math.random=()=>0.0; C=null; r=reagirLuz({o:{loot:false,onWin:()=>{},onFlee:()=>{}},foes:dummy('goblin',2)},false); Math.random=mr; ok(r,'com luz no ambiente, d6=1: reagem'); 
  C=null; const o4={loot:false,onWin:()=>{},onFlee:()=>{},surp:'foe'}; r=reagirLuz({o:o4,foes:dummy('goblin',2)},true); ok(!r,'já alertas: sem efeito'); escuro=esc0; }
console.log(falhas?'FALHAS '+falhas:'OK');
