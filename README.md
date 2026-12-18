# Shot Roulette v0.7 – Recorded Sound Effects

Basert på v0.6. Design, animasjonsbane, varighet (ca. 7,4–8,05 sekunder), spillregler, tallfordeling, sannsynlighetsmodell, vibrasjon og tilfeldig startspiller er beholdt.

## Nytt i v0.7

- Alle syv opplastede WAV-filer er inkludert i audio/. De erstatter de syntetiske lydeffektene fra v0.6.
- Rulling (én variant): varigheten tilpasses animasjonen frem til første deflektortreff.
- Deflektor, sprett og landing (to varianter av hver): én tilfeldig variant per fase. Hver innspilling kan inneholde flere treff, og spilles derfor ikke om igjen ved hver individuelle bevegelse.
- Myke avslutninger mellom lydfasene; ingen kontinuerlige lydsløyfer.
- Lydfilene lastes når lyd slås på. Samme lydkontekst og bank gjenbrukes mellom spill, og konteksten gjenopptas ved brukertrykk.
- Lydknappen stopper aktive lyder umiddelbart. Ved ny aktivering under rulling fortsetter lyden fra riktig tidsposisjon. Hvis lydfilene ikke lastes, fortsetter spillet likevel.
- Alle lydene er inkludert i service worker-cachen for bruk uten nett etter at appen er oppdatert.

## Oppdater GitHub Pages
Pakk ut ZIP-filen. Last opp **innholdet** til samme publiseringsmappe som den eksisterende index.html (vanligvis repository-roten på main). Erstatt den gamle index.html. Behold mappen icons/ og den nye mappen audio/ med alle syv WAV-filene. Legg service worker, manifest, JavaScript- og CSS-filer ved siden av index.html. Mappestrukturen må beholdes. Bruk én commit for alle filene. Ingen build eller npm nødvendig.

Vent på at GitHub Pages er ferdig med publisering. Åpne den eksisterende HTTPS-nettadressen i Safari. Til første installasjon og oppdatering må mobilen være på nett. Se etter eventuell «Installer oppdatering»-knapp utenfor spillet, trykk den ved behov, og kontroller deretter at det står v0.7 nederst og «Klar for bruk uten nett». Åpne deretter webappen via hjemskjermen og sjekk samme status der (Safari og installert app kan ha separat lagring). Hvis ikonet fortsatt er gammelt: fjern kun den gamle snarveien fra hjemskjermen, åpne siden på nytt i Safari, velg Del → Legg til på Hjem-skjerm og eventuelt Åpne som nettapp.

## Test
- Start flere nye spill med 2–6 spillere. Hver spiller skal kunne begynne; deretter fortsetter turene i registrert rekkefølge.
- Aktiver lyd. Spinn flere ganger og lytt til rulling, deflektortreff, sprett og landing. Variantene velges tilfeldig; samme variant kan komme flere ganger på rad. Slå lyd av og på midt under rullingen.
- Se at kulen lander på tallet i resultatet, og følger hjulet før stopp. Vinnerfeltet skal markeres i gull.
- På en kompatibel mobil: verifiser at vibrasjon skjer én gang ved landing og kan slås av.
- Avslutt, start på nytt, og test lyd igjen.
- Når «Klar for bruk uten nett» vises i den installerte appen, avslutt appen, slå på flymodus og åpne den igjen. Spill et par runder.
- Test både normal avslutning og avslutning ved siste glass.

## Kontroller før levering
3700 simulerte animasjonsbaner over alle 37 felt: korrekt sluttplassering og gyldige lydfaser. Spillsimulering med lydsekvens, nytt spill, av/på under spinn, redusert bevegelse og manglende lydfil bestod. Service worker testet med simulert cache og v0.6→v0.7-aktivering; alle syv WAV-filer kunne lastes frakoblet. De originale WAV-filene er kontrollert som stereo PCM 16-bit, 48 kHz og er uendret. Faktisk avspilling på mobil, lydnivå og opplevd timing er ikke verifisert i en fysisk nettleser; test på iPhone etter publisering.

## Senere oppdateringer
Øk footer-versjonen i index.html og VERSION i sw.js ved hver utgivelse. Oppdater samtidig listen paths i sw.js dersom filer endres. Last opp alle filene samlet. Installer oppdatering vises utenfor pågående spill når den nye versjonen er klargjort. Ingen automatisk omlasting midt i spillet.

Service worker krever HTTPS (eller localhost). Åpning rett fra et lokalt filsystem gir ikke offline-installasjon. iOS kan rydde nettappens lokale lagring; åpne online igjen hvis cache er fjernet. Spillet lagres ikke ved lukking ennå.
