let falhas=0; const ok=(c,m)=>{ if(!c){falhas++;console.log('FALHA:',m);} }; const mr=Math.random;
const novo=(cls='guerreiro',anc='humano')=>{ criarPersonagem('T',anc,cls,{FOR:12,DES:14,CON:12,INT:12,SAB:12,CAR:10}); const pc=S.pc; pc.hp=pc.maxhp=200; pc.comp=[]; S.reg='shadowlorn'; S.loc=1; S.tempo.per=0; pc.tochaTurnos=0; pc.lampTurnos=0; pc.luzMag=0; return pc; };
const logar=(fn)=>{ let l=''; const sy=say; say=(t)=>{l+=String(t).replace(/<[^>]*>/g,'')+'\n';}; try{ fn(); } finally { say=sy; } return l; };
const dummy=(id='goblin',n=1)=>Array.from({length:n},(_,i)=>inst(id,i,n));
// 1) penumbra
for (const [anc,esperado] of [['humano',true],['anao',true],['elfo',false],['goblin',false],['sapo',false]]) { novo('guerreiro',anc); ok(ambiente().penumbra,'alvorada é penumbra'); ok(penumbraCega()===esperado,anc+' penumbraCega='+penumbraCega()); }
// 2) singular
{ novo(); let l=logar(()=>iniciarCombate(dummy('goblin',1),{loot:false,onWin:()=>{},onFlee:()=>{},surp:'pc'})); ok(/o inimigo de surpresa/.test(l)&&!/os inimigos/.test(l),'singular: '+l.split('\n').filter(x=>/surpresa/.test(x))[0]);
  novo(); l=logar(()=>iniciarCombate(dummy('goblin',3),{loot:false,onWin:()=>{},onFlee:()=>{},surp:'foe'})); ok(/Os inimigos surpreendem você/.test(l),'plural');
  novo(); l=logar(()=>{ iniciarCombate(dummy('goblin',1),{loot:false,onWin:()=>{},onFlee:()=>{}}); Math.random=()=>0.0; try{ parlamentar&&parlamentar(); }catch(e){} Math.random=mr; }); ok(!/\bEles\b/.test(l),'negociar no singular'); }
// 3) Bênção em aliado
{ const pc=novo('sacerdote'); aprenderMagia('bencao'); pc.slots=pc.maxSlots=5; pc.comp=[{id:'s',nome:'Soldado',hp:999,max:999,atk:2,ac:12,dmg:'1d6'}];
  const gg=dummy('goblin',1); gg[0].hp=gg[0].maxhp=999; iniciarCombate(gg,{loot:false,onWin:()=>{},onFlee:()=>{}}); lancar('bencao',true); const alvo=OPTS.find(b=>/Soldado/.test(b.t)); ok(!!alvo,'escolher alvo da Bênção (aliado)'); alvo.f(); ok(pc.comp[0].bencao>=2 && !pc.b.bencao,'bênção no aliado: '+pc.comp[0].bencao);
  const c0=pc.comp[0]; for (const c of S.pc.comp) { if (c.bencao>0) c.bencao--; } ok(c0.bencao>=1,'decai'); }
// 4) barulho
{ novo(); const o={loot:false,onWin:()=>{},onFlee:()=>{}}; const foes=dummy('goblin',1); Math.random=()=>0.4; let r; const l=logar(()=>{ r=reacaoRuido({o,foes},false); }); Math.random=mr; ok(r==='combate' && C && C.surp==='foe','iniciativa deles = combate começa (r='+r+')'); ok(/toma a iniciativa/.test(l)&&/ele/.test(l)&&!/Cabeças/.test(l),'singular na narração: '+l.split('\n')[1]);
  novo(); const o2={loot:false,onWin:()=>{},onFlee:()=>{}}; Math.random=()=>0.4; const l2=logar(()=>{ r=reacaoRuido({o:o2,foes:dummy('goblin',3)},false); }); Math.random=mr; ok(r==='combate' && /tomam a iniciativa/.test(l2),'plural'); }
// 5) golem e forja
{ const t=REGIOES.rustborn.tracks.find(x=>x.nome==='Rustborn'); ok(t.loot.includes('nucleo_ferrugem'),'golem dropa o núcleo'); ok(ITENS.nucleo_ferrugem && ITENS.nucleo_ferrugem.nome==='Núcleo Enferrujado do Golem','item existe');
  const pc=novo(); pc.po=500; const ft={k:'forge'}; darItem('pregos_ferrugem',true); darItem('aco_divino',true); let l=logar(()=>{ cenaForja(ft); }); ok(/falta.*Núcleo/.test(l)&&!OPTS.some(b=>/Forjar/.test(b.t)),'sem o núcleo não forja: '+l.trim().split('\n').pop());
  darItem('nucleo_ferrugem',true); cenaForja(ft); const b=OPTS.find(x=>/Forjar/.test(x.t)); ok(!!b,'com os três, forja'); b.f(); ok(temItem('mata_deuses')&&!temItem('nucleo_ferrugem')&&!temItem('pregos_ferrugem')&&!temItem('aco_divino'),'consome os três e dá a espada'); }
console.log(falhas?'FALHAS '+falhas:'OK');
