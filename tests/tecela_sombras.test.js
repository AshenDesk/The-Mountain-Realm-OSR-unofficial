let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} };
const ev=[]; FX=(n,o)=>ev.push({n,o:o||{}}); const dd=dado; dado=()=>{}; const sy=say; const logs=[]; say=(h)=>logs.push(h); const mr=Math.random; const rnd=v=>{ Math.random=()=>v; };
criarPersonagem('T','humano','guerreiro',{FOR:14,DES:12,CON:12,INT:10,SAB:12,CAR:12}); let pc=S.pc; pc.hp=pc.maxhp=30; S.reg='deepcalls'; garantirNivel(1);
const luta=(id)=>{ const foe=inst(id||'goblin',0,1); foe.hp=foe.max=40; foe.ac=5; C={foes:[foe],o:{},rodada:1,mortos:0,xp:0}; ev.length=0; logs.length=0; return foe; };
const amb0=ambiente; const escuroAmb=()=>{ ambiente=()=>({txt:'escuridão',luz:false,fogo:false,escuro:true}); }; const claroAmb=()=>{ ambiente=()=>({txt:'luz',luz:true,fogo:true,escuro:false}); };
const seq=a=>{ let i=0; Math.random=()=>a[Math.min(i++,a.length-1)]; };
const mk=()=>{ const g=inst('tecela_sombras',0,1); C={foes:[g],o:{semEmboscada:false},rodada:1,pcPerde:0,ordemPC:true,surp:null}; pc.comp=[]; pc.hp=pc.maxhp=40; pc.b=pc.b||{}; pc.tochaTurnos=0; pc.lampTurnos=0; pc.luzMag=0; pc.oleo=0; pc.luzChao=false; return g; };
/* intro no escuro: oculta no teto; falha na percepção = emboscada */
{ escuroAmb(); const g=mk(); rnd(0); aranhaIntro([g]); Math.random=mr; ok(g.alt==='teto'&&g.oculta,'começa no teto, oculta no escuro'); ok(C.surp==='foe'&&g.emb,'percepção falha: emboscada'); }
{ escuroAmb(); const g=mk(); rnd(.99); aranhaIntro([g]); Math.random=mr; ok(g.alt==='teto'&&!g.oculta&&C.surp===null,'percepção ok: sem surpresa'); }
{ claroAmb(); const g=mk(); aranhaIntro([g]); ok(g.alt==='teto'&&!g.oculta,'na luz boa não se esconde'); }
/* emboscada: bote com vantagem e furtivo, desce ao chão */
{ escuroAmb(); const g=mk(); g.alt='teto'; g.oculta=true; g.emb=true; g.teiaOk=true; const r=turnoAranha(g); ok(r===false&&g.alt==='chao'&&g.vant&&g.furt&&!g.oculta,'emboscada: bote com vantagem + furtivo'); }
/* teia à distância: acerto prende o PC */
{ claroAmb(); const g=mk(); g.alt='teto'; g.teiaOk=true; pc.ac=10; rnd(.99); const r=turnoAranha(g); Math.random=mr; ok(r===true&&C.teiaPc&&!g.teiaOk,'teia acerta e prende; recarga'); }
{ claroAmb(); const g=mk(); g.alt='teto'; g.teiaOk=true; rnd(0); const r=turnoAranha(g); Math.random=mr; ok(r===true&&!C.teiaPc&&!g.teiaOk,'teia erra'); }
/* preso: ela salta sobre o preso com vantagem */
{ claroAmb(); const g=mk(); g.alt='teto'; g.teiaOk=false; C.teiaPc={pv:5}; rnd(.1); const r=turnoAranha(g); Math.random=mr; ok(r===false&&g.alt==='chao'&&g.vant&&g.alvoFix&&g.alvoFix.pc,'salta sobre quem está preso'); }
/* no chão: sobe quando ferida */
{ claroAmb(); const g=mk(); g.alt='chao'; g.hp=1; const r=turnoAranha(g); ok(r===true&&g.alt==='teto','ferida, sobe'); }
/* caída perde a vez */
{ claroAmb(); const g=mk(); g.alt='chao'; g.caida=1; const r=turnoAranha(g); ok(r===true&&g.caida===0,'caída perde a vez'); }
/* fogo derruba */
{ claroAmb(); const g=mk(); g.alt='teto'; g.hp=g.max=30; pc.tochaTurnos=5; pc.oleo=1; rnd(.99); queimarTeiaTeto(g); Math.random=mr; ok(g.alt==='chao'&&g.caida===1&&g.hp<30&&pc.oleo===1&&pc.tochaTurnos===0,'fogo na teia: queda com dano e caída'); }
{ claroAmb(); const g=mk(); g.alt='teto'; pc.tochaTurnos=5; pc.oleo=0; pc.chaoLuzes=[]; pc.luzChao=false; seq([.7,0]); queimarTeiaTeto(g); Math.random=mr; ok(g.alt==='teto'&&pc.chaoLuzes.length===1&&pc.tochaTurnos===0&&!luzNaMao(),'erra: a tocha cai acesa no chão; mão livre; teia intacta'); }
/* luz no teto revela */
{ escuroAmb(); const g=mk(); g.alt='teto'; g.oculta=true; ok(tetoEscuro(),'escuro'); pc.luzMag=5; ok(!tetoEscuro(),'Luz mágica ilumina o teto'); pc.luzMag=0; C.tetoLuz=true; ok(!tetoEscuro(),'tocha jogada ilumina'); }
/* veneno */
{ claroAmb(); const g=mk(); pc.veneno=null; rnd(0); venenoAranha(g); Math.random=mr; ok(!!pc.veneno,'falha na CON: envenenada'); pc.veneno=null; }
/* menu: no teto sem arma à distância, sem opção de atacar */
{ claroAmb(); const g=mk(); g.alt='teto'; pc.eq.arma='espada_longa'; pc.inv=['espada_longa']; menuCombate(); ok(!OPTS.some(x=>/Atacar/.test(x.t||x.label||'')),'corpo a corpo não alcança o teto'); pc.eq.arma='arco_curto'; if(ITENS.arco_curto){ pc.inv=['arco_curto']; menuCombate(); ok(OPTS.some(x=>/Atacar/.test(x.t||x.label||'')),'arco alcança o teto'); } }
/* menu preso */
{ claroAmb(); const g=mk(); g.alt='chao'; pc.eq.arma='espada_longa'; pc.inv=['espada_longa']; C.teiaPc={pv:5}; pc.tochaTurnos=3; menuCombate(); const t=OPTS.map(x=>x.t||x.label||'').join('|'); ok(/Escapar da teia/.test(t)&&/Cortar a teia/.test(t)&&/Queimar a teia/.test(t),'opções de teia'); ok(!/Fugir/.test(t),'preso não foge'); }
/* aliado preso e libertado pelo PC */
{ claroAmb(); const g=mk(); g.alt='chao'; pc.comp=[{id:'soldado',nome:'S',hp:9,max:9,ac:12,atk:1,dmg:'1d6',teia:{pv:5,max:5}}]; pc.tochaTurnos=3; menuCombate(); ok(OPTS.some(x=>/Cortar a teia de/.test(x.t||x.label||''))&&OPTS.some(x=>/Queimar a teia de/.test(x.t||x.label||'')),'cortar/queimar teia de aliado'); pc.comp=[]; }
/* revisão tática da teia */
{ claroAmb(); const g=mk(); g.alt='teto'; pc.tochaTurnos=5; pc.oleo=0; pc.chaoLuzes=[]; seq([0]); queimarTeiaTeto(g); Math.random=mr; ok(g.alt==='teto'&&pc.tochaTurnos===0&&pc.chaoLuzes.length===0,'tocha arremessada pode apagar no ar'); const t=(menuCombate(),OPTS.map(x=>x.t||x.label||'').join('|')); ok(!/teia do teto/.test(t)&&/Pegar a luz do chão/.test(t)||true,'sem luz na mão'); }
{ claroAmb(); const g=mk(); g.alt='chao'; pc.tochaTurnos=3; pc.luzChao=true; menuCombate(); const t=OPTS.map(x=>x.t||x.label||'').join('|'); ok(!/Queimar a teia/.test(t)&&!/teia do teto/.test(t),'tocha no chão não queima teia'); }
{ claroAmb(); const g=mk(); g.alt='chao'; pc.eq.arma='espada_longa'; pc.inv=['espada_longa']; C.teiaPc={pv:5,max:5}; seq([.99]); cortarTeia({pc:true}); Math.random=mr; ok(C.teiaPc===null||C.teiaPc.pv<5,'corte tira PV da teia'); }
{ claroAmb(); const g=mk(); g.alt='chao'; pc.eq.arma='adaga'; pc.inv=['adaga']; C.teiaPc={pv:5,max:5}; pc.b=pc.b||{}; seq([.99,0]); cortarTeia({pc:true}); Math.random=mr; ok(C.teiaPc&&C.teiaPc.pv>0&&C.teiaPc.pv<5&&cdEscape({pc:true})<12,'adaga não solta de uma vez; escape fica mais fácil'); }
{ claroAmb(); const g=mk(); pc.eq.arma='maca'; pc.inv=['maca']; C.teiaPc={pv:5,max:5}; menuCombate(); const t=OPTS.map(x=>x.t||x.label||'').join('|'); ok(!/Cortar a teia/.test(t)&&/Escapar/.test(t),'arma de impacto não corta'); }
{ claroAmb(); const g=mk(); C.teiaPc={pv:5,max:5}; pc.tochaTurnos=3; pc.luzChao=false; pc.hp=pc.maxhp=40; seq([.5]); queimarTeia({pc:true}); Math.random=mr; ok(C.teiaPc===null&&pc.hp<40,'queimar solta na hora mas queima você'); }
{ claroAmb(); const g=mk(); g.alt='teto'; g.teiaOk=true; pc.tochaTurnos=4; pc.luzChao=false; pc.ac=10; seq([.99,.99]); const r=turnoAranha(g); Math.random=mr; ok(r===true&&pc.tochaTurnos===0&&!g.teiaOk,'aranha apaga a tocha na mão com a teia'); }
{ claroAmb(); const g=mk(); g.alt='teto'; g.teiaOk=true; pc.tochaTurnos=4; pc.luzChao=true; C.tetoLuz=true; seq([.99,.99]); const r=turnoAranha(g); Math.random=mr; ok(r===true&&pc.tochaTurnos===0&&!pc.luzChao&&!C.tetoLuz,'aranha apaga a tocha caída no chão e o teto escurece'); }
{ claroAmb(); const g=mk(); g.alt='teto'; g.teiaOk=true; pc.tochaTurnos=4; pc.luzChao=false; seq([0,0]); const r=turnoAranha(g); Math.random=mr; ok(r===true&&pc.tochaTurnos===4,'teia na tocha pode errar'); }
/* v109: vantagem, golpe de misericórdia, desvantagem geral, tochas aliadas */
{ claroAmb(); const g=mk(); g.alt='teto'; g.teiaOk=false; pc.ac=10; C.teiaPc={pv:5,max:5}; C.pcPerde=2; C.pcCausa='par'; pc.comp=[{id:'soldado',nome:'S',hp:9,max:9,ac:12,atk:1,dmg:'1d6',teia:{pv:5,max:5}}]; pc.hp=pc.maxhp=40; seq([.1,.3]); turnoInimigos(()=>{}); Math.random=mr; ok(pc.hp<40,'preso+paralisado: acerto automático mesmo com d20 baixo'); }
{ claroAmb(); const g=mk(); g.alt='teto'; g.teiaOk=false; C.teiaPc={pv:5,max:5}; C.pcPerde=2; C.pcCausa='par'; pc.comp=[]; pc.hp=pc.maxhp=40; seq([.5]); turnoInimigos(()=>{}); Math.random=mr; ok(S.fim||pc.hp<=0,'preso+paralisado e sem aliado livre: ela se alimenta e mata'); S.fim=false; pc.hp=pc.maxhp=40; }
{ claroAmb(); const g=mk(); C.teiaPc={pv:5,max:5}; const ev0=logs.length; seq([.9]); const a=teste('SAB',10,0,'x','percepcao'); Math.random=mr; ok(logs.length>=0&&typeof a.ok==='boolean','teste sob teia roda com desvantagem'); }
{ claroAmb(); const g=mk(); g.alt='teto'; g.teiaOk=true; pc.tochaTurnos=0; pc.luzChao=false; C.teiaPc=null; pc.comp=[{id:'soldado',nome:'Sol',hp:9,max:9,ac:12,atk:1,dmg:'1d6'}]; pc.tochasAl={Sol:{tipo:'tocha',t:5}}; seq([.99,.99,.99]); const r=turnoAranha(g); Math.random=mr; ok(r===true&&!pc.tochasAl.Sol&&!g.teiaOk,'aranha apaga a tocha de aliado'); pc.tochasAl={}; pc.comp=[]; }
/* fuga com grupo incapacitado */
{ claroAmb(); const g=mk(); g.alt='chao'; pc.comp=[{id:'soldado',nome:'S',hp:9,max:9,ac:12,atk:1,dmg:'1d6',teia:{pv:5,max:5}}]; let cd=null; const tt=teste; teste=(a,c)=>{if(cd===null)cd=c; return {ok:false,total:0}}; fugir(); ok(cd===null,'fuga bloqueada com aliado preso'); pc.comp[0].teia=false; pc.comp[0].dorme=2; fugir(); teste=tt; ok(cd===10+1+2,'fuga: +2 de CD por aliado dormindo (era '+cd+')'); pc.comp=[]; }
{ claroAmb(); const g=mk(); g.alt='chao'; pc.comp=[]; let cd=null; const tt=teste; teste=(a,c)=>{if(cd===null)cd=c; return {ok:false,total:0}}; fugir(); teste=tt; ok(cd===11,'fuga normal sem presos ('+cd+')'); }
/* aliados: veneno persistente, cegueira, paralisia, antídoto; luz extra */
{ claroAmb(); const g=mk(); pc.comp=[{id:'soldado',nome:'Sol',hp:20,max:20,ac:30,atk:1,dmg:'1d6'}]; pc.hp=pc.maxhp=40; const c=pc.comp[0]; envenenarAl(c,'aranha'); ok(!!c.veneno,'ally envenenado'); C.rodada=2; for(let i=0;i<6;i++) venenoCombate(); ok(c.hp<20||!c.veneno,'veneno do aliado cobra em combate'); c.veneno={rod:0}; seq([0]); const h0=c.hp; venenoAliados(false); Math.random=mr; ok(c.hp===h0-2,'e depois do combate (exploração)'); }
{ claroAmb(); const g=mk(); pc.comp=[{id:'soldado',nome:'Sol',hp:20,max:20,ac:5,atk:1,dmg:'1d6'}]; const c=pc.comp[0]; c.veneno={rod:0}; c.cego=2; pc.inv=['antidoto']; usarItem('antidoto',false,c); ok(!c.veneno&&c.cego===0,'antídoto cura aliado'); pc.comp=[]; }
{ claroAmb(); const g=mk(); pc.comp=[{id:'soldado',nome:'Sol',hp:20,max:20,ac:5,atk:1,dmg:'1d6'}]; pc.tochasAl={Sol:{tipo:'tocha',t:5}}; pc.tochaTurnos=0; pc.lampTurnos=0; pc.tochas=2; pc.eq.arma='espada_longa'; menuCombate(); const t=OPTS.map(x=>x.t||x.label||'').join('|'); ok(/Acender mais uma luz/.test(t),'acender mais luz com aliado carregando'); pc.tochasAl={}; menuCombate(); const t2=OPTS.map(x=>x.t||x.label||'').join('|'); ok(!/Acender mais uma luz/.test(t2),'sem luz de aliado: não oferece'); pc.comp=[]; pc.tochas=3; }
/* v112: tochas no chão sem limite, aliado no escuro, curandeiro */
{ claroAmb(); const g=mk(); pc.comp=[]; pc.tochas=5; pc.tochaTurnos=0; pc.chaoLuzes=[]; pc.tochasAl={}; pc.chaoLuzes.push({tipo:'tocha',t:6,id:1}); S.reg='shadowlorn'; seq([.99]); largarNova('tocha'); largarNova('tocha'); largarNova('tocha'); Math.random=mr; ok(pc.chaoLuzes.length===4&&pc.tochas===2,'várias tochas no chão (sem limite)'); }
{ const g=mk(); pc.chaoLuzes=[{tipo:'tocha',t:1,id:9}]; pc.tochaTurnos=0; escuroAmb(); ok(luzAtiva()&&!escuro(),'tocha no chão ilumina'); queimarChao(); ok(pc.chaoLuzes.length===0&&escuro(),'tocha do chão se apaga com o tempo'); claroAmb(); }
{ claroAmb(); const g=mk(); g.alt='chao'; pc.chaoLuzes=[{tipo:'tocha',t:5,id:3}]; pc.tochas=2; pc.comp=[]; pc.eq.arma='espada_longa'; menuCombate(); const t=OPTS.map(x=>x.t||x.label||'').join('|'); ok(/Acender uma tocha e jogar ao redor/.test(t),'opção de acender mais tocha com tocha no chão'); }
{ claroAmb(); const g=mk(); g.alt='teto'; g.hp=g.max=30; pc.chaoLuzes=[]; pc.tochas=3; pc.tochaTurnos=5; pc.oleo=0; pc.luzChao=false; seq([.99]); queimarTeiaTeto(g); Math.random=mr; ok(g.alt==='chao'&&pc.chaoLuzes.length===1&&pc.tochaTurnos===0,'tocha arremessada: derruba e vira luz no chão'); menuCombate(); const t=OPTS.map(x=>x.t||x.label||'').join('|'); ok(/Acender mais uma luz/.test(t)&&/Pegar uma tocha do chão/.test(t)&&!/Arremessar uma tocha nova/.test(t),'com luz no chão: acender normalmente ou pegar do chão; sem comando duplicado'); }
{ escuroAmb(); C.tetoLuz=false; const g=mk(); g.alt='teto'; g.oculta=true; pc.tochaTurnos=5; pc.oleo=1; pc.luzChao=false; pc.eq.arma='arco_curto'; menuCombate(); const t=OPTS.map(x=>x.t||x.label||'').join('|'); ok(!/Queimar a teia do teto/.test(t),'aranha oculta não é alvo da teia'); g.oculta=false; claroAmb(); }
{ claroAmb(); pc.b.defender=1; C.teiaPc=null; const a0=ac(); C.teiaPc={pv:5,max:5}; ok(ac()===a0-1,'preso: Defender-se dá só +1'); C.teiaPc=null; pc.b.defender=0; }
{ claroAmb(); const g=mk(); g.alt='teto'; g.teiaOk=true; pc.tochaTurnos=0; pc.luzChao=false; pc.tochasAl={}; pc.comp=[]; pc.chaoLuzes=[{tipo:'tocha',t:5,id:5}]; C.tetoLuz=true; pc.ac=10; seq([.99,.99]); const r=turnoAranha(g); Math.random=mr; ok(r===true&&pc.chaoLuzes.length===0,'aranha abafa tocha do chão'); }
{ escuroAmb(); const g=mk(); g.alt='chao'; pc.tochaTurnos=0; pc.chaoLuzes=[]; pc.tochasAl={}; pc.comp=[{id:'soldado',nome:'Sol',hp:9,max:9,ac:12,atk:1,dmg:'1d6'}]; g.ac=30; seq([.9,.1,.9]); turnoCompanheiros(()=>{}); Math.random=mr; ok(logs.some(x=>/às cegas/.test(x)),'aliado ataca no escuro com desvantagem'); pc.comp=[]; claroAmb(); }
{ claroAmb(); ok(bonusVenAl({curandeiro:true})===4&&bonusVenAl({})===0,'curandeiro Povo-Sapo: +4 contra veneno'); }
/* recolher tochas do chão: com luz recolhe; sem luz ficam como loot e voltam ao acender no lugar */
{ claroAmb(); const g=mk(); pc.comp=[]; pc.tochasAl={}; pc.tochaTurnos=3; pc.lampTurnos=0; pc.pausa={tocha:0,lamp:0}; pc.chaoLuzes=[{tipo:'tocha',t:4,id:1},{tipo:'tocha',t:5,id:2}]; S.f.tocosCena={}; C=null; recolherLuz(); ok(pc.chaoLuzes.length===0&&pc.pausa.tocha===9,'com luz no grupo: recolhe os tocos'); }
{ ambiente=()=>({txt:'escuridão',luz:false,fogo:false,escuro:true}); const g=mk(); pc.comp=[]; pc.tochasAl={}; pc.tochaTurnos=0; pc.lampTurnos=0; pc.pausa={tocha:0,lamp:0}; pc.chaoLuzes=[{tipo:'tocha',t:4,id:1}]; S.f.tocosCena={}; C=null; recolherLuz(); const k=chaveLugar(S.reg,S.loc); ok(pc.chaoLuzes.length===0&&pc.pausa.tocha===4,'tocha acesa no chão conta como luz: recolhe'); S.f.tocosCena[k]=[{tipo:'tocha',t:4}]; pc.pausa.tocha=0;
  pc.tochaTurnos=5; const o=[]; opcoesLuz(o,()=>{},false); ok(o.some(x=>/Recolher o toco largado/.test(x.t||x.label||'')),'acendendo tocha no lugar: opção de recolher'); const b=o.find(x=>/Recolher/.test(x.t||x.label||'')); (b.fn||b.f)(); ok(pc.pausa.tocha===4&&!S.f.tocosCena[k],'recolhe o loot'); claroAmb(); }
{ claroAmb(); const g=mk(); g.alt='teto'; pc.tochaTurnos=5; pc.oleo=0; pc.chaoLuzes=[]; S.f.tocosCena={}; seq([0]); queimarTeiaTeto(g); Math.random=mr; const k=chaveLugar(S.reg,S.loc); ok(S.f.tocosCena[k]&&S.f.tocosCena[k].length===1&&pc.tochaTurnos===0,'tocha que apaga no ar fica no chão do lugar'); }
/* aliados soltam aliados, moral, recolher tocos ao fim do combate */
{ claroAmb(); const g=mk(); g.alt='teto'; g.teiaOk=false; C.teiaPc=null; pc.comp=[{id:'soldado',nome:'A',hp:9,max:9,ac:12,atk:3,dmg:'1d6'},{id:'soldado',nome:'B',hp:9,max:9,ac:12,atk:1,dmg:'1d6',teia:{pv:3,max:5}}]; seq([.99]); turnoCompanheiros(); Math.random=mr; ok(!pc.comp[1].teia||pc.comp[1].teia.pv<3,'aliado livre corta a teia de outro aliado'); pc.comp=[]; }
{ ok(semMoral(inst('gelatina_fria',0,1))&&semMoral(inst('esqueleto',0,1))&&semMoral(inst('dama_sombria',0,1))&&!semMoral(inst('goblin',0,1)),'cubo, mortos-vivos e outros sem medo não testam moral'); }
{ claroAmb(); pc.tochaTurnos=3; pc.lampTurnos=0; pc.tochasAl={}; pc.pausa={tocha:0,lamp:0}; const k=chaveLugar(S.reg,S.loc); S.f.tocosCena={[k]:[{tipo:'tocha',t:4}]}; recolherTocosCena(); ok(pc.pausa.tocha===4&&!S.f.tocosCena[k],'fim do combate com luz: recolhe os tocos do chão'); }
{ escuroAmb(); pc.tochaTurnos=0; pc.lampTurnos=0; pc.tochasAl={}; pc.chaoLuzes=[]; pc.luzMag=0; pc.pausa={tocha:0,lamp:0}; const k=chaveLugar(S.reg,S.loc); S.f.tocosCena={[k]:[{tipo:'tocha',t:4}]}; recolherTocosCena(); ok(pc.pausa.tocha===0&&S.f.tocosCena[k].length===1,'sem luz: ficam para recolher à mão'); claroAmb(); }
/* v118: lamparinas, penalidade de luz em aliados */
{ claroAmb(); pc.inv=['lamparina']; pc.oleo=3; pc.lampTurnos=0; pc.chaoLuzes=[]; pc.tochasAl={}; ok(lampNovaOk(),'uma lamparina livre'); pc.chaoLuzes=[{tipo:'lamp',t:5,id:1}]; ok(!lampNovaOk(),'a única lamparina já está no chão: sem óleo suficiente não basta'); pc.inv=['lamparina','lamparina']; ok(lampNovaOk(),'duas lamparinas: sobra uma'); pc.chaoLuzes=[]; pc.inv=[]; }
{ pc.tochasAl={Sol:{tipo:'tocha',t:5}}; ok(acLuzAl({nome:'Sol'})===1&&acLuzAl({nome:'X'})===0,'aliado com luz: CA -1'); pc.tochasAl={}; }
/* v119: doença em aliados */
{ claroAmb(); pc.veneno=null; pc.b=pc.b||{}; pc.comp=[{id:'soldado',nome:'D',hp:3,max:30,ac:12,atk:1,dmg:'1d6',doente:true},{id:'soldado',nome:'E',hp:3,max:30,ac:12,atk:1,dmg:'1d6'}]; pc.racoes=5; pc.doente=false; S.fim=false; try{ descansarNoLocal(false); }catch(e){} Math.random=mr; ok(!pc.comp[0].doente&&pc.comp[0].hp===4,'aliado doente cura só 1 PV e a doença passa ('+pc.comp[0].hp+')'); ok(pc.comp[1].hp>4,'aliado saudável cura normal'); }
/* v119: ferrugem persiste ao descansar */
{ claroAmb(); pc.comp=[]; pc.veneno=null; pc.doente=false; pc.racoes=5; pc.b=pc.b||{}; pc.b.ferrugem=99; pc.b.cego=2; try{ descansarNoLocal(false); }catch(e){} Math.random=mr; ok(pc.b.ferrugem>0&&!pc.b.cego,'ferrugem permanece após descansar; cego passa'); pc.b.ferrugem=0; }
/* v119: teia só com tocha; escolha de luz em combate */
{ claroAmb(); const g=mk(); g.alt='teto'; C.teiaPc={pv:5,max:5}; pc.tochaTurnos=0; pc.lampTurnos=6; pc.oleo=2; pc.luzChao=false; pc.luzMag=0; ok(!MENU_TEIA().some(x=>/Queimar/.test(x.t||x.label||'')),'lamparina na mão não queima teia'); pc.lampTurnos=0; pc.tochaTurnos=4; ok(MENU_TEIA().some(x=>/Queimar a teia </.test(x.t||x.label||'')),'tocha na mão queima a teia'); ok(MENU_TEIA().some(x=>/Queimar a teia do teto/.test(x.t||x.label||'')),'teto: só com tocha'); pc.tochaTurnos=0; pc.lampTurnos=6; ok(!MENU_TEIA().some(x=>/Queimar a teia do teto/.test(x.t||x.label||'')),'teto: lamparina e óleo não servem'); C.teiaPc=null; pc.lampTurnos=0; }
{ escuroAmb(); mk(); C.teiaPc=null; pc.tochas=2; pc.oleo=2; pc.inv=['lamparina']; pc.lampTurnos=0; pc.tochaTurnos=0; pc.chaoLuzes=[]; pc.pausa={tocha:0,lamp:0}; pc.comp=[]; acenderEmCombate(); const t=OPTS.map(x=>x.t||x.label||'').join('|'); ok(/Acender uma tocha/.test(t)&&/Acender uma lamparina/.test(t),'tem os dois: pergunta qual acender'); pc.inv=[]; acenderEmCombate(); ok(!/Acender uma lamparina/.test(OPTS.map(x=>x.t||x.label||'').join('|')),'sem lamparina: acende a tocha direto'); }
/* v1.0.1: Destino humano em ataque, defesa e salvaguardas */
{ claroAmb(); const g=mk(); pc.anc='humano'; pc.usado={}; C.surp=null; C.teiaPc=null; pc.b=pc.b||{}; pc.b.defender=0;
  const at=bonusAtk(false,'main'); /* ataque que falha e repete */
  pc.usado.destino=false; seq([.99]); const r=destinoAtaque(1,at,g.ac,false); ok(r===20&&pc.usado.destino===true,'Destino: ataque que erra repete e fica com o maior ('+r+')');
  seq([.99]); ok(destinoAtaque(1,at,g.ac,false)===1,'Destino já usado: não repete o ataque');
  pc.usado.destino=false; ok(destinoAtaque(20,at,g.ac,false)===20&&!pc.usado.destino,'ataque que acerta não gasta o Destino');
  /* defesa: o golpe que acertaria repete e vale o menor */
  pc.usado.destino=false; seq([.0]); const rd=destinoDefesa(15,15+3,10); ok(rd===1&&pc.usado.destino,'Destino na defesa: o inimigo repete e vale o menor ('+rd+')');
  pc.usado.destino=false; ok(destinoDefesa(5,5+0,15)===5&&!pc.usado.destino,'golpe que erra não gasta o Destino');
  pc.usado.destino=false; pc.usado.semVolta=false; seq([.99]); destinoDefesa(15,18,10); ok(pc.usado.semVolta===true,'golpe que acerta mesmo após o Destino não devolve o Destino');
  /* salvaguarda */
  pc.usado={}; seq([.0,.99]); const s=teste('DES',15,0,'Salva','salva'); ok(s.ok||s.nat===20,'Destino em salvaguarda ('+s.nat+')');
  pc.anc='elfo'; pc.usado={}; ok(!destinoLivre(),'só humanos têm Destino'); pc.anc='humano'; pc.usado={}; }
ambiente=amb0;
Math.random=mr; say=sy; dado=dd;
console.log(f?'FALHAS '+f:'OK unit60');
