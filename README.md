# Shot Roulette v0.10 – Refill Mode

Basert på v0.9. Animasjon, lyder, vibrasjon, tallfordeling, sannsynlighetsmodeller og utviklerkreditering er beholdt.

## Nytt i v0.10

- Spillmodus velges ved oppstart: Classic Mode eller Refill Mode. Den separate sannsynlighetsmodusen (klassisk/adaptiv) kan brukes i begge. Classic Mode oppfører seg som før.
- I Refill Mode kan tomme glass fylles på når som helst mellom ferdigregistrerte turer, også mens andre glass fortsatt er fulle. Trykk «Registrer påfyll», velg de glassene som faktisk er fylt på (eller velg alle tomme) og bekreft. Ingen påfyll registreres før bekreftelse. Påfyll endrer ikke turrekkefølgen eller spillerstatistikken.
- Når alle glassene er tomme i Refill Mode, settes nye spinn på pause. Velg påfyll eller «Avslutt uten påfyll». Vanlig «Avslutt spill» kan også brukes mellom spinn.
- Adaptiv sannsynlighet regnes på nytt etter påfyll. Nullsannsynlighet og klassisk sannsynlighet er uendret.
- Oppsummeringen viser alle bekreftede tømminger av spillglass og antall glass som er fylt på gjennom hele Refill-spillet, ikke bare antallet glass som er tomme ved slutten. Null håndteres separat, som tidligere.
- Automatisk lagring inkluderer valgt spillmodus og påfyll. Gamle v0.9-sesjoner gjenopprettes automatisk som Classic Mode. Ferdige spill og tidligere spillernavn arkiveres ikke.

## Oppdater GitHub Pages
Pakk ut ZIP-filen. Last opp **innholdet** til samme publiseringsmappe som den eksisterende index.html (vanligvis repository-roten på main). Erstatt den gamle index.html. Behold mappene icons/ og audio/ med de seks WAV-filene som følger med. De to gamle roulette-land-filene kan slettes fra GitHub; de brukes ikke lenger. Legg service worker, manifest, JavaScript- og CSS-filer ved siden av index.html. Mappestrukturen må beholdes. Bruk én commit for alle filene. Ingen build eller npm nødvendig.

Vent på at GitHub Pages er ferdig med publisering. Åpne den eksisterende HTTPS-nettadressen i Safari. Til første installasjon og oppdatering må mobilen være på nett. Se etter eventuell «Installer oppdatering»-knapp utenfor spillet, trykk den ved behov, og kontroller deretter at det står v0.10 nederst og «Klar for bruk uten nett». Åpne deretter webappen via hjemskjermen og sjekk samme status der (Safari og installert app kan ha separat lagring). Hvis ikonet fortsatt er gammelt: fjern kun den gamle snarveien fra hjemskjermen, åpne siden på nytt i Safari, velg Del → Legg til på Hjem-skjerm og eventuelt Åpne som nettapp.

## Test på mobil
1. Velg Classic Mode. Sjekk at spillet fremdeles avsluttes automatisk når siste glass tømmes.
2. Velg Refill Mode med f.eks. fire glass. Registrer noen spinn og bekreft bare glass som faktisk er tømt. Mens noen glass fortsatt er fulle, trykk «Registrer påfyll» og velg ett eller flere tomme glass som er fylt på. Bekreft. Kontroller at status, odds og antall glass endres, men ikke tur eller spillerstatistikk.
3. Velg alle tomme glass og registrer påfyll. Avbryt også en påfyllsregistrering for å kontrollere at glassene ikke endres uten bekreftelse.
4. Tøm alle glassene i Refill Mode. Spillet skal vente på påfyll eller «Avslutt uten påfyll», ikke avsluttes automatisk. Test begge valg.
5. Lukk appen og gjenoppta etter et påfyll, et tomt sett og et avbrutt spinn. Gjenoppta også et eventuelt pågående v0.9-spill etter oppdateringen.
6. Avslutt og sjekk at alle registrerte tømminger og påfyll telles gjennom hele spillet. Null og personlige valg fungerer som tidligere; separate glass brukt ved null regnes ikke som refill-glass.
7. Etter at appen er klargjort for bruk uten nett: slå på flymodus og test Refill Mode og gjenopptak. Viktig: både Classic- og Refill Mode tillater at alle kan stå over eller bruke alkoholfritt.

## Kontroller før levering
Simulert spill med påfyll av enkeltglass og alle tomme glass, avbrutt registrering, påfyll før alle glass er tomme, sperre mot påfyll under spinn og uavklarte resultater, tomt sett, gjenopptak og avslutning. Klassisk og adaptiv sannsynlighet testet, samt migrering av et faktisk v0.9-lagringsformat med et ventende 0-resultat og valgte spillere. Alle 74 kombinasjoner av de 37 spinntallene og de to spillmodusene ble testet ved avbrutt spinn. Alle filer som service worker skal cache finnes. Ingen fysisk mobilnettleser var tilgjengelig for testing.

## Senere oppdateringer
Øk footer-versjonen i index.html og VERSION i sw.js ved hver utgivelse. Oppdater samtidig listen paths i sw.js dersom filer endres. Last opp alle filene samlet. Installer oppdatering vises utenfor pågående spill når den nye versjonen er klargjort. Ingen automatisk omlasting midt i spillet.

Service worker krever HTTPS (eller localhost). Åpning rett fra et lokalt filsystem gir ikke offline-installasjon. iOS kan rydde nettappens lokale lagring; åpne online igjen hvis cache er fjernet. Lokal lagring kan også bli slettet av nettleseren eller brukeren. Bruk én aktiv app/nettleser om gangen; ingen synkronisering mellom enheter eller faner. v0.9-lagringer migreres automatisk til v0.10 som Classic Mode. Ved senere endringer i lagringsformatet må eksisterende sesjoner fortsatt migreres.
