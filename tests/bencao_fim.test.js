let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} };
criarPersonagem('T','humano','sacerdote',{FOR:12,DES:14,CON:12,INT:12,SAB:14,CAR:10}); const pc=S.pc; pc.hp=pc.maxhp=300; pc.comp=[{id:'s',nome:'Soldado',hp:999,max:999,atk:2,ac:12,dmg:'1d6'}]; S.reg='shadowlorn'; S.loc=1;
let l=''; const sy=say; say=(t)=>{l+=String(t).replace(/<[^>]*>/g,'')+'\n';};
iniciarCombate([inst('goblin',0,1)].map(g=>{g.hp=g.maxhp=999;return g;}),{loot:false,onWin:()=>{},onFlee:()=>{}});
pc.comp[0].bencao=3; pc.b.bencao=2; const seq=[];
for(let i=0;i<4;i++){ proximaRodada(); seq.push(pc.comp[0].bencao+'/'+pc.b.bencao); }
say=sy; console.log(seq.join(' '));
ok(/A bênção sobre Soldado se dissipa/.test(l),'narra fim no aliado'); ok(/A bênção sobre você se dissipa/.test(l),'narra fim em você');
console.log(f?'FALHAS':'OK');
