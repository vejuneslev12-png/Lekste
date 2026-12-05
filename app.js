(()=>{'use strict';
const SOURCES={
 lidlAug:{label:'„Lidl“ kainų pranešimas, 2026-08-24',url:'https://imone.lidl.lt/pranesimai-ziniasklaidai/pranesimai-ziniasklaidai/2026/dar-daugiau-produktu-pigiau-lidl-mazina-iprastas-dribsniu-kruopu-ir-ankstiniu-kainas'},
 index:{label:'Kainų indeksas, 2026-11-16/23',url:'https://kainuguru.lt/kainu-indeksas'},
 ikiBasket:{label:'Prekių palyginimas, 2026-11-25',url:'https://smartakcija.lt/maisto-krepselio-kaina'},
 ikiDec:{label:'„Iki“ akcijos, 2026-11-30–12-06',url:'https://iki.lt/akcijos/vaisiai-ir-darzoves/'},
 ikiWeekend:{label:'„Iki“ kainos, 2026-12-03–06',url:'https://iki.lt/naujienos/saldus-savaitgalis-smaliziams-iki-kalediniams-saldumynams-25-proc-nuolaida-o-bananai-po-099-eur-kg/'},
};
// v: patvirtinta nurodyto laikotarpio kainų šaltinyje; e: orientacinis įvertis, ne parduotuvės pasiūlymas
const p=(name,group,lidl,iki)=>({name,group,lidl,iki});
const v=(qty,price,src,date,opts={})=>({qty,price,src,date,verified:true,...opts});
const e=(qty,price)=>({qty,price,verified:false});
const PRODUCTS={
 oats:p('Avižiniai dribsniai','Kruopos',e(500,1.09),e(500,1.15)),
 rice:p('Ilgagrūdžiai ryžiai','Kruopos',v(800,1.29,'lidlAug','2026-08-24'),v(1000,1.43,'ikiBasket','2026-11-25')),
 pasta:p('Makaronai','Kruopos',e(500,.83),v(500,.99,'ikiBasket','2026-11-25')),
 lentils:p('Sausi lęšiai','Ankštiniai',v(500,1.29,'lidlAug','2026-08-24'),e(500,1.79)),
 beans:p('Sausos baltos pupelės','Ankštiniai',v(500,1.69,'lidlAug','2026-08-24'),e(500,1.85)),
 canbeans:p('Konservuotos pupelės (svoris nusausinus)','Ankštiniai',e(240,.89),e(240,.99)),
 peas:p('Žalieji žirneliai, šaldyti','Daržovės',e(400,1.29),e(400,1.39)),
 potato:p('Bulvės','Daržovės',e(1000,.69),v(1000,.23,'ikiDec','2026-12-05',{expires:'2026-12-06',fallback:.69})),
 carrot:p('Morkos','Daržovės',e(1000,.79),v(1000,.34,'ikiBasket','2026-11-25')),
 onion:p('Svogūnai','Daržovės',e(1000,.79),v(1000,.14,'ikiBasket','2026-11-25')),
 cabbage:p('Baltagūžis kopūstas','Daržovės',e(1000,.89),e(1000,.99)),
 tomato:p('Trinti pomidorai','Konservai',e(500,.99),e(500,1.19)),
 garlic:p('Česnakai','Daržovės',e(100,.79),e(100,.89)),
 eggs:p('Kiaušiniai, 10 vnt.','Kiaušiniai',v(10,1.70,'index','2026-11-16'),v(10,2.69,'ikiBasket','2026-11-25')),
 milk:p('Pienas, 1 l','Pienas',v(1000,.69,'index','2026-11-16'),v(1000,1.20,'ikiBasket','2026-11-25')),
 yogurt:p('Natūralus jogurtas','Pienas',e(400,1.09),v(375,.89,'ikiBasket','2026-11-25')),
 cottage:p('Varškė','Pienas',e(500,1.79),v(250,1.04,'ikiBasket','2026-11-25')),
 cheese:p('Fermentinis sūris','Pienas',e(400,2.23),e(400,2.45)),
 bread:p('Duona','Duona',e(500,.66),v(700,2.78,'ikiBasket','2026-11-25')),
 flour:p('Kvietiniai miltai','Kruopos',e(1000,.79),v(1000,.45,'ikiBasket','2026-11-25')),
 oil:p('Saulėgrąžų aliejus','Prieskoniai',e(1000,1.99),v(1000,1.45,'ikiBasket','2026-11-25')),
 salt:p('Druska','Prieskoniai',e(1000,.49),v(1000,.49,'ikiBasket','2026-11-25')),
 spice:p('Prieskonių mišinys / karis','Prieskoniai',e(30,.69),e(30,.79)),
 soy:p('Sojų padažas','Prieskoniai',e(150,1.29),e(150,1.59)),
 apples:p('Obuoliai','Vaisiai',e(1000,1.29),v(1000,.99,'ikiDec','2026-12-05',{expires:'2026-12-06',fallback:1.29})),
 banana:p('Bananai','Vaisiai',e(1000,1.29),v(1000,.99,'ikiWeekend','2026-12-05',{expires:'2026-12-06',fallback:1.29})),
 chicken:p('Visas viščiukas, su kaulais','Mėsa',v(1000,1.99,'index','2026-11-16'),e(1000,2.49)),
 pork:p('Kiaulienos mentė','Mėsa',e(1000,4.49),v(1000,2.49,'ikiWeekend','2026-12-05',{expires:'2026-12-06',fallback:4.29})),
};
const G={oil:880,eggs:143,milk:60,oats:389,rice:365,pasta:355,lentils:350,beans:330,canbeans:110,peas:78,potato:77,carrot:41,onion:40,cabbage:25,tomato:30,garlic:149,yogurt:75,cottage:115,cheese:350,bread:245,flour:345,salt:0,spice:230,soy:60,apples:52,banana:89,chicken:185,pork:245};
const recipe=(id,name,type,cuisine,moods,mins,level,equipment,ingredients,steps,emoji)=>({id,name,type,cuisine,moods,mins,level,equipment,ingredients,steps,emoji});
const R=[
 recipe('oats-sav','Sūri avižinė su kiaušiniu','breakfast','Jauku',['jauku','sūru'],12,1,['virykle','puodas'],{oats:70,eggs:1,carrot:70,onion:25,oil:5,salt:2},['Užvirk avižas su vandeniu ir druska.','Įmaišyk smulkintą morką ir trumpai pavirk.','Ant viršaus dėk keptą arba virtą kiaušinį.'], '🥣'),
 recipe('eggs-toast','Kiaušiniai su duona ir svogūnais','breakfast','Namų',['jauku','sūru'],10,0,['virykle','keptuve'],{eggs:2,bread:95,onion:45,oil:5,salt:1},['Keptuvėje pašildyk truputį aliejaus ir svogūnus.','Įmušk kiaušinius ir kepk, kol iškeps.','Valgyk su duona.'],'🍳'),
 recipe('hash','Bulvių pusryčių keptuvė','breakfast','Lietuviška',['jauku','trašku','sūru'],23,1,['virykle','keptuve'],{potato:260,eggs:2,onion:60,oil:9,salt:1},['Bulves smulkiai supjaustyk, kepk uždengusi keptuvę.','Sudėk svogūną, pabaigoje įmušk kiaušinius.','Pagardink druska arba prieskoniais.'],'🥔'),
 recipe('oats-milk','Avižinė su pienu ir obuoliu','breakfast','Namų',['jauku','svelnu'],9,0,['virykle','puodas'],{oats:85,milk:230,apples:120},['Avižas pavirk piene su trupučiu vandens.','Supjaustyk obuolį ir įmaišyk į košę.'],'🍎'),
 recipe('cottage-toast','Sūrūs varškės sumuštiniai','breakfast','Lietuviška',['sūru','gaivu','baltyminga'],5,0,[],{cottage:160,bread:100,onion:20,salt:1},['Varškę sutrink su trupučiu vandens ir druska.','Užtepk ant duonos ir pabarstyk smulkintu svogūnu.'],'🥪'),
 recipe('sav-cabbage','Kopūstų ir kiaušinių keptuvė','breakfast','Azijietiška',['sūru','trašku'],15,1,['virykle','keptuve'],{cabbage:160,eggs:2,flour:30,onion:40,oil:8,salt:1},['Kopūstą smulkiai supjaustyk ir sumaišyk su kiaušiniais, miltais ir svogūnu.','Kepk vieną storą paplotį, atsargiai apversk.'],'🥬'),
 recipe('bean-toast','Pupelių sumuštiniai','breakfast','Viduržemio',['sūru','gaivu'],5,0,[],{canbeans:150,bread:110,onion:25,oil:6,salt:1},['Pupeles sutrink šakute su trupučiu aliejaus ir druska.','Užtepk ant duonos, užberk svogūno.'],'🫘'),
 recipe('lentil-pilaf','Prieskoningi lęšiai su ryžiais','main','Artimieji Rytai',['jauku','sūru','aštru','baltyminga'],27,1,['virykle','puodas'],{lentils:85,rice:85,carrot:90,onion:55,oil:9,spice:2,salt:2},['Puode trumpai pakepink smulkintą svogūną ir morką.','Sudėk ryžius, lęšius, prieskonius ir vandens pagal kruopų kiekį.','Troškink, kol viskas išvirs.'],'🍚'),
 recipe('lentil-soup','Tiršta lęšių ir bulvių sriuba','main','Lietuviška',['jauku','sūru','baltyminga'],30,1,['virykle','puodas'],{lentils:90,potato:240,carrot:110,onion:55,oil:8,salt:2},['Susmulkink daržoves ir sudėk į puodą su lęšiais.','Užpilk vandeniu, pagardink druska ir prieskoniais.','Virk, kol bulvės ir lęšiai suminkštės.'],'🍲'),
 recipe('lentil-pasta','Pomidoriniai makaronai su lęšiais','main','Itališka',['jauku','sūru','baltyminga'],26,1,['virykle','puodas','keptuve'],{pasta:105,lentils:75,tomato:145,onion:55,oil:7,garlic:6,salt:2},['Atskirai išvirk makaronus ir lęšius.','Keptuvėje pakepink svogūną, česnaką, supilk pomidorus.','Sumaišyk su lęšiais ir makaronais.'],'🍝'),
 recipe('fried-rice','Kiaušininiai ryžiai su morkomis','main','Azijietiška',['trašku','sūru','baltyminga'],20,1,['virykle','puodas','keptuve'],{rice:110,eggs:2,carrot:120,onion:55,oil:9,salt:2},['Išvirk ryžius arba panaudok vakar dienos atvėsintus, šaldytuve laikytus ryžius.','Keptuvėje pakepink morką ir svogūną, įmušk kiaušinius.','Sudėk ryžius ir trumpai apkepk.'],'🍳'),
 recipe('cabbage-pasta','Kepti makaronai su kopūstais','main','Rytų Europa',['sūru','trašku','jauku'],20,0,['virykle','puodas','keptuve'],{pasta:125,cabbage:180,onion:80,oil:11,salt:2},['Išvirk makaronus.','Keptuvėje apkepk smulkintą kopūstą ir svogūną.','Sudėk makaronus ir apkepk iki traškumo.'],'🍜'),
 recipe('potato-beans','Bulvių ir pupelių keptuvė','main','Meksikietiška',['trašku','aštru','sūru','baltyminga'],24,1,['virykle','keptuve'],{potato:290,canbeans:155,onion:70,carrot:95,oil:11,spice:2,salt:2},['Bulves supjaustyk mažais gabalėliais, kepk uždengus.','Sudėk svogūną, morką ir prieskonius.','Įmaišyk nusausintas pupeles ir gerai pašildyk.'],'🥘'),
 recipe('rice-beans','Ryžiai su pupelėmis ir daržovėmis','main','Karibų',['sūru','aštru','baltyminga'],19,0,['virykle','puodas'],{rice:100,canbeans:155,carrot:90,onion:70,oil:9,spice:2,salt:2},['Išvirk ryžius.','Keptuvėje ar puode pakepink svogūnus, morkas ir prieskonius.','Įmaišyk pupeles bei ryžius ir pašildyk.'],'🫘'),
 recipe('pearl-lentil','Kopūstų ir lęšių troškinys','main','Rytų Europa',['jauku','sūru'],30,1,['virykle','puodas'],{lentils:110,cabbage:185,carrot:100,potato:175,onion:65,oil:9,salt:2},['Visas daržoves supjaustyk.','Puode pakepink svogūną, sudėk lęšius ir daržoves.','Troškink su vandeniu, kol suminkštės.'],'🍲'),
 recipe('pork-stew','Kiaulienos ir bulvių troškinys','main','Lietuviška',['jauku','sūru','baltyminga'],38,2,['virykle','puodas'],{pork:170,potato:255,carrot:105,onion:70,oil:7,salt:2},['Mėsą supjaustyk ir apkepk.','Sudėk daržoves, įpilk vandens, uždenk.','Troškink, kol mėsa iškeps ir daržovės suminkštės.'],'🍖'),
 recipe('chicken-rice','Vištienos ryžiai su morkomis','main','Azijietiška',['jauku','sūru','baltyminga'],38,2,['virykle','puodas','keptuve'],{chicken:260,rice:95,carrot:115,onion:60,oil:8,salt:2},['Vištieną gerai iškepk, atskirk mėsą nuo kaulų.','Ryžius išvirk su morkomis ir svogūnais.','Sumaišyk su iškepusia vištiena.'],'🍗'),
 recipe('potato-pancakes','Bulviniai blynai su kopūstais','main','Lietuviška',['trašku','jauku','sūru'],35,2,['virykle','keptuve'],{potato:380,flour:55,eggs:1,cabbage:130,onion:65,oil:15,salt:2},['Bulves sutarkuok, sumaišyk su miltais, kiaušiniu ir svogūnu.','Kepk nedidelius blynus, kol visiškai iškeps.','Patiek su plonai supjaustytu kopūstu.'],'🥞'),
 recipe('oat-fritters','Sūrūs avižų ir morkų blyneliai','breakfast','Lietuviška',['trašku','sūru'],18,1,['virykle','keptuve'],{oats:70,eggs:1,carrot:100,onion:35,oil:8,salt:1},['Avižas pabrinkink trupučiu vandens.','Įmaišyk kiaušinį, tarkuotą morką ir smulkintą svogūną.','Kepk nedidelius blynelius iš abiejų pusių.'],'🥞'),
 recipe('lentil-hash','Traškūs lęšiai su bulvėmis','main','Rytų Europa',['trašku','sūru','baltyminga'],27,1,['virykle','puodas','keptuve'],{lentils:85,potato:260,carrot:85,onion:50,oil:10,spice:2,salt:2},['Lęšius išvirk, bulves supjaustyk nedideliais kubeliais.','Bulves apkepk su morkomis ir svogūnu.','Sudėk nusausintus lęšius, pagardink ir trumpai paskrudink.'],'🥘'),
 recipe('egg-rice-bowl','Kiaušinio ir lęšių ryžių dubuo','main','Azijietiška',['sūru','baltyminga'],25,1,['virykle','puodas','keptuve'],{lentils:55,rice:100,eggs:1,carrot:80,onion:45,oil:8,salt:2},['Atskirai išvirk lęšius ir ryžius.','Keptuvėje apkepk svogūną, morką ir kiaušinį.','Sumaišyk su ryžiais bei lęšiais.'],'🍚'),
 recipe('lentil-skillet','Aštrūs lęšiai su morkų ryžiais','main','Indiška',['aštru','sūru','baltyminga'],26,1,['virykle','puodas'],{lentils:90,rice:80,carrot:120,onion:45,oil:8,spice:3,salt:2},['Lęšius virkite su vandeniu ir prieskoniais.','Atskirai išvirk ryžius su tarkuotomis morkomis.','Sumaišyk lęšius su ryžiais ir apkepintais svogūnais.'],'🍛'),
 recipe('quick-toast','Greiti sūrūs sumuštiniai su pupelėmis','main','Viduržemio',['gaivu','sūru'],5,0,[],{bread:135,canbeans:180,onion:50,oil:8,salt:1},['Pupeles nusausink ir sutrink su aliejumi.','Dėk ant duonos, pabarstyk svogūnais ir prieskoniais.'],'🥪'),
 recipe('cold-cottage','Varškės ir duonos dubenėlis','main','Lietuviška',['gaivu','sūru','baltyminga'],5,0,[],{cottage:250,bread:150,onion:45,salt:1},['Varškę sumaišyk su trupučiu vandens ir druska.','Patiek su duona ir svogūnais.'],'🥣'),
];
// Geresni, tikri patiekalai: pasirinkimas pagal akcijų ingredientą.
PRODUCTS.mince=p('Malta mėsa, 500 g','Mėsa',e(500,3.49),e(500,3.69));
PRODUCTS.sourcream=p('Grietinė, 200 g','Pienas',e(200,.89),e(200,.99));
PRODUCTS.chickpeas=p('Konservuoti avinžirniai','Ankštiniai',e(240,.95),e(240,1.05));
PRODUCTS.tortilla=p('Tortilijos, 6 vnt.','Duona',e(6,1.69),e(6,1.89));
PRODUCTS.cucumber=p('Agurkas','Daržovės',e(400,1.09),e(400,1.19));
PRODUCTS.paprika=p('Malta paprika','Prieskoniai',e(30,.69),e(30,.79));
R.push(
 recipe('balandeliai','Balandėliai pomidorų padaže','main','Lietuviška',['jauku','sūru','baltyminga'],65,2,['virykle','puodas','keptuve'],{cabbage:350,mince:180,rice:55,onion:60,carrot:80,tomato:140,sourcream:45,oil:10,paprika:2,salt:2},[
 'Kopūsto kotą aplink gūžę įpjauk. Dideliame puode užvirink vandenį, dėk gūžę 5–8 minutėms ir atsargiai nulupk suminkštėjusius lapus. Storą gyslą šiek tiek suplonink peiliu.',
 'Ryžius apvirk 7 minutes, nukošk. Smulkintą svogūną su puse morkos kepk 4–5 minutes, kol pradės kvepėti.',
 'Dubenyje sumaišyk maltą mėsą, apvirtus ryžius, apkepintas daržoves, papriką ir druską. Masė turi būti lipni, bet ne skysta.',
 'Ant kiekvieno lapo dėk 2–3 šaukštus įdaro. Užlenk šonus ir susuk standų vokelį, siūle žemyn sudėk į puodą.',
 'Aplink dėk likusią morką. Trintus pomidorus atskiesk maždaug stikline vandens, užpilk, kad balandėliai būtų beveik apsemti.',
 'Uždengusi troškink ant silpnos kaitros 35–45 minutes. Įdaras turi visiškai iškepti (maltai mėsai – 71 °C viduje). Patiekdama dėk grietinės.' ],'🥬'),
 recipe('tinginiu-balandeliai','Tinginių balandėliai keptuvėje','main','Lietuviška',['jauku','sūru'],30,1,['virykle','keptuve'],{cabbage:220,mince:120,rice:65,carrot:80,onion:50,tomato:160,oil:10,salt:2,paprika:2},[
 'Ryžius nuplauk ir užpilk vandeniu mažame puode. Virk apie 12 minučių, kol bus beveik minkšti.',
 'Gilioje keptuvėje įkaitink aliejų, suberk svogūną ir tarkuotą morką, kepk apie 4 minutes.',
 'Sudėk maltą mėsą, išskirstyk mentele, kepk iki neliks rausvų vietų. Tada berk plonai pjaustytą kopūstą.',
 'Įmaišyk pomidorus, papriką, druską ir 100–150 ml vandens. Uždengusi troškink apie 12 minučių.',
 'Sudėk beveik išvirusius ryžius. Pakaitink dar 5–7 minutes; jei tirštėja, įpilk vandens. Prieš valgant patikrink, ar mėsa visiškai iškepusi.' ],'🍅'),
 recipe('shakshuka','Šakšuka su kiaušiniais','main','Šiaurės Afrikos',['aštru','sūru','jauku'],25,1,['virykle','keptuve'],{eggs:2,tomato:230,onion:75,garlic:8,paprika:3,bread:110,oil:10,salt:2},[
 'Smulkiai supjaustyk svogūną ir česnaką. Keptuvėje įkaitink aliejų, svogūną kepk apie 5 minutes, tuomet česnaką – dar 30 sekundžių.',
 'Suberk paprikos prieskonį, pamaišyk ir iškart supilk trintus pomidorus. Pasūdyk. Virk neuždengtą apie 8 minutes, kad padažas sutirštėtų.',
 'Šaukštu padaže padaryk dvi duobutes ir įmušk kiaušinius. Uždenk, sumažink kaitrą ir kepk apie 5–7 minutes, kol baltymai sustings.',
 'Patiek tiesiai iš keptuvės su paskrudinta duona. Jei norisi aštriau, įberk aitriųjų prieskonių iš spintelės.' ],'🍳'),
 recipe('chickpea-wrap','Traškios avinžirnių tortilijos','main','Viduržemio',['trašku','gaivu','sūru'],20,1,['virykle','keptuve'],{chickpeas:170,tortilla:2,yogurt:75,cucumber:130,carrot:60,onion:40,oil:9,spice:2,salt:1},[
 'Avinžirnius nukošk ir gerai nusausink. Sumaišyk su aliejumi, prieskoniais ir žiupsneliu druskos.',
 'Karštoje keptuvėje kepk 7–9 minutes, kartais pamaišydama, kol krašteliai lengvai apskrus.',
 'Padažui sumaišyk jogurtą ir smulkiai pjaustytą agurką; jei turi, įdėk česnako.',
 'Tortilijas pašildyk sausoje keptuvėje po 20 sekundžių iš abiejų pusių.',
 'Dėk avinžirnius, tarkuotą morką, svogūną ir jogurto padažą. Susuk ir trumpai apkepk siūle žemyn.' ],'🌯'),
 recipe('cabbage-noodles','Karamelizuotų kopūstų makaronai','main','Rytų Europos',['jauku','sūru','trašku'],30,1,['virykle','keptuve','puodas'],{cabbage:240,pasta:95,onion:90,oil:14,garlic:6,spice:2,salt:2},[
 'Kopūstą supjaustyk labai plonomis juostelėmis, svogūną – pusžiedžiais.',
 'Plačioje keptuvėje įkaitink aliejų. Dėk svogūną ir kopūstą, paskleisk plonu sluoksniu; kepk ant vidutinės kaitros 15–18 minučių, kas kelias minutes apversk.',
 'Kol kopūstai karamelizuojasi, pasūdytame vandenyje išvirk makaronus iki al dente. Pasilik pusę puodelio jų vandens.',
 'Į kopūstus dėk česnaką ir prieskonius, maišyk 30 sekundžių. Įmaišyk makaronus ir šiek tiek virimo vandens, kad susidarytų glotnus padažas.',
 'Paragauk, pasūdyk ir patiek iškart; jei turi, užberk sūrio.' ],'🍝'),
 recipe('lentil-curry','Kreminis lęšių karis su ryžiais','main','Indiška',['jauku','sūru','aštru'],35,1,['virykle','puodas','keptuve'],{lentils:100,rice:80,tomato:180,onion:80,carrot:80,oil:9,spice:4,garlic:6,salt:2},[
 'Ryžius gerai nuplauk ir atskirame puode išvirk pagal pakuotę.',
 'Puode įkaitink aliejų, 5 minutes pakepink kubeliais pjaustytą svogūną ir morką.',
 'Dėk česnaką ir karį, maišyk 30 sekundžių, kol prieskoniai pradės kvepėti.',
 'Suberk nuplautus lęšius, supilk trintus pomidorus ir apie 300 ml vandens. Užvirk.',
 'Virink ant mažos kaitros 18–25 minutes, kartais pamaišydama. Jei lęšiai sugeria per daug vandens, papildyk; masė turi būti kreminė.',
 'Paragauk, pagardink druska. Dėk ant ryžių. Jei turi jogurto, šaukštelis ant viršaus puikiai tinka.' ],'🍛'),
 recipe('potato-frittata','Ispaniška bulvių tortilija','main','Ispaniška',['jauku','sūru'],35,2,['virykle','keptuve'],{potato:270,eggs:3,onion:80,oil:18,salt:2},[
 'Bulves supjaustyk 2–3 mm griežinėliais, svogūną – plonais pusžiedžiais.',
 'Keptuvėje ant nedidelės kaitros aliejuje lėtai kepk bulves ir svogūną apie 15 minučių, kad suminkštėtų, bet nesudegtų.',
 'Dubenyje lengvai išplak kiaušinius su druska. Įmaišyk šiltas bulves ir palaikyk 3 minutes.',
 'Supilk į nedidelę nepridegančią keptuvę. Kepk ant mažos kaitros 6–8 minutes, kol šonai sustings.',
 'Uždėk lėkštę, atsargiai apversk tortiliją ir grąžink į keptuvę kitai pusei dar 3–4 minutėms. Kiaušiniai turi būti iškepę.' ],'🥔')
);
// Fotografijos yra iliustracinės, gali rodyti skirtingą pateikimo variantą.
// Nuotraukos yra iš TO PATIES tikro TheMealDB recepto įrašo.
// Jei API nepasiekiama, rodoma tvarkinga iliustracija, o ne kito patiekalo nuotrauka.
const recipePhotos={};
let photoRequested=false;
const photoCacheKey='lekste-actual-recipe-photos';
try{Object.assign(recipePhotos,JSON.parse(localStorage.getItem(photoCacheKey)||'{}'));}catch(_){}
function recipeImage(r,cl='food-photo'){
 if(r.remote){
  const url=/^https:\/\/(www\.)?themealdb\.com\//.test(r.sourcePhoto||'')?r.sourcePhoto:'';
  return `<span class="actual-image"><span class="real-backup">${r.emoji}</span>${url?`<img class="${cl} real-image loaded" loading="lazy" src="${escapeHtml(url)}" alt="${escapeHtml(r.sourceName)} – originalaus recepto nuotrauka" onerror="this.style.display='none'">`:''}</span>`;
 }
 const url=recipePhotos[r.sourceId];
 return `<span class="actual-image" data-source="${r.sourceId}" aria-label="${escapeHtml(r.name)}">
  <span class="image-backup real-backup" aria-hidden="true">${r.emoji}</span>
  <img class="${cl} real-image" data-meal-id="${r.sourceId}" alt="${escapeHtml(r.sourceName)} – tikro recepto nuotrauka" loading="lazy" ${url?`src="${escapeHtml(url)}"`:''} onload="this.classList.add('loaded')" onerror="if(this.src.endsWith('/medium')){this.src=this.src.slice(0,-7)}else{this.classList.remove('loaded');this.style.display='none'}" />
 </span>`;
}
function hydrateImages(){
 document.querySelectorAll('img[data-meal-id]').forEach(img=>{
 const url=recipePhotos[img.dataset.mealId];
 if(url&&img.getAttribute('src')!==url){img.style.display='block';img.src=url;}
 });
}
async function loadExactPhotos(){
 if(photoRequested)return;photoRequested=true;
 const ids=[...new Set(R.map(r=>r.sourceId))].filter(id=>!recipePhotos[id]);
 for(let k=0;k<ids.length;k+=4){
  await Promise.all(ids.slice(k,k+4).map(async id=>{
   try{
    const response=await fetch('https://www.themealdb.com/api/json/v1/1/lookup.php?i='+encodeURIComponent(id),{signal:AbortSignal.timeout(8500)});
    if(!response.ok)return;const data=await response.json();const m=data?.meals?.find(m=>m.idMeal===id);
    const r=R.find(r=>r.sourceId===id);
    if(!m||!r||!/^https:\/\/(?:www\.)?themealdb\.com\//.test(m.strMealThumb||''))return;
    // Nuskaitomos tik to paties šaltinio originalaus patiekalo nuotraukos.
    if(m.strMeal.toLowerCase().replace(/[^a-z0-9]/g,'')!==r.sourceName.toLowerCase().replace(/[^a-z0-9]/g,''))return;
    recipePhotos[id]=m.strMealThumb+'/medium';
    try{localStorage.setItem(photoCacheKey,JSON.stringify(recipePhotos));}catch(_){}
    hydrateImages();
   }catch(_){}
  }));
 }
}
const FINISH={
 'lentil-pasta':['Makaronus virk pasūdytame vandenyje iki al dente, pasilik šiek tiek virimo vandens.','Svogūną kepk ant vidutinės kaitros 4–5 minutes. Sudėk kitus recepte numatytus ingredientus ir pagardink.','Padažą troškink, kol ingredientai išvirs, tuomet įmaišyk makaronus. Įpilk truputį virimo vandens, kad padažas priliptų prie makaronų.','Patiekdama paragauk ir pakoreguok druską; jei turi, pridėk žolelių.'],
 'lentil-soup':['Nuplauk lęšius. Svogūną ir morką supjaustyk mažais kubeliais, bulves – kiek stambesniais.','Puode pašildyk aliejų ir 4 minutes pakepink svogūną su morka.','Suberk bulves ir lęšius, užpilk vandeniu, kad apsemtų 2–3 cm. Užvirk.','Sumažink kaitrą ir virink 20–25 minutes, kol bulvės ir lęšiai suminkštės.','Dėl tirštesnės tekstūros sutrink kelis šaukštus daržovių į puodą. Paragauk ir pagardink.'],
 'sav-cabbage':['Kopūstą labai plonai supjaustyk, svogūną sukapok. Jei kopūstas kietas, patrink jį delnais su trupučiu druskos.','Kiaušinius išplak su miltais ir šaukštu vandens. Įmaišyk kopūstą ir svogūną – masė turi būti vientisa.','Keptuvėje ant vidutinės kaitros įkaitink aliejų. Sudėk masę ir šiek tiek suplok.','Kepk 5–6 minutes. Plokščia lėkšte atsargiai apversk, kepk kitą pusę dar 4–5 minutes.','Supjaustyk trikampiais ir valgyk šiltą; jogurtinis padažas tinka, jei turi jogurto.'],
};
Object.assign(FINISH,{
 'eggs-toast':['Supjaustyk svogūną plonais pusžiedžiais, duoną atidėk skrudinimui.','Keptuvėje įkaitink nedidelį kiekį aliejaus, svogūnus kepk 5–6 minutes ant vidutinės kaitros, kol jie taps saldūs ir auksiniai.','Svogūnus pastumk į šoną, įmušk kiaušinius ir kepk, kol baltymai sustings; prireikus uždenk dangčiu.','Duoną paskrudink sausoje keptuvėje. Ant viršaus dėk kiaušinius ir svogūnus, pagardink druska.'],
 'hash':['Bulves nuplauk ir supjaustyk mažais vienodais kubeliais, svogūną smulkiai sukapok.','Keptuvėje pašildyk aliejų, suberk bulves ir kepk ant vidutinės kaitros apie 12 minučių; kartkartėmis apversk, kad apskrustų.','Sudėk svogūną, kepk dar 4 minutes. Jei bulvės viduje dar kietos, įpilk šlakelį vandens ir trumpam uždenk.','Įmušk kiaušinius į tarpus tarp bulvių; uždengusi laikyk, kol kiaušiniai iškeps. Pagardink ir patiek karštą.'],
 'oat-fritters':['Avižinius dribsnius užpilk nedideliu kiekiu vandens ir palaikyk 5 minutes, kad suminkštėtų.','Morką smulkiai sutarkuok, svogūną sukapok. Sumaišyk su avižomis, kiaušiniu ir druska – tešla turi būti tiršta.','Keptuvėje įkaitink aliejų. Dėk šaukštu nedidelius blynelius ir šiek tiek suplok.','Kepk 3–4 minutes kiekvieną pusę, kol gražiai apskrus ir vidus sutvirtės.'],
 'cottage-toast':['Duoną lengvai paskrudink orkaitėje, skrudintuve arba sausoje keptuvėje.','Varškę sutrink šakute su trupučiu vandens, druska ir, jei turi, pipirais. Masė turėtų tapti lengvai tepama.','Svogūną labai smulkiai sukapok. Užtepk varškę ant šiltos duonos ir užberk svogūno.','Jei spintelėje turi citrinos, žolelių ar agurko, įdėk jų gaivesniam skoniui.'],
 'lentil-pilaf':['Ryžius ir lęšius nuplauk atskirai, o svogūną ir morką supjaustyk mažais kubeliais.','Giliame puode su aliejumi 5 minutes kepk daržoves, kol svogūnai taps permatomi.','Suberk prieskonius ir 30 sekundžių pamaišyk, tuomet sudėk lęšius su ryžiais.','Supilk vandens pagal pasirinktų kruopų pakuočių rekomendacijas, lengvai pasūdyk ir užvirk.','Uždengusi ant silpnos kaitros virink apie 20–25 minutes, kol kruopos suminkštės. Palik 5 minutėms pailsėti, tada išpurenk šakute.'],
 'fried-rice':['Ryžius išvirk pagal pakuotę ir paskleisk, kad atvėstų. Geriausiai tinka gerai atšaldyti anksčiau išvirti ryžiai.','Morką sutarkuok arba supjaustyk mažais kubeliais, svogūną sukapok.','Keptuvėje gerai įkaitink aliejų ir 4–5 minutes apkepk daržoves.','Pastumk daržoves į vieną pusę, įmušk kiaušinius ir maišyk, kol sutvirtės.','Suberk ryžius, viską maišydama kepk dar 3–4 minutes. Pagardink turimu sojų padažu arba druska. Ryžius prieš naudojimą laikyk šaldytuve ir pakaitink iki labai karštų.'],
 'cabbage-pasta':['Užvirk puodą gerai pasūdyto vandens ir išvirk makaronus; pasilik maždaug pusę puodelio jų vandens.','Kopūstus supjaustyk plonomis juostelėmis, svogūną – pusžiedžiais.','Didelėje keptuvėje įkaitink aliejų. Kepk svogūną ir kopūstą apie 12–15 minučių, kol atsiras auksinių karamelizuotų kraštelių.','Įmaišyk makaronus, truputį virimo vandens ir prieskonius. Maišyk 1–2 minutes, kol viskas susijungs.'],
 'potato-beans':['Bulves supjaustyk nedideliais kubeliais; pupeles nukošk ir trumpai nuskalauk.','Bulves keptuvėje su trupučiu aliejaus kepk ant vidutinės kaitros 10–12 minučių, kol suminkštės. Jei reikia, trumpam uždenk.','Sudėk smulkintą svogūną ir prieskonius, kepk dar 4 minutes.','Suberk pupeles, išmaišyk ir kaitink apie 5 minutes. Paragauk; jei turi pomidorų arba jogurto, patiek kartu.'],
 'pork-stew':['Kiaulieną supjaustyk 2 cm gabalėliais, bulves – stambiais kubeliais, morkas – griežinėliais.','Puode įkaitink aliejų, kiaulieną apkepk porcijomis, kad apskrustų, ir išimk į lėkštę.','Tame pačiame puode 4 minutes kepk svogūną su morkomis. Grąžink mėsą, įpilk vandens ir užvirk.','Uždengusi ant silpnos kaitros troškink apie 25 minutes, tada suberk bulves.','Troškink dar 20–25 minutes, kol mėsa ir bulvės visiškai suminkštės. Patiekdama paragauk ir pakoreguok prieskonius.'],
 'chicken-rice':['Vištieną nusausink ir pagardink druska. Jei ji su kaulais, atsižvelk į didesnį kepimo laiką.','Gilioje keptuvėje įkaitink aliejų ir apskrudink vištienos gabalėlius iš abiejų pusių.','Sudėk smulkintas morkas ir svogūną, kepk 4 minutes. Suberk nuplautus ryžius.','Įpilk vandens pagal ryžių pakelio rekomendaciją, uždenk ir ant silpnos kaitros gamink, kol ryžiai ir vištiena iškeps.','Vištienos viduje turi būti ne mažiau kaip 74 °C. Prieš valgant palik kelias minutes pailsėti.'],
 'potato-pancakes':['Bulves nuskusk ir smulkiai sutarkuok. Svogūną taip pat sutarkuok, o kopūstą supjaustyk labai plonai.','Nuspausk dalį bulvių skysčio, sumaišyk su kiaušiniu, miltais, kopūstu ir druska.','Keptuvėje įkaitink aliejų ir dėk po šaukštą tešlos, formuodama plonus blynus.','Kepk po 4–5 minutes iš abiejų pusių, kol taps auksiniai, o vidus visiškai iškeps.'],
});
for(const r of R){if(FINISH[r.id])r.steps=FINISH[r.id];r.description=({balandeliai:'Klasikiniai minkšti kopūstų vokeliai su sultingu įdaru ir švelniu pomidorų padažu.', 'tinginiu-balandeliai':'Visas balandėlių skonis vienoje keptuvėje – be vyniojimo.',shakshuka:'Kiaušiniai tirštame prieskoniniame pomidorų padaže, valgyti su duona.', 'lentil-curry':'Šildantis prieskoninis karis su minkštais lęšiais ir puriais ryžiais.','chickpea-wrap':'Traškūs avinžirniai, šviežios daržovės ir gaivus jogurtinis padažas.', 'cabbage-noodles':'Saldžiai karamelizuotas kopūstas paverčia paprastus makaronus rimta vakariene.','potato-frittata':'Auksinė ispanų klasika su švelniomis bulvėmis.'})[r.id]||'Paprastas naminis patiekalas, kurį galima pritaikyti pagal savo skonį.';}
// Kuratorinė kolekcija: adaptuoti, realių TheMealDB patiekalų motyvai.
// Fotografinis turinys įkeliamas TIK pagal tikro recepto sourceId.
// Ingredientų kiekiai yra Lėkštės adaptacijos vienam valgymui, o ne originalo pažodinis atkūrimas.
const LIVE_RECIPES = [
 {id:'shakshuka',sourceId:'52963',sourceName:'Shakshuka',name:'Šakšuka su kiaušiniais',type:'breakfast',cuisine:'Šiaurės Afrika',moods:['sūru','aštru','jauku','baltyminga'],mins:23,level:1,equipment:['virykle','keptuve'],ingredients:{eggs:2,tomato:210,onion:65,garlic:7,oil:8,bread:70,spice:3},emoji:'🍳',description:'Skystesnis trynys, kvapnus pomidorų padažas ir traški duona jam kabinti.',steps:['Svogūną supjaustyk smulkiais kubeliais, česnaką sukapok. Jei turi, pasiruošk rūkytos paprikos, kumino ir čili.','Keptuvėje įkaitink aliejų, svogūnus kepk 5 minutes, kol suminkštės. Įmaišyk česnaką ir prieskonius, kaitink dar pusę minutės.','Supilk trintus pomidorus, šlakelį vandens ir lengvai pasūdyk. Virink be dangčio 7–9 minutes, kol padažas sutirštės.','Šaukštu padaryk dvi duobutes, įmušk kiaušinius ir uždenk keptuvę. Ant silpnos kaitros gamink, kol baltymai iškeps.','Patiekiant pabarstyk pipirais, valgyk su paskrudinta duona.']},
 {id:'tortilla',sourceId:'52872',sourceName:'Spanish Tortilla',name:'Ispaniška bulvių tortilija',type:'breakfast',cuisine:'Ispanija',moods:['sūru','jauku','baltyminga'],mins:38,level:2,equipment:['virykle','keptuve'],ingredients:{potato:260,eggs:3,onion:85,oil:18,salt:2},emoji:'🥔',description:'Auksinė, minkšta ispanų klasika. Skani ir šilta, ir šalta.',steps:['Bulves supjaustyk plonais griežinėliais, svogūną – plonais pusžiedžiais.','Ant nedidelės kaitros, aliejuje, kepk bulves su svogūnais apie 15 minučių, kol suminkštės. Per daug neskrudink.','Dubenyje išplak kiaušinius su žiupsniu druskos, įmaišyk dar šiltas bulves ir palik 3 minutėms.','Supilk mišinį į mažesnę nepridegančią keptuvę, kepk ant mažos kaitros maždaug 6–8 minutes.','Pasitelkusi plačią lėkštę apversk ir dar kelias minutes kepk kitą pusę, kol kiaušinių masė iškeps.']},
 {id:'breakfast-potato',sourceId:'52965',sourceName:'Breakfast Potatoes',name:'Traškios prieskoninės bulvytės',type:'breakfast',cuisine:'Kanada',moods:['sūru','trašku','jauku'],mins:26,level:1,equipment:['virykle','keptuve'],ingredients:{potato:280,onion:70,oil:12,spice:3},emoji:'🥔',description:'Apskrudę krašteliai, minkštas vidus ir tavo mėgstami prieskoniai.',steps:['Bulves supjaustyk vienodais 1–1,5 cm gabalėliais. Nusausink rankšluosčiu.','Įkaitink keptuvę su aliejumi, suberk bulves vienu sluoksniu. Kepk vidutine kaitra 9–12 minučių, pavartydama.','Sudėk svogūną ir rūkytą papriką, česnakų miltelius ar kitus prieskonius.','Uždengusi dar 5–7 minutes kaitink, kol bulvės bus minkštos, tada atidenk ir apskrudink.']},
 {id:'ful',sourceId:'53025',sourceName:'Ful Medames',name:'Egiptietiškos šiltos pupelės',type:'breakfast',cuisine:'Egiptas',moods:['sūru','gaivu','baltyminga'],mins:14,level:0,equipment:['virykle','keptuve'],ingredients:{canbeans:190,onion:50,garlic:5,oil:8,bread:70,spice:2},emoji:'🫘',description:'Kreminės pupelės su česnaku, kuminu ir duona – pusryčiai su charakteriu.',steps:['Pupeles nuplauk ir suberk į keptuvę su keliais šaukštais vandens.','Sudėk česnaką, kumino ir pipirų; pakaitink 4–5 minutes.','Dalį pupelių šakute sutrink – taip gausi tirštą, kreminį pagrindą.','Įmaišyk aliejų, ant viršaus dėk smulkintą svogūną. Jei turi citrinos, išspausk šlakelį sulčių. Patiekiama su duona.']},
 {id:'bubble',sourceId:'52885',sourceName:'Bubble & Squeak',name:'Britiška bulvių ir kopūstų keptuvė',type:'breakfast',cuisine:'Jungtinė Karalystė',moods:['sūru','trašku','jauku'],mins:24,level:1,equipment:['virykle','keptuve'],ingredients:{potato:240,cabbage:160,onion:55,oil:9,spice:2},emoji:'🥬',description:'Traškus, sultingas bulvių ir kopūstų blynas iš paprastų produktų.',steps:['Bulves išvirk ir šiek tiek sugrūsk. Kopūstą smulkiai supjaustyk, trumpai apvirk arba apkeptk, kol suminkštės.','Bulves, kopūstą ir svogūną sumaišyk su druska bei prieskoniais.','Keptuvėje įkaitink aliejų. Masę suspausk į didelį storą blyną.','Kepk 5–7 minutes neliesdama, kad susidarytų auksinė plutelė. Apversk dalimis ir apskrudink kitą pusę.']},
 {id:'egg-drop',sourceId:'52955',sourceName:'Egg Drop Soup',name:'Kinietiška kiaušinių sriuba',type:'breakfast',cuisine:'Kinija',moods:['sūru','jauku','baltyminga'],mins:14,level:0,equipment:['virykle','puodas'],ingredients:{eggs:2,peas:90,onion:30,soy:10,spice:1},emoji:'🍜',description:'Švelnūs kiaušinių kaspinai gardžiame sultinyje.',steps:['Užvirk 400 ml vandens su mėgstamais sultinio prieskoniais, svogūnu ir žirneliais.','Kiaušinius lengvai išplak puodelyje.','Sriubą maišyk viena kryptimi, plona srovele pilk kiaušinius; jie pavirs švelniais kaspinais.','Kaitink 1–2 minutes, pagardink sojų padažu ir pipirais.']},
 {id:'tomato-eggs',sourceId:'53372',sourceName:'Chinese Tomato Egg Stir Fry',name:'Kiniški pomidorai su kiaušiniais',type:'main',cuisine:'Kinija',moods:['sūru','gaivu','baltyminga'],mins:17,level:0,equipment:['virykle','keptuve'],ingredients:{eggs:3,tomato:220,onion:40,oil:10,rice:85,soy:9},emoji:'🍅',description:'Švelnūs kiaušiniai lipniame pomidorų padaže, patiekti ant ryžių.',steps:['Ryžius nuplauk ir išvirk pagal pakuotės nurodymus.','Kiaušinius lengvai išplak. Karštoje keptuvėje su trupučiu aliejaus greitai pakepk, kad išliktų minkšti, ir išimk.','Toje pačioje keptuvėje 5–6 minutes pakaitink pomidorus ir smulkintą svogūną; padažą pagardink.','Grąžink kiaušinius, švelniai išmaišyk ir dėk ant karštų ryžių.']},
 {id:'koshari',sourceId:'53027',sourceName:'Koshari',name:'Egiptietiškas košaris',type:'main',cuisine:'Egiptas',moods:['sūru','trašku','jauku','baltyminga'],mins:36,level:1,equipment:['virykle','puodas','keptuve'],ingredients:{rice:75,lentils:75,pasta:50,tomato:130,onion:110,garlic:6,oil:10,spice:3},emoji:'🍚',description:'Ryžiai, lęšiai, makaronai, aštrus pomidorų padažas ir traškūs svogūnai – Egipto gatvės maistas.',steps:['Atskirai išvirk lęšius iki minkštumo, ryžius pagal pakuotę ir makaronus iki al dente.','Pusę svogūno kepk su aliejumi ant vidutinės kaitros, kol apskrus ir pasidarys saldus. Atidėk.','Likusį svogūną ir česnaką pakepink, supilk trintus pomidorus ir mėgstamus prieskonius. Padažą pavirk 8 minutes.','Dubenyje sluoksniuok ryžius, lęšius, makaronus, pomidorų padažą ir traškius svogūnus.']},
 {id:'corba',sourceId:'52977',sourceName:'Corba',name:'Turkiška raudonųjų lęšių sriuba',type:'main',cuisine:'Turkija',moods:['sūru','jauku','aštru','baltyminga'],mins:30,level:1,equipment:['virykle','puodas'],ingredients:{lentils:105,carrot:110,onion:65,potato:100,oil:9,spice:3},emoji:'🍲',description:'Tiršta, aksominė, kvepianti kmynais ir paprika. Tobula su šiltu duonos gabalėliu.',steps:['Lęšius nuplauk. Svogūną, morką ir bulvę supjaustyk nedideliais kubeliais.','Puode pašildyk aliejų ir pakepink svogūną su morka 4–5 minutes.','Suberk lęšius, bulves, prieskonius ir užpilk 450–500 ml vandens.','Virk 20–25 minutes, kol lęšiai ir daržovės suminkštės.','Jei turi trintuvą, dalį sriubos sutrink; jeigu ne, patrink bulves šaukštu. Paragauk ir pagardink.']},
 {id:'golabki',sourceId:'53021',sourceName:'Golabki (cabbage roll)',name:'Lenkiški balandėliai',type:'main',cuisine:'Lenkija',moods:['sūru','jauku','baltyminga'],mins:70,level:2,equipment:['virykle','puodas'],ingredients:{cabbage:260,pork:160,rice:70,onion:75,tomato:120,oil:8,spice:3},emoji:'🥬',description:'Kopūsto vokeliai su sultingu mėsos ir ryžių įdaru, troškinti pomidoruose.',steps:['Kopūsto lapus 3–5 minutes pavirk pasūdytame vandenyje, kad būtų lankstūs. Storesnes gyslas šiek tiek nupjauk.','Ryžius apvirk 8 minutes. Kiaulieną labai smulkiai sukapok arba sumalk; sumaišyk su ryžiais, smulkintu svogūnu ir prieskoniais.','Ant kiekvieno lapo dėk įdaro, užlenk kraštus ir susuk standų vokelį.','Sudėk į puodą siūle žemyn, užpilk trintais pomidorais ir trupučiu vandens.','Uždengusi ant silpnos ugnies troškink 40–50 minučių, kol mėsa visiškai iškeps, o kopūstai suminkštės.']},
 {id:'cabbage-meat',sourceId:'53488',sourceName:'Cabbage with Ground Beef',name:'Sultinga kopūstų keptuvė su mėsa',type:'main',cuisine:'Amerika',moods:['sūru','jauku','baltyminga'],mins:28,level:1,equipment:['virykle','keptuve'],ingredients:{cabbage:240,pork:160,onion:70,tomato:110,oil:8,spice:4},emoji:'🥘',description:'Balandėlių skonio vienos keptuvės vakarienė, kai norisi mažiau darbo.',steps:['Kopūstą supjaustyk plonomis juostelėmis, svogūną – kubeliais, kiaulieną – labai smulkiai.','Didelėje keptuvėje mėsą apkepk, kol gražiai paruduos ir iškeps. Sudėk svogūną ir prieskonius.','Suberk kopūstą, supilk kelis šaukštus vandens ir uždenk 8 minutėms.','Įmaišyk trintus pomidorus ir dar patroškink 8–10 minučių, kol kopūstai bus minkšti.']},
 {id:'chicken-fried-rice',sourceId:'53367',sourceName:'Chicken Fried Rice',name:'Azijietiški ryžiai su vištiena',type:'main',cuisine:'Azija',moods:['sūru','trašku','baltyminga'],mins:27,level:1,equipment:['virykle','puodas','keptuve'],ingredients:{chicken:180,rice:90,eggs:1,carrot:85,peas:80,onion:35,soy:12,oil:8},emoji:'🍚',description:'Traškiai kepti ryžiai, sultinga vištiena, kiaušinis ir daržovės.',steps:['Ryžius išvirk ir greitai atvėsink šaldytuve; galima naudoti vakar išvirtus, tinkamai laikytus ryžius.','Vištieną supjaustyk mažais gabalėliais. Keptuvėje gerai įkaitink aliejų, vištieną kepk iki visiško iškepimo.','Sudėk smulkintą morką, svogūną ir žirnelius, kepk 4 minutes.','Pastūmusi ingredientus į šoną, įmušk kiaušinį ir išmaišyk iki iškepimo.','Suberk ryžius, užpilk sojų padažo, kepk maišydama dar 3 minutes, kol viskas labai karšta.']},
 {id:'chicken-handi',sourceId:'52795',sourceName:'Chicken Handi',name:'Indiška vištiena pomidorų padaže',type:'main',cuisine:'Indija',moods:['sūru','aštru','baltyminga'],mins:41,level:2,equipment:['virykle','puodas'],ingredients:{chicken:200,onion:95,tomato:170,yogurt:80,garlic:8,rice:85,oil:10,spice:5},emoji:'🍛',description:'Kvapnus kario pobūdžio troškinys – jogurtas padažą padaro švelnų.',steps:['Ryžius išvirk. Vištieną supjaustyk kąsnio dydžio gabalėliais.','Puode ant vidutinės kaitros 7 minutes kepk svogūną, kol paruduos. Įmaišyk česnaką, papriką, kumino ir kario prieskonių.','Sudėk vištieną, apkepk 4 minutes. Supilk pomidorus, uždenk ir troškink apie 15 minučių.','Kaitrą sumažink iki silpnos. Įmaišyk išplaktą jogurtą ir kelias minutes pašildyk neužvirindama.','Patikrink, kad vištiena būtų visiškai iškepusi, patiek su ryžiais.']},
 {id:'chicken-mandi',sourceId:'53358',sourceName:'Chicken Mandi',name:'Arabiški prieskoniniai ryžiai su vištiena',type:'main',cuisine:'Jemenas',moods:['sūru','jauku','baltyminga'],mins:52,level:2,equipment:['virykle','puodas'],ingredients:{chicken:230,rice:100,carrot:80,onion:80,garlic:7,oil:9,spice:5},emoji:'🍗',description:'Aromatingi ryžiai, šilta prieskonių puokštė ir sultinga vištiena.',steps:['Vištieną nusausink ir įtrink druska, paprika, kuminu bei cinamonu, jei turi.','Puode pakaitink aliejų, vištieną trumpai apkepk iš abiejų pusių ir išimk.','Ten pat pakepink smulkintą svogūną, morką ir česnaką, suberk ryžius, pamaišyk.','Grąžink vištieną, supilk vandens pagal ryžių rekomendaciją, uždenk ir virink ant silpnos kaitros, kol ryžiai bus minkšti.','Vištieną iškepk iki saugios vidinės temperatūros (74 °C); jei ryžiai išvirę anksčiau, mėsą užbaik gaminti atskirai.']},
 {id:'french-onion',sourceId:'52903',sourceName:'French Onion Soup',name:'Prancūziška svogūnų sriuba',type:'main',cuisine:'Prancūzija',moods:['sūru','jauku'],mins:48,level:1,equipment:['virykle','puodas'],ingredients:{onion:300,bread:90,cheese:60,oil:13,flour:8,spice:2},emoji:'🧅',description:'Lėtai karamelizuoti svogūnai, sotus sultinys ir ištirpęs sūris ant duonos.',steps:['Svogūnus supjaustyk labai plonais pusžiedžiais.','Giliame puode su aliejumi lėtai kepk juos apie 25 minutes, reguliariai pamaišydama, kol taps auksiniai.','Pabarstyk trupučiu miltų, minutę pamaišyk, užpilk apie 450 ml vandens ar sultinio ir įdėk prieskonių.','Užvirk, sumažink kaitrą ir virink dar 12 minučių.','Duoną paskrudink, apibarstyk sūriu ir pašildyk keptuvėje su dangčiu arba orkaitėje, kol išsilydys. Dėk ant sriubos.']},
 {id:'shchi',sourceId:'53077',sourceName:'Cabbage Soup (Shchi)',name:'Rytų Europos kopūstų sriuba',type:'main',cuisine:'Rytų Europa',moods:['sūru','jauku'],mins:35,level:1,equipment:['virykle','puodas'],ingredients:{cabbage:210,potato:170,carrot:110,onion:70,tomato:100,oil:8,spice:2},emoji:'🍲',description:'Lengvai rūgštoka kopūstų sriuba su morkomis ir bulvėmis.',steps:['Kopūstą plonai supjaustyk, bulves – kubeliais, morką sutarkuok.','Puode pakepink svogūną ir morką iki lengvo auksinio atspalvio.','Sudėk kopūstus ir bulves, užpilk vandeniu, kad apsemtų, ir virink 15 minučių.','Įmaišyk pomidorus, lauro lapą, pipirus; virink dar apie 10 minučių, kol daržovės suminkštės.']},
 {id:'parmentier',sourceId:'52879',sourceName:'Chicken Parmentier',name:'Prancūziškas vištienos ir bulvių apkepas',type:'main',cuisine:'Prancūzija',moods:['sūru','jauku','baltyminga'],mins:50,level:2,equipment:['virykle','puodas','orkaite'],ingredients:{chicken:190,potato:250,onion:65,carrot:80,cheese:45,milk:90,oil:9,spice:2},emoji:'🥧',description:'Kreminis vištienos įdaras po apskrudusia bulvių košės kepure.',steps:['Bulves išvirk ir sutrink su trupučiu pieno, kol bus vientisa košė.','Vištieną supjaustyk smulkiais gabalėliais, pakepink su svogūnu ir morka, kol visiškai iškeps.','Į kepimo indą paskleisk vištienos įdarą, ant viršaus uždėk bulvių košę.','Pabarstyk sūriu ir kepk 200 °C orkaitėje 15–20 minučių, kol viršus apskrus.']},
 {id:'rice-beans',sourceId:'53506',sourceName:'Rice and Beans',name:'Karibiški ryžiai ir pupelės',type:'main',cuisine:'Karibai',moods:['sūru','jauku','baltyminga'],mins:28,level:0,equipment:['virykle','puodas'],ingredients:{rice:95,canbeans:190,onion:65,garlic:6,oil:8,spice:3},emoji:'🫘',description:'Kvapnūs ryžiai, švelnios pupelės ir daug prieskonių – labai skanu su traškiais svogūnais.',steps:['Ryžius gerai nuplauk. Pupeles nukošk ir nuskalauk.','Puode su aliejumi 4 minutes pakepink svogūną ir česnaką.','Suberk ryžius, pupeles, juoduosius pipirus, čiobrelius ir kitus turimus prieskonius.','Supilk vandens pagal ryžių pakuotę, uždenk ir virink ant silpnos kaitros, kol ryžiai išvirs.','Išjunk kaitrą, palik penkioms minutėms ir išpurenk šakute.']}
];
R.splice(0,R.length,...LIVE_RECIPES);

const BYID=Object.fromEntries(R.map(x=>[x.id,x]));
// v6: internetinis 300 AUTENTIŠKŲ receptų katalogas, atskirtas nuo vietinio kainomis patikrinto rinkinio.
// Jis kraunamas iš kiekvieno TheMealDB recepto įrašo: nuotrauka, ingredientai ir originali eiga sutampa.
// Šaltinio originalo tekstas išlaikomas anglų kalba, kad nebūtų pateiktas netikslus vertimas.
const REMOTE={breakfast:[],lunch:[],dinner:[]};
let catalogStatus='Ruošiamas tikrų receptų katalogas…';
let catalogBusy=false;
const catalogCacheKey='lekste-v6-300real';
function onlineCount(){return REMOTE.breakfast.length+REMOTE.lunch.length+REMOTE.dinner.length}
function classifyScore(m,kind){
  const c=(m.strCategory||'').toLowerCase(),n=(m.strMeal||'').toLowerCase(),a=(m.strArea||'').toLowerCase();
  const breakfast=/breakfast|egg|omelet|omelette|toast|pancake|porridge|shakshuka|bread|hash|frittata|sandwich|wrap|patata|potato|bean|fritter|tortilla|biscuit|crepe|scrambl|muffin|baked beans|ful|bhurji|upma|idli|poha|menemen|arepa|pita|börek|borek|puri|paratha|hummus|pie|soup/;
  const lunch=/salad|soup|wrap|sandwich|rice|pasta|noodle|bowl|bean|vegetable|potato|lentil|chickpea|curry|taco|risotto|stir.?fry/;
  const dinner=/chicken|beef|lamb|pork|fish|turkey|salmon|curry|stew|roast|bake|pie|moussaka|tagine|kebab|meatball|lasagn|casserole|grill|chilli/;
  let x=0;
  if(kind==='breakfast'){
    x+=(c==='breakfast'?200:0)+(breakfast.test(n)?60:0);
    x+=({'side':29,'starter':19,'vegetarian':20,'vegan':11,'miscellaneous':10,'pasta':3,'seafood':-12,'dessert':-150,'beef':-22,'lamb':-22,'pork':-18,'chicken':-18}[c]||0);
    if(/cake|chocolate|cookie|dessert|pudding|ice cream|sweet|brownie|tart/.test(n))x-=75;
    if(/soup|salad|chickpea|tofu|lentil/.test(n))x+=10;
  }else if(kind==='lunch'){
    x+=(lunch.test(n)?57:0);
    x+=({'starter':33,'pasta':31,'vegetarian':25,'vegan':23,'seafood':16,'side':13,'chicken':17,'beef':8,'breakfast':-60,'dessert':-160}[c]||12);
    if(/salad|soup|wrap|rice|bowl/.test(n))x+=18;
  }else{
    x+=(dinner.test(n)?57:0);
    x+=({'chicken':31,'beef':34,'lamb':32,'pork':31,'seafood':27,'pasta':26,'vegetarian':23,'vegan':18,'goat':25,'miscellaneous':13,'dessert':-170,'breakfast':-40}[c]||7);
    if(/stew|roast|bake|curry|fillet|grill/.test(n))x+=18;
  }
  if(a)x+=4;
  let ingredients=0;for(let i=1;i<=20;i++)if((m['strIngredient'+i]||'').trim())ingredients++;
  return x+Math.min(ingredients,14)*.4;
}
function normalizeMeal(m,slot){
 const details=[];
 for(let i=1;i<=20;i++){
  let ingredient=String(m['strIngredient'+i]||'').trim(),measure=String(m['strMeasure'+i]||'').trim();
  if(ingredient)details.push({ingredient,measure});
 }
 return {
  id:'net-'+m.idMeal, sourceId:m.idMeal, sourceName:m.strMeal,
  name:m.strMeal, type:slot, remote:true,
  cuisine:m.strArea||'Pasaulio virtuvė', category:m.strCategory||'Kitas',
  moods:['sūru'],mins:null,level:2,equipment:[],ingredients:{},
  emoji:/chicken|turkey/i.test(m.strMeal)?'🍗':/beef|pork|lamb|meat/i.test(m.strMeal)?'🥘':/soup/i.test(m.strMeal)?'🍲':/egg|omelet/i.test(m.strMeal)?'🍳':'🍽️',
  sourceUrl:(/^https:\/\//.test(m.strSource||'')?m.strSource:'https://www.themealdb.com/meal/'+m.idMeal),
  sourcePhoto:m.strMealThumb,details,
  rawInstructions:(m.strInstructions||'').trim(),
  description:`${m.strCategory||'Patiekalas'} · ${m.strArea||'pasaulio virtuvė'}`,
  steps:[],unpriced:details.map(x=>`${x.measure} ${x.ingredient}`.trim())
 };
}
function buildCatalog(meals){
 const distinct=[...new Map(meals.filter(m=>m&&m.idMeal&&m.strMeal&&m.strMealThumb&&m.strInstructions&&m.strInstructions.trim().length>80)
  .filter(m=>Array.from({length:20},(_,i)=>m['strIngredient'+(i+1)]).filter(x=>x&&x.trim()).length>=4)
  .filter(m=>String(m.strCategory||'').toLowerCase()!=='dessert')
  .map(m=>[m.idMeal,m])).values()];
 const used=new Set();
 // Vienam pasirinkimui skiriamas vienas realus receptas: nesidubliuoja tarp 3 grupių.
 for(const slot of ['breakfast','lunch','dinner']){
  REMOTE[slot]=distinct.filter(m=>!used.has(m.idMeal))
   .sort((a,b)=>classifyScore(b,slot)-classifyScore(a,slot)||a.strMeal.localeCompare(b.strMeal))
   .slice(0,100).map(m=>{used.add(m.idMeal);return normalizeMeal(m,slot)});
  for(const recipe of REMOTE[slot])BYID[recipe.id]=recipe;
 }
 return onlineCount()>=300;
}
function restoreCatalog(){
 try{let cache=JSON.parse(localStorage.getItem(catalogCacheKey)||'null');
  if(!cache||!Array.isArray(cache.recipes)||cache.recipes.length<300)return false;
  for(const slot of ['breakfast','lunch','dinner']){
   REMOTE[slot]=cache.recipes.filter(r=>r.type===slot).slice(0,100);
   for(const r of REMOTE[slot])BYID[r.id]=r;
  }
  catalogStatus='300 receptų įkelta iš išsaugoto katalogo. Nuotraukoms reikia interneto.';
  return onlineCount()>=300;
 }catch(_){return false}
}
async function loadCatalog(){
 if(catalogBusy)return;catalogBusy=true;
 let prepared=false;
 // A site published through GitHub Actions ships a SINGLE cached catalog.json.
 // No twenty-six calls from each phone opening the app.
 if(location.protocol!=='file:'){
  try{
   const response=await fetch('./catalog.json',{cache:'no-store',signal:AbortSignal.timeout(12000)});
   if(response.ok){
    const data=await response.json();
    if(Array.isArray(data.meals)&&data.meals.length>=300&&buildCatalog(data.meals)){
     prepared=true;
     catalogStatus='300 tikrų receptų · TheMealDB · katalogas įkeltas iš Lėkštės serverio';
    }else if(data.status){catalogStatus=data.status;}
   }
  }catch(e){catalogStatus='Serverio katalogo atsisiųsti nepavyko. Bandau originalų šaltinį.';}
 }
 // Local HTML, first-time failed build, or unhosted preview: real API fallback.
 if(!prepared){
  const letters='abcdefghijklmnopqrstuvwxyz'.split('');
  const found=[];let successes=0;
  for(let n=0;n<letters.length;n+=4){
   await Promise.all(letters.slice(n,n+4).map(async letter=>{
    try{
     const response=await fetch('https://www.themealdb.com/api/json/v1/1/search.php?f='+letter,{signal:AbortSignal.timeout(11000),cache:'default'});
     if(!response.ok)throw Error('HTTP '+response.status);
     const data=await response.json();if(!Array.isArray(data.meals)&&data.meals!==null)throw Error('JSON formatas');
     found.push(...(data.meals||[]));successes++;
    }catch(_){}
   }));
  }
  if(successes>=18 && buildCatalog(found)){
   prepared=true;catalogStatus='300 tikrų receptų · TheMealDB · originalios nuotraukos ir instrukcijos';
  }
 }
 if(prepared){
  try{localStorage.setItem(catalogCacheKey,JSON.stringify({recipes:[...REMOTE.breakfast,...REMOTE.lunch,...REMOTE.dinner],saved:new Date().toISOString()}));}catch(_){}
 }else if(!onlineCount()){
  catalogStatus='Šaltinio pasiekti nepavyko. Toliau veikia 18 vietinių receptų; internetinį katalogą galima bandyti krauti vėliau.';
 }else{
  catalogStatus='Rodomas anksčiau įkeltas receptų katalogas. Šaltinio atnaujinti nepavyko.';
 }
 catalogBusy=false;
 if(state.tab==='receptai')render();
}

restoreCatalog();

const DAYS=['Sek','Pir','Ant','Tre','Ket','Pen','Šeš'];
const MOODS=[['sūru','Sūru'],['jauku','Jauku'],['aštru','Aštriau'],['trašku','Trašku'],['gaivu','Gaivu'],['baltyminga','Baltyminga']];
const EQUIP=[['virykle','Viryklė'],['puodas','Puodas'],['keptuve','Keptuvė'],['orkaite','Orkaitė'],['mikrobange','Mikrobangė'],['gruzdintuve','Oro gruzdintuvė'],['trintuvas','Trintuvas'],['virdulys','Virdulys']];
const EMPTY={version:6,catalogCategory:'breakfast',remotePicked:{},tab:'savaite',store:'lidl',budget:15,energy:1,moods:['sūru','jauku'],equipment:['virykle','puodas','keptuve'],pantry:{salt:true,spice:true},bought:{},overrides:{},days:[],day:0,likes:[],people:1,mode:'savory',offers:[],offersChecked:'',offersStatus:'Akcijos atsinaujina tik paskelbtoje versijoje su veikiančiu savaitiniu rinkikliu.',apiUrl:'',storesStatus:{},syncRunning:false};
const clone=x=>JSON.parse(JSON.stringify(x));
const storage='lekste-v6';
let state;try{state={...clone(EMPTY),...(JSON.parse(localStorage.getItem(storage)||'{}'))}}catch(err){state=clone(EMPTY)}
state.budget=15;state.people=1;
for(const [id,r] of Object.entries(state.remotePicked||{})){if(r?.remote)BYID[id]=r;}
if(!state.offers)state.offers=[];if(!state.overrides)state.overrides={};if(!state.pantry)state.pantry={};if(!state.bought)state.bought={};
let searchText='';let toastTimer;const root=document.querySelector('#view');
const save=()=>{try{localStorage.setItem(storage,JSON.stringify(state))}catch(e){}};
const escapeHtml=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const euro=n=>(Math.round(n*100)/100).toLocaleString('lt-LT',{minimumFractionDigits:2,maximumFractionDigits:2})+' €';
const today=()=>{let d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
function priceRecord(id,store){let base=PRODUCTS[id][store];let promo=(state.offers||[]).filter(o=>o.verified===true&&o.product===id&&o.store===store&&o.unitQty===base.qty&&(!o.validFrom||o.validFrom<=today())&&(!o.validTo||o.validTo>=today())).sort((a,b)=>a.price-b.price)[0];if(promo&&Number.isFinite(promo.price)&&promo.price>0)base={...base,price:promo.price,verified:true,src:undefined,date:promo.validTo||today(),promo:true};let key=store+'-'+id;if(Number.isFinite(Number(state.overrides[key]))&&state.overrides[key]!==undefined&&state.overrides[key]!==''){return {...base,price:Number(state.overrides[key]),manual:true}}let x={...base};if(x.date&&!x.promo&&x.date<today()){let age=Math.floor((new Date(today())-new Date(x.date))/86400000);if(age>7){x.verified=false;x.historical=true}}if(x.expires&&today()>x.expires){x.price=x.fallback;x.verified=false;x.expired=true;}return x}
function selectedPrice(id,amount=0){const l=priceRecord(id,'lidl'),i=priceRecord(id,'iki');if(state.store==='lidl')return {...l,store:'lidl'};if(state.store==='iki')return {...i,store:'iki'};const price=p=>amount>0?Math.ceil(amount/p.qty-1e-10)*p.price:p.price/p.qty;return price(l)<=price(i)?{...l,store:'lidl'}:{...i,store:'iki'};}
function packCost(id,amount){let p=selectedPrice(id,amount);return Math.max(0,Math.ceil(amount/p.qty-1e-10))*p.price}
function amountName(id,qty){if(id==='eggs')return String(Math.round(qty))+' vnt.';if(['milk','oil','soy'].includes(id))return qty>=1000?(qty/1000).toLocaleString('lt-LT',{maximumFractionDigits:2})+' l':Math.ceil(qty)+' ml';return qty>=1000?(qty/1000).toLocaleString('lt-LT',{maximumFractionDigits:2})+' kg':Math.ceil(qty)+' g';}
function feasible(r){return r.equipment.every(eq=>state.equipment.includes(eq))&&(state.energy===2||r.level<=state.energy);}
function summary(days=state.days){const need={};const per=[];const unpriced=[];for(let j=0;j<7;j++){const d=days[j];if(!d)continue;for(let key of ['breakfast','lunch','dinner']){let id=d[key];if(!BYID[id])continue;per.push(id);if(BYID[id].remote)unpriced.push(...BYID[id].unpriced.map(x=>({recipe:BYID[id].name,item:x})));for(let [p,q] of Object.entries(BYID[id].ingredients)){need[p]=(need[p]||0)+q}}}
let total=0,estimates=0,lines=[];for(let [id,qty] of Object.entries(need)){let own=!!state.pantry[id],pr=selectedPrice(id,qty),packs=Math.ceil(qty/pr.qty-1e-10),cost=own?0:packs*pr.price;total+=cost;if(!pr.verified&&!pr.manual&&!own)estimates++;lines.push({id,qty,own,packs,cost,pr});}lines.sort((a,b)=>a.id.localeCompare(b.id,'lt'));return{total,lines,estimates,unique:new Set(per).size,unpriced};}
function allowedR(type){return R.filter(r=>r.type===type&&feasible(r)&&(!state.mode||state.mode!=='savory'||r.moods.includes('sūru')||r.id==='oats-milk'))}
// Vidiniai, tik meniu balansavimui naudojami apytiksliai baltymų kiekiai;
// naudotojui skaičiuojamų kalorijų nerodome.
const APPROX_PROTEIN={eggs:6.3,lentils:.24,beans:.22,canbeans:.075,peas:.05,chicken:.18,pork:.18,cottage:.15,cheese:.24,yogurt:.035,rice:.075,pasta:.12,milk:.035,bread:.085,oats:.13};
function mealProtein(r){return Object.entries(r.ingredients).reduce((a,[k,v])=>a+(APPROX_PROTEIN[k]||0)*v,0)}
function mealVeg(r){return Object.entries(r.ingredients).reduce((a,[k,v])=>a+(['cabbage','carrot','onion','tomato','peas','potato','garlic'].includes(k)?v:0),0)}
const rand=x=>x[Math.floor(Math.random()*x.length)];
function weightedPick(list,used,type){const scores=list.map(r=>{let mood=r.moods.some(t=>state.moods.includes(t))?1.9:1;let reuse=Object.keys(r.ingredients).filter(k=>used[k]).length;let avail=Object.keys(r.ingredients).filter(k=>state.pantry[k]).length;let exp=Object.keys(r.ingredients).length;let prob=(1.1+reuse*.19+avail*.25+mood*.45)/(1+exp*.065);if(type==='breakfast'&&!r.moods.includes('sūru'))prob*=.52;return prob});let sum=scores.reduce((a,b)=>a+b,0);let r=Math.random()*sum;for(let j=0;j<list.length;j++){r-=scores[j];if(r<=0)return list[j]}return list.at(-1)}
function candidate(){let bs=allowedR('breakfast'),ms=allowedR('main');if(!bs.length||!ms.length)return null;let common={},days=[];let familyB=[],familyM=[];const bCount=1+Math.floor(Math.random()*3),mCount=2+Math.floor(Math.random()*3);for(let j=0;j<bCount;j++){let opts=bs.filter(r=>!familyB.includes(r));if(!opts.length)break;let r=weightedPick(opts,common,'breakfast');familyB.push(r);for(let key of Object.keys(r.ingredients))common[key]=1;}
for(let j=0;j<mCount;j++){let opts=ms.filter(r=>!familyM.includes(r));if(!opts.length)break;let r=weightedPick(opts,common,'main');familyM.push(r);for(let key of Object.keys(r.ingredients))common[key]=1;}
const start=rand(familyM);for(let j=0;j<7;j++){let b=rand(familyB);let d=j<familyM.length?familyM[j]:rand(familyM);let l=j?days[j-1].dinner:start.id;days.push({breakfast:b.id,lunch:l,dinner:d.id})}return days;}
function evaluate(days){let x=summary(days);const over=Math.max(0,x.total-state.budget);let seen=x.unique;let modeReward=0;let energy=0;let breakfastRep=0;let ingredientAmt=0;const deals=new Set((state.offers||[]).filter(o=>!o.validTo||o.validTo>=today()).map(o=>o.product));for(let d of days){for(let slot of ['breakfast','dinner']){let r=BYID[d[slot]];if(r.moods.some(m=>state.moods.includes(m)))modeReward++;energy+=r.level;ingredientAmt+=Object.keys(r.ingredients).filter(k=>deals.has(k)).length;}}let ids=days.map(x=>x.breakfast);breakfastRep=7-new Set(ids).size;let proteinGap=0,vegGap=0;for(const d of days){let a=BYID[d.breakfast],b=BYID[d.lunch],c=BYID[d.dinner];let protein=mealProtein(a)+mealProtein(b)+mealProtein(c);let veg=mealVeg(a)+mealVeg(b)+mealVeg(c);proteinGap+=Math.max(0,48-protein);vegGap+=Math.max(0,280-veg);}
let score=(over?100+over*250:0)+x.total*.12-seen*5-modeReward*.16+breakfastRep*.10+energy*.03-ingredientAmt*1.7+proteinGap*.4+vegGap*.008;return score}
function generate(){const bs=allowedR('breakfast'),ms=allowedR('main');if(!bs.length||!ms.length){message('Pagal pasirinktą įrangą ir energiją trūksta galimų patiekalų.');return}let best=null,bestScore=Infinity;for(let j=0;j<6200;j++){let a=candidate();if(!a)continue;let score=evaluate(a);if(score<bestScore){best=a;bestScore=score}}
 // Krepšelio kaina tikrinama pagal pakuotes. Viršijus biudžetą nepateikiama tariama 15 € suma.
state.days=best;state.day=0;state.bought={};save();render();message(summary().total<=15?'Savaitės meniu paruoštas.':'Meniu paruoštas, bet krepšelis dar brangesnis nei 15 €.');}
function iconTab(key){return {savaite:'calendar-days',pirkiniai:'shopping-basket',virtuve:'sliders-horizontal',receptai:'book-open',kainos:'store'}[key]||''}
function nav(tab){state.tab=tab;save();render();window.scrollTo({top:0,behavior:'smooth'})}
const dayDate=i=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+i);return d;};
function dateText(i){return new Intl.DateTimeFormat('lt-LT',{weekday:'short',day:'numeric',month:'short'}).format(dayDate(i));}
function render(){document.querySelectorAll('[data-tab]').forEach(x=>{x.classList.toggle('active',x.dataset.tab===state.tab);x.setAttribute('aria-current',x.dataset.tab===state.tab?'page':'false')});const x=summary();document.querySelector('#nav-total').textContent=euro(x.total);root.innerHTML=state.tab==='savaite'?renderWeek():state.tab==='pirkiniai'?renderShopping():state.tab==='virtuve'?renderKitchen():state.tab==='receptai'?renderRecipes():renderPrices();hydrateImages();}
function head(k,title,sub,action=''){return `<section class="page-head"><div><div class="eyebrow">${k}</div><h1>${title}</h1><p>${sub}</p></div>${action}</section>`}
function status(x){if(x.unpriced.length)return `<div class="statusbad"><span class="statusbullet"></span>Kaina nepilna: ${x.unpriced.length} ingredientų iš internetinių receptų dar neįvertinta</div>`;let ok=x.total<=state.budget+.0001;return `<div class="${ok?'statusgood':'statusbad'}"><span class="statusbullet"></span>${ok?'Pagal turimas atsargas telpa į 15 €':'Krepšelis viršija 15 € – pažymėk, ką jau turi, arba keisk patiekalus'}</div>`}
function renderWeek(){let x=summary();let h=head('MANO SAVAITĖ','Tavo skani savaitė','Tikri pasaulio virtuvių receptai, tavo nuotaika ir viena apsipirkimo lentelė.',`<button class="primary" data-action="generate">↻ Sukurti savaitę</button>`);
 h+=`<section class="hero"><div class="hero-copy"><span class="tiny">TAU PRITAIKYTAS MENIU</span><h2>Valgyk skaniai,<br><em>planuok ramiai.</em></h2><p>Įdomūs pasaulio skoniai, tavo prieskoniai ir mažiau vargo apsiperkant.</p><div class="hero-tags"><span>${state.store==='lidl'?'Lidl':state.store==='iki'?'Iki':'Iki + Lidl'}</span><span>7 dienos</span><span>1 žmogui</span></div></div><div class="hero-emoji" aria-hidden="true">🍲</div></section>`;
 h+=`<section class="stats"><div class="stat"><div class="stat-label">KREPŠELIS</div><strong>${x.unpriced.length?'nuo ':''}${euro(x.total)}</strong><small>${x.unpriced.length?'Ne visi ingredientai įskaičiuoti':'Preliminariai'}</small></div><div class="stat"><div class="stat-label">SAVAITĖS RIBA</div><strong>15,00 €</strong><small>Biudžeto tikslas</small></div><div class="stat"><div class="stat-label">KAINŲ ĮVERČIAI</div><strong>${x.estimates} <span class="stat-sub">įverčiai</span></strong><small>Gali pataisyti kainas</small></div></section>`;
 let pct=Math.min(100,x.total/15*100);h+=`<div class="budget-panel"><div class="between"><strong>Savaitės biudžetas</strong><span>${euro(x.total)} / 15,00 €</span></div><div class="progress"><span style="width:${pct}%;background:${x.total>15?'#b34b39':'#285e48'}"></span></div>${status(x)}</div>`;
 h+=`<p class="nutrition-disclaimer">15 € – pirkinių krepšelio tikslas, ne maisto kiekio riba. Pasirūpink pakankamu maistu ir pritaikyk porcijas pagal poreikį. Kainos be aktyvių akcijų gali būti tik įvertintos.</p>`;
 h+=`<div class="section-between"><h2>Septynių dienų valgiaraštis</h2><button class="link-btn" data-tab="virtuve">Pakeisti nuotaiką →</button></div><div class="day-tabs">${Array.from({length:7},(_,i)=>`<button class="day-tab ${state.day===i?'active':''}" data-action="day" data-day="${i}"><span>${DAYS[dayDate(i).getDay()]}</span><b>${dayDate(i).getDate()}</b></button>`).join('')}</div>`;
 if(!state.days?.length)return h+`<div class="empty"><p>Pasirink parduotuvę ir sudaryk savaitę.</p><button class="primary" data-action="generate">Sudaryti meniu</button></div>`;
 const dd=state.days[state.day];h+=`<div class="section-between"><h2>${dateText(state.day)}</h2><span class="muted">Spausk patiekalą ir matysi gaminimą</span></div><div class="meal-grid">`;
 for(let [slot,label] of [['breakfast','PUSRYČIAI'],['lunch','PIETŪS'],['dinner','VAKARIENĖ']]){let rec=BYID[dd[slot]],left=slot==='lunch'&&state.day>0;h+=`<article class="meal-card"><button class="meal-link" data-action="showRecipe" data-id="${rec.id}"><span class="meal-symbol photo-slot">${recipeImage(rec)}</span><span class="meal-meta"><small>${label} ${left?' · iš vakar dienos':' · '+rec.mins+' min.'}</small><strong>${rec.name}</strong><em>${rec.cuisine}</em></span><span class="go-arrow">↗</span></button><div class="meal-bottom">${left?`<span class="muted small">Mažiau gaminimo: vakarienės likutis</span>`:`<button class="outlined mini" data-action="swap" data-day="${state.day}" data-slot="${slot}">Pakeisti patiekalą</button>`}<button class="text-action" data-action="showRecipe" data-id="${rec.id}">Receptas →</button></div></article>`}
 h+=`</div><div class="hint"><strong>Mažas palengvinimas.</strong> Vakarienei gamink dvi porcijas – kitą dieną turėsi pietus. Jei esi alkana, papildomo maisto valgyti galima; meniu nėra griežtas limitas.</div><div class="action-ribbon"><div><strong>Žinai, ką jau turi?</strong><small>Pažymėk produktus – krepšelis iškart persiskaičiuos.</small></div><button class="outlined" data-tab="pirkiniai">Pirkinių sąrašas →</button></div>`;return h;}
function renderShopping(){let s=summary();let h=head('PIRKINIŲ SĄRAŠAS','Ką pirkti?','Skaičiuojamos visų reikalingų pakuočių kainos, atėmus namuose turimus produktus.',`<button class="outlined" data-action="copy">Kopijuoti sąrašą</button>`);
 h+=`<div class="shop-top"><div><span class="eyebrow">PASIRINKTA PARDUOTUVĖ</span><strong>${state.store==='lidl'?'Lidl':state.store==='iki'?'Iki':'Abi parduotuvės'}</strong></div><div><span class="eyebrow">KREPŠELIS APIE</span><strong>${euro(s.total)}</strong></div></div>${status(s)}<p class="muted explanatory">Pažymėk „Turiu“, jeigu šio produkto namuose pakanka visam planui. „Nupirkta“ žymos išlieka šiame įrenginyje. Kainas galima keisti skirtuke „Kainos“.</p>`;
 let g=[...new Set(s.lines.map(l=>PRODUCTS[l.id].group))];let bought=0,n=0;
 for(let group of g){let lines=s.lines.filter(l=>PRODUCTS[l.id].group===group);h+=`<section class="shop-section"><h2>${group}</h2><div class="shop-list">`;for(let line of lines){let {id,qty,own,packs,cost,pr}=line;let checked=!!state.bought[id];if(!own){n++;if(checked)bought++};h+=`<div class="shop-item ${own?'owned':''} ${checked?'checked':''}"><label class="shop-check"><input type="checkbox" data-action="bought" data-id="${id}" ${checked?'checked':''} ${own?'disabled':''}><span></span></label><div class="shop-item-text"><strong>${escapeHtml(PRODUCTS[id].name)}</strong><small>Reikia ${amountName(id,qty)} · ${own?'turi namuose':packs+' × '+(id==='eggs'?pr.qty+' vnt.':amountName(id,pr.qty))} · ${pr.store==='lidl'?'Lidl':'Iki'}</small>${!pr.verified&&!pr.manual?'<small class="estimate">Orientacinė kaina</small>':''}</div><div class="shop-item-right"><b>${own?'0,00 €':euro(cost)}</b><button class="have ${own?'has':''}" data-action="pantry" data-id="${id}">${own?'✓ Turiu':'Turiu?'}</button></div></div>`}h+='</div></section>'}
 if(s.unpriced.length){let uq=[...new Set(s.unpriced.map(x=>x.recipe+' · '+x.item))];h+=`<section class="setting-card"><h2>Dar neįkainoti ingredientai</h2><p class="muted">Šių internetinių receptų ingredientai nėra susieti su konkrečiomis „Iki“ ar „Lidl“ pakuotėmis. Jie NEĮTRAUKTI į aukščiau nurodytą sumą.</p><div class="unpriced-list">${uq.map(x=>`<div>• ${escapeHtml(x)}</div>`).join('')}</div></section>`;}
 h+=`<div class="shop-footer"><strong>Nupirkta: ${bought} iš ${n}</strong><span>${euro(s.total)} / 15,00 €</span></div>`;if(state.store==='mixed')h+=`<p class="muted">Renkantis abi parduotuves kiekvienas produktas priskiriamas pigesniam tinklui. Kelionės išlaidos neįskaičiuotos.</p>`;return h;}
function chip(v,label,active,data){return `<button class="choice ${active?'selected':''}" ${data} aria-pressed="${active}">${label}</button>`}
function renderKitchen(){let h=head('TAVO PASIRINKIMAI','Kokia šiandien virtuvė?','Pasirink pagal nuotaiką, turimus įrankius ir kiek nori stovėti prie puodų.',`<button class="primary" data-action="generate">Pritaikyti planą ↻</button>`);
 h+=`<section class="setting-card"><div class="setting-head"><div class="step">01</div><div><h2>Kur apsipirksi?</h2><p>Kainos ir pirkinių sąrašas keičiasi pagal parduotuvę.</p></div></div><div class="choices three">${chip('lidl','🛒 Lidl',state.store==='lidl',`data-action="store" data-value="lidl"`)}${chip('iki','🛒 Iki',state.store==='iki',`data-action="store" data-value="iki"`)}${chip('mixed','Abi – pigiausiai',state.store==='mixed',`data-action="store" data-value="mixed"`)}</div><div class="mini-note">Biudžetas vienam žmogui – <b>15 € savaitei.</b> Kainos iš šaltinių ir pažymėti įverčiai; ne tiesioginis kasos API.</div></section>`;
 h+=`<section class="setting-card"><div class="setting-head"><div class="step">02</div><div><h2>Ko šiandien norisi?</h2><p>Gali pasirinkti kelis skonius.</p></div></div><div class="choices">${MOODS.map(([id,n])=>chip(id,n,state.moods.includes(id),`data-action="mood" data-value="${id}"`)).join('')}</div></section>`;
 h+=`<section class="setting-card"><div class="setting-head"><div class="step">03</div><div><h2>Kiek turi energijos gaminti?</h2><p>Gali keisti, kai reikia paprastesnės savaitės.</p></div></div><div class="choices three">${[['0','Beveik jokios'],['1','Truputį'],['2','Noriu gaminti']].map(([val,label])=>chip(val,label,state.energy===Number(val),`data-action="energy" data-value="${val}"`)).join('')}</div></section>`;
 h+=`<section class="setting-card"><div class="setting-head"><div class="step">04</div><div><h2>Kokią įrangą turi?</h2><p>Žymėk tik tai, ką gali naudoti.</p></div></div><div class="choices">${EQUIP.map(([id,n])=>chip(id,n,state.equipment.includes(id),`data-action="equipment" data-value="${id}"`)).join('')}</div></section>`;
 h+=`<section class="setting-card"><div class="setting-head"><div class="step">05</div><div><h2>Kas yra namuose?</h2><p>Pažymėk produktus, kurių turi pakankamai – jų kainos nebus pridedamos.</p></div></div><input id="pantry-search" class="search-field" placeholder="Ieškoti produkto..." value="${escapeHtml(searchText)}" aria-label="Ieškoti turimų produktų"><div id="pantry-list">${pantryChips()}</div></section>`;
 h+=`<div class="action-ribbon"><div><strong>Viskas paruošta?</strong><small>Naujas meniu pritaikys skonius, įrankius ir pažymėtus produktus.</small></div><button class="primary" data-action="generate">Sukurti savaitę →</button></div>`;return h;}
function pantryChips(){const q=searchText.toLocaleLowerCase('lt').trim();return `<div class="pantry-grid">${Object.entries(PRODUCTS).filter(([id,p])=>p.name.toLocaleLowerCase('lt').includes(q)).map(([id,p])=>`<label class="pantry-check"><input type="checkbox" data-action="pantry-input" data-id="${id}" ${state.pantry[id]?'checked':''}><span>${state.pantry[id]?'✓':'+'}</span>${escapeHtml(p.name)}</label>`).join('')}</div>`}
function renderRecipes(){
 const slot=state.catalogCategory||'breakfast';const list=REMOTE[slot]||[];
 const q=searchText.toLocaleLowerCase('lt').trim();
 const filtered=list.filter(r=>r.name.toLocaleLowerCase('lt').includes(q)||r.cuisine.toLocaleLowerCase('lt').includes(q)||r.category.toLocaleLowerCase('lt').includes(q));
 let h=head('RECEPTŲ KNYGA','Atrask savo skonius','Tikri receptai ir jų originalios nuotraukos. Katalogas pildomas tik gavus patikrintus įrašus.');
 h+=`<div class="catalog-intro"><div><strong>${onlineCount()} autentiškų receptų</strong><small>Įvairios pasaulio virtuvės, be kalorijų skaičiavimo.</small></div><span class="catalog-source">TheMealDB · nuotrauka iš to paties recepto</span></div>`;
 h+=`<div class="catalog-tabs">${[['breakfast','Pusryčiai'],['lunch','Pietūs'],['dinner','Vakarienė']].map(([key,title])=>`<button data-action="catalogTab" data-value="${key}" class="${slot===key?'current':''}"><span>${title}</span><b>${REMOTE[key].length}/100</b></button>`).join('')}</div>`;
 h+=`<p class="catalog-message">${escapeHtml(catalogStatus)} ${onlineCount()<300?'<button class="text-action" data-action="reloadCatalog">Bandyti dar kartą →</button>':''}</p>`;
 if(!onlineCount()){return h+`<div class="empty">Norint gauti 300 tikrų receptų su jų nuotraukomis, reikia interneto. Vietinis kainomis įvertintas meniu vis tiek veikia. <button class="outlined" data-action="showCurated">Rodyti 18 patikrintų receptų</button></div><div class="recipe-grid">${R.map(recipeTile).join('')}</div>`}
 h+=`<input id="recipe-search" class="search-field" placeholder="Ieškok patiekalo (originalus pavadinimas)..." value="${escapeHtml(searchText)}"><div id="recipe-results"><div class="catalog-meta">Rodoma ${filtered.length} iš ${list.length}. Pavadinimai ir originalios instrukcijos anglų kalba.</div><div class="recipe-grid">${filtered.map(recipeTile).join('')}</div></div>`;
 return h;
}
function recipeTile(r){return `<button class="recipe-tile" data-action="showRecipe" data-id="${escapeHtml(r.id)}"><span class="dish-emoji photo-slot">${recipeImage(r)}</span><span class="dish-name">${escapeHtml(r.name)}</span><span class="dish-caption">${escapeHtml(r.cuisine)}${r.remote?' · Tikras receptas': ' · Lėkštės adaptacija'}</span><span class="open">Peržiūrėti →</span></button>`}
function renderPrices(){let h=head('KAINŲ DUOMENYS','Parduotuvės ir kainos','Radau kainų šaltinius iš „Iki“, „Lidl“ ir palyginimo svetainių. Kur patikimų kainų neradau, pateikiu aiškiai pažymėtą įvertį.',`<button class="outlined" data-action="resetPrices">Atkurti kainas</button>`);
 h+=`<div class="price-note"><strong>Savaitinis akcijų tikrinimas įjungiamas serverinėje versijoje.</strong> Kas pirmadienį tikrinami „Iki“ ir „Lidl“ vieši pasiūlymai. Jei naujų duomenų nepavyksta patvirtinti, naudojami pažymėti kainų įverčiai. Pavienis HTML failas be serverio automatiškai neatnaujina akcijų.</div>`;
 h+=`<section class="setting-card" id="akcijos"><div class="setting-head"><div class="step">↻</div><div><h2>Savaitės akcijos · leidiniai ir parduotuvių puslapiai</h2><p>Kas pirmadienį automatinis rinkiklis ieško oficialaus IKI PDF, Lidl skaitmeninio leidinio ir prekių pasiūlymų puslapių. Atidarius programėlę, ji atsisiunčia naujausią išsaugotą rezultatą. Krepšelio kainą pakeičia tik aiškiai susieta kaina, pakuotė ir galiojimo data.</p></div></div><div class="offers-controls"><button class="primary" data-action="refreshOffers" ${state.syncRunning?'disabled':''}>${state.syncRunning?'Tikrinama…':(location.hostname.endsWith('github.io')?'↻ Perkrauti paskutines akcijas':'↻ Tikrinti dabar')}</button><span class="sync-time">${state.offersChecked?'Patikrinta: '+escapeHtml(state.offersChecked):'Dar netikrinta'}</span></div><div class="mini-note">${escapeHtml(state.offersStatus||'Laukiama sinchronizavimo')}.</div><div class="store-health">${['iki','lidl'].map(st=>{let info=(state.storesStatus||{})[st]||{};return `<div class="store-pill"><strong>${st==='iki'?'IKI':'Lidl'}</strong><span>${info.state==='gerai'?'Nuskaityta':info.state==='nerasta'?'Nuskaityta, patvirtintų kainų nerasta':info.state==='klaida'?'Nepasiekiamas':'Laukiama'} · ${Number(info.offersFound||0)} pasiūlymų · ${Number(info.pdfRead||0)} PDF · ${Number(info.catalogsRead||0)} katalogų</span>${info.errors?.length?`<small title="${escapeHtml(info.errors.join('; '))}">Yra šaltinio klaidų</small>`:''}</div>`}).join('')}</div><div class="offer-list">${(state.offers||[]).filter(o=>o.validTo&&o.validTo>=today()).slice(0,40).map(o=>`<div class="offer-row"><div><strong>${escapeHtml(o.name||PRODUCTS[o.product]?.name||'Pasiūlymas')}</strong><small>${o.conditions?escapeHtml(o.conditions)+' · ':''}Galioja iki ${escapeHtml(o.validTo)} ${o.unitQty?'· '+amountName(o.product,o.unitQty):'· pakuotės dydis nenustatytas'}</small></div><div class="offer-price"><strong>${euro(o.price)}</strong><small>${o.store==='lidl'?'Lidl':'Iki'}</small>${o.source?.startsWith('https://')?`<a href="${escapeHtml(o.source)}" target="_blank" rel="noopener noreferrer">Šaltinis ↗</a>`:''}</div></div>`).join('')||'<p class="muted">Šiuo metu nėra automatiškai patvirtintų aktyvių akcijų. Patikrink parduotuvių būsenas aukščiau.</p>'}</div><div class="official-links"><a href="https://www.lidl.lt/c/store/svarbiausios-sios-savaites-akcijos/a10023711" target="_blank" rel="noopener">Lidl pasiūlymai ↗</a><a href="https://iki.lt/akcijos/savaites-akcijos/" target="_blank" rel="noopener">IKI pasiūlymai ↗</a></div><p class="mini-note">Renkama iš viešų oficialių PDF, leidinių ir akcijų puslapių – be parduotuvių API. Vaizdinių PDF ar neįskaitomų kainų automatiškai neįkainojame. Individualūs lojalumo kuponai neimportuojami.</p></section>`;

 h+=`<div class="price-guide"><span class="dot verified"></span> Užfiksuota šaltinyje (data nurodyta) <span class="dot estimated"></span> Įvertis</div><div class="price-table-wrap"><table class="price-table"><thead><tr><th>Produktas</th><th>Lidl pakuotė</th><th>Iki pakuotė</th></tr></thead><tbody>`;
if((state.offers||[]).length){let dealKeys=new Set(state.offers.filter(o=>!o.validTo||o.validTo>=today()).map(o=>o.product));let recipes=R.filter(r=>Object.keys(r.ingredients).some(k=>dealKeys.has(k))).sort((a,b)=>Object.keys(b.ingredients).filter(k=>dealKeys.has(k)).length-Object.keys(a.ingredients).filter(k=>dealKeys.has(k)).length).slice(0,8);h+=`<section class="setting-card"><h2>Ką gaminti iš šios savaitės akcijų?</h2><p class="muted">Siūlomi receptai pagal išsaugotus akcijų produktus. Savaitės biudžetą patikrink pirkinių sąraše.</p><div class="recipe-grid">${recipes.map(r=>`<button class="recipe-tile" data-action="showRecipe" data-id="${r.id}"><span class="dish-emoji photo-slot">${recipeImage(r)}</span><strong class="dish-name">${escapeHtml(r.name)}</strong><small class="dish-caption">${r.mins} min.</small><span class="open">Receptas →</span></button>`).join('')}</div></section>`;}
for(let [id,p] of Object.entries(PRODUCTS)){let cells=['lidl','iki'].map(st=>{let x=priceRecord(id,st);let key=st+'-'+id;let unit=x.qty===10&&id==='eggs'?'10 vnt.':amountName(id,x.qty);return `<div class="price-input"><input type="number" min="0" step="0.01" data-action="price" data-key="${key}" value="${x.price.toFixed(2)}" aria-label="${p.name}, ${st==='lidl'?'Lidl':'Iki'} kaina"><span>€</span></div><div class="price-small">${unit} · ${x.manual?'Tavo kaina':x.verified?'<span class="dot verified"></span> patikrinta '+x.date:'<span class="dot estimated"></span> įvertis'}</div>${x.src&&x.verified&&!x.manual?`<a target="_blank" rel="noopener" href="${SOURCES[x.src].url}">Šaltinis ↗</a>`:''}`}).map(x=>`<td>${x}</td>`).join('');h+=`<tr><th>${escapeHtml(p.name)}</th>${cells}</tr>`}
 h+=`</tbody></table></div>`;
 h+=`<section class="sources"><h2>Pagrindiniai naudoti šaltiniai</h2>${Object.entries(SOURCES).map(([k,s])=>`<a href="${s.url}" target="_blank" rel="noopener">${escapeHtml(s.label)} ↗</a>`).join('')}</section>`;return h;}
function modal(title,content,foot=''){document.getElementById('overlay').innerHTML=`<div class="overlay" data-action="dismiss"><section class="dialog" role="dialog" aria-modal="true"><div class="dialog-head"><h2>${escapeHtml(title)}</h2><button class="icon-close" data-action="close" aria-label="Uždaryti">✕</button></div><div class="dialog-body">${content}</div>${foot?`<div class="dialog-foot">${foot}</div>`:''}</section></div>`;document.body.style.overflow='hidden';hydrateImages();}
function hideModal(){document.getElementById('overlay').innerHTML='';document.body.style.overflow='';}
function showRecipe(id){let r=BYID[id];if(!r)return;
 if(r.remote){
  const safeLink=/^https:\/\//.test(r.sourceUrl||'')?r.sourceUrl:'https://www.themealdb.com/meal/'+r.sourceId;
  const paras=r.rawInstructions.split(/\n{2,}|\r?\n/).map(x=>x.trim()).filter(Boolean);
  const stepText=paras.length>1?paras:[r.rawInstructions];
  const body=`<div class="recipe-banner full-photo">${recipeImage(r)}<div class="recipe-details"><div>${escapeHtml(r.cuisine)} · ${escapeHtml(r.category)}</div><p>Šis patiekalas paimtas iš tikro TheMealDB recepto. Nuotrauka susieta su tuo pačiu originaliu įrašu.</p><a class="recipe-origin" target="_blank" rel="noopener noreferrer" href="${escapeHtml(safeLink)}">Atidaryti originalų receptą ↗</a></div></div><p class="muted">Originali gaminimo eiga pateikta anglų kalba, kad neliktų netikslaus automatinio vertimo. Kai kuriems ingredientams neturime patvirtintos parduotuvės kainos.</p><h3>Ingredientai (originalo kiekiai)</h3>${r.details.map(x=>`<div class="ingredient"><span>${escapeHtml(x.ingredient)}</span><b>${escapeHtml(x.measure||'pagal skonį')}</b></div>`).join('')}<h3>Gaminimas (originalo instrukcija)</h3><div class="authentic-steps">${stepText.map(x=>`<p>${escapeHtml(x)}</p>`).join('')}</div><div class="hint">Pasirinkus šį receptą savaitės planui, jo nepaskaičiuotų ingredientų kaina bus atskirai pažymėta pirkinių sąraše. 15 € biudžetas nebus pateiktas kaip užtikrintas.</div>`;
  return modal(r.name,body,`<button class="outlined" data-action="close">Uždaryti</button><button class="primary" data-action="assignRecipe" data-id="${r.id}">Įtraukti į savaitę</button>`);
 }
let assigned=state.days.some((d,j)=>j>0?d.dinner===id||d.breakfast===id||d.lunch===id:d.breakfast===id||d.lunch===id||d.dinner===id);let body=`<div class="recipe-banner full-photo">${recipeImage(r)}<div class="recipe-details"><div>${r.cuisine}</div><strong>${r.mins} min. · ${r.type==='breakfast'?'pusryčiai':'pagrindinis patiekalas'}</strong><p>${escapeHtml(r.description)}</p><a class="recipe-origin" href="https://www.themealdb.com/meal/${r.sourceId}" target="_blank" rel="noopener noreferrer">Originalas: ${escapeHtml(r.sourceName)} ↗</a></div></div><p class="muted">Lėkštės pritaikyta recepto versija; originalo ingredientai ir nuotrauka gali nežymiai skirtis. Ingredientai vienai porcijai. Jei nori ar reikia daugiau, porciją gali padidinti.</p><h3>Ingredientai</h3>${Object.entries(r.ingredients).map(([k,v])=>`<div class="ingredient"><span>${PRODUCTS[k].name}</span><b>${amountName(k,v)}</b></div>`).join('')}<h3>Gaminimas</h3><ol class="steps">${r.steps.map((t,i)=>`<li><strong>${["Paruošk ingredientus","Pradėk gaminti","Sujunk skonius","Užbaik patiekalą","Patikrink ir patiek","Patiekimas"][i]||"Užbaik"}</strong><p>${escapeHtml(t)}</p></li>`).join('')}</ol>${assigned?'<div class="hint">Jei šį patiekalą turi vakarienei, gamink dvi porcijas – dalį išsaugok rytojaus pietums.</div>':''}`;
 modal(r.name,body,`<button class="primary" data-action="close">Aišku</button>`);}
function assignRecipe(id){
 const r=BYID[id];if(!r)return;
 const slot=r.type==='breakfast'?'breakfast':r.type==='lunch'?'lunch':'dinner';
 const labels={breakfast:'pusryčiams',lunch:'pietums',dinner:'vakarienei'};
 const body=`<p class="muted">Pasirink, kurią dieną gaminsi „${escapeHtml(r.name)}“ ${labels[slot]}. Jei ingredientų kainos nepatikrintos, krepšelyje bus matomas įspėjimas.</p><div class="assign-days">${Array.from({length:7},(_,i)=>`<button class="choice" data-action="assignDay" data-id="${escapeHtml(id)}" data-slot="${slot}" data-day="${i}">${dateText(i)}</button>`).join('')}</div>`;
 modal('Įtraukti į savaitę',body,`<button class="outlined" data-action="close">Atšaukti</button>`);
}
function assignDay(id,day,slot){
 const r=BYID[id];if(!r)return;
 if(r.remote){state.remotePicked=state.remotePicked||{};state.remotePicked[id]=r;}
 const next=clone(state.days);next[day][slot]=id;
 if(slot==='dinner'&&day<6)next[day+1].lunch=id;
 state.days=next;state.day=day;state.bought={};save();hideModal();nav('savaite');
 message(r.remote?'Įtraukta. Pirkinių sąraše yra neįkainotų ingredientų.':'Patiekalas įtrauktas.');
}
function swap(day,slot){let list=[...allowedR(slot==='breakfast'?'breakfast':'main'),...(REMOTE[slot]||[])];let body=`<p class="muted">Pakeitus patiekalą krepšelis bus perskaičiuotas. Jei pakeisi vakarienę, kitos dienos pietūs irgi pasikeis.</p><div class="swap-grid">${list.map(r=>`<button data-action="choose" data-day="${day}" data-slot="${slot}" data-id="${r.id}"><span>${r.emoji}</span><div><strong>${r.name}</strong><small>${r.cuisine} · ${r.mins} min.</small></div><span>→</span></button>`).join('')}</div>`;modal('Pakeisti patiekalą',body)}
function choose(day,slot,id){let next=clone(state.days);next[day][slot]=id;if(slot==='dinner'&&day<6)next[day+1].lunch=id;const sum=summary(next);const newCost=sum.total;if(sum.unpriced.length){return assignDay(id,day,slot)}if(newCost>15){modal('Viršytas biudžetas',`<p>Šis pakeitimas padidintų savaitės krepšelį iki <b>${euro(newCost)}</b>. Galima rinktis kitą patiekalą arba pažymėti, ką jau turi namuose.</p>`,`<button class="outlined" data-action="swap" data-day="${day}" data-slot="${slot}">Rinktis kitą</button><button class="primary" data-action="forceChoose" data-day="${day}" data-slot="${slot}" data-id="${id}">Vis tiek pasirinkti</button>`);return;}state.days=next;state.bought={};save();hideModal();render();message('Patiekalas pakeistas');}
function copyList(){let x=summary(),tx=`LĖKŠTĖ · SAVAITĖS PIRKINIAI (${state.store.toUpperCase()})\n\n`+x.lines.filter(it=>!it.own).map(l=>`☐ ${PRODUCTS[l.id].name} – ${l.packs} pak. (${euro(l.cost)}; ${l.pr.store==='lidl'?'Lidl':'Iki'})`).join('\n')+`\n\nIš viso: ${euro(x.total)} (įvertis).\nKainos gali skirtis.`;if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(tx).then(()=>message('Sąrašas nukopijuotas')).catch(()=>showCopy(tx))}else showCopy(tx)}
function showCopy(tx){modal('Pirkinių sąrašas',`<textarea class="copy-area" readonly>${escapeHtml(tx)}</textarea>`)}
function message(text){const el=document.querySelector('#toast');el.textContent=text;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),2700)}
function toggleArr(k,id){state[k]=state[k].includes(id)?state[k].filter(i=>i!==id):[...state[k],id];save();render()}
let offersPoll=null,offersFetching=false;
function applyOffers(data){
  if(!Array.isArray(data.offers))throw Error('Blogas atsakymo formatas');
  state.offers=data.offers.filter(o=>o.verified===true&&['lidl','iki'].includes(o.store)&&Number.isFinite(+o.price)&&+o.price>0&&o.validFrom&&o.validTo&&o.validFrom<=today()&&o.validTo>=today()).map(o=>({...o,price:+o.price}));
  state.offersChecked=data.checked||'';state.storesStatus=data.stores||{};
  state.syncRunning=!!data.running;state.offersStatus=data.status||'Duomenys gauti';save();render();
}
async function readOffers(){
  if(location.protocol==='file:')return;
  if(offersFetching)return;
  offersFetching=true;
  try{
    let answer=null;
    try{let response=await fetch('./api/offers',{cache:'no-store',signal:AbortSignal.timeout(12000)});if(response.ok){let d=await response.json();if(d.version===4&&Array.isArray(d.offers))answer=d;}}catch(e){}
    if(!answer){let response=await fetch('./offers.json',{cache:'no-store',signal:AbortSignal.timeout(12000)});if(!response.ok)throw Error('Negauti failo duomenys');answer=await response.json();}
    applyOffers(answer);
    if(answer.running){if(offersPoll)clearTimeout(offersPoll);offersPoll=setTimeout(readOffers,5500);}
  }catch(e){state.offersStatus='Duomenys nepasiekiami ('+e.message+'). Ankstesnės akcijos nebetaikomos pasibaigus jų galiojimui.';save();render();}
  finally{offersFetching=false;}
}
async function refreshOffers(){
  if(location.protocol==='file:'){state.offersStatus='Šiame HTML faile nėra serverio. Automatiniai leidiniai pasiekiami tik paskelbtame puslapyje.';save();render();return;}
  if(location.hostname.endsWith('github.io')){
   state.offersStatus='Atsisiunčiami paskutiniai paskelbti duomenys. Naują leidinį GitHub tikrina pirmadieniais.';save();render();
   await readOffers();return;
  }
  state.syncRunning=true;state.offersStatus='Užsakytas naujas patikrinimas…';save();render();
  try{
    const response=await fetch('./api/sync',{method:'POST',cache:'no-store',signal:AbortSignal.timeout(12000)});
    if(response.ok){let data=await response.json();applyOffers(data);setTimeout(readOffers,1000);message(data.started?'Akcijų atnaujinimas paleistas':'Akcijų tikrinimas jau vyksta');return;}
  }catch(e){}
  state.syncRunning=false;state.offersStatus='Statiniame puslapyje rankinis tikrinimas nepaleidžiamas; automatinį darbą vykdo GitHub Actions. Bandau gauti paskutinius duomenis.';save();render();readOffers();
}
function click(e){let btn=e.target.closest('[data-tab],[data-action]');if(!btn)return;let a=btn.dataset.action;let id=btn.dataset.id;if(btn.dataset.tab){nav(btn.dataset.tab);return}switch(a){case 'refreshOffers':refreshOffers();break;case 'catalogTab':state.catalogCategory=btn.dataset.value;searchText='';save();render();break;case 'reloadCatalog':loadCatalog();message('Katalogas atnaujinamas');break;case 'assignRecipe':assignRecipe(id);break;case 'assignDay':assignDay(id,+btn.dataset.day,btn.dataset.slot);break;case 'showCurated':modal('Vietiniai receptai',`<div class="recipe-grid">${R.map(recipeTile).join('')}</div>`);break;case 'generate':hideModal();generate();nav('savaite');break;case 'day':state.day=+btn.dataset.day;save();render();break;case 'store':state.store=btn.dataset.value;save();render();break;case 'mood':toggleArr('moods',btn.dataset.value);break;case 'energy':state.energy=+btn.dataset.value;save();render();break;case 'equipment':toggleArr('equipment',btn.dataset.value);break;case 'pantry':state.pantry[id]=!state.pantry[id];state.bought[id]=false;save();render();break;case 'showRecipe':showRecipe(id);break;case 'swap':hideModal();swap(+btn.dataset.day,btn.dataset.slot);break;case 'choose':choose(+btn.dataset.day,btn.dataset.slot,id);break;case 'forceChoose':{let day=+btn.dataset.day,slot=btn.dataset.slot;state.days[day][slot]=id;if(slot==='dinner'&&day<6)state.days[day+1].lunch=id;state.bought={};save();hideModal();render();message('Pakeista. Suma viršija biudžetą.');break}case 'close':hideModal();break;case 'dismiss':if(e.target===btn)hideModal();break;case 'copy':copyList();break;case 'resetPrices':if(confirm('Atkurti mūsų kainų įverčius?')){state.overrides={};save();render()}break;}}
document.addEventListener('click',click);
document.addEventListener('change',ev=>{let el=ev.target;if(el.dataset.action==='pantry-input'){state.pantry[el.dataset.id]=el.checked;state.bought[el.dataset.id]=false;save();render();return}if(el.dataset.action==='bought'){state.bought[el.dataset.id]=el.checked;save();return}if(el.dataset.action==='price'){let value=el.value.trim().replace(',','.');if(!value||!Number.isFinite(Number(value))||Number(value)<0){delete state.overrides[el.dataset.key]}else{state.overrides[el.dataset.key]=Number(value)}save();render();return}});
document.addEventListener('input',ev=>{let el=ev.target;if(el.id==='pantry-search'){searchText=el.value;const box=document.querySelector('#pantry-list');if(box)box.innerHTML=pantryChips();}if(el.id==='recipe-search'){searchText=el.value;let q=searchText.toLocaleLowerCase('lt').trim(),all=REMOTE[state.catalogCategory]||[];let found=all.filter(r=>r.name.toLocaleLowerCase('lt').includes(q)||r.cuisine.toLocaleLowerCase('lt').includes(q)||r.category.toLocaleLowerCase('lt').includes(q));document.querySelector('#recipe-results').innerHTML=`<div class="catalog-meta">Rodoma ${found.length} iš ${all.length}</div><div class="recipe-grid">${found.map(recipeTile).join('')}</div>`;hydrateImages();}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')hideModal()});
document.getElementById('brand').addEventListener('click',()=>nav('savaite'));
if(!state.days?.length||state.days.length!==7)generate();render();loadExactPhotos();loadCatalog();
if(location.protocol!=='file:'){readOffers();setInterval(readOffers,15*60*1000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)readOffers()});}
if(location.protocol==='https:'&&'serviceWorker'in navigator)navigator.serviceWorker.register('./service-worker.js').catch(()=>{});
// Įdiegimo mygtukas rodomas tik tada, kai Android naršyklė siūlo PWA diegimą.
let pwaInstallEvent=null;
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();pwaInstallEvent=event;let b=document.getElementById('install-btn');if(b)b.hidden=false;});
document.getElementById('install-btn')?.addEventListener('click',async()=>{if(!pwaInstallEvent)return;const event=pwaInstallEvent;pwaInstallEvent=null;await event.prompt();document.getElementById('install-btn').hidden=true;});
window.addEventListener('appinstalled',()=>{let b=document.getElementById('install-btn');if(b)b.hidden=true;});
window.__LEKSTE_TEST__={summary,generate,products:PRODUCTS,recipes:R,state,feasible,selectedPrice,REMOTE,buildCatalog,normalizeMeal,onlineCount};
})();
