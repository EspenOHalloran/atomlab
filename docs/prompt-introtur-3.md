# Prompt: Introturen, byggetrin 2: vejen ind i kroppen og stjernerne

*Skrevet 24. december 2026. **Model: Opus. Effort: xhigh** (nye kameraveje og scener, som er svære at ramme første gang). Spor: Forløb. Ny gren: `claude/introtur-2`. Én PR.*

**Vent med at starte,** til familien har set den korte udgave (nr. 82 i [Ikke afprøvet](arkiv/ikke-afproevet-25-dec-2026.md)). Det, de siger om tempo, ventetid og tekst, gælder også de nye scener.

## Prompt (kopiér)
> Navngiv chatten "Forløb · Introturen: vejen ind og stjernerne". Gren: `claude/introtur-2` fra `origin/main`. Læs `docs/prompt-introtur-3.md`, `docs/kode/introtur.md`, `js/data/introtur.js`, og i `docs/drejebog-introtur.md` kun "Scenerne", "Overgangene" og "Fakta". `js/introtur.js` kun, hvis motoren skal ændres. Byg scenerne i rækkefølge, og push efter hver.

## Det, der skal bygges
Den hele tur (`LISTER.hel`, adressen `#introtur`) viser i dag det samme som den korte. Den korte (`KORT`) må ikke ændre sig.

| Scene i drejebogen | Del | Det nye |
|---|---|---|
| 2. Cellen (6 s) | `liv`, sted `celle` | Direkte ind mod kernen uden at stoppe. `tilIntro` i `js/liv.js` går i dag altid til atomerne, så den skal følge `sted` |
| 3. Cellens kerne (8 s) | `liv` | Mellem kromosomerne. 2 → 3 → 4 er ét langt dyk i den samme del, så prøv det uden frosset billede imellem |
| 5. Carbonatomet (12 s) | `vaerksted` | Ny dør i `js/vaerksted.js`: et færdigt carbonatom uden at gemme det som opdaget eller som det sidst byggede. Fra elektronerne og ind til kernen |
| 6. Stjernen (20 s) | `fusion` | Den samme dør med længere tider (`møde`, `carbon`) |
| 8. Det sorte hul (14 s) | `kosmos` | En stjerne kastes forbi. Se, hvad fænomenet selv kan |
| 9. En ny stjerne (10 s) | `kosmos` | Ny `intro` i fænomenet: gennem den røde gas, til stjernen tænder |

Scenerne 1, 4, 7, 11 og 15 findes. Giv dem længden og teksten fra drejebogen i den hele liste (kopiér med `{ ...DNA, sek: 14, tekst: … }`). Scenerne 10, 12, 13, 14 og "Hvor vil du hen?" er byggetrin 3.

## Færdig
- Testen `introtur` får et tjek for, at `#introtur` når slutkortet med alle sine scener, og at intet er gemt (Værkstedet gemmer mest).
- Se arket fra `introtur-ark.mjs` på tablet og højkant. Værktøjet viser den korte tur, så giv det et valg af liste.
- `/faktatjek` på de nye sætninger. "Når kæmpestjerner dør, kaster de atomer ud i rummet" og "Midten kan blive til et sort hul" er ikke slået op endnu.
- `/faerdig`, PR og merge. Skriv prompten til byggetrin 3.

## Pas på
- **Kør `--ændret` til sidst og kun én gang.** Rører du ikke `main.js` og `scene3d.js`, tager den langt mindre end de ca. 30 minutter, byggetrin 1 brugte.
- **Få skærmbilleder.** Sessionerne til byggetrin 1 ramte 250.000 tokens hurtigt. Ét ark pr. størrelse er nok.
- **Nyt billede i en scene** skrives i `introFiler`, ellers hentes det først i scenen.
- **Ny gemning i en del** skal spørge `introKører()`.
- **Supernovaens sky** er løftet (nr. 81) og set i scene 7 i alle størrelser. Får scenen en ny længde eller et nyt kamera, så se, at hele skyen stadig er med.
- **Ilds bord fra Blender** (nr. 80) følger kontakten i Ild. Turen slår det ikke selv til.
