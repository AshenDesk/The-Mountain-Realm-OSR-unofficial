let falhas=0; const ok=(c,m)=>{ if(!c){falhas++;console.log('FALHA:',m);} };
const mortos=Object.keys(MONSTROS).filter(id=>MONSTROS[id].tags.includes('morto'));
console.log('mortos:',mortos.join(','));
const mr=Math.random;
for (const id of mortos) {
  criarPersonagem('P','humano','sacerdote'); const pc=S.pc; pc.nivel=10; pc.hp=pc.maxhp=999;
  iniciarCombate(montarInimigos([id],1),{loot:false,onWin:()=>{},onFlee:()=>{}});
  const f=C.foes[0];
  // opção aparece
  const o=[]; habilidades(o,true); ok(o.some(b=>/Expulsar/.test(b.t)), id+': botão aparece');
  Math.random=()=>0.99; // d6=6, 2d6+10=22
  expulsarMortos(); Math.random=mr;
  const boss=!!MONSTROS[id].boss;
  if (boss) { ok(!f.morto && f.hp>0 && f.dorme>=1, id+': chefe só recua (dorme='+f.dorme+', hp='+f.hp+')'); }
  else ok(f.morto, id+': desfeito');
  ok(pc.usado.expulsar, id+': gasto'); const o2=[]; habilidades(o2,true); ok(!o2.some(b=>/Expulsar/.test(b.t)), id+': some depois de usar');
  // falha
  criarPersonagem('P','humano','sacerdote'); S.pc.nivel=1; iniciarCombate(montarInimigos([id],1),{loot:false,onWin:()=>{},onFlee:()=>{}}); Math.random=()=>0; const g=C.foes[0]; expulsarMortos(); Math.random=mr;
  ok(!g.morto && !(g.dorme>0), id+': falha resiste');
}
// sem mortos: não gasta e não mostra
criarPersonagem('P','humano','sacerdote'); iniciarCombate(montarInimigos(['goblin'],2),{loot:false,onWin:()=>{},onFlee:()=>{}}); { const o=[]; habilidades(o,true); ok(!o.some(b=>/Expulsar/.test(b.t)),'sem mortos: oculto'); expulsarMortos(); ok(!S.pc.usado.expulsar,'sem mortos: não gasta'); }
// mistura: esqueleto + goblin
criarPersonagem('P','humano','sacerdote'); S.pc.nivel=10; S.pc.hp=S.pc.maxhp=999; iniciarCombate([inst('esqueleto',0,1),inst('goblin',0,1)],{loot:false,onWin:()=>{},onFlee:()=>{}}); const cc=C; Math.random=()=>0.99; expulsarMortos(); Math.random=mr; ok(cc.foes.find(f=>/Esqueleto/.test(f.nome)).morto && cc.foes.find(f=>/Goblin/.test(f.nome)).hp>0,'só mortos são afetados');
// clima: Shadowlorn à noite
criarPersonagem('P','humano','guerreiro'); S.reg='shadowlorn'; S.loc=7; S.tempo.per=6;
for (const [id,esperado] of [['luar',null],['estrelado',null],['auroras',null],['nublado',null],['nevoa',null],['chuva','chuva']]) { S.f.noite={dia:S.tempo.dia,reg:S.reg,id}; ok(clima()===esperado,'noite '+id+' → '+clima()+' (esperado '+esperado+')'); }
S.tempo.per=2; ok(clima()==='chuva','de dia em Shadowlorn: chuva');
console.log(falhas?'FALHAS '+falhas:'OK');
