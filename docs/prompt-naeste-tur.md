# Prompt: "Næste tur: … ›" til sidst i alle ture

*Skrevet 22. december 2026 af sessionen, der lavede turlinjen. Resten af valg 4 i [eftersyn-ture-ux.md](eftersyn-ture-ux.md). Spor Forløb, samme gren, Opus høj.*

> Spor Forløb: Lav "Næste tur: … ›" til sidst i alle 26 ture (valg 4, brugeren har givet go 22. december 2026). Arbejd videre på grenen `claude/turlinjen` (turlinjen, "Alle ture", "Overrask mig" og fund 10 er færdige og testet dér, men ikke merget). Én PR for det hele. Læs kun: denne fil, `docs/kode/forloeb-slut.md`, `vejKnapper`, `tegnSlutKort` og `klik` i `js/forloeb.js`, slutningen af `js/data/forloeb/liste.js` og de steder i delene, der står nedenfor.

## Opgaven
En fast, stille knap ved siden af "Leg frit", der stadig er den vigtige (fyldte). Klodsen laver den selv med `næsteTur(k.data.id, fremgang.forløbTaget)` fra `liste.js` (findes og er testet i `karrusel`) og starter turen med `åbnForløb(del, id)`.

**Forslag til klodsen:** En vej i delens `veje` må have `tur: '<id>'`. Er det den næste tur, bruger den fælles knap vejens egen `gør` (så kæderne i Liv og Ild starter turen på stedet som i dag), og vejen vises ikke to gange. Er det en anden tur, vises vejen kun, hvis den har en `tekst`. Ellers bruges `åbnForløb`.

**Veje, der i dag selv peger på en tur (må ikke stå to gange):**
- `js/ild.js` (ca. linje 1117-1125 og 1240): "Næste tur: Flammens form og farve", "Næste tur: Sluk den!" og "Se, hvor varmen kommer fra" (knaldgassen).
- `js/liv.js` (689), `js/liv-ordene.js` (174), `js/liv-kopien.js` (343), `js/liv-fejlen.js` (299, "Næste: Begyndelsen"). I tre af dem er næste tur den fyldte i dag. Den bliver stille, og "Leg frit" bliver fyldt. Selve kæden skal ikke ændres.
- `js/kosmos/tid.js` (739, fyldt i dag), `js/kvante-toner.js` (1360), `js/kvante-bakke.js` (569), `js/maaner/staamaaner.js` (1386, fyldt i dag), `js/maaner/underisen.js` (554), `js/maaner/landhuygens.js` (409).
- Uden en tur i dag: Værkstedet, Molekyler, Kvantefysik (striber), Ild 3, knaldgassen, Batteriet, Begyndelsen, Rundt om Solen, "Hvordan kan det ske?" og de fem bøger (`js/opdagelser.js` 98: her er "Bladr videre" den vigtige, stilguiden B21, og den skal den blive ved med at være).

## Pas på
- **Pladsen:** Kortet "Det så du" må ikke rulle på 844×390, 892×380 og 412×780 (`læsSlutKort` i `tests/hjaelp.mjs` tjekker det). Med fire knapper kan det blive for højt. Så går en af de andre veje ud, helst den, der peger på en anden tur.
- `åbnForløb` i den del, man allerede er i, kører delens `stop()` og `start()`. Prøv det fra Solsystemet og Opdagelserne.
- `tests/liv-fejlen.mjs` (linje 31) læser vejene i `liv-kopien.js` som tekst, og flere af turenes tests tjekker deres veje.

## Test
Alle 26 ture har præcis én "Næste tur: …", den er ikke den fyldte, den peger på det, `næsteTur` siger, og kortet ruller ikke (udvid løkken over turene i `tests/forloeb.mjs`). Prøv et tryk på den i to dele og på tværs af to dele.

## Til sidst
Merge `main` ind, kør `--ændret`, følg `/faerdig`, ret `docs/kode/forloeb-slut.md`, `docs/lige-nu/forloeb.md` (den siger "ikke merget endnu") og listen over filer, hvis der er nye, og lav PR'en for hele grenen. Slet eller arkivér denne prompt, når den er brugt.
