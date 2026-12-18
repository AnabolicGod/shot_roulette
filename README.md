# Shot Roulette v0.5 – PWA

## Oppdater GitHub Pages
Pakk ut ZIP-filen. Last opp **innholdet** til samme publiseringsmappe som den eksisterende index.html (vanligvis repository-roten på main). Erstatt den gamle index.html. Behold mappen icons/ med de fire PNG-filene, og legg service worker, manifest, JavaScript- og CSS-filer ved siden av index.html. Bruk én commit for alle filene. Ingen build eller npm nødvendig.

Vent på at GitHub Pages er ferdig med publisering. Åpne den eksisterende HTTPS-nettadressen i Safari. Til første installasjon og oppdatering må mobilen være på nett. Se etter v0.5 nederst og «Klar for bruk uten nett». Åpne deretter webappen via hjemskjermen og sjekk samme status der (Safari og installert app kan ha separat lagring). Hvis ikonet fortsatt er gammelt: fjern kun den gamle snarveien fra hjemskjermen, åpne siden på nytt i Safari, velg Del → Legg til på Hjem-skjerm og eventuelt Åpne som nettapp.

## Test
- Start flere nye spill med 2–6 spillere. Hver spiller skal kunne begynne; deretter fortsetter turene i registrert rekkefølge.
- Aktiver lyden. Under spin skal bare korte mekaniske klikk høres; den kontinuerlige støyen er fjernet.
- Avslutt, start på nytt, og test lyd igjen.
- Når «Klar for bruk uten nett» vises i den installerte appen, avslutt appen, slå på flymodus og åpne den igjen. Spill et par runder.
- Test både normal avslutning og avslutning ved siste glass.

## Senere oppdateringer
Øk footer-versjonen i index.html og VERSION i sw.js ved hver utgivelse. Oppdater samtidig listen paths i sw.js dersom filer endres. Last opp alle filene samlet. Installer oppdatering vises utenfor pågående spill når den nye versjonen er klargjort. Ingen automatisk omlasting midt i spillet.

Service worker krever HTTPS (eller localhost). Åpning rett fra et lokalt filsystem gir ikke offline-installasjon. iOS kan rydde nettappens lokale lagring; åpne online igjen hvis cache er fjernet. Spillet lagres ikke ved lukking ennå.
