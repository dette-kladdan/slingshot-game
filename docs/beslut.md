# Beslut

## Reglerna mot övermakt (bestämda 27 dec 2026)

I ägarens förra prototyp blev man övermäktig: till slut höll man bara inne tummen och flög hur långt som helst. Därför gäller:

1. Uppgraderingar gör bra skott bättre men räddar inte dåliga. De höjer taket, inte golvet.
2. Bättre grejer är svårare att bemästra, till exempel snabbare pil eller mindre grönt fält.
3. Det räcker inte att komma högt, det man samlar på vägen ska också spela roll. (Var från början "man måste träffa tomtens grejer", ändrat efter att skatan togs bort.)
4. Varje ny plats ändrar skottet, till exempel vind bland molnen eller lägre tyngdkraft på månen.
5. Aldrig någon motor att hålla inne, inte ens i rymden.

## Besluten

Det som bestämts efter [nytt-spel.md](nytt-spel.md), nyast överst.

- **27 dec 2026, raketdutten:** raketen puttar åt motsatt håll mot där den blåser. Trycker man till vänster åker man uppåt höger, trycker man till höger åker man uppåt vänster. En kort dutt svänger lite, och håller man kvar tummen svänger man mer, beroende på hur långt man behöver åka. Men höjden kommer bara från själva dutten, så att det aldrig går att hålla sig uppåt. Ägaren är inte säker på exakt hur det ska funka, så det här är en första version att känna på.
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

Version 11: skottet, raketdutten och flygkänslan för starka skott. Siffrorna för skottet ligger i `SHOT` i `app/js/shot.js` och för flygningen i `FLY` i `app/js/flight.js`. De är första förslag, utom pendeln och det gröna fältet som ägaren har godkänt.

- Uppgraderingar finns inte än. Starkare slangbellor (30, 100 och 300 m) provas i fuskmenyn: tre snabba tryck högst upp till vänster när inställningarna är öppna. De rör inte rekordet.
- Raketerna (`ROCKET` i `app/js/rocket.js`) är bara med på de starka slangbellorna i fuskmenyn. Fyra duttar per skott. En dutt är starkast precis innan bollen stannar i toppen och ger då 8 % av slangbellans styrka i extra höjd. En ring runt bollen krymper och blir grön när det är dags.
- Vanliga skott på 6 m flyger precis som förut.

**Väntar på ägarens tumme:** är det kul att dutta raketen, och känns svängen rätt?

**Att bestämma:** vad samlar man på sig och träffar i luften? Sakerna ska inte flyga fram och tillbaka, det var därför skatan inte var rolig.

## Idéer som inte är bestämda

- **Tomten som snickrar (ägarens idé, 27 dec 2026):** spelet kretsar kring slangbellan och tomten. Det är tomten som bygger på slangbellan. Han vill ha sällsynta grejer som finns på månen, olika planeter och liknande, så man måste försöka ta sig dit och hämta dem. Med dem uppgraderas tomtens verkstad, så att han blir bättre och bättre på att uppgradera slangbellan och det man skjuter iväg. Ägaren är inte säker än på hur spelet ska bli.
- **Bränsle av träffar (ägarens idé, 27 dec 2026):** kanske får man någon typ av bränsle av att träffa saker i luften, till exempel fåglar. Det man träffar ska ge någonting. Tolkning att prova: en träff ger en dutt till med raketen.
