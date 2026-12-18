# Shot Roulette v0.8 – Natural Finish

Basert på v0.7. Designet, animasjonsbanen, spillets regler og sannsynligheter er ellers uendret.

## Nytt i v0.8

- De to roulette-land-lydene er fjernet. Spinnet avsluttes med den eksisterende sprettlyden, som fades ut ved eller før ballens låsing i vinnerfeltet. Ingen separat fysisk trefflyd etter at ballen har stoppet. Et kort, originalt, dempet pling signaliserer at hjulet står stille og resultatet vises. Plinget følger lydknappen.
- Vibrasjon og gullmarkering ved landing er beholdt.
- De fem gjenværende opplastede WAV-filene er uendret, og et nytt 0,26 sekunders resultatsignal er inkludert.
- Diskret utviklerkreditering i footeren: Created by Nils Fredrik Andersen.

## Oppdater GitHub Pages
Pakk ut ZIP-filen. Last opp **innholdet** til samme publiseringsmappe som den eksisterende index.html (vanligvis repository-roten på main). Erstatt den gamle index.html. Behold mappene icons/ og audio/ med de seks WAV-filene som følger med. De to gamle roulette-land-filene kan slettes fra GitHub; de brukes ikke lenger. Legg service worker, manifest, JavaScript- og CSS-filer ved siden av index.html. Mappestrukturen må beholdes. Bruk én commit for alle filene. Ingen build eller npm nødvendig.

Vent på at GitHub Pages er ferdig med publisering. Åpne den eksisterende HTTPS-nettadressen i Safari. Til første installasjon og oppdatering må mobilen være på nett. Se etter eventuell «Installer oppdatering»-knapp utenfor spillet, trykk den ved behov, og kontroller deretter at det står v0.8 nederst og «Klar for bruk uten nett». Åpne deretter webappen via hjemskjermen og sjekk samme status der (Safari og installert app kan ha separat lagring). Hvis ikonet fortsatt er gammelt: fjern kun den gamle snarveien fra hjemskjermen, åpne siden på nytt i Safari, velg Del → Legg til på Hjem-skjerm og eventuelt Åpne som nettapp.

## Test
- Start flere nye spill med 2–6 spillere. Hver spiller skal kunne begynne; deretter fortsetter turene i registrert rekkefølge.
- Aktiver lyd. Spinn flere ganger og lytt til rulling, deflektortreff og sprett. Sprettlyden skal dø ut uten en ekstra fysisk klingelyd når ballen har falt på plass. Et kort pling skal høres når hjulet står stille og resultatet er klart. Variantene velges tilfeldig; samme variant kan komme flere ganger på rad. Slå lyd av og på midt under rullingen.
- Se at kulen lander på tallet i resultatet, og følger hjulet før stopp. Vinnerfeltet skal markeres i gull.
- På en kompatibel mobil: verifiser at vibrasjon skjer én gang ved landing og kan slås av.
- Avslutt, start på nytt, og test lyd igjen.
- Når «Klar for bruk uten nett» vises i den installerte appen, avslutt appen, slå på flymodus og åpne den igjen. Spill et par runder.
- Test både normal avslutning og avslutning ved siste glass.

## Kontroller før levering
3700 simulerte animasjonsbaner over alle 37 felt: korrekt sluttplassering og gyldige lydfaser. Simulert lydavspilling kontrollerer at ingen landingslyd starter ved capture, og resultatsignalet spilles én gang etter at hjulet er stoppet. Service worker testet med simulert cache og versjonsoppdatering. Faktisk avspilling på iPhone er ikke verifisert; test etter publisering.

## Senere oppdateringer
Øk footer-versjonen i index.html og VERSION i sw.js ved hver utgivelse. Oppdater samtidig listen paths i sw.js dersom filer endres. Last opp alle filene samlet. Installer oppdatering vises utenfor pågående spill når den nye versjonen er klargjort. Ingen automatisk omlasting midt i spillet.

Service worker krever HTTPS (eller localhost). Åpning rett fra et lokalt filsystem gir ikke offline-installasjon. iOS kan rydde nettappens lokale lagring; åpne online igjen hvis cache er fjernet. Spillet lagres ikke ved lukking ennå.
