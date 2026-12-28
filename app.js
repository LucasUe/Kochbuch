{
const NAMES={L:'Person 1',Y:'Person 2'},DIET={hp:'High Protein, Lower Carb',ai:'Anti-entzündlich'},MEAL={F:'Frühstück',H:'Hauptgerichte',S:'Snacks'};
const CATS={G:'Gemüse & Obst',K:'Kühlregal & Fleisch',T:'Tiefkühl',V:'Vorrat'},KEY='unsere-kueche-2';
const FRESH={who:'LY',kcal:{L:{F:450,H:700,S:230},Y:{F:350,H:550,S:200}},cart:{},got:{},fav:{},done:{},calc:{L:{},Y:{}},cp:'L',timers:[],diary:{},recipes:{},foods:{},pend:{},out:{},weights:{},totals:{},partner:null,fremd:{},alt:{},imp:{},v:3,sync:'',draft:null};let S=structuredClone(FRESH);
try{const o=JSON.parse(localStorage.getItem(KEY));if(o)S={...S,...o,v:o.v||2}}catch{}
const save=()=>{window.Kueche?.onSave?.();try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],app=$('#app');
const fmt=n=>Math.round(n).toLocaleString('de-DE'),rnd=g=>g>=20?Math.round(g/5)*5:Math.max(1,Math.round(g)),byId=id=>RECIPES.find(r=>r.id===id);
let mt;const say=t=>{$('#msg').textContent=t;clearTimeout(mt);mt=setTimeout(()=>$('#msg').textContent='',2600)};
// kcal-Ziel je Mahlzeit: kommt aus der Berechnung unter „Bedarf“, ohne Berechnung gilt der Standardwert.
// Die Berechnung der anderen Person liegt in deren Konto, hier kommt nur das Ergebnis an (b = berechnet).
// Ohne verbundene Person gibt es nur die eigene Portion. DEF: Standardwerte, solange nichts berechnet ist.
const linked=()=>!cloudOn||!!S.partner,who=()=>linked()?S.who:me()||'L',NEW={F:400,H:600,S:200},DEF=p=>acc?.neu&&!other(p)?NEW:FRESH.kcal[p];
const other=p=>!!acc?.slot&&p!==acc.slot,mealGoals=p=>{const c=S.calc[p],n=need(c);if(!n)return{...DEF(p),b:0};
 const m=c.m??'F2',h=m.includes('2')?2:1,W=(m.includes('F')?2.5:0)+h*4+(m.includes('S')?1.2:0),part=(w,cap)=>Math.min(cap,Math.round(n.goal*w/W/10)*10);
 return{...DEF(p),H:part(4,900),...(m.includes('F')?{F:part(2.5,660)}:{}),...(m.includes('S')?{S:part(1.2,340)}:{}),b:1}},
 goals=p=>other(p)?{...FRESH.kcal[p],b:0,...S.kcal[p]}:mealGoals(p),goalOf=(p,r)=>r.own?Math.round(kc(macros(r,factors(r,0)))/10)*10:goals(p)[r.meal];
// Der Regler gilt nur für dieses Rezept auf diesem Gerät, bis sich das Ziel ändert.
const tmp={},wantOf=(p,r)=>{const g=goalOf(p,r),t=tmp[p+r.id];return t&&t.g===g?t.v:g},want=r=>({L:wantOf('L',r),Y:wantOf('Y',r)}),
 gu=k=>FOOD[k].f.includes('x')?'ml':'g';
function unit(k,g,shop){const u=FOOD[k].u;if(!u)return'';const small=/TL|EL/.test(u[1]);let n=g/u[0];
 n=shop&&!small?(u[0]>=300&&FOOD[k].cat==='G'?Math.max(.5,Math.ceil(n*2-.3)/2):Math.max(1,Math.ceil(n-.15))):Math.max(.5,Math.round(n*2)/2);
 return(small?'ca. ':'')+String(n).replace('.5','½').replace(/^0½/,'½')+'\u00a0'+(n>1?u[2]:u[1])}

const cloudOn=!!window.FIREBASE;let acc=cloudOn?{wait:true}:null;const me=()=>acc?acc.slot||null:cloudOn?null:'L';
const dayGoal=p=>{const n=p&&need(S.calc[p]);return n?Math.round(n.goal/10)*10:0};
const TB=Tagebuch({app,gate,S:()=>S,save,$,$$,fmt,esc,say,me,want,show:v=>{show(v);try{location.hash=view}catch{}}});TB.register();
const ST=Statistik({app,S:()=>S,save,$,$$,fmt,esc,say,me,gate,dayGoal,box:TB.box,redraw:()=>view==='tagebuch'?TB.view():ST.view()});

/* ---------- Übersicht ---------- */
const F0={q:'',meal:'',diet:'',prot:'',carb:'',time:'',sort:'',fav:false,own:false,no:[]};let F={...F0},homeY=0;
const NO={w:'Weizen',m:'Milchprodukte',s:'Soja',l:'Hülsenfrüchte',z:'Zwiebel & Knoblauch'};
const lacks=(r,k)=>!has(r,k)&&!(k==='z'&&spiced(r,/Knoblauch|Harissa|brühe/i));
const uniq=k=>[...new Set(RECIPES.map(r=>r[k]))].sort((a,b)=>a.localeCompare(b,'de'));
const sel=(k,l,opts,all='Alle')=>`<label class="f" for="f-${k}">${l}<select id="f-${k}" data-f="${k}"><option value="">${all}</option>${opts.map(([v,t])=>`<option value="${v}"${String(F[k])===String(v)?' selected':''}>${t}</option>`).join('')}</select></label>`;
function home(){if(F.own&&!RECIPES.some(r=>r.own))F.own=false;const n=['diet','prot','carb','time','sort'].filter(k=>F[k]).length+F.no.length;
 app.innerHTML=`<div class="w"><div class="top headrow"><h1>Was kochen wir heute?</h1><button class="act" data-go="neu">Eigenes Rezept anlegen</button></div>
 <div class="seg" role="group" aria-label="Mahlzeit">${[['','Alle'],...Object.entries(MEAL)].map(([k,t])=>`<button data-meal="${k}" aria-pressed="${F.meal===k}">${t}</button>`).join('')}</div>
 <div class="find"><input id="f-q" type="search" placeholder="Gericht oder Zutat suchen" aria-label="Suche"><button class="chip" id="f-open" aria-expanded="${fopen}" aria-controls="fp"></button></div>
 <div id="fp"${fopen?'':' hidden'}><div class="filters">${sel('diet','Ernährung',Object.entries(DIET))}${sel('prot','Protein',uniq('prot').map(x=>[x,x]))}${sel('carb','Kohlenhydrate',uniq('carb').map(x=>[x,x]))}${sel('time','Zeit',[[15,'bis 15 Min.'],[20,'bis 20 Min.'],[30,'bis 30 Min.'],[45,'bis 45 Min.']])}${sel('sort','Sortieren',[['t','Schnellste zuerst'],['p','Meistes Protein'],['v','Meistes Volumen']],'Standard')}</div>
 <fieldset><legend>Ohne</legend><div class="row">${Object.entries(NO).map(([k,t])=>`<button class="chip" data-no="${k}" aria-pressed="${F.no.includes(k)}">${t}</button>`).join('')}</div></fieldset></div>
 <div class="row meta"><button class="chip" id="f-fav" aria-pressed="${F.fav}">Favoriten</button><button class="chip" id="f-own" aria-pressed="${F.own}">Eigene</button><button class="ghost" id="f-reset">Zurücksetzen</button><span class="mute" id="count" role="status"></span></div><div class="cards" id="cards"></div>
 <p class="mute foot">Die mitgelieferten Rezepte sind ohne Haselnüsse und andere Schalenfrüchte, ohne Fisch und Meeresfrüchte. Nährwerte sind aus typischen Angaben je 100 g berechnet.</p></div>`;
 $('#f-q').value=F.q;$('#f-q').oninput=e=>{F.q=e.target.value;list()};
 $$('[data-f]').forEach(e=>e.onchange=()=>{F[e.dataset.f]=e.value;list()});
 $$('[data-meal]').forEach(e=>e.onclick=()=>{F.meal=e.dataset.meal;$$('[data-meal]').forEach(x=>x.setAttribute('aria-pressed',x===e));list()});
 $$('[data-no]').forEach(e=>e.onclick=()=>{const k=e.dataset.no;F.no=F.no.includes(k)?F.no.filter(x=>x!==k):[...F.no,k];e.setAttribute('aria-pressed',F.no.includes(k));list()});
 $('#f-open').onclick=()=>{fopen=!fopen;$('#fp').hidden=!fopen;$('#f-open').setAttribute('aria-expanded',fopen)};
 $('#f-fav').onclick=()=>{F.fav=!F.fav;$('#f-fav').setAttribute('aria-pressed',F.fav);list()};
 $('#f-own').onclick=()=>{F.own=!F.own;$('#f-own').setAttribute('aria-pressed',F.own);list()};
 $('#f-reset').onclick=()=>{F={...F0};home()};list()}
let fopen=false;const io=new IntersectionObserver(E=>E.forEach(e=>{if(e.isIntersecting){const r=byId(e.target.dataset.pic);e.target.src=r.pic??=pic(r,factors(r,0));io.unobserve(e.target)}}),{rootMargin:'400px'});
const vol=r=>r.vol??=r.comps.reduce((s,c)=>s+cooked(c,factors(r,0)),0);
function list(){const q=F.q.trim().toLowerCase(),P0=r=>macros(r,factors(r,0))[0];
 const R=RECIPES.filter(r=>(!F.meal||r.meal===F.meal)&&(!F.diet||r.diet.includes(F.diet))&&(!F.prot||r.prot===F.prot)&&(!F.carb||r.carb===F.carb)&&(!F.time||plan(r).total<=+F.time)&&(!F.fav||S.fav[r.id])&&(!F.own||r.own)&&F.no.every(k=>lacks(r,k))&&(!q||(r.name+' '+r.prot+' '+r.carb+' '+r.spice+' '+r.comps.flatMap(c=>[c.n,...Object.keys(c.i).map(k=>FOOD[k].n)]).join(' ')).toLowerCase().includes(q)));
 if(F.sort)R.sort(F.sort==='t'?(a,b)=>plan(a).total-plan(b).total:F.sort==='p'?(a,b)=>P0(b)-P0(a):(a,b)=>vol(b)-vol(a));
 const n=['diet','prot','carb','time','sort'].filter(k=>F[k]).length+F.no.length;$('#f-open').textContent='Filter'+(n?` (${n})`:'');
 $('#count').textContent=R.length===1?'1 Rezept':R.length+' Rezepte';
 $('#cards').innerHTML=R.map(r=>`<button class="card" data-go="r-${r.id}" style="background:${r.col};color:${r.ink}"><img alt="" width="300" height="300" data-pic="${r.id}"><span><h2>${r.name}</h2><b>${plan(r).total} Min., ${fmt(P0(r))} g Protein</b><span class="tags">${r.diet.includes('ai')?'<span>Anti-entzündlich</span>':''}${r.own?`<span>${r.von?'Von '+r.von:'Eigenes'}</span>`:''}${r.nut?'<span>Enthält Nüsse</span>':''}${S.fav[r.id]?'<span>Favorit</span>':''}</span></span></button>`).join('')||'<p>Dazu gibt es kein Rezept.</p>';
 $$('[data-pic]').forEach(e=>io.observe(e))}

/* ---------- Rezept ---------- */
let tab='zutaten';
function recipe(r,keep){const[a,b]=range(r),pl=plan(r),ai=[...new Set(r.comps.flatMap(c=>Object.keys(c.i)).filter(k=>FOOD[k].f.includes('a')).map(k=>FOOD[k].n.split(',')[0].replace(/ aus der Dose/,'')))];
 if(spiced(r,/Kurkuma/))ai.unshift('Kurkuma');tab=keep||'zutaten';
 app.innerHTML=`<section class="hero" style="background:${r.col};color:${r.ink}"><div class="w"><div class="txt"><button class="back" data-go="rezepte">Alle Rezepte</button><h1>${r.name}</h1><p>${r.lead}</p><div class="tags">${r.diet.map(d=>`<span>${DIET[d]}</span>`).join('')}</div><p><b>${pl.total} Min. insgesamt</b>${pl.active<pl.total?`, davon ${pl.active} Min. selbst aktiv`:', ohne Leerlauf'}</p><div class="row"><button class="ghost" id="fav" style="border-color:currentColor"></button>${r.own?r.von?`<button class="ghost" id="dup" style="border-color:currentColor">Kopieren und anpassen</button>`:`<button class="ghost" data-go="edit-${r.own}" style="border-color:currentColor">Bearbeiten</button>`:''}</div>${r.nut?'<p class="warn">Dieses Rezept enthält Nüsse.</p>':''}</div><img id="art" alt="Gezeichneter Teller: ${r.name}" width="460" height="460"></div></section>
 <section class="panel"><div class="w"><div class="seg" role="group" aria-label="Wer isst mit?"${linked()?'':' hidden'}>${[['LY','Zusammen'],['L','Nur '+NAMES.L],['Y','Nur '+NAMES.Y]].map(([k,t])=>`<button data-who="${k}">${t}</button>`).join('')}</div><div class="people" id="people"></div>
 <button class="act" id="eat"></button><p class="mute">Der Regler ändert ${r.own?'alle Zutaten gleichmäßig':'vor allem Beilage und Fett'} und gilt nur für dieses Rezept.${r.own?'':' Die Ziele kommen aus „Bedarf“.'}</p></div></section>
 <div class="tabs"><div class="w"><div class="seg">${[['zutaten','Zutaten'],['kochen','Kochen'],['teller','Teller']].map(([k,t])=>`<button data-tab="${k}">${t}</button>`).join('')}</div></div></div>
 <div class="w cook" id="cook" data-tab="zutaten"><section class="ing" data-s="zutaten"><h2>Zutaten</h2><p class="mute" id="for"></p><div id="ing"></div><div class="row" style="padding-top:20px"><button class="act" id="add"></button></div></section>
 <section data-s="kochen"><h2>So geht’s</h2><p class="mute">${/Hähnchen|Pute/.test(r.prot)?'Rohes Geflügel auf einem eigenen Brett schneiden und danach Hände waschen. ':''}${r.own?'':'Was von allein gart, läuft weiter, während du den nächsten Schritt machst.'}</p>
 <div class="gantt"${r.own?' hidden':''} aria-hidden="true">${(r.own?[]:r.steps).map((s,i)=>{const x=pl.S[i],w=v=>(v/pl.total*100).toFixed(1)+'%';return`<div><span>${s.h}</span><i><b style="left:${w(x.start)};width:${w(s.a)}"></b>${s.p?`<u style="left:${w(x.done)};width:${w(s.p)}"></u>`:''}</i></div>`}).join('')}<p><b></b> du bist dran <u></u> läuft von allein</p></div>
 <ol class="steps" id="steps"></ol><button class="ghost" id="again">Haken zurücksetzen</button></section>
 <section class="plate" data-s="teller"><h2>So viel kommt auf den Teller</h2><p class="mute">Ungefähres Gewicht nach dem Garen.</p><table id="plate"></table>${r.diet.includes('ai')?`<h3>Anti-entzündliche Bausteine</h3><p>${ai.join(', ')}</p>`:''}</section></div>`;
 let raf;const upd=()=>{const K=want(r),eat=[...who()],ps=eat.map(p=>portion(r,K[p])),am=amounts(r,eat,K),amt=id=>{const ids=id.includes('.')?[id]:Object.keys(am).filter(x=>x.split('.')[1]===id),k=ids[0].split('.')[1];return rnd(ids.reduce((s,x)=>s+am[x],0))+'\u00a0'+gu(k)};
  eat.forEach((p,i)=>{const x=ps[i];$('#o-'+p).textContent=fmt(x.kcal)+' kcal';$('#m-'+p).innerHTML=[[x.m[0],'Protein'],[x.m[1],'Kohlenh.'],[x.m[2],'Fett'],[x.m[3],'Ballastst.']].map(([v,t])=>`<div><dt>${t}</dt><dd>${fmt(v)} g</dd></div>`).join('');const g=goalOf(p,r);$('#c-'+p).textContent=[r.own?'':(K[p]===g?'':'Nur hier geändert. ')+(goals(p).b?'Berechnetes Ziel':'Standardziel, noch nichts berechnet')+`: ${fmt(g)} kcal.`,x.clip?`Dieses Rezept geht von ${least(r)} bis ${b} kcal.`:'',x.small?'Die ganze Portion ist kleiner, damit sie passt.':''].filter(Boolean).join(' ')});
  cancelAnimationFrame(raf);raf=requestAnimationFrame(()=>{const e=$('#art');if(e)e.src=pic(r,ps[0].f)});$('#for').textContent=eat.length>1?'Gesamtmenge für euch beide, roh gewogen':'Menge für '+NAMES[eat[0]]+', roh gewogen';
  $('#ing').innerHTML=r.comps.map(c=>`${r.own?'':`<h3>${c.n}</h3>`}<ul>${Object.keys(c.i).map(k=>{const g=am[c.id+'.'+k],u=unit(k,g);return`<li>${FOOD[k].n}<b>${amt(c.id+'.'+k)}${u?`<small>${u}</small>`:''}</b></li>`}).join('')}</ul>`).join('')+(r.spice.length?`<h3>Kräuter & Gewürze</h3><p>${r.spice.join(', ')}</p>`:'');
  const d=S.done[r.id]||{};$('#steps').innerHTML=r.steps.map((s,i)=>{const x=pl.S[i]||{wait:0,bg:[]};return`<li>${x.wait>=2?`<p class="gap">${x.wait} Min. Luft: aufräumen, Tisch decken, durchatmen</p>`:''}<label for="s${i}"><input type="checkbox" id="s${i}" data-step="${i}"${d[i]?' checked':''}><span><strong>${s.h}</strong>${s.t.replace(/\{([\wäöü.]+)\}/g,(_,id)=>`<em>${amt(id)}</em>`)}</span></label><div class="side"${r.own?' hidden':''}><span>Minute ${x.start} bis ${x.done}</span>${x.bg.map(y=>`<span>Nebenbei: ${y.l}, ${y.left<s.a?`in ${y.left} Min. fertig, dann kurz danach schauen`:`noch ${y.left} Min.`}</span>`).join('')}${s.p?`<button class="ghost" data-timer="${i}">Timer ${s.p} Min.</button>`:''}</div></li>`}).join('');
  $('#plate').innerHTML=`<thead><tr><th>Komponente</th>${eat.map(p=>`<th>${NAMES[p]}</th>`).join('')}</tr></thead><tbody>${r.comps.map(c=>`<tr><td>${c.n}</td>${ps.map(x=>`<td>${rnd(cooked(c,x.f))} g</td>`).join('')}</tr>`).join('')}<tr><td><b>Gesamt</b></td>${ps.map(x=>`<td><b>${fmt(Math.round(r.comps.reduce((s,c)=>s+cooked(c,x.f),0)/10)*10)} g</b></td>`).join('')}</tr></tbody>`;
  $('#eat').textContent=me()?`Gegessen: ${fmt(portion(r,K[me()]).kcal)} kcal ins Tagebuch`:'Anmelden fürs Tagebuch';
  $('#add').textContent=S.cart[r.id]?'Einkaufsliste aktualisieren':'Auf die Einkaufsliste';$('#fav').textContent=S.fav[r.id]?'Aus Favoriten entfernen':'Als Favorit merken';
  $$('[data-who]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.who===who()));save()};
 const people=()=>{$('#people').innerHTML=[...who()].map(p=>`<div class="who"><div class="big"><label for="k-${p}"><h3>${NAMES[p]}</h3></label><output id="o-${p}" for="k-${p}"></output></div><input type="range" id="k-${p}" min="${least(r)}" max="${b}" step="10" value="${portion(r,want(r)[p]).kcal}"><dl class="mac" id="m-${p}"></dl><p class="mute" id="c-${p}"></p></div>`).join('');
  $$('#people input').forEach(e=>e.oninput=()=>{const p=e.id.slice(2);tmp[p+r.id]={g:goalOf(p,r),v:+e.value};upd()});upd()};
 const setTab=t=>{tab=t;$('#cook').dataset.tab=t;$$('[data-tab]').forEach(e=>e.tagName==='BUTTON'&&e.setAttribute('aria-pressed',e.dataset.tab===t))};
 $$('button[data-tab]').forEach(e=>e.onclick=()=>{setTab(e.dataset.tab);const y=$('.tabs').offsetTop;if(scrollY>y)scrollTo(0,y)});setTab(tab);
 $$('[data-who]').forEach(e=>e.onclick=()=>{S.who=e.dataset.who;people()});
 $('#eat').onclick=()=>me()?TB.eat(r):show('konto');
 if($('#dup'))$('#dup').onclick=()=>show('edit-'+TB.copy(r.own));
 $('#fav').onclick=()=>{S.fav[r.id]=!S.fav[r.id];upd()};
 $('#steps').onchange=e=>{(S.done[r.id]??={})[e.target.dataset.step]=e.target.checked;save()};
 $('#steps').onclick=e=>{const t=e.target.closest('[data-timer]');if(t){const s=r.steps[t.dataset.timer];startTimer(s.l,s.p)}};
 $('#again').onclick=()=>{delete S.done[r.id];upd()};
 $('#add').onclick=()=>{S.cart[r.id]={who:who(),kcal:want(r)};upd();nav();say('Steht auf der Einkaufsliste')};people()}

/* ---------- Timer ---------- */
let ac,tick;const beep=()=>{try{for(let i=0;i<4;i++){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.45;o.frequency.value=880;g.gain.setValueAtTime(.25,t);g.gain.exponentialRampToValueAtTime(.001,t+.35);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.36)}}catch{}try{navigator.vibrate?.([300,150,300])}catch{}};
function startTimer(l,m){try{ac??=new AudioContext;ac.resume()}catch{}S.timers.push({l,end:Date.now()+m*6e4});save();timers();say('Timer läuft')}
function timers(){clearInterval(tick);const draw=()=>{for(const t of S.timers)if(!t.rung&&t.end<=Date.now()){t.rung=1;save();beep()}
  $('#timers').innerHTML=S.timers.map((t,i)=>{const s=Math.max(0,Math.ceil((t.end-Date.now())/1000));return`<button data-stop="${i}"${s?'':' class="ring"'}><span>${t.l}</span><b>${s?Math.floor(s/60)+':'+String(s%60).padStart(2,'0'):'Fertig'}</b><small>${s?'Stoppen':'Schließen'}</small></button>`}).join('')};
 draw();if(S.timers.length)tick=setInterval(draw,1000)}
$('#timers').onpointerdown=e=>{const b=e.target.closest('[data-stop]');if(b){S.timers.splice(b.dataset.stop,1);save();timers()}};
$('#timers').onkeydown=e=>{const b=e.target.closest('[data-stop]');if(b&&(e.key==='Enter'||e.key===' ')){S.timers.splice(b.dataset.stop,1);save();timers()}};

/* ---------- Einkauf ---------- */
function shop(){const ids=Object.keys(S.cart).filter(byId),sum={},sp=new Set;for(const id of ids){const r=byId(id),c=S.cart[id],am=amounts(r,[...c.who],c.kcal);for(const k in am){const f=k.split('.')[1];sum[f]=(sum[f]||0)+am[k]}r.spice.forEach(x=>sp.add(x))}
 const line=k=>{const g=rnd(sum[k]),u=unit(k,sum[k],true);return[FOOD[k].n,/TL|EL/.test(u)?u:g+'\u00a0'+gu(k)+(u?' = '+u:''),FOOD[k].f.includes('h')]};
 const groups=[...Object.entries(CATS).map(([c,t])=>[t,Object.keys(sum).filter(k=>FOOD[k].cat===c).sort((a,b)=>FOOD[a].n.localeCompare(FOOD[b].n,'de')).map(k=>[k+rnd(sum[k]),...line(k)])]),['Kräuter & Gewürze: noch da?',[...sp].sort((a,b)=>a.localeCompare(b,'de')).map(x=>['g-'+x,x,''])]].filter(g=>g[1].length);
 app.innerHTML=`<div class="w"><div class="top"><h1>Einkaufsliste</h1><p class="mute">${ids.length?'Mengen aus mehreren Rezepten sind zusammengezählt.':'Noch leer. Öffne ein Rezept und setz es auf die Liste.'}</p></div>${ids.length?`<div class="inlist">${ids.map(id=>{const c=S.cart[id];return`<div><span><button class="lk" data-go="r-${id}">${byId(id).name}</button><br>${[...c.who].map(p=>NAMES[p]+' '+fmt(portion(byId(id),c.kcal[p]).kcal)+'\u00a0kcal').join(', ')}</span><button class="ghost" data-rm="${id}" aria-label="${byId(id).name} entfernen">Entfernen</button></div>`}).join('')}</div><div class="row"><button class="act" id="copy">Liste kopieren</button><button class="ghost" id="un">Haken entfernen</button></div>
 <div class="shop">${groups.map(([h,l])=>`<section><h2>${h}</h2>${l.map(([k,n,v,hz])=>`<label><input type="checkbox" data-got="${k}"${S.got[k]?' checked':''}><span><span>${n}${hz?'<small>Auf Haselnuss-Spuren prüfen</small>':''}</span><b>${v}</b></span></label>`).join('')}</section>`).join('')}</div>`:'<button class="act" data-go="rezepte">Zu den Rezepten</button>'}</div>`;
 $$('[data-got]').forEach(e=>e.onchange=()=>{S.got[e.dataset.got]=e.checked;save()});$$('[data-rm]').forEach(e=>e.onclick=()=>{delete S.cart[e.dataset.rm];save();nav();shop()});
 if(ids.length){$('#un').onclick=()=>{S.got={};save();shop()};$('#copy').onclick=async()=>{const t=groups.map(([h,l])=>h+'\n'+l.map(x=>'- '+x[1]+(x[2]?': '+x[2]:'')+(x[3]?' (auf Haselnuss-Spuren prüfen)':'')).join('\n')).join('\n\n');try{await navigator.clipboard.writeText(t.replace(/&#(\d+);/g,(_,c)=>String.fromCharCode(c)));say('Liste kopiert')}catch{say('Kopieren ist hier nicht erlaubt')}}}}

/* ---------- Bedarf: Mifflin-St Jeor × 1,2 (sitzend, ohne Sport) ---------- */
function calc(){if(cloudOn&&!acc?.slot)return gate('Kalorienbedarf');if(acc?.slot)S.cp=acc.slot;const p=S.cp,c=S.calc[p];app.innerHTML=`<div class="w"><div class="top"><h1>Kalorienbedarf</h1><p class="mute">Vorsichtig gerechnet: Bürojob, kaum Bewegung, kein Sport.</p></div><div class="seg">${(acc?.slot?[acc.slot]:['L','Y']).map(k=>`<button data-p="${k}" aria-pressed="${k===p}">${NAMES[k]}</button>`).join('')}</div>
 <div class="calc"><div class="fields">${[['w','Gewicht in kg'],['h','Größe in cm'],['a','Alter in Jahren']].map(([k,l])=>`<label class="f" for="c-${k}">${l}<input id="c-${k}" type="number" inputmode="decimal" value="${c[k]??''}"></label>`).join('')}
 <label class="f" for="c-s">Geschlecht (Formel)<select id="c-s"><option value="">Bitte wählen</option><option value="f">Weiblich</option><option value="m">Männlich</option></select></label>
 <label class="f wide" for="c-d">Ziel<select id="c-d"><option value="0">Gewicht halten</option><option value="10">Langsam abnehmen, −10 %</option><option value="15">Abnehmen, −15 %</option><option value="20">Zügig abnehmen, −20 %</option></select></label>
 <label class="f wide" for="c-m">So isst du am Tag<select id="c-m"><option value="F2">Frühstück und 2 Hauptgerichte</option><option value="F2S">Frühstück, 2 Hauptgerichte, Snack</option><option value="2">2 Hauptgerichte</option><option value="2S">2 Hauptgerichte und Snack</option><option value="F1S">Frühstück, 1 Hauptgericht, Snack</option></select></label></div><div class="res" id="res"></div></div></div>`;
 $('#c-s').value=c.s??'';$('#c-d').value=c.d??'15';$('#c-m').value=c.m??'F2';
 const out=()=>{const c=S.calc[p],n=need(c);if(!n){$('#res').innerHTML=`<h2>Fehlt noch etwas</h2><p>Trag Gewicht, Größe, Alter (ab 18) und Geschlecht ein. Bis dahin rechnen die Rezepte mit dem Standardwert von ${fmt(DEF(p).H)} kcal pro Hauptgericht.</p>`;return}
  const m=c.m??'F2',h=m.includes('2')?2:1,q=mealGoals(p),set={H:q.H,F:m.includes('F')&&q.F,S:m.includes('S')&&q.S};
  $('#res').innerHTML=`<div><div class="n">${fmt(Math.round(n.goal/10)*10)} kcal</div>Tagesziel für ${NAMES[p]}</div><dl><div><dt>Grundumsatz</dt><dd>${fmt(n.bmr)} kcal</dd></div><div><dt>Verbrauch mit Bürojob (× 1,2)</dt><dd>${fmt(n.tot)} kcal</dd></div>${set.F?`<div><dt>Frühstück</dt><dd>${set.F} kcal</dd></div>`:''}<div><dt>${h===2?'Je Hauptgericht':'Hauptgericht'}</dt><dd>${set.H} kcal</dd></div>${set.S?`<div><dt>Snack</dt><dd>${set.S} kcal</dd></div>`:''}</dl>${n.low?'<p>Das Gewicht liegt im Bereich Untergewicht. Deshalb ist hier kein Defizit eingerechnet.</p>':n.floor?'<p>Das Ziel ist auf den Grundumsatz begrenzt, weniger empfiehlt die App nicht.</p>':''}<p><b>Gilt automatisch für alle Rezepte.</b>${S.partner?' '+esc(S.partner.name)+' sieht nur die kcal pro Mahlzeit, nicht deine Angaben.':''}</p><p>Eine Schätzung nach Mifflin-St Jeor, kein ärztlicher Rat.</p>`;};
 $$('.fields input,.fields select').forEach(e=>e.oninput=()=>{S.calc[p][e.id.slice(2)]=e.value;save();out()});$$('[data-p]').forEach(e=>e.onclick=()=>{S.cp=e.dataset.p;save();calc()});out()}

// Ohne geladenes Konto keine Eingaben annehmen, sie hätten kein Ziel
function gate(h){app.innerHTML=`<div class="w"><div class="top"><h1>${h}</h1><p class="mute">${acc?.wait?'Deine Daten werden geladen.':acc?'Dein Konto ist gerade nicht bereit.':'Melde dich an. Das hier siehst in der App nur du.'}</p></div>${acc?.wait?'':'<button class="act" data-go="konto">'+(acc?'Zum Konto':'Anmelden')+'</button>'}</div>`}

/* ---------- Konto ---------- */
function account(){const w=(h,b)=>app.innerHTML=`<div class="w"><div class="top"><h1>${h}</h1></div><div class="login">${b}</div></div>`;
 if(acc?.wait&&!acc.email)return w('Dein Konto','<p class="mute">Wird geladen.</p>');
 if(acc){w('Dein Konto',`<p>Angemeldet als <b>${esc(acc.email)}</b></p><p>${acc.denied?'Dieses Konto ist noch nicht freigeschaltet. In Firebase fehlt der Eintrag unter „mitglieder“.':acc.error?'Eure Daten sind gerade nicht erreichbar ('+esc(acc.error)+').':acc.wait?'Daten werden geladen.':'Einkaufsliste, Tagebuch, Statistik, eigene Lebensmittel, Gewicht und Favoriten siehst in der App nur du.'}</p>${acc.slot?linkBox():''}<button class="ghost" id="out">Abmelden</button><p class="err" id="lerr" role="alert"></p>`);
  linkUp();$('#out').onclick=async()=>{$('#out').disabled=true;try{await Kueche.cloud.signOut()}catch(e){$('#lerr').textContent=e.message;$('#out').disabled=false}};return}
 w('Anmelden',`<form id="lf" class="login"><label class="f" for="l-m">E-Mail<input id="l-m" type="email" autocomplete="username" required></label><label class="f" for="l-p">Passwort<input id="l-p" type="password" autocomplete="current-password" required></label><button class="act">Anmelden</button><button class="lk" type="button" id="lost">Passwort vergessen</button><p class="err" id="lerr" role="alert"></p></form>`);
 const err=t=>{if($('#lerr'))$('#lerr').textContent=t};
 $('#lf').onsubmit=async e=>{e.preventDefault();err('');try{await Kueche.cloud.signIn($('#l-m').value,$('#l-p').value)}catch(x){err(x.message)}};
 $('#lost').onclick=async()=>{const m=$('#l-m').value;if(!m)return err('Trag zuerst deine E-Mail-Adresse ein.');try{await Kueche.cloud.reset(m);err('Falls es das Konto gibt, ist eine E-Mail unterwegs.')}catch(x){err(x.message)}}}
// Verbinden: Anfrage schicken, annehmen, ablehnen, trennen
let LINK=null;const btn=(a,u,t,c='ghost')=>`<button class="${c}" data-l="${a}" data-u="${u}">${t}</button>`;
function linkBox(){const P=S.partner,L=LINK;let h='';
 if(L?.error)h=`<p class="err">${esc(L.error)}</p>`;else if(!L)h='<p class="mute">Wird geladen.</p>';else{
  const an=L.people.find(x=>x.uid===L.an);h=P?`<p>Verbunden mit <b>${esc(P.name)}</b>. Ihr seht gegenseitig eure kcal pro Mahlzeit und eure eigenen Rezepte.</p>${btn('cut','','Verbindung trennen')}`:an?`<p>Deine Anfrage an <b>${esc(an.name)}</b> ist noch offen.</p>${btn('cut','','Anfrage zurückziehen')}`:'';
  h=L.von.map(x=>`<div class="req"><p><b>${esc(x.name)}</b> möchte sich mit dir verbinden.${P?' Dafür musst du zuerst deine jetzige Verbindung trennen.':''}</p><div class="row">${P?'':btn('ask',x.uid,'Annehmen','act')}${btn('decline',x.uid,'Ablehnen')}</div></div>`).join('')+h;
  if(!P&&!an){const O=L.people.filter(x=>!L.von.some(y=>y.uid===x.uid));h+=`<p>Du nutzt die App gerade für dich allein. Wenn du dich mit jemandem verbindest, rechnen Rezepte mit zwei Portionen, und ihr seht gegenseitig eure kcal pro Mahlzeit und eure eigenen Rezepte. Alles andere bleibt privat.</p>${O.length?'<div>'+O.map(x=>`<div class="req row"><b>${esc(x.name)}</b>${btn('ask',x.uid,'Anfrage senden')}</div>`).join('')+'</div>':L.people.length?'':'<p class="mute">Es gibt noch kein weiteres Konto.</p>'}`}}
 return`<section class="links"><h2>Verbindung</h2>${h}</section>`}
function linkUp(){$$('[data-l]').forEach(b=>b.onclick=()=>{const a=b.dataset.l;if(a==='cut'&&S.partner&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Wirklich trennen?';return}
 const x=LINK.people.find(x=>x.uid===b.dataset.u);Kueche.cloud[a](b.dataset.u);say(a==='cut'?'Erledigt':a==='decline'?'Abgelehnt':LINK.von.some(y=>y.uid===x.uid)?'Verbindung wird hergestellt':'Anfrage gesendet')})}
const accBtn=()=>{const b=$('#acc');b.hidden=!cloudOn;b.textContent=acc?(acc.slot?acc.name+(LINK?.von?.length?` (${LINK.von.length})`:''):'Konto'):'Anmelden'};
let held=false,late=false;addEventListener('pointerdown',()=>held=true,true);for(const x of['pointerup','pointercancel'])addEventListener(x,()=>{held=false;if(late)setTimeout(refresh,60)},true);
// Neu zeichnen, wenn vom anderen Handy etwas kommt, aber nie, während jemand tippt oder einen Regler zieht
function refresh(){if($('#dlg').open){late=true;return}const a=document.activeElement;if(held||(a&&/^(INPUT|SELECT)$/.test(a.tagName)&&!/checkbox|range/.test(a.type))){late=true;return}late=false;const y=scrollY,t=tab;nav();accBtn();const r=view.startsWith('r-')&&byId(view.slice(2));r?recipe(r,t):view.startsWith('r-')?(view='rezepte',home()):view==='einkauf'?shop():view==='bedarf'?calc():view==='tagebuch'?TB.view():view==='statistik'?ST.view():view==='rezepte'?list():0;scrollTo(0,y)}
$('#dlg').addEventListener('close',()=>{if(late)setTimeout(refresh,60)});document.addEventListener('focusout',()=>{if(late)setTimeout(refresh,60)});
const names=()=>{if(acc?.slot){NAMES[acc.slot]=esc(acc.name);NAMES[acc.slot==='L'?'Y':'L']=esc(S.partner?.name||'Zweite Person')}};
window.Kueche={link(l){const was=JSON.stringify([LINK,NAMES]),n=LINK?.von?.length||0;LINK=l;names();if(l.von?.length>n)say(l.von[l.von.length-1].name+' möchte sich mit dir verbinden. Tipp oben auf deinen Namen.');
  if(was!==JSON.stringify([LINK,NAMES])){if(view==='konto')account();this.changed()}else this.keep()},
 get state(){return S},keep(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}},needDay:null,goals(p){S.kcal[p]=mealGoals(p)},total(d,known){const t=ST.sum(d);if(!t){delete S.totals[d];return}const g=d===dayKey()&&known?dayGoal(me()):S.totals[d]?.g;S.totals[d]={k:t.k,p:t.p,c:t.c,f:t.f,...(g?{g}:{})}},onSave:null,cloud:null,status:t=>say(t),
 changed(){TB.register();if(view.startsWith('r-e')&&!byId(view.slice(2)))view='rezepte';try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}refresh()},
 wipe(){S=structuredClone(FRESH);TB.register();try{localStorage.removeItem(KEY)}catch{}},
 login(a){const was=JSON.stringify(acc),hadSlot=acc?.slot||acc?.wait&&!acc.email;acc=a;if(!a)LINK=null;names();if(was===JSON.stringify(a))return;accBtn();if(view==='konto'){if(a?.slot&&!hadSlot){show('rezepte');try{history.replaceState(null,'','#rezepte')}catch{}}else account()}else refresh()}};

/* ---------- Navigation ---------- */
const IC={rezepte:'<path d="M3 11h18a9 9 0 0 1-18 0zM8 7q-2-2 0-4M12 7q-2-2 0-4M16 7q-2-2 0-4"/>',einkauf:'<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>',tagebuch:'<path d="M5 4h13v16H5zM9 4v16M12 9h3M12 13h3"/>',statistik:'<path d="M4 20h16M7 16v-4M12 16V5M17 16V9"/>',bedarf:'<path d="M6 3h12v18H6zM9 7h6M9 12h1M14 12h1M9 16h1M14 16h1"/>'};
let view;const nav=()=>{const n=Object.keys(S.cart).length;$('#nav').innerHTML=[['rezepte','Rezepte'],['tagebuch','Tagebuch'],['statistik','Statistik'],['einkauf','Einkauf'+(n?` (${n})`:'')],['bedarf','Bedarf']].map(([k,t])=>`<button data-go="${k}"${(view===k||k==='rezepte'&&/^(r-|neu|edit-)/.test(view))?' aria-current="page"':''}><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k]}</svg>${t}</button>`).join('')};
function show(v){if(view==='rezepte')homeY=scrollY;const from=view,r=v.startsWith('r-')&&byId(v.slice(2));view=r||['einkauf','bedarf','tagebuch','statistik','neu',...cloudOn?['konto']:[]].includes(v)||v.startsWith('edit-')&&S.recipes[v.slice(5)]?v:'rezepte';nav();r?recipe(r):view==='einkauf'?shop():view==='bedarf'?calc():view==='konto'?account():view==='tagebuch'?(from==='tagebuch'||TB.resetDay(),TB.view()):view==='statistik'?ST.view():view==='neu'?TB.form():view.startsWith('edit-')?TB.form(view.slice(5)):home();accBtn();scrollTo(0,view==='rezepte'&&from?.startsWith('r-')?homeY:0)}
document.addEventListener('click',e=>{if(e.target.closest('[data-weigh]'))ST.weigh();const b=e.target.closest('[data-go]');if(b){show(b.dataset.go);try{location.hash=view}catch{}}});
addEventListener('hashchange',()=>{const h=location.hash.slice(1)||'rezepte';if(h!==view)show(h)});
show(location.hash.slice(1)||'rezepte');timers();
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('sw.js').catch(()=>{});
}
