# Prompt: Solsystemet · Ud af solsystemet (fakta og drejebog)

*Skrevet af orkestrator (64) 2. januar 2027 efter jeres go samme dag ("Start turen ud af solsystemet"). **Model: Opus. Effort: xhigh** (faktagrundlag og drejebog, reglen i CLAUDE.md). Spor: Solsystemet.*

Navngiv chatten "Solsystemet · Ud af solsystemet: fakta og drejebog". **Opgaven er kun dokumenter, ikke kode.** Byggetrinnene kommer bagefter i hver sin session. Brugeren ser kernesætningen og turens trin, før der bygges.

## Brugerens idé (2. januar 2027, ordret)
"Mangler vi noget om kuiperbæltet I solsystemet? Og ville det være muligt at vise hvor langt voyager er nu og hvor den er mellem solsystemet og den stjerne som den er på vej imod."

Den foreløbige vurdering står i [ideer.md](ideer.md) (grep "Hvor er Voyager nu"). Forslaget er én tur: Neptun → Kuiperbæltet → Arrokoth → Voyager → næste stjerne. Tallene dér er kun set som søgeresultater og skal tjekkes ved kilden.

## Læs først (kort)
- CLAUDE.md-læsekortet, [lige-nu/solsystemet.md](lige-nu/solsystemet.md) (kun "Næste"), [retning.md](retning.md), [stilguide.md](stilguide.md), tjekliste D og E og [de kendte faldgruber i fakta](erfaringer/fakta-faelder.md).
- Skabelonerne [drejebog-asteroidebaeltet.md](drejebog-asteroidebaeltet.md) (rigtige baner fra JPL) og [drejebog-overblik.md](drejebog-overblik.md), og hvordan overblikket virker i dag (`js/kosmos/overblik.js`, `js/data/sider/overblik.js`, grep "kuiper" og "voyager" i `js/`).

## 1. Faktagrundlag: `docs/fakta-ud-af-solsystemet.md`
Hvert tal med kilde (NASA/JPL, JPL Horizons og SBDB, ESA, artikler). `/faktatjek`. Skriv forsigtigt, hvor noget er usikkert.
- **Kuiperbæltet:** hvor det er, hvad det består af, hvor tomt det er, Pluto og de andre dværgplaneter (Eris, Haumea, Makemake), New Horizons ved Arrokoth.
- **Voyager 1 og 2:** afstand og fart for en dato, lystiden, hvornår de forlod heliosfæren, og om de er "ude af solsystemet" (Oorts sky: to svar, der begge skal siges ærligt). Hvor længe de kan sende.
- **Stjernen:** Ingen af dem er sendt mod en stjerne. Hvilke stjerner de passerer, hvornår og hvor langt fra (fx Gliese 445 og Voyager 1), og at stjernerne selv flytter sig.
- **Skalaen:** hvor stor en del af vejen til den nærmeste stjerne der er tilbagelagt. Regn selv efter, og vis regnestykket.

## 2. Drejebog: `docs/drejebog-ud-af-solsystemet.md`
- **"Efter fem minutter kan brugeren sige: …"** Én kernesætning, 2-3 forslag med din anbefaling først.
- **Turen** med Forløb-klodsen: trin, hvad man selv gør i hvert trin, wow i 3D pr. trin, teksten på skærmen (kort, højst to nye fagord pr. trin) og opsamlingen til sidst (hvad vi så, og hvorfor det er interessant). Højst ca. 5 minutter.
- **Det svære er skalaen:** fra planeterne og ud til næste stjerne uden at snyde i det skjulte. Beskriv, hvordan zoomet virker, hvad der er i rigtig skala, og hvad der er forstørret.
- **Voyager i dag:** stedet regnes ud for dags dato fra data, der er hentet på forhånd (ingen hentning, mens programmet kører). Skriv, hvor mange år data rækker, og hvad der sker bagefter.
- **Hvor det bor** i menuen, og hvad der genbruges fra overblikket og Asteroidebæltet. Planet 9 (gåden) gentages ikke, men der må linkes.
- **Blender er standard:** Voyager og Arrokoth vurderes til Blender. Skriv en grund, hvis noget laves i koden. Findes der formmodeller fra NASA, så tjek licensen.
- **Ydelse** på Tab A11 (`LAV_KVALITET`), og layout på telefon, tablet og pc.
- **Byggetrin:** 2-4 trin, hver én PR, med størrelse, effort og en prompt pr. trin.

Kan et domæne ikke nås, så skriv til orkestratoren, hvilket og hvorfor, og arbejd videre med resten.

## Filer
- **Ejer:** de to nye filer og prompterne til byggetrinnene.
- **Må ikke røres:** al kode, `lige-nu/solsystemet.md` (Mørkt stof MS1 skriver der, til den er merget), `koereplan.md`, `ideer.md` og filer fra de andre sessioner (Om AtomLab, Kilder og licenser).

Gør det færdigt med `/faerdig` (kun det, der gælder dokumenter), lav PR'en, og merge den. Send så orkestratoren kernesætningen, turens trin i 5-8 linjer, antallet af byggetrin og de valg, brugeren skal tage, med din anbefaling.
