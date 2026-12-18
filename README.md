# Shot Roulette v0.12.2 – ElevenLabs-oppstartslyd

Basert på den testede v0.10. v0.11 er spillematten som testes separat; den krever ingen endringer i appen.

## Nytt i v0.12.2

- Oppstartslyden er erstattet med Nils sin valgte 3,0 sekunders ElevenLabs-variant (48 kHz, stereo, PCM 16-bit). Originalfilen er inkludert uten endring i lyd, volum eller varighet.
- Introen varer fortsatt 3,32 sekunder. Alle animasjons- og spillfunksjoner og tidligere lagrede spill er uendret.
- Lydfilen ligger på samme sti (audio/roulette-intro.wav). Cacheversjonen er økt slik at den nye lydfilen lastes ved oppdatering.

## Tidligere nytt i v0.12.1

- Samme introanimasjon, rotorhastighet, inn-toning og ut-toning som v0.12. Den ferdige oppstartsskjermen vises 1,5 sekunder lenger før den tones bort. Total varighet ca. 3,32 sekunder.
- Ny original lydfil audio/roulette-intro.wav (2,3 sekunder), en diskret stigende klang med varm avslutning. Introlyden følger den eksisterende innstillingen Lydeffekter. Slå den på og åpne appen på nytt for å prøve.
- Safari og andre nettlesere kan blokkere automatisk avspilling. Hvis avspilling krever et skjermtrykk, vises «Spill intro med lyd» diskret nederst på oppstartsskjermen. Et trykk på knappen starter samme intro på nytt med lyd. Ingen handling er nødvendig for å gå videre til menyen.
- Hvis audiofilen mangler, lastes langsomt eller lyd blokkeres, fungerer introen og appen fortsatt. Andre trykk på introen hopper over og stopper lyden. Redusert bevegelse hopper over hele introen, inkludert lyden.
- Spillfunksjonene og automatisk lagring er uendret. Den nye lydfilen er inkludert i offline-cachen.

## Tidligere nytt i v0.12

- Ca. 1,8 sekunders oppstart: det eksisterende roulettehjulet tones og skaleres inn, rotoren bremser opp, navn og utviklerkreditering vises, deretter tones skjermen bort.
- Introen kjøres én gang per ny sidelasting, også ved offline-oppstart. Ingen intro ved nytt spill eller ved retur til menyen i samme sidelasting. En full omlasting kan vise introen igjen.
- Trykk på introen for å hoppe over, eller bruk Escape på tastatur. Brukere med redusert bevegelse får menyen direkte.
- Ingen ny lyd, vibrasjon eller trekk av roulette-resultat under introen. Introen bruker en separat kopi av hjulet. Lagring, spillregler, lyd, Refill Mode og øvrige PWA-funksjoner er uendret.
- Lokal lagring fra v0.10 er fullt kompatibel. Service worker cacher intro.js sammen med de andre appfilene.

## Nytt i v0.10

- Spillmodus velges ved oppstart: Classic Mode eller Refill Mode. Den separate sannsynlighetsmodusen (klassisk/adaptiv) kan brukes i begge. Classic Mode oppfører seg som før.
- I Refill Mode kan tomme glass fylles på når som helst mellom ferdigregistrerte turer, også mens andre glass fortsatt er fulle. Trykk «Registrer påfyll», velg de glassene som faktisk er fylt på (eller velg alle tomme) og bekreft. Ingen påfyll registreres før bekreftelse. Påfyll endrer ikke turrekkefølgen eller spillerstatistikken.
- Når alle glassene er tomme i Refill Mode, settes nye spinn på pause. Velg påfyll eller «Avslutt uten påfyll». Vanlig «Avslutt spill» kan også brukes mellom spinn.
- Adaptiv sannsynlighet regnes på nytt etter påfyll. Nullsannsynlighet og klassisk sannsynlighet er uendret.
- Oppsummeringen viser alle bekreftede tømminger av spillglass og antall glass som er fylt på gjennom hele Refill-spillet, ikke bare antallet glass som er tomme ved slutten. Null håndteres separat, som tidligere.
- Automatisk lagring inkluderer valgt spillmodus og påfyll. Gamle v0.9-sesjoner gjenopprettes automatisk som Classic Mode. Ferdige spill og tidligere spillernavn arkiveres ikke.

## Oppdater GitHub Pages
Pakk ut ZIP-filen. Last opp **innholdet** til samme publiseringsmappe som den eksisterende index.html (vanligvis repository-roten på main). Erstatt den gamle index.html. Behold mappene icons/ og audio/ med de seks WAV-filene som følger med. De to gamle roulette-land-filene kan slettes fra GitHub; de brukes ikke lenger. Legg service worker, manifest, JavaScript- og CSS-filer ved siden av index.html. Mappestrukturen må beholdes. Bruk én commit for alle filene. Ingen build eller npm nødvendig.

Vent på at GitHub Pages er ferdig med publisering. Åpne den eksisterende HTTPS-nettadressen i Safari. Til første installasjon og oppdatering må mobilen være på nett. Se etter eventuell «Installer oppdatering»-knapp utenfor spillet, trykk den ved behov, og kontroller deretter at det står v0.12.2 nederst og «Klar for bruk uten nett». Åpne deretter webappen via hjemskjermen og sjekk samme status der (Safari og installert app kan ha separat lagring). Hvis ikonet fortsatt er gammelt: fjern kun den gamle snarveien fra hjemskjermen, åpne siden på nytt i Safari, velg Del → Legg til på Hjem-skjerm og eventuelt Åpne som nettapp.

## Test på mobil – v0.12.1
1. Kontroller at introen er den samme som før, men dveler ca. 1,5 sekunder lenger.
2. Aktiver Lydeffekter i spilloppsettet, lukk appen og åpne den på nytt. Hør om den korte klangen passer til introen. Hvis nettleseren blokkerer autoplay, trykk «Spill intro med lyd». Introen skal starte på nytt med lyd.
3. Slå av Lydeffekter og gjør ny oppstart. Introen skal være stille.
4. Trykk utenfor lydknappen under introen. Oppstarten skal avsluttes straks, uten lyd som spiller videre.
5. Prøv en ny oppstart offline etter at service worker er ferdig med oppdateringen.

## Tidligere introtest – v0.12
1. Åpne appen fra hjemskjermen etter oppdatering. Sjekk at hjulet roterer mykt, at tittelen vises og at introen etter ca. 1,8 sekunder går videre til menyen eller «Pågående spill».
2. Åpne et pågående spill fra v0.10. Kontroller at spillere, tur, glass og statistikk er bevart.
3. Avslutt et spill og start et nytt. Introen skal ikke vises igjen med mindre dokumentet lastes på nytt.
4. Lukk appen for en helt ny oppstart, og trykk på introen for å hoppe over.
5. Hvis den er klargjort for bruk uten nett, prøv en ny oppstart i flymodus.
6. Sjekk animasjonen i Safari og på hjemskjermen. Aktiver eventuelt Reduser bevegelse i mobilens tilgjengelighetsinnstillinger; da skal introen hoppes over.

## Regresjonstest for spillmodus
1. Velg Classic Mode. Sjekk at spillet fremdeles avsluttes automatisk når siste glass tømmes.
2. Velg Refill Mode med f.eks. fire glass. Registrer noen spinn og bekreft bare glass som faktisk er tømt. Mens noen glass fortsatt er fulle, trykk «Registrer påfyll» og velg ett eller flere tomme glass som er fylt på. Bekreft. Kontroller at status, odds og antall glass endres, men ikke tur eller spillerstatistikk.
3. Velg alle tomme glass og registrer påfyll. Avbryt også en påfyllsregistrering for å kontrollere at glassene ikke endres uten bekreftelse.
4. Tøm alle glassene i Refill Mode. Spillet skal vente på påfyll eller «Avslutt uten påfyll», ikke avsluttes automatisk. Test begge valg.
5. Lukk appen og gjenoppta etter et påfyll, et tomt sett og et avbrutt spinn. Gjenoppta også et eventuelt pågående v0.9-spill etter oppdateringen.
6. Avslutt og sjekk at alle registrerte tømminger og påfyll telles gjennom hele spillet. Null og personlige valg fungerer som tidligere; separate glass brukt ved null regnes ikke som refill-glass.
7. Etter at appen er klargjort for bruk uten nett: slå på flymodus og test Refill Mode og gjenopptak. Viktig: både Classic- og Refill Mode tillater at alle kan stå over eller bruke alkoholfritt.

## Kontroller før levering (v0.12.2)
Kontrollert at den valgte lyden i ZIP-filen er identisk med originalen, at WAV-filen er gyldig og varer 3,0 sekunder, at introens timing er uendret, at cacheversjonen er oppdatert, og at alle øvrige spillfiler er identiske med v0.12.1. Faktisk lydavspilling på iPhone må fortsatt testes.

## Tidligere kontroller (v0.12.1)
Automatiske tester: animasjonskeyframes og easing uendret med 1,50 sekunder økt ut-toningsforsinkelse; avspilling når lydeffekter er på; avvikling av lyd ved hopp over; håndtering av blokkert autoplay med eksplisitt omstart; lyd av, redusert bevegelse, skjult dokument, lastesvikt og treg lyd; validering av alle offline-cachefiler og kompatibilitet med v0.10-lagring. WAV-filen er validert (PCM, 32 kHz, mono, 2,3 sekunder, uten clipping). Ingen faktisk nettleser tilgjengelig i utviklingsmiljøet; avspilling og visuell timing må testes på iPhone.

## Tidligere kontroller (v0.12)
Automatiserte enhetstester av introduksjonens SVG-kopi, unike ID-er, avslutning av intro, trykk, Escape, skjult dokument, redusert bevegelse og tidsavbrudd er bestått. Kontrollert at appen kan laste gyldige v0.10-sesjoner for begge moduser, og at alle cachefiler finnes. Spill-, lagrings-, lyd- og bevegelsesmodulene er identiske med v0.10. JavaScript-syntaksen er kontrollert. En faktisk nettleser var ikke tilgjengelig i utviklingsmiljøet; visuell animasjon og offline-kjøring må derfor testes på ekte enhet.

## Tidligere kontroller (v0.10)
Simulert spill med påfyll av enkeltglass og alle tomme glass, avbrutt registrering, påfyll før alle glass er tomme, sperre mot påfyll under spinn og uavklarte resultater, tomt sett, gjenopptak og avslutning. Klassisk og adaptiv sannsynlighet testet, samt migrering av et faktisk v0.9-lagringsformat med et ventende 0-resultat og valgte spillere. Alle 74 kombinasjoner av de 37 spinntallene og de to spillmodusene ble testet ved avbrutt spinn. Alle filer som service worker skal cache finnes. Ingen fysisk mobilnettleser var tilgjengelig for testing.

## Senere oppdateringer
Øk footer-versjonen i index.html og VERSION i sw.js ved hver utgivelse. Oppdater samtidig listen paths i sw.js dersom filer endres. Last opp alle filene samlet. Installer oppdatering vises utenfor pågående spill når den nye versjonen er klargjort. Ingen automatisk omlasting midt i spillet.

Service worker krever HTTPS (eller localhost). Åpning rett fra et lokalt filsystem gir ikke offline-installasjon. iOS kan rydde nettappens lokale lagring; åpne online igjen hvis cache er fjernet. Lokal lagring kan også bli slettet av nettleseren eller brukeren. Bruk én aktiv app/nettleser om gangen; ingen synkronisering mellom enheter eller faner. v0.9-lagringer migreres automatisk til v0.10 som Classic Mode. Ved senere endringer i lagringsformatet må eksisterende sesjoner fortsatt migreres.
