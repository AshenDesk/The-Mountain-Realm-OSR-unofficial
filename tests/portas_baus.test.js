let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} }; const mr=Math.random;
avancar=(n,cb)=>cb&&cb();
let encN=0; encontro=(c)=>{ encN++; c&&c(); };
const novo=(cls='guerreiro',nv=3)=>{ criarPersonagem('T','humano',cls,{FOR:14,DES:14,CON:12,INT:12,SAB:12,CAR:10}); const pc=S.pc; pc.nivel=nv; pc.hp=pc.maxhp=100; pc.comp=[]; S.reg='shadowlorn'; S.loc=0; pc.tochaTurnos=9; return pc; };
const logar=(fn)=>{ let l=''; const sy=say; say=(t)=>{l+=String(t).replace(/<[^>]*>/g,'')+'\n';}; try{ fn(); } finally { say=sy; } return l; };
const botao=(re)=>OPTS.find(b=>re.test(b.t));
const R=(v)=>{ Math.random=()=>v; };
// 1) andarilho começa com 2 gazuas; outros não
{ let pc=novo('andarilho'); ok(contaItem('gazua')===2,'andarilho 2 gazuas: '+contaItem('gazua')); pc=novo('guerreiro'); ok(contaItem('gazua')===0,'guerreiro sem gazua'); ok(pc.eq.arma!==undefined,'kit ok'); }
// 2) porta de madeira: gazua falha quebra, depois acerta
{ novo('andarilho'); let abriu=false; logar(()=>cenaFechada({tipo:'porta',mat:'madeira'},()=>{abriu=true;},()=>{}));
  ok(!!botao(/Forçar/)&&!!botao(/gazua/)&&!!botao(/Deixar/),'3 opções');
  R(0.1); logar(()=>botao(/gazua/).f()); Math.random=mr; ok(contaItem('gazua')===1&&!abriu,'falha quebra uma gazua: '+contaItem('gazua'));
  R(0.99); logar(()=>botao(/gazua/).f()); Math.random=mr; ok(abriu&&contaItem('gazua')===1,'sucesso abre sem gastar'); }
// 3) sem gazua só força; ferro dói
{ const pc=novo('guerreiro'); let abriu=false; const l=logar(()=>cenaFechada({tipo:'porta',mat:'ferro'},()=>{abriu=true;},()=>{}));
  ok(!botao(/gazua/)&&/não tem gazua/.test(l),'sem gazua'); const hp=pc.hp; R(0.1); logar(()=>botao(/Forçar/).f()); Math.random=mr; ok(pc.hp===hp-1&&!abriu,'ferro falho machuca'); R(0.99); logar(()=>botao(/Forçar/).f()); Math.random=mr; ok(abriu,'força abre'); }
// 4) portas nas regiões e masmorras
{ const loots=Object.values(REGIOES).flatMap(r=>r.tracks||[]).filter(t=>t.k==='loot'&&!t.sp); ok(loots.some(t=>t.porta),'há loot com porta'); const dg=Object.values(REGIOES).flatMap(r=>r.tracks||[]).filter(t=>t.k==='dungeon'); ok(dg.length&&dg.every(t=>t.seq.includes('porta')),'masmorras com etapa de porta'); }
// 5) cena() barra até abrir
{ novo('guerreiro'); const rg=Object.keys(REGIOES).find(r=>(REGIOES[r].tracks||[]).some(t=>t.k==='loot'&&t.porta)); S.reg=rg; const i=REGIOES[rg].tracks.findIndex(t=>t.k==='loot'&&t.porta); ok(i>=0,'achou loot com porta'); if(i>=0){ S.loc=i; logar(()=>cena()); ok(!!botao(/Forçar/),'porta barra o tesouro'); R(0.99); logar(()=>botao(/Forçar/).f()); Math.random=mr; ok(S.f.abertos[chaveLugar(S.reg,i)+':porta'],'marcada como aberta'); } }
// 6) Deep Calls: gerar andar com portas e baús
{ novo('guerreiro'); let tem=0, mim=0, arm=0, nor=0, pt=0; for(let p=1;p<=5;p++) for(let k=0;k<10;k++){ const g=gerarNivel(p); const salas=g.salas||g; for(const t of salas){ if(t.k==='loot'){ ok(!!t.bau,'loot DC tem baú'); if(t.bau.tipo==='mimico'){mim++; ok(p>=2,'mímico só do andar 2');} else if(t.bau.tipo==='armadilha')arm++; else nor++; } (t.portas||[]).forEach(()=>pt++); } }
  ok(mim>0&&arm>0&&nor>0&&pt>0,'variedade '+[mim,arm,nor,pt]); }
// 7) baú mímico: percepção ok ataca primeiro; falha = emboscada
{ novo('guerreiro',5); S.reg='deepcalls'; S.dc={prof:2,salas:[{nome:'x',k:'loot'}]}; S.loc=0; const t={tier:2,bau:{tipo:'mimico'}}; let fim=0;
  R(0.99); logar(()=>cenaBau(t,()=>fim++)); Math.random=mr; ok(/Atacar/.test(OPTS.map(b=>b.t).join()),'percebeu o mímico'); logar(()=>botao(/Atacar/).f()); ok(C&&C.surp==='pc'&&C.foes[0].id==='mimico_bau','combate com surpresa do jogador');
  C=null; S.f.bauVisto={}; R(0.0); const l=logar(()=>{ cenaBau(t,()=>fim++); }); Math.random=mr; ok(botao(/Abrir/),'não percebeu: parece baú'); R(0.5); logar(()=>botao(/Abrir/).f()); Math.random=mr; ok(C&&C.surp==='foe','emboscada do mímico'); }
// 8) baú armadilhado/normal/trancado dá conteúdo
{ const pc=novo('andarilho',3); S.reg='deepcalls'; S.dc={prof:1,salas:[{nome:'x',k:'loot'}]}; S.loc=0; let fim=0; const po=pc.tesouro;
  R(0.99); logar(()=>cenaBau({tier:1,bau:{tipo:'normal',tranca:'madeira'}},()=>fim++)); logar(()=>botao(/Abrir/).f()); ok(!!botao(/gazua/),'baú trancado oferece gazua'); logar(()=>botao(/gazua/).f()); Math.random=mr; ok(fim===1&&pc.tesouro>po,'abre e dá tesouro'); }
// 9) conteúdo: itens do DC sem repetir
{ novo('guerreiro'); S.f={}; const vistos=new Set(); for(let i=0;i<40;i++){ const l=conteudoBau(2); l.itens.forEach(id=>{ if(['lamina_eco','adaga_sombra','martelo_runico','escudo_cripta','amuleto_fundo','calice_ouro','idolo_obsidiana'].includes(id)){ ok(!vistos.has(id),'repetiu '+id); vistos.add(id); S.pc.inv.push(id);} }); } }
// 10) dungeon progress
{ novo('guerreiro'); const i=REGIOES.shadowlorn.tracks.findIndex(t=>t.k==='dungeon'); S.loc=i; const t=cur(); logar(()=>rodarSeq(t.seq.slice(),t,1)); ok(S.f.seqProg[chaveLugar(S.reg,i)],'progresso salvo'); }
// 11) falhas críticas
{ const pc=novo('andarilho'); pc.hp=pc.maxhp=50; let abriu=false; const f1={tipo:'porta',mat:'madeira',id:'t1'}; S.f={}; logar(()=>cenaFechada(f1,()=>{abriu=true;},()=>{}));
  R(0.0); let l=logar(()=>botao(/gazua/).f()); Math.random=mr; ok(/emperrou/.test(l),'gazua nat1 emperra'); ok(!botao(/gazua/),'sem gazua depois'); ok(/CD 14/.test(botao(/Forçar/).t),'força +2: '+botao(/Forçar/).t);
  logar(()=>cenaFechada(f1,()=>{},()=>{})); ok(!botao(/gazua/),'emperrada persiste'); 
  const f2={tipo:'bau',mat:'ferro',id:'t2'}; const hp=pc.hp; logar(()=>cenaFechada(f2,()=>{},()=>{})); R(0.0); l=logar(()=>botao(/Forçar/).f()); Math.random=mr; ok(/entorta/.test(l)&&pc.hp<hp&&pc.hp>=hp-4,'força nat1 machuca 1d4: '+(hp-pc.hp)); ok(/ferrolho entortado/.test(botao(/gazua/).t)&&/CD 16/.test(botao(/gazua/).t),'gazua +2 depois: '+botao(/gazua/).t);
  const p2=novo('guerreiro'); p2.hp=2; logar(()=>cenaFechada({tipo:'porta',mat:'ferro'},()=>{},()=>{})); R(0.0); logar(()=>botao(/Forçar/).f()); Math.random=mr; ok(p2.hp>=1,'nat1 nunca mata: '+p2.hp); }
// 12) armas novas: requisitos, mãos, mímico fora dos pools, escuro, passagem secreta
{ const A=ITENS.adaga_sombra; ok(A.leve&&A.reqAtr==='FOR'&&A.reqMin<=6&&!A.duas,'adaga de sombra leve, 1 mão, FOR 6'); ok(ITENS.lamina_eco.reqMin===10&&!ITENS.lamina_eco.duas&&aceitaDuasMaos(ITENS.lamina_eco),'lâmina 1 mão FOR 10'); ok(ITENS.martelo_runico.duas&&ITENS.martelo_runico.reqMin===14,'martelo 2 mãos FOR 14'); ok(ITENS.escudo_cripta.reqMin===11&&ITENS.escudo_cripta.reqAtr==='FOR','escudo FOR 11'); ok(ITENS.malha_runica.reqMin===12&&ITENS.malha_runica.red===3,'malha FOR 12 red 3');
  const pc=novo('guerreiro'); pc.atr.FOR=6; darItem('martelo_runico',true); ok(deficitReq(ITENS.martelo_runico)>=4,'FOR 6 não empunha martelo'); pc.atr.FOR=14; ok(deficitReq(ITENS.martelo_runico)===0,'FOR 14 empunha'); pc.atr.FOR=6; ok(deficitReq(ITENS.adaga_sombra)===0,'FOR 6 usa adaga de sombra');
  ok(Object.values(DC_POOL).every(p=>!p.includes('mimico_bau')),'mímico fora dos pools comuns'); }
{ const pc=novo('andarilho'); S.reg='deepcalls'; S.dc={prof:2,salas:[{nome:'x',k:'loot',escura:true}]}; S.loc=0; S.f={}; let dl=''; const dd=dado; dado=(x)=>{dl+=x+'\\n';}; pc.tochaTurnos=0; pc.lampTurnos=0; pc.luzMag=0; ok(escuro(),'escuro'); let l=logar(()=>cenaFechada({tipo:'porta',mat:'madeira'},()=>{},()=>{})); ok(/escuro/.test(OPTS.map(b=>b.t).join())&&/tateia/.test(l),'avisa escuro');
  R(0.99); l=logar(()=>botao(/gazua/).f()); Math.random=mr; ok(/desvantagem/.test(dl),'gazua no escuro rola 2d20: '+dl.slice(-160)); dl='';
  S.reg='deepcalls'; S.dc={prof:2,salas:[{nome:'x',k:'loot',escura:true}]}; S.loc=0; S.f={}; R(0.99); l=logar(()=>cenaBau({tier:1,bau:{tipo:'normal'}},()=>{})); Math.random=mr; ok(/desvantagem/.test(dl),'exame no escuro rola com desvantagem'); dado=dd; }
{ novo('guerreiro'); S.reg='deepcalls'; const g=gerarNivel(3); S.dc={prof:3,salas:g,diario:[],bes:{}}; const i=g.findIndex(t=>(t.segredos||[]).length&&!t.secreta); const j=g[i].segredos[0]; S.loc=i; S.f={}; dcRes()['s:'+chaveAresta(i,j)]=true; const l=logar(()=>menu()); ok(OPTS.some(b=>/passagem secreta/.test(b.t)&&/sec/.test(b.cls)),'opção secreta em verde'); }
ok(encN>=2,'estrondo chamou encontro nas duas falhas críticas: '+encN);
console.log(f?'FALHAS '+f:'OK');
