// Tagebuch, Lebensmittelsuche, Barcode und eigene Rezepte. app.js reicht Zustand und Helfer hinein.
const MEALS={F:'Frühstück',M:'Mittagessen',A:'Abendessen',S:'Snacks'};
const dayKey=(d=new Date)=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
// Ampel fürs Tagesziel: grün, ab den letzten 5 % gelb, darüber orange, mehr als 5 % darüber rot
const level=(k,goal)=>!goal?'':k>goal*1.05?'rot':k>goal?'orange':k>=goal*.95?'gelb':'gruen';
const shiftDay=(k,n)=>{const[y,m,d]=k.split('-').map(Number);return dayKey(new Date(y,m-1,d+n))};
const validEan=c=>/^(\d{8}|\d{12,13})$/.test(c)&&[...c].reverse().reduce((s,x,i)=>s+x*(i%2?3:1),0)%10===0;
const HAZEL=/hasel|hazelnut|noisette|nocciol|avellana|nougat|nuss-nugat/i;
// Produkt aus Open Food Facts in ein Lebensmittel übersetzen
function fromOff(code,p){const u=p.nutriments||{},v=k=>{const x=parseFloat(u[k+'_100g']);return isFinite(x)&&x>=0&&x<=100?x:null},m=[v('proteins'),v('carbohydrates'),v('fat'),v('fiber')??0];
 let kc=parseFloat(u['energy-kcal_100g']);if(!isFinite(kc))kc=parseFloat(u['energy_100g'])/4.184;const ok=m.every(x=>x!==null)&&isFinite(kc)&&kc>=0&&kc<=905;
 const txt=[p.ingredients_text_de,p.ingredients_text].filter(Boolean).join(' '),tags=(p.allergens_tags||[]).join(),tr=(p.traces_tags||[]).join();
 const nut=HAZEL.test(txt)&&!/(ohne|frei von) hasel/i.test(txt)?'hasel':/nuts/.test(tags)?'ja':/nuts/.test(tr)||HAZEL.test(tr)?'spuren':txt?'nein':'unbekannt';
 const name=[(p.product_name_de||p.product_name||'').trim(),(p.brands||'').split(',')[0].trim()].filter(Boolean).join(', ');
 const calc=ok?m[0]*4+m[1]*4+m[2]*9+m[3]*2:0;const sv=parseFloat(p.serving_quantity),pk=parseFloat(p.product_quantity);
 return{id:'b'+code,code,n:name||'Produkt '+code,m:m.map(x=>x??0),kc:ok?Math.round(kc):0,ok,nut,odd:ok&&Math.abs(calc-kc)>Math.max(45,kc*.3),po:sv>0&&sv<2000?[sv,'Portion']:null,pk:pk>0&&pk<=2000?pk:0}}
const OFF='https://world.openfoodfacts.org/',OFFF='code,product_name,product_name_de,brands,nutriments,serving_quantity,product_quantity,allergens_tags,traces_tags,ingredients_text,ingredients_text_de';

function Tagebuch({app,gate,S,save,$,$$,fmt,esc,say,me,want,show}){
 const kcal=f=>f.kc??kc(f.m),uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7),norm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/ß/g,'ss');
 const num=(v,min,max)=>{const x=parseFloat(String(v).replace(',','.'));return isFinite(x)&&x>=min&&x<=max?x:null},r1=x=>Math.round(x*10)/10;
 let day=null;const cur=()=>day||dayKey();
 const list=d=>Object.entries(S().diary[d]||{}).filter(e=>e[1]).sort((a,b)=>a[1].t-b[1].t),sum=d=>list(d).reduce((s,[,e])=>[s[0]+e.k,s[1]+(e.p||0),s[2]+(e.c||0),s[3]+(e.f||0)],[0,0,0,0]);
 const mealNow=(m)=>m==='F'||m==='S'?m:new Date().getHours()<15?'M':'A',slotNow=()=>{const h=new Date().getHours();return h<10?'F':h<15?'M':h<17?'S':h<22?'A':'S'};
 const put=(e,d=cur())=>{const id=uid();(S().diary[d]??={})[id]={...e,t:Date.now()};save();return id};

 /* ---------- Tagesansicht ---------- */
 function view(){const slot=me();if(!slot)return gate('Tagebuch');
  const d=cur(),today=dayKey(),n=need(S().calc[slot]),goal=n?Math.round(n.goal/10)*10:0,[k,p,c,f]=sum(d),left=goal-k,pct=goal?Math.min(100,k/goal*100):0;
  window.Kueche?.needDay?.(d);
  const label=d===today?'Heute':d===shiftDay(today,-1)?'Gestern':new Date(d+'T12:00').toLocaleDateString('de-DE',{weekday:'long',day:'numeric',month:'long'});
  const week=[...Array(7)].map((_,i)=>shiftDay(d,i-6)),W=week.map(x=>sum(x)[0]),max=Math.max(goal,...W,1),log=W.filter(Boolean);
  app.innerHTML=`<div class="w"><div class="top dayrow"><button class="ghost" id="prev" aria-label="Tag zurück">‹</button><h1>${label}</h1><button class="ghost" id="next" aria-label="Tag vor"${d>=today?' disabled':''}>›</button></div>
  <div class="diary"><section class="budget ${level(k,goal)}">${goal?`<div class="n">${fmt(Math.abs(left))}</div><p>${{gruen:'kcal noch übrig',gelb:left?'kcal noch übrig, Tagesziel fast erreicht':'Tagesziel genau erreicht',orange:'kcal über dem Tagesziel',rot:'kcal über dem Tagesziel, mehr als 5 %'}[level(k,goal)]}</p><div class="bar"><i style="width:${pct}%"></i></div><p>${fmt(k)} von ${fmt(goal)} kcal</p>`:`<div class="n">${fmt(k)}</div><p>kcal gegessen</p><button class="act" data-go="bedarf">Tagesziel berechnen</button>`}
  <dl class="mac">${[[p,'Protein'],[c,'Kohlenh.'],[f,'Fett']].map(([v,t])=>`<div><dt>${t}</dt><dd>${fmt(v)} g</dd></div>`).join('')}</dl></section>
  <section>${Object.entries(MEALS).map(([m,t])=>{const L=list(d).filter(([,e])=>e.m===m);return`<div class="meal"><div class="mh"><h2>${t}</h2><span>${L.length?fmt(L.reduce((s,[,e])=>s+e.k,0))+' kcal':''}</span><button class="ghost" data-add="${m}" aria-label="${t}: Essen hinzufügen">Hinzufügen</button></div>${L.map(([id,e])=>`<button class="ent" data-e="${id}"><span>${esc(e.n)}${e.g?`<small>${fmt(e.g)} g</small>`:''}</span><b>${fmt(e.k)} kcal</b></button>`).join('')}</div>`}).join('')}</section>
  <section class="week"><div class="headrow"><h2>Diese 7 Tage</h2><div class="row"><button class="ghost" data-weigh>Gewicht eintragen</button><button class="ghost" data-go="statistik">Zur Statistik</button></div></div><div class="cols">${week.map((x,i)=>`<button data-day="${x}"${x===d?' aria-current="date"':''} aria-label="${x}: ${fmt(W[i])} kcal"><span>${W[i]?fmt(W[i]):''}</span><i style="height:${(W[i]/max*110).toFixed(0)}px"${/rot|orange/.test(level(W[i],goal))?` class="${level(W[i],goal)}"`:''}></i><small>${new Date(x+'T12:00').toLocaleDateString('de-DE',{weekday:'short'})}</small></button>`).join('')}</div><p class="mute">${log.length?`Im Schnitt ${fmt(log.reduce((a,b)=>a+b,0)/log.length)} kcal an ${log.length===1?'einem eingetragenen Tag':log.length+' eingetragenen Tagen'}${goal?`, Ziel ${fmt(goal)} kcal`:''}.`:'Noch nichts eingetragen.'}</p></section></div></div>`;
  const go=x=>{day=x>=today?null:x;view();scrollTo(0,0)};$('#prev').onclick=()=>go(shiftDay(d,-1));$('#next').onclick=()=>go(shiftDay(d,1));
  $$('[data-day]').forEach(e=>e.onclick=()=>e.dataset.day<=today&&go(e.dataset.day));$$('[data-add]').forEach(e=>e.onclick=()=>pick({meal:e.dataset.add}));$$('[data-e]').forEach(e=>e.onclick=()=>edit(d,e.dataset.e))}

 /* ---------- Dialog ---------- */
 const dlg=$('#dlg');let stopCam=()=>{},seq=0;
 const box=(title,html,back)=>{stopCam();seq++;dlg.innerHTML=`<div class="dh">${back?'<button class="lk" id="d-back">Zurück</button>':'<span></span>'}<h2>${title}</h2><button class="lk" id="d-x">Schließen</button></div><div class="db">${html}</div>`;$('#d-x').onclick=()=>dlg.close();if(back)$('#d-back').onclick=back;if(!dlg.open)dlg.showModal();dlg.scrollTop=0;return seq};
 dlg.addEventListener('close',()=>{stopCam();seq++;dlg.innerHTML=''});
 const nutNote=f=>f.nut==='hasel'?'<p class="warn">Enthält Haselnuss.</p>':f.nut==='ja'?'<p class="warn">Enthält Nüsse. Haselnuss ist nicht ausgeschlossen.</p>':f.nut==='spuren'?'<p class="warn">Kann Spuren von Nüssen enthalten.</p>':f.nut==='pruefen'?'<p class="hint">Packung auf Haselnuss-Spuren prüfen.</p>':f.nut==='unbekannt'?'<p class="hint">Keine Angaben zu Allergenen. Bitte die Packung prüfen.</p>':f.nut==='nein'?'<p class="hint">In den Produktdaten stehen keine Nüsse. Verbindlich ist die Packung.</p>':'';

 // Alles Durchsuchbare in einer Form: {id,n,m,kc?,po?,sub}
 const base=()=>Object.entries(FOOD).filter(([k,f])=>k!=='wasser'&&!f.own).map(([k,f])=>({id:'f'+k,k,n:f.n,m:f.m,po:f.u?[f.u[0],f.u[1]]:null,nut:f.f.includes('h')?'pruefen':'',sub:/^[KG]$/.test(f.cat)||/trocken/.test(f.n)?'roh gewogen':''}));
 const mine=()=>Object.entries(S().foods).filter(e=>e[1]).map(([id,f])=>({...f,id,sub:'Eigenes Lebensmittel',own:1}));
 function recent(){const seen={},L=[];for(const d of Object.keys(S().diary).sort().reverse()){for(const[,e]of list(d).reverse())if(e.x&&!seen[e.n]){seen[e.n]=1;L.push({...e.x,id:'r'+L.length,n:e.n,last:e.g,sub:'Zuletzt '+fmt(e.g)+' g'})}if(L.length>=15)break}return L}
 function find(q,recipes){const w=norm(q).split(/\s+/).filter(Boolean);if(!w.length)return[...recent(),...mine()].slice(0,30);const seen={};
  const R=recipes?RECIPES.map(r=>({id:'z'+r.id,r,n:r.raw||r.name,sub:'Rezept'})):[];
  return[...mine(),...recent(),...R,...DAILY,...base()].map(f=>{const n=norm(f.n);return{f,s:w.every(x=>n.includes(x))?(n.startsWith(w[0])?0:n.split(/[\s,-]+/).some(y=>y.startsWith(w[0]))?1:2):9}}).filter(x=>x.s<9&&!seen[x.f.n]&&(seen[x.f.n]=1)).sort((a,b)=>a.s-b.s).slice(0,40).map(x=>x.f)}

 // opt.meal: ins Tagebuch. opt.done(f,g): als Zutat zurückgeben
 function pick(opt,q=''){const here=()=>pick(opt,$('#d-q')?.value||q);let L=[];
  box(opt.done?'Zutat hinzufügen':MEALS[opt.meal],`<input id="d-q" type="search" class="inp" placeholder="Lebensmittel${opt.done?'':' oder Rezept'} suchen" aria-label="Suchen" autocomplete="off"><div class="row"><button class="act" id="d-scan">Barcode scannen</button>${opt.done?'':'<button class="ghost" id="d-quick">Nur kcal</button>'}<button class="ghost" id="d-new">Neu anlegen</button></div><div id="d-list" class="hits"></div><div id="d-on"></div>`,opt.back);
  const row=(f,i)=>{const p=f.r?portion(f.r,want(f.r)[me()||'L']):0;return`<button data-i="${i}"><span>${esc(f.n)}<small>${esc(f.sub||'')}${f.nut==='hasel'||f.nut==='ja'?' Enthält Nüsse':''}</small></span><b>${fmt(f.r?p.kcal:kcal(f))} kcal<small>${f.r?'deine Portion':'je 100 g'}</small></b></button>`};
  const draw=()=>{const v=$('#d-q').value;L=find(v,!opt.done);$('#d-list').innerHTML=L.map(row).join('')||(v?'<p class="mute">Nicht in der Liste. Such online, scanne den Barcode oder leg es neu an.</p>':'<p class="mute">Tipp einen Namen ein. Was du einträgst, erscheint später hier.</p>');$('#d-on').innerHTML=v.trim().length>2?'<button class="ghost" id="d-off">Online nach Produkten suchen</button>':'';if($('#d-off'))$('#d-off').onclick=online};
  const choose=f=>f.r?eat(f.r,opt.meal):amount(f,opt,here);
  $('#d-list').onclick=e=>{const b=e.target.closest('[data-i]');if(b)choose(L[b.dataset.i])};
  const online=async()=>{const v=$('#d-q').value,my=seq;$('#d-on').innerHTML='<p class="mute" role="status">Suche bei Open Food Facts läuft.</p>';
   try{const get=()=>fetch(OFF+'cgi/search.pl?'+new URLSearchParams({search_terms:v,search_simple:1,action:'process',json:1,page_size:24,sort_by:'unique_scans_n',tagtype_0:'countries',tag_contains_0:'contains',tag_0:'germany',fields:OFFF}),{signal:AbortSignal.timeout(15000)});let r=await get();if(r.status===503){await new Promise(z=>setTimeout(z,2500));if(my!==seq)return;r=await get()}if(!r.ok)throw 0;const j=await r.json();if(my!==seq)return;
    const O=(j.products||[]).map(p=>fromOff(p.code,p)).filter(f=>f.ok).map(f=>({...f,sub:''}));const at=L.length;L=[...L,...O];$('#d-on').innerHTML=O.length?`<h3>Online gefunden</h3><div class="hits">${O.map((f,i)=>row(f,at+i)).join('')}</div>${CREDIT}`:'<p class="mute">Online nichts Passendes gefunden.</p>';$('#d-on').onclick=e=>{const b=e.target.closest('[data-i]');if(b)choose(L[b.dataset.i])}}
   catch{if(my===seq){$('#d-on').innerHTML='<p class="err">Die Online-Suche antwortet gerade nicht. Der Barcode-Scan klappt oft trotzdem.</p><button class="ghost" id="d-off">Noch einmal versuchen</button>';$('#d-off').onclick=online}}};
  $('#d-q').value=q;$('#d-q').oninput=draw;draw();$('#d-scan').onclick=()=>scan(opt,here);$('#d-new').onclick=()=>create({n:$('#d-q').value},opt,here);if($('#d-quick'))$('#d-quick').onclick=()=>quick(opt,here)}
 const CREDIT='<p class="mute small">Produktdaten: <a href="https://de.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a> (ODbL), von Freiwilligen gepflegt.</p>';

 const mealSel=m=>`<label class="f" for="d-m">Mahlzeit<select id="d-m">${Object.entries(MEALS).map(([k,t])=>`<option value="${k}"${k===m?' selected':''}>${t}</option>`).join('')}</select></label>`;
 function amount(f,opt,back){const g0=f.last||f.po?.[0]||(f.pk&&f.pk<=500?f.pk:100),Q=[[100,'100 g']];if(f.po)Q.unshift([f.po[0],f.po[1]+', '+fmt(f.po[0])+' g'],[f.po[0]*2,'2 × '+f.po[1]]);if(f.pk&&f.pk!==f.po?.[0])Q.push([f.pk,'Packung, '+fmt(f.pk)+' g']);
  box(esc(f.n),`${nutNote(f)}${f.odd?'<p class="warn">Die Nährwerte passen nicht gut zusammen. Vergleich sie mit der Packung.</p>':''}<label class="f" for="d-g">Menge in g oder ml<input id="d-g" type="text" inputmode="decimal" value="${String(g0).replace('.',',')}"></label><div class="row">${Q.map(([g,t])=>`<button class="chip" data-g="${g}">${esc(t)}</button>`).join('')}</div>${opt.done?'':mealSel(opt.meal)}<div class="sumup" id="d-s"></div><button class="act big" id="d-ok">${opt.done?'Zutat übernehmen':'Eintragen'}</button>${f.own?'<button class="lk" id="d-del">Lebensmittel löschen</button>':''}${f.code&&!f.own?CREDIT:''}`,back);
  const g=()=>num($('#d-g').value,.1,5000),up=()=>{const x=g();$('#d-s').innerHTML=x?`<b>${fmt(kcal(f)*x/100)} kcal</b><span>${['Protein','Kohlenh.','Fett'].map((t,i)=>`${fmt(f.m[i]*x/100)} g ${t}`).join(', ')}</span>`:'<span class="err">Trag eine Menge ein.</span>';$('#d-ok').disabled=!x};
  $('#d-g').oninput=up;$$('[data-g]').forEach(b=>b.onclick=()=>{$('#d-g').value=String(b.dataset.g).replace('.',',');up()});up();
  if(f.own)$('#d-del').onclick=()=>{delete S().foods[f.id];save();back()};
  $('#d-ok').onclick=()=>{const x=g();if(opt.done)return opt.done(f,x);const v=y=>r1(y*x/100);
   const keep={m:f.m,...(f.kc!=null?{kc:f.kc}:{}),...(f.po?{po:f.po}:{}),...(f.nut?{nut:f.nut}:{}),...(f.code?{code:f.code}:{})};
   put({n:f.n,k:Math.round(kcal(f)*x/100),p:v(f.m[0]),c:v(f.m[1]),f:v(f.m[2]),g:r1(x),m:$('#d-m').value,x:keep});dlg.close();view();say('Eingetragen')}}
 function quick(opt,back){box('Nur kcal eintragen',`<label class="f" for="d-n">Was war es?<input id="d-n" type="text" maxlength="80" placeholder="z. B. Mittagessen Kantine"></label><div class="fields"><label class="f" for="d-k">kcal<input id="d-k" type="text" inputmode="numeric"></label><label class="f" for="d-p">Protein in g (optional)<input id="d-p" type="text" inputmode="decimal"></label></div>${mealSel(opt.meal)}<p class="err" id="d-e" role="alert"></p><button class="act big" id="d-ok">Eintragen</button>`,back);
  $('#d-ok').onclick=()=>{const k=num($('#d-k').value,1,9999);if(!k){$('#d-e').textContent='Trag die kcal als Zahl ein.';return}put({n:$('#d-n').value.trim()||'Schnelleintrag',k:Math.round(k),p:num($('#d-p').value,0,500)||0,c:0,f:0,m:$('#d-m').value});dlg.close();view();say('Eingetragen')}}
 function create(f,opt,back){const v=i=>f.m&&f.ok!==undefined&&f.m[i]?String(f.m[i]).replace('.',','):'';box('Neues Lebensmittel',`<p class="mute">Die Werte stehen auf der Packung, jeweils je 100 g oder 100 ml. Gespeichert wird es in deinem Konto.</p><label class="f" for="n-n">Name<input id="n-n" type="text" maxlength="80" value="${esc(f.n||'')}"></label><div class="fields">${[['k','kcal',f.kc||''],['p','Protein in g',v(0)],['c','Kohlenhydrate in g',v(1)],['f','Fett in g',v(2)],['b','Ballaststoffe in g (optional)',v(3)],['o','Portion in g (optional)','']].map(([k,l,x])=>`<label class="f" for="n-${k}">${l}<input id="n-${k}" type="text" inputmode="decimal" value="${x}"></label>`).join('')}</div><label class="f" for="n-h">Haselnuss oder andere Nüsse<select id="n-h"><option value="unbekannt">Nicht geprüft</option><option value="nein">Keine laut Packung</option><option value="spuren">Spuren möglich</option><option value="ja">Enthält Nüsse</option><option value="hasel">Enthält Haselnuss</option></select></label><p class="err" id="d-e" role="alert"></p><button class="act big" id="d-ok">Speichern und weiter</button>`,back);
  if(f.nut&&$(`#n-h option[value="${f.nut}"]`))$('#n-h').value=f.nut;
  $('#d-ok').onclick=()=>{const n=$('#n-n').value.trim(),K=num($('#n-k').value,0,905),m=['p','c','f'].map(k=>num($('#n-'+k).value,0,100)),b=num($('#n-b').value||0,0,100)??0;
   if(!n||K===null||m.includes(null)||m[0]+m[1]+m[2]>101){$('#d-e').textContent=!n?'Gib einen Namen ein.':m.includes(null)||K===null?'kcal, Protein, Kohlenhydrate und Fett werden gebraucht.':'Protein, Kohlenhydrate und Fett ergeben zusammen mehr als 100 g.';return}
   const id=uid(),o=num($('#n-o').value,1,2000),x={n,m:[...m,b],kc:Math.round(K),nut:$('#n-h').value,...(o?{po:[o,'Portion']}:{}),...(f.code?{code:f.code}:{}),t:Date.now()};S().foods[id]=x;save();amount({...x,id,own:1},opt,back)}}

 /* ---------- Barcode ---------- */
 let lib;const load=()=>lib??=new Promise((ok,no)=>{const s=document.createElement('script');s.src='scanner.js';s.onload=ok;s.onerror=()=>{lib=null;s.remove();no()};document.head.append(s)});
 function scan(opt,back){const my=box('Barcode scannen',`<div class="cam"><video id="d-v" playsinline muted></video><i></i></div><p class="mute" id="d-st" role="status">Kamera startet.</p><form class="find" id="d-f"><input id="d-c" inputmode="numeric" placeholder="Barcode-Nummer eintippen" aria-label="Barcode-Nummer"><button class="ghost">Suchen</button></form><label class="ghost file" for="d-ph">Foto vom Barcode wählen<input id="d-ph" type="file" accept="image/*"></label>`,back);
  const st=t=>{if(my===seq)$('#d-st').textContent=t},hit=c=>{if(my===seq)lookup(c,opt,()=>scan(opt,back),back)};
  $('#d-f').onsubmit=e=>{e.preventDefault();const c=$('#d-c').value.replace(/\D/g,'');validEan(c)?hit(c):st('Diese Nummer ist kein gültiger Barcode. Prüf die Ziffern.')};
  $('#d-ph').onchange=async e=>{const f=e.target.files[0];if(!f)return;st('Foto wird gelesen.');try{await load();const c=await window.Scanner.read(f);c?hit(c):st('Kein Barcode erkannt. Geh näher heran oder tipp die Nummer ein.')}catch{st('Der Scanner konnte nicht geladen werden.')}};
  (async()=>{let s;try{await load()}catch{return st('Der Scanner konnte nicht geladen werden. Tipp die Nummer ein.')}
   try{s=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280},height:{ideal:720}}})}catch(e){return st(e?.name==='NotAllowedError'?'Kein Zugriff auf die Kamera. Erlaub ihn im Browser, nimm ein Foto oder tipp die Nummer ein.':'Keine Kamera verfügbar. Nimm ein Foto oder tipp die Nummer ein.')}
   if(my!==seq)return s.getTracks().forEach(t=>t.stop());let run=true;stopCam=()=>{run=false;s.getTracks().forEach(t=>t.stop());stopCam=()=>{}};
   const v=$('#d-v'),c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});v.srcObject=s;await v.play().catch(()=>{});st('Halte den Barcode in den Rahmen.');let last;
   while(run){if(v.videoWidth){const w=v.videoWidth*.9,h=v.videoHeight*.6,z=Math.min(1,1000/w);c.width=w*z;c.height=h*z;x.drawImage(v,(v.videoWidth-w)/2,(v.videoHeight-h)/2,w,h,0,0,c.width,c.height);let r=null;try{r=await window.Scanner.read(x.getImageData(0,0,c.width,c.height))}catch{}
     if(r&&r===last){navigator.vibrate?.(60);return hit(r)}if(r)last=r}await new Promise(r=>setTimeout(r,140))}})()}
 async function lookup(code,opt,again,back){const own=mine().find(f=>f.code===code);if(own)return amount(own,opt,back);const my=box('Produkt wird gesucht',`<p class="mute" role="status">Barcode ${code}</p>`,again);
  try{const r=await fetch(OFF+'api/v2/product/'+code+'.json?fields='+OFFF,{signal:AbortSignal.timeout(15000)});if(r.status!==404&&!r.ok)throw 0;const j=await r.json();if(my!==seq)return;
   if(j.status&&j.product){const f=fromOff(code,j.product);if(f.ok)return amount(f,opt,back);return create(f,opt,back)}
   box('Nicht gefunden',`<p>Der Barcode ${code} ist nicht in der Datenbank. Leg das Produkt einmal an, dann erkennt die App es beim nächsten Scan.</p><button class="act" id="d-mk">Produkt anlegen</button><button class="ghost" id="d-ag">Noch einmal scannen</button>`,back);$('#d-mk').onclick=()=>create({code},opt,back);$('#d-ag').onclick=again}
  catch{if(my!==seq)return;box('Keine Antwort',`<p>Open Food Facts ist gerade nicht erreichbar. Prüf deine Internetverbindung oder leg das Produkt selbst an.</p><button class="act" id="d-re">Noch einmal versuchen</button><button class="ghost" id="d-mk">Produkt anlegen</button>`,back);$('#d-re').onclick=()=>lookup(code,opt,again,back);$('#d-mk').onclick=()=>create({code},opt,back)}}

 /* ---------- Eintrag ändern, Rezept eintragen ---------- */
 function edit(d,id){const e=S().diary[d]?.[id];if(!e)return;box(esc(e.n),`${e.x?nutNote(e.x):''}<label class="f" for="d-g">${e.g?'Menge in g oder ml':'kcal'}<input id="d-g" type="text" inputmode="decimal" value="${String(e.g||e.k).replace('.',',')}"></label>${mealSel(e.m)}<div class="sumup" id="d-s"></div><button class="act big" id="d-ok">Speichern</button><button class="lk" id="d-del">Eintrag löschen</button>`);
  const up=()=>{const x=num($('#d-g').value,.1,9999);$('#d-ok').disabled=!x;$('#d-s').innerHTML=x?`<b>${fmt(e.k*x/(e.g||e.k))} kcal</b><span>${fmt((e.p||0)*x/(e.g||e.k))} g Protein</span>`:''};$('#d-g').oninput=up;up();
  $('#d-ok').onclick=()=>{const x=num($('#d-g').value,.1,9999),q=x/(e.g||e.k);S().diary[d][id]={...e,k:Math.max(1,Math.round(e.k*q)),p:r1((e.p||0)*q),c:r1((e.c||0)*q),f:r1((e.f||0)*q),...(e.g?{g:r1(x)}:{}),m:$('#d-m').value};save();dlg.close();view()};
  $('#d-del').onclick=()=>{delete S().diary[d][id];save();dlg.close();view();say('Gelöscht')}}
 function eat(r,meal){const slot=me();if(!slot)return show('konto');const x=portion(r,want(r)[slot]),into=!!meal;put({n:r.raw||r.name,k:x.kcal,p:r1(x.m[0]),c:r1(x.m[1]),f:r1(x.m[2]),m:meal||mealNow(r.meal),r:r.id},into?cur():dayKey());if(dlg.open)dlg.close();if(into)view();say(`Eingetragen: ${fmt(x.kcal)} kcal`)}

 /* ---------- Eigene Rezepte ---------- */
 const ART4={};for(const r of RECIPES)for(const c of r.comps){const k=Object.entries(c.i).sort((a,b)=>b[1]-a[1])[0]?.[0];if(ART[c.art]&&!ART4[k])ART4[k]=c.art}
 const artOf=(z,g)=>g<12?'none':ART4[z.k]||(z.m[0]>=12?'chunk':z.m[1]>=12?'grain':z.m[2]>=20?'none':'salad');
 function register(){for(let i=RECIPES.length;i--;)if(RECIPES[i].own)RECIPES.splice(i,1);for(const k in FOOD)if(FOOD[k].own)delete FOOD[k];
  const P=S().partner,von=id=>S().recipes[id]?'':S().fremd[id]&&P?esc(P.name):'uns beiden';
  for(const[id,z]of Object.entries({...S().alt,...S().fremd,...S().recipes})){if(!z||!Array.isArray(z.ing)||!z.ing.length)continue;const por=z.por||1;
   const comps=z.ing.map((x,i)=>{let k=x.k&&FOOD[x.k]?x.k:'u'+id+i;if(k!==x.k)FOOD[k]={own:1,n:esc(x.n),cat:'V',m:x.m,u:0,f:x.nut&&x.nut!=='nein'?'h':''};const g=x.g/por;return{id:'c'+i,n:FOOD[k].n,role:'a',art:artOf(x,g),out:1,i:{[k]:g}}});
   const t=+z.time||30,r={id:'e'+id,own:id,von:von(id),raw:z.n,name:esc(z.n),lead:esc(z.note||'Eigenes Rezept'),meal:'FHS'.includes(z.meal)&&z.meal?z.meal:'H',prot:'Eigenes Rezept',carb:'Eigenes Rezept',spice:z.spice?esc(z.spice).split(/\s*[,\n]\s*/).filter(Boolean):[],comps,
    steps:(z.steps||[]).map((s,i)=>({h:'Schritt '+(i+1),t:esc(s).replace(/\{/g,'&#123;'),a:0,p:0,l:'',w:0})),pl:{S:[],total:t,active:t},nut:z.ing.some(x=>x.nut==='ja'||x.nut==='hasel'),col:'#5c2a70',ink:'#fff'};
   const m=macros(r,factors(r,0)),K=kc(m)||1;r.diet=[...(z.ai?['ai']:[]),...(m[0]*4/K>=.28&&m[1]*4/K<=.45?['hp']:[])];const C=COLS[(id.charCodeAt(id.length-1)+id.length)%COLS.length];[r.col,r.ink]=C;RECIPES.unshift(r)}}
 function form(id){const old=id&&S().recipes[id];let z=S().draft&&S().draft.id===(id||'')?S().draft:{id:id||'',n:'',meal:'H',por:2,time:30,ai:false,note:'',spice:'',ing:[],...(old?JSON.parse(JSON.stringify(old)):{}),steps:(old?.steps||[]).join('\n')};
  const keep=()=>{S().draft=z;save()};
  app.innerHTML=`<div class="w"><div class="top"><h1>${old?'Rezept bearbeiten':'Neues Rezept'}</h1><p class="mute">${S().partner?esc(S().partner.name)+' sieht das Rezept auch.':'Das Rezept siehst nur du.'}</p></div><div class="rform">
  <label class="f" for="r-n">Name<input id="r-n" type="text" maxlength="90"></label><div class="fields"><label class="f" for="r-meal">Art<select id="r-meal"><option value="F">Frühstück</option><option value="H">Hauptgericht</option><option value="S">Snack</option></select></label><label class="f" for="r-por">Reicht für … Portionen<input id="r-por" type="number" inputmode="numeric" min="1" max="20"></label><label class="f" for="r-time">Zeit in Minuten<input id="r-time" type="number" inputmode="numeric" min="1" max="600"></label></div>
  <h2>Zutaten</h2><div id="r-ing" class="hits"></div><button class="act" id="r-add">Zutat hinzufügen</button><div class="sumup" id="r-sum"></div>
  <label class="f" for="r-spice">Gewürze, mit Komma getrennt (optional)<input id="r-spice" type="text" maxlength="300"></label>
  <label class="f" for="r-steps">Zubereitung, jeder Schritt in eine neue Zeile<textarea id="r-steps" rows="7" maxlength="6000"></textarea></label><label class="f" for="r-note">Kurze Beschreibung (optional)<input id="r-note" type="text" maxlength="160"></label>
  <label class="chk" for="r-ai"><input id="r-ai" type="checkbox"><span>Anti-entzündlich</span></label><p class="err" id="r-e" role="alert"></p><div class="row"><button class="act big" id="r-ok">Rezept speichern</button><button class="ghost" id="r-no">Abbrechen</button>${old?'<button class="lk" id="r-del">Rezept löschen</button>':''}</div></div></div>`;
  for(const k of['n','meal','por','time','spice','steps','note']){$('#r-'+k).value=z[k]??'';$('#r-'+k).oninput=e=>{z[k]=e.target.value;keep();if(k==='por')ing()}}$('#r-ai').checked=z.ai;$('#r-ai').onchange=e=>{z.ai=e.target.checked;keep()};
  const ing=()=>{const por=num(z.por,1,20)||1;$('#r-ing').innerHTML=z.ing.map((x,i)=>`<button data-z="${i}"><span>${esc(x.n)}<small>${fmt(x.g)} g${x.nut==='ja'||x.nut==='hasel'?', enthält Nüsse':''}</small></span><b>${fmt(kc(x.m)*x.g/100)} kcal</b></button>`).join('')||'<p class="mute">Noch keine Zutaten.</p>';
   const s=z.ing.reduce((a,x)=>x.m.map((v,j)=>a[j]+v*x.g/100/por),[0,0,0,0]);$('#r-sum').innerHTML=z.ing.length?`<b>${fmt(kc(s))} kcal je Portion</b><span>${fmt(s[0])} g Protein, ${fmt(s[1])} g Kohlenh., ${fmt(s[2])} g Fett</span>`:''};ing();
  const lite=(f,g)=>({n:f.n,m:f.m,g:r1(g),...(f.k?{k:f.k}:{}),...(f.nut?{nut:f.nut}:{})});
  $('#r-add').onclick=()=>pick({done:(f,g)=>{z.ing.push(lite(f,g));keep();dlg.close();ing()}});
  $('#r-ing').onclick=e=>{const b=e.target.closest('[data-z]');if(!b)return;const i=+b.dataset.z,x=z.ing[i];box(esc(x.n),`<label class="f" for="d-g">Menge in g, für alle Portionen<input id="d-g" type="text" inputmode="decimal" value="${String(x.g).replace('.',',')}"></label><button class="act big" id="d-ok">Übernehmen</button><button class="lk" id="d-del">Zutat entfernen</button>`);$('#d-ok').onclick=()=>{const g=num($('#d-g').value,.1,9999);if(g){x.g=r1(g);keep();dlg.close();ing()}};$('#d-del').onclick=()=>{z.ing.splice(i,1);keep();dlg.close();ing()}};
  $('#r-no').onclick=()=>{S().draft=null;save();show(old?'r-e'+id:'rezepte')};
  $('#r-ok').onclick=()=>{const n=z.n.trim(),por=num(z.por,1,20),time=num(z.time,1,600),err=!n?'Gib dem Rezept einen Namen.':!z.ing.length?'Füg mindestens eine Zutat hinzu.':!por?'Portionen: eine Zahl von 1 bis 20.':!time?'Zeit: eine Zahl von 1 bis 600.':'';$('#r-e').textContent=err;if(err)return;
   const nid=id||uid();S().recipes[nid]={n,meal:z.meal,por,time,ai:!!z.ai,note:z.note.trim(),spice:z.spice.trim(),ing:z.ing,steps:z.steps.split('\n').map(s=>s.trim().replace(/^\d+[.)]\s*/,'')).filter(Boolean),t:old?.t||Date.now()};S().draft=null;save();register();show('r-e'+nid);say('Rezept gespeichert')};
  if(old){let sure=0;$('#r-del').onclick=e=>{if(!sure){sure=1;e.target.textContent='Wirklich löschen?'+(S().partner?' Es verschwindet auch bei '+S().partner.name+'.':'');return}delete S().recipes[id];delete S().cart['e'+id];delete S().fav['e'+id];S().draft=null;save();register();show('rezepte');say('Rezept gelöscht')}}}
 // Rezept der verbundenen Person als eigenes übernehmen
 const copy=id=>{const n=uid();S().recipes[n]={...JSON.parse(JSON.stringify(S().fremd[id]||S().alt[id])),t:Date.now()};save();register();return n};
 return{box,copy,view,form,register,eat,slotNow,resetDay:()=>day=null}}
if(typeof module!=='undefined')module.exports={fromOff,validEan,shiftDay};
