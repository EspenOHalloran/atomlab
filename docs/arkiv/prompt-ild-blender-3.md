# Prompt: Ilds bord i Blender (3): tal, sammenligning, dom og merge

*Færdig og merget 24. december 2026 ([dommen](../plan-grafisk-loeft.md#ilds-bord-dommen-24-december-2026)).*

*Skrevet 24. december 2026 af session 2. Grenen `claude/ild-blender` er pushet, og der er ingen PR endnu. **Model: Opus. Effort: høj** (det svære er lavet. Tilbage er tal, billeder, dommen og dokumenterne). Spor: Molekyler. Nummer på prøvelisten: 80.*

## Prompt (kopiér)
> Navngiv chatten "Molekyler · Ilds bord fra Blender (3)". Arbejd videre på grenen `claude/ild-blender`, og merge `origin/main` ind først. Læs `docs/prompt-ild-blender-3.md` (hele) og "Tegningen", "Valgt undervejs" og "Erfaringer" i `docs/prompt-ild-blender-2.md`. Følg listen "Mangler". `?ildbord=blender` må ikke blive standard. Rør ikke `js/solsystem/`, `js/maaner/`, `js/kvante/`, `js/lys/`, `js/strom/`, `js/blender/`, `js/flamme.js` og `js/scene3d.js`. Byg ikke noget til introturen. Skriv stien til sammenligningen til orkestratoren, når PR'en er merget.

## Lavet i session 2
- **Set igennem** (pc, tablet på langs og telefon): de tre ture med panelerne (11 trin i hver størrelse), glasset over lyset, skeen med dug og sod, vægtløsheden, låget på vej og på, vandet og ildkuglen, og tæt på flammen som introturens første scene. Intet er gået i stykker. Tæt på flammen er gevinsten størst: kanten af stearin lyser, og bordet er træ og ikke en grå flade.
- **Rettet i lyset** (`js/ild/bord-blender.js`): Stearinens kant har et blødt loft, så den ikke brænder ud tæt på. Skeens skaft har fået sit eget, lysere stål. Den sorte skål har et svagt skær i kanten, så den kan ses mod mørket (i dag er den næsten usynlig). I vægtløshed er flammens lys svagt og blåt som flammen selv.
- **Et langsomt net:** Turens ure venter, til bordet kan ses (`nårKlar` i `js/ild.js`: lyset pustes først ud, og "Mere luft" trykkes først, når det kan ses). Turens skilte er skjult imens (`.henter-bord`). Er selve modulet mere end 5 sekunder undervejs (`MODUL_S` i `js/ild/bord.js`), kommer det gamle bord frem og bliver stående, og næste gang delen åbnes, står det nye der. "Henter bordet …" står der også, mens modulet hentes.
- **`tests/ild-blender.mjs`** (11 tjek, ca. 35 sekunder): alle består. De tre om det langsomme net fejler uden rettelserne (prøvet i et `git worktree`).
- **De fem gamle tests med adressen:** alle består (`ild` 11, `ild-forloeb` 16, `ild-forloeb2` 13, `ild-forloeb3` 14, `ild-knaldgas` 32). Kørt fra en kopi af testmappen med `sed 's/?test/?test\&ildbord=blender/'`. Uden adressen er de ikke kørt igen efter rettelserne (det gør `--ændret`).
- **Værktøjer:** `ild-billeder.mjs` har fået `intro`, `sod`, `glas`, `rum`, `laagvej` og `kugle`. `ild-ture.mjs [telefon|tablet|pc]` tager turenes trin.

## Mangler, i rækkefølge
1. **Mål** (`TAL=1`, i dag og Blender, pc og tablet): `lys`, `slukket`, `gas`, `gryde` og `rum` (lyset er ændret siden tabellen i prompt 2, og gryden er dæmpet til 0,6). Hentning, tegnekald, trekanter, hukommelse (tag shaderens teksturer med, `blender().teksturer`) og tid pr. billede, som i "Bordet i Lys og farver: dommen".
2. **Se efter i sammenligningen med i dag** (ikke afgjort): Kogepladen er grå og ikke sort, når gryden brænder. Et blåligt, lyst skær ved grydens venstre side. En lille, lys prik i olien og på kogepladen lige efter, at låget er på. Lågets kant har en stiplet linje helt tæt på. Er det også i dag, så lad det være, og nævn det.
3. **Sammenligningen** i `docs/blender-proeve/`: `ildbord.jpg` (`intro`, `gas` eller `aaben`, `hane`, `gryde`) og `ildbord-tablet.jpg`, og **dommen** i `docs/plan-grafisk-loeft.md` efter mønstret dér: bedre, ikke bedre, prisen og anbefalingen. Nævn de fire valg i "Valgt undervejs".
4. **`/faerdig`:** `--ændret`, `docs/kode/ild.md` (bordet, `lavVisning`, `nårKlar`, `MODUL_S`, testadgangen `blender`, `låg` og `vandIGryden`), `docs/erfaringer/blender.md` (listen i prompt 2 og den herunder), `tests/README.md`, `tests/docs/kemi-og-liv.md`, `tests/docs/vaerktoejer.md`, `billeder/ild/KILDER.md`, `docs/lige-nu/molekyler.md`, køen (nr. 4) i `docs/plan-grafisk-loeft.md`, nr. 80 i `docs/ikke-afproevet.md` med de to adresser til Tab A11, og de tre prompter til `docs/arkiv/`. Commit, PR og merge.

## Erfaringer fra session 2 (skal ind i `docs/erfaringer/blender.md`)
- **En sort ting foran en mørk himmel er væk.** Et svagt skær i kanten gør, at man kan se, at den er sort.
- **Se også scenen dér, hvor lampen skifter karakter** (vægtløshed): Lyset på tingene var stadig gult, selv om flammen var blå.
- **Hold modulet og filen tilbage hver for sig** i testen, og prøv et tryk på "Næste ›" imens. Et `setTimeout` i turen venter ikke af sig selv.
