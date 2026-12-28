// Eingaben dürfen nie verloren gehen: langsames Tippen, sofortiges Schließen, offline, Änderungen während des Abgleichs
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const D=path.join(__dirname,'..'),P='demo-kueche',FS=`http://127.0.0.1:8080/v1/projects/${P}/databases/(default)/documents/`,AU='http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/accounts:signUp?key=x';
const T={html:'text/html',js:'text/javascript',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'};let bad=0;
const ok=(n,c)=>{console.log((c?'ok  ':'FEHLER  ')+n);if(!c)bad++};
const J=async(u,m,b,t)=>(await fetch(u,{method:m,headers:{'content-type':'application/json',...(t?{authorization:'Bearer '+t}:{})},body:JSON.stringify(b)})).json();
(async()=>{
 const srv=http.createServer((q,r)=>{let f=q.url.split('?')[0];if(f==='/')f='/index.html';if(f==='/config.js'){r.setHeader('content-type',T.js);return r.end(`window.FIREBASE={apiKey:'x',projectId:'${P}',authDomain:'x',appId:'x',emulator:true}`)}
  fs.readFile(path.join(D,f),(e,b)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(b)})}).listen(5077);
 const b=await chromium.launch(),errs=[];
 const user=async(n,platz)=>{const u=await J(AU,'POST',{email:n+'@verlust.de',password:'geheim123',returnSecureToken:true});await J(FS+'mitglieder/'+u.localId,'PATCH',{fields:{name:{stringValue:n},platz:{stringValue:platz}}},'owner');return u};
 const phone=async n=>{const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block'}),p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.message));await p.goto('http://localhost:5077/');await p.tap('#acc');await p.fill('#l-m',n+'@verlust.de');await p.fill('#l-p','geheim123');await p.tap('#lf .act');await ready(p,n);await p.waitForTimeout(900);return p};
 const ready=(p,n)=>p.waitForFunction(n=>document.querySelector('#acc').textContent===n,n),go=(p,v)=>p.evaluate(v=>location.hash=v,v),calc=(p,s)=>p.evaluate(s=>({...Kueche.state.calc[s]}),s),type=async(p,s,t)=>{await p.tap(s);await p.fill(s,'');await p.type(s,t,{delay:130})};
 const names=p=>p.evaluate(()=>Object.values(Kueche.state.diary).flatMap(Object.values).map(e=>e.n+':'+e.k).sort().join());
 const quick=async(p,n,k)=>{await go(p,'tagebuch');await p.tap('[data-add=S]');await p.tap('#d-quick');await p.fill('#d-n',n);await p.fill('#d-k',k);await p.tap('#d-ok')};
 try{
 await user('Lea','L');await user('Yve','Y');
 await Promise.all([(async()=>{const p=await phone('Lea');
  await go(p,'bedarf');for(const[k,v]of[['w','80'],['h','181'],['a','34']]){await type(p,'#c-'+k,v);await p.waitForTimeout(700)}await p.selectOption('#c-s','m');await p.waitForTimeout(900);
  let c=await calc(p,'L');ok('langsames Tippen im Rechner bleibt erhalten '+JSON.stringify(c),c.w==='80'&&c.h==='181'&&c.a==='34'&&c.s==='m');
  await p.selectOption('#c-d','20');await p.reload();await ready(p,'Lea');await p.waitForTimeout(1200);c=await calc(p,'L');ok('Änderung direkt vor dem Schließen bleibt '+c.d,c.d==='20');
  await quick(p,'A','100');await p.reload();await ready(p,'Lea');await p.waitForTimeout(1200);ok('Eintrag direkt vor dem Schließen bleibt '+await names(p),await names(p)==='A:100');
  await p.context().setOffline(true);await quick(p,'B','200');await p.waitForTimeout(800);await p.context().setOffline(false);await p.reload();await ready(p,'Lea');await p.waitForTimeout(1500);ok('Offline-Eintrag bleibt '+await names(p),await names(p)==='A:100,B:200');
  await go(p,'tagebuch');await p.locator('.ent').first().tap();await p.fill('#d-g','150');await p.tap('#d-ok');await p.reload();await ready(p,'Lea');await p.waitForTimeout(1200);ok('geänderter Eintrag bleibt '+await names(p),/A:150/.test(await names(p)));
  const seen=[];for(let i=0;i<6;i++){await quick(p,'S'+i,'10');for(let j=0;j<9;j++){seen.push([i,await p.evaluate(()=>Object.values(Kueche.state.diary).flatMap(Object.values).filter(e=>/^S/.test(e.n)).length)]);await p.waitForTimeout(45)}}ok('Einträge verschwinden auch nicht kurzzeitig',seen.every(([i,n])=>n===i+1));
 })(),(async()=>{const p=await phone('Yve');
  await go(p,'bedarf');await type(p,'#c-w','60');await p.waitForTimeout(700);await type(p,'#c-h','165');await p.waitForTimeout(500);await go(p,'rezepte');await go(p,'bedarf');await p.waitForTimeout(800);const c=await calc(p,'Y');ok('zweite Person: Gewicht und Größe bleiben '+JSON.stringify(c),c.w==='60'&&c.h==='165');
  // Schreibspeicher des Browsers geht verloren (kommt auf iPhones vor), bevor der Server bestätigt hat
  await p.context().setOffline(true);await quick(p,'Z','70');await p.waitForTimeout(700);await p.evaluate(async()=>{for(const d of await indexedDB.databases())if(/firestore/.test(d.name))indexedDB.deleteDatabase(d.name)});await p.context().setOffline(false);await p.reload();await ready(p,'Yve');await p.waitForTimeout(1800);ok('Eintrag übersteht verlorenen Browser-Speicher '+await names(p),await names(p)==='Z:70');
  // Gewicht und Tagessummen landen auf dem Server und auf einem zweiten Gerät
  await go(p,'statistik');await p.tap('[data-weigh]');await p.fill('#w-v','61,4');await p.tap('#w-ok');await p.reload();await ready(p,'Yve');await p.waitForTimeout(1500);
  const q=await phone('Yve'),st=await q.evaluate(()=>[Object.values(Kueche.state.weights),Kueche.state.calc.Y.w,Object.values(Kueche.state.totals).map(t=>t.k),Object.keys(Kueche.state.out).length]);ok('Gewicht und Tagessumme auf dem zweiten Gerät '+JSON.stringify(st),st[0][0]===61.4&&st[1]==='61.4'&&st[2][0]===70&&st[3]===0);
  ok('Ausgangskorb ist leer',await p.evaluate(()=>!Object.keys(Kueche.state.out).length));
 })()]);
 ok('keine Skriptfehler '+errs.join(),!errs.length);
 }catch(e){console.log('FEHLER',e.stack.slice(0,600),errs);bad++}finally{await b.close();srv.close();process.exit(bad?1:0)}
})();
