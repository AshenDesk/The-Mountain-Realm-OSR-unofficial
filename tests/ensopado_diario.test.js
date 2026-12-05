let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} };
criarPersonagem('T','humano','guerreiro',{FOR:12,DES:12,CON:12,INT:10,SAB:10,CAR:10});
const sy=say; say=()=>{};
// ensopado
S.pc.inv=['ensopado','ensopado']; S.pc.hp=1; S.pc.maxhp=10; S.pc.comp=[];
const nv=itensUsaveis(true).length; ok(nv===0,'ensopado não aparece no combate: '+nv); ok(itensUsaveis(false).length===1,'ensopado aparece fora do combate');
const mc=menuCombate; let voltou=false; menuCombate=()=>{voltou=true;}; C={foes:[],rodada:1};
usarItem('ensopado',true); ok(S.pc.inv.length===2&&S.pc.hp===1&&voltou,'usar ensopado em combate é bloqueado'); menuCombate=mc; C=null;
// diário
ok(!missaoRevelada(),'sem rumor: missão oculta'); ok(objetivos().every(x=>!x.vis),'nenhum objetivo visível');
revelar(RUMORES.findIndex(r=>r.flag==='pistaCoroa')); let o=objetivos();
ok(missaoRevelada(),'rumor da Coroa revela a missão'); ok(o.filter(x=>x.vis).map(x=>x.t).join('|')==='Descobrir o rumor da Coroa|Recuperar a Coroa do Príncipe','só os 2 objetivos da Coroa: '+o.filter(x=>x.vis).map(x=>x.t));
revelar(RUMORES.findIndex(r=>r.flag==='pistaSelos')); o=objetivos(); ok(o.find(x=>x.p==='pistaSelos').vis&&!o.find(x=>x.p==='pistaBronze').vis,'pista dos selos revela só os selos');
revelar(RUMORES.findIndex(r=>r.flag==='pistaBronze')); ok(objetivos().find(x=>x.p==='pistaBronze').vis,'pista da chave de bronze');
say=sy; console.log(f?'FALHAS '+f:'OK');
