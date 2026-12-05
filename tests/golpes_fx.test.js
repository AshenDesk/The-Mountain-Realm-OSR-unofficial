let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} };
const ev=[]; FX=(n,o)=>ev.push({n,o:o||{}});
const dd=dado; dado=()=>{}; const sy=say; say=()=>{}; const mr=Math.random;
const prep=(a,b)=>{ criarPersonagem('T','humano','guerreiro',{FOR:14,DES:14,CON:12,INT:10,SAB:10,CAR:10}); const pc=S.pc; pc.hp=pc.maxhp=300; S.reg='shadowlorn'; S.loc=1; pc.tochaTurnos=9; pc.eq.arma=a; pc.eq.arma2=b||null; pc.nivel=3; };
const luta=(id)=>{ const foe=inst(id||'goblin',0,1); foe.hp=foe.maxhp=900; foe.ac=1; S.f.noite=undefined; C={foes:[foe],rodada:2,surp:null,fugiu:false}; return foe; };
const hit=(foe)=>{ ev.length=0; Math.random=()=>0.6; try{ atacarFoe(foe,'dir'); }catch(e){ console.log(e.message); } Math.random=mr; return ev.find(e=>e.n==='golpe'||e.n==='critico'); };
prep('cajado'); { const e=hit(luta()); ok(e&&e.o.cls==='cajado','cajado classe'); ok(e&&!e.o.faisca,'cajado nunca faísca'); }
prep('maca'); { const e=hit(luta()); ok(e&&e.o.cls==='impacto','maça impacto'); }
prep('martelo_runico'); { const e=hit(luta()); ok(e&&e.o.cls==='impacto','martelo impacto'); }
prep('espada_longa'); { const e=hit(luta()); ok(e&&['corte','perfura'].includes(e.o.cls),'espada corte/estocada'); }
prep('adaga'); { const e=hit(luta()); ok(e&&['corte','perfura'].includes(e.o.cls),'adaga perfura/corte'); }
prep('espada_longa'); { const e=hit(luta('lobo')); ok(e&&!e.o.faisca,'fera não faísca'); }
prep('espada_longa'); { const e=hit(luta('esqueleto')); ok(e&&!e.o.sangra,'morto não sangra'); }
prep('espada_longa'); { let s=0; for(let i=0;i<40;i++){ const e=hit(luta('lobo')); if(e&&e.o.sangra) s++; } ok(s>5,'corte em fera sangra com frequência: '+s); }
/* miss */
prep('espada_longa'); { const foe=luta(); foe.ac=99; ev.length=0; Math.random=()=>0.05; try{ atacarFoe(foe); }catch(e){} Math.random=mr; ok(ev.some(e=>e.n==='erro'),'erro emite evento'); }
/* duplo não mágico: atraso e direções oblíquas */
prep('adaga','espada_curta'); S.pc.tochaTurnos=0; { const foe=luta(); let at=new Set(); for(let i=0;i<40;i++){ ev.length=0; Math.random=()=>0.6; try{ ataqueCompleto(foe); }catch(e){ console.log(e.message);} Math.random=mr; const g=ev.filter(e=>e.n==='golpe'||e.n==='critico'); ok(g.length===2,'duas animações: '+ev.map(e=>e.n)); if(g[1]) at.add(g[1].o.atraso); if(g.length===2) ok(g[0].o.mao==='main'&&g[1].o.mao==='sec'&&g[0].o.atraso===0,'mãos'); } ok(at.size>=2,'variação de timing: '+[...at]); }
/* duplo mágico: sem variação */
prep('lamina_eco','adaga_sombra'); S.pc.tochaTurnos=0; { const foe=luta(); let at=new Set(); for(let i=0;i<10;i++){ ev.length=0; Math.random=()=>0.6; try{ ataqueCompleto(foe); }catch(e){} Math.random=mr; const g=ev.filter(e=>e.n==='golpe'||e.n==='critico'); if(g[1]) at.add(g[1].o.atraso); } ok(at.size<=1&&[...at][0]===0||at.size===0,'mágicas sem atraso: '+[...at]); }
/* duplo impacto + corte: cada mão com a sua classe */
prep('maca','espada_curta'); S.pc.tochaTurnos=0; { const foe=luta(); ev.length=0; Math.random=()=>0.6; try{ ataqueCompleto(foe); }catch(e){ console.log(e.message);} Math.random=mr; const g=ev.filter(e=>e.n==='golpe'||e.n==='critico'); ok(g.length===2&&g[0].o.cls==='impacto'&&['corte','perfura'].includes(g[1].o.cls),'dual maça+espada: '+g.map(e=>e.o.cls)); }
/* golpe do inimigo no personagem */
prep('espada_longa'); { const foe=luta('lobo'); foe.atk=99; S.pc.b.defender=0; ev.length=0; Math.random=()=>0.6; try{ inimigoAge&&0; }catch(e){} Math.random=mr; fxInimigo(foe,5,false); const g=ev.find(e=>e.n==='golpeInimigo'); ok(g&&['presas','garras'].includes(g.o.cls)&&Math.sin(g.o.dir)>0&&g.o.baixo,'lobo morde/arranha de cima, embaixo: '+JSON.stringify(g)); }
prep('espada_longa'); { const foe=luta('lobo'); foe.atk=99; foe.hp=foe.maxhp=900; ev.length=0; Math.random=()=>0.6; try{ turnoInimigos(()=>{}); }catch(e){ console.log('erro turno',e.message); } Math.random=mr; ok(ev.some(e=>e.n==='golpeInimigo'),'turno dos inimigos emite golpeInimigo: '+ev.map(e=>e.n)); }
/* formas: espada estoca às vezes, adaga corta às vezes, machado nunca estoca */
const formas=(arma)=>{ const set=new Set(); prep(arma); for(let i=0;i<80;i++){ const e=hit(luta()); if(e) set.add(e.o.cls+(e.o.curto?'*':'')); } return [...set].sort().join(); };
ok(formas('espada_longa')==='corte,perfura','espada: '+formas('espada_longa')); ok(formas('adaga')==='corte*,perfura','adaga: '+formas('adaga')); ok(formas('lanca').includes('corte')&&formas('lanca').includes('perfura'),'lança'); ok(formas('machado')==='corte','machado só corta'); ok(formas('maca')==='impacto','maça só impacto');
/* formas por nome */
ok(['presas','garras'].includes(formaInimigo({id:'lobo',nome:'Lobo Cinzento',tags:['besta']})),'lobo presas'); ok(formaInimigo({id:'golem_ferrugem',nome:'Golem',tags:['constructo']})==='impacto','golem impacto'); ok(formaInimigo({id:'goblin',nome:'Goblin',tags:['goblin']})==='corte','goblin corte'); ok(formaInimigo({id:'x',nome:'Aranha Gigante',tags:['besta']})!=='corte','nome aranha');
/* aliados: arma compatível */
ok(armaAliado({id:'irmao',dmg:'1d8'})==='espada_longa','irmão espada'); ok(armaAliado({id:'sapo',dmg:'1d6'})==='lanca','sapo lança'); ok(['espada_curta','maca','lanca','machado'].includes(armaAliado({id:'z',dmg:'1d6'})),'d6'); ok(armaAliado({id:'z',dmg:'1d10'})==='machado_grande','d10');
/* aliado ataca: golpe/erro animados */
prep('espada_longa'); { const foe=luta(); S.pc.comp=[Object.assign({id:'irmao',max:10},COMPANHEIROS.irmao)]; ev.length=0; Math.random=()=>0.6; try{ turnoCompanheiros(); }catch(e){ console.log('comp',e.message); } Math.random=mr; ok(ev.some(e=>(e.n==='golpe'||e.n==='critico')&&e.o.arma==='espada_longa'),'aliado golpe animado: '+ev.map(e=>e.n));
  foe.ac=99; ev.length=0; Math.random=()=>0.05; try{ turnoCompanheiros(); }catch(e){} Math.random=mr; ok(ev.some(e=>e.n==='erro'),'aliado erro animado'); }
/* inimigo erra: golpe no ar embaixo */
prep('espada_longa'); { const foe=luta('goblin'); foe.atk=-99; ev.length=0; Math.random=()=>0.6; try{ turnoInimigos(()=>{}); }catch(e){ console.log('te',e.message); } Math.random=mr; ok(ev.some(e=>(e.n==='erro'&&e.o.baixo)||(e.n==='tiro'&&!e.o.acerto)),'erro inimigo embaixo: '+JSON.stringify(ev.map(e=>e.n))); }
/* magia: animação só depois de escolher o alvo */
prep('espada_longa'); S.pc.spells=['dardo']; S.pc.slots=3; { const a=luta(), b2=inst('goblin',0,1); b2.hp=b2.max=9; C.foes.push(b2); ev.length=0; try{ lancar('dardo',true); }catch(e){ console.log('mag',e.message); } ok(!ev.some(e=>e.n==='magia'||e.n==='flecha'),'sem alvo escolhido não há animação'); try{ OPTS[0].f(); }catch(e){} ok(ev.some(e=>e.n==='flecha'&&e.o.gelo&&e.o.magico),'após o alvo, dardo gélido animado'); }
/* arcos: disparo animado (acerto, erro, furtivo) */
prep('arco_curto'); { const foe=luta('goblin'); ev.length=0; Math.random=()=>0.6; try{ atacarFoe(foe); }catch(e){ console.log('arco',e.message); } Math.random=mr; const g=ev.find(e=>e.n==='flecha'); ok(g&&g.o.acerto&&!g.o.furtivo,'flecha acerta em combate: '+ev.map(e=>e.n));
  foe.ac=99; ev.length=0; Math.random=()=>0.05; try{ atacarFoe(foe); }catch(e){} Math.random=mr; const g2=ev.find(e=>e.n==='flecha'); ok(g2&&!g2.o.acerto&&(g2.o.parede||g2.o.parada||true),'flecha erra'); ok(!ev.some(e=>e.n==='golpe'||e.n==='erro'),'arco não usa golpe corpo a corpo');
  const f3=luta('goblin'); f3.ac=1; ev.length=0; Math.random=()=>0.6; try{ disparoAbertura(); }catch(e){ console.log('fur',e.message); } Math.random=mr; const g3=ev.find(e=>e.n==='flecha'); ok(g3&&g3.o.furtivo,'disparo furtivo animado'); }
/* inimigos atiradores: arco (esqueleto élfico, goblin) e dardo mágico (Deus Caído) */
prep('espada_longa'); { let n=0,tiros=0; for(let i=0;i<60;i++){ const foe=luta('esqueleto_elfico'); ev.length=0; fxInimigo(foe,3,false,{pc:true}); if(ev.some(e=>e.n==='tiro'&&!e.o.magico)) tiros++; } ok(tiros>15&&tiros<55,'esqueleto élfico atira às vezes: '+tiros);
  { let d=0; for(let i=0;i<30;i++){ const foe=luta('deus_caido'); ev.length=0; fxInimigo(foe,3,false,{pc:true}); if(ev.some(e=>e.n==='tiro')) d++; } ok(d===0,'o dardo do Deus Caído tem turno próprio (turnoDeus), não sai do ataque básico'); }
  let lobo=0; for(let i=0;i<30;i++){ const foe=luta('lobo'); ev.length=0; fxInimigo(foe,3,false,{pc:true}); if(ev.some(e=>e.n==='tiro')) lobo++; } ok(lobo===0,'fera não atira');
  S.pc.comp=[Object.assign({id:'irmao',max:10},COMPANHEIROS.irmao)]; const f4=luta('esqueleto_elfico'); f4.arco=true; let lado=0; for(let i=0;i<30;i++){ ev.length=0; fxInimigo(f4,3,false,{c:S.pc.comp[0]}); const g=ev.find(e=>e.n==='tiro'); if(g&&g.o.lado&&g.o.xr!==.5) lado++; } ok(lado>5,'tiro contra aliado marca o lado: '+lado);
  }
/* log: say registra a hora de revelação quando a interface define LOGT */
{ criarPersonagem('T','humano','guerreiro',{FOR:12,DES:12,CON:12,INT:10,SAB:10,CAR:10}); S.log=[]; say=sy; LOGT=()=>4242; say('x'); LOGT=null; say('y'); ok(S.log[S.log.length-2].t===4242&&S.log[S.log.length-1].t===undefined,'say guarda a hora do impacto'); }
dado=dd; say=sy; Math.random=mr;
console.log(f?'FALHAS '+f:'OK unit52');
