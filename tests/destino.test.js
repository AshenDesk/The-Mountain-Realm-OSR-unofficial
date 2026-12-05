let f=0; const ok=(c,m)=>{ if(!c){f++;console.log('FALHA:',m);} };
criarPersonagem('T','humano','guerreiro',{FOR:12,DES:12,CON:12,INT:12,SAB:12,CAR:12}); const pc=S.pc;
// destino: falha -> repete e usa o MAIOR
const seq=(vals)=>{ let i=0; Math.random=()=>(vals[i++]-1)/20+0.001; };
let dl=''; const dd=dado; dado=(x)=>{dl+=x+'\n';};
pc.usado={}; seq([15,3]); let r=teste('FOR',20,0,'x'); ok(r.nat===15||/15 e 3 → 15/.test(dl),'segunda rolagem menor: mantém a maior (15): '+dl); 
pc.usado={}; dl=''; seq([2,17]); r=teste('FOR',20,0,'x'); ok(/2 e 17 → 17/.test(dl),'segunda maior: usa 17: '+dl);
pc.usado={}; dl=''; seq([2,17]); r=teste('FOR',10,0,'x'); ok(r.ok,'17+0 vs CD 10 passa');
pc.usado={}; dl=''; seq([18,2]); r=teste('FOR',10,0,'x'); ok(!/Destino/.test(dl),'sucesso não gasta o destino');
dado=dd; Math.random=Math.random;
// frase
ok(!/perto demais/.test(avancar.toString()+String(typeof encontroNoEscuro)),'frase antiga fora');
console.log(f?'FALHAS '+f:'OK');
