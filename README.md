# Shot Roulette v0.6 – Realistic Roulette

Basert på godkjent v0.5. Spillregler, tallfordeling, sannsynlighetsmodell og tilfeldig startspiller er uendret.

- Ny bevegelsesmodell: akselerasjon, ytterbane, gradvis fall, avtagende sprett, og kule som følger det roterende hjulet før stopp. Varighet ca. 7,4–8,05 sekunder med litt variasjon.
- Vinnerfelt markert i gull på hjulet, og resultatets tall gjort større.
- Originale, korte, fysisk inspirerte lydeffekter i sound.js; ingen kontinuerlig lydsløyfe eller eksterne lydfiler. Dette er syntetiske lydeffekter, ikke opptak.
- Valgfri kort vibrasjon der nettleseren støtter Vibration API. Støttes ikke i Safari på iPhone; valget skjules der.
- Nye lokale filer motion.js og sound.js, cachet av service worker for offlinebruk.


## Oppdater GitHub Pages
Pakk ut ZIP-filen. Last opp **innholdet** til samme publiseringsmappe som den eksisterende index.html (vanligvis repository-roten på main). Erstatt den gamle index.html. Behold mappen icons/ med de fire PNG-filene, og legg service worker, manifest, JavaScript- og CSS-filer ved siden av index.html. Bruk én commit for alle filene. Ingen build eller npm nødvendig.

Vent på at GitHub Pages er ferdig med publisering. Åpne den eksisterende HTTPS-nettadressen i Safari. Til første installasjon og oppdatering må mobilen være på nett. Se etter eventuell «Installer oppdatering»-knapp utenfor spillet, trykk den ved behov, og kontroller deretter at det står v0.6 nederst og «Klar for bruk uten nett». Åpne deretter webappen via hjemskjermen og sjekk samme status der (Safari og installert app kan ha separat lagring). Hvis ikonet fortsatt er gammelt: fjern kun den gamle snarveien fra hjemskjermen, åpne siden på nytt i Safari, velg Del → Legg til på Hjem-skjerm og eventuelt Åpne som nettapp.

## Test
- Start flere nye spill med 2–6 spillere. Hver spiller skal kunne begynne; deretter fortsetter turene i registrert rekkefølge.
- Aktiver lyd. Se at lyden følger kulens ytterbane, sprett og landing, og at ingen kontinuerlig summelyd høres.
- Se at kulen lander på tallet i resultatet, og følger hjulet før stopp. Vinnerfeltet skal markeres i gull.
- På en kompatibel mobil: verifiser at vibrasjon skjer én gang ved landing og kan slås av.
- Avslutt, start på nytt, og test lyd igjen.
- Når «Klar for bruk uten nett» vises i den installerte appen, avslutt appen, slå på flymodus og åpne den igjen. Spill et par runder.
- Test både normal avslutning og avslutning ved siste glass.

## Kontroller før levering
3700 simulerte animasjonsbaner over alle 37 felt: korrekt sluttplassering og låsing i feltet. Spillsimulering med null, tomt/fullt glass, lyd av/på, nytt spill, automatisk avslutning og redusert bevegelse bestod. Service worker testet med simulert cache og v0.5→v0.6-aktivering. Ikke testet i fysisk mobilnettleser eller med faktisk lydutgang.

## Senere oppdateringer
Øk footer-versjonen i index.html og VERSION i sw.js ved hver utgivelse. Oppdater samtidig listen paths i sw.js dersom filer endres. Last opp alle filene samlet. Installer oppdatering vises utenfor pågående spill når den nye versjonen er klargjort. Ingen automatisk omlasting midt i spillet.

Service worker krever HTTPS (eller localhost). Åpning rett fra et lokalt filsystem gir ikke offline-installasjon. iOS kan rydde nettappens lokale lagring; åpne online igjen hvis cache er fjernet. Spillet lagres ikke ved lukking ennå.
