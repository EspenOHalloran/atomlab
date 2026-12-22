# Testene: Atomer og energi

*Hører til oversigten [tests/README.md](../README.md), hvor det står, hvordan testene køres. En ny test får en linje her og sit navn i oversigten.*

| Test | Hvad den tjekker |
|---|---|
| `henfaldsregler` | Henfaldsreglerne mod ca. 140 kendte kerner, de letteste kerners grænser, at alle kæder ender stabilt, og at de tre naturlige kæder (uran-238, uran-235 og thorium-232) følger den rigtige vej. Kører uden browser. |
| `orbitaler` | Orbitalerne (`js/data/orbitaler.js`): antallet af knuder, middelafstanden, formerne (p langs aksen, d med fire blade), at neutrale atomer følger konfigurationen, og at ioner har de rigtige orbitaler (fx Fe²⁺ mister 4s før 3d). Kører uden browser. |
| `vaerksted` | Atomværkstedet: menu, byg atomer, stabile og ustabile kerner, tællere, fanerne, at "Ryd" og straks uran ikke løber tør for plads i grafikken, ophavsretten i hjælpen, udgaverne af atomet (`?udgaver`), G3's bløde kugler og glimt i skyen og "Grundstoffet flyver hjem" (lyset til feltet, tælleren 0 → 1, uden lys med "reducer bevægelse"), og at tabellen er én linje og højre panel lavt, til der er et atom |
| `henfald` | Tritium henfalder, ion lige efter henfaldet, stabilitetskortet og opgaverne |
| `system` | Det periodiske system på pc: væggen, grundstofkortet (også lagene: tre linjer, "Mere" og links), filtre og opgaven "byg jern", og ✓ og tallene i "Din fremgang" i menuen (intet "Næste eventyr") |
| `system-mobil` | Det periodiske system på telefon, tablet og pc: tryk, træk, knib, søgning og filtre |
| `kategorier` | Kategorierne i Det periodiske system: dataene (medlemmer og eksempler hører til kategorien), at hvert kategorikort vises med atom og forsøg, at væggen bliver smallere, valg i forsøget, at et medlem åbner grundstoffet, søgning og ✕, fagord i kortet, links til Reaktoren og Kosmos, kategorien under navnet som "Hvorfor?"-kort med "Se hele kategorien ›" (fra grundstofkortet og fra værkstedet, Esc, ingen rullebjælke i infopanelet), og telefon |
| `stjerneovn` | Stjerneovnen: fusion, for koldt, energi, tempoknapperne, opgaver kun ved egne skud, og at "Vis mig" lige efter et eget skud laver en reaktion 120 af 120 gange. Plasmaet: farven efter temperaturen, stille på pause, og at en fusion tænder lampen og sender en ring uden nye shadere |
| `stjerneovn-mus` | Stjerneovnen med mus: ramme-procent, slowmotion, pause, kernelisten, grafen og rejsen ind i Solen |
| `reaktor` | Reaktoren: spaltning, uran-238, kædereaktion, nødstop, at "Vis mig" kommer i gang 200 af 200 gange, ikke dør ud, og at reaktoren som regel kører videre bagefter (100 forsøg), og at Kosmos' faneknapper ikke ændrer Reaktoren |
| `batteri` | Batteriet: opladning, afladning, elektron-kæden, afbryderen og kortslutning, ingen guide (turen afløser den), "Næste skridt", "Vis mig" (slowmotion, to ioner, klarer ingen opgaver), gitrene, navnet, "Start forfra" (to tryk), spændingsfaldet med grafen, køen i 3D og beskyttelsen under belastning, og panelerne efter Mindre på skærmen (44 px og tegnede ikoner, titel, sætning, to spørgsmål, intet folder sig selv ud, kortet `batteriomvej`, to farver, højre panel tonet under strøm og foldet på telefon på langs) |
| `batteri-forloeb` | Batteriets tur "Hvor kommer strømmen fra?": starter første gang (ikke efter "Udforsk selv"), scenen står stille under gættet, hvert trins handling og "Næste ›" uden handling, køen i trin 3, spændingen kryber op i trin 4 (også efter et tomt batteri), "Det så du" med to sider og vejene, opgaverne b-lampe og b-sag, knapnavnene og "Tag turen igen" |
