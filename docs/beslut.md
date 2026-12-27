# Beslut

## Reglerna mot övermakt (bestämda 27 dec 2026)

I ägarens förra prototyp blev man övermäktig: till slut höll man bara inne tummen och flög hur långt som helst. Därför gäller:

1. Uppgraderingar gör bra skott bättre men räddar inte dåliga. De höjer taket, inte golvet.
2. Bättre grejer är svårare att bemästra, till exempel snabbare pil eller mindre grönt fält.
3. Det räcker inte att komma högt, det man samlar på vägen ska också spela roll. (Var från början "man måste träffa tomtens grejer", ändrat efter att skatan togs bort.)
4. Varje ny plats ändrar skottet, till exempel vind bland molnen eller lägre tyngdkraft på månen.
5. Aldrig någon motor som man bara håller inne och flyger hur långt som helst med. Raketen gasar medan man håller in, men bränslet är litet och den blir svagare och törstigare ju varmare den blir.

## Besluten

Det som bestämts efter [nytt-spel.md](nytt-spel.md), nyast överst.

- **27 dec 2026, tänka om hur spelet spelas (ägaren vill prova):** flygningen ska likna den i förra spelet mer, med mer variation, bättre styrning och mer utmaning. Man ska känna farten men ändå hinna göra saker på vägen. Ägaren sa ja till **en provflygning i fuskmenyn** (version 19). Det vanliga spelet är oförändrat tills ägaren har provat.
  - **Farten är bränslet.** Skottet ger startfarten, och den sjunker hela tiden. Ringar och uppvindar ger fart, fåglar tar fart. Ett dåligt skott ger lägre startfart, och farten tar slut fortare.
  - **Två farter, som i förra spelet:** höjden och molnen rusar i den riktiga farten, men det man ska träffa eller väja för kommer emot en i `pace()`. Man ser det minst 1,2 sekunder i förväg.
  - **Två styrningar att jämföra.** Ägaren vill gärna ha kvar raketen under nissen, och är nyfiken på en **virtuell joystick som man även kan dra för att bromsa**. På joysticken är det neråt som bromsar. Att uppåt gasar med raketen är assistentens förslag. Obs: i förra spelet provades en joystick och valdes bort, så tummen får avgöra igen.
  - Raketen har fortfarande litet bränsle och blir varm. Ringarna fyller på bränslet. Med tom tank går det att styra, men svagare. Testet kollar att det aldrig lönar sig att bara hålla in.
  - Grävandet får vänta.
- **27 dec 2026, tre utblås:** kastrullen har två små öron på sidorna i stället för ett långt skaft. Raketen är **tre större, fasta utblås** (vänster, mitten, höger), och lågan flyttar sig mellan dem beroende på var tummen är. Det ersätter rälsen. Kraften och styrningen är oförändrade.
- **27 dec 2026, nissens storlek och min:** han var oproportionerlig, för stor och alldeles för glad. Nu är han ungefär en tredjedel mindre, har mindre huvud och ser surmulen ut.
- **27 dec 2026, kastrullen:** det såg konstigt ut med raketen rakt i röven på nissen. När han har köpt raketen sitter han i en **emaljkastrull**, och raketen är inbyggd: munstycket sitter på en räls runt den runda botten och glider dit tummen är. Styrningen är som förut.
- **27 dec 2026, skjuta neråt (ägarens idé):** man ska även kunna dra slangbellan uppåt och skjuta ner nissen i backen. **Först blir det bara ett duns.** Så småningom ska man kunna gräva sig neråt och hitta mineraler och sådant i marken. Grävandet byggs när ägaren säger till. I version 16 drar man bandet uppåt, nissen slår runt och fastnar med huvudet i backen, och tomten drar loss honom. Det ger inga mynt och rör varken rekordet eller sviten.
- **27 dec 2026, utseendet:** ägaren tyckte att allt såg konstigt ut och ville ha det mycket snyggare. Nissen sitter nu i slangbellan **med ryggen mot oss** och vänder sig om i toppen. Allt man rör vid har mörkblå kontur, ljuset kommer från solen till höger, och tomten och slangbellan är större. Färgerna, vindskyddet och den platta vektorstilen från nytt-spel.md är kvar.
- **27 dec 2026, tomtens verkstad:** man får betalt för höjden (ett halvt mynt per meter) och för mynten man plockar, som är värda mer ju högre upp de hänger. I verkstaden köper man **slangbella** (22 nivåer, 20 % högre per nivå, 6 till 331 m), **raket**, **tank** och **kylning** (10 nivåer var). Tank och kylning kräver raket. En starkare raket blir varm fortare, så att den är svårare att använda och behöver kylning. Priserna är första förslag, inställda med en robot som spelar: första köpet efter cirka 2 skott, raketen efter cirka 20, 100 m efter cirka 35 minuter och allt köpt efter cirka 80 minuter. En människa är säkert långsammare.
- **27 dec 2026, tomten skjuter upp sin son (ägaren sa ja, "gör allting på en gång"):** pappersbollen är utbytt mot tomtens son, en liten tomtenisse. Tomten snickrar grejer åt nissen, så att han kommer högre och högre. Målet är att till slut hämta en hammare, eller något liknande, som har blivit glömd på månen.
- **27 dec 2026, mynt och ballonger:** mynt att plocka och ballonger att studsa på. Allt hänger still och läggs ut på nytt inför varje skott. Längst ner ligger mynten på riktiga skottbanor, så att man kan sikta efter dem, och man väljer mellan höjd och mynt. En ballong puttar bara den som är långsammare än studsen och kan användas en gång. Mynten sparas men går inte att köpa något för än.
- **27 dec 2026, mätarna:** bränslet och värmen sitter på skärmens högra sida, inte vid nissen, och ska vara snyggt gjorda.
- **27 dec 2026, så hänger spelet ihop (ägarens beskrivning av loopen):**
  - **Slangbellan** tar en till nya höjder: man skjuter upp sig till en position, och sedan börjar det roliga där.
  - **Raketen** tar en vidare därifrån. Den, bränslet, kylningen och annat uppgraderas för att komma högre och högre.
  - **Längst ner i början** kommer man inte högt. Där finns fåglar att skjuta sönder, mynt att plocka och kanske ballonger att studsa på.
  - **Kanoner** kanske man kan skaffa, för att skjuta saker som kommer i vägen.
  - **Ju högre man kommer desto fler nya grejer** dyker upp.
- **27 dec 2026, raketen under bollen:** version 11 var inte som ägaren tänkte. I stället sitter **en raket på undersidan** av bollen och glider runt. Trycker man nere till vänster är raketen där, och **så länge man håller in gasar den**. Bollen skjuts åt andra hållet. Det ska **inte löna sig att hålla in** och bara åka uppåt. Den har en bränslemätare och en värmemätare. Ju längre man håller in desto varmare blir den, och då blir den **svagare och drar mer bränsle**. Uppmätt på 100 m: bästa duttandet ger cirka 37 m extra, att hålla in cirka 14 m. Röktestet kollar att duttar alltid ger mer höjd än att hålla in.
- **27 dec 2026, raketdutten (version 11, gäller inte längre):** raketen puttar åt motsatt håll mot där den blåser. Trycker man till vänster åker man uppåt höger, trycker man till höger åker man uppåt vänster. En kort dutt svänger lite, och håller man kvar tummen svänger man mer, beroende på hur långt man behöver åka. Men höjden kommer bara från själva dutten, så att det aldrig går att hålla sig uppåt. Ägaren är inte säker på exakt hur det ska funka, så det här är en första version att känna på.
- **27 dec 2026, hinna med:** ägaren undrar hur man ska hinna se vad man ska göra när det går så fort. Saker att träffa och samla ska därför ligga så att man hinner reagera: inget man måste svänga för medan smällen pågår.
- **27 dec 2026, inbromsningen:** version 9 kändes som konstant fart hela vägen upp. Inbromsningen ska vara mycket, mycket längre. Starka skott har nu luftmotstånd: hård smäll, tydlig broms och sedan en lång krypning mot toppen. **Ägaren har provat version 10 och tycker att det känns bra.** Rör inte `FLY` utan att fråga.
- **27 dec 2026, raketer och svängning:** det ska finnas raketer, och man ska kunna svänga lite. Raketen, svängningen, power-ups och andra roliga grejer går att uppgradera. Men man håller aldrig inne tummen: man **duttar och tajmar** raketen, och det är så man kommer högre. Exakt hur duttandet funkar är inte bestämt. (Ersätter förslaget i nytt-spel.md att raketerna bara puttar i sidled.)
- **27 dec 2026, betalningen:** man får betalt efter hur högt man kommer och hur mycket saker man samlar på sig under rundan. Det är så spelet ska funka.
- **27 dec 2026, skatan är borttagen som mål:** ägaren provade version 8. Det var inte roligt att träffa henne, troligen för att hon rörde sig. Lärdom: saker att träffa eller samla ska inte flyga fram och tillbaka. Hon flyger bara förbi som dekoration nu.
- **27 dec 2026, flygkänslan:** i förra spelet kändes flygningen inte bra. Med en uppgraderad slangbella ska man få en jäkla fart i början, och det ska kännas att det går fort. Sedan bromsar gravitationen in en sakta, det går saktare och saktare, man hänger i toppen och åker ner igen. Man ska ändå hinna med att reagera, träffa saker och krångla på vägen.
- **27 dec 2026, grunden för uppgraderingarna:** det roligaste i förra spelet var att långsamt uppgradera slangbellan och allt annat och komma högre och högre varje gång. Den känslan ska vara kärnan. Man uppgraderar i små steg och kommer lite högre, men **höjden är alltid skottets kvalitet gånger uppgraderingarna**, så att man aldrig bara kan luta sig tillbaka. Vilka uppgraderingar det blir och hur man betalar är inte bestämt.
- **27 dec 2026, svårigheten i skottet:** version 7 är lagom. Rör inte pendeln eller det gröna fältet.
- **27 dec 2026, första saken att träffa (steg 2, gäller inte längre):** skatan har snott något av tomten. Hon svävar fram och tillbaka. En träff får bollen att studsa uppåt, så att den kan slå rekord, och prylen samlas: tomten hämtar den och en räknare visar hur många man har.
- **27 dec 2026, gröna fältet:** pendeln var fortfarande för lätt. Fältet är nu 40 % mindre (cirka 30 ms i stället för 50). Rörelsen är oförändrad.
- **27 dec 2026, tomten laddar:** efter varje skott springer tomten och hämtar pappersbollen, bär tillbaka den och laddar slangbellan (ägarens idé). Trycker man innan han är klar laddas den direkt, så att man aldrig måste vänta.
- **27 dec 2026, pilen:** ägaren provade version 4. Det kändes ganska bra men var för lätt. Pilen svänger nu som en pendel: den bromsar in på sidorna och går snabbt förbi mitten.
- **27 dec 2026, skottet (steg 1):** ägaren valde
  - **Släppet:** mätare med pil, som i förra spelet. Man släpper när pilen är i mitten.
  - **Draget:** längre drag ger mer kraft. Inget darr.
  - **Höjden:** 1 till 6 meter innan det finns uppgraderingar. Ett slarvigt skott når ungefär 1 meter, ett perfekt 6.
  - **Svit:** med direkt. Varje perfekt skott i rad ger lite mer höjd, och ett dåligt skott bryter den.
- **27 dec 2026:** Repot heter `slingshot-game`. Spelets riktiga namn är inte bestämt, tills vidare står det "Slingshot".
- **27 dec 2026:** Ägaren har sagt ja till att lägga ut direkt på `main`.

## Läget

Version 19 har provflygningen i fuskmenyn (`CRUISE` i `app/js/cruise.js`). Annars som version 18: skott neråt, raketkastrullen, nytt utseende, nissen, skottet, raketen, mynt, ballonger och tomtens verkstad. Siffrorna för skottet ligger i `SHOT` i `app/js/shot.js` och för flygningen i `FLY` i `app/js/flight.js`. De är första förslag, utom pendeln och det gröna fältet som ägaren har godkänt.

- Uppgraderingarna och priserna ligger i `UPS` och lönen i `PAY` i `app/js/shop.js`. Starkare slangbellor (30, 100 och 300 m) provas i fuskmenyn: tre snabba tryck högst upp till vänster när inställningarna är öppna. De rör inte rekordet, mynten eller köpen. Där finns också 500 gratis mynt och att börja om.
- Raketen (`ROCKET` i `app/js/rocket.js`) köps i verkstaden. De starka slangbellorna i fuskmenyn har alltid grundraketen.
- Vanliga skott på 6 m flyger precis som förut.

**Väntar på ägarens tumme:** är provflygningen rätt väg, och vilken styrning är bäst? Från tidigare: är raketen som ägaren tänkte sig, är mynten och ballongerna kul, är det lagom många, och är priserna lagom?

**Att bestämma:** fåglar och kanoner, nya saker högre upp, och månen med hammaren. Saker i luften ska inte flyga fram och tillbaka, det var därför skatan inte var rolig.

## Idéer som inte är bestämda

- **Tomten som snickrar (ägarens idé, 27 dec 2026):** spelet kretsar kring slangbellan och tomten. Det är tomten som bygger på slangbellan. Han vill ha sällsynta grejer som finns på månen, olika planeter och liknande, så man måste försöka ta sig dit och hämta dem. Med dem uppgraderas tomtens verkstad, så att han blir bättre och bättre på att uppgradera slangbellan och det man skjuter iväg. Ägaren är inte säker än på hur spelet ska bli.
- **Bränsle av träffar (ägarens idé, 27 dec 2026):** kanske får man någon typ av bränsle av att träffa saker i luften, till exempel fåglar. Det man träffar ska ge någonting. Tolkning att prova: en träff ger en dutt till med raketen.
