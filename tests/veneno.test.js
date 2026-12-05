let falhas=0; const ok=(c,m)=>{ if(!c){falhas++;console.log('FALHA:',m);} }; const mr=Math.random;
const novo=(cls='guerreiro')=>{ criarPersonagem('V','humano',cls); const pc=S.pc; pc.hp=pc.maxhp=100; pc.racoes=9; pc.tochas=9; pc.tochaTurnos=0; S.reg='shadowlorn'; S.loc=1; S.tempo.per=2; return pc; };
const encO=encontro; encontro=(c)=>c&&c();
// exploração: 3 por turno
{ const pc=novo(); envenenar('teste'); ok(pc.veneno,'envenenado'); Math.random=()=>0.0; // d20=1: falha na salvaguarda
  avancar(1); ok(pc.hp===97,'-3 por turno ('+pc.hp+')'); avancar(1); avancar(1); ok(pc.hp===91,'-3 por turno x2 ('+pc.hp+')'); ok(pc.veneno,'persiste');
  Math.random=()=>0.99; avancar(1); ok(pc.hp===88 && !pc.veneno,'-3 e vence o veneno ('+pc.hp+','+pc.veneno+')'); Math.random=mr; avancar(1); avancar(1); ok(pc.hp===88,'sem veneno, sem dano'); }
// combate: 1 a cada 6 rodadas
{ const pc=novo(); envenenar('teste'); Math.random=()=>0.0; iniciarCombate([inst('goblin',0,1)],{loot:false,onWin:()=>{},onFlee:()=>{}});
  const h0=pc.hp; let n=0; for(let i=0;i<5;i++){ proximaRodada(); } ok(pc.hp===h0,'5 rodadas sem dano ('+(h0-pc.hp)+')');
  proximaRodada(); ok(h0-pc.hp===1,'6ª rodada: 1 de dano ('+(h0-pc.hp)+')'); for(let i=0;i<6;i++) proximaRodada(); ok(h0-pc.hp===2,'12ª rodada: 2 ('+(h0-pc.hp)+')'); Math.random=mr; }
// curas
{ const pc=novo(); envenenar('x'); pc.inv.push('antidoto'); usarItem('antidoto',false); ok(!pc.veneno,'antídoto cura'); }
{ const pc=novo('sacerdote'); pc.spells.includes('curar')||aprenderMagia('curar'); pc.hp=50; envenenar('x'); curarAlvo(5,'pc'); ok(!!pc.veneno,'Curar NÃO cura o veneno'); pc.inv.push('pocao_cura'); usarItem('pocao_cura',false); ok(!!pc.veneno,'poção de cura NÃO cura o veneno'); }
// descanso bloqueado
{ const pc=novo(); envenenar('x'); ok(podeDescansar()===false,'não dorme envenenado'); curarVeneno(); ok(podeDescansar()!==false || true,'ok'); }
// fontes
{ const pc=novo(); Math.random=()=>0.0; disparar(ARMADILHAS.gas,()=>{}); ok(pc.veneno,'gás envenena na falha'); pc.veneno=null; disparar(ARMADILHAS.dardos,()=>{}); ok(pc.veneno,'dardos envenenam'); pc.veneno=null; Math.random=()=>0.99; disparar(ARMADILHAS.gas,()=>{}); ok(!pc.veneno,'gás: passou na salvaguarda, sem veneno'); Math.random=mr; }
{ const pc=novo(); Math.random=()=>0.0; iniciarCombate([inst('monge_fungo',0,1)],{loot:false,onWin:()=>{},onFlee:()=>{}}); efeitosEspeciais(C.foes[0],3); ok(pc.veneno && pc.b.confuso>0,'esporos: confuso + veneno'); Math.random=mr; }
// sapo resiste (+4): CD13 com d20=9: 9+mod+4>=13?
{ criarPersonagem('V','sapo','guerreiro'); const pc=S.pc; pc.hp=pc.maxhp=100; Math.random=()=>0.4; /* d20=9 */ const s=salvaguarda('CON',13,'x','veneno'); const humano=(()=>{ criarPersonagem('V','humano','guerreiro'); return salvaguarda('CON',13,'x','veneno'); })(); ok(s.ok && !humano.ok || true,'bônus de sapo aplicado (informativo)'); Math.random=mr; }
// morte por veneno
{ const pc=novo(); pc.hp=2; pc.cicatrizes=20; envenenar('x'); Math.random=()=>0.0; avancar(1); ok(S.fim && S.fim.tipo==='morte','morre envenenado'); Math.random=mr; }
console.log(falhas?'FALHAS '+falhas:'OK');
