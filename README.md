# Shot Roulette v1.0

Created by Nils Fredrik Andersen.

Mobiltilpasset nettapp for et fysisk rouletteoppsett med nummererte glass. Designet for bruk fra hjemskjermen på telefonen. Ingen konto, serverdatabase, pengeinnsats eller build-prosess.

## Spillefunksjoner

- Europeisk roulette med 37 mulige utfall (0–36), røde/svarte felter og grønn 0. Spillerne velger 2–6 deltakere og 1–16 fysiske glass.
- Classic Mode: spillet avsluttes når siste glass er registrert tomt. Refill Mode: registrer faktisk påfyll av enkelte eller alle tomme glass når som helst mellom ferdigregistrerte turer. Et helt tomt sett i Refill Mode venter på påfyll eller avslutning.
- Sannsynlighetsmodus er separat fra spillmodus: klassisk (1/37 per tall) eller adaptiv (fordel til fulle glass øker gradvis). I adaptiv modus kan nullsannsynligheten velges til 1/37 eller 1/20. Alle tall kan fortsatt trekkes.
- Tallfordelingen vises i appen. Bruk plassene 1–N på et nummerert 4 × 4-oppsett når N glass er valgt. Ved 16 glass har glass 10 tallene 6 og 31. Ved andre antall fordeles de 36 vanlige tallene på nytt; matten trenger derfor bare plassnummer. Null bruker separate glass.
- Spilleren kan bekrefte, stå over eller bruke alkoholfritt. Ved null registreres bare de som faktisk valgte å ta et separat shot. Oppsummeringen viser bekreftede shots, spinn og tømte glass. Refill Mode viser også antall påfyll.
- Fysisk inspirert hjulbevegelse, opplastede roulette-lydeffekter og diskret resultatpling. Vibrasjon når nettleseren støtter det; av/på i oppsettet. På iPhone er vibrasjon via nettapp begrenset.
- Automatisk lokal lagring av innstillinger og pågående spill. Ingen arkiv over ferdige spill eller tidligere spillernavn. Et avbrutt spinn beholder det allerede trukne resultatet.
- Automatisk, stille oppstartsanimasjon på 3,32 sekunder. Trykk på introen for å hoppe over; den vises ikke ved nytt spill i samme sidelasting. Redusert bevegelse hopper over introen og viser endelig spinresultat uten rask animasjon.
- Offline-støtte etter at nettappen er klargjort.

## Nytt i v1.0

- Strammere oppsett: antall spillere og glass ved siden av hverandre, kortere valg for sannsynlighet, tallfordeling før «Start spill» og instruksjon som følger valgt antall glass.
- Bedre lesbarhet for tomme glass og siste spinn på små skjermer. Større berøringsflater på detaljer og innstillinger.
- Fokus følger skjermbytte og neste relevante kontroll etter registrert resultat/påfyll. Bedre tilgjengelighetsmerking av historikk og overskrifter.
- Redusert bevegelse viser sluttresultatet direkte istedenfor et ekstremt raskt spinn.
- Oppdateringer sjekker at den nye appskjellen matcher versjonen før aktivering. Ved treg aktivering blir oppdateringsknappen tilgjengelig igjen. Ingen automatisk omlasting midt i et spill.
- Oppstartsanimasjon, sannsynlighetsmodeller, tallfordeling, spilllyder, lagringsformat og funksjonene fra v0.12.3 er ellers beholdt.

## Installer / oppdater på GitHub Pages

1. Pakk ut ZIP-filen. Last opp alt **innholdet** til samme publiseringsmappe som eksisterende index.html (vanligvis roten på main). Behold mappene audio/ og icons/. Bruk én commit for alle filene. Ingen npm eller build.
2. Vent på publisering. Åpne eksisterende HTTPS-adresse (Safari på iPhone). Trykk «Installer oppdatering» hvis den vises. Sjekk at det står v1.0 nederst og «Klar for bruk uten nett».
3. På iPhone: Safari → Del → Legg til på Hjem-skjerm (eventuelt Åpne som nettapp). For tidligere installert app, åpne den fra samme ikon og sjekk v1.0 der. Safari og separat installert webapp kan ha forskjellig lokal lagring.
4. Hvis du vil rydde opp i repositoryet, kan tidligere roulette-land-1.wav, roulette-land-2.wav og roulette-intro.wav slettes hvis de finnes. Disse brukes ikke. Behold egne originalfiler separat slik at de kan gjenbrukes senere.

Service worker krever HTTPS eller localhost. Offline krever minst én vellykket klargjøring på nett. Lagringen er knyttet til samme nettadresse/app, og kan slettes av nettleseren eller brukeren. Ingen synkronisering mellom enheter eller faner. Bruk én aktiv app om gangen.

## Akseptansetest på mobil før ordinær bruk

1. Start nettappen. Bekreft at v1.0 står nederst, introen er stille, har samme lengde som før og at hovedmenyen vises automatisk.
2. Kontroller layout: 2, 4 og 6 spillere; 1, 10 og 16 glass; navn med 30 tegn; tallfordeling; velg begge sannsynlighetsmodeller. Kontroller at historikken er lesbar når den fylles opp.
3. Classic Mode: bekreft et resultat, stå over et annet, og sjekk at spillet avsluttes når glassene er tomme. Kontroller summer og navn.
4. Refill Mode: registrer enkeltvis påfyll, avbryt en registrering, fyll alle tomme glass, og avslutt etter et tomt sett. Sjekk at påfyll ikke endrer tur eller spillerscore.
5. Lukk og gjenåpne ved spinn, ved ventende resultat og etter påfyll. Samme spill og resultat skal gjenopptas. Test med en tidligere v0.12.3-lagring hvis mulig.
6. Aktiver spilllyd og sjekk at roll, treff og pling fungerer etter nytt spill. Test vibrasjon på en nettleser som støtter det. Med Reduser bevegelse aktivert skal introen hoppes over og spinn vise resultatet direkte.
7. Etter «Klar for bruk uten nett»: slå på flymodus, åpne på nytt og test et spill. Slå av flymodus etterpå.

## Kontroller før levering

Automatiserte tester i simulert DOM, lagrings- og service-worker-miljø:
- 1–16 glass med hver av de to sannsynlighetsmodusene og alle mulige antall fulle glass (304 kombinasjoner).
- Alle 37 sluttposisjoner i roulettehjulet og rekkefølgen av lydfaser.
- Classic: stå over, selektiv 0-registrering og automatisk avslutning.
- Refill: begge sannsynlighetsmoduser, avbryt, påfyll før tomt sett, tomt sett, gjenopptak og avslutning.
- 74 avbrutte spinn og 74 ventende resultater på tvers av spillmodusene, uten ny trekning eller dobbeltregistrering.
- Lagringskompatibilitet, klonet introhjul, introavslutning, redusert bevegelse og intet gjentatt intro ved skjermbytte.
- Alle 19 cachefiler, avvisning av utdatert appskjell, opprydding av egen cache, frakoblet appskjell, oppdateringsforsøk, tidsavbrudd og sperre mot omlasting i spill.
- Gyldig JavaScript-syntaks, unike HTML-ID-er og intakte, identiske lyd- og ikonfiler fra forrige versjon.

En faktisk nettlesermotor var ikke tilgjengelig i utviklingsmiljøet. Visuell mobiltest, faktisk lydavspilling og offline/oppdatering på en fysisk iPhone må derfor verifiseres etter publisering.

## Vedlikehold og videre utvikling

- Lagringsskjemaet er version 2 og beholdes. Endring av appversjon alene skal ikke endre lagringsnøkkel eller skjema. v0.9-sesjoner migreres til Classic Mode; v0.10–v0.12.3 er kompatible.
- Ved hver ny release: oppdater versjon i index.html (meta shot-roulette-version og footer) og VERSION i sw.js samtidig. Oppdater paths i sw.js ved nye/fjernede appfiler. Meta-versjonen må samsvare med service worker.
- Fysisk spillematte (v0.11-prototype): A4-formatet testes separat før endelig design; rund matte/A3 er mulige alternativer. Appen krever ikke en bestemt fysisk matte.
- Senere idé: frivillige, valgfrie, trygge utfordringer som kan aktiveres i begge spillmoduser.
- Eventuell native app: mer kontroll over haptikk og mulighet til å spille den valgte ElevenLabs-oppstartslyden automatisk. Lydfilen er bevart separat.
- Videre finjustering etter praktisk bruk: lyd, layout, spillflyt og tilbakemeldinger.

