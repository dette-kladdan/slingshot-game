# Beslut

Det som bestämts efter [nytt-spel.md](nytt-spel.md), nyast överst.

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

Version 7 är steg 1, bara skottet: dra, sikta, släpp, höjden, rekordet och sviten. Uppdateringsknappen är provad av ägaren på telefonen och fungerar.

Siffrorna är ett första förslag och ligger samlade i `SHOT` i `app/js/shot.js`: höjden är 6 m gånger drag, sikte och tajming. Sviten ger +6 % per skott utan tak. Perfekt är minst 95 % drag, högst 5 grader snett och pilen i det gröna fältet (cirka 30 ms).

**Väntar på ägarens tumme:** är det kul att skjuta tjugo gånger i rad, bara för att slå sitt rekord? Bygg inget mer förrän svaret är ja. Ballongerna på himlen är bara dekoration.

## Idéer som inte är bestämda

- **Tomten som snickrar (ägarens idé, 27 dec 2026):** spelet kretsar kring slangbellan och tomten. Det är tomten som bygger på slangbellan. Han vill ha sällsynta grejer som finns på månen, olika planeter och liknande, så man måste försöka ta sig dit och hämta dem. Med dem uppgraderas tomtens verkstad, så att han blir bättre och bättre på att uppgradera slangbellan och det man skjuter iväg. Ägaren är inte säker än på hur spelet ska bli.
