// Tagebuch, Suche, Scanner (simulierte Kamera), eigene Rezepte. Open Food Facts wird nachgestellt.
const{chromium}=require('playwright'),http=require('http'),fs=require('fs'),os=require('os'),path=require('path'),assert=require('assert');
const D=path.join(__dirname,'..'),SHOT=process.env.SHOTS,T={html:'text/html',js:'text/javascript',wasm:'application/wasm',woff2:'font/woff2',png:'image/png'};
const ok=(n,c)=>{assert(c,n);console.log('ok  '+n)};
// EAN-13 zeichnen und als Kamerabild (y4m) ablegen
const L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'],PAR=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];
const inv=s=>[...s].map(x=>1-x).join(''),bars=c=>'101'+[...c.slice(1,7)].map((d,i)=>PAR[c[0]][i]==='L'?L[d]:[...inv(L[d])].reverse().join('')).join('')+'01010'+[...c.slice(7)].map(d=>inv(L[d])).join('')+'101';
const CODE='4008400404127',W=640,H=480,b=bars(CODE),Y=Buffer.alloc(W*H,235);for(let y=170;y<310;y++)for(let i=0;i<95;i++)if(b[i]==='1')Y.fill(16,y*W+130+i*4,y*W+134+i*4);
const cam=path.join(os.tmpdir(),'barcode.y4m');const F=Buffer.concat([Buffer.from('FRAME\n'),Y,Buffer.alloc(W*H/2,128)]);fs.writeFileSync(cam,Buffer.concat([Buffer.from(`YUV4MPEG2 W${W} H${H} F10:1 Ip A1:1 C420\n`),F,F,F]));
const P={code:CODE,product_name_de:'Testcreme <b>x</b>',brands:'Marke',serving_quantity:'15',allergens_tags:['en:milk','en:nuts'],ingredients_text_de:'Zucker, Haselnüsse 13%',nutriments:{'energy-kcal_100g':538,proteins_100g:6.3,carbohydrates_100g:57.5,fat_100g:30.9}};
(async()=>{
 const srv=http.createServer((q,r)=>{let f=q.url.split('?')[0];if(f==='/')f='/index.html';if(f==='/config.js'){r.setHeader('content-type',T.js);return r.end('window.FIREBASE=null')}fs.readFile(path.join(D,f),(e,x)=>{if(e){r.statusCode=404;return r.end()}r.setHeader('content-type',T[f.split('.').pop()]||'text/plain');r.end(x)})}).listen(5066);
 const br=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-video-capture='+cam]}),errs=[];
 try{
 const c=await br.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block',permissions:['camera'],deviceScaleFactor:SHOT?2:1}),p=await c.newPage();p.setDefaultTimeout(9000);p.on('pageerror',e=>errs.push(e.message));
 let mode='ok';await p.route('https://world.openfoodfacts.org/**',r=>{if(mode==='503')return r.fulfill({status:503,body:'x'});const u=r.request().url();if(u.includes('search.pl'))return r.fulfill({json:{products:[P]}});return u.includes(CODE)?r.fulfill({json:{status:1,product:P}}):r.fulfill({status:404,json:{status:0}})});
 const shot=async n=>{const w=await p.evaluate(()=>[document.documentElement.scrollWidth,document.querySelector('#dlg').scrollWidth-document.querySelector('#dlg').clientWidth]);ok('kein Überlauf: '+n+' '+w,w[0]<=390&&w[1]<=0);if(SHOT)await p.screenshot({path:SHOT+'/n-'+n+'.png'})};
 const st=()=>p.evaluate(()=>JSON.parse(JSON.stringify(Kueche.state))),ents=async()=>Object.values((await st()).diary).flatMap(d=>Object.values(d)),go=v=>p.evaluate(v=>location.hash=v,v);
 await p.goto('http://localhost:5066/');ok('70 Rezepte',await p.locator('.card').count()===70);await shot('start');
 await go('tagebuch');await p.waitForSelector('.budget');ok('ohne Bedarf wird auf den Rechner verwiesen',await p.locator('.budget [data-go=bedarf]').count()===1);
 await p.tap('.budget [data-go=bedarf]');for(const[k,v]of[['w','80'],['h','180'],['a','30']])await p.fill('#c-'+k,v);await p.selectOption('#c-s','m');await go('tagebuch');await p.waitForFunction(()=>/noch übrig/.test(document.querySelector('.budget')?.innerText));
 const left=()=>p.evaluate(()=>+document.querySelector('.budget .n').textContent.replace(/\D/g,''));const goal=await left();
 await p.tap('[data-add=F]');await p.fill('#d-q','banane');await p.locator('#d-list button').first().tap();await p.fill('#d-g','120');await p.tap('#d-ok');
 let e=(await ents())[0];ok('Lebensmittel eingetragen: '+e.n+' '+e.k,e.g===120&&e.m==='F'&&e.k>95&&e.k<120);ok('Rest-kcal sinken',await left()===goal-e.k);
 await p.tap('[data-add=S]');await p.waitForSelector('#d-list button');ok('zuletzt Gegessenes wird angeboten',/Banane/.test(await p.innerText('#d-list')));await shot('suche');
 await p.tap('#d-quick');await p.tap('#d-ok');ok('leere kcal werden abgelehnt',/Zahl/.test(await p.innerText('#d-e')));await p.fill('#d-k','300');await p.tap('#d-ok');ok('Schnelleintrag',(await ents()).some(e=>e.k===300));
 await p.tap('[data-add=A]');await p.tap('#d-scan');await p.waitForSelector('#d-g');ok('Kamera erkennt den Barcode, Haselnuss-Warnung erscheint',/Enthält Haselnuss/.test(await p.innerText('#dlg')));ok('Produktname wird nicht als HTML gelesen',await p.locator('#dlg h2 b').count()===0);await shot('produkt');
 await p.fill('#d-g','20');await p.tap('#d-ok');ok('gescanntes Produkt eingetragen',(await ents()).some(e=>e.k===108));
 await p.tap('[data-add=A]');await p.fill('#d-q','testcreme');await p.tap('#d-off');await p.waitForSelector('#d-on [data-i]');await p.locator('#d-on [data-i]').first().tap();await p.waitForSelector('#d-g');ok('Online-Suche',1);await p.tap('#d-back');
 mode='503';await p.fill('#d-q','irgendwas');await p.tap('#d-off');await p.waitForFunction(()=>/antwortet gerade nicht/.test(document.querySelector('#d-on').innerText));ok('Ausfall der Online-Suche wird erklärt',1);mode='ok';
 await p.tap('#d-scan');await p.fill('#d-c','4006381333931');await p.locator('#d-f button').tap();await p.tap('#d-mk');await p.fill('#n-n','Mein Riegel');for(const[k,v]of[['k','400'],['p','30'],['c','40'],['f','12,5']])await p.fill('#n-'+k,v);await shot('neu');await p.tap('#d-ok');await p.fill('#d-g','50');await p.tap('#d-ok');ok('unbekanntes Produkt selbst angelegt',(await ents()).some(e=>e.n==='Mein Riegel'&&e.k===200));
 await p.tap('[data-add=S]');await p.tap('#d-scan');await p.fill('#d-c','4006381333931');await p.locator('#d-f button').tap();await p.waitForSelector('#d-g');ok('beim zweiten Scan sofort bekannt',/Mein Riegel/.test(await p.innerText('#dlg h2')));await p.tap('#d-x');
 await p.locator('.ent').first().tap();await p.fill('#d-g','60');await p.tap('#d-ok');ok('Eintrag geändert',(await ents()).some(e=>/Banane/.test(e.n)&&e.g===60));const n=(await ents()).length;await p.locator('.ent').first().tap();await p.tap('#d-del');ok('Eintrag gelöscht',(await ents()).length===n-1);
 await go('r-tajine');await p.tap('#eat');ok('Gegessen-Knopf trägt das Rezept ein',(await ents()).some(e=>e.r==='tajine'));
 await go('neu');await p.fill('#r-n','Test {x} <i>Pfanne');await p.fill('#r-por','2');
 for(const[q,g]of[['hähnchenbrust','400'],['paprika','300']]){await p.tap('#r-add');await p.fill('#d-q',q);await p.locator('#d-list button').first().tap();await p.fill('#d-g',g);await p.tap('#d-ok')}
 await p.fill('#r-steps','1. Hähnchen {braten}\nPaprika dazu');await shot('formular');await p.reload();await p.waitForFunction(()=>document.querySelector('#r-n')?.value.startsWith('Test'));ok('Entwurf übersteht Neuladen',1);
 await p.tap('#r-ok');await p.waitForSelector('#eat');ok('eigenes Rezept gespeichert, kein HTML',await p.locator('h1 i').count()===0&&/Test \{x\} <i>Pfanne/.test(await p.innerText('h1'))&&/\{braten\}/.test(await p.textContent('#steps')));await shot('eigenes');
 await p.tap('#eat');ok('eigenes Rezept im Tagebuch, Portion wie eingegeben',(await ents()).some(e=>e.n.startsWith('Test')&&Math.abs(e.k-349)<=2));await p.tap('#add');await go('einkauf');await p.waitForSelector('[data-got]');ok('eigenes Rezept auf der Einkaufsliste',/Hähnchen/.test(await p.innerText('#app')));
 await go('rezepte');await p.waitForSelector('#f-own');ok('71 Karten',await p.locator('.card').count()===71);await p.tap('#f-own');ok('Filter Eigene',await p.locator('.card').count()===1);
 await go('tagebuch');await p.waitForSelector('.budget');await p.waitForTimeout(3200);await shot('tagebuch');if(SHOT)await p.screenshot({path:SHOT+'/n-tag-voll.png',fullPage:true});
 await p.tap('#prev');ok('Vortag ist leer',await p.locator('.ent').count()===0);
 const id=Object.keys((await st()).recipes)[0];await go('edit-'+id);await p.tap('#r-del');await p.tap('#r-del');await p.waitForSelector('.card');ok('Rezept gelöscht, auch vom Einkauf',!Object.keys((await st()).recipes).length&&!(await st()).cart['e'+id]);
 ok('keine Skriptfehler '+errs.join(),!errs.length);
 }catch(e){const p=br.contexts()[0].pages()[0];console.log((await p.innerText('body')).slice(0,500),errs);await p.screenshot({path:os.tmpdir()+'/fehler.png'});throw e}finally{await br.close();srv.close()}
})().catch(e=>{console.error('FEHLER',e.stack.slice(0,900));process.exit(1)});
