// Läuft gegen die Firebase-Emulatoren: zwei Mitglieder, ein Fremder
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),assert=require('assert');
const D=path.join(__dirname,'..'),P='demo-kueche',FS=`http://127.0.0.1:8080/v1/projects/${P}/databases/(default)/documents/`,AU='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x';
const T={html:'text/html',js:'text/javascript',css:'text/css',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'};
const ok=(n,c)=>{assert(c,n);console.log('ok  '+n)};
const J=async(u,m='GET',b,t)=>{const r=await fetch(u,{method:m,headers:{'content-type':'application/json',...(t?{authorization:'Bearer '+t}:{})},body:b?JSON.stringify(b):undefined});return{s:r.status,j:await r.json().catch(()=>0)}};
(async()=>{
 const srv=http.createServer((q,r)=>{let f=q.url.split('?')[0];if(f==='/')f='/index.html';if(f==='/config.js'){r.setHeader('content-type',T.js);return r.end(`window.FIREBASE={apiKey:'x',projectId:'${P}',authDomain:'x',appId:'x',emulator:true}`)}
  fs.readFile(path.join(D,f),(e,b)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)})}).listen(5055);
 await fetch(FS.replace('/v1/','/emulator/v1/').replace(/\/$/,''),{method:'DELETE'}); // leere Testdatenbank
 const U={};for(const n of['a','b','x'])U[n]=(await J(AU,'POST',{email:n+'@test.de',password:'geheim123',returnSecureToken:true})).j;
 for(const[n,name,platz]of[['a','Anna','L'],['b','Ben','Y']])await J(FS+'mitglieder/'+U[n].localId,'PATCH',{fields:{name:{stringValue:name},platz:{stringValue:platz}}},'owner');
 // altes gemeinsames Rezept aus der Zeit vor den Verbindungen
 await J(FS+'haushalt/rezepte','PATCH',{fields:{r:{mapValue:{fields:{alt1:{mapValue:{fields:{n:{stringValue:'Altes Rezept'},meal:{stringValue:'H'},por:{integerValue:'1'},time:{integerValue:'10'},ing:{arrayValue:{values:[{mapValue:{fields:{n:{stringValue:'Ei'},g:{integerValue:'100'},m:{arrayValue:{values:[12,1,10,0].map(x=>({integerValue:''+x}))}}}}}]}}}}}}}}}},'owner');
 const b=await chromium.launch(),errs=[];
 const phone=async()=>{const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const p=await c.newPage();p.on('pageerror',e=>errs.push(e.message));p.setDefaultTimeout(9000);await p.goto('http://localhost:5055/');return p};
 const login=async(p,n,pw='geheim123')=>{await p.tap('#acc');await p.fill('#l-m',n+'@test.de');await p.fill('#l-p',pw);await p.tap('#lf .act')};
 const go=(p,v)=>p.evaluate(v=>location.hash=v,v),st=(p,f)=>p.waitForFunction(f);
 try{
 const[A,B,X]=await Promise.all([phone(),phone(),phone()]);
 await login(A,'a','falsch99');await A.waitForFunction(()=>/stimmt nicht/.test(document.querySelector('#lerr').textContent));ok('falsches Passwort wird abgelehnt',1);
 await A.fill('#l-p','geheim123');await A.tap('#lf .act');await A.waitForFunction(()=>document.querySelector('#acc').textContent==='Anna');
 await login(B,'b');await B.waitForFunction(()=>document.querySelector('#acc').textContent==='Ben');ok('beide sind angemeldet, Namen kommen aus der Datenbank',1);
 for(const p of[A,B])await p.waitForFunction(()=>Kueche.state.partner&&(Kueche.state.recipes.alt1||Kueche.state.fremd.alt1));ok('bisheriges Paar bleibt verbunden, altes Rezept gehört nur Konto 1',await A.evaluate(()=>!!Kueche.state.recipes.alt1)&&await B.evaluate(()=>!Kueche.state.recipes.alt1&&Kueche.state.partner.name==='Anna'));
 const row=async p=>{await go(p,'einkauf');await p.waitForSelector('[data-got]')};
 await go(A,'r-tajine');await A.tap('#add');await go(B,'r-linsencurry');if(!await B.locator('#add').count())await go(B,await B.evaluate(()=>{location.hash='rezepte';return document.querySelectorAll('.card')[1].dataset.go}));await B.tap('#add');await A.waitForTimeout(1200);
 const carts=await Promise.all([A,B].map(p=>p.evaluate(()=>Object.keys(Kueche.state.cart))));ok('getrennte Einkaufslisten: '+carts.join(' / '),carts[0].join()==='tajine'&&carts[1].length===1&&carts[1][0]!=='tajine');
 await row(A);await row(B);await A.locator('[data-got]').nth(0).tap();await A.waitForTimeout(900);ok('Abhaken betrifft nur die eigene Liste',await B.locator('[data-got]:checked').count()===0&&await A.locator('[data-got]:checked').count()===1);
 const A2=await phone();await login(A2,'a');await A2.waitForFunction(()=>Kueche.state.cart.tajine&&Object.values(Kueche.state.got).some(Boolean));ok('eigene Liste erscheint auf dem zweiten Gerät',1);await A2.close();
 const slide=(p,s,v)=>p.evaluate(([s,v])=>{const e=document.querySelector('#k-'+s);e.value=v;e.dispatchEvent(new Event('input'))},[s,v]),num=(p,s)=>p.evaluate(s=>parseInt(document.querySelector('#o-'+s).textContent),s),fill=async(p,o)=>{for(const k in o)await p.fill('#c-'+k,o[k])};
 await go(A,'r-tajine');await A.waitForSelector('#k-Y');const def=await num(A,'Y');ok('ohne Berechnung gilt der Standardwert: '+def,def===550&&await num(A,'L')===700&&/Standardziel/.test(await A.innerText('#c-Y')));
 await go(B,'bedarf');await fill(B,{w:'60',h:'165',a:'30'});await B.selectOption('#c-s','f');
 await A.waitForFunction(d=>parseInt(document.querySelector('#o-Y').textContent)!==d,def);const g1=await num(A,'Y');ok('Bens Berechnung erscheint ohne Knopfdruck bei Anna: '+g1,g1===await B.evaluate(()=>Kueche.state.kcal.Y.H)&&/Berechnetes Ziel/.test(await A.innerText('#c-Y')));
 await slide(A,'Y',620);await A.waitForTimeout(900);await go(B,'r-tajine');await B.waitForSelector('#k-Y');ok('Regler bei Anna ändert Bens Ziel nicht',await num(A,'Y')===620&&/Nur hier geändert/.test(await A.innerText('#c-Y'))&&await num(B,'Y')===g1);
 await slide(B,'Y',640);await B.waitForTimeout(900);ok('auch der eigene Regler ändert das berechnete Ziel nicht',await A.evaluate(()=>Kueche.state.kcal.Y.H)===g1);
 await go(B,'bedarf');await B.selectOption('#c-m','2S');await A.waitForFunction(g=>![g,620].includes(parseInt(document.querySelector('#o-Y').textContent)),g1);ok('geänderte Berechnung kommt an: '+await num(A,'Y'),1);
 const B2=await phone();await login(B2,'b');await B2.waitForFunction(()=>Kueche.state.calc.Y.w==='60');await B2.waitForTimeout(1200);ok('zweites Gerät überschreibt das Ziel nicht',await A.evaluate(()=>Kueche.state.kcal.Y.b===1&&Kueche.state.kcal.Y.H)===await B.evaluate(()=>Kueche.state.kcal.Y.H));await B2.close();
 await go(A,'bedarf');ok('jeder sieht nur seinen eigenen Rechner',await A.locator('[data-p]').count()===1);
 for(const[k,v]of[['w','80'],['h','180'],['a','30']])await A.fill('#c-'+k,v);await A.selectOption('#c-s','m');await A.waitForTimeout(700);const goal=await A.evaluate(()=>Kueche.state.kcal.L.H);
 await B.waitForFunction(g=>Kueche.state.kcal.L.H===g,goal);ok('kcal-Ziel ist beim anderen angekommen ('+goal+')',1);ok('Gewicht ist beim anderen nicht sichtbar',await B.evaluate(()=>!Kueche.state.calc.L.w));
 await A.waitForTimeout(700);const tk=n=>U[n].idToken,dn=async(n,t)=>(await J(FS+n,'GET',0,t)).s;
 ok('Gewicht liegt im eigenen Bereich',(await J(FS+'privat/'+U.a.localId,'GET',0,tk('a'))).j.fields.calc.mapValue.fields.w.stringValue==='80');
 ok('Server verweigert dem anderen den privaten Bereich',await dn('privat/'+U.a.localId,tk('b'))===403);
 for(const d of['haushalt/ziele','ziele/'+U.a.localId,'rezepte/'+U.a.localId,'links/'+U.a.localId,'privat/'+U.a.localId+'/listen/einkauf','mitglieder/'+U.a.localId,'privat/'+U.x.localId])ok('Fremder darf nicht lesen: '+d.split('/')[0],await dn(d,tk('x'))===403);
 ok('ohne Login kein Zugriff',await dn('haushalt/ziele')===403);
 for(const n of['a','x'])ok('niemand kann sich selbst freischalten: '+n,(await J(FS+'mitglieder/'+U[n].localId,'PATCH',{fields:{name:{stringValue:'z'}}},tk(n))).s===403);
 // Tagebuch und eigene Rezepte
 await go(A,'r-tajine');await A.tap('#eat');await go(B,'r-tajine');await B.tap('#eat');await A.waitForTimeout(900);
 const day=await A.evaluate(()=>Object.keys(Kueche.state.diary).find(d=>Object.keys(Kueche.state.diary[d]).length));
 ok('Tagebuch gespeichert, jeder hat nur seinen Eintrag',await dn('privat/'+U.a.localId+'/tage/'+day,tk('a'))===200&&await B.evaluate(()=>Object.values(Kueche.state.diary).flatMap(Object.values).length===1));
 ok('Server verweigert fremde Einkaufsliste',await dn('privat/'+U.a.localId+'/listen/einkauf',tk('b'))===403);
 ok('Server verweigert fremdes Tagebuch',await dn('privat/'+U.a.localId+'/tage/'+day,tk('b'))===403&&await dn('privat/'+U.a.localId+'/tage/'+day,tk('x'))===403);
 const mk=(p,id,n)=>p.evaluate(([id,n])=>{Kueche.state.recipes[id]={n,meal:'H',por:1,time:10,ai:false,note:'',spice:'',ing:[{n:'Ei',m:[12,1,10,0],g:100}],steps:['x'],t:1};Kueche.state.pend[id]=1;Kueche.onSave()},[id,n]);
 await Promise.all([mk(A,'ra','VonAnna'),mk(B,'rb','VonBen')]);for(const p of[A,B])await p.waitForFunction(()=>(r=>r.ra&&r.rb)({...Kueche.state.fremd,...Kueche.state.recipes}));ok('gleichzeitig angelegte Rezepte kommen bei beiden an',1);
 ok('Rezept gehört, wer es angelegt hat',await A.evaluate(()=>!Kueche.state.recipes.rb&&!!Kueche.state.fremd.rb));await B.evaluate(()=>{delete Kueche.state.recipes.rb;Kueche.onSave()});await A.waitForFunction(()=>!Kueche.state.fremd.rb&&Kueche.state.recipes.ra);await B.reload();await B.waitForFunction(()=>document.querySelector('#acc').textContent==='Ben');await B.waitForTimeout(900);ok('gelöschtes Rezept kommt nicht zurück',await B.evaluate(()=>!Kueche.state.recipes.rb&&!!Kueche.state.fremd.ra));
 const old='2020-01-02';await J(FS+'privat/'+U.a.localId+'/tage/'+old,'PATCH',{fields:{d:{stringValue:old},e:{mapValue:{fields:{q:{mapValue:{fields:{n:{stringValue:'Alt'},k:{integerValue:'100'},m:{stringValue:'F'},t:{integerValue:'1'}}}}}}}}},'owner');await A.evaluate(d=>Kueche.needDay(d),old);await A.waitForFunction(d=>Kueche.state.diary[d]?.q,old);ok('ältere Tage werden nachgeladen',1);
 await login(X,'x');await X.waitForFunction(()=>/nicht freigeschaltet/.test(document.body.innerText));ok('Fremder sieht nur einen Hinweis',1);
 // Handy mit altem Datenstand: gemeinsame Rezepte liegen lokal, noch ohne Besitzer
 await B.context().addInitScript(()=>{if(sessionStorage.alt)return;sessionStorage.alt=1;const k='unsere-kueche-2',o=JSON.parse(localStorage.getItem(k));if(!o)return;delete o.v;o.recipes={...o.fremd,...o.recipes};for(const x of['fremd','partner','alt','imp'])delete o[x];localStorage.setItem(k,JSON.stringify(o))});
 await B.reload();await B.waitForFunction(()=>document.querySelector('#acc').textContent==='Ben'&&Kueche.state.fremd.alt1);await B.waitForTimeout(900);const rb=(await J(FS+'rezepte/'+U.b.localId,'GET',0,tk('b'))).j.fields?.r?.mapValue?.fields||{};ok('Umstieg vom alten Stand: nichts doppelt, alles sichtbar',!rb.alt1&&!rb.ra&&await B.evaluate(()=>Kueche.state.fremd.ra&&!Kueche.state.recipes.ra&&Kueche.state.diary&&Object.values(Kueche.state.diary).flatMap(Object.values).length===1));
 await A.reload();await A.waitForFunction(()=>document.querySelector('#acc').textContent==='Anna'&&Kueche.state.calc.L.w==='80');ok('bleibt nach Neustart angemeldet',1);
 const off=await b.newContext();const O=await off.newPage();await O.goto('http://localhost:5055/');await O.evaluate(()=>navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready));await O.waitForTimeout(800);await off.setOffline(true);await O.reload();ok('App startet offline',await O.locator('.card').count()===70);
 await A.tap('#acc');await Promise.all([A.waitForEvent('load'),A.tap('#out')]);await A.waitForFunction(()=>window.Kueche&&document.querySelector('#acc')?.textContent==='Anmelden');ok('Abmelden löscht persönliche Daten vom Gerät',await A.evaluate(()=>!Kueche.state.calc.L.w&&!Object.keys(Kueche.state.cart).length&&!Object.keys(Kueche.state.diary).length));
 await login(A,'a');await A.waitForFunction(()=>Kueche.state.calc.L.w==='80'&&Kueche.state.cart.tajine&&Object.values(Kueche.state.diary).flatMap(Object.values).length);ok('nach neuem Login sind die Daten wieder da',1);
 ok('keine Skriptfehler '+errs.join(),!errs.length);
 }catch(e){for(const c of b.contexts())for(const p of c.pages())console.log('--',(await p.innerText('body')).slice(0,300).replace(/\n+/g,' | '));console.log(errs);for(const c of b.contexts())for(const p of c.pages())console.log('STATE',await p.evaluate(()=>JSON.stringify([Kueche.state.got,document.querySelectorAll('[data-got]:checked').length,document.activeElement.outerHTML.slice(0,80)])));throw e}finally{await b.close();srv.close()}
})().catch(e=>{console.error('FEHLER',e.stack.slice(0,900));process.exit(1)});
