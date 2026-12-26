# Beslut

## Reglerna mot övermakt (bestämda 27 dec 2026)

I ägarens förra prototyp blev man övermäktig: till slut höll man bara inne tummen och flög hur långt som helst. Därför gäller:

1. Uppgraderingar gör bra skott bättre men räddar inte dåliga. De höjer taket, inte golvet.
2. Bättre grejer är svårare att bemästra, till exempel snabbare pil eller mindre grönt fält.
3. Det räcker inte att komma högt, man måste träffa tomtens grejer.
4. Varje ny plats ändrar skottet, till exempel vind bland molnen eller lägre tyngdkraft på månen.
5. Aldrig någon motor att hålla inne, inte ens i rymden.

## Besluten

Det som bestämts efter [nytt-spel.md](nytt-spel.md), nyast överst.

- **27 dec 2026, grunden för uppgraderingarna:** det roligaste i förra spelet var att långsamt uppgradera slangbellan och allt annat och komma högre och högre varje gång. Den känslan ska vara kärnan. Man uppgraderar i små steg och kommer lite högre, men **höjden är alltid skottets kvalitet gånger uppgraderingarna**, så att man aldrig bara kan luta sig tillbaka. Vilka uppgraderingar det blir och hur man betalar är inte bestämt.
- **27 dec 2026, svårigheten i skottet:** version 7 är lagom. Rör inte pendeln eller det gröna fältet.
- **27 dec 2026, första saken att träffa (steg 2):** skatan har snott något av tomten. Hon svävar fram och tillbaka. En träff får bollen att studsa uppåt, så att den kan slå rekord, och prylen samlas: tomten hämtar den och en räknare visar hur många man har.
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

Version 8 är steg 2: skottet, och skatan att träffa. Siffrorna för skottet ligger i `SHOT` i `app/js/shot.js` och för skatan i `BIRD` i `app/js/magpie.js`. De är första förslag, utom pendeln och det gröna fältet som ägaren har godkänt.

- Skatan flyger 1,9 till 2,9 m över slangbellan, 4 m åt varje håll, en vända på 7 sekunder. En träff ger 2 m extra höjd. Hon kan träffas både på väg upp och på väg ner.
- Prylarna är bara en räknare än. De gör inget. Tanken är att de ska gå till tomtens verkstad (se idéerna).

**Väntar på ägarens tumme:** är det kul att sikta på skatan tjugo gånger i rad? Steg 3 är mynt, tre uppgraderingar och styrraketer, men det ska pratas igenom först. Ballongerna på himlen är bara dekoration.

## Idéer som inte är bestämda

- **Tomten som snickrar (ägarens idé, 27 dec 2026):** spelet kretsar kring slangbellan och tomten. Det är tomten som bygger på slangbellan. Han vill ha sällsynta grejer som finns på månen, olika planeter och liknande, så man måste försöka ta sig dit och hämta dem. Med dem uppgraderas tomtens verkstad, så att han blir bättre och bättre på att uppgradera slangbellan och det man skjuter iväg. Ägaren är inte säker än på hur spelet ska bli.
