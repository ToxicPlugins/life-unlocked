// Nederlandse teksten van gebeurtenissen. Structuur per id: t (titel), d (omschrijving), c (keuzes: l = label, r = resultaat per uitkomst).
// Beschikbare plaatshouders: {name} {mother} {father} {sibling} {friend} {partner} {newfriend} {newpartner}
const X = (t, d, c) => ({ t, d, c: c.map(([l, ...r]) => ({ l, r })) });

export const events = {
  first_word: X('Je eerste woord', 'Je opent je mond en iedereen houdt de adem in. Wat wordt het eerste woord?', [
    ['"Mama!"', '{mother} smelt. Iedereen filmt. Jij vindt het wel best.'],
    ['"Papa!"', '{father} huilt van geluk en belt de hele familie.'],
    ['"Belastingaangifte!"', 'Niemand weet waar je het vandaan hebt. Je ouders zijn ongerust, maar ook een beetje onder de indruk.'],
  ]),
  first_steps: X('Eerste stapjes', 'De woonkamer ligt voor je als een onontgonnen continent.', [
    ['Loop voorzichtig naar de bank', 'Je haalt de overkant zonder kleerscheuren. Applaus!', 'Halverwege geeft de vloer toch de voorkeur aan je neus. Au.'],
    ['Kruip liever verder', 'Kruipen werkt prima. Waarom haast maken?'],
    ['Ren meteen naar de trap', 'Je bent snel en trots, en de trap is sneller dan je dacht.', 'Je rolt zeker twee treden naar beneden. Er wordt hard gehuild.'],
  ]),
  toddler_tantrum: X('Driftbui in de supermarkt', 'Bij de kassa staat een muur van snoep. {mother} zegt nee.', [
    ['Ga schreeuwend op de grond liggen', 'De hele winkel kijkt. {mother} wil door de grond zakken. Jij krijgt je zin niet, maar het was wel een optreden.'],
    ['Zit stilletjes te mokken', 'Je laat je ouders in de waan van je volwassenheid. {mother} koopt later een appel voor je.'],
    ['Pak ongemerkt een snoepreep', 'Je smikkelt eruit. De kassière kijkt de andere kant op.', 'Je wordt betrapt met chocola op je kin. Schaamte (bij je ouders).'],
  ]),
  imaginary_friend: X('Een onzichtbare vriend', 'Je praat al dagen met "meneer Pluisje", die niemand anders kan zien.', [
    ['Nodig hem uit voor thee', 'Meneer Pluisje blijkt een uitstekend gesprekspartner.'],
    ['Negeer hem', 'Meneer Pluisje verdwijnt stilletjes. Je voelt je een beetje schuldig.'],
    ['Geef hem een baan als manager van je speelgoed', 'Meneer Pluisje voert strenge functioneringsgesprekken met je knuffels. Je leert er verrassend veel van.'],
  ]),
  baby_cold: X('Snotneus', 'Je hebt een flinke verkoudheid en een oorontsteking die ouders slapeloze nachten bezorgt.', [
    ['Laat je verzorgen', 'Met veel knuffels en druppels ben je snel weer de oude.', 'De ontsteking blijkt hardnekkig. Het duurt weken voor je beter bent.'],
    ['Zet je schrap en vecht', 'Je weerstand wordt sterker van de ziekte.', 'Tja, "gewoon doorzetten" werkt niet bij een baby. Je wordt flink ziek.'],
  ]),
  pet_goldfish: X('Een goudvis', 'Je krijgt een goudvis. Hij heeft nog geen naam.', [
    ['Noem hem Kees', 'Kees is de beste vis die er is.'],
    ['Noem hem "De Belastingdienst"', 'Elke keer dat je zegt "ik moet De Belastingdienst voeren" kijken volwassenen vreemd op. Heerlijk.'],
    ['Spoel hem door het toilet "om te kijken waar hij heen gaat"', 'Het was een leerzame ervaring, behalve voor de vis. Je ouders zijn niet blij.'],
  ]),

  school_bully: X('Een pestkop in de klas', 'Een grotere jongen heeft je lunch afgepakt en lacht erbij.', [
    ['Vertel het aan de juf', 'De juf pakt het serieus aan. Opgelucht!', 'De juf zegt: "Los het zelf maar op." Dat helpt niet.'],
    ['Sla terug', 'Hij schrikt en laat je met rust. Je hart bonst nog uren.', 'Dat liep slecht af. Een blauwe plek en een time-out.'],
    ['Maak er een grap van', 'De hele klas lacht mét jou. De pestkop kan niks meer zeggen. Je maakt zelfs een nieuwe vriend: {newfriend}.', 'De grap valt plat. Stilte. En dan, gelach, maar niet om de goede reden.'],
  ]),
  lost_tooth: X('Een tand kwijt', 'Je eerste melktand ligt in je hand. De tandenfee wacht.', [
    ['Leg hem onder je kussen', 'De tandenfee betaalt netjes. Er ligt € 5 onder je kussen.'],
    ['Verkoop hem aan een klasgenoot', 'Je verkoopt hem als "dinosaurustand" voor € 12.', 'Niemand trapt erin. Je zit met een kleine tand.'],
    ['Bewaar hem voor de wetenschap', 'Je legt een tandencollectie aan. Je ouders vinden het raar maar interessant.'],
  ]),
  lemonade_stand: X('Limonadekraampje', 'Het is zonnig. Je ziet een kans.', [
    ['Verkoop gewone limonade', 'De buurt koopt massaal. Je verdient € 25!', 'Het regent na een uur en niemand komt. Je verliest wat inkoop.'],
    ['Voeg een "geheim ingrediënt" (peper) toe', 'De buurt is gek op de pikante limonade. Je wordt een lokale legende!', 'De buurt is niet gek op pikante limonade. Je moet het kraam sluiten.'],
    ['Liever lekker binnen spelen', 'Binnen is het ook best fijn.'],
  ]),
  science_fair: X('Wetenschapsbeurs', 'Je klas doet mee aan de wetenschapsbeurs. Wat ga je maken?', [
    ['Een vulkaan van papier-maché', 'Een klassieker, en het werkt. Mooi cijfer!', 'De vulkaan stort in elkaar. De jury is mild.'],
    ['Een werkende raket', 'De raket vliegt écht, drie meter. De jury is onder de indruk!', 'De raket vliegt de verkeerde kant op. Brandplek op de gymzaalvloer, en {mother} moet komen praten.'],
    ['Het project van een oudere broer overnemen', 'Niemand merkt iets. Een goed cijfer, maar een raar gevoel.', 'De jury stelt een vraag. Je kunt niets antwoorden. Oeps.'],
  ]),
  school_play: X('De schoolmusical', 'De leraar zoekt acteurs voor de schoolmusical.', [
    ['Ga voor de hoofdrol', 'Je speelt de sterren van de hemel. Het publiek staat op!', 'Je vergeet je tekst midden in de scène. Gegniffel in de zaal.'],
    ['Speel een boom', 'Je bent de meest stabiele boom van de hele voorstelling.'],
    ['Werk achter de schermen', 'Je ontdekt dat techniek en decorbouw best leuk zijn.'],
  ]),
  treehouse: X('Een boomhut bouwen', 'Er staat een prachtige boom in de achtertuin. Bouwtijd!', [
    ['Bouw hem zelf', 'Je boomhut staat! Je voelt je een architect.', 'Een plank breekt. Je valt naar beneden en schaaft je knie.'],
    ['Vraag je vader of moeder om hulp', 'Samen bouwen is gezellig, en de hut is zelfs waterdicht.'],
    ['Laat het maar zitten', 'Je zit liever op de bank.'],
  ]),
  sleepover: X('Logeerpartij', '{friend} vraagt of je komt logeren.', [
    ['Ga logeren', 'Jullie blijven tot 3 uur wakker en eten alle chips. Een geweldige nacht!', 'Midden in de nacht krijg je heimwee. Je belt naar huis. Een beetje pijnlijk.'],
    ['Zeg af', '{friend} baalt een beetje.'],
  ]),
  cheat_test: X('Spiekbriefje', 'Morgen is er een toets en je hebt niet geleerd.', [
    ['Maak een spiekbriefje', 'Niemand ziet het. Een dikke voldoende, met een rare nasmaak.', 'De leraar vindt het briefje. Een onvoldoende en een gesprek met je ouders.'],
    ['Leer er echt voor', 'Je zit tot laat te leren. Het cijfer is netjes.'],
    ['Doe alsof je ziek bent', 'Je blijft thuis en rust lekker. De toets komt later wel.'],
  ]),
  piano_lessons: X('Pianoles', 'Je ouders vragen of je een instrument wilt leren.', [
    ['Ja, pianoles!', 'Je vingers vinden de toetsen en de leraar is trots.', 'Oefenen is saai. Na twee maanden wil je al niet meer.'],
    ['Nee, dank je', 'Dan maar geen muziek. Op naar de volgende hobby.'],
    ['Ik wil drummen!', 'Je ouders zijn heel blij met je enthousiasme. Echt. Je ouders zijn heel blij.'],
  ]),
  lost_in_mall: X('Verdwaald in het winkelcentrum', 'Je kijkt even naar de etalage en ineens is je ouder weg.', [
    ['Vraag een medewerker om hulp', 'Netjes! Via de omroep word je teruggebracht.'],
    ['Blijf staan waar je staat', 'Na tien angstige minuten word je gevonden. {mother} drukt je stevig tegen zich aan.'],
    ['Ga op avontuur met de roltrap', 'Je rijdt vijf keer op en neer. Het is fantastisch.', 'Je struikelt op de roltrap. Schaafwonden.'],
  ]),
  hamster_weekend: X('De klashamster', 'Het is jouw beurt om de klashamster mee naar huis te nemen.', [
    ['Zorg er goed voor', 'De hamster vindt jouw huis geweldig. Een geslaagd weekend.', 'De hamster ontsnapt en wordt pas na twee dagen onder de koelkast gevonden. Paniek!'],
    ['Neem hem mee naar school om te showen', 'Je bent de held van het schoolplein en maakt een nieuwe vriend: {newfriend}.', 'De hamster knaagt een gat in je tas. De juf is niet blij.'],
  ]),
  swim_diploma: X('Zwemdiploma', 'Het is tijd voor je zwemdiploma.', [
    ['Train hard', 'Je slaagt met vlag en wimpel!'],
    ['Zwem gewoon voor de lol', 'Je gaat spelen in plaats van oefenen. Het diploma moet nog even wachten.'],
  ]),
  sibling_fight: X('Ruzie met {sibling}', 'Je en {sibling} maken ruzie over wie de afstandsbediening mag hebben.', [
    ['Vecht erom', 'Het eindigt in een kussengevecht. Jullie blijven even boos.', 'Er komt een bloedneus bij kijken. Beide ouders zijn kwaad.'],
    ['Maak het goed', 'Jullie lachen erom. De band is sterker dan ooit.'],
    ['Ga naar je ouders klagen', 'Jij krijgt je zin, maar {sibling} vindt je een verklikker.'],
  ]),
  candy_money: X('Zakgeld besteden', 'Je hebt wat zakgeld. Waar geef je het aan uit?', [
    ['Snoep!', 'Je maakt jezelf even kapot aan suiker. Heerlijk, maar je buik rommelt.'],
    ['Sparen', 'Je stopt het in je spaarpot. Verstandig.'],
    ['Plakplaatjes', 'Je ruilt met klasgenoten en leert onderhandelen.'],
  ]),

  first_crush: X('Een eerste verliefdheid', 'Je kunt je ogen niet afhouden van iemand uit je klas.', [
    ['Vertel het eerlijk', 'Die persoon voelt hetzelfde! Jullie krijgen iets met elkaar: {newpartner}.', 'Je wordt zacht afgewezen. Het doet pijn.'],
    ['Schrijf een anoniem briefje', 'Het briefje werkt. {newpartner} komt naar je toe.', 'Het briefje wordt hardop voorgelezen in de klas. Aaaargh.'],
    ['Houd het geheim', 'Je zucht een hele zomer lang in stilte.'],
  ]),
  party_invite: X('Feestje', 'Iedereen gaat naar het feest van het jaar. Jij ook?', [
    ['Ga feesten', 'Jullie dansen tot middernacht en je leert nieuwe mensen kennen, zoals {newfriend}.', 'Er is te veel drank en te weinig verstand. Je voelt je de volgende dag beroerd.'],
    ['Blijf thuis', 'De volgende dag zie je foto\'s. Je mist het een beetje.'],
    ['Ga, maar blijf bij de cola', 'Je bent de enige die zich alles herinnert. Gezellig!', 'Het is toch behoorlijk saai als je nuchter bent.'],
  ]),
  peer_smoking: X('Groepsdruk', 'Een paar klasgenoten bieden je een sigaret aan achter de fietsenstalling.', [
    ['Probeer een trekje', 'Het smaakt niet, maar je hoort er even bij.', 'Je hoest je longen uit je lijf. Waarom ook alweer?'],
    ['Weiger', 'Je loopt gewoon door. Respect.'],
    ['Houd een preek over longkanker', 'De groep luistert verrassend serieus. Een van hen bedankt je later.', 'Ze lachen je uit. Je valt een beetje buiten de groep.'],
  ]),
  driving_lesson: X('Rijlessen', 'Je wordt bijna 18. Tijd voor een rijbewijs?', [
    ['Neem rijles (€ 500)', 'Eerste keer geslaagd! Je hebt je rijbewijs.', 'Je zakt. Een herexamen kost extra, € 150.'],
    ['Nog niet', 'Je laat het zitten. Fietsen is ook prima.'],
    ['Oefen op de parkeerplaats met je ouders', 'Je ouders oefenen met je en je haalt je rijbewijs door goede begeleiding.', 'Je rijdt tegen een paaltje. Je ouders zijn stil.'],
  ]),
  viral_video: X('Viral!', 'Je hebt een filmpje gemaakt. Zet je het online?', [
    ['Post het', 'Het gaat viral! Duizenden views en een kleine betaling.', 'Een paar likes. Niemand reageert echt.', 'Het wordt online uitgelachen. Au.'],
    ['Houd het voor jezelf', 'Veilig is ook goed.'],
    ['Fake het: doe alsof het echt is', 'Mensen trappen erin en je verdient wat.', 'Je wordt ontmaskerd. Peinlijk, en je vrienden schamen zich ook.'],
  ]),
  phone_ban: X('Telefoonverbod', 'De school verbiedt telefoons in de les.', [
    ['Gehoorzaam', 'Je bent aandachtiger in de les. Wel saai.'],
    ['Smokkel je telefoon mee', 'Niemand merkt het. Je speelt op de wc.', 'Je wordt betrapt. Telefoon ingenomen voor een maand.'],
    ['Organiseer een protest', 'Je wekt de aandacht en een nieuw vriendje: {newfriend}.', 'Het protest loopt uit op niks. Behalve een briefje naar huis.'],
  ]),
  acne: X('Puistjes', 'Midden in je gezicht verschijnt een enorme puist.', [
    ['Ga naar de huisarts', 'De zalf werkt wonderen.'],
    ['Knijp hem uit', 'Het gaat goed.', 'Nu is het erger. En er blijft een litteken.'],
    ['Accepteer het gewoon', 'Het geeft karakter.'],
  ]),
  growth_spurt: X('Groeistuip', 'Je groeit zo snel dat je broeken niet meer passen.', [
    ['Eet alles wat je ziet', 'Je schiet de lucht in en ziet er volwassener uit.'],
    ['Ga basketballen', 'Je nieuwe lengte komt goed van pas op het veld.'],
  ]),
  garage_band: X('De band', 'Je vrienden willen een band beginnen. Jij zou de zanger zijn.', [
    ['Start de band (€ 80 voor spullen)', 'Jullie spelen op een schoolfeest en worden betaald! Nieuwe vriend: {newfriend}.', 'Het klinkt vreselijk. Je vader moet vaker oordopjes in doen.'],
    ['Liever niet', 'De band gaat door zonder jou. Je ziet ze later op een podium. Ach.'],
    ['Speel solo op accordeon', 'De zaal vindt het geweldig, op een vreemde manier.', 'Je krijgt de bijnaam "Accordeon-Ab". Niet erg stoer.'],
  ]),
  parents_divorce: X('Ouders gaan scheiden', 'Je ouders vertellen dat ze uit elkaar gaan.', [
    ['Blijf bij {mother}', 'Het huis wordt stil. Je mist {father}.'],
    ['Ga bij {father} wonen', 'Een nieuwe omgeving. Je mist {mother}.'],
    ['Probeer ze te laten bijpraten', 'Verrassend genoeg slagen jullie erin! Jullie gaan het opnieuw proberen.', 'Ze luisteren niet en de scheiding gaat door. Het doet pijn.'],
  ]),
  prank_teacher: X('Een streek', 'Je hebt een briljant idee voor een grap op je leraar.', [
    ['Voer de grap uit', 'De hele klas ligt dubbel en je maakt vrienden. Zoals {newfriend}.', 'De leraar ziet je. Nablijven en een brief naar huis.'],
    ['Doe het niet', 'Je beheerst je. Heel volwassen.'],
    ['Laat een vriend het doen', 'Je vriend doet het en jullie lachen allebei.', 'Je vriend neemt de schuld, maar vergeet niet wie het idee had.'],
  ]),
  exam_stress: X('Examenstress', 'De eindexamens komen eraan. Je hoofd zit vol.', [
    ['Studeer door tot diep in de nacht', 'Je weet alles, maar je bent uitgeput.'],
    ['Neem een pauze', 'Een middag in het park doet wonderen.'],
    ['Mediteer met de kat', 'De kat helpt echt. Je cijfers gaan omhoog.', 'De kat slaapt. Jij ook, dus je leert niks.'],
  ]),
  bike_theft: X('Fiets gestolen', 'Je fiets is weg. Alleen het slot ligt er nog.', [
    ['Jaag op de dief', 'Je haalt hem in en krijgt je fiets terug!', 'Je rent kilometers en verliest hem uit het oog.'],
    ['Koop een tweedehands fiets (€ 60)', 'Een prima fiets, een beetje piepend.'],
    ['Loop voortaan', 'Je benen worden sterker, je humeur niet.'],
  ]),
  school_trip: X('Schoolreis', 'De school organiseert een reis naar het buitenland.', [
    ['Ga mee (€ 150)', 'Je maakt de tijd van je leven mee en vindt {newfriend}.', 'Je wordt ziek in de bus. De hele reis is zuur.'],
    ['Blijf thuis', 'De foto\'s zien er geweldig uit. Jammer.'],
  ]),
  dye_hair: X('Haar verven', 'Je wilt iets nieuws met je haar. Blauw misschien?', [
    ['Verf het blauw (€ 20)', 'Je ziet er geweldig uit!', 'Het wordt groen. Je loopt twee weken met een pet.'],
    ['Liever niet', 'Natuurlijk blijft ook mooi.'],
  ]),

  lottery_ticket: X('Een lot', 'Bij de kassa lonkt een kraslot. Koop je er een (€ 5)?', [
    ['Koop een lot', 'JE HEBT GEWONNEN! € 5.000!', 'Je wint € 20. Iets is beter dan niets.', 'Niks. Zoals verwacht.'],
    ['Nee', 'De kassière kijkt teleurgesteld.'],
  ]),
  festival: X('Muziekfestival', 'Je vrienden gaan naar een festival.', [
    ['Koop een kaartje (€ 120)', 'Drie dagen modder, muziek en nieuwe vrienden zoals {newfriend}.', 'Het regent, je bent verkouden en je portemonnee is leeg.'],
    ['Blijf thuis', 'De timeline staat vol festivalfoto\'s. Hm.'],
    ['Slaap in de tent van een vreemde', 'De vreemde blijkt een heel aardig mens. Gek genoeg.', 'Je tent is lek en je spullen worden gestolen. € 30 kwijt.'],
  ]),
  roommate_chaos: X('Huisgenoten', 'Je huisgenoot laat al drie weken de afwas liggen. Er groeit iets.', [
    ['Ruim het zelf op', 'Het is schoon. Maar je bent ook moe.'],
    ['Confronteer de huisgenoot', 'Het gesprek helpt. Er komt een afwasschema.', 'Het loopt uit op gillen. Een gespannen sfeer.'],
    ['Verhuis (€ 300)', 'Een nieuwe woning, nieuw geluk.'],
  ]),
  dating_app: X('Dating-app', 'Je downloadt een dating-app en begint te swipen.', [
    ['Swipe serieus', 'Je krijgt een match. Eerste date met {newpartner}!', 'Alleen maar gesprekken over "fitness en reizen". Je geeft het op.'],
    ['Swipe voor de grap', 'Je match met {newpartner} gaat onverwacht serieus.', 'Je lacht een uur om alle profielen.'],
    ['Verwijder de app', 'Dat is genoeg technologie voor één dag.'],
  ]),
  job_interview_chaos: X('Sollicitatiegesprek', 'Je hebt een gesprek. Hoe pak je het aan?', [
    ['Wees jezelf', 'Ze zijn onder de indruk en je krijgt een aanbieding!', 'Je antwoorden zijn oké, maar niet bijzonder. Helaas.'],
    ['Overdrijf je cv', 'Je klinkt als de ideale kandidaat, en je krijgt de baan!', 'Ze bellen je oude werkgever. Je ontmaskerd. Pijnlijk.'],
    ['Draag het pak van je opa', 'Het pak maakt indruk. Je krijgt de baan!', 'Het pak ruikt naar mottenballen. Ze twijfelen.'],
  ]),
  student_party: X('Studentenfeest', 'Je studiegroep geeft een feest op de dag voor een tentamen.', [
    ['Ga feesten', 'Het feest is legendarisch en je maakt vrienden, zoals {newfriend}.', 'Een kater en een onvoldoende. Slim was het niet.'],
    ['Blijf studeren', 'Je haalt het tentamen met gemak. De feestvierders niet.'],
  ]),
  backpacking: X('Rondreis', 'Je krijgt de kans om een paar maanden de wereld rond te reizen.', [
    ['Ga voor het volle pakket (€ 800)', 'Het is de reis van je leven. Je komt als ander mens terug.', 'Je krijgt een stomme voedselvergiftiging, maar de rest was prachtig.'],
    ['Ga fietsen (€ 150)', 'Een fietsvakantie door je eigen land. Heerlijk en goedkoop.'],
    ['Blijf thuis', 'Veilig, maar saai.'],
  ]),
  crypto_friend: X('Crypto-tip', '{friend} is er zeker van: "Dit is de nieuwe Bitcoin! Echt waar!"', [
    ['Steek € 500 erin', 'De munt verdrievoudigt. {friend} voelt zich genie.', 'De munt kelderde en {friend} is onbereikbaar. Weg € 500.'],
    ['Weiger beleefd', '{friend} is een beetje beledigd.'],
    ['Steek € 50 erin als test', 'Je winst is klein maar fijn.', 'Je verliest je € 50. Het had erger gekund.'],
  ]),
  moving_out: X('Op eigen benen', 'Je ouders zeggen zachtjes: "Wil je niet eens op jezelf wonen?"', [
    ['Verhuis naar een kamer (€ 300 aanbetaling)', 'Je eerste eigen kamer! Je koelkast is leeg, je hart vol.'],
    ['Blijf nog even thuis', 'Gratis wasmachine, jammie. {mother} is blij.'],
  ]),
  marathon: X('De marathon', 'Een vriend daagt je uit om mee te doen met de marathon.', [
    ['Doe mee', 'Je rent de 42 kilometer. Je bent kapot en super trots!', 'Je haalt de finish niet. Een kramp, en een pijnlijke blessure.'],
    ['Sponsor iemand (€ 30)', 'Jij zit op de bank, je geld rent mee.'],
    ['Neem stiekem de metro', 'Je springt vlak voor de finish uit de tram. Niemand merkt iets.', 'Je wordt betrapt door een toeschouwer. Schandaal.'],
  ]),
  tax_letter: X('Brief van de Belastingdienst', 'Een brief met een rode envelop. Dat is nooit goed.', [
    ['Betaal netjes (€ 250)', 'Ellende voorbij. Bijna.'],
    ['Verstop de brief', 'Ze vergeten het. Misschien.', 'Ze vergeten het niet. Boete van € 700.'],
    ['Maak bezwaar', 'Je hebt gelijk! Je krijgt € 100 terug.', 'Het bezwaar duurt maanden en wordt afgewezen.'],
  ]),
  wedding_invite: X('Bruiloft van {friend}', '{friend} gaat trouwen en nodigt je uit.', [
    ['Ga erheen (€ 150 voor cadeau en outfit)', 'Een prachtige dag. Je dansen is zelfs prima.', 'Je eet iets verkeerds. De bruiloft is goed, jouw buik minder.'],
    ['Zeg af', '{friend} voelt zich gekwetst.'],
    ['Dans op de tafel', 'De hele zaal juicht! Epische avond.', 'De tafel breekt. De taart ligt op de grond. {friend} is boos.'],
  ]),
  car_breakdown: X('Autopech', 'Je auto begeeft het midden op de weg.', [
    ['Bel een garage (€ 300)', 'De garage lost het snel op. Duur, maar geregeld.'],
    ['Repareer het zelf', 'Je lost het op met een tutorial! Je bent trots.', 'Je maakt het erger. Sleepdienst en € 500 reparatiekosten.'],
    ['Fiets voortaan', 'Goed voor het milieu. Minder goed voor je humeur.'],
  ]),
  old_love_texts: X('Een bericht van vroeger', 'Een oude liefde stuurt je plots een berichtje: "Hé, lang geleden!"', [
    ['Reageer', 'Een lief gesprek, en een warm gevoel.', 'Het blijkt dat ze alleen een lening zoekt. Auw.'],
    ['Negeer het', 'Het verleden is het verleden.'],
    ['Blokkeer', 'Rust.'],
  ]),
  gym_resolution: X('Goede voornemens', 'Het is januari. Je wilt fit worden.', [
    ['Neem een sportschoolabonnement (€ 40)', 'Je gaat echt elke week en voelt je fantastisch!', 'Je gaat twee keer. Daarna niet meer.'],
    ['Train thuis', 'Push-ups in de woonkamer. Het werkt, een beetje.'],
    ['Koop een duur sportoutfit (€ 80)', 'Je ziet er geweldig uit. Op de bank.'],
  ]),

  midlife_crisis: X('Midlifecrisis', 'Je wordt wakker en vraagt je af: "Is dit alles?"', [
    ['Koop een sportwagen (€ 3.000)', 'Je rijdt met open dak de stad in. Iedereen kijkt.'],
    ['Ga hardlopen', 'Elke ochtend een rondje. Je voelt je jonger.'],
    ['Koop een aquarium met 40 goudvissen (€ 200)', 'Je zit er uren naar te kijken. Zalig.'],
  ]),
  promotion_offer: X('Promotieaanbod', 'Je baas biedt je een zwaardere functie aan.', [
    ['Accepteer', 'Je salaris stijgt met 10%! Je zwoegt, maar het loopt.', 'Het is te veel. Je presteert slechter en je baas ziet het.'],
    ['Wijs het af', 'Je blijft op je plek. Rust is ook iets waard.'],
    ['Onderhandel hard', 'Je krijgt een stevige 18% erbij!', 'Je baas vindt je te veeleisend. Je blijft op je plek.'],
  ]),
  layoff_rumor: X('Geruchten over ontslagen', 'Op de koffieautomaat hoor je: "Er komen ontslagen."', [
    ['Solliciteer stiekem', 'Je vindt een paar interessante vacatures, maar blijft toch.', 'Een collega ziet je scherm. Het wordt ongemakkelijk.'],
    ['Werk harder', 'Je baas merkt het op en je veiligheid stijgt.'],
    ['Vraag het direct aan je baas', 'Je baas stelt je gerust. Voor nu.', 'Je baas schrikt van de vraag. Je wordt ontslagen.'],
  ]),
  neighbor_dispute: X('Ruzie met de buren', 'De heg van de buren is een halve meter te hoog.', [
    ['Zaag hem zelf af', 'De heg is netjes. De buren merken niks.', 'De buren zien je zagen. Een boete van € 150 volgt.'],
    ['Nodig ze uit voor koffie', 'Jullie praten het uit en je maakt een nieuwe vriend: {newfriend}.', 'Ze zijn erg vriendelijk, maar de heg blijft hoog.'],
    ['Schrijf een anoniem briefje', 'De heg blijft. Jouw frustratie ook.'],
  ]),
  health_checkup: X('Gezondheidscheck', 'Je krijgt een uitnodiging voor een preventieve gezondheidscheck.', [
    ['Ga erheen', 'Alles is goed. De arts geeft je wat tips.', 'Er is iets op te merken. Je moet het in de gaten houden.'],
    ['Sla over', 'Geen nieuws, goed nieuws.', 'Een kwaaltje wordt later erger. Het had eerder opgemerkt kunnen worden.'],
    ['Google je symptomen', 'Volgens het internet heb je nog drie dagen te leven. Je slaapt slecht.', 'Het internet zegt dat het meevalt. Zo.'],
  ]),
  school_reunion: X('Klassenreünie', 'Je oude klas organiseert een reünie.', [
    ['Ga erheen', 'Je ziet oude vrienden en nieuwe kansen, zoals {newfriend}.', 'Iedereen lijkt succesvoller dan jij. Je gaat vroeg naar huis.'],
    ['Blijf thuis', 'Je zit liever op de bank.'],
    ['Overdrijf je loopbaan', 'Ze geloven je. Je geniet.', 'Iemand kijkt je cv op. Je wordt ontmaskerd.'],
  ]),
  burnout: X('Opgebrand', 'Je bent uitgeput. Elke ochtend voelt als een marathon.', [
    ['Neem verlof', 'Je herstelt rustig. Je baas heeft begrip.'],
    ['Zet door', 'Het gaat een tijdje goed, en je presteert.', 'Je klapt. Weken ziekenhuis en herstel.'],
    ['Stop met je baan', 'Je zegt je baan op en voelt je meteen lichter.'],
  ]),
  inheritance_uncle: X('Onbekende oom', 'Een notaris belt: "Uw oom heeft u iets nagelaten." Je kent geen oom.', [
    ['Ga naar de notaris', 'Het is echt! € 2.500 en een curieuze foto van een kat.', 'Het blijkt een vergissing. Je hebt tijd verspild.'],
    ['Negeer, dat is vast oplichting', 'Je gaat op safe. Misschien miste je iets.'],
    ['Schakel een advocaat in (€ 100)', 'Hij regelt alles en je krijgt € 2.500!', 'Het blijkt een vergissing. De advocaat blijft betaald.'],
  ]),
  leaky_roof: X('Lekkend dak', 'Het regent door het plafond in je woonkamer.', [
    ['Laat het repareren (€ 600)', 'Droog en tevreden.'],
    ['Zet emmers neer', 'De emmers redden het even.', 'Het plafond stort deels in. € 1.500 reparatie.'],
    ['Klus zelf', 'Je lost het op en voelt je een bouwvakker.', 'Je valt van de ladder. € 800 schade en pijn.'],
  ]),
  pottery_hobby: X('Pottenbakken', 'Je ziet een workshop pottenbakken.', [
    ['Doe de cursus (€ 120)', 'Je potten zijn prachtig! Een mooie hobby.', 'Je potten zijn scheef, maar de sfeer was fijn.'],
    ['Liever niet', 'Geen klei voor jou.'],
    ['Verkoop je potten op de markt (€ 50 kraam)', 'Je verkoopt een paar en verdient € 200!', 'Niemand koopt iets. Maar de koffie was lekker.'],
  ]),
  office_party: X('Kantoorfeestje', 'Het kerstfeest van het kantoor met karaoke.', [
    ['Zing "Bohemian Rhapsody"', 'Collega\'s juichen. Je baas ook.', 'Je valt van het podium. Er is een filmpje.'],
    ['Blijf bij het buffet', 'Je eet te veel kaasblokjes.'],
    ['Ga vroeg naar huis', 'Je wordt uitgelachen op maandag, maar slaapt goed.'],
  ]),
  speeding_ticket: X('Bon', 'Een flitser. Je ziet het licht al flitsen.', [
    ['Betaal (€ 120)', 'Netjes. Het is nu eenmaal zo.'],
    ['Betwist de bon', 'Je wint! De bon wordt kwijtgescholden.', 'Je verliest en betaalt extra. € 200.'],
    ['Geef de agent een taart', 'De agent glimlacht en laat je gaan.', 'De agent is niet gecharmeerd van taart. € 120 boete.'],
  ]),
  sabbatical_idea: X('Sabbatical', 'Je droomt van een jaar vrij om de wereld te zien.', [
    ['Zeg je baan op (€ 2.000 buffer)', 'Een jaar zonder wekker. Fantastisch.'],
    ['Vraag verlofdagen', 'Een lang weekend, ook goed.'],
    ['Blijf dromen', 'Ooit.'],
  ]),
  bad_back: X('Rugpijn', 'Je rug doet pijn bij elke beweging.', [
    ['Ga naar de fysio (€ 150)', 'Na een paar weken voel je je als herboren.'],
    ['Negeer het', 'Het gaat vanzelf over.', 'Het wordt erger. Je moet rust houden.'],
    ['Koop een belachelijk dure bureaustoel (€ 400)', 'De stoel is hemels. Je rug is gelukkig.'],
  ]),

  senior_garden: X('Tuinieren', 'Je tuin schreeuwt om aandacht.', [
    ['Ga aan de slag', 'Je tuin is prachtig en je voelt je jonger.'],
    ['Koop tuinkabouters (€ 60)', 'Je tuin heeft nu een heel eigen persoonlijkheid.'],
    ['Voer oorlog tegen de mollen', 'Je wint! Voor nu.', 'De mollen winnen. Je gazon is een mijnenveld.'],
  ]),
  bingo_champion: X('Bingo', 'In het buurthuis is bingo met een mooie prijs.', [
    ['Speel mee (€ 10)', 'BINGO! Je wint € 300!', 'Geen prijs, wel een gezellige middag.'],
    ['Organiseer de bingo zelf', 'Je wordt de bingo-baas. Jouw regels, jouw tafel.'],
    ['Blijf thuis', 'Je mist het gezelschap een beetje.'],
  ]),
  fall_stairs: X('Gevallen!', 'Je struikelt op de trap.', [
    ['Bel om hulp', 'Je laat je goed controleren. Gelukkig niets gebroken.'],
    ['Sta zelf op', 'Het valt mee. Een blauwe plek.', 'Je heup is gekneusd. Het herstel duurt lang.'],
    ['Blijf even liggen', 'Je rust uit, maar je dag is om.'],
  ]),
  old_friend: X('Contact met {friend}', 'Je moet denken aan {friend}. Het is alweer even geleden.', [
    ['Bel op', 'Jullie praten uren. Heerlijk.'],
    ['Schrijf een brief', 'Ouderwets en lief. Het komt aan.'],
    ['Stuur een emoji', 'Een duim. Dat is ook wat.'],
  ]),
  memoir: X('Je memoires', 'Je overweegt om je levensverhaal op te schrijven.', [
    ['Schrijf zelf', 'Je boek verschijnt en verkoopt zowaar een paar exemplaren: € 400!', 'Het boek wordt vooral door familie gelezen. Dat is ook mooi.'],
    ['Huur een spookschrijver in (€ 500)', 'Het boek leest als een roman. Jij bent de held.'],
    ['Dicteer het aan je papegaai', 'De papegaai herhaalt alleen "Waar is mijn zonnebril?". Toch een mooi boek.'],
  ]),
  scam_call: X('Telefoontje van de "bank"', 'Een vriendelijke man zegt dat je rekening in gevaar is.', [
    ['Geef je gegevens', 'Je rekening wordt geplunderd. € 900 weg.'],
    ['Hang op', 'Verstandig. Je belt de echte bank.'],
    ['Houd hem aan de lijn', 'Je houdt hem een uur bezig met sterke verhalen. Dat zijn de beste.', 'Hij hangt op en krijgt toch een deel van je gegevens. € 100 weg.'],
  ]),
  bucket_list: X('Bucketlist', 'Je hebt altijd iets onvergetelijks willen doen voordat het te laat is.', [
    ['Spring uit een vliegtuig (€ 250)', 'Het is de beste dag van je leven!', 'De landing gaat mis en je breekt iets. Maar wat een avontuur.'],
    ['Loop de Camino de Santiago', 'Weken wandelen, dagelijks nieuwe mensen. Prachtig.', 'Je krijgt blaren en een pijnlijke enkel. Maar je volhardt.'],
    ['Doe de bingo-avond', 'Ook een bucketlist-item. Dan maar zo.'],
  ]),
  friend_passes: X('Afscheid van {friend}', '{friend} is overleden. De uitvaart is volgende week.', [
    ['Ga naar de uitvaart', 'Je neemt afscheid. Het is zwaar maar mooi.'],
    ['Blijf thuis', 'Je kunt het niet aan. Dat blijft aan je knagen.'],
    ['Houd een toespraak', 'Je woorden raken iedereen. Je voelt je verbonden.'],
  ]),
  senior_doctor: X('Bij de dokter', 'Je gezondheid vraagt om een controle.', [
    ['Ga naar de dokter (€ 80)', 'Met de juiste medicatie voel je je een stuk beter.', 'De behandeling slaat niet aan en geeft bijwerkingen.'],
    ['Drink kruidenthee', 'Verrassend genoeg helpt het een beetje.', 'Het helpt niet. Het wordt erger.'],
    ['Vraag de mening van de papegaai', 'De papegaai zegt "Zonnebril!". Dat is geen medisch advies.'],
  ]),
  daily_walk: X('Dagelijkse wandeling', 'De zon schijnt en je wandelroute wacht.', [
    ['Loop je rondje', 'Frisse lucht doet wonderen.'],
    ['Blijf op de bank', 'De bank is comfortabel, maar je benen niet.'],
    ['Loop met een kar vol kippen', 'De buurt kijkt verbaasd. De kippen genieten.', 'Eén kip ontsnapt. Het was alsnog een mooie dag.'],
  ]),
  volunteer: X('Vrijwilligerswerk', 'In de buurt zoeken ze vrijwilligers.', [
    ['Ga in de bibliotheek helpen', 'Je voelt je nuttig en maakt een nieuwe vriend: {newfriend}.'],
    ['Doe mee met de kaartclub', 'Er wordt gelachen en gekaart. Je maakt een nieuwe vriend: {newfriend}.'],
    ['Doe niks', 'Rust roest niet, toch?'],
  ]),

  found_wallet: X('Een gevonden portemonnee', 'Op straat ligt een portemonnee met € 80.', [
    ['Lever hem in', 'De eigenaar is dolblij en geeft je € 20 als dank.', 'De eigenaar komt niet opdagen. Je voelt je toch goed.'],
    ['Houd het geld', 'Je steekt € 80 in je zak. Toch voelt het raar.', 'Je gaat eerst het geld uitgeven. De schuld blijft hangen.'],
    ['Zoek de eigenaar via sociale media', 'Je vindt hem! Hij geeft je een enorme knuffel.', 'Het lukt niet, maar de poging telt.'],
  ]),
  pigeon_attack: X('Duivenaanval', 'Een duif valt je aan bij het terras.', [
    ['Ren weg', 'Je loopt zo snel dat je jezelf verbaast.'],
    ['Vecht terug', 'Je wint! De duif vliegt weg. De omstanders applaudisseren.', 'De duif wint. Je krijgt een vlek en een kras.'],
    ['Bied een broodkruimel aan', 'Vrede met de duif. Je bent nu bevriend.'],
  ]),
  flu_season: X('Griepseizoen', 'De griep is rond. Je hoest al.', [
    ['Blijf thuis in bed', 'Je herstelt rustig. Een paar dagen weg van alles.'],
    ['Ga toch werken', 'Je loopt door, maar je collega\'s vinden je een kiemverspreider.', 'Je wordt echt ziek. Je presteert ondermaats.'],
    ['Drink soep', 'Soep lost alles op. Bijna.'],
  ]),
  neighbor_cat: X('De kat van de buren', 'Een kat komt elke dag bij je langs.', [
    ['Adopteer hem', 'De kat is nu van jou. Hij heet Ferdinand.'],
    ['Geef hem stiekem eten', 'De kat en jij hebben een geheim.'],
    ['Negeer hem', 'Hij kijkt je verwijtend aan.'],
  ]),
  strange_package: X('Een raar pakketje', 'Er ligt een pakketje voor de deur. Je hebt niks besteld.', [
    ['Open het', 'Het blijkt een cadeau, met € 30 cadeaubon.', 'Er zit een nepbaard in. Wat?'],
    ['Stuur het terug', 'Je bent netjes en eerlijk.'],
    ['Verkoop het ongeopend', 'Je verdient € 60.', 'Niemand wil het. Zonde van je tijd.'],
  ]),
  train_delay: X('Treinvertraging', 'De trein staat stil. Alweer.', [
    ['Wacht rustig', 'Na een uur rijdt de trein weer. Zucht.'],
    ['Loop naar huis', 'Je loopt kilometers en bent doodmoe.'],
    ['Neem een taxi (€ 40)', 'Een comfortabele rit. Je portemonnee huilt.'],
  ]),
  lucky_coin: X('Een geluksmunt', 'Je vindt een oude munt. Gooi je hem in de fontein?', [
    ['Gooi in de fontein en doe een wens', 'Je wens komt uit! Een mooie meevaller.', 'Er gebeurt niks, maar het voelt goed.'],
    ['Bewaar hem', 'Je doet hem in je zak. Je voelt je een beetje rijker.'],
  ]),

  sys_graduate: X('Wat nu?', 'Je hebt je middelbare school afgerond. De wereld ligt voor je open. Wat ga je doen?', [
    ['Ga studeren', 'Je schrijft je in voor een vervolgopleiding.'],
    ['Direct aan het werk', 'Je gaat de arbeidsmarkt op.'],
  ]),
  sys_retire: X('Pensioen', 'Je hebt de pensioengerechtigde leeftijd bereikt. Ga je met pensioen?', [
    ['Ga met pensioen', 'Je ontvangt voortaan pensioen en geniet van je vrije tijd.'],
    ['Nog even doorwerken', 'Je werkt door. Tot je 70 bent kan het, daarna ga je met pensioen.'],
  ]),
};

// Sfeerberichten (geen keuze)
export const ambient = {
  'amb.sunny': 'De zon schijnt en alles voelt even lichter.',
  'amb.coin': 'Je vindt een muntje op straat. Dat is vandaag je geluksdag.',
  'amb.dog': 'Een vriendelijke hond komt aanrennen en likt je hand.',
  'amb.rain': 'Het regent de hele week. Je humeur zakt mee.',
  'amb.sleepless': 'Je ligt de hele nacht wakker door een muis in de muur.',
  'amb.compliment': 'Een vreemde maakt je een compliment. Dag gemaakt.',
  'amb.pancake': 'Er zijn pannenkoeken. Alles is goed.',
  'amb.parking': 'Je krijgt een parkeerbon van € 15. Typisch.',
  'amb.podcast': 'Je luistert een geweldige podcast en leert iets nieuws.',
  'amb.internet': 'Je internet valt een hele middag uit. De wereld vergaat.',
  'amb.song': 'Je favoriete nummer komt op de radio. Je zingt luid mee.',
  'amb.coat': 'In een oude jas vind je een briefje van € 10.',
  'amb.sneeze': 'Je niest zeventien keer achter elkaar. Hooikoorts!',
  'amb.haircut': 'Je krijgt een nieuw kapsel dat je opvallend goed staat.',
  'amb.plant': 'Je kamerplant bloeit voor het eerst. Je bent apetrots.',
  'amb.bench': 'Je zit op een bankje en kijkt naar voorbijgangers. Rust.',
  'amb.baby_laugh': 'Je lacht voor het eerst hardop. Iedereen smelt.',
  'amb.subscription': 'Je ontdekt een abonnement dat je vergeten was. € 20 weg.',
  'amb.stairs': 'Je neemt consequent de trap in plaats van de lift. Mooi.',
  'amb.sunset': 'Je ziet een prachtige zonsondergang en voelt je dankbaar.',
};
