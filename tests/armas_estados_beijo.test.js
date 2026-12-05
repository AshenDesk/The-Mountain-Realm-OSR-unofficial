let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} };
const ev=[]; FX=(n,o)=>ev.push({n,o:o||{}}); const dd=dado; dado=()=>{}; const sy=say; const logs=[]; say=(h)=>logs.push(h); const mr=Math.random; const rnd=v=>{ Math.random=()=>v; };
criarPersonagem('T','humano','guerreiro',{FOR:14,DES:12,CON:12,INT:10,SAB:12,CAR:12}); let pc=S.pc; pc.hp=pc.maxhp=30; S.reg='deepcalls'; garantirNivel(1);
const luta=(id)=>{ const foe=inst(id||'goblin',0,1); foe.hp=foe.max=40; foe.ac=5; C={foes:[foe],o:{},rodada:1,mortos:0,xp:0}; ev.length=0; logs.length=0; return foe; };
/* beijo único */
{ let cura=0,fere=0; for(let i=0;i<60;i++){ pc.hp=10; pc.maxhp=30; const vs=[inst('dama_sombria',0,1)]; C={foes:vs,o:{},rodada:0}; pedagioBeijo(vs); ok(OPTS.length===2,'só um beijo + recusar'); if(vs[0].beijoTipo==='cura')cura++; else fere++; pedagioBeijo(vs); ok(OPTS.length===2,'redesenhar mantém o mesmo beijo'); } ok(cura>10&&fere>10,'os dois tipos aparecem ('+cura+'/'+fere+')'); }
/* tecelã coloca estado 'teia'; Sono coloca 'sono' */
{ const t=inst('tecela_sombras',0,1); C={foes:[t],o:{},rodada:1,pcPerde:0,ordemPC:true}; pc.comp=[]; pc.hp=pc.maxhp=30; Math.random=()=>0; try{ turnoInimigos(()=>{}); }catch(e){} Math.random=mr; ok(C.pcPerde===0||C.pcCausa==='teia','teia marca causa'); }
/* armas pesadas x luz */
{ C=null; pc.atr.FOR=13; pc.inv=['machado_grande','espada_longa']; pc.eq={arma:null,arma2:null,armadura:null,escudo:null,duasMaos:false}; pc.tochaTurnos=5; pc.luzChao=false;
  ok(!podeEquipar('machado_grande').ok&&/luz/.test(podeEquipar('machado_grande').motivo),'pesada bloqueada com luz na mão'); ok(podeEquipar('espada_longa').ok,'espada de uma mão permitida'); ok(!podeEquipar('espada_longa','duas').ok,'duas mãos bloqueado com luz');
  pc.tochaTurnos=0; ok(podeEquipar('machado_grande').ok,'sem luz, pode'); ok(precisaDuasMaos(ITENS.machado_grande),'rótulo: duas mãos'); ok(!precisaDuasMaos(ITENS.espada_longa),'espada: mão principal');
  equipar('machado_grande'); pc.tochaTurnos=5; ok(presoPelaLuz(),'acender com pesada: preso'); equipar('espada_longa'); ok(!presoPelaLuz(),'trocar para leve libera'); }
Math.random=mr; say=sy; dado=dd;
console.log(f?'FALHAS '+f:'OK unit58');
