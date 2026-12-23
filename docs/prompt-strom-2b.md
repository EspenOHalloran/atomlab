# Prompt: Strøm og magneter PR 2b, vindmøllen og resten

**Brugt og færdig 23. december 2026.** Næste er [PR 3](prompt-strom-3.md).

*Skrevet 23. december 2026 af sessionen PR 2 (trin 4 er færdigt, men samtalen blev for stor). Go'et er givet (22. december 2026). Der er ingen PR endnu: Arbejdet ligger på grenen `claude/strom-2`.*

> Spor Strøm og magneter, PR 2b "Vindmøllen". Navngiv chatten "Strøm og magneter · PR 2b: Vindmøllen". Fortsæt på grenen `claude/strom-2` (`git fetch origin claude/strom-2 main`, og merge `main` ind). Opus, xhigh. Nummer 50 på prøvelisten er dit.
>
> **Læs:** docs/lige-nu/strom.md, docs/kode/strom.md, docs/drejebog-strom.md afsnit 3 (trin 5), docs/fakta-strom-og-lys.md afsnit 5, `js/data/forloeb/strom.js`, `js/strom/spole.js`, `js/strom/lampe.js` og `js/strom/faelles.js`. `js/strom.js` med `grep spole` (vindmøllen skal ind de samme steder).
>
> **Færdigt (rør det kun, hvis noget er galt):** Trin 4 med fysikken i `js/data/strom.js`, ordet `spole` i Ordbogen (kun i `#strom .fl-tekst`, for "spole" er også at spole tiden) og testene af trin 4.
>
> **Byg:**
> 1. **Trin 5 "moelle"** i en ny fil `js/strom/moelle.js` (`lavMoelle(alt)`, med de samme funktioner som `lavSpole`: `opdater`, `vis`, `opstil`, `vink`, `punkt`, `tilstand`, `visMig`). Et forslag, der er regnet igennem, men ikke bygget:
>    - Aksen ligger langs x. Rotoren er til venstre med tre hvide vinger på ca. 4,6 cm (en rød stribe ved spidsen), navet i ca. 5,4 cm højde og et lyst tårn. Hatten er åben ind mod kameraet, og magneten (rød og hvid, tværs på akslen) sidder bagest i den (x ca. 3,4) mellem to spoler, én over og én under. Kameraet står ved `om` ca. 0,55, så vingerne ikke går ind foran magneten.
>    - Lampen fra `lampe.js` på bordet, så den ikke er bag hånden. Kredsen laves med `lavKreds`: fra lampens fod op langs tårnet, gennem begge spoler og ned igen.
>    - Fysikken i `js/data/strom.js`, så den kan testes: Spændingen er farten gange sinus til vinklen. Rød lampe, når den røde ende er på vej hen mod den øverste spole, og grøn, når den er på vej væk (det samme som ind og ud i trin 4).
>    - Man stryger hen over vingerne: Fingerens fart rundt om navet driver dem. En finger, der er langsommere end vingerne i samme retning, må ikke bremse dem (ellers bremser hvert nyt strøg). De løber selv ud på ca. 5-8 sekunder. Et kort tryk puffer lidt (står ingen steder).
>    - **Blinkene:** højst ca. 1,4 omgange i sekundet, så lampen blinker højst ca. 3 gange i sekundet (røde blink hurtigere end det kan være farlige for folk med epilepsi). Med `ROLIG` slukker lampen aldrig helt, mens møllen kører.
>    - Når man har drejet den ca. halvanden omgang, og lampen har lyst i begge farver, tager vinden over: tynde, lyse striber blæser gennem vingerne, og møllen drejer af sig selv. Så kommer Så efter ca. 3 sekunder. "Næste ›" før handlingen gør det samme.
>    - En gul ring og en buet pil ved vingerne, mens der ventes. Navnene "Vinger", "Magnet", "Spoler" og "Lampe".
>    - Forslag til tekster (ikke faktatjekket): *Spørg:* "Din finger bliver træt. Hvad kan bevæge magneten hele dagen? I toppen af den lille vindmølle sidder en magnet mellem to spoler." *Gør:* "Stryg hen over vingerne, så møllen drejer. Hold øje med lampen." *Så:* "Vinden drejer magneten forbi spolerne, og der kommer strøm. Det hedder en generator. Sådan laver en vindmølle strøm." *Hvorfor blinker lampen?* "Det er ligesom før: Elektronerne bliver skubbet den ene vej, når den røde ende er på vej hen mod spolen, og den anden vej, når den er på vej væk. Strømmen i stikkontakten skifter også retning, 100 gange i sekundet." Der er intet gæt i trin 5.
> 2. **Turen:** titlen "Nålen og spolen" (id `naalen` beholdes), kernesætningen "Strøm laver magnetisme, og en magnet, der bevæger sig, laver strøm. Sådan laver en vindmølle strøm.", `om` og opsamlingen til hele turen (hvorfor: strøm og magneter hører sammen begge veje, betydning: det meste af strømmen i verden laves med spoler og magneter, som skal faktatjekkes først). Ret også hjælpen (`#hjælpStrom` i `index.html`: fem trin), "Ærligt talt" (lampen er to lysdioder, en rigtig spole har mange flere ringe, og nogle møller har faste magneter, andre elektromagneter. Skriv ikke "de fleste", før det er slået op), menuens tekst om Elektricitet i `js/skaerme.js` (forslag: "Batteriet i din telefon, farvet lys og en magnet, der laver strøm") og kortet i `index.html` (forslag: "Flyt en nål uden at røre den, og lav strøm med en magnet").
> 3. **Ordet generator** i Ordbogen og i `ordbogliste.js`. `/faktatjek` på alle nye tekster, også trin 4 og ordet spole. De er skrevet, men ikke faktatjekket.
> 4. **`tests/strom.mjs`:** fem trin, titlen, og 2-3 nye tjek af trin 5 (blinker i takt og hurtigere giver mere, en finger, et skærmskift midt i et strøg). De nye filer i `js/strom/` skal ind i listen i `tests/koer-alle.mjs` (`js/strom/bord.js` står der). Skærmbilleder i alle fem størrelser: `node tests/vaerktoejer/strom.mjs <størrelse> spole ind ud spolesaa` og de nye scener.
> 5. **Dokumenterne:** plan-strom.md (valgene nedenfor), kode/strom.md, lige-nu, prøvelisten nr. 50, tests/docs, og prompten til PR 3 (`docs/prompt-strom-3.md`: Elektromagneten, Dynamoen og udfordringerne). Så `--ændret`, `/faerdig`, PR og merge.
>
> **Valg fra trin 4, der skal ind i plan-strom.md** (kan ændres af brugeren): Lampen står bag spolen, så hånden ikke dækker den. Gættene er "Nej", "Ja, når magneten bevæger sig" og "Ja, når magneten ligger i spolen" (kortere end drejebogens, så linjen ikke ruller på 844×390). Magnetens felt vises som blå linjer, når man har taget fat i den. Spændingen er størst, når den ene pol er inde i spolen og den anden uden for (regnet), hvor drejebogen siger "gennem spolens ende".
>
> **Åbent til orkestratoren:** Efter turen kan spolen og møllen kun prøves igen ved at vælge trinnet (stilguiden B7 vil have dem i laboratoriet). Det kommer i PR 3 med Dynamoen.
