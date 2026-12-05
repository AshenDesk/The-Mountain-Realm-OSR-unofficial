let falhas=0; const ok=(c,m)=>{ if(!c){falhas++;console.log('FALHA:',m);} };
criarPersonagem('T','humano','guerreiro'); const pc=S.pc; pc.comp=[];
S.f.principeMorto=false; let log=''; const sy=say; say=(t)=>{log+=t+'\n';};
cenaFinal(); ok(!/representantes/.test(log),'sem coroa: nada de cerimônia'); 
darItem('coroa'); S.f.alianca=true; pc.comp=[{nome:'A',hp:5,max:5}]; log=''; cenaFinal();
ok(S.f.testemunhas===12 && /<b>12<\/b>/.test(log),'12 testemunhas'); ok(OPTS.length===2,'2 opções');
OPTS[0].f(); OPTS[0].f(); ok(OPTS.some(b=>/Aceitar/.test(b.t)),'Aceitar'); 
OPTS.find(b=>/Hesitar/.test(b.t)).f(); ok(OPTS.some(b=>/Aceitar/.test(b.t)),'hesitar volta');
OPTS.find(b=>/Aceitar/.test(b.t)).f(); ok(S.fim&&S.fim.tipo==='vitoria'&&S.f.governante&&!temItem('coroa'),'coroado');
ok(/governante do Reino das Montanhas/.test(log),'texto governante');
// espectro morto
criarPersonagem('T','humano','mago'); S.f.principeMorto=true; darItem('coroa'); S.pc.comp=[]; log=''; cenaFinal(); ok(S.f.testemunhas===7,'7 sem aliança'); OPTS[0].f(); OPTS[0].f(); OPTS.find(b=>/Aceitar/.test(b.t)).f(); ok(S.fim&&S.fim.tipo==='vitoria','coroado sem espectro');
console.log(falhas?'FALHAS '+falhas:'OK');
