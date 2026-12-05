let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} }; const mr=Math.random;
avancar=(n,cb)=>cb&&cb();
const novo=(nv=3)=>{ criarPersonagem('T','humano','guerreiro',{FOR:14,DES:14,CON:12,INT:12,SAB:12,CAR:10}); const pc=S.pc; pc.nivel=nv; pc.hp=pc.maxhp=40; pc.comp=[]; pc.po=500; S.reg='shadowlorn'; S.loc=0; pc.tochaTurnos=9; S.fim=null; return pc; };
const logar=(fn)=>{ let l=''; const sy=say; say=(t)=>{l+=String(t).replace(/<[^>]*>/g,'')+'\n';}; try{ fn(); } finally { say=sy; } return l; };
const botao=(re)=>OPTS.find(b=>re.test(b.t));
const R=(v)=>{ Math.random=()=>v; };
const acha=(hds)=>Object.keys(MONSTROS).find(k=>{ const m=MONSTROS[k]; return hds.includes(m.hd)&&!m.boss&&!m.mindless&&!m.beijo&&!(m.tags||[]).includes('besta'); });
const mk=(id,n=1)=>Array.from({length:n},(_,i)=>inst(id,i,n));
const luta=(foes)=>{ iniciarCombate(foes,{loot:false,onWin:()=>{},onFlee:()=>{}}); };
// tiers
{ ok(pedagioTier(mk('goblin',2))===1,'goblin tier1'); const hds=Object.keys(MONSTROS).map(k=>[k,MONSTROS[k].hd]); ok(pedagioTier(mk('goblin'))<pedagioTier([{m:{hd:4}},{m:{hd:1}}]),'hd4 > goblin'); ok(pedagioTier([{m:{hd:6}}])===4&&pedagioTier([{m:{hd:1,boss:true}}])===4,'hd6/chefe tier4'); }
// tier 1: ouro mais caro que antes
{ const pc=novo(3); luta(mk('goblin',3)); let l=logar(()=>pedagio(vivos())); const m=/pedágio: (\d+) po/.exec(l); ok(m&&+m[1]>=5*3*2,'ouro mais caro: '+(m&&m[1])); const po=pc.po; logar(()=>botao(/Pagar/).f()); ok(pc.po===po-+m[1],'paga o preço'); }
// tier 2: item de valor
{ const pc=novo(3); darItem('calice_ouro',true); const alvo=acha([2,3]); ok(!!alvo,'achou monstro tier2'); luta(mk(alvo)); R(0.0); let l=logar(()=>pedagio(vivos())); Math.random=mr; ok(/Cálice de Ouro/.test(l),'tier2 pede item: '+l.trim()); logar(()=>botao(/Entregar/).f()); ok(!temItem('calice_ouro'),'item entregue'); }
// tier 3: sem ouro; item caro ou aliado
{ const pc=novo(5); pc.comp=[{id:'s',nome:'Soldado',hp:9,max:9,atk:2,ac:12,dmg:'1d6'}]; const alvo=acha([4,5]); ok(!!alvo,'monstro tier3 '+alvo); luta(mk(alvo)); R(0.9); let l=logar(()=>pedagio(vivos())); Math.random=mr; ok(!/ po\./.test(l)||/ignora o ouro|ouro nem/.test(l),'não pede ouro: '+l.trim()); ok(/Soldado/.test(l)||/mochila/.test(l),'pede aliado ou item');
  if(/Soldado/.test(l)){ logar(()=>botao(/Entregar/).f()); ok(pc.comp.length===0,'aliado sacrificado'); } }
// tier 3 sem nada: conversa acaba
{ const pc=novo(5); pc.inv=[]; pc.comp=[]; const alvo=acha([4,5]); luta(mk(alvo)); const l=logar(()=>pedagio(vivos())); ok(/nada ali/.test(l),'nada a oferecer: '+l.trim()); }
// tier 4: não negocia
{ novo(5); const alvo=acha([6,7,8,9,10]); if(alvo){ luta(mk(alvo)); const l=logar(()=>parlamentar()); ok(/não negocia/.test(l),'tier4 não negocia: '+l.trim()); } }
// beijo
{ const pc=novo(3); luta(mk('dama_sombria')); let l=logar(()=>pedagio(vivos())); ok(/beijo/.test(l)&&!!botao(/Aceitar o beijo/),'dama cobra beijo'); const hp=pc.hp; R(0.99); logar(()=>botao(/Aceitar/).f()); Math.random=mr; ok(pc.hp<hp&&!S.fim,'beijo drena PV e a vontade resiste (hp '+hp+'→'+pc.hp+')');
  const pc2=novo(3); luta(mk('dama_sombria')); logar(()=>pedagio(vivos())); R(0.0); logar(()=>botao(/Aceitar/).f()); Math.random=mr; ok(S.fim&&S.fim.tipo==='beijo','vontade falha + 1/3: fim de jogo por beijo'); ok(pc2.atr.SAB<12||S.fim,'SAB cai');
  const pc3=novo(1); pc3.hp=pc3.maxhp=3; luta(mk('dama_sombria')); logar(()=>pedagio(vivos())); R(0.5); logar(()=>botao(/Aceitar/).f()); Math.random=mr; ok(pc3.hp<=1||S.fim,'beijo pode matar ou deixar à beira'); }
console.log(f?'FALHAS '+f:'OK');
