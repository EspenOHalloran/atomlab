# Prompt: Europas skygger, de sidste tre fejl og merge

**Færdig 21. december 2026** (alle tre fejl rettet, se "Senest lavet" i [lige-nu/maaner.md](lige-nu/maaner.md)). Prompten gemmes som historie.

*Skrevet 21. december 2026 af sessionen "Måner · Europas skygger, sidste forsøg", som stoppede ved ca. 484.000 tokens (reglen i CLAUDE.md). **Spor: Måner. Model: den nyeste Opus. Effort: xhigh.** Én PR.*

---

Spor Måner, "Europas skygger, de sidste tre fejl". Arbejd videre på grenen `claude/europa-skygger-sidste` (plan A, jeres go 21. december 2026: "Byg plan A"). **Ikke merget.** Begynd ikke forfra: Skyggerne har fået form, og før- og efterbillederne er tydeligt bedre. Der mangler tre fejl, testene og PR'en.

**Læs kun:** "Senest lavet" i docs/lige-nu/maaner.md, "Europas skygger har en retning" i docs/kode/maaner-staa.md, "Halvskyggen på Europa" og "Det store felt var tomt" i docs/kode/maaner-jorden.md og "Europas skygger, sidste forsøg" i docs/erfaringer/staa-paa-maaner-skygger.md.

**De tre fejl** (Normal 1920×1080, kompas 262, vinkel −3):
1. **Kl. 16 er skråningen til venstre plettet,** og kl. 17 er der hvide prikker ved skyggegrænsen. Det kom med 150bd63c (én normal med `max(dRo, 0.65)`). Sæt de to normaler tilbage som i 1eda5092: `nF` med 0,65 til `fyldRet`, og `n` med det gamle `dRo` til Solen. 150bd63c skulle spare tid, men prisen lå i kantudglatningen, ikke dér, så det koster intet. Behold `uFraSol`.
2. **Kl. 6.36 ligger der små, sorte pinde** på jorden (rester af tynde skygger, fx ved den store blok). Formodning, ikke prøvet: `blokSkyggeQ` slår afstanden `d` op i det store felt (5,7 cm pr. pixel), som ikke fanger tynde skygger, så de bliver hårde dér. Prøv at læse `d` i det nære felt, når `wN > 0.5`, ellers i det store (stadig ét opslag).
3. **En mørk, blød kant bag den blågrå sten** til højre for den store blok, næsten sort, ved alle klokkeslæt (7, 10, 14 og 16). Den følger ikke Solen og er mørkere end en skygge, så den er ikke en kastet skygge. Den er ikke i før-billederne. Årsagen er ikke fundet. Den kom omkring ab4e7885, hvor det store felt begyndte at virke (stenen står over ca. 10 m væk). Slå `uBlokke` fra først for at se, om den kommer fra skyggekortet eller fra pletten under stenen.

**Værktøj:** `tests/vaerktoejer/maane-vagt.mjs` (brugen står øverst i filen). Før-udgaven er `4b4e5dad` (en `git worktree` på en anden port).

**Krav fra orkestratoren:** Kl. 10 må ikke blive dårligere (brugeren kaldte det fint). Enceladus og Titan uændrede (shaderne var ens linje for linje ved 1eda5092; tjek igen, hvis fælles GLSL ændres). Skyggerne skal have form, men stadig ligne skygger på en verden uden luft. Højst ét ekstra opslag pr. pixel på pc og intet på Tablet. Lykkes fejl 2 eller 3 ikke, så slå halvskyggen fra (`halv` i `BLOKKE.europa`) i stedet for at skrue videre; retningen i skyggelyset er det, der betyder mest.

**Mangler også:** `node tests/koer-alle.mjs --ændret` er **ikke** kørt færdig (kun røgtesten: 118 OK). De to nye tjek i `tests/maaner-staa.mjs` (`skyggeFelter()` og "Ærligt talt") er aldrig kørt. Skyggerne i bevægelse med ▶ er ikke set (`skygge-tidsbillede.mjs`). Teksterne er faktatjekket. Så /faerdig, PR og merge.

**Færdig:** Skriv til orkestratoren (session-id'et står i din start) med PR-nummer, "plan A", målingerne og hvor brugeren skal stå: Europa, Conamara, kl. 17, først mod Jupiter og så vendt helt om mod øst. Send før- og efterbillederne i chatten. Skriv "venter på brugerens øjne", ikke "løst".
