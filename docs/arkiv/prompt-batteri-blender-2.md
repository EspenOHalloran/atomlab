# Prompt: Batteriet i Blender, del 2 (detaljer, tekst, tests og ark)

*Færdig 25. december 2026 (dommen står i [plan-grafisk-loeft.md](../plan-grafisk-loeft.md)).* *Skrevet 25. december 2026 af sessionen "Batteriet · Blender-skitse", som stoppede ved 350.000 tokens (grænsen i CLAUDE.md). Spor Batteriet. **Model: Opus. Effort: xhigh.** Samme gren og samme PR: `claude/batteri-blender`. Afløser [den første prompt](https://github.com/EspenOHalloran/atomlab/blob/claude/orkestrator-45/docs/prompt-batteri-blender.md) (den ligger på grenen `claude/orkestrator-45`), men dens krav gælder stadig og står kort herunder.*

## Prompt (kopiér)

> Spor: Batteriet. Navngiv chatten "Batteriet · Blender-skitse 2". Fortsæt på grenen `claude/batteri-blender` (`git fetch origin claude/batteri-blender`, og merge `main` ind først). Læs `docs/prompt-batteri-blender-2.md` (hele), `billeder/batteri/lav_batteri.py`, `js/batteri/bord-blender.js` og `git diff origin/main -- js/batteri.js`. Læs kun andet, når det skal bruges. Lav resten af listen, og skriv til orkestratoren, når arket ligger på grenen. **Ingen PR og ingen merge, før orkestratoren skriver, at main er åben.**

## Det virker nu
Adressen er `?batteri=blender#batteri` (fuld adresse, når det er merget: https://espenohalloran.github.io/atomlab/?batteri=blender#batteri). Uden den er Batteriet det gamle, og intet nyt hentes ud over det lille `js/batteri/hent-bord.js` og de fælles filer, det bruger.
- **Modellen** (`lav_batteri.py alt`, 80 sekunder): bord, bakke med bagvæg og lyse snitkanter, plader af kobber og aluminium med flig og klemme, en bro med afbryder og lampe, og en lader. `batteri.glb` 210 KB, `-lille` 148 KB. Pc'en henter 587 KB i alt med træ og rum.
- **Lyset:** Ingen ny lampe i scenen, så krystallerne og ionerne tegnes som før. Rummets lys og pærens skær er bagt i hver sit billede, og pærens følger strømmen.
- **Afbryderen og lampen sidder begge i kredsen hele tiden** (i den gamle bytter de plads). Armen lukker, og pæren lyser. Elektronerne løber synligt foran armen og fatningen. Laderen tager deres plads, når man lader op.
- **Kameraet er uændret.** De tre vinkler ligger i [batteri-vinkler.jpg](../blender-proeve/batteri-vinkler.jpg): Dagens er valgt, for den viser lagene, dybden og begge plader på én gang. Forfra er lagene i grafitten lettere at skille ad, men dybden forsvinder. Fra siden og højere fylder skillevæggen og aluminiumspladens brune yderside mere.
- **Foreløbigt ark:** (slettet, afløst af [batteri.jpg](../blender-proeve/batteri.jpg)) (i dag til venstre, øverst slukket, nederst tændt).
- **Billedværktøjet:** `TAL=1 node tests/vaerktoejer/batteri-billeder.mjs pc slukket taendt` (ca. et minut, også `tablet`, `hoejkant`, `telefon`, `lader`, `koe`).

## Mangler, i rækkefølge
1. **Fejl i modellen:**
   - Aluminiumspladens forkant har en stiplet linje: Pladens forside og elektrolyttens ligger begge i z = 2,5. Gør pladerne lidt dybere (fx 5,08). Se også efter ved kobberet.
   - Aluminiumspladens yderside er brun. Den spejler de varme vægge. `ALU` er allerede gjort kølig, og det var ikke nok: Giv den sit eget materiale eller en lavere `uRumGlans` og lidt lys fra rummet.
   - Pæren er meget hvid, når den er slukket, og trækker blikket. Dæmp den.
   - Den venstre og højre ende af bordet er meget mørk, når pæren er slukket.
   - Ikke set endnu: laderen, kortslutningen ("Snyd laderen"), køen (`koe`) og alle størrelser undtagen pc.
2. **Mål lysstyrken om ionerne rigtigt.** Første måling (i dag / skitsen): lige omkring ionerne 98 / 99 slukket og 102 / 99 tændt, altså ens. Selve ionerne svingede 15 op og ned i hver sin retning, fordi de ikke står ens i de to billeder. Stil dem ens, før tallet bruges.
3. **"Ærligt talt"** i `index.html` (`data-lag="batteri-ærligt"`): Atomerne er tegnet alt for store i forhold til batteriet, og et rigtigt batteri er rullet eller lagt i mange tynde lag. Kobber sidder ved grafitten og aluminium ved metaloxidet. Teksten ses af alle, også uden adressen, så den skal passe til begge udgaver. Kør `/faktatjek` på den og på de andre påstande.
4. **Turen, laboratoriet og et langsomt net:** Prøv modulet og filen holdt tilbage hver for sig, og "Næste ›" imens. `opdater` står stille, og `.fl-skilte` er skjult (`#batteri.henter-bord`), til bordet er fremme. Prøv også ringen i trin 1, trykket på afbryderen og på lampen (den sidder nu ved x = 1,15) og alle størrelser (`tests/vaerktoejer/maal-batteri-plads.mjs` viser målene for den gamle).
5. **Tablet:** højst ca. 0,6 MB. Mål det, og mål tiden pr. billede med `TAL=1 TID=1`.
6. **`tests/batteri-blender.mjs`:** 5-10 af det vigtigste efter mønstret i `tests/ild-blender.mjs`, og ind i `ALLE` i `tests/koer-alle.mjs`. Testadgang: `atomlabTest.batteri.blender()`.
7. **Før- og efter-arket** på pc og tablet, tændt og slukket, i `docs/blender-proeve/`. Slet det foreløbige. Skriv en ærlig dom: Er det bedre, og forklarer det mere?
8. **`/faerdig`**, `billeder/batteri/KILDER.md`, `docs/kode/batteri.md`, sporets fil og `docs/plan-grafisk-loeft.md`.

## Regler for opgaven
- Rør kun Batteriets egne filer, din egen blok i `style.css` og nye filer. Skal noget i `js/blender/` ændres, så spørg orkestratoren først. Andre sessioner arbejder i `js/kvante*`, `js/liv*`, `js/bog/` og `js/opdagelser.js`.
- Ionerne har blikket. Bordet og pladerne må ikke tage det fra dem.
- Blender installeres med `python3 -m venv <scratchpad>/bl && <scratchpad>/bl/bin/pip install bpy==5.3.1 OpenEXR pillow` (et minut).
