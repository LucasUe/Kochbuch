// Login und Synchronisierung. Wird von build.mjs zusammen mit dem Firebase-SDK zu cloud.js gebündelt.
import{initializeApp}from'firebase/app';
import{initializeAuth,browserLocalPersistence,indexedDBLocalPersistence,onAuthStateChanged,signInWithEmailAndPassword,sendPasswordResetEmail,signOut,connectAuthEmulator}from'firebase/auth';
import{initializeFirestore,persistentLocalCache,persistentMultipleTabManager,connectFirestoreEmulator,doc,collection,query,where,onSnapshot,setDoc,deleteField,waitForPendingWrites,terminate,clearIndexedDbPersistence}from'firebase/firestore';

const cfg=window.FIREBASE,K=window.Kueche;
if(cfg&&K){
const app=initializeApp(cfg),auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence]});
const db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
if(cfg.emulator){connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(db,'127.0.0.1',8080)}

const isMap=x=>x&&typeof x==='object'&&!Array.isArray(x),same=(a,b)=>JSON.stringify(sort(a))===JSON.stringify(sort(b));
const sort=x=>Array.isArray(x)?x.map(sort):isMap(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sort(x[k])])):x;
const copy=x=>JSON.parse(JSON.stringify(x)),on=o=>Object.fromEntries(Object.entries(o||{}).filter(e=>e[1]));

/* Abgleich: Jede Änderung wird sofort als kleiner Unterschied in S.out abgelegt (auch auf dem Gerät gespeichert) und dort erst
   gelöscht, wenn der Server sie bestätigt hat. Was vom Server kommt, wird immer um S.out ergänzt. So geht keine Eingabe verloren. */
const DEL='\u0000weg';
const diff=(a,b)=>{const o={};for(const k in b){if(isMap(b[k])&&isMap(a[k])){const d=diff(a[k],b[k]);if(d)o[k]=d}else if(!same(a[k],b[k]))o[k]=b[k]}for(const k in a)if(!(k in b))o[k]=DEL;return Object.keys(o).length?o:null};
const patch=(a,x)=>{const o={...a};for(const k in x){if(x[k]===DEL)delete o[k];else o[k]=isMap(x[k])?patch(isMap(o[k])?o[k]:{},x[k]):x[k]}return o};
const join=(a,x)=>{const o={...a};for(const k in x)o[k]=isMap(x[k])&&isMap(o[k])?join(o[k],x[k]):x[k];return o};
// Leere Felder nicht senden: sie würden beim Zusammenführen den ganzen Bereich auf dem Server leeren
const wire=x=>{const o={};for(const k in x){if(isMap(x[k])){const w=wire(x[k]);if(w)o[k]=w}else o[k]=x[k]===DEL?deleteField():x[k]}return Object.keys(o).length?o:null};

let parts={},stops=[],timer,me=null,mySlot='',ready=false,cut='',fresh=false,sent={},watched={};
// Verbindung: Jede Person zeigt mit links/<uid>.an auf ihre Wunschperson. Verbunden ist man, wenn beide aufeinander zeigen.
let people={},link={},partner='',pstops=[],tries=0;const otherSlot=()=>mySlot==='L'?'Y':'L';
const fail=e=>K.status('Noch nicht hochgeladen, bleibt auf dem Gerät gespeichert ('+(e.code||e.message)+').');
const add=p=>{p.base=copy(p.get(K.state));return parts[p.path]=p};
const dayPart=d=>parts['privat/'+me+'/tage/'+d]||(p=>parts[p.path]={...p,base:{e:{}}})({path:'privat/'+me+'/tage/'+d,day:d,k:'e',get:S=>({e:S.diary[d]||{}}),set:(S,x)=>{S.diary[d]=x.e||{}}});
const put=(path,x)=>{K.state.out[path]=join(K.state.out[path]||{},x)};
function record(){if(!me)return;const S=K.state;if(parts['privat/'+me].loaded)K.goals(mySlot);
 for(const d in S.diary)if(dayPart(d).loaded)K.total(d,parts['privat/'+me].loaded);
 for(const p of Object.values(parts)){const now=copy(p.get(S)),x=diff(p.base,now);if(x){put(p.path,x);p.base=now}}
 if(Object.keys(S.out).some(k=>sent[k]!==JSON.stringify(S.out[k]))){clearTimeout(timer);timer=setTimeout(send,350)}}
function send(){clearTimeout(timer);if(!me)return;const S=K.state,who=me;
 for(const path in S.out){const js=JSON.stringify(S.out[path]);if(sent[path]===js)continue;const w=wire(S.out[path]);if(!w){delete S.out[path];continue}
  const d=path.split('/tage/')[1];sent[path]=js;let job;try{job=setDoc(doc(db,path),d?{d,...w}:w,{merge:true})}catch(e){job=Promise.reject(e)}
  job.then(()=>{if(me!==who)return;const o=K.state.out;if(JSON.stringify(o[path])===js){delete o[path];delete sent[path];K.keep()}},e=>{if(me!==who)return;if(sent[path]===js)delete sent[path];fail(e)})}}
K.onSave=record;
const now=()=>{record();K.keep();send()};addEventListener('pagehide',now);document.addEventListener('visibilitychange',()=>document.hidden&&now());addEventListener('online',()=>{if(me)send()});

// Stand vom Server übernehmen. Gibt zurück, ob sich an der Anzeige etwas ändert.
function take(p,R,exists,cached){if(!exists&&cached&&!p.loaded)return false;const S=K.state;
 if(!p.loaded){const L=p.get(S);if(!exists){const x=diff({},copy(L));if(x)put(p.path,x)} // noch nichts auf dem Server: Stand dieses Geräts hochladen
  else if(p.k)for(const id in L[p.k])if(!(id in(R[p.k]||{}))&&(fresh||S.pend[id]))put(p.path,{[p.k]:{[id]:copy(L[p.k][id])}});
  p.loaded=true}
 const seen=p.view||p.get,shown=copy(seen(S)),r=patch(R,S.out[p.path]||{});p.set(S,r);p.base=p.from?copy(p.from(r)):copy(p.get(S));return!same(shown,copy(seen(S)))}
function settle(changed){if(ready&&Object.values(parts).every(p=>p.loaded||p.day)){K.state.sync=me;K.state.pend={}}record();changed?K.changed():K.keep()}

const cutoff=()=>{const d=new Date;d.setDate(d.getDate()-40);return d.toISOString().slice(0,10)},META={includeMetadataChanges:true};
function start(user,slot){me=user.uid;mySlot=slot;if(K.state.sync&&K.state.sync!==me)K.wipe();const S=K.state;fresh=S.sync!==me;cut=cutoff();
 for(const k in S.out)if(/^(privat|ziele|rezepte)\//.test(k)&&k.split('/')[1]!==me)delete S.out[k];
 // Umstieg von der gemeinsamen Rezeptliste: bis zum Import nur anzeigen, nicht doppelt hochladen
 if(S.v<3){if(!fresh){S.alt=S.recipes;S.recipes={}}S.v=3}
 if(!fresh)for(const d in S.diary)if(d<cut)delete S.diary[d];
 // Rezepte und kcal-Ziele kann eine verbundene Person lesen, alles unter privat/ nur das eigene Konto.
 const L='privat/'+me+'/listen/';
 [{path:'privat/'+me,get:S=>({fav:on(S.fav),calc:S.calc[slot]}),set:(S,d)=>{S.fav=d.fav||{};S.calc[slot]=d.calc||{}}},
  {path:L+'einkauf',get:S=>({cart:S.cart,got:on(S.got)}),set:(S,d)=>{S.cart=d.cart||{};S.got=d.got||{}}},
  {path:L+'lebensmittel',k:'f',get:S=>({f:S.foods}),set:(S,d)=>{S.foods=d.f||{}}},
  {path:L+'gewicht',k:'w',get:S=>({w:S.weights}),set:(S,d)=>{S.weights=d.w||{}}},
  {path:L+'bilanz',k:'t',get:S=>({t:S.totals}),set:(S,d)=>{S.totals=d.t||{}}},
  {path:'rezepte/'+me,k:'r',get:S=>({r:S.recipes,alt:S.imp}),set:(S,d)=>{S.recipes=d.r||{};S.imp=d.alt||{}}},
  {path:'ziele/'+me,get:S=>({kcal:S.kcal[slot]}),from:d=>({kcal:d.kcal||{}}),set:(S,d)=>{S.kcal[slot]={...S.kcal[slot],...d.kcal}}}].forEach(add);
 for(const d in S.diary)dayPart(d).base={e:copy(S.diary[d])};
 for(const p of Object.values(parts).filter(p=>!p.day))stops.push(onSnapshot(doc(db,p.path),META,s=>{record();settle(take(p,s.data()||{},s.exists(),s.metadata.fromCache));if(p.path==='rezepte/'+me)adopt()},e=>K.status(/^(ziele|rezepte)/.test(p.path)&&e.code==='permission-denied'?'In Firebase fehlen noch die neuen Regeln.':'Keine Verbindung zu deinen Daten: '+e.code)));
 linking();
 stops.push(onSnapshot(query(collection(db,'privat/'+me+'/tage'),where('d','>=',cut)),META,q=>{const cached=q.metadata.fromCache;if(!ready&&cached&&q.empty)return;record();
  const R={};q.forEach(x=>R[x.id]=x.data().e||{});let ch=false;for(const d of new Set([...Object.keys(R),...Object.keys(K.state.diary).filter(d=>d>=cut)]))if(take(dayPart(d),{e:R[d]||{}},d in R,cached))ch=true;ready=true;settle(ch)},e=>K.status('Keine Verbindung zu deinem Tagebuch: '+e.code)));
 K.needDay=d=>{if(!ready||d>=cut||watched[d])return;watched[d]=1;stops.push(onSnapshot(doc(db,'privat/'+me+'/tage/'+d),META,s=>{record();settle(take(dayPart(d),{e:s.data()?.e||{}},s.exists(),s.metadata.fromCache))},e=>K.status('Keine Verbindung zu deinem Tagebuch: '+e.code)))};
 record()}

// Einmalig: Rezepte aus der alten gemeinsamen Liste gehören künftig zum ersten Konto (platz L)
let legacy=null;function adopt(){const p=parts['rezepte/'+me];if(!legacy||!p?.loaded)return;const S=K.state;let n=0;for(const id in legacy)if(!S.imp[id]){S.recipes[id]??=copy(legacy[id]);S.imp[id]=1;n++}
 if(n||Object.keys(S.alt).length){S.alt={};record();K.changed()}}
function linking(){link={};tries=0;const mine=people[me],pair=Object.keys(people).filter(k=>'LY'.includes(people[k].platz)&&people[k].platz);
 const old=mine?.platz&&pair.length===2&&people[pair[0]].platz!==people[pair[1]].platz;
 if(old&&mine.platz==='L')stops.push(onSnapshot(doc(db,'haushalt/rezepte'),META,s=>{if(s.metadata.fromCache)return;legacy=s.data()?.r||{};adopt()},()=>{}));
 const bad=e=>K.link({error:e.code==='permission-denied'?'In Firebase fehlen noch die neuen Regeln.':e.code});
 stops.push(onSnapshot(doc(db,'links/'+me),META,s=>{if(!s.exists()&&s.metadata.fromCache)return;
  if(!s.exists()&&old&&!link.asked){link.asked=1;setDoc(s.ref,{an:pair.find(k=>k!==me)}).catch(bad);return} // die ersten zwei Konten waren schon verbunden
  link.an=s.data()?.an||'';link.wait=s.metadata.hasPendingWrites;relink()},bad));
 stops.push(onSnapshot(query(collection(db,'links'),where('an','==',me)),META,q=>{if(q.empty&&q.metadata.fromCache)return;link.von=q.docs.map(d=>d.id);relink()},bad))}
function relink(){if(!me||link.an===undefined||!link.von)return;const S=K.state,p=link.an&&people[link.an]&&link.von.includes(link.an)?link.an:'';
 if(p!==partner||!p&&S.partner){unwatch();if(p&&!link.wait)watch(p);if(!p){S.partner=null;S.fremd={};S.who=mySlot}}
 if(p&&(S.partner?.uid!==p||S.partner.name!==people[p].name)){if(S.partner?.uid!==p){S.fremd={};S.kcal[otherSlot()]={b:0};S.who='LY'}S.partner={uid:p,name:people[p].name}}
 K.link({an:link.an,von:link.von.filter(k=>people[k]&&k!==p).map(k=>({uid:k,name:people[k].name})),people:Object.keys(people).filter(k=>k!==me).map(k=>({uid:k,name:people[k].name}))})}
const unwatch=()=>{pstops.forEach(f=>f());pstops=[];partner=''};
function watch(p){partner=p;const S=()=>K.state,on=(path,f)=>pstops.push(onSnapshot(doc(db,path),META,s=>{if(partner!==p||!s.exists()&&s.metadata.fromCache)return;tries=0;const was=JSON.stringify([S().kcal,S().fremd,S().alt]);f(s);if(was!==JSON.stringify([S().kcal,S().fremd,S().alt]))K.changed();else K.keep()},()=>{if(partner===p&&tries++<8){unwatch();setTimeout(relink,1000)}}));
 on('ziele/'+p,s=>{S().kcal[otherSlot()]={b:0,...s.data()?.kcal}});on('rezepte/'+p,s=>{S().fremd=s.data()?.r||{};if(s.exists())S().alt={}})}

const stop=()=>{unwatch();legacy=null;link={};clearTimeout(timer);stops.forEach(f=>f());stops=[];parts={};me=null;ready=false;sent={};watched={};K.needDay=null};
onAuthStateChanged(auth,user=>{stop();if(!user)return K.login(null);
 K.login({email:user.email,wait:true});let slot;
 stops.push(onSnapshot(collection(db,'mitglieder'),q=>{const M={};q.forEach(d=>M[d.id]=d.data());const field=(o,k)=>{for(const x in o)if(x.trim().toLowerCase()===k)return String(o[x]).trim();return''};for(const k in M)M[k]={name:field(M[k],'name'),platz:field(M[k],'platz').toUpperCase()};const m=M[user.uid];
  if(!m){if(!q.metadata.fromCache)K.login({email:user.email,denied:true});return}
  for(const k in M){M[k].name=M[k].name||'Ohne Namen';if(!/^[LY]$/.test(M[k].platz))M[k].platz=''}people=M;
  // „L“ und „Y“ sind nur die zwei Plätze in der Anzeige. Neue Konten brauchen kein Feld platz.
  const s=m.platz||'L';K.login({email:user.email,slot:s,name:m.name,neu:!m.platz});if(!slot){slot=s;start(user,slot)}else relink()
 },e=>K.login(e.code==='permission-denied'?{email:user.email,denied:true}:{email:user.email,error:e.code})))});

const FALSE='E-Mail oder Passwort stimmt nicht.';const TEXT={'auth/wrong-password':FALSE,'auth/user-not-found':FALSE,'auth/invalid-credential':FALSE,'auth/invalid-email':'Diese E-Mail-Adresse ist ungültig.','auth/too-many-requests':'Zu viele Versuche. Warte ein paar Minuten.','auth/network-request-failed':'Keine Internetverbindung.'};
const say=e=>{throw new Error(TEXT[e.code]||'Das hat nicht geklappt ('+(e.code||e.message)+').')};
const point=(uid,an)=>setDoc(doc(db,'links/'+uid),{an}).catch(e=>K.status('Das hat nicht geklappt ('+e.code+').'));
K.cloud={ask:uid=>point(me,uid),decline:uid=>point(uid,''),cut(){const p=link.von?.includes(link.an)&&link.an;point(me,'');if(p)point(p,'')},
 signIn:(m,p)=>signInWithEmailAndPassword(auth,m.trim(),p).catch(say),reset:m=>sendPasswordResetEmail(auth,m.trim()).catch(say),
 // Beim Abmelden bleiben keine persönlichen Daten auf dem Gerät. Erst müssen alle Änderungen hochgeladen sein.
 async signOut(){record();send();await Promise.race([waitForPendingWrites(db),new Promise((_,n)=>setTimeout(()=>n(new Error('Es sind noch Änderungen nicht hochgeladen. Versuch es mit Internet noch einmal.')),6000))]);stop();await signOut(auth);await terminate(db);await clearIndexedDbPersistence(db).catch(()=>{});K.wipe();location.reload()}};
}
