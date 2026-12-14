# Prompter: rettelserne efter jeres målinger 13. december 2026

*Skrevet af "Småting · Jeres målinger efter natten" efter målingerne 7-10 i [grafiktrin-2026-12.md](maalinger/grafiktrin-2026-12.md) (Iris Xe, RTX 4060 i Normal og Høj og Tab A11) og det, I så. **Intet af det er bygget.** Hver prompt er én session med sit eget go. Rækkefølgen er min anbefaling. Kopiér teksten under stregen for den, I vil starte.*

| # | Hvad | Spor | Model, effort | Hvorfor i den rækkefølge |
|---|---|---|---|---|
| 1 | Skyggerne glider, mens dagen går (**lavet 13. december 2026**: glidningen og målerens værktøj. Rodårsagen til rykkene venter på jeres måling, se Ikke afprøvet) | Måner | Opus, høj | Set på alle tre maskiner, og tabletten hakker stadig. Rodårsagen er ukendt |
| 2 | Små fejl: Høj-reglen, Titans atmosfære, søen | Småting | Opus, medium | Små og sikre. Reglen skal rettes før 3, ellers falder Høj igen |
| 3 | Høj som ægte Høj (**planen skrevet 13. december 2026**, [plan-hoej-2.md](plan-hoej-2.md), venter på go) | Småting | Opus, høj | Jeres ønske. Kræver måling på RTX bagefter |
| 4 | Sten og blokke på alle tre måner (**lavet 14. december 2026**) | Måner | Opus, medium | Udseende, koster lidt ydelse. Efter 3, så Høj har luft |

**Ikke med (bevidst):** Normal på Iris Xe holder 60 billeder/s (grafikkortet 15 af 16,7 ms). Der er ikke brug for en rettelse nu, men intet nyt må lægges oven i Normal uden at blive målt på Iris Xe. Shaderne, når månen vælges (63-192 ms), ses ikke (tæppet er sort, jeres øjne på alle tre maskiner), så de venter.

---

## 1. Skyggerne glider, mens dagen går

Spor: Måner. Navngiv chatten "Måner · Skyggerne glider". Tjek først i `origin/main`, at det ikke er lavet (CLAUDE.md, "Parallelle sessioner"). Model Opus, effort høj.

**Læs først:** `docs/lige-nu/maaner.md`, DESIGN.md, `docs/maalinger/grafiktrin-2026-12.md` (måling 3, 6, 7 og 10), `docs/kode/maaner-staa.md` (afsnittet om skyggerne og den fælles motor `js/solsystem/landskab-kerne.js`), `docs/erfaringer/staa-paa-maaner.md` (de sidste fem punkter) og tjekliste E. Kernen bruges også af Stå på Mars: Mål og test begge.

**Det, målingerne viser:** (a) Med øjnene, alle tre maskiner (RTX, Iris Xe og Tab A11): Skyggerne flytter sig i hak og ser ikke naturlige ud, når ▶ (dagen går) er tændt. Sandsynligvis fordi en ny runde skygger erstatter den gamle på én gang (ikke målt). (b) Tab A11: stadig klynger på 51-69 ms ved "skyggerne regnes (grove …)" med "ingen kendt årsag" omkring (Europa 5 ryk, Enceladus 3), selvom strimlen blev gjort 4 gange mindre 12. december (skønnet 10-16 ms ekstra). Skønnet holdt ikke, så noget andet end strimlen koster ca. 40-50 ms i de billeder. Iris Xe og RTX: højst ét ryk på 53 ms.

**Opgaven:** (1) Find først rodårsagen til (b) med kontakter og målerens linjer (fx AO, der regnes om, et skift af render-mål, en `readPixels`/synkronisering, eller noget, der bygges om, når Solen flytter sig). Testbrowseren kan ikke se Mali-tiden (måling 6), så byg et værktøj eller en linje i måleren, der viser, hvad der sker i de billeder på tabletten, og bed om en måling. (2) Lad skyggen glide: den gamle runde tones over i den nye i løbet af den næste (eller Solens retning interpoleres), så der ikke er spring. Prisen skal være lille (ét opslag mere). (3) Mål på de tre maskiner bagefter (en linje i Ikke afprøvet). Byg ikke (2) på gæt om (b).

---

## 2. Små fejl: Høj-reglen, Titans atmosfære og søen

**Lavet 13. december 2026** (Småting, se [lige-nu/smaating.md](lige-nu/smaating.md)): 1-3 rettet, 4 ikke fundet (under Åbne punkter).

Spor: Småting. Navngiv chatten "Småting · Høj-reglen og Titans atmosfære". Tjek først i `origin/main`. Model Opus, effort medium.

**Læs først:** `docs/lige-nu/smaating.md`, `docs/kode/grafiktrin.md`, `js/grafiktrin.js` (`vurder` og `vogtGrafik`), `docs/maalinger/grafiktrin-2026-12.md` (måling 7-9) og tjekliste C og E.

1. **Høj falder fra et perfekt Høj (måling 8 og 9):** På RTX 4060 kørte Høj 100 billeder/s med 99 % under 10 ms, men grafikkortet brugte 9,6 af 10 ms, så reglen (`nedTravl` 0,95) faldt til Normal og gemte `'normal'` for altid. Ret: I Høj (efter prøven) afgør billederne faldet. Travlheden bruges kun til at gå op. Overvej, om et gemt `'normal'` skal glemmes, når koden får et nyt løft (fx en version i nøglen), så RTX'en prøver Høj igen.
2. **Teksten "det hakkede"**, når billederne holdt loftet: skriv det, der skete (fx "grafikkortet næsten fuldt").
3. **Titans atmosfære følger ikke kloden** (jeres fund på Iris Xe): Trækker man i Titan udefra, kommer disen lidt efter kloden. Sandsynligvis flyttes den ét billede for sent eller med en blød forsinkelse. Find og ret.
4. **Ryk ved "🌊 Ned til søen" på Titan:** 87 ms og 130 ms på Iris Xe ("ingen kendt årsag"), 74 ms på Tab A11. Find årsagen med måleren i testbrowseren. Ret det, hvis det er enkelt, ellers skriv det under Åbne punkter.

Test: `node tests/koer-alle.mjs --ændret`, og nye tjek i `tests/` for reglen (Node, `vurder`).

---

## 3. Høj som ægte Høj

Spor: Småting. Navngiv chatten "Småting · Høj som ægte Høj". Kør efter nr. 2 (reglen). Tjek først i `origin/main`. Model Opus, effort høj.

**Jeres ønske (13. december 2026):** "Det kører super flydende. Jeg synes sagtens, vi kan skrue op for skygger, teksturer, anti aliasing mv. … Høj må gerne være ægte 'høj': det skal være lækkert på high end-udstyr (dedikerede grafikkort som vores RTX 4060 mobile)."

**Læs først:** `docs/lige-nu/smaating.md`, `docs/kode/grafiktrin.md` og `docs/kode/kvalitet.md`, `docs/kode/maaner-jorden.md`, `docs/maalinger/grafiktrin-2026-12.md` (måling 2, 8 og 9), `docs/prompt-ultra.md` (den gamle plan for touch, til sammenligning) og tjekliste E.

**Det, målingerne viser:** Høj på RTX 4060 (3440×1440, 100 Hz) tegner i 5160×2160 (`skarphed()` i Høj mindst 1,5) og bruger 9,6 af 10 ms. Før Jorden tæt på 4,5 ms. Der er ingen luft. Den største post er opløsningen: 2,25 gange skærmens pixel er den dyreste form for kantudglatning.

**Forslag (min anbefaling, skal måles):** (1) Høj tegner i skærmens egen opløsning, når den allerede er stor (fx loft på antal pixel i stedet for en fast 1,5), og bruger den frigjorte tid (skønnet 4-5 ms, ikke målt) på (2) bedre kantudglatning (MSAA 4× på landskabet eller SMAA i høj kvalitet), (3) skygger med bløde kanter, der bliver blødere med afstanden, (4) detaljerne i Jorden tæt på længere ud (jeres fund: bakkerne lidt væk har ingen detaljer, og det ser mærkeligt ud, når man drejer rundt) og (5) skarpere teksturer (anisotropi 16). Lav først en kort plan i `docs/plan-hoej-2.md` med en pris for hvert punkt, og få jeres go. Normal og Tablet må ikke blive tungere (Iris Xe har ca. 1,5 ms luft i Normal). Mål på RTX i Høj valgt selv og i Automatisk bagefter.

---

## 4. Sten og blokke på alle tre måner

Spor: Måner. Navngiv chatten "Måner · Sten og blokke". Tjek først i `origin/main`. Model Opus, effort medium. Bedst efter nr. 3.

**Læs først:** `docs/lige-nu/maaner.md`, `docs/kode/maaner-jorden.md`, `js/maaner/blokke.js`, `docs/erfaringer/maaner-jorden.md`, `docs/drejebog-maaner-landing.md` (det, hver måne skal ligne) og tjekliste E.

**Jeres fund (13. december 2026, med skærmbillede af Europa):** (1) Europas blokke er for kantede og ligner slebne ædelsten, og mønsteret skifter fra flade til flade på den samme sten. (2) Enceladus' sten er for ens. (3) Titans sten er bedre, men gerne flere størrelser og former.

**Det, koden viser:** Blokkene er en icosaeder (80 trekanter) skåret af 6 planer med flad skygning (`lavForm`). Detaljen lægges på fra tre retninger i rummet (`vRel`, vægtet med `pow(abs(n), 4)`), så hver flade får sin egen retning, og mønsteret springer ved kanten. Mønsteret er isens eget (revnerne i jorden). Fladerne er ens hvide, og blokkene møder jorden uden en overgang. Der er få former (`former`).

**Opgaven:** flere og mere uregelmæssige former (flere snit, lidt ruhed, flere former pr. måne), detaljen i stenens egne koordinater (så mønsteret følger stenen), lidt variation i farve og lys pr. sten og pr. flade, en mørkere kant, hvor stenen møder jorden, og på Titan en bredere fordeling af størrelser og former (Huygens' billede: rundede sten på 4-15 cm). Hold trekanterne inden for det, Normal har råd til på Iris Xe (mål i testbrowseren mod `main`, og skriv en linje i Ikke afprøvet). Skyggerne fra bakkerne er helt sorte: Om lyset fra den lyse is tæt på burde lysne dem, faktatjekkes, før det ændres (`/faktatjek`).
