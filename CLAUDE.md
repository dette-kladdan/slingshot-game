# Slingshot (arbetsnamn)

Mobilspel för webben där slangbellan är spelet: dra, sikta, släpp, och kom lite högre för varje skott.

**Läs [docs/nytt-spel.md](docs/nytt-spel.md) först.** Det under "Bestämt" gäller. Det under "Förslag" ska pratas igenom med ägaren. Beslut efter det står i [docs/beslut.md](docs/beslut.md).

- Spela: https://dette-kladdan.github.io/slingshot-game/
- Repo: https://github.com/dette-kladdan/slingshot-game (publikt, `main`)
- Gamla spelet, att hämta grafik och menyer ur: https://github.com/dette-kladdan/rubber-band-to-the-moon

## Så jobbar vi

- Svenska med ägaren, avslappnad ton, gärna lite svordomar, korta svar. Texten i spelet är på engelska.
- Prata igenom idén först, bygg när ägaren säger till. Ett steg i taget. Ägaren är inte programmerare och sitter ofta på telefonen.
- Känslan först, balansen sist. Ägarens tumme avgör.
- En ny sak läggs bara till om den gör skottet eller flygningen roligare.
- **Mot övermakt:** de fem reglerna i `docs/beslut.md` gäller allt som byggs.
- Säg ärligt vad som inte är provat.
- Repot är publikt: skriv aldrig in nycklar, lösenord, e-post eller annat privat, inte heller i commits. Använd GitHubs noreply-adress som avsändare.

## Varje ändring

1. `git pull`
2. Ändra och kör `bash tools/test.sh`
3. `node tools/version.js` en gång, om något i `app/` har ändrats
4. Skriv in beslut i `docs/beslut.md`
5. Commit direkt på `main`, ingen pull request
6. `bash tools/live.sh`, som skickar upp och väntar tills sidan är identisk
7. Berätta först då versionsnumret, vad som är nytt och vad som inte är provat

## Filer

| Fil | Innehåll |
|---|---|
| `app/index.html` | Sidan, knapparna och `VERSION` |
| `app/style.css` | Utseendet på knappar och menyer |
| `app/js/draw.js` | Canvasen, kameran och rithjälparna `E` `Q` `B` `L` `D` `at`, konturen `outlined()` och `sprite()` för sådant som är tungt att rita |
| `app/js/world.js` | Himlen, molnen, bergen, kullarna och skogen |
| `app/js/yard.js` | Bakgården: slangbellan, tomten, flaggan, staketet, skatan |
| `app/js/shot.js` | Reglerna för skottet (`SHOT`, `judge()`) och fingret |
| `app/js/speed.js` | Fartkänslan: kameran, zoomen, fartstrecken och höjdstrecken |
| `app/js/rocket.js` | Raketen under nissen (`ROCKET`): gasen, bränslet, värmen och kastrullen han sitter i (`PAN`) |
| `app/js/cruise.js` | Provflygningen i fuskmenyn (`CRUISE`): farten är bränslet, ringar, fåglar och uppvindar, med raketstyrning eller joystick |
| `app/js/flight.js` | Flygningen, landningen, sviten och rekordet |
| `app/js/kid.js` | Nissen som skjuts upp: utseendet, lutningen och volten |
| `app/js/sky.js` | Mynten och ballongerna (`AIR`) |
| `app/js/shop.js` | Tomtens verkstad: uppgraderingarna och priserna (`UPS`), lönen (`PAY`) och det man har på sig (`GEAR`) |
| `app/js/gauge.js` | Bränsle- och värmemätaren på sidan |
| `app/js/dive.js` | Skottet neråt (`DIVE`): dunsen, groparna och nissen som sitter fast |
| `app/js/gnome.js` | Tomten som hämtar nissen och laddar |
| `app/js/meter.js` | Siktmätaren och siktprickarna |
| `app/js/hud.js` | Höjden, rekordlinjen, resultatet och texterna |
| `app/js/sound.js` | Ljuden och vibrationen |
| `app/js/save.js` | Sparfilen `S`, med eget versionsnummer och `upgrade()` för gamla sparfiler |
| `app/js/settings.js` | Inställningarna och versionskollen |
| `app/js/cheat.js` | Fuskmenyn: starkare slangbellor att prova, 500 mynt, och börja om |
| `app/js/main.js` | Spelloopen med fast tidssteg |
| `app/sw.js` | Start utan nät. En cache per version, så att gamla och nya filer aldrig blandas |
| `tools/` | Versionen, testerna, utläggningen och ikonerna |

**Ny fil i `app/`?** Lägg in den både i `index.html` (med `?v=`) och i `CODE` i `sw.js`. Testet säger till om den saknas.

**Samma webbadress som det gamla spelet:** sparnyckeln får inte börja på `snodden`, cachen inte på `moon-`, och vi städar bara bort det som börjar på `slingshot-`.
