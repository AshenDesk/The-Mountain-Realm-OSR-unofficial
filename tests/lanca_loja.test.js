let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} };
const mr=Math.random; const rnd=v=>{ Math.random=()=>v; };
escuro=()=>false; dado=()=>{}; say=()=>{}; FX=()=>{};
criarPersonagem('T','anao','guerreiro',{FOR:16,DES:13,CON:12,INT:10,SAB:12,CAR:12}); const pc=S.pc; pc.hp=pc.maxhp=30; S.reg='deepcalls'; garantirNivel(1);
const luta=()=>{ const foe=inst('goblin',0,1); foe.hp=foe.max=40; foe.ac=30; C={foes:[foe],o:{},rodada:0,mortos:0,xp:0}; return foe; };
/* lança: vantagem no arremesso furtivo, bônus de iniciativa no turno seguinte */
{ pc.inv=['lanca','lanca','racao']; pc.eq={arma:'lanca',arma2:null,armadura:null,escudo:null,duasMaos:false}; const g=luta(); const lg=[]; dado=h=>lg.push(h);
  const seq=a=>{ let i=0; Math.random=()=>a[Math.min(i++,a.length-1)]; };
  seq([.05,.9]); arremessarLanca(g,true); Math.random=mr; ok(lg.some(h=>/vantagem/.test(h)&&/d20\[2,19\]/.test(h)),'furtivo: 2d20 com vantagem: '+lg.join('|'));
  ok(C.iniLanca===Math.max(0,mod(pc.atr.FOR),mod(pc.atr.DES)) && C.iniLanca>=1,'bônus de iniciativa = maior entre FOR e DES: '+C.iniLanca);
  const g2=luta(); lg.length=0; seq([.05,.9]); arremessarLanca(g2,false); Math.random=mr; ok(!lg.some(h=>/vantagem/.test(h)),'não furtivo: sem vantagem');
  const bonus=C.iniLanca; ok(bonus>=1,'arremesso comum também dá bônus');
  lg.length=0; const g3=luta(); C.iniLanca=bonus; seq([.4,.4]); try{ proximaRodada(); }catch(e){} Math.random=mr; ok(lg.some(h=>new RegExp('arremesso \\+'+bonus).test(h)),'iniciativa mostra bônus: '+lg.join('|')); ok(C.iniLanca===0,'bônus consumido');
  dado=()=>{}; }
/* loja: pergunta a quantidade depois de escolher o item */
{ let O=[]; const sync=()=>{O=OPTS;}; const _l=loja,_v=vender; loja=(a,b)=>{_l(a,b);sync();}; vender=(a,b)=>{_v(a,b);sync();};
  pc.po=100; pc.racoes=0; pc.tochas=0; pc.inv=['lanca'];
  loja(['racao','tocha'],()=>{}); const bt=O.find(b=>/Comprar.*Tocha/i.test(b.t)); bt.f(); sync();
  ok(QTD&&QTD.max===33&&QTD.val===1,'pergunta quantidade (máx. pelas moedas): '+JSON.stringify(QTD&&QTD.max)); ok(O.length===2,'confirmar/cancelar');
  qtdSet(5); ok(QTD.tot===5*ITENS.tocha.val,'total'); qtdSet(9999); ok(QTD.val===33,'limite máximo'); qtdSet('abc'); ok(QTD.val===1,'entrada inválida vira 1'); qtdSet(5);
  qtdOk(); ok(pc.tochas===5&&pc.po===100-5*ITENS.tocha.val&&!QTD,'comprou 5: '+pc.tochas+'/'+pc.po);
  loja(['racao','tocha'],()=>{}); O.find(b=>/Comprar.*Tocha/i.test(b.t)).f(); qtdSet(3); qtdCancela(); ok(pc.tochas===5&&!QTD,'cancelar não compra');
  pc.po=2; loja(['racao','tocha'],()=>{}); O.find(b=>/Comprar.*Tocha/i.test(b.t)).f(); ok(!QTD&&pc.tochas===5,'sem moedas: não pergunta');
  pc.po=3; loja(['tocha'],()=>{}); O.find(b=>/Comprar.*Tocha/i.test(b.t)).f(); ok(!QTD&&pc.tochas===6,'só dá para 1: compra direto');
  pc.po=0; pc.tochas=3; pc.racoes=0; pc.inv=[]; vender(['tocha'],()=>{}); O.find(b=>/Vender.*Tocha/i.test(b.t)).f(); ok(QTD&&QTD.max===3,'venda limitada ao que tem'); qtdSet(50); ok(QTD.val===3,'clamp'); qtdOk(); ok(pc.tochas===0&&pc.po===3*Math.max(1,Math.floor(ITENS.tocha.val/2)),'vendeu 3: po='+pc.po);
  pc.inv=['adaga','adaga','adaga']; vender(['adaga'],()=>{}); O.find(b=>/Vender.*Adaga/i.test(b.t)).f(); qtdSet(2); qtdOk(); ok(pc.inv.length===1,'vendeu 2 adagas'); }
if(f) { console.log('FALHAS',f); process.exit(1); } console.log('OK lanca_loja');
