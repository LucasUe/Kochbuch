// node check.js  -> prüft alle Rezepte gegen die Vorgaben
const fs=require('fs');const g=new Function(['foods','recipes','core'].map(f=>fs.readFileSync(__dirname+'/../'+f+'.js','utf8')).join('\n')+';return{FOOD,RECIPES,range,portion,macros,factors,kc,plan,has,cooked}')();
const{FOOD,RECIPES,range,portion,macros,factors,kc,plan,has,cooked}=g;const out=[];const bad=(r,m)=>out.push(r.id+': '+m);const T=[];
const LIM={H:[50,80],F:[38,62],S:[18,40]};
for(const r of RECIPES){for(const c of r.comps){if(!'pcvsf'.includes(c.role))bad(r,'Rolle '+c.role);for(const k in c.i)if(!FOOD[k])bad(r,'Zutat fehlt '+k)}
 const[a,b]=range(r),lo=portion(r,a).m,hi=portion(r,b).m,m=macros(r,factors(r,0)),p=plan(r),K=kc(m),W=r.comps.reduce((s,c)=>s+c.out*Object.values(c.i).reduce((x,y)=>x+y,0),0);
 const[pl,ph]=LIM[r.meal];if(lo[0]<pl-(r.meal==='H'?.5:5)||hi[0]>ph+1.5)bad(r,`Protein ${lo[0].toFixed(0)}-${hi[0].toFixed(0)}`);
 if(r.meal==='H'){if(m[2]>28.5)bad(r,'Fett '+m[2].toFixed(0));if(a>620||b<720)bad(r,`Spanne ${a}-${b}`);if(m[1]*4/K>.45)bad(r,'KH-Anteil '+(m[1]*4/K).toFixed(2));if(W<650)bad(r,'Volumen '+W.toFixed(0))}
 if(p.total>50)bad(r,'Zeit '+p.total);
 const used={};for(const s of r.steps)for(const[,x]of s.t.matchAll(/\{([\wäöü.]+)\}/g)){const ids=r.comps.flatMap(c=>Object.keys(c.i).map(k=>c.id+'.'+k)).filter(i=>x.includes('.')?i===x:i.split('.')[1]===x);if(!ids.length)bad(r,'Platzhalter '+x);for(const i of ids)used[i]=(used[i]||0)+1}
 for(const c of r.comps)for(const k in c.i){const n=used[c.id+'.'+k]||0;if(n!==1)bad(r,`${c.id}.${k} ${n}x erwähnt`)}
 if(r.diet.includes('ai')){if(has(r,'w'))bad(r,'Weizen');const A=new Set(r.comps.flatMap(c=>Object.keys(c.i)).filter(k=>FOOD[k].f.includes('a')));if(A.size<3)bad(r,'nur '+[...A]);if(['Rind','Schwein'].includes(r.prot))bad(r,'rotes Fleisch')}
 if(/haselnuss|walnuss|mandel|cashew|pistaz|lachs|thunfisch|worcester/i.test(JSON.stringify(r)))bad(r,'Tabu');
 r.steps.forEach((s,i)=>{if(p.S[i].wait>22)bad(r,`Leerlauf ${p.S[i].wait} vor ${i+1}`)});
 T.push([r.id,r.meal,Math.round(K),a+'-'+b,Math.round(lo[0])+'-'+Math.round(hi[0]),'F'+Math.round(m[2]),'KH'+Math.round(m[1]),Math.round(W)+'g',p.total+'min'].join(' '))}
const n=f=>RECIPES.filter(f).length;
if(process.argv.includes('-v'))console.log(T.join('\n'));console.log('\nPROBLEME\n'+out.join('\n'));
console.log({alle:RECIPES.length,F:n(r=>r.meal==='F'),H:n(r=>r.meal==='H'),S:n(r=>r.meal==='S'),ai:n(r=>r.diet.includes('ai')),le30:n(r=>r.meal==='H'&&plan(r).total<=30),le45:n(r=>plan(r).total<=45),ids:new Set(RECIPES.map(r=>r.id)).size,arts:[...new Set(RECIPES.flatMap(r=>r.comps.map(c=>c.art)))].join()});

if(out.length)process.exit(1);
