# Shot Roulette v0.9 – Auto Save

Basert på v0.8. Hjulets animasjon, lydeffekter, spillmodell, tallfordeling og utviklerkreditering er beholdt.

## Nytt i v0.9

- Automatisk lagring av ett uavsluttet spill, inkludert navn i akkurat dette spillet, aktiv spiller, glass, statistikk, siste ti spinn, resultat som venter på bekreftelse, og valgte personer ved 0.
- Startskjerm med «Fortsett spill» eller «Start nytt spill» når et uavsluttet spill finnes. Forkasting krever bekreftelse.
- Ved avbrutt spinn lagres allerede trukket tall og sluttposisjon før animasjonen. Gjenopptak viser det samme resultatet direkte, uten å trekke på nytt eller telle det to ganger.
- Automatisk lagring av antall spillere, antall glass, sannsynlighetsmodus, nullsjanse, lyd og vibrasjon. Tidligere spillernavn og ferdige spill lagres ikke. Gjeldende spill fjernes ved manuell eller automatisk avslutning.
- Lokal lagring på denne enheten i appens opprinnelse og publiseringsmappe. Ingen konto, skytjeneste eller nettforbindelse kreves. Advarsel vises dersom lagring mislykkes; spillet kan fortsatt brukes.
- Vibrasjon: én kort puls (55 ms) idet resultatet vises, uavhengig av lyd. Valg og testknapp vises når nettleseren tilbyr standard Vibration API. Webapper på iPhone/Safari støtter ikke denne API-en, så fysisk vibrasjon kan ikke garanteres der. Det vises en kort beskjed i nettlesere uten støtte.
- Service worker oppdatert slik at også den nye lokale lagringsmodulen (storage.js) fungerer uten nett.

## Oppdater GitHub Pages
Pakk ut ZIP-filen. Last opp **innholdet** til samme publiseringsmappe som den eksisterende index.html (vanligvis repository-roten på main). Erstatt den gamle index.html. Behold mappene icons/ og audio/ med de seks WAV-filene som følger med. De to gamle roulette-land-filene kan slettes fra GitHub; de brukes ikke lenger. Legg service worker, manifest, JavaScript- og CSS-filer ved siden av index.html. Mappestrukturen må beholdes. Bruk én commit for alle filene. Ingen build eller npm nødvendig.

Vent på at GitHub Pages er ferdig med publisering. Åpne den eksisterende HTTPS-nettadressen i Safari. Til første installasjon og oppdatering må mobilen være på nett. Se etter eventuell «Installer oppdatering»-knapp utenfor spillet, trykk den ved behov, og kontroller deretter at det står v0.9 nederst og «Klar for bruk uten nett». Åpne deretter webappen via hjemskjermen og sjekk samme status der (Safari og installert app kan ha separat lagring). Hvis ikonet fortsatt er gammelt: fjern kun den gamle snarveien fra hjemskjermen, åpne siden på nytt i Safari, velg Del → Legg til på Hjem-skjerm og eventuelt Åpne som nettapp.

## Test på mobil
1. Velg antall spillere og glass, spillmodus, nullsjanse og lyd. Lukk appen før spillet starter. Åpne igjen: innstillingene skal være beholdt, navnefeltene tomme.
2. Start med navn og spill et par runder. Lukk appen og åpne den igjen. Velg Fortsett spill. Bekreft at navn, tur, statistikk, glass og siste resultater stemmer.
3. Lukk appen midt i et spinn (ikke bare bytt til en annen app). Ved gjenopptak skal resultatet vises med det allerede trukne tallet, uten et nytt spinn eller et ekstra telt spinn.
4. Lukk appen mens et resultat venter på bekreftelse. Gjenoppta og bekreft. Glasset og statistikken skal endres én gang. Ved 0 skal eventuelle allerede valgte avkrysninger være gjenopprettet.
5. Start et nytt spill fra gjenopptaksskjermen. Avbryt først bekreftelsen og verifiser at lagringen består. Velg deretter Forkast og start nytt.
6. Avslutt manuelt og test automatisk avslutning på siste glass. Ved ny åpning skal det ikke finnes et pågående spill, og navn skal ikke være husket.
7. Hvis vibrasjonsfunksjonen vises, bruk Test vibrasjon og spinn. Det skal sendes én kort vibrasjon når resultatet vises, også med lyd av. Slå av vibrasjon og test igjen.
8. Når «Klar for bruk uten nett» vises i den installerte appen, avslutt appen, slå på flymodus, åpne igjen og test gjenopptak.

## Kontroller før levering
Simulerte DOM-, lagrings- og spillehendelser: oppstart, innstillinger, avbrudd under alle 37 mulige spinnresultater, avbrudd mellom resultat og bekreftelse, 0 med individuelle valg, tomt glass, stå over, manuell/automatisk avslutning, forkasting, vibrasjon på/av og manglende støtte, ødelagt/blokkert lagring. 3700 simulerte bevegelsesbaner testet. Service worker testet med simulert cacheoppdatering v0.8→v0.9 og frakoblet tilgang til storage.js og lydene. Ingen fysisk iPhone eller nettleser med vibrasjonsmotor var tilgjengelig for testing; test på egen enhet etter publisering.

## Senere oppdateringer
Øk footer-versjonen i index.html og VERSION i sw.js ved hver utgivelse. Oppdater samtidig listen paths i sw.js dersom filer endres. Last opp alle filene samlet. Installer oppdatering vises utenfor pågående spill når den nye versjonen er klargjort. Ingen automatisk omlasting midt i spillet.

Service worker krever HTTPS (eller localhost). Åpning rett fra et lokalt filsystem gir ikke offline-installasjon. iOS kan rydde nettappens lokale lagring; åpne online igjen hvis cache er fjernet. Lokal lagring kan også bli slettet av nettleseren eller brukeren. Bruk én aktiv app/nettleser om gangen; ingen synkronisering mellom enheter eller faner. Ved en fremtidig endring av lagringsformatet må eksisterende v0.9-sesjoner migreres før oppdatering.
