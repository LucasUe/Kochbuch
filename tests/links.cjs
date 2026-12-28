// Drei unabhängige Personen: Anfrage, Annehmen, Ablehnen, Trennen. Prüft Anzeige und Zugriffsregeln.
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const D=path.join(__dirname,'..'),P='demo-kueche',FS=`http://127.0.0.1:8080/v1/projects/${P}/databases/(default)/documents/`,AU='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x';
const T={html:'text/html',js:'text/javascript',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'};let bad=0;
const ok=(n,c)=>{console.log((c?'ok  ':'FEHLER  ')+n);if(!c)bad++};
const J=async(u,m,b,t)=>(await fetch(u,{method:m,headers:{'content-type':'application/json',...(t?{authorization:'Bearer '+t}:{})},body:JSON.stringify(b)})).json();
(async()=>{
 const srv=http.createServer((q,r)=>{let f=q.url.split('?')[0];if(f==='/')f='/index.html';if(f==='/config.js'){r.setHeader('content-type',T.js);return r.end(`window.FIREBASE={apiKey:'x',projectId:'${P}',authDomain:'x',appId:'x',emulator:true}`)}
  fs.readFile(path.join(D,f),(e,b)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)})}).listen(5099);
 const b=await chromium.launch(),errs=[];
 const user=async(n,platz)=>{const u=await J(AU,'POST',{email:n+'@links.de',password:'geheim123',returnSecureToken:true});await J(FS+'mitglieder/'+u.localId,'PATCH',{fields:{name:{stringValue:n},...(platz?{platz:{stringValue:platz}}:{})}},'owner');return u};
 const phone=async n=>{const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'}),p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:5099/');await p.tap('#acc');await p.fill('#l-m',n+'@links.de');await p.fill('#l-p','geheim123');await p.tap('#lf .act');await ready(p,n);await p.waitForTimeout(900);return p};
 const ready=(p,n)=>p.waitForFunction(n=>document.querySelector('#acc').textContent===n,n),go=(p,v)=>p.evaluate(v=>location.hash=v,v),calc=(p,s)=>p.evaluate(s=>({...Kueche.state.calc[s]}),s),type=async(p,s,t)=>{await p.tap(s);await p.fill(s,'');await p.type(s,t,{delay:130})};
 const names=p=>p.evaluate(()=>Object.values(Kueche.state.diary).flatMap(Object.values).map(e=>e.n+':'+e.k).sort().join());
 const quick=async(p,n,k)=>{await go(p,'tagebuch');await p.tap('[data-add=S]');await p.tap('#d-quick');await p.fill('#d-n',n);await p.fill('#d-k',k);await p.tap('#d-ok')};
 await fetch(FS.replace('/v1/','/emulator/v1/').replace(/\/$/,''),{method:'DELETE'});await fetch('http://127.0.0.1:9099/emulator/v1/projects/'+P+'/accounts',{method:'DELETE'});
 try{
 const U={};for(const n of['Lea','Yve','Mama'])U[n]=await user(n);const id=n=>U[n].localId,get=async(d,n)=>(await fetch(FS+d,{headers:{authorization:'Bearer '+U[n].idToken}})).status,set=async(d,n,f)=>(await fetch(FS+d,{method:'PATCH',headers:{authorization:'Bearer '+U[n].idToken,'content-type':'application/json'},body:JSON.stringify({fields:f})})).status,an=x=>({an:{stringValue:x}});
 const[L,Y,M]=await Promise.all(['Lea','Yve','Mama'].map(phone)),state=(p,f)=>p.waitForFunction(f),acc=async p=>{await go(p,'konto');await p.waitForSelector('.links')},shot=async(p,n)=>{if(process.env.SHOTS)await p.screenshot({path:process.env.SHOTS+'/l-'+n+'.png',fullPage:true})};
 const mk=(p,i,n)=>p.evaluate(([i,n])=>{Kueche.state.recipes[i]={n,meal:'H',por:1,time:10,ing:[{n:'Ei',m:[12,1,10,0],g:200}],steps:['x'],t:1};Kueche.onSave()},[i,n]);
 await mk(L,'l1','Leas Pfanne');await mk(M,'m1','Mamas Eintopf');await L.waitForTimeout(900);
 ok('neue Konten sind nicht verbunden',!(await Promise.all([L,Y,M].map(p=>p.evaluate(()=>Kueche.state.partner)))).some(Boolean));
 await go(M,'r-tajine');await M.waitForSelector('#k-L');ok('allein: nur die eigene Portion mit Standard 600',await M.locator('#k-Y').count()===0&&!await M.locator('[data-who=LY]').isVisible()&&/^600/.test(await M.innerText('#o-L')));await shot(M,'allein-rezept');
 for(const d of['ziele/','rezepte/','links/'])ok('ohne Verbindung kein Zugriff auf '+d,await get(d+id('Lea'),'Mama')===403);
 ok('neue Konten sehen den alten gemeinsamen Bereich nicht',await get('haushalt/rezepte','Mama')===403);
 // Lea fragt Yve, Yve nimmt an
 await acc(L);await shot(L,'allein');await L.locator('.req',{hasText:'Yve'}).locator('button').tap();await L.waitForSelector('text=noch offen');await acc(Y);await Y.waitForSelector('text=Lea möchte sich mit dir verbinden');ok('Anfrage erscheint, Name zeigt Hinweis',await Y.innerText('#acc')==='Yve (1)');await shot(Y,'anfrage');
 ok('Anfrage allein gibt keinen Zugriff',await get('ziele/'+id('Yve'),'Lea')===403&&await get('rezepte/'+id('Lea'),'Yve')===403);
 ok('Mama sieht die Anfrage nicht',!/möchte/.test(await(await acc(M),M.innerText('.links'))));
 await Y.tap('[data-l=ask]');await Promise.all([L,Y].map(p=>state(p,()=>Kueche.state.partner)));await state(Y,()=>Kueche.state.fremd.l1);ok('nach dem Annehmen verbunden, Leas Rezept ist bei Yve',await get('ziele/'+id('Yve'),'Lea')===200);await shot(Y,'verbunden');
 await go(Y,'bedarf');for(const[k,v]of[['w','60'],['h','165'],['a','30']])await Y.fill('#c-'+k,v);await Y.selectOption('#c-s','f');await state(L,()=>Kueche.state.kcal.Y.b===1);
 await go(L,'r-tajine');await L.waitForSelector('#k-Y');const want=await Y.evaluate(()=>Kueche.state.kcal.L.H);ok('Lea sieht zwei Portionen, Yves Berechnung stimmt: '+want,parseInt(await L.innerText('#o-Y'))===want&&/Yve/.test(await L.innerText('#people')));
 await go(Y,'r-el1');await Y.waitForSelector('#dup');ok('fremdes Rezept ist nur kopierbar',await Y.locator('[data-go=edit-l1]').count()===0&&await set('rezepte/'+id('Lea'),'Yve',{x:{stringValue:'1'}})===403);await Y.tap('#dup');await Y.fill('#r-n','Yves Pfanne');await Y.tap('#r-ok');await state(L,()=>Object.values(Kueche.state.fremd).some(r=>r.n==='Yves Pfanne'));ok('Kopie gehört Yve und erscheint bei Lea',await L.evaluate(()=>Kueche.state.recipes.l1.n==='Leas Pfanne'));
 ok('privat bleibt privat, auch verbunden',await get('privat/'+id('Yve'),'Lea')===403);
 // Mama kann sich nicht dazwischendrängen
 ok('niemand kann für andere anfragen oder Verbindungen fälschen',await set('links/'+id('Lea'),'Mama',an(id('Mama')))===403&&await set('links/'+id('Lea'),'Mama',an(''))===403);
 await acc(M);await M.locator('.req',{hasText:'Lea'}).locator('button').tap();await acc(L);await L.waitForSelector('text=Mama möchte sich mit dir verbinden');ok('verbunden: zweite Anfrage lässt sich nur ablehnen',await L.locator('[data-l=ask]').count()===0&&await get('rezepte/'+id('Lea'),'Mama')===403);
 await L.tap('[data-l=decline]');await M.waitForSelector('text=Anfrage senden');ok('Ablehnen räumt Mamas Anfrage weg',await L.evaluate(()=>!!Kueche.state.partner));
 // Trennen
 await L.tap('[data-l=cut]');ok('Trennen fragt nach',/Wirklich/.test(await L.innerText('[data-l=cut]')));await L.tap('[data-l=cut]');await Promise.all([L,Y].map(p=>state(p,()=>!Kueche.state.partner&&!Object.keys(Kueche.state.fremd).length)));
 ok('nach dem Trennen sieht keiner mehr etwas vom anderen',await get('ziele/'+id('Yve'),'Lea')===403&&await get('rezepte/'+id('Lea'),'Yve')===403&&await Y.evaluate(()=>Object.values(Kueche.state.recipes).map(r=>r.n).join())==='Yves Pfanne');
 await L.reload();await ready(L,'Lea');await L.waitForTimeout(900);ok('bleibt getrennt, keine Rest-Anfrage',await L.evaluate(()=>!Kueche.state.partner)&&await Y.innerText('#acc')==='Yve');
 // Danach mit Mama
 await acc(M);await M.locator('.req',{hasText:'Yve'}).locator('button').tap();await acc(Y);await Y.waitForSelector('text=Mama möchte sich mit dir verbinden');await Y.tap('[data-l=ask].act');await state(Y,()=>Kueche.state.fremd.m1);await state(M,()=>Kueche.state.partner?.name==='Yve');ok('Yve kann sich mit Mama verbinden, Lea bleibt außen vor',await get('rezepte/'+id('Mama'),'Lea')===403);
 ok('keine Skriptfehler '+errs.join(),!errs.length);
 }catch(e){console.log('FEHLER',e.stack.slice(0,600),errs);bad++}finally{await b.close();srv.close();process.exit(bad?1:0)}
})();
