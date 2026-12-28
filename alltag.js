// Alltagslebensmittel: Name | Protein,Kohlenhydrate,Fett,Ballaststoffe je 100 g | übliche Portion in g,Bezeichnung | n = enthält Schalenfrüchte | kcal (nur wenn nicht aus den Nährstoffen berechenbar)
// Typische Durchschnittswerte, fertig zubereitet, wenn nicht anders angegeben.
const DAILY=`Brötchen, weiß|8.5,54,1.5,3|60,Brötchen
Vollkornbrötchen|9,43,3,7|65,Brötchen
Mischbrot|7,45,1.2,5|50,Scheibe
Vollkornbrot|7,38,1.5,8|50,Scheibe
Toastbrot|8,48,4,3|25,Scheibe
Baguette|9,55,1.5,3|50,Stück
Laugenbrezel|9,52,4,3|85,Brezel
Croissant|8,43,24,2.5|60,Croissant
Knäckebrot|10,63,1.7,15|10,Scheibe
Müsli ohne Zucker|11,58,7,10|60,Portion
Cornflakes|7,84,0.9,3|40,Portion
Haferflocken, trocken|13.5,58.7,7,10|50,Portion
Nudeln, gekocht|5.5,29,0.9,1.8|200,Portion
Vollkornnudeln, gekocht|6,26,1.2,4|200,Portion
Reis, gekocht|2.7,28,0.3,0.6|180,Portion
Kartoffeln, gekocht|1.9,15.5,0.1,2|200,Portion
Kartoffelpüree|2,14,3.5,1.5|200,Portion
Bratkartoffeln|2.3,18,7,2|200,Portion
Pommes frites|3.4,36,14,4|150,Portion
Couscous, gekocht|3.8,23,0.3,1.8|180,Portion
Quinoa, gekocht|4.4,19,1.9,2.8|180,Portion
Linsen, gekocht|9,14,0.5,8|150,Portion
Hähnchenbrust, gebraten|30,0,3.6,0|140,Portion
Hähnchenschenkel mit Haut|24,0,14,0|150,Stück
Putenbrust, gebraten|30,0,2.5,0|140,Portion
Rindersteak, gebraten|28,0,7,0|180,Steak
Hackfleisch gemischt, gebraten|24,0,20,0|130,Portion
Schnitzel, paniert|20,14,12,1|180,Schnitzel
Bratwurst|14,1,26,0|120,Wurst
Wiener Würstchen|13,1,26,0|50,Stück
Frikadelle|15,8,15,1|100,Stück
Fleischkäse|12,1,25,0|100,Scheibe
Kochschinken|20,1,3,0|30,Scheibe
Salami|20,1,33,0|15,Scheibe
Putenaufschnitt|21,1.5,1.5,0|20,Scheibe
Speck, gebraten|30,1,40,0|20,Portion
Ei, gekocht|12.6,0.7,10.5,0|55,Ei
Rührei mit Fett|11.5,1,14,0|130,Portion
Spiegelei|13,0.8,15,0|60,Ei
Tofu, natur|15,1.5,8.5,1|125,Portion
Milch, 3,5 % Fett|3.4,4.8,3.5,0|200,Glas
Milch, 1,5 % Fett|3.4,4.9,1.5,0|200,Glas
Haferdrink|0.8,7,1.5,0.8|200,Glas
Sojadrink, ungesüßt|3.3,0.5,1.8,0.5|200,Glas
Mandeldrink, ungesüßt|0.5,0.3,1.2,0.3|200,Glas|n
Joghurt, 3,5 % Fett|3.8,4.7,3.5,0|150,Becher
Joghurt, 1,5 % Fett|4,5,1.5,0|150,Becher
Griechischer Joghurt, 10 % Fett|5,4,10,0|150,Becher
Fruchtjoghurt|3.4,13,2.8,0.3|150,Becher
Skyr natur|11,4,0.2,0|150,Portion
Magerquark|12,4,0.3,0|250,Becher
Speisequark, 20 % Fett|11,3.4,4.5,0|250,Becher
Hüttenkäse|12.5,2.5,4.3,0|200,Becher
Gouda|24,0,30,0|25,Scheibe
Emmentaler|28,0,30,0|25,Scheibe
Mozzarella|18,1,19,0|125,Kugel
Feta|14,1.5,23,0|50,Portion
Camembert|20,0.5,24,0|30,Portion
Parmesan|33,0,29,0|15,Portion
Frischkäse|6,3.5,23,0|25,Portion
Frischkäse, leicht|9,5,5,0|25,Portion
Butter|0.7,0.7,82,0|10,Portion
Margarine|0.2,0.4,75,0|10,Portion
Olivenöl|0,0,99.9,0|10,EL
Rapsöl|0,0,99.9,0|10,EL
Mayonnaise|1,2,78,0|15,EL
Ketchup|1.2,24,0.2,0.8|15,EL
Senf|6,5,5,4|5,TL
Pesto|5,6,38,2|25,EL|n
Hummus|7,11,17,5|30,EL
Sahne, 30 % Fett|2.4,3.3,30,0|30,EL
Crème fraîche|2.4,3,30,0|25,EL
Marmelade|0.4,60,0.1,1|20,Portion
Honig|0.4,80,0,0|20,EL
Zucker|0,100,0,0|4,TL
Nuss-Nougat-Creme|6.3,57.5,31,3.5|20,Portion|n
Erdnussmus|26,12,50,8|15,EL
Mandeln|21,6,50,12|25,Handvoll|n
Walnüsse|15,7,65,7|25,Handvoll|n
Nussmischung|18,14,52,8|25,Handvoll|n
Erdnüsse, geröstet|26,10,49,8|25,Handvoll
Studentenfutter|13,35,30,7|40,Portion|n
Apfel|0.3,11.5,0.2,2.3|180,Stück
Birne|0.4,12.4,0.3,3|180,Stück
Banane|1.1,20,0.3,2.2|120,Stück
Orange|0.9,8.5,0.2,2.3|180,Stück
Mandarine|0.7,10,0.3,1.7|70,Stück
Weintrauben|0.7,15.5,0.3,1.5|150,Portion
Erdbeeren|0.8,5.5,0.4,2|200,Portion
Heidelbeeren|0.7,9,0.5,3|125,Schale
Himbeeren|1.2,4.8,0.5,6.5|125,Schale
Kiwi|1,9,0.6,3|75,Stück
Mango|0.7,13,0.4,1.7|200,Stück
Ananas|0.5,12,0.2,1.4|150,Portion
Wassermelone|0.6,7.5,0.2,0.4|300,Stück
Avocado|2,1,15,6|100,halbe
Tomate|0.9,2.7,0.2,1.2|100,Stück
Gurke|0.6,2,0.1,0.6|200,halbe
Paprika|1,4.7,0.3,2.1|160,Stück
Möhre|0.9,6.8,0.2,2.8|90,Stück
Gemischter Salat ohne Dressing|1.2,2.5,0.2,1.5|150,Portion
Salatdressing, Joghurt|1.5,7,15,0|30,Portion
Gemüse, gedünstet|2,5,0.3,3|200,Portion
Gemüsesuppe|1.2,5,1.2,1.3|300,Teller
Pizza Margherita|10.5,30,9,2|350,Pizza
Pizza Salami|11.5,28,12,2|380,Pizza
Döner Kebab im Brot|11,20,9.5,1.8|380,Döner
Dürüm Döner|11,20,10,1.8|400,Dürüm
Dönerteller mit Pommes|12,14,12,2|500,Teller
Falafel im Brot|7,26,10,4|350,Stück
Cheeseburger|14,27,12,1.5|120,Burger
Großer Burger|14,20,14,1.5|250,Burger
Chicken Nuggets|15,17,14,1|110,6 Stück
Lasagne|8,12,8,1.2|400,Portion
Spaghetti Bolognese|7,15,4.5,1.5|450,Teller
Käsespätzle|10,23,12,1.5|350,Portion
Currywurst mit Pommes|8,18,16,2|400,Portion
Gebratene Nudeln, asiatisch|6,20,7,1.5|400,Portion
Curry mit Reis, Restaurant|7,16,6.5,1.5|450,Portion
Burrito|8.5,23,7,3.5|350,Burrito
Belegtes Brötchen mit Käse|13,33,13,2|130,Brötchen
Belegtes Brötchen mit Wurst|11,34,14,2|130,Brötchen
Kartoffelchips|6,50,34,4.5|50,Portion
Salzstangen|10,75,4.5,4|50,Portion
Popcorn, süß|6,75,12,8|50,Portion
Vollmilchschokolade|7,57,31,2|25,Riegel
Zartbitterschokolade, 70 %|8,34,42,11|25,Riegel
Gummibärchen|6.5,77,0.2,0.2|50,Portion
Kekse, Butterkeks|7.5,74,11,3|25,5 Stück
Schokoriegel|4.5,68,20,1.5|50,Riegel
Proteinriegel|33,30,12,8|50,Riegel
Proteinpulver|78,6,5,1|30,Portion
Reiswaffel|8,81,2.8,3.5|8,Stück
Speiseeis, Vanille|3.8,23,10,0.3|75,Kugel
Käsekuchen|8,28,14,0.8|125,Stück
Rührkuchen|6,48,19,1.5|80,Stück
Obstkuchen|3.5,34,8,1.8|130,Stück
Berliner|7,45,15,2|65,Stück
Muffin, Schokolade|6,48,20,2|90,Muffin
Wasser|0,0,0,0|250,Glas
Kaffee, schwarz|0.1,0.3,0,0|200,Tasse
Cappuccino|1.9,2.8,1.7,0|180,Tasse
Latte macchiato|2.7,4,2.7,0|300,Glas
Espresso|0.1,1,0.1,0|30,Tasse
Tee, ungesüßt|0,0.1,0,0|250,Tasse
Cola|0,10.6,0,0|330,Dose
Cola Zero|0,0,0,0|330,Dose
Apfelschorle|0.1,6,0,0|300,Glas
Orangensaft|0.7,9,0.2,0.3|200,Glas
Eistee, Pfirsich|0,6.5,0,0|330,Glas
Energydrink|0,11,0,0|250,Dose
Bier|0.5,3.1,0,0|500,Glas||42
Bier, alkoholfrei|0.4,5.3,0,0|500,Glas||25
Radler|0.3,6,0,0|500,Glas||42
Rotwein|0.1,0.8,0,0|200,Glas||80
Weißwein, trocken|0.1,0.6,0,0|200,Glas||73
Sekt|0.1,1.5,0,0|100,Glas||78
Aperol Spritz|0.1,9,0,0|250,Glas||85
Gin Tonic|0,6.5,0,0|250,Glas||70`.split('\n').map((l,i)=>{const[n,m,p,f,k]=l.split('|'),q=p.indexOf(',');return{id:'d'+i,n,m:m.split(',').map(Number),po:[+p.slice(0,q),p.slice(q+1)],nut:f==='n'?'ja':'',...(k?{kc:+k}:{})}});
