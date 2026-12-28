// Rechenkern: Nährwerte, Portionen, Zeitplan
const ROLE={p:[.9,1],c:[.15,1.9],v:[.85,1.18],s:[.75,1.05],f:[.2,1.6],a:[.4,2]}; // a: eigene Rezepte, alles wächst gleich
const kc=m=>m[0]*4+m[1]*4+m[2]*9+m[3]*2;
const macros=(r,f)=>r.comps.reduce((s,c)=>{for(const k in c.i)FOOD[k].m.forEach((v,j)=>s[j]+=v*c.i[k]*f[c.id]/100);return s},[0,0,0,0]);
const factors=(r,t)=>Object.fromEntries(r.comps.map(c=>{const[lo,hi]=ROLE[c.role];return[c.id,t<0?1+t*(1-lo):1+t*(hi-1)]}));
// Hauptgerichte: 50 bis 80 g Protein, höchstens 900 kcal. Der Regler endet dort, wo ein Rezept das nicht mehr schafft.
function range(r){if(r.rg)return r.rg;let l=-1,h=1;if(r.own){const k=t=>kc(macros(r,factors(r,t)))/10;return r.rg=[Math.max(10,Math.ceil(k(-1))*10),Math.max(20,Math.floor(k(1))*10)]}const ok=t=>{const m=macros(r,factors(r,t));return[r.meal!=='H'||m[0]>=50,(r.meal!=='H'||m[0]<=80)&&kc(m)<=900]};
 while(l<0&&!ok(l)[0])l+=.02;while(h>0&&!ok(h)[1])h-=.02;const k=t=>kc(macros(r,factors(r,t)))/10;return r.rg=[Math.ceil(k(l))*10,Math.floor(k(h))*10]}
// Kleine Ziele: Unter der Spanne eines Hauptgerichts wird die ganze Portion gleichmäßig verkleinert, bis 400 kcal.
const least=r=>r.own||r.meal!=='H'?range(r)[0]:Math.min(400,range(r)[0]);
function portion(r,want){const[a,b]=range(r),G=Math.min(b,Math.max(least(r),want)),T=Math.max(a,G);let l=-1,h=1;for(let i=0;i<30;i++){const m=(l+h)/2;kc(macros(r,factors(r,m)))<T?l=m:h=m}
 const f=factors(r,l);if(G<T)for(const k in f)f[k]*=G/T;return{f,m:macros(r,f),kcal:G,clip:want!==G,small:G<T}}
const amounts=(r,who,kcal)=>{const o={};for(const p of who){const{f}=portion(r,kcal[p]);for(const c of r.comps)for(const k in c.i){const id=c.id+'.'+k;o[id]=(o[id]||0)+c.i[k]*f[c.id]}}return o};
const cooked=(c,f)=>Object.values(c.i).reduce((a,b)=>a+b,0)*f[c.id]*c.out;
// Zeitplan: ein Mensch arbeitet Schritt für Schritt, "nebenbei" läuft weiter; der letzte Schritt wartet auf alles
function plan(r){if(r.pl)return r.pl;let t=0;const S=[];r.steps.forEach((s,i)=>{const last=i===r.steps.length-1,need=last?Math.max(0,...S.map(x=>x.end)):s.w?S[s.w-1].end:0,start=Math.max(t,need),wait=start-t;t=start+s.a;
  S.push({start,wait,done:t,end:t+s.p,bg:S.map((x,j)=>({...x,j})).filter(x=>x.end>start&&x.end>x.done).map(x=>({j:x.j,l:r.steps[x.j].l,left:x.end-start}))})});
 return r.pl={S,total:t,active:r.steps.reduce((a,s)=>a+s.a,0)}}
const has=(r,f)=>r.comps.some(c=>Object.keys(c.i).some(k=>FOOD[k].f.includes(f)));
const spiced=(r,x)=>r.spice.some(s=>x.test(s));
const need=c=>{const w=+c.w,h=+c.h,a=+c.a;if(!(w>=35&&w<=250&&h>=130&&h<=220&&a>=18&&a<=90&&c.s))return null;const bmr=10*w+6.25*h-5*a+(c.s==='m'?5:-161),tot=bmr*1.2,low=w/(h/100)**2<18.5,d=low?0:+(c.d??15),raw=tot*(1-d/100);return{bmr,tot,goal:Math.max(bmr,raw),low,floor:raw<bmr}};
