# Koden: Lys og farver

*Del nr. 2 i Elektricitet (`#lys`, startet 22. december 2026). Planen er [plan-lys.md](../plan-lys.md).*

- **`js/lys.js`** (skærmen): turens `DEL`, trækkene, kameraet, mærkerne, tavlen og panelerne. Et træk starter inden for `FANG` px af en ting (`ting()`) og falder på plads inden for `MÅL` px af målet (`læg()`). Et kort tryk gør det samme. `sted(navn)` regner midten og kassen til `fokusPå` ud fra punkterne i `STEDER`, kameraets retning efter skærmens form (`vinkler()`) og perspektivet. `koder` er stregkoderne på tavlen (gemmes ikke).
- **`js/lys/bord.js`** (`lavLysbord()`): bordet i 3D. `opstil({ salt, kilde })` stiller op uden at glide, `holdSalt(id)` flytter en ske til flammen, `stil(id)` flytter en kilde (`lampe`, `flamme`, `roer`) hen foran sprækken. `lyset()` er det, der går gennem prismet, og `fremme()` er sand, når spektret står på væggen. Lyset slukker, når kilden skifter, og løber så fra prismet til væggen på `FRONT_TID`.
- **Farverne:** `lysFarve(nm)` er valgt til skærmen (sRGB). I scenen regnes lyset lineært, så `lysLineær(nm)` laver dem om, ellers bliver de blege og for lyse.
- **Viften** er lodrette flader (`FLADER`: 64, 36 på touch) med additiv blanding, og hver streg er tre flader. Væggen og skæret på bordet bruger den samme shaderfunktion `spektrum(u, b)`. På væggen er en streg mindst ca. 3 pixel (`fwidth`). Skæret bruger en fast bredde: `fwidth` gav prikker på bordet.
- **Viften bliver ikke hvid på midten,** fordi flader, der ses næsten fra kanten, tones ned (`vSkraa`), og viften svinder ind mod væggen. **Støvkornene** (`STØV`) bruger de samme pladser (`PLADS`) og farver.
- **Wow-øjeblikket:** `opstil({ vent: 1.3 })` holder rummet mørkt, mens kameraet flytter sig. Så lyser lampen op (`TÆND`), og regnbuen er `REGNBUE_TID` om at nå væggen.
- **Lampen og skyggerne** er `js/kvante/lampe.js`, flammen er `js/flamme.js` (`salt`), begge uændrede.
- **Skyggen regnes kun igen, når noget flytter sig:** `harFlyttetSig()` i `bord.js` sammenligner kildernes og skeernes plads og drejning med dem, skyggen sidst blev regnet for. En ny ting, der kan flytte sig, skal med i `flytbare`. `bord().skygger` tæller, hvor mange gange den er regnet.
- **Ydelsen** (målt 22. december 2026 på testmaskinen uden grafikkort, 1280×720, regnbuen på væggen, median af ca. 150 billeder uden glød, kun til at sammenligne med): pc 44,5 ms pr. billede. Skyggen kostede 4,0 ms, da den blev regnet hver gang, viften koster 3,2 ms, og støvkornene kan ikke måles. Tablettens indstillinger: 35,3 ms, skyggen 2,2 ms og viften 0,7 ms. Den rigtige tablet er ikke målt.
- **Data:** `js/data/lys.js` (linjerne, farverne, panelets tekster og kortene) og `js/data/forloeb/lys.js` (turen `stregkode`).
- **Testadgang:** `atomlabTest.lys`: `forløb`, `startTur()`, `trin()`, `bord()`, `koder()`, `prøvet()`, `fremme()`, `vælgSalt(id)`, `vælgKilde(id)`, `plads(id)` og `mål('salt' | 'kilde')` (på skærmen, til at trække med musen), `streg(nm)` og `spol(sek)`.
- **Billeder:** `node tests/vaerktoejer/lys.mjs [pc|tablet|tablet-hoej|telefon|telefon-hoej] [salte|lampe|streg|koder|lab]`.
