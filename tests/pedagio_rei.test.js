let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} };
criarPersonagem('T','humano','guerreiro',{FOR:12,DES:12,CON:12,INT:10,SAB:10,CAR:10}); S.pc.nivel=5;
const gob=[inst('goblin',0,1)], rei=[inst('rei_vivo',0,1)], gobs=[inst('goblin',0,1),inst('goblin',0,2),inst('goblin',0,3)];
const pg=precoPedagioPre(gob), pr=precoPedagioPre(rei), p3=precoPedagioPre(gobs);
ok(pr>=150,'Rei Que Vive cobra caro: '+pr); ok(pr>5*10,'bem acima do antigo 5 po'); ok(pr>pg*3,'chefe >> goblin: '+pr+' vs '+pg); ok(p3===pg*3,'escala por inimigo');
console.log(f?'FALHAS '+f:'OK', pg, pr, p3);
