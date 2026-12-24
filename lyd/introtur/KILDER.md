# Kilder: Introturens lyde og musik

*Tjekket 24. december 2026. Status: lytteprøve. Intet af musikken er i programmet endnu.*

## Lydene
Lavet fra bunden af `lav_lyde.py` (numpy og scipy). Ingen optagelser og ingen rettigheder at tage hensyn til.

## Musikken
Alle fem optagelser er fra "Musopen Collection as FLAC", https://archive.org/details/MusopenCollectionAsFlac, mærket Public Domain Mark 1.0. Mærkaterne i selve filerne siger: orkester **Czech National Symphony Orchestra**, album "Musopen Kickstarter Project", 2012. Beskrivelsen på archive.org siger, at musikken er optaget og udgivet "to the public domain".

| Navn i `lav_proeve.py` | Værk | Komponist (død) | Mappe på archive.org |
|---|---|---|---|
| `brahms1-4` | Symfoni nr. 1, 4. sats | Brahms (1897) | `Brahms_SymphonyNo.1inCMinor` |
| `vltava` | Má vlast: Vltava (Moldau) | Smetana (1884) | `Smetana_Vltava` |
| `pathetique-1` | Symfoni nr. 6, 1. sats | Tjajkovskij (1893) | `Tchaikovsky_SymphonyPathetique` |
| `stepper` | I Centralasiens stepper | Borodin (1887) | `Borodin_InTheSteppesOfCentralAsia` |
| `morgen` | Peer Gynt-suite nr. 1: Morgenstemning | Grieg (1907) | `Greig_PeerGynt` |

- **Ikke tjekket:** Musopens egen side (musopen.org er ikke åben i miljøet) og licensen på Wikimedia Commons (siden sagde fra ved for mange kald). Tjek mindst en af dem, før musikken kommer med i programmet.
- **Fravalgt:** Holsts "Planeterne". Den er ikke i Musopens to sæt. En udgave på OpenGameArt er mærket CC0, men siden siger ikke, hvem der spiller, så den bruges ikke.
- **Kreditering,** når musikken kommer med ("Om AtomLab"): "Czech National Symphony Orchestra, Musopen (offentlig ejendom)".

## Sådan laves prøven igen
1. Hent de fem FLAC-filer, og lav dem om til `wav/<navn>.wav` (48 kHz, stereo, 32 bit float) i en arbejdsmappe uden for repoet.
2. `node lyd/introtur/gamle_lyde.mjs <mappe>/gamle` og `python3 lyd/introtur/lav_proeve.py <mappe>` (kræver numpy, scipy, soundfile og ffmpeg).
3. Tal: `python3 lyd/introtur/maal_lyde.py <filer>`. Film uden lyd: `tests/vaerktoejer/introtur-video.mjs`. Siden er `lytteproeve.html`.
