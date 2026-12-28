// Gezeichnete Schüsseln: jede Komponente ist ein Stück, das mit der Portion wächst
const box=(a,b,c)=>`<rect x="-14" y="-11" width="28" height="25" rx="6" fill="${a}"/><rect x="-14" y="-13" width="28" height="22" rx="6" fill="${b}"/><path d="M-9-9h10" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
const ball=(r,a,b,c)=>`<circle r="${r}" fill="${a}"/><circle r="${r*.8}" cx="${-r*.08}" cy="${-r*.12}" fill="${b}"/><circle r="${r*.25}" cx="${-r*.35}" cy="${-r*.4}" fill="${c}"/>`;
const wave=(a,b,w)=>`<path d="M-34 4q12-18 24-2t24-2 20-4" stroke="${a}" stroke-width="${w+3}" fill="none" stroke-linecap="round"/><path d="M-34 3q12-18 24-2t24-2 20-4" stroke="${b}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const flor=(a,b,c)=>`<path d="M-5 4h10l3 17h-15z" fill="${c}"/><g fill="${a}"><circle cx="-11" cy="2" r="11"/><circle cx="11" cy="2" r="11"/><circle cy="-8" r="13"/></g><g fill="${b}"><circle cx="-12" cy="-2" r="8"/><circle cx="9" cy="-2" r="8"/><circle cx="-1" cy="-12" r="9"/></g>`;
const slice=(a,b,c)=>`<circle r="15" fill="${a}"/><circle r="12.5" fill="${b}"/><circle r="5" fill="${c}"/>`;
const P={
 strip:'<path d="M-20-5q18-9 40 0l-3 11q-18-7-36 1z" fill="#8f4a17"/><path d="M-19-6q18-9 38 0l-2 7q-17-7-35 0z" fill="#d38437"/><path d="M-8-9l3 7M4-9l2 7" stroke="#7a3a10" stroke-width="2"/>',
 chunk:box('#b06f2c','#eec080','#a8601f'),tofu:box('#c89a4c','#f8e3b0','#d9a441'),cube:box('#c08a1e','#f5cb5c','#b87716'),sweet:box('#c4520c','#f98b35','#ffc08a'),beetc:box('#6e0f38','#b3225f','#e2719c'),
 mincep:'<path d="M-13 0q0-11 9-10 13-3 16 7 0 12-12 12-13 1-13-9z" fill="#6b3415"/><path d="M-11-2q1-8 8-7 10-2 12 5-1 8-9 8-10 0-11-6z" fill="#9c5526"/>',
 feta:'<path d="M-9-6l14-2 6 9-10 8-11-4z" fill="#d9d4c4"/><path d="M-9-8l14-2 6 8-10 7-11-3z" fill="#fffdf4"/>',
 seed:'<ellipse rx="8" ry="4.5" fill="#3f6b2a"/><ellipse rx="6.5" ry="3" cy="-1" fill="#8db25a"/>',
 ricep:'<ellipse rx="8" ry="2.8" fill="#fffaf0"/>',grainp:ball(4.5,'#b98a45','#ecca8c','#fff3d6'),cornp:ball(6,'#d99a10','#ffd34d','#fff2b8'),lentp:ball(6,'#5a3a1e','#8f6538','#c79c68'),
 beanp:'<path d="M-12 0q0-9 12-8t12 7-9 7-15-6z" fill="#4e7d2c"/><path d="M-10-1q1-7 10-6t10 5-8 5-12-4z" fill="#a4cf63"/>',peap:ball(9,'#a9803d','#f0d494','#fffbe8'),
 broc:flor('#1f6b34','#4ba04c','#a9cc6b'),flow:flor('#d8c594','#fdf6df','#cfdc9c'),sprp:ball(13,'#3e7a2a','#8fc257','#d9efb0'),
 leaf:'<path d="M-26 0q8-22 28-16 22 4 26 16-8 18-27 15-20 2-27-15z" fill="#62ad3e"/><path d="M-20 0h40M-6 0l8-9M2 0l9 8" stroke="#d4efaa" stroke-width="2.5" fill="none"/>',
 spi:'<path d="M-17 0q15-17 34 0-18 15-34 0z" fill="#2f7a35"/><path d="M-11 0h20" stroke="#8cc56b" stroke-width="2"/>',
 cuc:slice('#2f7d3b','#d9f0b4','#bfe08d'),zuc:slice('#3f8a34','#eef6c4','#d5e59a'),rad:slice('#d32356','#fff4f6','#fbd9e2'),
 tom:'<circle r="14" fill="#c4230f"/><circle r="11" fill="#f4573a"/><path d="M-6-3q3-5 5 0t-5 0zM2 3q4-5 6 0t-6 0z" fill="#ffd08a"/>',
 pep:'<path d="M-18 4q18-22 36-2" stroke="#d42a16" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-15 0q15-16 30-3" stroke="#ff7a5c" stroke-width="2" fill="none"/>',
 oni:'<circle r="11" fill="none" stroke="#a63a86" stroke-width="3"/><circle r="6" fill="none" stroke="#e6a9d6" stroke-width="2.5"/>',
 car:slice('#d9620f','#ff9a3c','#ffc27a'),stick:'<rect x="-22" y="-6" width="44" height="12" rx="4" fill="#d9620f"/><rect x="-22" y="-7" width="44" height="8" rx="4" fill="#ff9a3c"/>',
 pstick:'<rect x="-20" y="-6" width="40" height="12" rx="6" fill="#b71f10"/><rect x="-20" y="-7" width="40" height="8" rx="4" fill="#ee4a30"/>',
 mushp:'<path d="M-15 0q0-14 15-14t15 14q-6 4-10 2v11h-10v-11q-5 2-10-2z" fill="#8a6a4a"/><path d="M-12-1q1-10 12-10t12 10q-5 2-9 1v11h-6v-11q-5 1-9-1z" fill="#f0e0c8"/>',
 pasta:wave('#b9822a','#f2cd74',7),lpasta:wave('#c9651f','#f7a35b',7),zoo:wave('#4a8a35','#b5d978',6),slawp:wave('#5c1f5e','#a34fa0',4),slawg:wave('#8aa84f','#dcedb0',4),kra:wave('#b5a35a','#f3e9b4',4),
 avop:'<path d="M-20 4q4-20 22-18 18 2 18 16-6-8-18-8-14 0-22 10z" fill="#3c6b25"/><path d="M-17 2q5-15 19-14 14 2 15 12-7-6-16-6-11 0-18 8z" fill="#cfe38a"/>',
 eggp:'<ellipse rx="23" ry="18" fill="#dcd6c8"/><ellipse rx="22" ry="17" cy="-1.5" fill="#fff"/><circle r="9" cy="-1" fill="#f3a712"/><circle r="3" cx="-3" cy="-4" fill="#ffd873"/>',
 breadp:'<path d="M-24-14q24-12 48 0v26q-24 6-48 0z" fill="#7a4518"/><path d="M-20-12q20-9 40 0v20q-20 5-40 0z" fill="#d59a55"/><g fill="#f0c78c"><circle cx="-9" cy="-4" r="2.5"/><circle cx="6" cy="1" r="2"/><circle cx="10" cy="-8" r="2"/></g>',
 hamp:'<path d="M-22 0q0-14 20-14t24 12-20 14-24-12z" fill="#d97a85"/><path d="M-19-1q1-11 17-11t20 10-17 10-20-9z" fill="#fbc0c4"/><path d="M-8-6q8 6 18 0" stroke="#fff" stroke-width="2" fill="none"/>',
 blu:ball(12,'#27306e','#4c5cb0','#a9b5ee'),ras:'<g fill="#b01742"><circle cx="-6" cy="4" r="6"/><circle cx="6" cy="4" r="6"/><circle cy="9" r="6"/></g><g fill="#ea4b78"><circle cx="-5" cy="-4" r="6"/><circle cx="5" cy="-4" r="6"/><circle cy="2" r="6"/></g>',che:ball(13,'#5e0a22','#a3163f','#f08aa5'),
 oatp:'<ellipse rx="10" ry="7" fill="#c49a5c"/><ellipse rx="8" ry="5" cy="-1" fill="#f0d8a8"/><path d="M-5-1h10" stroke="#c49a5c" stroke-width="1.5"/>',
 banp:slice('#d9b44a','#fff0b8','#e8cf7c'),app:'<path d="M-20 2q18-26 40 0-20 13-40 0z" fill="#c22f2a"/><path d="M-17 2q16-19 34 0-17 9-34 0z" fill="#fff6d2"/>',
 scr:'<path d="M-18 0q2-14 14-11 14-7 20 4 6 12-8 15-20 5-26-8z" fill="#dc9c18"/><path d="M-15-2q3-10 12-8 12-5 16 3 4 9-7 11-16 3-21-6z" fill="#ffd657"/>',
 olive:'<circle r="8" fill="#2c2330"/><circle r="3" fill="#8a7a52"/>',swirl:'<path d="M-24 6q10-20 28-12 14 8 2 16" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" opacity=".9"/>',chs:box('#c9a24a','#fbeab0','#fff8dd')};
// Name: [Grundfarbe, Formen, Dichte, Flächenfaktor]
const ART={strip:['#8f4a17',['strip'],17],chunk:['#a8601f',['chunk'],13],tofu:['#c08a3a',['tofu'],13],cube:['#b87716',['cube'],14],sweet:['#c4520c',['sweet'],14],mince:['#7a3d18',['mincep'],20],
 salad:['#3f8a2f',['leaf','cuc','leaf','tom','pep','leaf','cuc','tom','oni'],13,.55],curry:['#e08a12',['spi','car','spi'],10,.55],red:['#c8371c',['tom','pep','spi','zuc'],8,.6],green:['#25632c',['spi','spi','leaf'],15,.7],broc:['#1f6b34',['broc'],11],white:['#d8c594',['flow'],11,.8],
 rice:['#eadbb6',['ricep'],60],grain:['#c99a52',['grainp'],55],corn:['#f0b92c',['cornp'],22,.8],lentil:['#6e4a27',['lentp'],40],bean:['#6b9a3f',['beanp'],22],pea:['#c49a50',['peap'],22],noodle:['#d9a240',['pasta'],13],zoodle:['#7fb04c',['zoo'],14,.7],
 cabbage:['#6d2a70',['slawp','slawp','stick','slawg'],13,.6],roast:['#b8481c',['stick','pstick','zuc','tom'],12,.7],beet:['#7d1642',['beetc','spi','beetc'],13,.7],mush:['#9c7a55',['mushp','mushp','spi'],12,.7],sprout:['#3e7a2a',['sprp'],14],kraut:['#d6c67e',['kra'],15,.6],beans:['#2f6e35',['spi','tom','spi'],13,.7],cuke:['#8cc26a',['cuc','cuc','rad'],14,.6],tomato:['#c4230f',['tom'],14],
 egg:['#7a9c4c',['eggp'],5],bread:['#8a5220',['breadp'],5],ham:['#d97a85',['hamp'],8],scramble:['#e0a21c',['scr'],13],cream:['#f4f1ea',['swirl'],3,.7],smooth:['#7dbb4e',['swirl'],2,.8],choc:['#5a3220',['swirl'],2,.8],oats:['#d3ac6c',['oatp'],28],berry:['#7a1f55',['blu','ras','blu'],16,.8],cherry:['#6e0f2c',['che'],16],banana:['#efcf72',['banp'],14],apple:['#e6c26a',['app'],10],cheese:['#e6c566',['chs'],13],avo:['#6c8f37',['avop'],8]};
const SCATTER={feta:'feta',seed:'seed'};
const COLS=[['#2456c9','#fff'],['#f6b81a','#2a1230'],['#c9341a','#fff'],['#0b6b66','#fff'],['#ffb0c0','#2a1230'],['#5c2a70','#fff'],['#cbdc58','#2a1230'],['#a5d3f2','#2a1230'],['#f58f35','#2a1230']];
RECIPES.forEach((r,i)=>{[r.col,r.ink]=COLS[r.id==='linsen-curry'?1:r.id==='gyros-bowl'?0:(i*4+2)%9]});
function bowl(r,f){let s=r.id.length*131+7;const R=()=>(s=(s*16807)%2147483647)/2147483647;
 const spec=c=>(c.i.kicher||c.i.wbohnen)&&c.art==='bean'?ART.pea:c.i.blinsen?ART.lentil:ART[c.art];
 const main=r.comps.filter(c=>ART[c.art]),wt=c=>Math.max(r.meal==='H'?26:12,cooked(c,f)*(spec(c)[3]||1)),tot=main.reduce((a,c)=>a+wt(c),0);let a=-2.2,o='';
 const put=(k,x,y,z=1)=>`<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(R()*360)|0}) scale(${z})">${P[k]}</g>`;
 for(const c of main){const[col,mix,den]=spec(c),w=Math.min(6.28,wt(c)/tot*Math.PI*2),b=a+w,p=(q,d)=>`${(200+Math.cos(q)*d).toFixed(1)} ${(200+Math.sin(q)*d).toFixed(1)}`;
  o+=`<path d="M200 200L${p(a,175)}A175 175 0 ${w>Math.PI?1:0} 1 ${p(b,175)}z" fill="${col}"/>`;const n=Math.max(2,Math.round(den*w)),pad=Math.min(.12,w/5),k=c.i.lnudeln?['lpasta']:mix;
  for(let i=0;i<n;i++){const q=a+pad+(w-2*pad)*((i*.618+.3)%1),d=36+Math.sqrt((i+.5)/n)*118;o+=put(k[i%k.length],200+Math.cos(q)*d,200+Math.sin(q)*d,1.1)}a=b}
 if(r.comps.some(c=>c.art==='dip'))o+='<circle cx="203" cy="205" r="43" fill="#0003"/><circle cx="200" cy="200" r="42" fill="#dfe9dc"/><circle cx="200" cy="198" r="38" fill="#fbfdf8"/><path d="M177 200q8-22 27-18 20 5 12 21-8 12-21 5" fill="none" stroke="#cfdccb" stroke-width="5" stroke-linecap="round"/><path d="M190 186l5 3M212 206l5-3M186 214l5 2" stroke="#5aa63a" stroke-width="3" stroke-linecap="round"/>';
 for(const c of r.comps)if(SCATTER[c.art])for(let i=0,n=Math.max(3,Math.round((c.art==='seed'?16:10)*f[c.id]));i<n;i++){const q=i*2.4+.4,d=58+R()*92;o+=put(c.i.oliven&&i%3===0?'olive':SCATTER[c.art],200+Math.cos(q)*d,200+Math.sin(q)*d)}
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><defs><clipPath id="b"><circle cx="200" cy="200" r="168"/></clipPath></defs><circle cx="207" cy="210" r="186" fill="#0003"/><circle cx="200" cy="200" r="188" fill="#fff"/><circle cx="200" cy="200" r="174" fill="#e6dfe6"/><g clip-path="url(#b)">${o}</g></svg>`}
const pic=(r,f)=>'data:image/svg+xml,'+encodeURIComponent(bowl(r,f));
