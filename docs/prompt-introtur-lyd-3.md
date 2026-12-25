# Prompt: Introturens lyde og musik, del 3 (byg lyden ind i turen)

*Skrevet 25. december 2026 af sessionen, der lavede lytteprøven af sammenstødet. **Model: Opus. Effort: xhigh.** Spor: Forløb. Gren: `claude/introtur-lyd` (fortsæt på den, og merge `main` ind først).*

**Brugerens svar:** Musikken er "Filmen". Sammenstødet "lyder kunstig" (den fra koden), så der er fem nye bud af rigtige optagelser: https://claude.ai/artifact/BMvCJwdXrNpB5DhAkXFPDs (privat). **Valget mangler endnu.** `gongen` (Claudes bedste bud) ligger som `lyd-stjernen1.mp3` og `lyd-stjernen2.mp3`, til brugeren har valgt.

**Merg intet, og lav ingen PR, før brugeren har godkendt sammenstødet.** Rør ikke `js/bog/*`, `js/scene3d.js` eller `docs/lige-nu/smaating.md`, så længe andre sessioner har dem.

**Lavet 25. december 2026.** Fortsæt med [prompt-introtur-lyd-4.md](prompt-introtur-lyd-4.md). Tabellerne nedenfor er planen. Det, der gælder, står i `js/data/introlyd.js`.

## Prompt (kopiér)
> Navngiv chatten "Forløb · Introturen: lyde og musik 3". Fortsæt på grenen `claude/introtur-lyd`, og merge `origin/main` ind. Læs `docs/prompt-introtur-lyd-3.md`, `docs/erfaringer/lyd.md`, `docs/kode/introtur.md` og `js/introtur.js`. Byg lyden ind i turen efter planen, og test den. Push, men lav ingen PR og merg intet, før brugeren har godkendt sammenstødet.

## Det, der er færdigt
- **Lydfilerne** i `lyd/introtur/` (13 mp3, 2,96 MB i alt), lavet af `lav_filer.py`. Skal sammenstødet skiftes: hent VCSL igen (se [KILDER.md](../lyd/introtur/KILDER.md)), kør `lav_filer.py` med budets navn, og ret tallene i tabellen nedenfor.
- **Licenserne** står i KILDER.md.

## Planen
**Ny fil `js/introlyd.js`** (motoren, eget `AudioContext`, så pause er `suspend()`, og klikkene fra `js/lyd.js` stadig virker) og **`js/data/introlyd.js`** (tabellerne). Ret ikke lydene i `js/lyd.js`, som resten af AtomLab bruger.

**Musikken følger turen med en planlagt tid `Tp`:** `START[k]` er summen af de forrige sceners `sek` plus 1,2 s ventetid for hver (som i `lav_proeve.py`). Hvert billede: `Tp = START[k] − 1,2`, mens der skiftes til scene k, `START[k] + tid`, når den kører, og `SLUT + tid` på slutkortet. Stykket er det sidste, hvor `T0 ≤ Tp`.
- **Nyt stykke:** ton det gamle ud og det nye ind, og start det `Tp − T0` sekunder inde. Så virker "Næste", tilbage og "Se den igen" af sig selv.
- **Samme stykke, men en ny scene er begyndt:** Mål forskellen mellem musikkens sted og `Tp − T0`. Er musikken over 1 s bagud (man har trykket "Næste") eller mere foran, end scenen tåler (8 s, i solopgangen 1,5 s), så ton over til det rigtige sted.
- **Er ventetiden lang,** når `musik-lys` sin egen slutning og bliver næsten lydløs. Det passer til stedet lige før supernovaen.

| Stykke | T0 | Længde | Toner ind over |
|---|---|---|---|
| `musik-lys` (Tjajkovskij) | 0 | 50,5 s | 1,5 s |
| `musik-chok` (chokket begynder 3,92 s inde, målt, og skal falde på `bum`) | 46,68 | 21,4 s | 0,3 s |
| `musik-steppe` (Borodin) | 59,4 | 38,6 s | 2,6 s |
| `musik-morgen` (Grieg) | 93,3 | 71,7 s | 1,6 s |
| `musik-slut` (Grieg, slutningen) | 161,2 | 9,8 s | 1,4 s |

**Lydene** startes, når scenens tid når `t − nul`. Styrken er i dB for filen, som den er. "Ned" er, hvor meget musikken går ned ved slaget (kommer igen over ca. 1 s, ved supernovaen 2,2 s).

| Lyd | Scene og t | nul | Styrke | Ned |
|---|---|---|---|---|
| `lyd-flammen` | flammen 0,9 | 0 | −6,6 | 0 |
| `lyd-stjernen1` | stjernen `møde` | 0,005 | −16,8 | 0 |
| `lyd-stjernen2` | stjernen `carbon` | 0,005 | −5,9 | 2 |
| `lyd-supernova` | supernova `bum` | 3,2 | −0,1 | 5 |
| `lyd-sorthul` | sorthul 0 | 0 | −16,6 | 0 |
| `lyd-nystjerne` | nystjerne 7,4 | 1,2 | −8,6 | 0 |
| `lyd-enceladus` | enceladus 0 | 0 | −13,6 | 0 |
| `lyd-boegerne` | boegerne 6,6 | 0 | −10,6 | 0 |

Musikken har styrken 0 dB. Sæt en `DynamicsCompressor` til sidst som loft (tærskel −3, forhold 20, angreb 2 ms).

- **Den korte tur (`KORT`)** har sin egen tidslinje: `musik-lys` skal begynde så langt inde, at slutningen passer til dens supernova, og `musik-chok` 1,6 s inde (dens `bum` er 2,4). Giv hvert stykke et felt `fra`.
- **De gamle lyde i turen skal være stille,** når de nye spiller (`supernova.js`: `opbygning`, `eksplosion`, `fusion` ved ca. linje 186-253, `fusion.js` og `ild.js` ved flammen, og `sus` i `sorthul.js` og `stjernefoedsel.js`). Spørg `introKører()` på stedet.
- **Hentning:** `musik-lys` og `lyd-flammen` hentes, når startkortet vises, og resten i `hentPåForhånd()`. Afkod først et stykke, når det forrige begynder, og slip det gamle (alt afkodet er ca. 75 MB). Kan en fil ikke hentes, kører turen videre uden den.
- **Lydknappen:** `AudioContext` laves i trykket på Start og kun, hvis `lydErTændt()`. Er lyden slukket, hentes intet. `stop()` toner ud over 0,3 s og lukker. Skjult fane: `suspend()`.
- **Startkortet:** én linje, fx "I rummet er der ingen luft til at bære lyd. Lydene her er filmlyd." Tjek, at den kan være der på telefon.
- **"Om AtomLab" i `index.html`:** Musikken er spillet af Czech National Symphony Orchestra og udgivet af Musopen (offentlig ejendom), og instrumenterne i lydene er fra Versilian Community Sample Library (CC0). Vælges tordenen, skal National Park Service også nævnes.
- **`introtur-video.mjs`:** Filmen begynder lidt inde i scenen (0,35 s målt i Stjernen). Lad den skrive scenens tid ved det første billede.
- **Tests:** højst fem tjek i `tests/introtur.mjs` (musikken starter efter Start, lyden slukket giver stilhed og ingen hentede filer, pause, stop rydder op, en manglende fil stopper ikke turen). Giv `testAdgang()` en `lyd()` med tilstand, stykke, sted og de spillede lyde. Kør `--ændret` og `/faerdig` uden PR.
- **Dokumenterne:** `docs/kode/introtur.md`, drejebogens "Ingen musik" og sporets fil.

## Spørgsmål, der venter på brugeren
1. Hvilket bud på sammenstødet, og skal det være kraftigere eller svagere?
2. Er de andre nye lyde gode nok, og skal de stille scener have svage lyde? Planen har dem med, og de fjernes ved at slette linjen i tabellen.
