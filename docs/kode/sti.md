# Koden: Stien i toplinjen (`js/sti.js`)

*Lavet 11. december 2026 (Småting · Hvor er jeg?, stilguiden A2 "Man kan altid se, hvor man er", jeres ønske 8. december 2026, valgt af orkestratoren samme dag). Testen er `tests/sti.mjs`.*

- **`visSti(skærm, led, { op, opTitel, linje })`** tegner hele stien i delens `h2` i toplinjen: delens navn, leddene og en lille linje under (`.sti-linje`, fx "Scene 1 af 5: Den mærkelige regel"). Stien står i h2, fordi alt andet i toplinjen er skjult under en tur (`.skærm.i-forløb .topbjælke > :not(a.knap, h2, .topknapper)`) og `.system-status` er skjult på telefonen. `led` er `[{ tekst, op?, titel? }]` efter delens navn, og det sidste led er stedet, man er (`.sti-her`, `aria-current`). Et led med `op` (ikke det sidste) er et link (`.sti-mellem.link-knap`, fx kloden i Solsystemet). Med `op` er delens navn et link ét niveau op (`.sti-op`). Uden led er navnet almindelig tekst. Stien tegnes kun om, når den ændrer sig, og knapperne bruger altid de nyeste funktioner.
- **HTML:** `<h2 class="sti" data-del="Kosmos"><span class="sti-vej"><span class="sti-del">Kosmos</span> <span class="sti-led" id="kosmosVej">› Tid og rum › <span class="sti-her">…</span></span></span><small class="sti-linje">…</small></h2>`. `#<skærm>Vej` starter med "›" (fx `#solsystemVej` = "› Jorden › Årstiderne", som testene læser), og h2's tekst er fx "Ild › Knaldgas". `data-del` er delens navn (loggen i `beskeder.js` bruger det). Når der er led, får toplinjen klassen `har-sti`, og delens faste undertekst (`.system-status`, fx "Vilde fænomener i rummet") er skjult.
- **CSS** (style.css, "Stien" efter `.topknapper`): h2 er en kolonne med to linjer inden for knappernes højde (toplinjen bliver ikke højere: 44 px på 844×390 som før). Midterleddene kortes med "…" først (`flex-shrink: 1000`), så stedet og knapperne står helt. Leddene er mindst 13 px. Linjen er skjult under en tur (turens linje siger "Trin 2 af 5"). På telefon på højkant deler stien række med "‹ Menu" (`flex: 1 1 110px`) og står ved siden af knapperne, når den kan få mindst 110 px (ellers står knapperne på rækken under, som i Kosmos). Er der ikke plads til stedet efter delens navn, står det på en linje under navnet (`.sti-vej` med `flex-wrap`, `.sti-led` med `flex: 1 1 5em`), så knapperne ikke skubbes ned (bogen i Opdagelserne blev lavere, testen `opdagelser` på 375×667).
- **`trinLinje(t)`** laver linjen af fænomenets `trin()`: "Scene 1 af 5: Den mærkelige regel" eller "Trin 2 af 4" (uden navn). `trin()` har to valgfrie felter: `navn` (trinets eget navn) og `ord` ('Scene', ellers 'Trin'). `navn` er sat i Big Bang, Solens fremtid, Årstiderne, Formørkelser, "Hvordan kan det ske?" (`ord: 'Scene'`), flybyen og Venus' tur ned.

## Hvem kalder den
| Del | Hvor | Stien |
|---|---|---|
| Kosmos og Solsystemet | `visStien()` i `faenomenskaerm.js` (fire gange i sekundet, efter `visSted`) | "Kosmos › Tid og rum › Hvordan kan det ske?" (gruppen er emnet), "Solsystemet › Mars › Olympus Mons" (kloden er et link, når man er et andet sted end ved hele kloden). Delens navn fører til forsiden. Linjen fra `trin()` |
| Kvantefysik | `visTure()` i `kvante.js` | "Kvantefysik › Gennem bakken" (`STI[scene]`) |
| Molekyler | `visMåde()` i `molekyler-skaerm.js` | "Molekyler › Del elektroner" eller "Giv elektroner" |
| Liv | `opdaterPanel()` i `liv.js` | "Liv › Stigen" (niveauets `knap`, ellers panelets titel, fx "Kopien") |
| Begyndelsen | `visStyring()` i `begyndelsen.js` | "Begyndelsen › RNA'et" (scenens knap) |
| Ild | `visIldSti()` i `ild.js` (efter `vælgScene` og i `stop`) | "Ild", "Ild › Atomerne" og "Ild › Knaldgas" ("Ild" går til bordet). Knaldgassens egen sti i `knaldgas.js` er fjernet |
| Gåderne | `visGåde` og `visOversigt` i `gaader.js` | "Gåderne › Antistof" (`g.navn`, "Gåderne" går til skinnen som "‹ Alle gåder") |
| Opdagelserne | `åbnBog` og `visHylde` i `opdagelser.js` | "Opdagelserne › Einstein" (`b.kort`, "Opdagelserne" går til hylden). Siden står i bladringen ("Side 2 af 6") |

Værkstedet, Det periodiske system, Stjerneovnen, Reaktoren (del-knapperne står i toplinjen), Batteriet og Ordbogen har ét sted og bruger ikke modulet. **En ny del med flere steder** kalder `visSti` dér, hvor stedet skifter (tjekliste D).
