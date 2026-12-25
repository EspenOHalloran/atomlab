# Kilder: Introturens lyde og musik

*Tjekket 24. og 25. december 2026. Status: Filerne til turen (`musik-*.mp3`, `lyd-*.mp3` og `stoed-*.mp3`) er lavet af `lav_filer.py` og bygget ind i turen (`js/data/introlyd.js`). Sammenstødet er `glasset` (brugerens valg 25. december 2026). Lytteprøven af hele turen er `turproeve.html`.*

## Lydene
Lavet fra bunden af `lav_lyde.py` (numpy og scipy). Ingen optagelser og ingen rettigheder at tage hensyn til.

## Sammenstødet i Stjernen (rigtige optagelser)
Bygget af `lav_sammenstoed.py`. Brugeren syntes, at den fra `lav_lyde.py` lød kunstig (24. december 2026). Lytteprøven: https://claude.ai/artifact/BMvCJwdXrNpB5DhAkXFPDs (privat).

| Bud | Optagelser | Kilde og licens |
|---|---|---|
| `slaget` | `Frame Drum/HDrumL_HitMuted_v3_rr1_Sum`, `Timpani 1/Hit/Timpani3_Hit_v3_rr1_Sum` og `v4`, `Bass Drum 1/BDrumNew_hit_v7_rr1_Sum` | VCSL |
| `gongen` | `Gong 1/gong_p` og `gong_mf`, `Bass Drum 2/bassdrum_hit_mp1` og `mf1` | VCSL |
| `glasset` | `Wine Glasses/Sustains/Fast` (alle fire glas), `Tubular Bells 1/chimes_D4_p_rr1`, `Bass Drum 2/bassdrum_hit_mp1` | VCSL |
| `tordenen` | `01-Thunder-and-American-robin.mp3` (118,1-121,0 s og 10,55-20,5 s) | NPS |
| `glimtet` | `Suspended Cymbal 1/susCymb1_hit_mp1` og `susCymb1_cresc_2s` | VCSL |

- **VCSL:** Versilian Community Sample Library, https://github.com/sgossner/VCSL (Versilian Studios LLC). **CC0 1.0** (filen `LICENSE`), og README siger: "no royalties, no credit, no special terms". Tjekket 25. december 2026. Hentes med `git clone --depth 1 --filter=blob:none --no-checkout` og `git checkout HEAD -- <mapperne>`.
- **NPS:** Yellowstone National Park Sound Library, optaget af Jennifer Jerrett 4. juli 2014, https://archive.org/details/nps-yell-sounds-thunder. **Offentlig ejendom.** National Park Service vil gerne nævnes: "National Park Service". Gem den som `torden.wav` i arbejdsmappen.
- **Prøven igen:** `python3 lyd/introtur/lav_sammenstoed.py <arbejdsmappe> <mappe med VCSL>`. Siden er `sammenstoed.html`.

## Musikken
Alle fem optagelser er fra "Musopen Collection as FLAC", https://archive.org/details/MusopenCollectionAsFlac, mærket Public Domain Mark 1.0. Mærkaterne i selve filerne siger: orkester **Czech National Symphony Orchestra**, album "Musopen Kickstarter Project", 2012. Beskrivelsen på archive.org siger, at musikken er optaget og udgivet "to the public domain".

| Navn i `lav_proeve.py` | Værk | Komponist (død) | Mappe på archive.org |
|---|---|---|---|
| `brahms1-4` | Symfoni nr. 1, 4. sats | Brahms (1897) | `Brahms_SymphonyNo.1inCMinor` |
| `vltava` | Má vlast: Vltava (Moldau) | Smetana (1884) | `Smetana_Vltava` |
| `pathetique-1` | Symfoni nr. 6, 1. sats | Tjajkovskij (1893) | `Tchaikovsky_SymphonyPathetique` |
| `stepper` | I Centralasiens stepper | Borodin (1887) | `Borodin_InTheSteppesOfCentralAsia` |
| `morgen` | Peer Gynt-suite nr. 1: Morgenstemning | Grieg (1907) | `Greig_PeerGynt` |

- **Bekræftet på Wikimedia Commons** (25. december 2026): `File:Borodin - In the Steppes of Central Asia (Musopen Symphony).flac` siger "released into the public domain by its author, Musopen", og filen er på byten lige så stor som den fra archive.org (73.785.694). Det samme gælder `Grieg - Peer Gynt Suite No. 1, Op. 46 - I. Morning Mood (Musopen Symphony).flac` (39.347.119). Det samme gælder også Tjajkovskij: `Tchaikovsky - Symphony No. 6 in B minor, Op. 74 'Pathétique' - I. Adagio - Allegro non troppo (Musopen Symphony).flac` siger "This work has been released into the public domain by its author, Musopen. This applies worldwide", og filen er præcis den fra archive.org (147.106.209 byte og samme SHA-1, `dfae546cacdb682477861249fafe0d564b5c0f72`). Musopens egen side er ikke åben i miljøet og er ikke læst. **Alle tre stykker i turen er altså bekræftet to steder.** (Commons' API sagde fra med 429, men filsiden kunne læses.)
- **Orkestret:** Mærkaterne i filerne siger Czech National Symphony Orchestra. Commons skriver "Musopen Symphony", og Wikipedia nævner Czech Philharmonic. Vi følger filernes mærkater.
- **Fravalgt:** Holsts "Planeterne". Den er ikke i Musopens to sæt. En udgave på OpenGameArt er mærket CC0, men siden siger ikke, hvem der spiller, så den bruges ikke.
- **Kreditering,** når musikken kommer med ("Om AtomLab"): "Czech National Symphony Orchestra, Musopen (offentlig ejendom)".

## Sådan laves prøven igen
1. Hent de fem FLAC-filer, og lav dem om til `wav/<navn>.wav` (48 kHz, stereo, 32 bit float) i en arbejdsmappe uden for repoet.
2. `node lyd/introtur/gamle_lyde.mjs <mappe>/gamle` og `python3 lyd/introtur/lav_proeve.py <mappe>` (kræver numpy, scipy, soundfile og ffmpeg).
3. Tal: `python3 lyd/introtur/maal_lyde.py <filer>`. Film uden lyd: `tests/vaerktoejer/introtur-video.mjs`. Siden er `lytteproeve.html`.
