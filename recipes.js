// Komponente: 'id;Name;Rolle;Bild;Gewicht fertig/roh;zutat g,zutat g' (Gramm je Person)
// Rollen: p Protein, c Beilage, v Gemüse, s Sauce/Topf, f Fett/Topping -> steuert, wie stark sie mit den kcal wächst
// Schritt: 'Titel|Text|aktive Min.|Min. nebenbei|was nebenbei läuft|erst nach Schritt Nr.'
// {zutat} = Gesamtmenge, {komponente.zutat} = Menge dieser Komponente. Der letzte Schritt wartet auf alles.
const RECIPES=[];
const R=(id,name,lead,meal,ai,prot,carb,comps,spice,steps)=>RECIPES.push({id,name,lead,meal,diet:ai?['ai','hp']:['hp'],prot,carb,spice:spice.split(', '),
 comps:comps.map(s=>{const[id,n,role,art,out,i]=s.split(';');return{id,n,role,art,out:+out,i:Object.fromEntries(i.split(',').map(x=>{const[k,g]=x.trim().split(' ');return[k,+g]}))}}),
 steps:steps.map(s=>{const[h,t,a,p,l,w]=s.split('|');return{h,t,a:+a,p:+p||0,l:l||'',w:+w||0}})});

/* ===== Hauptgerichte, anti-entzündlich ===== */
R('linsen-curry','Goldenes Linsen-Curry mit Pute und Röstbrokkoli','Cremig, mild scharf und voller Gemüse.','H',1,'Pute','Reis',[
'curry;Linsen-Curry;s;curry;.9;linsen 30,passata 150,kokos 50,wasser 150,moehre 100,spinat 100,zwiebel 50,ingwer 8,knoblauch 4,oel 3,zitrone 8','pute;Gebratene Pute;p;chunk;.76;pute 170,oel 2','brok;Röstbrokkoli;v;broc;.75;brokkoli 250,oel 2','reis;Naturreis;c;rice;2.6;reis 30','kern;Kürbiskerne;f;seed;1;kkerne 8'],
'Kurkuma, Kreuzkümmel, Koriander gemahlen, Chiliflocken, Salz, Pfeffer',[
'Reis aufsetzen|Ofen auf 200 °C Umluft vorheizen. {reis} Reis mit der doppelten Menge Wasser und Salz aufkochen, Deckel drauf, kleinste Hitze.|3|25|Reis quillt',
'Brokkoli in den Ofen|{brokkoli} Brokkoli in Röschen teilen, mit {brok.oel} Öl und Salz auf einem Blech mischen.|4|18|Brokkoli röstet',
'Basis anschwitzen|{zwiebel} Zwiebeln, {ingwer} Ingwer und {knoblauch} Knoblauch hacken. In einem Topf mit {curry.oel} Öl anschwitzen. Pro Person 1 TL Kurkuma und je ½ TL Kreuzkümmel und Koriander kurz mitrösten.|6',
'Linsen köcheln|{linsen} Linsen abspülen. Mit {passata} passierten Tomaten, {kokos} Kokosmilch und {wasser} Wasser zugeben. {moehre} Möhren in dünne Scheiben schneiden und mitköcheln.|4|13|Linsen köcheln',
'Pute braten|{pute} Pute würfeln, salzen und pfeffern. Mit {pute.oel} Öl rundum 7 Minuten braten, bis sie innen nicht mehr rosa ist.|10',
'Spinat unterheben|{spinat} Spinat im Curry zusammenfallen lassen. Mit {zitrone} Zitronensaft, Salz und Chili abschmecken.|2|||4',
'Anrichten|Reis und Curry in tiefe Teller geben, Pute und Brokkoli darauf verteilen, mit {kkerne} Kürbiskernen bestreuen.|2']);
R('ingwer-wok','Ingwer-Hähnchen aus dem Wok mit viel Grün','Schnell, knackig und frisch, mit Limette.','H',1,'Hähnchen','Reis',[
'fl;Ingwer-Hähnchen;p;strip;.78;haehnchen 200,ingwer 10,tamari 10','gem;Wokgemüse;v;broc;.85;brokkoli 200,paprika 150,zschoten 100,oel 5,wasser 20','reis;Basmatireis;c;rice;2.7;basmati 45','sauce;Würzsauce;s;none;1;tamari 12,limette 15,sesamoel 3','kern;Sesam;f;seed;1;sesam 5'],
'Chiliflocken, frischer Koriander',[
'Reis aufsetzen|{basmati} Reis abspülen, mit der 1,5-fachen Menge Wasser aufkochen, Deckel drauf, kleinste Hitze.|3|14|Reis quillt',
'Hähnchen vorbereiten|{haehnchen} Hähnchen in Streifen schneiden. {ingwer} Ingwer reiben und mit {fl.tamari} Tamari untermischen.|5',
'Gemüse schneiden|{brokkoli} Brokkoli in kleine Röschen, {paprika} Paprika in Streifen schneiden. {zschoten} Zuckerschoten waschen.|6',
'Hähnchen anbraten|Wok stark erhitzen, {oel} Öl hineingeben. Hähnchen 5 Minuten braten, bis es innen nicht mehr rosa ist, dann herausnehmen.|6',
'Gemüse braten|Gemüse mit {wasser} Wasser in den Wok geben und 5 Minuten bissfest garen.|5',
'Fertigstellen|Hähnchen zurück in den Wok. {sauce.tamari} Tamari, {limette} Limettensaft und {sesamoel} Sesamöl zugeben. Mit Reis, {sesam} Sesam, Koriander und Chili servieren.|2']);
R('tofu-quinoa-bowl','Regenbogen-Bowl mit Knuspertofu und Edamame','Rein pflanzlich und trotzdem über 50 g Protein.','H',1,'Tofu & Soja','Quinoa',[
'tofu;Knuspertofu;p;tofu;.8;tofu 190,tamari 12,oel 0.5','eda;Edamame;p;bean;1;edamame 150','roh;Rohkost;v;cabbage;1;rkohl 120,moehre 100,gurke 150,limette 15','qui;Quinoa;c;grain;2.6;quinoa 30','dip;Ingwer-Miso-Sauce;s;dip;1;miso 10,ingwer 5,wasser 25,limette 10'],
'Knoblauchpulver, Chiliflocken, frischer Koriander',[
'Tofu in den Ofen|Ofen auf 210 °C Umluft vorheizen. {tofu} Tofu trocken tupfen, würfeln, mit {tamari} Tamari, {oel} Öl und Knoblauchpulver mischen und auf ein Blech geben.|5|22|Tofu wird knusprig',
'Quinoa aufsetzen|{quinoa} Quinoa heiß abspülen und mit der doppelten Menge Wasser zugedeckt köcheln.|2|15|Quinoa kocht',
'Rohkost schneiden|{rkohl} Rotkohl fein hobeln, {moehre} Möhren raspeln, {gurke} Gurke würfeln. Den Kohl mit {roh.limette} Limettensaft und Salz kurz durchkneten.|9',
'Sauce rühren|{miso} Miso, geriebenen Ingwer ({ingwer}), {dip.limette} Limettensaft und {wasser} Wasser glatt rühren.|3',
'Edamame garen|{edamame} Edamame 4 Minuten in kochendem Wasser garen und abgießen.|5',
'Anrichten|Alles nebeneinander in Schüsseln geben, Sauce und Koriander darüber.|2']);
R('kurkuma-blech','Kurkuma-Hähnchen vom Blech mit Blumenkohl','Einmal schneiden, den Rest macht der Ofen.','H',1,'Hähnchen','Hülsenfrüchte',[
'fl;Kurkuma-Hähnchen;p;chunk;.76;haehnchen 200,oel 3,zitrone 8','gem;Blumenkohl und Paprika;v;white;.75;blumenkohl 300,paprika 150,oel 4','ki;Geröstete Kichererbsen;c;bean;.85;kicher 90','sal;Rucola;v;green;1;rucola 50','dip;Tahin-Zitronen-Sauce;f;dip;1;tahin 12,zitrone 10,wasser 20'],
'Kurkuma, Kreuzkümmel, Paprikapulver, Salz, Pfeffer, frische Petersilie',[
'Gemüse in den Ofen|Ofen auf 210 °C Umluft vorheizen. {blumenkohl} Blumenkohl in kleine Röschen, {paprika} Paprika in Stücke schneiden. {kicher} Kichererbsen abspülen. Mit {gem.oel} Öl, 1 TL Kreuzkümmel pro Person und Salz auf dem Blech mischen.|8|10|Gemüse röstet vor',
'Hähnchen würzen|{haehnchen} Hähnchen in 3 cm große Würfel schneiden. Mit {fl.oel} Öl, {fl.zitrone} Zitronensaft, 1 TL Kurkuma pro Person, Paprikapulver, Salz und Pfeffer mischen.|5',
'Hähnchen dazugeben|Hähnchen zwischen dem Gemüse verteilen und alles fertig garen, bis das Fleisch innen nicht mehr rosa ist.|1|15|Alles gart im Ofen|1',
'Sauce rühren|{tahin} Tahin, {dip.zitrone} Zitronensaft und {wasser} Wasser cremig rühren, salzen. {rucola} Rucola waschen, Petersilie hacken.|4',
'Anrichten|Rucola auf die Teller, Ofengemüse und Hähnchen darüber, mit Sauce und Petersilie abschließen.|2']);
R('suess-gruenkohl','Pute mit Süßkartoffel und Grünkohl','Herzhafte Pfanne mit süßer Note.','H',1,'Pute','Süßkartoffeln',[
'fl;Gebratene Pute;p;strip;.76;pute 200,oel 3','su;Süßkartoffeln;c;sweet;.8;suess 170,oel 3','gem;Grünkohl und Champignons;v;green;.75;gkohl 150,champ 200,zitrone 10,wasser 30','dip;Senf-Skyr;s;dip;1;skyr 80,senf 8'],
'Paprikapulver geräuchert, Thymian, Salz, Pfeffer',[
'Süßkartoffeln in den Ofen|Ofen auf 210 °C Umluft vorheizen. {suess} Süßkartoffeln 1,5 cm groß würfeln, mit {su.oel} Öl, Paprikapulver und Salz auf einem Blech mischen.|6|22|Süßkartoffeln rösten',
'Vorbereiten|{pute} Pute in Streifen schneiden. {champ} Champignons vierteln, {gkohl} Grünkohl grob hacken.|7',
'Pute braten|Pute mit {fl.oel} Öl 6 Minuten kräftig braten, würzen und herausnehmen.|7',
'Gemüse garen|Pilze in derselben Pfanne 4 Minuten braten. Grünkohl, Thymian und {wasser} Wasser zugeben und 5 Minuten zugedeckt garen.|5|5|Grünkohl dämpft',
'Dip rühren|{skyr} Skyr mit {senf} Senf, Salz und Pfeffer verrühren.|2',
'Anrichten|Gemüse mit {zitrone} Zitronensaft abschmecken und alles zusammen anrichten.|2']);
R('soja-bolognese','Linsennudeln mit grüner Soja-Bolognese','Pasta, die satt macht, ganz ohne Weizen und Fleisch.','H',1,'Tofu & Soja','Nudeln',[
'nu;Linsennudeln;c;noodle;2.2;lnudeln 55','so;Soja-Bolognese;p;red;1;soja 62,dosentom 250,tmark 15,moehre 80,zwiebel 40,knoblauch 4,oel 6,wasser 120','gem;Zucchini und Spinat;v;green;.8;zucchini 200,spinat 80','kern;Hanfsamen;f;seed;1;hanf 10'],
'Oregano, Paprikapulver, Salz, Pfeffer, frisches Basilikum',[
'Sauce ansetzen|{zwiebel} Zwiebeln, {knoblauch} Knoblauch und {moehre} Möhren fein würfeln und mit {oel} Öl in einem großen Topf 4 Minuten anschwitzen.|8',
'Soja köcheln|{soja} Sojaschnetzel und {tmark} Tomatenmark kurz mitrösten. {dosentom} Tomaten, {wasser} Wasser und Oregano zugeben.|2|14|Bolognese köchelt',
'Nudelwasser und Zucchini|Einen Topf mit Salzwasser aufsetzen. {zucchini} Zucchini würfeln, nach 5 Minuten zur Sauce geben.|6',
'Nudeln kochen|{lnudeln} Nudeln ins kochende Wasser geben, nach Packung etwa 7 Minuten.|1|7|Nudeln kochen',
'Spinat unterheben|{spinat} Spinat in der Sauce zusammenfallen lassen, mit Paprikapulver, Salz und Pfeffer abschmecken.|3',
'Anrichten|Nudeln abgießen, Bolognese darauf, mit {hanf} Hanfsamen und Basilikum bestreuen.|2']);
R('minestrone','Hähnchen-Minestrone mit weißen Bohnen','Ein großer Topf Suppe mit viel Volumen.','H',1,'Hähnchen','Hülsenfrüchte',[
'fl;Hähnchen;p;chunk;.78;haehnchen 200','su;Gemüsesuppe;v;red;.95;dosentom 200,moehre 100,zucchini 150,fenchel 100,gkohl 60,wasser 250,oel 6,knoblauch 4','bo;Weiße Bohnen;c;bean;1;wbohnen 140','top;Parmesan;f;feta;1;parmesan 12'],
'Gemüsebrühe, Oregano, Rosmarin, Salz, Pfeffer, frisches Basilikum',[
'Basis anschwitzen|{moehre} Möhren und {fenchel} Fenchel würfeln, {knoblauch} Knoblauch hacken. Mit {oel} Öl in einem großen Topf 3 Minuten anschwitzen.|8',
'Suppe köcheln|{dosentom} Tomaten, {wasser} Wasser, Brühpulver, Oregano und Rosmarin zugeben. {haehnchen} Hähnchen im Ganzen einlegen.|2|16|Suppe und Hähnchen garen',
'Gemüse schneiden|{zucchini} Zucchini würfeln, {gkohl} Grünkohl in Streifen schneiden, {wbohnen} Bohnen abspülen. Alles für die letzten 8 Minuten in den Topf geben.|7',
'Hähnchen zupfen|Hähnchen herausnehmen und prüfen, dass es innen nicht mehr rosa ist. Mit zwei Gabeln zerpflücken und zurück in die Suppe geben.|3|||2',
'Anrichten|Abschmecken und mit {parmesan} Parmesan und Basilikum servieren.|1']);
R('tabouleh-pute','Quinoa-Tabouleh mit Kräutern und Pute','Frisch, zitronig und gut zum Mitnehmen.','H',1,'Pute','Quinoa',[
'fl;Pute;p;strip;.76;pute 220,oel 3','qui;Quinoa;c;grain;2.6;quinoa 45','sal;Kräutersalat;v;salad;1;gurke 200,tomate 200,paprika 150,fzwiebel 20,zitrone 20,oel 4','gr;Zitronen-Skyr;s;dip;1;skyr 70,zitrone 5'],
'Kreuzkümmel, Paprikapulver, Salz, Pfeffer, 1 Bund Petersilie, frische Minze',[
'Quinoa aufsetzen|{quinoa} Quinoa heiß abspülen und mit der doppelten Menge Wasser zugedeckt köcheln.|2|15|Quinoa kocht',
'Salat schneiden|{gurke} Gurke, {tomate} Tomaten und {paprika} Paprika klein würfeln, {fzwiebel} Frühlingszwiebeln in Ringe schneiden, Petersilie und Minze hacken.|10',
'Pute braten|{pute} Pute in Streifen schneiden, mit Kreuzkümmel, Paprikapulver und Salz würzen. Mit {fl.oel} Öl 6 Minuten durchbraten.|9',
'Alles mischen|Quinoa auflockern und mit Salat, {sal.zitrone} Zitronensaft und {sal.oel} Öl mischen. {skyr} Skyr mit {gr.zitrone} Zitronensaft glatt rühren.|3|||1',
'Anrichten|Tabouleh in Schüsseln geben, Pute und Skyr dazu.|1']);
R('miso-suppe','Miso-Nudelsuppe mit Hähnchen und Pak Choi','Leichte Suppe mit viel Einlage, fertig in 25 Minuten.','H',1,'Hähnchen','Nudeln',[
'fl;Hähnchen;p;strip;.78;haehnchen 190','br;Miso-Brühe;s;dip;1;miso 20,ingwer 10,wasser 400,tamari 8','gem;Pak Choi und Pilze;v;green;.85;pak 250,champ 150,moehre 80','nu;Reisnudeln;c;noodle;2.5;rnudeln 45','to;Tofu;p;tofu;1;tofu 60','kern;Sesamöl und Sesam;f;seed;1;sesamoel 3,sesam 4'],
'Gemüsebrühe, Chiliflocken, frischer Koriander',[
'Brühe aufsetzen|{wasser} Wasser mit Brühpulver, {ingwer} Ingwer in Scheiben und {tamari} Tamari aufkochen. {haehnchen} Hähnchen in dünne Streifen schneiden.|6',
'Hähnchen garen|Hähnchen in die leise köchelnde Brühe geben.|1|6|Hähnchen gart in der Brühe',
'Gemüse schneiden|{champ} Champignons in Scheiben, {moehre} Möhren in feine Stifte schneiden, {pak} Pak Choi längs teilen. {tofu} Tofu würfeln.|6',
'Nudeln einweichen|{rnudeln} Reisnudeln mit kochendem Wasser übergießen und nach Packung ziehen lassen.|1|5|Nudeln ziehen',
'Gemüse zugeben|Gemüse und Tofu in die Brühe geben und 4 Minuten garen. Prüfen, dass das Hähnchen durch ist.|4|||2',
'Anrichten|Topf vom Herd nehmen und {miso} Miso einrühren, nicht mehr kochen. Über die Nudeln geben, {sesamoel} Sesamöl, {sesam} Sesam, Koriander und Chili darüber.|2']);
R('palak-tofu','Spinat-Curry mit Tofu und Kichererbsen','Wie Palak Paneer, nur leichter.','H',1,'Tofu & Soja','Hülsenfrüchte',[
'tofu;Gewürztofu;p;tofu;.85;tofu 230,oel 2','cu;Spinat-Curry;v;green;.9;spinat 300,passata 120,zwiebel 50,ingwer 8,knoblauch 4,wasser 60','ki;Kichererbsen;c;bean;1;kicher 90','ra;Skyr;s;dip;1;skyr 130,zitrone 8'],
'Garam Masala, Kurkuma, Kreuzkümmel, Salz, Chiliflocken',[
'Tofu anbraten|{tofu} Tofu trocken tupfen und würfeln. Mit {oel} Öl und Kurkuma in einer beschichteten Pfanne braten, nur zweimal wenden.|5|8|Tofu bräunt',
'Basis hacken|{zwiebel} Zwiebeln, {ingwer} Ingwer und {knoblauch} Knoblauch fein hacken.|5',
'Curry kochen|Tofu herausnehmen. Zwiebelmischung in derselben Pfanne 3 Minuten anschwitzen, pro Person 1 TL Garam Masala und ½ TL Kreuzkümmel zugeben. Mit {passata} passierten Tomaten und {wasser} Wasser ablöschen.|5|||1',
'Spinat und Kichererbsen|{spinat} Spinat portionsweise unterheben. {kicher} Kichererbsen abspülen und zugeben.|4|5|Curry köchelt',
'Skyr würzen|{skyr} Skyr mit {zitrone} Zitronensaft und Salz verrühren.|2',
'Anrichten|Tofu unterheben, mit Chili abschmecken und mit dem Skyr servieren.|2']);
R('gefuellte-paprika','Gefüllte Paprika mit Putenhack und Quinoa','Etwas mehr Zeit, aber kaum Arbeit.','H',1,'Pute','Quinoa',[
'pa;Paprika;v;red;.85;paprika 320,dosentom 200','fl;Putenhack-Füllung;p;mince;.85;putenhack 210,zucchini 100,zwiebel 40,oel 3','qui;Quinoa;c;grain;2.6;quinoa 35','sa;Rucola-Salat;v;salad;1;rucola 40,gurke 150,zitrone 10','dip;Minz-Skyr;s;dip;1;skyr 90'],
'Kreuzkümmel, Paprikapulver, Oregano, Salz, Pfeffer, frische Minze',[
'Quinoa aufsetzen|Ofen auf 200 °C Umluft vorheizen. {quinoa} Quinoa abspülen und mit der doppelten Menge Wasser zugedeckt köcheln.|2|13|Quinoa kocht',
'Paprika vorbereiten|{paprika} Paprika halbieren und entkernen. {dosentom} Tomaten mit Salz und Oregano in einer Auflaufform verteilen, Paprika hineinsetzen.|4',
'Füllung braten|{zwiebel} Zwiebeln und {zucchini} Zucchini fein würfeln. Mit {putenhack} Hack und {oel} Öl 6 Minuten braten, mit Kreuzkümmel, Paprikapulver, Salz und Pfeffer würzen.|9',
'Füllen und backen|Quinoa unter das Hack mischen und in die Paprika füllen.|3|28|Paprika backen|1',
'Salat und Dip|{rucola} Rucola waschen, {gurke} Gurke in Scheiben schneiden, mit {zitrone} Zitronensaft mischen. Minze hacken und mit {skyr} Skyr verrühren.|7',
'Anrichten|Paprika mit der Tomatensauce, Salat und Dip servieren.|2']);
R('zitronen-haehnchen','Zitronen-Hähnchen mit Fenchel und Kartoffeln','Ein Blech, viel Aroma, wenig Abwasch.','H',1,'Hähnchen','Kartoffeln',[
'fl;Zitronen-Hähnchen;p;chunk;.76;haehnchen 210,oel 3,zitrone 10','ka;Kartoffeln;c;cube;.8;kartoffel 220,oel 3','gem;Fenchel und Tomaten;v;roast;.75;fenchel 250,tomate 200,oliven 15','dip;Kräuter-Skyr;s;dip;1;skyr 110'],
'Rosmarin, Thymian, Salz, Pfeffer, frischer Dill',[
'Kartoffeln vorrösten|Ofen auf 210 °C Umluft vorheizen. {kartoffel} Kartoffeln 2 cm groß würfeln, mit {ka.oel} Öl, Rosmarin und Salz aufs Blech geben.|6|12|Kartoffeln rösten vor',
'Rest vorbereiten|{fenchel} Fenchel in dünne Spalten schneiden. {haehnchen} Hähnchen in große Würfel schneiden, mit {fl.oel} Öl, {zitrone} Zitronensaft, Thymian, Salz und Pfeffer mischen.|8',
'Alles aufs Blech|Fenchel, {tomate} Tomaten, {oliven} Oliven und Hähnchen zu den Kartoffeln geben und garen, bis das Fleisch innen nicht mehr rosa ist.|2|18|Blech fertig garen|1',
'Dip rühren|Dill hacken und mit {skyr} Skyr, Salz und Pfeffer verrühren.|3',
'Anrichten|Vom Blech auf die Teller geben, Bratensaft darüber, Dip dazu.|1']);
R('puten-chili','Kürbis-Chili mit Pute und schwarzen Bohnen','Wärmt, sättigt und schmeckt am nächsten Tag noch besser.','H',1,'Pute','Hülsenfrüchte',[
'fl;Putenhack;p;mince;.85;putenhack 210,oel 4','ch;Kürbis-Chili;v;red;.92;kuerbis 200,dosentom 250,paprika 150,zwiebel 50,knoblauch 4,tmark 12,wasser 100','bo;Schwarze Bohnen;c;bean;1;sbohnen 100','dip;Limetten-Skyr;s;dip;1;skyr 80,limette 8'],
'Kreuzkümmel, Paprikapulver geräuchert, Chilipulver, Zimt, Salz, frischer Koriander',[
'Hack anbraten|{putenhack} Hack mit {oel} Öl in einem großen Topf auf starker Hitze anbraten, nur gelegentlich zerteilen. Nebenbei {zwiebel} Zwiebeln und {knoblauch} Knoblauch hacken und zugeben.|7',
'Gemüse schneiden|{kuerbis} Kürbis mit Schale und {paprika} Paprika 1,5 cm groß würfeln und in den Topf geben.|7',
'Köcheln|{tmark} Tomatenmark, Kreuzkümmel, Paprikapulver, Chili und eine Prise Zimt kurz mitrösten. {dosentom} Tomaten und {wasser} Wasser zugeben.|2|15|Chili köchelt',
'Bohnen und Dip|{sbohnen} Bohnen abspülen und in den Topf geben. {skyr} Skyr mit {limette} Limettensaft verrühren, Koriander hacken.|4',
'Anrichten|Chili abschmecken und mit Skyr und Koriander servieren.|1']);
R('zoodles-baellchen','Zucchininudeln mit Putenbällchen','Riesige Portion mit wenig Kalorien.','H',1,'Pute','Mais & Polenta',[
'fl;Putenbällchen;p;mince;.82;putenhack 220,lein 6,oel 4','so;Tomatensauce;s;red;.85;passata 250,knoblauch 4','gem;Zucchininudeln;v;zoodle;.8;zucchini 350,spinat 60','po;Cremige Polenta;c;corn;4.5;polenta 35','top;Parmesan;f;feta;1;parmesan 12'],
'Oregano, Fenchelsamen, Salz, Pfeffer, frisches Basilikum',[
'Bällchen formen|{putenhack} Hack mit {lein} Leinsamen, Oregano, Fenchelsamen, Salz und Pfeffer verkneten und zu kleinen Bällchen rollen.|7',
'Bällchen anbraten|In einer großen Pfanne mit {oel} Öl braten, einmal wenden.|1|6|Bällchen braten',
'Zucchini schneiden|{zucchini} Zucchini mit Spiralschneider oder Sparschäler in Nudeln schneiden. {knoblauch} Knoblauch hacken.|5',
'Sauce dazu|{passata} passierte Tomaten und Knoblauch zu den Bällchen geben und zugedeckt köcheln.|1|9|Bällchen garen in der Sauce|2',
'Polenta rühren|{polenta} Polenta in die vierfache Menge kochendes Salzwasser einrühren, 3 Minuten quellen lassen.|5',
'Zoodles garen|Zucchini und {spinat} Spinat in einer zweiten Pfanne 2 Minuten schwenken, leicht salzen.|3',
'Anrichten|Zoodles und Polenta auf die Teller, Bällchen und Sauce darüber, mit {parmesan} Parmesan und Basilikum bestreuen.|1']);
R('rote-bete-salat','Rote-Bete-Salat mit Hähnchen und Orange','Bunt, saftig und kaum Kochen.','H',1,'Hähnchen','Quinoa',[
'fl;Gebratenes Hähnchen;p;strip;.76;haehnchen 220,oel 3','qui;Quinoa;c;grain;2.6;quinoa 35','sa;Rote-Bete-Salat;v;beet;1;bete 200,orange 120,rucola 70,gurke 150,zitrone 10,oel 4','fe;Feta und Kürbiskerne;f;feta;1;feta 20,kkerne 6'],
'Kreuzkümmel, Salz, Pfeffer, frische Minze',[
'Quinoa aufsetzen|{quinoa} Quinoa abspülen und mit der doppelten Menge Wasser zugedeckt köcheln.|2|15|Quinoa kocht',
'Hähnchen braten|{haehnchen} Hähnchen waagerecht halbieren, würzen und mit {fl.oel} Öl bei mittlerer Hitze braten, nach der Hälfte einmal wenden.|4|10|Hähnchen brät',
'Salat schneiden|{bete} Rote Bete würfeln, {orange} Orange filetieren, {gurke} Gurke in Scheiben schneiden. Mit {rucola} Rucola, {zitrone} Zitronensaft und {sa.oel} Öl mischen.|9',
'Hähnchen aufschneiden|Prüfen, dass das Hähnchen innen nicht mehr rosa ist, und in Streifen schneiden.|2|||2',
'Anrichten|Quinoa unter den Salat heben, Hähnchen darauf, mit {feta} Feta, {kkerne} Kürbiskernen und Minze bestreuen.|2']);
R('reisnudelsalat','Vietnamesischer Reisnudelsalat mit Hähnchen','Kalt oder lauwarm, mit viel Kräutern und Knack.','H',1,'Hähnchen','Nudeln',[
'fl;Hähnchen;p;strip;.76;haehnchen 230,oel 3','nu;Reisnudeln;c;noodle;2.5;rnudeln 50','sa;Knackiges Gemüse;v;cabbage;1;rkohl 100,moehre 100,gurke 200,romana 80,sprossen 60','so;Limetten-Ingwer-Dressing;s;none;1;limette 25,tamari 15,ingwer 6,sesamoel 3','kern;Sesam;f;seed;1;sesam 6'],
'Chiliflocken, Salz, frische Minze, frischer Koriander',[
'Hähnchen braten|{haehnchen} Hähnchen waagerecht halbieren, salzen und mit {oel} Öl bei mittlerer Hitze braten, einmal wenden.|4|10|Hähnchen brät',
'Nudeln einweichen|{rnudeln} Reisnudeln mit kochendem Wasser übergießen, nach Packung ziehen lassen.|1|6|Nudeln ziehen',
'Gemüse schneiden|{rkohl} Rotkohl fein hobeln, {moehre} Möhren in Stifte, {gurke} Gurke und {romana} Romana in Streifen schneiden. {sprossen} Sprossen mit kochendem Wasser übergießen und abgießen.|10',
'Dressing rühren|{limette} Limettensaft, {tamari} Tamari, geriebenen Ingwer ({ingwer}) und {sesamoel} Sesamöl verrühren.|2',
'Anrichten|Hähnchen prüfen, dass es durch ist, und aufschneiden. Nudeln, Gemüse und Dressing mischen, Hähnchen, {sesam} Sesam und Kräuter darauf.|3']);
R('kohl-pfanne','Asia-Kohlpfanne mit Putenhack','Eine Pfanne, 20 Minuten, sehr viel Gemüse.','H',1,'Pute','Reis',[
'fl;Putenhack;p;mince;.85;putenhack 230,ingwer 8','gem;Kohlgemüse;v;cabbage;.8;wkohl 250,moehre 120,champ 120,oel 4','reis;Basmatireis;c;rice;2.7;basmati 45','so;Würzsauce;s;none;1;tamari 20,limette 10,sesamoel 2','ei;Edamame;f;bean;1;edamame 30'],
'Chiliflocken, Knoblauchpulver, frischer Koriander',[
'Reis aufsetzen|{basmati} Reis abspülen, mit der 1,5-fachen Menge Wasser aufkochen, Deckel drauf, kleinste Hitze.|3|14|Reis quillt',
'Hack anbraten|{putenhack} Hack mit {oel} Öl in einer großen Pfanne ausbreiten und auf starker Hitze bräunen lassen.|2|5|Hack bräunt',
'Gemüse schneiden|{wkohl} Weißkohl in feine Streifen hobeln, {moehre} Möhren raspeln, {champ} Champignons in Scheiben schneiden, {ingwer} Ingwer reiben.|7',
'Alles braten|Hack zerteilen, Ingwer und Gemüse zugeben und 6 Minuten braten. {edamame} Edamame in den letzten 3 Minuten mitgaren.|7',
'Anrichten|{tamari} Tamari, {limette} Limettensaft und {sesamoel} Sesamöl unterrühren. Mit Reis, Koriander und Chili servieren.|1']);
R('kuerbissuppe','Kürbis-Linsen-Suppe mit Hähnchen','Samtig, mit Ingwer und knusprigen Kernen.','H',1,'Hähnchen','Hülsenfrüchte',[
'su;Kürbis-Linsen-Suppe;s;curry;.95;kuerbis 300,moehre 100,linsen 40,kokos 60,ingwer 10,zwiebel 40,wasser 350,oel 3','fl;Hähnchen;p;strip;.76;haehnchen 190,oel 2','gem;Röstblumenkohl;v;white;.75;blumenkohl 200','kern;Kürbiskerne;f;seed;1;kkerne 8'],
'Gemüsebrühe, Kurkuma, Currypulver, Salz, Pfeffer',[
'Blumenkohl in den Ofen|Ofen auf 220 °C Umluft vorheizen. {blumenkohl} Blumenkohl in kleine Röschen teilen, salzen und aufs Blech geben.|4|20|Blumenkohl röstet',
'Suppe ansetzen|{zwiebel} Zwiebeln und {ingwer} Ingwer grob hacken, {kuerbis} Kürbis und {moehre} Möhren grob würfeln. Mit {su.oel} Öl, Kurkuma und Currypulver kurz anrösten.|9',
'Köcheln|{linsen} Linsen, {wasser} Wasser und Brühpulver zugeben.|1|15|Suppe köchelt',
'Hähnchen braten|{haehnchen} Hähnchen in Streifen schneiden, würzen und mit {fl.oel} Öl 6 Minuten durchbraten.|10',
'Pürieren|{kokos} Kokosmilch zugeben, Suppe fein pürieren und abschmecken.|3|||3',
'Anrichten|Suppe mit Blumenkohl, Hähnchen und {kkerne} Kürbiskernen servieren.|1']);
R('tempeh-brokkoli','Tempeh mit Brokkoli und Sesam','Nussiger Geschmack ganz ohne Nüsse.','H',1,'Tofu & Soja','Reis',[
'te;Tempeh;p;tofu;.9;tempeh 180,tamari 15','eda;Edamame;p;bean;1;edamame 90','gem;Brokkoli und Paprika;v;broc;.85;brokkoli 300,paprika 150,wasser 40,oel 2','reis;Basmatireis;c;rice;2.7;basmati 35','so;Ingwer-Sauce;s;none;1;ingwer 8,limette 15,tamari 10,wasser 20'],
'Chiliflocken, Knoblauchpulver, Frische Kräuter',[
'Reis aufsetzen|{basmati} Reis abspülen, mit der 1,5-fachen Menge Wasser aufkochen, Deckel drauf, kleinste Hitze.|3|14|Reis quillt',
'Tempeh braten|{tempeh} Tempeh in Scheiben schneiden, mit {te.tamari} Tamari einpinseln und mit {oel} Öl in einer großen Pfanne braten, einmal wenden.|4|7|Tempeh bräunt',
'Gemüse schneiden|{brokkoli} Brokkoli in kleine Röschen, {paprika} Paprika in Streifen schneiden. {ingwer} Ingwer reiben und mit {limette} Limettensaft, {so.tamari} Tamari und {so.wasser} Wasser verrühren.|8',
'Gemüse dämpfen|Tempeh herausnehmen. Brokkoli, Paprika, {edamame} Edamame und {gem.wasser} Wasser in die Pfanne geben und zugedeckt garen.|2|5|Gemüse dämpft|2',
'Anrichten|Sauce und Tempeh unterheben, mit Reis, Chili und Kräutern servieren.|2']);
R('ofengemuese-polenta','Hähnchen mit Ofengemüse und Polenta','Mediterran und cremig.','H',1,'Hähnchen','Mais & Polenta',[
'fl;Hähnchen;p;chunk;.76;haehnchen 210,oel 2','gem;Ofengemüse;v;roast;.7;aubergine 150,zucchini 200,paprika 150,tomate 150,oel 5','po;Cremige Polenta;c;corn;4.5;polenta 45','top;Feta und Oliven;f;feta;1;feta 20,oliven 10','ru;Rucola;v;green;1;rucola 40'],
'Oregano, Thymian, Salz, Pfeffer, frisches Basilikum',[
'Gemüse in den Ofen|Ofen auf 220 °C Umluft vorheizen. {aubergine} Aubergine, {zucchini} Zucchini und {paprika} Paprika 2 cm groß würfeln. Mit {tomate} Tomaten, {gem.oel} Öl, Oregano und Salz auf ein Blech geben.|9|22|Gemüse röstet',
'Hähnchen braten|{haehnchen} Hähnchen würfeln, mit Thymian, Salz und Pfeffer würzen und mit {fl.oel} Öl 7 Minuten braten, bis es innen nicht mehr rosa ist.|11',
'Polenta rühren|{polenta} Polenta in die vierfache Menge kochendes Salzwasser einrühren und 3 Minuten quellen lassen.|5',
'Topping vorbereiten|{rucola} Rucola waschen, {oliven} Oliven halbieren, {feta} Feta zerbröseln.|3',
'Anrichten|Polenta auf die Teller streichen, Gemüse und Hähnchen darauf, mit Rucola, Oliven, Feta und Basilikum abschließen.|2']);
R('warmer-linsensalat','Warmer Linsensalat mit Pute und Roter Bete','Schnell, weil die Linsen schon gar sind.','H',1,'Pute','Hülsenfrüchte',[
'fl;Pute;p;strip;.76;pute 200,oel 3','li;Linsen;c;lentil;1;blinsen 130','sa;Gemüsesalat;v;beet;.95;bete 150,moehre 100,fenchel 120,rucola 60,oel 3','so;Senf-Dressing;s;none;1;senf 10,zitrone 15,wasser 10','fe;Feta;f;feta;1;feta 20'],
'Thymian, Salz, Pfeffer, frische Petersilie',[
'Gemüse schneiden|{fenchel} Fenchel hobeln, {moehre} Möhren in feine Würfel schneiden, {bete} Rote Bete würfeln.|7',
'Linsen erwärmen|Möhren und Fenchel mit {sa.oel} Öl in einem Topf 2 Minuten anschwitzen. {blinsen} Linsen abspülen, mit Thymian und einem Schuss Wasser zugeben.|3|6|Linsen ziehen durch',
'Pute braten|{pute} Pute in Streifen schneiden, würzen und mit {fl.oel} Öl 6 Minuten durchbraten.|9',
'Anrichten|{senf} Senf, {zitrone} Zitronensaft und {wasser} Wasser verrühren. Linsen, Rote Bete und {rucola} Rucola damit mischen, Pute, {feta} Feta und Petersilie darauf.|3']);
R('kokos-suppe','Thai-Kokossuppe mit Hähnchen und Pilzen','Leicht scharf, zitronig und in 25 Minuten fertig.','H',1,'Hähnchen','Reis',[
'fl;Hähnchen;p;strip;.78;haehnchen 220','su;Kokosbrühe;s;curry;1;kokos 100,curryp 12,ingwer 10,wasser 300,limette 15','gem;Gemüse;v;mush;.9;champ 200,paprika 150,zschoten 80,pak 150','reis;Basmatireis;c;rice;2.7;basmati 45'],
'Gemüsebrühe, Zitronengras (optional), Salz, frischer Koriander',[
'Reis aufsetzen|{basmati} Reis abspülen, mit der 1,5-fachen Menge Wasser aufkochen, Deckel drauf, kleinste Hitze.|3|14|Reis quillt',
'Brühe aufkochen|{curryp} Currypaste mit geriebenem Ingwer ({ingwer}) in einem Topf anrösten, {kokos} Kokosmilch, {wasser} Wasser und Brühpulver zugeben.|3|3|Brühe kocht auf',
'Schneiden|{haehnchen} Hähnchen in dünne Streifen, {champ} Champignons und {paprika} Paprika in Scheiben schneiden, {pak} Pak Choi teilen.|8',
'Garen|Hähnchen, Pilze und Paprika in die Brühe geben.|1|6|Hähnchen gart',
'Grünzeug zugeben|Pak Choi und {zschoten} Zuckerschoten 3 Minuten mitgaren. Prüfen, dass das Hähnchen durch ist.|3|||4',
'Anrichten|Mit {limette} Limettensaft abschmecken und mit Reis und Koriander servieren.|1']);
R('tajine','Marokkanische Hähnchen-Tajine','Duftend mit Zimt, Kreuzkümmel und Minze.','H',1,'Hähnchen','Hülsenfrüchte',[
'fl;Hähnchen;p;chunk;.8;haehnchen 210,oel 3','ta;Gemüse-Tajine;v;curry;.88;moehre 150,aubergine 150,zucchini 150,dosentom 200,zwiebel 40,ingwer 6,oel 3,wasser 60','ki;Kichererbsen;c;bean;1;kicher 110','dip;Minz-Skyr;s;dip;1;skyr 80','kern;Sesam;f;seed;1;sesam 4'],
'Kreuzkümmel, Zimt, Kurkuma, Koriander gemahlen, Salz, frische Minze',[
'Hähnchen anbraten|{haehnchen} Hähnchen groß würfeln und mit {fl.oel} Öl in einem Schmortopf scharf anbraten, einmal wenden.|4|4|Hähnchen bräunt',
'Gemüse schneiden|{zwiebel} Zwiebeln und {ingwer} Ingwer hacken, {moehre} Möhren dünn, {aubergine} Aubergine und {zucchini} Zucchini grob schneiden.|8',
'Schmoren|Gemüse und {ta.oel} Öl zum Hähnchen geben. Pro Person 1 TL Kreuzkümmel, je ½ TL Kurkuma und Koriander und etwas Zimt zugeben. {dosentom} Tomaten und {wasser} Wasser angießen, Deckel drauf.|4|18|Tajine schmort',
'Kichererbsen und Dip|{kicher} Kichererbsen abspülen und in den Topf geben. Minze hacken und mit {skyr} Skyr verrühren.|4',
'Anrichten|Abschmecken, mit {sesam} Sesam bestreuen und mit dem Skyr servieren.|1']);
R('burrito-bowl','Burrito-Bowl mit Pute und schwarzen Bohnen','Alles, was in einen Burrito gehört, nur mit mehr Gemüse.','H',1,'Pute','Reis',[
'fl;Gewürzte Pute;p;strip;.76;pute 200,oel 3','bo;Bohnen und Mais;c;bean;1;sbohnen 60,mais 40','reis;Basmatireis;c;rice;2.7;basmati 25','sa;Salsa und Salat;v;salad;1;tomate 200,romana 120,paprika 150,rzwiebel 20,limette 15','av;Avocado;f;avo;1;avocado 35','dip;Skyr;s;dip;1;skyr 60'],
'Kreuzkümmel, Paprikapulver geräuchert, Chilipulver, Salz, frischer Koriander',[
'Reis aufsetzen|{basmati} Reis abspülen, mit der 1,5-fachen Menge Wasser aufkochen, Deckel drauf, kleinste Hitze.|3|14|Reis quillt',
'Salsa schneiden|{tomate} Tomaten, {paprika} Paprika und {rzwiebel} Zwiebeln klein würfeln, mit {limette} Limettensaft, Salz und Koriander mischen. {romana} Romana in Streifen schneiden.|9',
'Pute braten|{pute} Pute in Streifen schneiden, mit Kreuzkümmel, Paprikapulver und Chili würzen und mit {oel} Öl 6 Minuten durchbraten.|9',
'Bohnen erwärmen|{sbohnen} Bohnen und {mais} Mais abspülen und 2 Minuten in der Pfanne mitwärmen.|3',
'Anrichten|{avocado} Avocado in Scheiben schneiden. Alles in Schüsseln schichten, {skyr} Skyr als Klecks darauf.|3']);
R('buchweizen-pilze','Buchweizen mit Pilzen, Lauch und Hähnchen','Herzhaft und trotz des Namens ohne Weizen.','H',1,'Hähnchen','Buchweizen',[
'fl;Hähnchen;p;strip;.76;haehnchen 165,oel 2','bu;Buchweizen;c;grain;2.6;buchweizen 50','gem;Pilze, Lauch und Spinat;v;mush;.7;champ 300,lauch 120,spinat 100,oel 5','so;Zitronen-Skyr;s;dip;1;skyr 90,zitrone 8','kern;Kürbiskerne;f;seed;1;kkerne 6'],
'Thymian, Salz, Pfeffer, frische Petersilie',[
'Buchweizen aufsetzen|{buchweizen} Buchweizen heiß abspülen und mit der doppelten Menge Salzwasser zugedeckt köcheln.|2|15|Buchweizen kocht',
'Pilze braten|{champ} Champignons vierteln und mit {gem.oel} Öl in einer großen Pfanne ohne Rühren bräunen.|5|6|Pilze bräunen',
'Lauch und Hähnchen schneiden|{lauch} Lauch in Ringe, {haehnchen} Hähnchen in Streifen schneiden.|6',
'Fertig braten|Lauch 3 Minuten mit den Pilzen braten. Hähnchen in einer zweiten Pfanne mit {fl.oel} Öl 6 Minuten durchbraten.|7|||2',
'Verfeinern|{spinat} Spinat und Buchweizen unter die Pilze heben, mit Thymian, Salz und Pfeffer würzen. {skyr} Skyr mit {zitrone} Zitronensaft verrühren.|3|||1',
'Anrichten|Hähnchen auf den Buchweizen geben, mit Skyr, {kkerne} Kürbiskernen und Petersilie servieren.|1']);
R('gruenkohl-eintopf','Grünkohl-Eintopf mit Räuchertofu','Deftig wie bei Oma, aber pflanzlich.','H',1,'Tofu & Soja','Kartoffeln',[
'to;Räuchertofu;p;tofu;.9;rtofu 180','ei;Grünkohl-Eintopf;v;green;.92;gkohl 200,moehre 120,zwiebel 40,wasser 250,oel 1','bo;Weiße Bohnen;p;bean;1;wbohnen 130','ka;Kartoffeln;c;cube;1;kartoffel 120','se;Senf-Skyr;s;dip;1;skyr 80,senf 10'],
'Gemüsebrühe, Paprikapulver geräuchert, Muskat, Salz, Pfeffer',[
'Basis anschwitzen|{zwiebel} Zwiebeln, {moehre} Möhren und {kartoffel} Kartoffeln klein würfeln und mit {oel} Öl in einem großen Topf anschwitzen.|10',
'Eintopf köcheln|{gkohl} Grünkohl grob hacken, mit {wasser} Wasser, Brühpulver und Paprikapulver zugeben, Deckel drauf.|3|15|Eintopf köchelt',
'Tofu knusprig braten|{rtofu} Räuchertofu würfeln und ohne Öl in einer beschichteten Pfanne rundum bräunen.|8',
'Bohnen und Dip|{wbohnen} Bohnen abspülen und in den Topf geben. {skyr} Skyr mit {senf} Senf verrühren.|3',
'Anrichten|Mit Muskat, Salz und Pfeffer abschmecken, Tofu darauf, Senf-Skyr dazu.|1']);
R('tandoori-blumenkohl','Tandoori-Hähnchen mit Blumenkohlreis','Sehr viel Volumen, kaum Kohlenhydrate.','H',1,'Hähnchen','Nur Gemüse',[
'fl;Tandoori-Hähnchen;p;chunk;.78;haehnchen 180,skyr 40,zitrone 8,ingwer 6','bl;Blumenkohlreis;v;white;.75;blumenkohl 350,oel 6','sa;Gurken-Tomaten-Salat;v;salad;1;gurke 200,tomate 150,zitrone 8','ra;Raita;s;dip;1;skyr 80','ma;Orange und Avocado;c;sweet;1;orange 120,avocado 40','kern;Kürbiskerne;f;seed;1;kkerne 10'],
'Garam Masala, Kurkuma, Paprikapulver, Kreuzkümmel, Salz, frische Minze',[
'Hähnchen marinieren|Ofen auf 230 °C Umluft vorheizen. {haehnchen} Hähnchen groß würfeln. {ingwer} Ingwer reiben, mit {fl.skyr} Skyr, {fl.zitrone} Zitronensaft und je 1 TL Garam Masala, Kurkuma und Paprikapulver pro Person mischen.|7',
'In den Ofen|Hähnchen auf einem Blech verteilen und backen, bis es innen nicht mehr rosa ist.|1|16|Hähnchen backt',
'Blumenkohl reiben|{blumenkohl} Blumenkohl auf einer groben Reibe oder im Mixer zu Reis zerkleinern.|5',
'Salat und Raita|{gurke} Gurke und {tomate} Tomaten würfeln, mit {sa.zitrone} Zitronensaft und Salz mischen. {ra.skyr} Skyr mit Kreuzkümmel und Minze verrühren.|6',
'Blumenkohlreis braten|Mit {oel} Öl und Salz 5 Minuten in einer großen Pfanne braten. {orange} Orange und {avocado} Avocado würfeln.|6',
'Anrichten|Hähnchen auf dem Blumenkohlreis anrichten, Orange, Avocado, Salat und Raita dazu, {kkerne} Kürbiskerne darüber.|2']);
R('rosenkohl-pute','Rosenkohl-Pfanne mit Pute und Süßkartoffel','Röstaromen, Senf und Apfel.','H',1,'Pute','Süßkartoffeln',[
'fl;Pute;p;chunk;.76;pute 180,oel 2','ro;Röst-Rosenkohl;v;sprout;.78;rosenkohl 300,moehre 100,oel 4','su;Süßkartoffeln;c;sweet;.8;suess 130','ap;Apfel;c;apple;.9;apfel 50','dip;Senf-Skyr;s;dip;1;skyr 80,senf 10','kern;Kürbiskerne;f;seed;1;kkerne 7'],
'Thymian, Salz, Pfeffer',[
'Ofengemüse|Ofen auf 210 °C Umluft vorheizen. {rosenkohl} Rosenkohl halbieren, {moehre} Möhren und {suess} Süßkartoffeln klein würfeln. Mit {ro.oel} Öl, Thymian und Salz auf ein Blech geben.|10|22|Gemüse röstet',
'Dip rühren|{skyr} Skyr mit {senf} Senf, Salz und Pfeffer verrühren. {apfel} Apfel in dünne Spalten schneiden.|3',
'Pute braten|{pute} Pute würfeln, würzen und mit {fl.oel} Öl 7 Minuten braten, bis sie innen nicht mehr rosa ist. Apfel die letzten 2 Minuten mitbraten.|11',
'Anrichten|Gemüse mit Pute und Apfel anrichten, Dip und {kkerne} Kürbiskerne dazu.|2']);
R('pesto-linsennudeln','Linsennudeln mit Brokkoli-Pesto und Hähnchen','Cremiges Pesto aus Brokkoli statt aus viel Öl.','H',1,'Hähnchen','Nudeln',[
'fl;Hähnchen;p;strip;.76;haehnchen 170,oel 2','nu;Linsennudeln;c;noodle;2.2;lnudeln 50','pe;Brokkoli-Pesto;v;broc;1;brokkoli 250,zitrone 10,parmesan 8,wasser 40,oel 4','ge;Tomaten und Rucola;v;salad;1;tomate 200,rucola 50','kern;Kürbiskerne;f;seed;1;kkerne 8'],
'Salz, Pfeffer, 1 Bund Basilikum',[
'Brokkoli und Wasser|Einen großen Topf Salzwasser aufsetzen. {brokkoli} Brokkoli klein schneiden, {haehnchen} Hähnchen in Streifen schneiden.|7',
'Kochen|{lnudeln} Nudeln und Brokkoli zusammen ins kochende Wasser geben, etwa 7 Minuten.|1|7|Nudeln und Brokkoli kochen',
'Hähnchen braten|Hähnchen würzen und mit {fl.oel} Öl 6 Minuten durchbraten. {tomate} Tomaten halbieren und kurz mitschwenken.|8',
'Pesto mixen|Brokkoli herausfischen und mit Basilikum, {zitrone} Zitronensaft, {parmesan} Parmesan, {pe.oel} Öl und {wasser} Nudelwasser pürieren.|4|||2',
'Anrichten|Nudeln mit Pesto mischen, Hähnchen, Tomaten, {rucola} Rucola und {kkerne} Kürbiskerne darauf.|2']);
R('shakshuka','Shakshuka mit weißen Bohnen und Hüttenkäse','Eier in würziger Tomatensauce, alles in einer Pfanne.','H',1,'Ei','Hülsenfrüchte',[
'ei;Eier;p;egg;.95;ei 110','sa;Tomaten-Paprika-Sauce;v;red;.88;dosentom 300,paprika 200,spinat 100,zwiebel 40,knoblauch 4,oel 3','bo;Weiße Bohnen;c;bean;1;wbohnen 100','hk;Hüttenkäse;p;cream;1;hk 235','br;Roggenbrot;f;bread;1;rbrot 25'],
'Kreuzkümmel, Paprikapulver, Chiliflocken, Salz, frische Petersilie',[
'Gemüse anbraten|{paprika} Paprika in Streifen schneiden, {zwiebel} Zwiebeln und {knoblauch} Knoblauch hacken. Mit {oel} Öl in einer großen Pfanne 5 Minuten braten.|11',
'Sauce köcheln|Je 1 TL Kreuzkümmel und Paprikapulver pro Person, {dosentom} Tomaten und abgespülte Bohnen ({wbohnen}) zugeben.|2|6|Sauce köchelt',
'Spinat und Eier|{spinat} Spinat unterrühren. Mulden formen und {ei} Eier hineinschlagen, Deckel drauf.|3|7|Eier stocken|2',
'Brot rösten|{rbrot} Brot rösten, Petersilie hacken.|3',
'Anrichten|Mit {hk} Hüttenkäse, Chili und Petersilie servieren.|1']);

/* ===== Hauptgerichte, High Protein / Lower Carb ===== */
R('gyros-bowl','Hähnchen-Gyros-Bowl mit Skyr-Tzatziki','Würziges Hähnchen, Ofenkartoffeln und eine große Schüssel Salat.','H',0,'Hähnchen','Kartoffeln',[
'fl;Gyros-Hähnchen;p;strip;.76;haehnchen 190,oel 4,zitrone 10,knoblauch 2','ka;Ofenkartoffeln;c;cube;.8;kartoffel 200,oel 3','sa;Großer Salat;v;salad;1;romana 120,gurke 150,tomate 150,paprika 150,rzwiebel 30,zitrone 10','dip;Skyr-Tzatziki;s;dip;.92;skyr 110,gurke 50,knoblauch 2','fe;Feta;f;feta;1;feta 20'],
'Oregano, Paprikapulver, Kreuzkümmel, Salz, Pfeffer',[
'Kartoffeln in den Ofen|Ofen auf 220 °C Umluft vorheizen. {kartoffel} Kartoffeln 1,5 cm klein würfeln, mit {ka.oel} Öl und Salz auf einem Blech mischen.|5|25|Kartoffeln rösten',
'Hähnchen marinieren|{haehnchen} Hähnchen in Streifen schneiden. Mit {fl.oel} Öl, {fl.zitrone} Zitronensaft, {fl.knoblauch} Knoblauch, je 1 TL Oregano und Paprikapulver pro Person, Kreuzkümmel und Salz mischen.|6',
'Tzatziki rühren|{dip.gurke} Gurke raspeln und ausdrücken, mit {skyr} Skyr, {dip.knoblauch} Knoblauch und Salz verrühren.|4',
'Salat schneiden|{romana} Romana, {sa.gurke} Gurke, {tomate} Tomaten, {paprika} Paprika und {rzwiebel} Zwiebeln schneiden, mit {sa.zitrone} Zitronensaft mischen.|7',
'Hähnchen braten|In einer sehr heißen Pfanne 7 Minuten braten, bis es innen nicht mehr rosa ist.|7',
'Anrichten|Salat zuerst, dann Kartoffeln, Hähnchen und Tzatziki. {feta} Feta darüberbröseln.|2']);
R('burger-bowl','Burger-Bowl mit Ofen-Pommes','Burgergeschmack ohne Brötchen.','H',0,'Rind','Kartoffeln',[
'fl;Rinderhack;p;mince;.8;rinderhack 220','ka;Ofen-Pommes;c;cube;.75;kartoffel 220,oel 4','sa;Burger-Salat;v;salad;1;romana 180,tomate 200,gurke 150,rzwiebel 30','dip;Burgersauce;s;dip;1;skyr 100,senf 8,tmark 8','top;Parmesan;f;feta;1;parmesan 10'],
'Paprikapulver, Salz, Pfeffer, Essig, Gewürzgurken',[
'Pommes in den Ofen|Ofen auf 220 °C Umluft vorheizen. {kartoffel} Kartoffeln in dünne Stifte schneiden, mit {oel} Öl, Paprikapulver und Salz auf einem Blech verteilen.|7|25|Pommes backen',
'Salat schneiden|{romana} Romana, {tomate} Tomaten, {gurke} Gurke, {rzwiebel} Zwiebeln und ein paar Gewürzgurken schneiden.|8',
'Sauce rühren|{skyr} Skyr, {senf} Senf, {tmark} Tomatenmark und einen Schuss Essig verrühren.|2',
'Hack braten|{rinderhack} Hack ohne Öl in einer beschichteten Pfanne 8 Minuten krümelig und durch braten, kräftig würzen.|9',
'Anrichten|Salat, Hack und Pommes in Schüsseln geben, mit Sauce und {parmesan} Parmesan abschließen.|2']);
R('chili-con-carne','Chili con Carne, extra Gemüse','Der Klassiker zum Vorkochen.','H',0,'Rind','Hülsenfrüchte',[
'fl;Rinderhack;p;mince;.82;rinderhack 200','ch;Chili;v;red;.9;dosentom 300,paprika 200,zucchini 150,zwiebel 50,knoblauch 4,tmark 15,wasser 80','bo;Kidneybohnen und Mais;c;bean;1;kidney 100,mais 50','dip;Skyr;s;dip;1;skyr 100','av;Avocado;f;avo;1;avocado 30'],
'Kreuzkümmel, Chilipulver, Paprikapulver, Oregano, Backkakao, Salz',[
'Hack anbraten|{rinderhack} Hack in einem großen Topf ohne Öl scharf anbraten und zerteilen. Nebenbei {zwiebel} Zwiebeln und {knoblauch} Knoblauch hacken und zugeben.|8',
'Gemüse zugeben|{paprika} Paprika und {zucchini} Zucchini würfeln und in den Topf geben.|6',
'Köcheln|{tmark} Tomatenmark und die Gewürze kurz mitrösten, mit 1 TL Kakao abrunden. {dosentom} Tomaten und {wasser} Wasser zugeben.|2|15|Chili köchelt',
'Bohnen zugeben|{kidney} Bohnen und {mais} Mais abspülen und in den Topf geben. {avocado} Avocado würfeln.|4',
'Anrichten|Abschmecken und mit {skyr} Skyr und Avocado servieren.|1']);
R('bolognese','Vollkornnudeln mit Bolognese und Zucchini','Halb Nudeln, halb Gemüse, ganz viel Sauce.','H',0,'Rind','Nudeln',[
'nu;Vollkornnudeln;c;noodle;2.2;nudeln 55','so;Bolognese;s;red;.88;passata 250,moehre 80,zwiebel 40,knoblauch 4,tmark 12','fl;Rinderhack;p;mince;.82;rinderhack 220','ge;Zucchininudeln;v;zoodle;.85;zucchini 250','top;Parmesan;f;feta;1;parmesan 14'],
'Oregano, Lorbeerblatt, Salz, Pfeffer, frisches Basilikum',[
'Hack anbraten|Nudelwasser aufsetzen. {rinderhack} Hack in einem weiten Topf ohne Öl kräftig bräunen.|3|5|Hack bräunt',
'Gemüse hacken|{zwiebel} Zwiebeln, {knoblauch} Knoblauch und {moehre} Möhren sehr fein würfeln.|6',
'Sauce köcheln|Gemüse und {tmark} Tomatenmark 2 Minuten mitbraten, {passata} passierte Tomaten, Oregano und Lorbeer zugeben.|3|14|Sauce köchelt|1',
'Nudeln kochen|{nudeln} Nudeln ins kochende Wasser geben, nach Packung etwa 9 Minuten.|1|9|Nudeln kochen',
'Zucchini schneiden|{zucchini} Zucchini mit Sparschäler oder Spiralschneider in Streifen schneiden und die letzte Minute mit den Nudeln garen.|6',
'Anrichten|Abgießen, mit der Sauce mischen und mit {parmesan} Parmesan und Basilikum servieren.|2']);
R('fajita-wraps','Hähnchen-Fajitas im Vollkorn-Wrap','Zum Selberrollen am Tisch.','H',0,'Hähnchen','Brot & Wraps',[
'fl;Fajita-Hähnchen;p;strip;.76;haehnchen 200,oel 3,limette 8','wr;Vollkorn-Wrap;c;bread;1;wrap 62','ge;Paprika und Zwiebel;v;roast;.75;paprika 250,zwiebel 80,champ 100','sa;Tomatensalsa und Salat;v;salad;1;tomate 150,romana 150,limette 8','dip;Skyr;s;dip;1;skyr 80','av;Avocado;f;avo;1;avocado 30'],
'Kreuzkümmel, Paprikapulver geräuchert, Chilipulver, Salz, frischer Koriander',[
'Schneiden|{paprika} Paprika, {zwiebel} Zwiebeln und {champ} Champignons in Streifen schneiden. {haehnchen} Hähnchen in Streifen schneiden, mit {fl.limette} Limettensaft und Gewürzen mischen.|10',
'Gemüse rösten|Gemüse ohne Öl in einer sehr heißen Pfanne ausbreiten, nur zweimal wenden.|1|7|Gemüse röstet',
'Salsa machen|{tomate} Tomaten klein würfeln, mit {sa.limette} Limettensaft, Salz und Koriander mischen. {romana} Romana in Streifen schneiden.|5',
'Hähnchen braten|Gemüse herausnehmen. Hähnchen mit {oel} Öl 6 Minuten durchbraten.|7|||2',
'Anrichten|{wrap} Wraps kurz in der Pfanne wärmen, {avocado} Avocado aufschneiden. Mit allem und {skyr} Skyr füllen, übriges Gemüse als Salat dazu.|3']);
R('steak-bohnen','Hüftsteak mit grünen Bohnen und Kartoffeln','Restaurantteller in einer halben Stunde.','H',0,'Rind','Kartoffeln',[
'fl;Hüftsteak;p;strip;.78;steak 205,oel 3','ka;Drillinge;c;cube;.95;kartoffel 220','ge;Bohnen und Tomaten;v;beans;.85;gbohnen 300,tomate 150,rzwiebel 30,oel 3','dip;Kräuterquark;s;dip;1;quark 120,milch 20'],
'Rosmarin, Salz, Pfeffer, frischer Schnittlauch',[
'Kartoffeln kochen|Steak aus dem Kühlschrank nehmen. {kartoffel} Kartoffeln halbieren und in Salzwasser aufsetzen.|4|18|Kartoffeln kochen',
'Bohnen und Quark|{gbohnen} Bohnen putzen, {rzwiebel} Zwiebeln in Streifen schneiden, {tomate} Tomaten halbieren. {quark} Quark mit {milch} Milch, Schnittlauch und Salz verrühren.|9',
'Bohnen garen|Bohnen für die letzten 10 Minuten zu den Kartoffeln geben, sie müssen ganz durchgaren.|1|10|Bohnen kochen',
'Steak braten|{steak} Steak trocken tupfen und mit {fl.oel} Öl je Seite 2 bis 3 Minuten sehr heiß braten, dann salzen.|7|5|Steak ruht',
'Bohnen schwenken|Zwiebeln und Tomaten mit {ge.oel} Öl in der Steakpfanne 2 Minuten braten, Bohnen und Rosmarin zugeben.|3|||3',
'Anrichten|Steak quer zur Faser aufschneiden und mit Kartoffeln, Bohnen und Quark servieren.|2']);
R('schweinefilet-pilze','Schweinefilet in Pilzrahm mit Blumenkohlstampf','Cremig ohne Sahne.','H',0,'Schwein','Kartoffeln',[
'fl;Schweinefilet;p;chunk;.78;schwein 180,oel 3','pi;Pilzrahm;s;mush;.75;champ 250,zwiebel 40,quark 60,milch 60,senf 6,oel 2','st;Blumenkohl-Kartoffel-Stampf;v;white;.95;blumenkohl 280,milch 30','ka;Kartoffeln;c;cube;.95;kartoffel 160','ge;Erbsen;f;bean;1;erbsen 60'],
'Muskat, Paprikapulver, Salz, Pfeffer, frische Petersilie',[
'Stampf aufsetzen|{kartoffel} Kartoffeln klein würfeln, {blumenkohl} Blumenkohl in Röschen teilen und in Salzwasser aufsetzen.|6|16|Kartoffeln und Blumenkohl kochen',
'Pilze schneiden|{champ} Champignons in Scheiben schneiden, {zwiebel} Zwiebeln würfeln, {schwein} Filet in 2 cm dicke Medaillons schneiden.|7',
'Filet braten|Medaillons mit {fl.oel} Öl je Seite 3 Minuten braten, würzen und herausnehmen.|7|5|Filet ruht',
'Pilzrahm|Pilze und Zwiebeln mit {pi.oel} Öl in derselben Pfanne 6 Minuten braten. Vom Herd nehmen und {quark} Quark, {pi.milch} Milch und {senf} Senf einrühren, nicht mehr kochen.|8',
'Stampfen|Abgießen und mit {st.milch} Milch und Muskat grob stampfen. {erbsen} Erbsen kurz in heißem Wasser garen und unterheben.|4|||1',
'Anrichten|Filet im Pilzrahm kurz erwärmen, bis es durch ist, und mit Stampf und Petersilie servieren.|1']);
R('couscous-salat','Couscous-Salat mit Hähnchen und Feta','Schnell gemacht und ideal fürs Büro.','H',0,'Hähnchen','Couscous & Bulgur',[
'fl;Hähnchen;p;strip;.76;haehnchen 210,oel 3','co;Vollkorn-Couscous;c;grain;2.3;couscous 50','sa;Gemüsesalat;v;salad;1;gurke 200,tomate 200,paprika 200,rucola 40,zitrone 15,oel 3','dip;Harissa-Skyr;s;dip;1;skyr 80,ajvar 15','fe;Feta;f;feta;1;feta 25'],
'Kreuzkümmel, Paprikapulver, Harissa, Salz, frische Minze',[
'Hähnchen braten|{haehnchen} Hähnchen waagerecht halbieren, mit Kreuzkümmel, Paprikapulver und Salz würzen und mit {fl.oel} Öl bei mittlerer Hitze braten, einmal wenden.|5|10|Hähnchen brät',
'Couscous quellen|{couscous} Couscous mit der 1,2-fachen Menge kochendem Salzwasser übergießen und abdecken.|2|6|Couscous quillt',
'Gemüse schneiden|{gurke} Gurke, {tomate} Tomaten und {paprika} Paprika klein würfeln.|9',
'Mischen|Gemüse, Couscous, {rucola} Rucola, {zitrone} Zitronensaft und {sa.oel} Öl mischen. {skyr} Skyr mit {ajvar} Ajvar und Harissa verrühren.|3',
'Anrichten|Hähnchen prüfen, dass es durch ist, und aufschneiden. Mit {feta} Feta, Minze und Dip servieren.|3']);
R('koefte','Köfte mit Bulgur und Tomatensalat','Saftig, mit Minze und Skyr.','H',0,'Rind','Couscous & Bulgur',[
'fl;Köfte;p;mince;.8;rinderhack 220,zwiebel 25,knoblauch 3,oel 2','bu;Bulgur;c;grain;2.5;bulgur 45,ajvar 10','sa;Hirtensalat;v;salad;1;tomate 250,gurke 200,paprika 150,rzwiebel 20,zitrone 12,oel 2','dip;Minz-Skyr;s;dip;1;skyr 100','fe;Feta;f;feta;1;feta 15'],
'Kreuzkümmel, Paprikapulver, Chiliflocken, Salz, 1 Bund Petersilie, frische Minze',[
'Bulgur aufsetzen|{bulgur} Bulgur mit der doppelten Menge Salzwasser und {ajvar} Ajvar aufkochen, Deckel drauf, Herd aus.|3|15|Bulgur quillt',
'Köfte formen|{zwiebel} Zwiebeln reiben, {knoblauch} Knoblauch pressen. Mit {rinderhack} Hack, Petersilie, Kreuzkümmel, Paprikapulver und Salz verkneten und zu länglichen Röllchen formen.|9',
'Köfte braten|Mit {fl.oel} Öl bei mittlerer Hitze durchbraten, nach der Hälfte wenden.|2|9|Köfte braten',
'Salat und Dip|{tomate} Tomaten, {gurke} Gurke, {paprika} Paprika und {rzwiebel} Zwiebeln würfeln, mit {zitrone} Zitronensaft und {sa.oel} Öl mischen. {skyr} Skyr mit Minze verrühren.|10',
'Anrichten|Alles auf Teller geben, {feta} Feta und Chili über den Salat streuen.|2']);
R('caesar-salat','Caesar Salad mit Hähnchen und Croutons','Leichtes Dressing, echte Portion.','H',0,'Hähnchen','Brot & Wraps',[
'fl;Hähnchen;p;strip;.76;haehnchen 160,oel 3','cr;Vollkorn-Croutons;c;bread;.85;toast 60,oel 3','sa;Salat;v;salad;1;romana 300,gurke 150,tomate 200','dip;Caesar-Dressing;s;dip;1;skyr 110,senf 6,zitrone 12,knoblauch 2,wasser 15','top;Parmesan und Ei;f;egg;1;parmesan 15,ei 28'],
'Essig, Salz, Pfeffer',[
'Eier und Hähnchen|{ei} Eier 9 Minuten hart kochen. {haehnchen} Hähnchen waagerecht halbieren, würzen und mit {fl.oel} Öl bei mittlerer Hitze braten, einmal wenden.|5|10|Hähnchen brät, Eier kochen',
'Croutons rösten|Ofen oder Airfryer auf 200 °C stellen. {toast} Toast würfeln, mit {cr.oel} Öl mischen und knusprig backen.|3|7|Croutons rösten',
'Dressing rühren|{skyr} Skyr, {senf} Senf, {zitrone} Zitronensaft, {knoblauch} Knoblauch, {wasser} Wasser und einen Schuss Essig verrühren.|3',
'Salat schneiden|{romana} Romana, {gurke} Gurke und {tomate} Tomaten schneiden.|6',
'Anrichten|Hähnchen prüfen, dass es durch ist, und aufschneiden. Salat mit Dressing mischen, mit Hähnchen, Eiern, Croutons und {parmesan} Parmesan servieren.|4']);
R('wrap-pizza','Knusprige Wrap-Pizza mit Schinken','Pizzaabend in 25 Minuten, dazu ein großer Salat.','H',0,'Schwein','Brot & Wraps',[
'pi;Wrap-Boden;c;bread;.9;wrap 62','so;Belag;v;red;.8;passata 80,champ 120,paprika 100','fl;Kochschinken;p;ham;1;schinken 120','mo;Mozzarella;p;feta;.9;mozz 80','sa;Beilagensalat;v;salad;1;rucola 50,gurke 200,tomate 200,zitrone 12,oel 4','hk;Hüttenkäse;s;cream;1;hk 100'],
'Oregano, Knoblauchpulver, Salz, Pfeffer, frisches Basilikum',[
'Belag vorbereiten|Ofen auf 220 °C Umluft vorheizen. {champ} Champignons und {paprika} Paprika in dünne Scheiben schneiden, {mozz} Mozzarella zupfen.|7',
'Belegen und backen|{wrap} Wraps auf Bleche legen, mit {passata} passierten Tomaten, Oregano und Knoblauchpulver bestreichen. Gemüse, {schinken} Schinken und Mozzarella darauf verteilen.|5|10|Pizza backt',
'Salat machen|{gurke} Gurke und {tomate} Tomaten schneiden, mit {rucola} Rucola, {zitrone} Zitronensaft und {oel} Öl mischen.|7',
'Anrichten|Pizza mit Basilikum bestreuen. {hk} Hüttenkäse auf den Salat geben.|1']);
R('gnocchi-pfanne','Gnocchi-Pfanne mit Hähnchen und Spinat','Eine Pfanne, viel Geschmack.','H',0,'Hähnchen','Kartoffeln',[
'gn;Gnocchi;c;cube;1;gnocchi 120,oel 3','fl;Hähnchen;p;chunk;.76;haehnchen 180,oel 2','ge;Spinat, Tomaten und Zucchini;v;green;.75;spinat 200,tomate 250,zucchini 200,knoblauch 4','so;Quarksauce;s;dip;1;quark 80,milch 40','top;Parmesan;f;feta;1;parmesan 10'],
'Muskat, Salz, Pfeffer, frisches Basilikum',[
'Hähnchen anbraten|{haehnchen} Hähnchen würfeln, würzen und mit {fl.oel} Öl in einer großen Pfanne braten, einmal wenden.|5|6|Hähnchen brät',
'Gemüse schneiden|{zucchini} Zucchini würfeln, {tomate} Tomaten halbieren, {knoblauch} Knoblauch hacken.|6',
'Gnocchi braten|Hähnchen prüfen, dass es durch ist, und herausnehmen. {gnocchi} Gnocchi mit {gn.oel} Öl 5 Minuten goldbraun braten.|6|||1',
'Gemüse zugeben|Zucchini, Tomaten und Knoblauch 5 Minuten mitbraten, {spinat} Spinat unterheben.|6',
'Anrichten|Pfanne vom Herd nehmen, {quark} Quark mit {milch} Milch und Muskat verrühren und mit dem Hähnchen unterheben. {parmesan} Parmesan und Basilikum darüber.|2']);
R('paprika-geschnetzeltes','Paprika-Geschnetzeltes mit Pute','Hausmannskost mit doppelt Paprika.','H',0,'Pute','Reis',[
'fl;Putenstreifen;p;strip;.76;pute 210,oel 4','so;Paprikasauce;v;red;.85;paprika 300,passata 150,zwiebel 60,champ 100,tmark 12,wasser 60','qu;Quark;s;dip;1;quark 70','reis;Basmatireis;c;rice;2.7;basmati 50','sa;Gurkensalat;v;cuke;1;gurke 250,zitrone 8'],
'Paprikapulver edelsüß, Majoran, Salz, Pfeffer, frischer Dill',[
'Reis aufsetzen|{basmati} Reis abspülen, mit der 1,5-fachen Menge Wasser aufkochen, Deckel drauf, kleinste Hitze.|3|14|Reis quillt',
'Pute anbraten|{pute} Pute in Streifen schneiden und mit {oel} Öl 5 Minuten scharf anbraten, herausnehmen.|8',
'Sauce kochen|{paprika} Paprika, {zwiebel} Zwiebeln und {champ} Champignons in Streifen schneiden und in der Pfanne anbraten. {tmark} Tomatenmark, Paprikapulver, {passata} passierte Tomaten und {wasser} Wasser zugeben.|9|7|Sauce köchelt',
'Gurkensalat|{gurke} Gurke hobeln, mit {zitrone} Zitronensaft, Dill und Salz mischen.|4',
'Anrichten|Pute in der Sauce 2 Minuten fertig garen. Vom Herd nehmen und {quark} Quark einrühren. Mit Reis und Gurkensalat servieren.|3']);
R('beef-broccoli','Beef & Broccoli mit Reis','Wie vom Asia-Imbiss, nur mit mehr Brokkoli.','H',0,'Rind','Reis',[
'fl;Rindfleisch;p;strip;.78;steak 230,tamari 10,oel 3','ge;Brokkoli und Möhren;v;broc;.85;brokkoli 350,moehre 100,wasser 40','reis;Basmatireis;c;rice;2.7;basmati 50','so;Ingwersauce;s;none;1;tamari 15,ingwer 8,knoblauch 3,wasser 30,limette 8','kern;Sesam und Sesamöl;f;seed;1;sesam 5,sesamoel 3'],
'Speisestärke, Chiliflocken',[
'Reis aufsetzen|{basmati} Reis abspülen, mit der 1,5-fachen Menge Wasser aufkochen, Deckel drauf, kleinste Hitze.|3|14|Reis quillt',
'Fleisch schneiden|{steak} Rindfleisch quer zur Faser in dünne Streifen schneiden, mit {fl.tamari} Tamari und ½ TL Stärke pro Person mischen.|6',
'Brokkoli dämpfen|{brokkoli} Brokkoli in Röschen teilen, {moehre} Möhren in dünne Scheiben schneiden. Mit {ge.wasser} Wasser in einer großen Pfanne zugedeckt garen.|6|5|Brokkoli dämpft',
'Sauce rühren|{ingwer} Ingwer und {knoblauch} Knoblauch reiben, mit {so.tamari} Tamari, {limette} Limettensaft und {so.wasser} Wasser verrühren.|3',
'Fleisch braten|Gemüse herausnehmen. Fleisch mit {oel} Öl 3 Minuten sehr heiß braten, Sauce zugeben und eindicken lassen.|5|||3',
'Anrichten|Gemüse unterheben, mit Reis, {sesam} Sesam und {sesamoel} Sesamöl servieren.|1']);
R('ofenkartoffel','Ofenkartoffel mit Kräuterquark und Hähnchen','Braucht eine Stunde, davon kochst du kaum 20 Minuten.','H',0,'Hähnchen','Kartoffeln',[
'ka;Ofenkartoffel;c;cube;.88;kartoffel 250','fl;Hähnchen;p;strip;.76;haehnchen 170,oel 4','qu;Kräuterquark;s;dip;1;quark 160,milch 25','ge;Paprikagemüse;v;roast;.75;paprika 200,zucchini 200,oel 3','sa;Gurkensalat;v;cuke;1;gurke 200,radies 60,zitrone 8'],
'Paprikapulver, Kümmel, Salz, Pfeffer, frischer Schnittlauch',[
'Kartoffeln in den Ofen|Ofen auf 210 °C Umluft vorheizen. {kartoffel} Kartoffeln waschen, längs halbieren, salzen und mit der Schnittfläche nach unten aufs Blech legen.|4|40|Kartoffeln backen',
'Quark und Salat|{quark} Quark mit {milch} Milch, Schnittlauch, Salz und Kümmel verrühren. {gurke} Gurke und {radies} Radieschen in Scheiben schneiden, mit {zitrone} Zitronensaft mischen.|8|10|Pause: 10 Minuten nichts zu tun',
'Gemüse schneiden|{paprika} Paprika und {zucchini} Zucchini in Streifen, {haehnchen} Hähnchen in Streifen schneiden.|7|||2',
'Braten|Gemüse mit {ge.oel} Öl 5 Minuten braten und herausnehmen. Hähnchen mit {fl.oel} Öl und Paprikapulver 6 Minuten durchbraten.|13',
'Anrichten|Kartoffeln mit Quark füllen, Hähnchen, Gemüse und Salat dazu.|2']);
R('hackbaellchen','Hackbällchen in Tomatensauce mit Blumenkohlpüree','Komfortessen mit wenig Kohlenhydraten.','H',0,'Rind','Nur Gemüse',[
'fl;Hackbällchen;p;mince;.82;rinderhack 180,quark 40,hafer 15,oel 3','so;Tomatensauce;s;red;.85;passata 250,zwiebel 40,knoblauch 4','pu;Blumenkohlpüree;v;white;.95;blumenkohl 400,milch 40','ge;Erbsen;c;bean;1;erbsen 110','top;Parmesan;f;feta;1;parmesan 12'],
'Senf, Oregano, Muskat, Salz, Pfeffer, frisches Basilikum',[
'Blumenkohl aufsetzen|{blumenkohl} Blumenkohl in Röschen teilen und in wenig Salzwasser zugedeckt garen.|4|14|Blumenkohl gart',
'Bällchen formen|{rinderhack} Hack mit {quark} Quark, {hafer} Haferflocken, 1 TL Senf pro Person, Salz und Pfeffer verkneten und zu Bällchen rollen.|7',
'Anbraten|Bällchen mit {oel} Öl in einer weiten Pfanne braten, einmal wenden.|1|6|Bällchen bräunen',
'Zwiebeln hacken|{zwiebel} Zwiebeln und {knoblauch} Knoblauch fein hacken.|3',
'Sauce dazu|Zwiebeln, Knoblauch, {passata} passierte Tomaten und Oregano zugeben, Deckel drauf.|2|10|Bällchen garen in der Sauce|3',
'Püree und Erbsen|Blumenkohl abgießen, mit {milch} Milch und Muskat pürieren. {erbsen} Erbsen 4 Minuten in heißem Wasser garen.|7',
'Anrichten|Püree auf die Teller, Bällchen, Sauce und Erbsen darauf, mit {parmesan} Parmesan und Basilikum bestreuen.|1']);
R('schwein-sauerkraut','Schweinefilet mit Sauerkraut und Kartoffeln','Deutsch, deftig und erstaunlich leicht.','H',0,'Schwein','Kartoffeln',[
'fl;Schweinefilet;p;chunk;.78;schwein 205,oel 4','kr;Apfel-Sauerkraut;v;kraut;.9;gkraut 250,moehre 100,apfel 60,zwiebel 40,wasser 60','ka;Kartoffeln;c;cube;.95;kartoffel 220','dip;Senfquark;s;dip;1;quark 90,senf 10,milch 15','gr;Grüne Bohnen;v;beans;.95;gbohnen 150'],
'Lorbeerblatt, Kümmel, Majoran, Salz, Pfeffer, frischer Schnittlauch',[
'Kartoffeln kochen|{kartoffel} Kartoffeln schälen, 3 cm groß würfeln und in Salzwasser aufsetzen.|5|17|Kartoffeln kochen',
'Sauerkraut schmoren|{zwiebel} Zwiebeln und {apfel} Apfel würfeln, {moehre} Möhren raspeln. Mit {gkraut} Sauerkraut, {wasser} Wasser, Lorbeer und Kümmel zugedeckt schmoren.|7|14|Sauerkraut schmort',
'Bohnen dazu|{gbohnen} Bohnen putzen und zu den Kartoffeln geben, mindestens 10 Minuten mitkochen.|3|10|Bohnen kochen',
'Filet braten|{schwein} Filet in Medaillons schneiden, mit Majoran, Salz und Pfeffer würzen. Mit {oel} Öl je Seite 3 bis 4 Minuten durchbraten.|10',
'Anrichten|{quark} Quark mit {senf} Senf, {milch} Milch und Schnittlauch verrühren. Alles zusammen servieren.|3']);
R('puten-wrap','Großer Puten-Wrap mit Krautsalat','Perfekt für die Mittagspause.','H',0,'Pute','Brot & Wraps',[
'wr;Vollkorn-Wrap;c;bread;1;wrap 80','fl;Pute;p;strip;.76;pute 180,oel 5','kr;Krautsalat;v;cabbage;1;wkohl 150,rkohl 100,moehre 100,zitrone 12','ge;Salat und Tomate;v;salad;1;romana 100,tomate 150,gurke 100','dip;Kräuter-Skyr;s;dip;1;skyr 120,senf 6','fe;Feta;f;feta;1;feta 20'],
'Paprikapulver, Currypulver, Salz, Pfeffer, frische Petersilie',[
'Krautsalat kneten|{wkohl} Weißkohl und {rkohl} Rotkohl fein hobeln, {moehre} Möhren raspeln. Mit {zitrone} Zitronensaft und Salz 1 Minute kneten.|8|10|Krautsalat zieht',
'Pute braten|{pute} Pute in Streifen schneiden, mit Paprika- und Currypulver würzen und mit {oel} Öl 6 Minuten durchbraten.|9',
'Rest schneiden|{romana} Romana, {tomate} Tomaten und {gurke} Gurke schneiden. {skyr} Skyr mit {senf} Senf und Petersilie verrühren.|5',
'Anrichten|{wrap} Wraps kurz erwärmen, mit Dip, Salat, Pute und {feta} Feta füllen und rollen. Restlichen Krautsalat dazu.|3']);
R('lasagne-pfanne','Lasagne-Pfanne mit Hüttenkäse','Lasagnegeschmack ohne Schichten.','H',0,'Rind','Nudeln',[
'nu;Vollkornnudeln;c;noodle;2.2;nudeln 50','fl;Rinderhack;p;mince;.82;rinderhack 160','so;Tomatensauce;v;red;.88;dosentom 300,aubergine 150,zucchini 150,spinat 80,zwiebel 40,knoblauch 4,wasser 150','hk;Hüttenkäse;s;cream;1;hk 100','mo;Mozzarella;f;feta;1;mozz 40'],
'Oregano, Thymian, Muskat, Salz, Pfeffer, frisches Basilikum',[
'Hack anbraten|{rinderhack} Hack ohne Öl in einer tiefen Pfanne kräftig bräunen.|2|5|Hack bräunt',
'Gemüse schneiden|{zwiebel} Zwiebeln und {knoblauch} Knoblauch hacken, {aubergine} Aubergine und {zucchini} Zucchini klein würfeln.|8',
'Alles in die Pfanne|Gemüse 3 Minuten mitbraten. {dosentom} Tomaten, {wasser} Wasser, Oregano, Thymian und {nudeln} kurze Nudeln zugeben, Deckel drauf, ab und zu rühren.|5|12|Nudeln garen in der Sauce',
'Käse vorbereiten|{mozz} Mozzarella zupfen, {hk} Hüttenkäse mit Muskat und Pfeffer würzen.|2',
'Überbacken|{spinat} Spinat unterheben, Hüttenkäse und Mozzarella daraufgeben, Deckel drauf.|2|3|Käse schmilzt|3',
'Anrichten|Mit Basilikum bestreuen und aus der Pfanne servieren.|1']);
R('tikka','Hähnchen Tikka mit Reis und Raita','Cremige Sauce aus Tomate und Skyr.','H',0,'Hähnchen','Reis',[
'fl;Hähnchen;p;chunk;.78;haehnchen 185,oel 4','so;Tikka-Sauce;v;curry;.85;passata 200,blumenkohl 200,paprika 150,zwiebel 50,ingwer 8,knoblauch 4,wasser 60','reis;Basmatireis;c;rice;2.7;basmati 50','ra;Raita;s;dip;1;skyr 120,gurke 80','ge;Erbsen;f;bean;1;erbsen 50'],
'Garam Masala, Kurkuma, Paprikapulver, Kreuzkümmel, Salz, frischer Koriander',[
'Reis aufsetzen|{basmati} Reis abspülen, mit der 1,5-fachen Menge Wasser aufkochen, Deckel drauf, kleinste Hitze.|3|14|Reis quillt',
'Hähnchen anbraten|{haehnchen} Hähnchen würfeln, würzen und mit {oel} Öl in einer großen Pfanne anbraten, einmal wenden.|5|5|Hähnchen bräunt',
'Gemüse schneiden|{zwiebel} Zwiebeln, {ingwer} Ingwer und {knoblauch} Knoblauch hacken, {blumenkohl} Blumenkohl in kleine Röschen, {paprika} Paprika in Würfel schneiden.|8',
'Sauce köcheln|Alles zum Hähnchen geben, pro Person 2 TL Garam Masala und ½ TL Kurkuma mitrösten. {passata} passierte Tomaten und {wasser} Wasser zugeben.|3|11|Tikka köchelt',
'Raita rühren|{gurke} Gurke raspeln und mit {skyr} Skyr, Kreuzkümmel und Salz verrühren. {erbsen} Erbsen für 4 Minuten in die Sauce geben.|4',
'Anrichten|Mit Reis, Raita und Koriander servieren.|1']);

/* ===== Frühstück ===== */
R('beeren-skyr','Beeren-Skyr mit Hafer und Leinsamen','Der schnellste Start in den Tag.','F',1,'Skyr & Quark','Hafer',[
'sk;Skyr;p;cream;1;skyr 330','be;Beeren;v;berry;1;beeren 200','ha;Haferflocken;c;oats;1;hafer 35','le;Leinsamen und Hanf;f;seed;1;lein 8,hanf 5'],
'Zimt',[
'Beeren erwärmen|{beeren} Beeren in einem kleinen Topf oder in der Mikrowelle auftauen.|1|3|Beeren tauen auf',
'Hafer rösten|{hafer} Haferflocken ohne Fett in einer Pfanne goldbraun rösten.|4',
'Anrichten|{skyr} Skyr in Schüsseln geben, Beeren, Hafer, {lein} Leinsamen, {hanf} Hanfsamen und Zimt darauf.|2']);
R('golden-porridge','Golden Porridge mit Heidelbeeren','Warm, cremig, mit Kurkuma und Ingwer.','F',1,'Skyr & Quark','Hafer',[
'po;Kurkuma-Porridge;c;oats;1;hafer 40,wasser 200,moehre 60,ingwer 3','sk;Protein-Skyr;p;cream;1;skyr 200,pulver 18','be;Heidelbeeren;v;berry;1;heidel 150','ch;Chia;f;seed;1;chia 7'],
'Kurkuma, Zimt, Pfeffer, Salz',[
'Möhre raspeln|{moehre} Möhren und {ingwer} Ingwer fein raspeln.|3',
'Porridge kochen|{hafer} Haferflocken, Möhren, Ingwer, {chia} Chiasamen, {wasser} Wasser, ½ TL Kurkuma pro Person, Zimt und je eine Prise Pfeffer und Salz aufkochen.|2|6|Porridge quillt',
'Skyr anrühren|{skyr} Skyr mit {pulver} Proteinpulver glatt rühren. {heidel} Heidelbeeren auftauen.|3',
'Anrichten|Porridge in Schüsseln geben, Skyr und Heidelbeeren darauf.|1']);
R('chia-pudding','Himbeer-Chia-Pudding zum Vorbereiten','Abends anrühren, morgens löffeln.','F',1,'Skyr & Quark','Obst',[
'pu;Chia-Pudding;p;cream;1;skyr 220,pulver 20,sdrink 150','ch;Chiasamen;s;seed;1;chia 18','hi;Himbeeren;v;berry;1;himbeer 200','ba;Hafer;c;oats;1;hafer 20'],
'Zimt',[
'Abends anrühren|{skyr} Skyr, {pulver} Proteinpulver und {sdrink} Sojadrink glatt rühren. {chia} Chiasamen und {hafer} Haferflocken unterrühren. In Gläsern über Nacht in den Kühlschrank stellen.|5',
'Himbeeren vorbereiten|{himbeer} Himbeeren über Nacht im Kühlschrank auftauen lassen und morgens leicht zerdrücken.|2',
'Anrichten|Himbeeren auf den Pudding geben, mit Zimt bestreuen.|1']);
R('tofu-ruehrei','Tofu-Rührei mit Spinat auf Roggenbrot','Goldgelb durch Kurkuma, ganz ohne Ei.','F',1,'Tofu & Soja','Brot & Wraps',[
'to;Tofu-Rührei;p;scramble;.88;tofu 220','eda;Edamame;p;bean;1;edamame 50','ge;Spinat und Tomaten;v;green;.8;spinat 100,tomate 150,oel 1','br;Roggenvollkornbrot;c;bread;1;rbrot 50','sa;Gurke;f;cuke;1;gurke 100'],
'Kurkuma, Kala Namak oder Salz, Pfeffer, Schnittlauch',[
'Tofu braten|{tofu} Tofu mit den Händen zerbröseln. Mit {oel} Öl, ½ TL Kurkuma pro Person und Pfeffer braten, selten rühren.|4|5|Tofu bräunt',
'Gemüse schneiden|{tomate} Tomaten halbieren, {gurke} Gurke in Scheiben schneiden, {rbrot} Brot toasten.|4',
'Spinat dazu|{edamame} Edamame, Tomaten und {spinat} Spinat zum Tofu geben und 3 Minuten garen.|4|||1',
'Anrichten|Mit Kala Namak oder Salz würzen und mit Brot, Gurke und Schnittlauch servieren.|1']);
R('gruene-smoothie-bowl','Grüne Smoothie-Bowl mit Beeren','Spinat, den man nicht schmeckt.','F',1,'Skyr & Quark','Obst',[
'sm;Grüner Smoothie;p;smooth;1;skyr 250,pulver 18,spinat 80','ba;Banane;c;banana;1;banane 90','be;Beeren;v;berry;1;beeren 120','ha;Haferflocken;c;oats;1;hafer 15','hf;Hanfsamen;f;seed;1;hanf 10'],
'Ingwer gemahlen',[
'Mixen|{spinat} Spinat, die Hälfte der Banane (insgesamt {banane}), {skyr} Skyr, {pulver} Proteinpulver und etwas Ingwer cremig mixen. Bei Bedarf einen Schluck Wasser zugeben.|5',
'Topping schneiden|Die restliche Banane in Scheiben schneiden, {beeren} Beeren antauen lassen.|2',
'Anrichten|In Schüsseln füllen, mit Banane, Beeren, {hafer} Haferflocken und {hanf} Hanfsamen belegen.|1']);
R('gemuese-omelett','Gemüse-Omelett mit Hüttenkäse und Avocado','Herzhaft und sehr sättigend.','F',1,'Ei','Brot & Wraps',[
'om;Omelett;p;scramble;.9;ei 110,eiklar 100','ge;Pilze, Spinat und Tomaten;v;green;.75;champ 120,spinat 80,tomate 100,oel 2','hk;Hüttenkäse;s;cream;1;hk 120','br;Roggenvollkornbrot;c;bread;1;rbrot 30','av;Avocado;f;avo;1;avocado 20'],
'Kurkuma, Salz, Pfeffer, frischer Schnittlauch',[
'Gemüse braten|{champ} Champignons in Scheiben schneiden, {tomate} Tomaten halbieren. Mit {oel} Öl 4 Minuten braten, {spinat} Spinat unterheben.|8',
'Omelett stocken|{ei} Eier mit {eiklar} Eiklar, Kurkuma, Salz und Pfeffer verquirlen und über das Gemüse gießen. Deckel drauf, kleine Hitze.|2|6|Omelett stockt',
'Beilagen|{rbrot} Brot toasten, {avocado} Avocado in Scheiben schneiden.|3',
'Anrichten|Omelett mit {hk} Hüttenkäse, Avocado, Brot und Schnittlauch servieren.|1']);
R('quark-pancakes','Protein-Pancakes mit Quark und Beeren','Fluffig, ohne Mehl.','F',0,'Skyr & Quark','Hafer',[
'pa;Pancakes;p;bread;.9;quark 130,eiklar 80,ei 55,pulver 10','ha;Haferflocken;c;oats;1;hafer 40','be;Beerensauce;v;berry;1;beeren 200','qu;Quark-Topping;s;cream;1;quark 60','oe;Olivenöl;f;none;1;oel 2'],
'Backpulver, Zimt, Salz',[
'Teig mixen|{hafer} Haferflocken, {pa.quark} Quark, {eiklar} Eiklar, {ei} Eier, {pulver} Proteinpulver, ½ TL Backpulver pro Person und Zimt glatt mixen.|4|3|Teig quillt',
'Beeren aufkochen|{beeren} Beeren in einem kleinen Topf erhitzen.|1|8|Beeren köcheln ein',
'Pancakes backen|Pfanne mit {oel} Öl auspinseln. Kleine Pancakes bei mittlerer Hitze je Seite 2 Minuten backen.|11|||1',
'Anrichten|Mit {qu.quark} Quark und Beerensauce servieren.|1']);
R('fruehstueck-wrap','Frühstücks-Wrap mit Ei und Pute','Zum Mitnehmen ins Büro.','F',0,'Ei','Brot & Wraps',[
'wr;Vollkorn-Wrap;c;bread;1;wrap 55','ei;Rührei;p;scramble;.88;ei 55,eiklar 130','pu;Putenaufschnitt;p;ham;1;aufschnitt 60','ge;Paprika und Salat;v;salad;1;paprika 120,romana 60,tomate 120','hk;Hüttenkäse;s;cream;1;hk 60','oe;Olivenöl;f;none;1;oel 2'],
'Paprikapulver, Salz, Pfeffer, Schnittlauch',[
'Gemüse schneiden|{paprika} Paprika, {romana} Romana und {tomate} Tomaten in Streifen schneiden.|4',
'Rührei braten|{ei} Eier und {eiklar} Eiklar verquirlen, würzen und mit {oel} Öl unter Rühren stocken lassen.|4',
'Anrichten|{wrap} Wraps kurz erwärmen, mit {hk} Hüttenkäse bestreichen, {aufschnitt} Pute, Rührei und Gemüse darauf und rollen. Rest als Salat dazu.|3']);
R('huettenkaese-brot','Hüttenkäse-Brot mit Ei und Tomate','Abendbrotklassiker, der auch morgens funktioniert.','F',0,'Skyr & Quark','Brot & Wraps',[
'br;Roggenvollkornbrot;c;bread;1;rbrot 75','hk;Hüttenkäse;p;cream;1;hk 200','sc;Putenaufschnitt;p;ham;1;aufschnitt 40','ei;Gekochtes Ei;f;egg;1;ei 55','ge;Tomaten, Gurke und Radieschen;v;salad;1;tomate 150,gurke 150,radies 50'],
'Kresse, Salz, Pfeffer',[
'Eier kochen|{ei} Eier in kochendes Wasser legen, 8 Minuten.|2|8|Eier kochen',
'Gemüse schneiden|{tomate} Tomaten, {gurke} Gurke und {radies} Radieschen in Scheiben schneiden.|5',
'Brote belegen|{rbrot} Brot toasten, mit {aufschnitt} Pute und {hk} Hüttenkäse belegen.|3',
'Anrichten|Eier abschrecken, schälen und in Scheiben darauflegen. Mit Gemüse und Kresse servieren.|2']);
R('apfel-zimt-quark','Apfel-Zimt-Quark mit Knusperhafer','Schmeckt wie Apfelkuchen.','F',0,'Skyr & Quark','Hafer',[
'qu;Quarkcreme;p;cream;1;quark 320,milch 50','ap;Warmer Zimtapfel;v;apple;.85;apfel 180,wasser 30,zitrone 5','ha;Knusperhafer;c;oats;1;hafer 25','ke;Kürbiskerne;f;seed;1;kkerne 10'],
'Zimt, Vanille',[
'Apfel dünsten|{apfel} Apfel würfeln, mit {wasser} Wasser, {zitrone} Zitronensaft und Zimt zugedeckt dünsten.|4|5|Apfel dünstet',
'Hafer rösten|{hafer} Haferflocken und {kkerne} Kürbiskerne ohne Fett in einer Pfanne rösten.|4',
'Anrichten|{quark} Quark mit {milch} Milch und Vanille cremig rühren, Apfel und Knusperhafer darauf.|2']);

/* ===== Snacks ===== */
R('edamame-limette','Edamame mit Limette und Chili','Zum Knabbern statt Chips.','S',1,'Tofu & Soja','Hülsenfrüchte',[
'ed;Edamame;p;bean;1;edamame 170','ge;Möhren und Paprika;v;roast;1;moehre 80,paprika 80','li;Limette;s;none;1;limette 10','se;Sesam;f;seed;1;sesam 2'],
'Meersalz, Chiliflocken',[
'Edamame kochen|{edamame} Edamame in kochendes Salzwasser geben.|1|5|Edamame kochen',
'Gemüse schneiden|{moehre} Möhren und {paprika} Paprika in Sticks schneiden.|4',
'Anrichten|Abgießen, mit {limette} Limettensaft, Chili, Salz und {sesam} Sesam mischen. Gemüsesticks dazu.|1']);
R('himbeer-hanf-skyr','Himbeer-Skyr mit Hanfsamen','Fünf Minuten, kein Kochen.','S',1,'Skyr & Quark','Obst',[
'sk;Skyr;p;cream;1;skyr 200','hi;Himbeeren;v;berry;1;himbeer 120','he;Heidelbeeren;c;berry;1;heidel 40','ha;Hanf und Leinsamen;f;seed;1;hanf 5,lein 4'],
'Zimt',[
'Beeren antauen|{himbeer} Himbeeren und {heidel} Heidelbeeren in der Mikrowelle 1 Minute antauen.|2',
'Anrichten|Auf {skyr} Skyr geben, mit {hanf} Hanfsamen, {lein} Leinsamen und Zimt bestreuen.|2']);
R('sticks-kurkuma-dip','Gemüsesticks mit Kurkuma-Quark-Dip','Viel zu kauen, wenig Kalorien.','S',1,'Skyr & Quark','Nur Gemüse',[
'di;Kurkuma-Dip;p;cream;1;quark 180,zitrone 5','ge;Gemüsesticks;v;roast;1;moehre 100,paprika 120,fenchel 80','kn;Roggen-Knäcke;c;bread;1;knaecke 10','oe;Olivenöl;f;none;1;oel 3'],
'Kurkuma, Kreuzkümmel, Salz, Pfeffer',[
'Dip rühren|{quark} Quark mit {zitrone} Zitronensaft, {oel} Öl, Kurkuma, Kreuzkümmel, Salz und Pfeffer verrühren.|2',
'Sticks schneiden|{moehre} Möhren, {paprika} Paprika und {fenchel} Fenchel in Sticks schneiden.|5',
'Anrichten|Mit {knaecke} Knäckebrot servieren.|1']);
R('puten-avocado-rollen','Putenröllchen mit Avocado und Rucola','Herzhaft und kohlenhydratarm.','S',1,'Pute','Nur Gemüse',[
'pu;Putenbrust;p;ham;1;aufschnitt 95','ge;Paprika, Gurke und Rucola;v;salad;1;paprika 100,gurke 100,rucola 20','av;Avocado;f;avo;1;avocado 30','to;Tomaten;c;tomato;1;tomate 120'],
'Zitronensaft, Pfeffer, Chiliflocken',[
'Schneiden|{paprika} Paprika, {gurke} Gurke und {avocado} Avocado in Streifen schneiden, {tomate} Tomaten halbieren.|5',
'Anrichten|{aufschnitt} Putenscheiben mit Gemüse und {rucola} Rucola belegen, mit Zitronensaft und Pfeffer würzen und rollen. Rest dazu.|4']);
R('bohnen-hummus','Weißer-Bohnen-Hummus mit Gemüse','Cremiger Dip mit extra Protein aus Skyr.','S',1,'Hülsenfrüchte','Hülsenfrüchte',[
'hu;Bohnen-Hummus;p;cream;1;wbohnen 110,skyr 110,zitrone 10','ge;Gemüsesticks;v;roast;1;moehre 100,paprika 100,gurke 100','ta;Tahin;f;none;1;tahin 5','kn;Tomaten;c;tomato;1;tomate 60'],
'Kreuzkümmel, Paprikapulver, Salz',[
'Hummus mixen|{wbohnen} Bohnen abspülen, mit {skyr} Skyr, {tahin} Tahin, {zitrone} Zitronensaft, Kreuzkümmel und Salz fein pürieren.|4',
'Gemüse schneiden|{moehre} Möhren, {paprika} Paprika und {gurke} Gurke in Sticks schneiden.|5',
'Anrichten|Hummus mit Paprikapulver bestreuen, Sticks und {tomate} Tomaten dazu.|1']);
R('kirsch-kakao-shake','Kirsch-Kakao-Shake','Schmeckt nach Schwarzwälder Kirsch.','S',1,'Skyr & Quark','Obst',[
'sh;Protein-Shake;p;choc;1;sdrink 250,pulver 18','ki;Kirschen;c;cherry;1;kirsch 100','ka;Kakao;s;none;1;kakao 6','sp;Spinat;v;green;1;spinat 30','le;Leinsamen;f;seed;1;lein 5'],
'Zimt',[
'Mixen|{kirsch} gefrorene Kirschen, {sdrink} Sojadrink, {pulver} Proteinpulver, {kakao} Kakao, {spinat} Spinat, {lein} Leinsamen und Zimt cremig mixen.|4',
'Anrichten|In Gläser füllen und sofort trinken.|1']);
R('huettenkaese-tomate','Hüttenkäse mit Tomate und Basilikum','Caprese in leicht.','S',0,'Skyr & Quark','Nur Gemüse',[
'hk;Hüttenkäse;p;cream;1;hk 180','to;Tomaten und Gurke;v;salad;1;tomate 150,gurke 100','oe;Olivenöl;f;none;1;oel 3','kn;Roggen-Knäcke;c;bread;1;knaecke 10'],
'Balsamico, Salz, Pfeffer, frisches Basilikum',[
'Schneiden|{tomate} Tomaten und {gurke} Gurke würfeln, mit {oel} Öl, etwas Balsamico, Salz und Pfeffer mischen.|4',
'Anrichten|Auf {hk} Hüttenkäse geben, mit Basilikum bestreuen, {knaecke} Knäckebrot dazu.|1']);
R('harzer-apfel','Harzer Käse mit Apfel und Radieschen','Fast reines Protein.','S',0,'Skyr & Quark','Obst',[
'ka;Harzer Käse;p;cheese;1;harzer 90','ge;Radieschen und Gurke;v;cuke;1;radies 80,gurke 150','ap;Apfel;c;apple;1;apfel 90','oe;Olivenöl;f;none;1;oel 2'],
'Essig, Kümmel, Pfeffer, Schnittlauch',[
'Schneiden|{harzer} Käse in Scheiben, {radies} Radieschen und {gurke} Gurke in feine Scheiben, {apfel} Apfel in Spalten schneiden.|5',
'Anrichten|Mit {oel} Öl, etwas Essig, Kümmel, Pfeffer und Schnittlauch marinieren.|2']);
R('schoko-quark','Schoko-Quark mit Banane','Dessert mit über 20 g Protein.','S',0,'Skyr & Quark','Obst',[
'qu;Schoko-Quark;p;choc;1;quark 190,milch 40,kakao 6','ba;Banane;c;banana;1;banane 60','be;Himbeeren;v;berry;1;himbeer 60','ch;Chia;f;seed;1;chia 3'],
'Zimt, Vanille',[
'Creme rühren|{quark} Quark, {milch} Milch, {kakao} Kakao und Vanille cremig aufschlagen.|3',
'Anrichten|{banane} Banane in Scheiben schneiden, mit {himbeer} Himbeeren und {chia} Chiasamen darauf verteilen, mit Zimt bestreuen.|2']);
R('eier-senf-dip','Eier mit Senf-Skyr und Knäcke','Gut vorzubereiten für unterwegs.','S',0,'Ei','Brot & Wraps',[
'ei;Gekochte Eier;p;egg;.95;ei 55','di;Senf-Skyr;p;cream;1;skyr 130,senf 6','kn;Roggen-Knäcke;c;bread;1;knaecke 10','ge;Gurke und Radieschen;v;cuke;1;gurke 150,radies 50'],
'Kresse, Salz, Pfeffer',[
'Eier kochen|{ei} Eier in kochendes Wasser legen, 8 Minuten.|2|8|Eier kochen',
'Dip und Gemüse|{skyr} Skyr mit {senf} Senf, Salz und Pfeffer verrühren. {gurke} Gurke und {radies} Radieschen schneiden.|5',
'Anrichten|Eier abschrecken, schälen und halbieren. Mit Dip, Gemüse, Kresse und {knaecke} Knäckebrot servieren.|2']);
