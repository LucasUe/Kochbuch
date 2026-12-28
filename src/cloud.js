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
// Nur geänderte Felder schreiben, damit ihr euch beim gleichzeitigen Abhaken nicht überschreibt
function diff(a,b){const o={};for(const k in b){if(isMap(b[k])&&isMap(a[k])){const d=diff(a[k],b[k]);if(d)o[k]=d}else if(!same(a[k],b[k]))o[k]=b[k]}for(const k in a)if(!(k in b))o[k]=deleteField();return Object.keys(o).length?o:null}
const copy=x=>JSON.parse(JSON.stringify(x)),on=o=>Object.fromEntries(Object.entries(o||{}).filter(e=>e[1]));

let mySlot='',parts=[],stops=[],timer,me=null,days={},ready=false,cut='',fresh=false;
const fail=e=>K.status('Speichern hat nicht geklappt: '+e.code);
// Was noch nie hochgeladen wurde (S.pend), bleibt beim ersten Abgleich erhalten. Beim allerersten Login bleibt alles vom Gerät.
const merge=(local,remote)=>{const o={...remote};for(const k in local||{})if(!(k in o)&&(fresh||K.state.pend[k]))o[k]=local[k];return o};
const flush=()=>{clearTimeout(timer);timer=0;if(!me)return;const S=K.state;
 if(parts.find(p=>p.calc)?.base)K.goals(mySlot); // erst wenn die eigene Berechnung geladen ist
 for(const d in S.diary)if(days[d]||(ready&&d>=cut)){const now=copy(S.diary[d]),x=diff(days[d]||{},now);if(x){days[d]=now;setDoc(doc(db,'privat/'+me+'/tage/'+d),{d,e:x},{merge:true}).catch(fail);for(const k in now)delete S.pend[k]}}
for(const p of parts)if(p.base){const now=copy(p.get(K.state)),d=diff(p.base,now);if(d){p.base=now;setDoc(p.ref,d,{merge:true}).catch(fail);if(p.map)for(const k in S[p.map])delete S.pend[k]}}};
K.onSave=()=>{if(me){clearTimeout(timer);timer=setTimeout(flush,350)}};
addEventListener('pagehide',flush);document.addEventListener('visibilitychange',()=>document.hidden&&flush());

const cutoff=()=>{const d=new Date;d.setDate(d.getDate()-40);return d.toISOString().slice(0,10)};
const setDay=(d,remote,first)=>{const S=K.state;days[d]=copy(remote);S.diary[d]=first?merge(S.diary[d],remote):remote};
function start(user,slot){me=user.uid;mySlot=slot;if(K.state.sync&&K.state.sync!==me)K.wipe();fresh=K.state.sync!==me;cut=cutoff();
 if(!fresh)for(const d in K.state.diary)if(d<cut)delete K.state.diary[d];
 stops.push(onSnapshot(query(collection(db,'privat/'+me+'/tage'),where('d','>=',cut)),q=>{if(!ready&&q.metadata.fromCache&&q.empty)return;
  if(ready)flush();const S=K.state,was=copy(S.diary),R={};q.forEach(x=>R[x.id]=x.data().e||{});
  for(const d of new Set([...Object.keys(R),...Object.keys(S.diary).filter(d=>d>=cut)]))setDay(d,R[d]||{},!ready);ready=true;if(fresh){S.sync=me}
  flush();if(!same(was,K.state.diary))K.changed();else K.keep()},fail));
 K.needDay=d=>{if(!ready||d>=cut||days[d])return;days[d]={};let one=false;stops.push(onSnapshot(doc(db,'privat/'+me+'/tage/'+d),s=>{if(!s.exists()&&s.metadata.fromCache)return;if(one)flush();const was=copy(K.state.diary[d]||{});setDay(d,s.data()?.e||{},!one);one=true;if(!same(was,K.state.diary[d]))K.changed()},fail))};
 // Gemeinsam: Rezepte und kcal-Ziele (jeder schreibt nur seines). Alles andere gehört zum eigenen Konto.
 parts=[{ref:doc(db,'privat/'+me+'/listen/einkauf'),get:S=>({cart:S.cart,got:on(S.got)}),set:(S,d)=>{S.cart=d.cart||{};S.got=d.got||{}}},
  {ref:doc(db,'haushalt/ziele'),seed:d=>({kcal:{[slot]:d.kcal?.[slot]||{}}}),get:S=>({kcal:{[slot]:S.kcal[slot]}}),view:S=>S.kcal,set:(S,d)=>{for(const p of'LY')S.kcal[p]={...S.kcal[p],...d.kcal?.[p]}}},
  {ref:doc(db,'privat/'+me),calc:1,get:S=>({fav:on(S.fav),calc:S.calc[slot]}),set:(S,d)=>{S.fav=d.fav||{};S.calc[slot]=d.calc||{}}},
  {ref:doc(db,'haushalt/rezepte'),map:'recipes',get:S=>({r:S.recipes}),set:(S,d,first)=>{S.recipes=first?merge(S.recipes,d.r||{}):d.r||{}}},
  {ref:doc(db,'privat/'+me+'/listen/lebensmittel'),map:'foods',get:S=>({f:S.foods}),set:(S,d,first)=>{S.foods=first?merge(S.foods,d.f||{}):d.f||{}}}];
 for(const p of parts)stops.push(onSnapshot(p.ref,s=>{
  if(!s.exists()){if(!s.metadata.fromCache&&!p.base){p.base={};flush()}return} // erster Login: Stand dieses Geräts hochladen
  const first=!p.base;if(p.base)flush();const seen=p.view||p.get,shown=copy(seen(K.state));p.set(K.state,s.data(),first);const now=copy(p.get(K.state));
  if(first&&(p.map||p.seed)){p.base=p.seed?copy(p.seed(s.data())):{[p.map[0]]:copy(s.data()[p.map[0]]||{})};flush()}p.base=now;if(p.calc||p.seed)K.onSave();
  if(!same(shown,seen(K.state)))K.changed() // neu zeichnen nur, wenn sich gegenüber der Anzeige etwas geändert hat
 },e=>K.status('Keine Verbindung zu euren Daten: '+e.code)))}

const stop=()=>{stops.forEach(f=>f());stops=[];parts=[];me=null;days={};ready=false;K.needDay=null};
onAuthStateChanged(auth,user=>{stop();if(!user)return K.login(null);
 K.login({email:user.email,wait:true});let slot;
 stops.push(onSnapshot(collection(db,'mitglieder'),q=>{const M={};q.forEach(d=>M[d.id]=d.data());const field=(o,k)=>{for(const x in o)if(x.trim().toLowerCase()===k)return String(o[x]).trim();return''};for(const k in M)M[k]={name:field(M[k],'name'),platz:field(M[k],'platz').toUpperCase()};const m=M[user.uid];
  if(!m){if(!q.metadata.fromCache)K.login({email:user.email,denied:true});return}
  const names={};for(const x of Object.values(M))if(x.platz==='L'||x.platz==='Y')names[x.platz]=String(x.name||'');
  K.login({email:user.email,slot:m.platz,names});if(!slot){slot=m.platz;start(user,slot)}
 },e=>K.login(e.code==='permission-denied'?{email:user.email,denied:true}:{email:user.email,error:e.code})))});

const FALSE='E-Mail oder Passwort stimmt nicht.';const TEXT={'auth/wrong-password':FALSE,'auth/user-not-found':FALSE,'auth/invalid-credential':FALSE,'auth/invalid-email':'Diese E-Mail-Adresse ist ungültig.','auth/too-many-requests':'Zu viele Versuche. Warte ein paar Minuten.','auth/network-request-failed':'Keine Internetverbindung.'};
const say=e=>{throw new Error(TEXT[e.code]||'Das hat nicht geklappt ('+(e.code||e.message)+').')};
K.cloud={signIn:(m,p)=>signInWithEmailAndPassword(auth,m.trim(),p).catch(say),reset:m=>sendPasswordResetEmail(auth,m.trim()).catch(say),
 // Beim Abmelden bleiben keine persönlichen Daten auf dem Gerät. Erst müssen alle Änderungen hochgeladen sein.
 async signOut(){flush();await Promise.race([waitForPendingWrites(db),new Promise((_,n)=>setTimeout(()=>n(new Error('Es sind noch Änderungen nicht hochgeladen. Versuch es mit Internet noch einmal.')),6000))]);stop();await signOut(auth);await terminate(db);await clearIndexedDbPersistence(db).catch(()=>{});K.wipe();location.reload()}};
}
