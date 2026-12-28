// key: Name | Bereich | Protein,Kohlenhydrate,Fett,Ballaststoffe je 100 g roh | Gramm je Einheit,Einzahl,Mehrzahl | Merkmale
// Bereiche: G Gemüse & Obst, K Kühlregal, T Tiefkühl, V Vorrat, - nicht einkaufen
// Merkmale: w Weizen, m Milch, s Soja, l Hülsenfrucht, z Zwiebel/Knoblauch, h auf Haselnuss prüfen, a anti-entzündlicher Baustein, x in ml
const FOOD={};
`haehnchen:Hähnchenbrust|K|23.1,0,1.5,0||
pute:Putenbrust|K|24,0,1,0||
putenhack:Putenhack|K|21,0,4,0||
rinderhack:Rinderhack, extra mager (Tatar)|K|21,0,5,0||
steak:Rinderhüftsteak|K|22,0,3.5,0||
schwein:Schweinefilet|K|22,0,2,0||
schinken:Kochschinken, mager|K|20,1,3,0||
aufschnitt:Putenbrust-Aufschnitt|K|21,1.5,1.5,0||
ei:Eier, Größe M|K|12.6,.7,10.5,0|55,Ei,Eier|
eiklar:Eiklar aus der Packung|K|11,.7,.2,0||
tofu:Tofu, fest|K|15,1.5,8.5,1||s
rtofu:Räuchertofu|K|17,1.5,9.5,1||s
tempeh:Tempeh|K|19,3,10,6||s
skyr:Skyr natur|K|11,4,.2,0||m
quark:Magerquark|K|12,4,.3,0||m
hk:Hüttenkäse, leicht|K|12.5,2.5,1.5,0||m
feta:Feta|K|14,1.5,23,0||m
parmesan:Parmesan|K|33,0,29,0||m
mozz:Mozzarella, leicht|K|20,1.5,9,0||m
harzer:Harzer Käse|K|30,0,.5,0||m
milch:Milch, 1,5 % Fett|K|3.4,4.9,1.5,0||mx
gnocchi:Gnocchi|K|4,33,.5,2||w
kartoffel:Kartoffeln, festkochend|G|2,15.6,.1,2.1||
suess:Süßkartoffeln|G|1.6,17,.1,3||a
romana:Romanasalat|G|1.2,1.2,.3,2.1|150,Herz,Herzen|
rucola:Rucola|G|2.6,2.1,.7,1.6||a
gurke:Salatgurke|G|.6,2,.1,.6|400,Stück,Stück|
tomate:Kirschtomaten|G|.9,2.7,.2,1.2||a
paprika:Rote Paprika|G|1,4.7,.3,2.1|160,Stück,Stück|a
zwiebel:Zwiebeln|G|1.1,7.6,.1,1.7|80,Stück,Stück|z
rzwiebel:Rote Zwiebeln|G|1.1,7.6,.1,1.7|80,Stück,Stück|z
fzwiebel:Frühlingszwiebeln|G|1.8,4.5,.3,2.2|20,Stange,Stangen|z
knoblauch:Knoblauch|G|6.4,31,.5,2.1|4,Zehe,Zehen|z
ingwer:Ingwer|G|1.8,15.8,.8,2||a
brokkoli:Brokkoli|G|2.8,4,.4,2.6|500,Kopf,Köpfe|a
blumenkohl:Blumenkohl|G|2.2,2.5,.3,2.5|900,Kopf,Köpfe|a
spinat:Blattspinat, frisch|G|2.9,1.4,.4,2.2||a
moehre:Möhren|G|.9,6.8,.2,2.8|90,Stück,Stück|a
zucchini:Zucchini|G|1.4,2.2,.3,1.1|250,Stück,Stück|
aubergine:Aubergine|G|1,3,.2,2.8|300,Stück,Stück|
champ:Champignons|G|2.7,.7,.3,2||
wkohl:Weißkohl|G|1.3,4.2,.2,3||a
rkohl:Rotkohl|G|1.5,4,.2,2.5||a
pak:Pak Choi|G|1.5,1.2,.2,1|150,Stück,Stück|a
gkohl:Grünkohl, geputzt|G|4,3,.9,4||a
fenchel:Fenchel|G|1.5,2.8,.2,3|250,Knolle,Knollen|a
rosenkohl:Rosenkohl|G|4,4,.4,4||a
kuerbis:Hokkaido-Kürbis|G|1.5,6,.3,2.5||a
bete:Rote Bete, vorgegart|G|1.6,8,.1,2.5||a
lauch:Lauch|G|2,4,.3,2.5|200,Stange,Stangen|z
zschoten:Zuckerschoten|G|3,6,.2,2.6||
gbohnen:Grüne Bohnen|G|2,4,.2,3||
sprossen:Mungbohnensprossen|G|3,3,.2,1.8||l
radies:Radieschen|G|.8,2,.1,1.5||
zitrone:Zitronensaft|G|.4,6.5,.2,.3|40,Zitrone,Zitronen|x
limette:Limettensaft|G|.4,7,.1,.3|30,Limette,Limetten|x
apfel:Apfel|G|.3,11.5,.2,2.3|180,Stück,Stück|
orange:Orange|G|.9,8.5,.2,2.3|180,Stück,Stück|a
banane:Banane|G|1.1,20,.3,2.2|120,Stück,Stück|
avocado:Avocado|G|2,1,15,6|150,Stück,Stück|a
beeren:Beerenmischung|T|1,6,.4,4||a
heidel:Heidelbeeren|T|.7,9,.5,3||a
himbeer:Himbeeren|T|1.2,4.8,.5,6.5||a
kirsch:Kirschen, entsteint|T|1,10.5,.3,1.5||a
edamame:Edamame, ohne Schote|T|11,5,5,5||sla
erbsen:Erbsen|T|5.5,10,.5,5||l
linsen:Rote Linsen, trocken|V|24,50,2.2,11||la
blinsen:Braune Linsen aus der Dose, abgetropft|V|8,13,.5,6|240,Dose,Dosen|la
kicher:Kichererbsen aus der Dose, abgetropft|V|7.5,15,2.2,6|240,Dose,Dosen|la
kidney:Kidneybohnen aus der Dose, abgetropft|V|8,14,.6,7|240,Dose,Dosen|l
sbohnen:Schwarze Bohnen aus der Dose, abgetropft|V|8,14,.5,8|240,Dose,Dosen|la
wbohnen:Weiße Bohnen aus der Dose, abgetropft|V|7,13,.5,6.5|240,Dose,Dosen|la
soja:Sojaschnetzel, fein, trocken|V|50,14,2,18||sl
reis:Naturreis, trocken|V|8,73,2.6,3.2||a
basmati:Basmatireis, trocken|V|8,78,.6,1.4||
quinoa:Quinoa, trocken|V|13.5,58,6,7||a
buchweizen:Buchweizen, trocken|V|12,68,2.5,4||a
polenta:Polenta (Minutengrieß)|V|8.5,73,1.2,4||
bulgur:Bulgur, trocken|V|12,64,1.5,12||w
couscous:Vollkorn-Couscous, trocken|V|12.5,65,1.5,7||w
nudeln:Vollkornnudeln, trocken|V|13.5,61,2.5,9||w
lnudeln:Rote-Linsen-Nudeln, trocken|V|25,50,1.8,9||la
rnudeln:Reisnudeln, trocken|V|7,80,.6,1.6||
hafer:Zarte Haferflocken|V|13.5,58.7,7,10||ha
rbrot:Roggenvollkornbrot|V|6,39,1.2,8|50,Scheibe,Scheiben|h
knaecke:Roggen-Knäckebrot|V|9.5,63,1.5,15|10,Scheibe,Scheiben|h
wrap:Vollkorn-Wraps|V|8.5,45,6,6|62,Wrap,Wraps|w
toast:Vollkorntoast|V|9,40,3.5,7|30,Scheibe,Scheiben|wh
mais:Mais aus der Dose, abgetropft|V|3,15,1.5,2.5||
passata:Passierte Tomaten|V|1.4,5,.2,1.4||a
dosentom:Gehackte Tomaten aus der Dose|V|1.2,4,.2,1|400,Dose,Dosen|a
tmark:Tomatenmark|V|4.3,15,.5,4|15,EL,EL|
kokos:Kokosmilch, fettreduziert|V|.9,2,6,0||x
ajvar:Ajvar, mild|V|1.2,7,4,3||z
oliven:Schwarze Oliven, entsteint|V|1,1,16,3||a
tamari:Tamari-Sojasauce (weizenfrei)|V|10,5,0,0|15,EL,EL|sx
miso:Helle Misopaste|V|12,22,6,5|18,EL,EL|s
curryp:Rote Currypaste, vegan (ohne Garnelen)|V|2.5,10,6,4|15,EL,EL|z
senf:Senf|V|6,5,5,4|5,TL,TL|
tahin:Tahin (Sesammus)|V|20,6,58,8|15,EL,EL|h
oel:Natives Olivenöl|V|0,0,99.9,0|4.5,TL,TL|a
sesamoel:Geröstetes Sesamöl|V|0,0,99.9,0|4.5,TL,TL|
lein:Leinsamen, geschrotet|V|20,3,38,27|8,EL,EL|ha
chia:Chiasamen|V|18,4,31,34|10,EL,EL|ha
hanf:Hanfsamen, geschält|V|31,5,49,4|10,EL,EL|ha
kkerne:Kürbiskerne|V|30,6,48,7|10,EL,EL|ha
sesam:Sesam|V|20,5,52,11|3,TL,TL|h
pulver:Proteinpulver Vanille (Molke)|V|78,6,5,1||mh
kakao:Backkakao, ungesüßt|V|20,11,21,30|5,TL,TL|h
sdrink:Sojadrink, ungesüßt|V|3.3,.5,1.8,.5||sx
gkraut:Sauerkraut|V|1.5,1.5,.3,2.8||
wasser:Wasser|-|0,0,0,0||x`.split('\n').forEach(l=>{const i=l.indexOf(':'),[n,cat,m,u,f]=l.slice(i+1).split('|'),q=u?u.split(','):0;FOOD[l.slice(0,i)]={n,cat,m:m.split(',').map(Number),u:q&&[+q[0],q[1],q[2]],f:f||''}});
