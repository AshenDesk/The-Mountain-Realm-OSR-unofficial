let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} };
const sy=say; const logs=[]; say=(h)=>logs.push(h); const dd=dado; dado=()=>{}; const mr=Math.random;
criarPersonagem('T','humano','guerreiro',{FOR:14,DES:12,CON:12,INT:10,SAB:12,CAR:12}); const pc=S.pc; pc.hp=pc.maxhp=30;
/* pedágio: o Fragmento não cobra ouro */
{ const g=inst('deus_caido',0,1); C={foes:[g],o:{}}; pc.po=999; logs.length=0; pedagio([g]); ok(!logs.some(l=>/po<\/b>|pedágio/.test(l))&&logs.some(l=>/não aceita ouro/.test(l)),'sem pedágio em ouro'); C=null; }
/* luz do Fragmento: ilumina de noite até ser vencido */
{ S.reg='shadowlorn'; garantirNivel(1); const t=cur(); const salva=t.nome; t.nome='Fallen Gods'; S.f.deusMorto=false; S.tempo.per=5; S.f.noite={dia:S.tempo.dia,reg:S.reg,id:'estrelado'}; pc.tochaTurnos=0; pc.luzMag=0; pc.lampTurnos=0;
  const a=ambiente(); ok(a.fogo&&!a.escuro&&!a.penumbra&&/divina/.test(a.txt),'ilumina à noite'); ok(luzAtiva()||!escuro(),'sem penalidade de escuro'); S.f.deusMorto=true; ok(!/divina/.test(ambiente().txt),'vencido: volta ao normal'); t.nome=salva; S.f.deusMorto=false; }
/* Destino: recarga ao dano, explorando ou em combate; e no descanso */
{ pc.usado.destino=true; C=null; sofrer(2,'queda'); ok(pc.usado.destino===false,'explorando: recarrega ao sofrer dano'); pc.usado.destino=true; C={foes:[],o:{}}; sofrer(2,'golpe'); ok(pc.usado.destino===false,'em combate: recarrega'); pc.usado.destino=true; sofrer(0,'nada'); ok(pc.usado.destino===true,'dano 0 não recarrega'); descansarNoLocal(true); ok(!pc.usado.destino,'descanso recarrega'); C=null; }
/* aposAnim: sem tela, na hora; com tela, só depois do tempo */
{ let n=0; aposAnim(()=>n++); ok(n===1,'sem animação: imediato'); const A0=typeof AMB!=='undefined'?AMB.on:undefined; if(typeof AMB!=='undefined'){ AMB.on=true; const sf=ambSuave; ambSuave=()=>false; n=0; const t=aposAnim(()=>n++,30); ok(n===0,'com animação: adia'); setTimeout(()=>{ ok(n===1,'executa depois'); AMB.on=A0; ambSuave=sf; Math.random=mr; say=sy; dado=dd; console.log(f?'FALHAS '+f:'OK unit56'); },80); } else { console.log(f?'FALHAS '+f:'OK unit56'); } }
