let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} };
const ev=[]; FX=(n,o)=>ev.push(n+':'+(o&&o.cegou)); const sy=say; say=()=>{}; const dd=dado; dado=()=>{}; const mr=Math.random;
criarPersonagem('T','humano','guerreiro',{FOR:12,DES:12,CON:12,INT:10,SAB:10,CAR:10}); const pc=S.pc; pc.hp=pc.maxhp=300; S.reg='deepcalls';
const foe=inst('deus_caido',0,1); C={foes:[foe],rodada:1,surp:null,fugiu:false};
Math.random=()=>.5; ev.length=0; pc.b.cego=0; try{ deusLuz(foe); }catch(e){ console.log(e.message); }
ok(ev.includes('pulsoDivino:true'),'falha na salvaguarda emite pulso que cega'); ok(pc.b.cego===2,'cego 2 rodadas');
Math.random=()=>.99; ev.length=0; pc.b.cego=0; try{ deusLuz(foe); }catch(e){ console.log(e.message); }
ok(ev.includes('pulsoDivino:false'),'sucesso emite pulso sem cegar'); ok(!pc.b.cego,'sem cegueira');
Math.random=mr; say=sy; dado=dd;
console.log(f?'FALHAS '+f:'OK unit51');
