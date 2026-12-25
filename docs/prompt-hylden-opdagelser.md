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

## Status
Lavet 25. december 2026 på grenen `claude/hylden-opdagelser`: alle ni omslag, reolen, to rækker, bogen, der åbner sig, testen `hylden`, hjælpen og menuens billede. Koden står i [kode/opdagelser-hylden.md](kode/opdagelser-hylden.md). Prøvearket blev godkendt af orkestratoren med tre rettelser (farverne, lyset på reolen og luft om titlerne på telefonen). Billeder: [pc](hylden/pc.jpg) og [tablet og telefon](hylden/tablet-og-telefon.jpg). De to tekster hos Einstein er også rettet.
