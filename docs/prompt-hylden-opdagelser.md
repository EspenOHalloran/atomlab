# Prompt: Hylden i Opdagelserne får introturens bøger

*Skrevet 25. december 2026 af orkestrator (40). **Brugerens go samme dag:** "ja, hylden må få introturens bøger". Spor: Videnskabsfolkene. **Model: Opus. Effort: high.** Gren: `claude/hylden-opdagelser` fra `origin/main`. Én PR.*

Navngiv chatten "Videnskabsfolkene · Hylden i Opdagelserne". Tjek først, at ingen anden har bygget den (`git fetch origin`, `git branch -r | grep hylde`).

**Læs:** nr. 1 i [review-visuelt.md](review-visuelt.md), afsnit 1 og "PR 1" og "Tests" i afsnit 3 i [prompt-hylden-blender.md](prompt-hylden-blender.md), stilguiden afsnit A, tjekliste D og E, og af koden `js/opdagelser.js`, `js/bog/intro-hylde.js` (kun læses) og `.opd-`-reglerne i `style.css`.

**Det nye i forhold til planen:** Ingen Blender, selvom det er standard for nye ting (25. december 2026), fordi brugeren har valgt introturens bøger, og de er lavet i koden. Billederne af omslagene tages af introturens egne bøger (`js/bog/intro-hylde.js`) med et lille værktøj, der kan køres igen, når der kommer en ny bog. Resten af planens PR 1 gælder.

1. **Før-billeder** på pc, tablet og telefon.
2. **Prøveark:** Galileis og Bohrs omslag sat ind på siden med to rækker, før og efter ved siden af hinanden på pc og telefon. Send det til orkestratoren, og vent på svar, før resten laves.
3. **Alle omslag:** læder, guldhjørner og portrættet i en oval. Titel og navn skal være skarpe i alle størrelser. Alle billeder på hylden højst 0,6 MB tilsammen (i dag 1,57 MB).
4. **To rækker** på pc og tablet på langs: før 1700 øverst og efter 1800 nederst.
5. **Bogen åbner sig,** når man trykker. Straks med `ROLIG` og fra links.
6. **Tests:** Ret `tests/opdagelser.mjs`, hvor den kræver én række, men behold kravene om hele navne, trykflader på mindst 44 px og alt inden for skærmen. Ret også fejlen med titlerne på 821-915 px ([åbne punkter](lige-nu/aabne-punkter.md)).

**Rør ikke** introturen: `js/introtur*.js`, `js/data/introtur*.js` og `js/bog/intro-hylde.js` (en anden session kan arbejde i den). Kan bøgerne ikke fotograferes uden at rette dér, så stop, og spørg orkestratoren. Behold `#opdHylde`, `data-bog`, `aria-label` og klasserne `opd-*`. Skriv i hjælpen, at bindene er tegnet og ikke er kopier af de rigtige.

Kør `/faerdig`, merge selv, og sæt status "prøve" på listen i [ikke-afproevet.md](ikke-afproevet.md).

## Status 25. december 2026 (sat på pause af orkestratoren, så introturen går forud)
Grenen `claude/hylden-opdagelser`. **Prøvearket er lavet og sendt** ([siden](https://claude.ai/artifact/6ZisDzNJRHvdD8LQxH2Vc5), privat hos brugeren) og venter på svar.

**Lavet:** `billeder/biblioteket/lav_hylde.mjs` (fotograferer introturens bøger og reol uden at rette i `intro-hylde.js`: `node billeder/biblioteket/lav_hylde.mjs [bog … reol ryg]`, uden navne laves alt), `tests/vaerktoejer/hylden-billeder.mjs` (skærmbilleder i 13 størrelser), `.opd-`-reglerne i `style.css` (alt følger `--b`, `--h` og `--r`), to rækker, reolen og omslagene til Galilei og Bohr.

**Mangler:**
1. Svaret på prøvearket. Forslag til rettelser: hvidere lampe (Galileis violet og Bohrs blågrønne går mod vinrød og grøn), lidt lysere reol, og luft mellem titel og ramme på telefonen ("Det umulige atom").
2. De andre syv omslag. Slet så `PRØVE` og den gamle gren i `rygHTML` i `js/opdagelser.js`. Mål vægten (loft 0,6 MB).
3. Bogen, der åbner sig (straks med `ROLIG` og fra links).
4. Tests, hjælpen (bindene er tegnet), `KILDER.md`, menuens billede af Biblioteket og resten af dokumenterne.
5. Einsteins sætning som egen commit (brugerens ja 25. december 2026): "Du har selv læst de tre ligninger på hans egne sider." → "På de næste sider kan du læse de tre ligninger, som han selv skrev dem." i `js/data/forloeb/einstein.js` og de steder, `grep` finder. Fund 2 i `docs/eftersyn-boeger/einstein.md` til rettet, og "To ting venter på jer" i sporets fil. GPS-sætningen (fund 1) røres ikke. Kør Einsteins test.
