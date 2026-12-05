let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} };
const ev=[]; FX=(n)=>ev.push(n);
const dd=dado; dado=()=>{}; const sy=say; say=()=>{}; const mr=Math.random;
const prep=(arma)=>{ criarPersonagem('T','humano','guerreiro',{FOR:14,DES:14,CON:12,INT:10,SAB:10,CAR:10}); const pc=S.pc; pc.hp=pc.maxhp=300; S.reg='shadowlorn'; S.loc=1; pc.tochaTurnos=9; pc.eq.arma=arma; if(arma==='arco_curto'){ pc.eq.arma2=null; } pc.nivel=3; };
const luta=()=>{ const foe=inst('goblin',0,1); foe.hp=foe.maxhp=500; foe.ac=1; S.f.noite=undefined; C={foes:[foe],rodada:2,surp:null,fugiu:false}; return foe; };
prep('arco_curto'); { const foe=luta(); ev.length=0; Math.random=()=>0.6; try{ atacarFoe(foe,'dir'); }catch(e){} Math.random=mr; ok(!ev.some(n=>n==='golpe'||n==='critico'),'arco não produz faísca: '+ev); }
prep('espada_longa'); { const foe=luta(); ev.length=0; Math.random=()=>0.6; try{ atacarFoe(foe,'dir'); }catch(e){} Math.random=mr; ok(ev.includes('golpe')||ev.includes('critico'),'espada produz faísca: '+ev); }
say=sy; dado=dd; console.log(f?'FALHAS '+f:'OK');
