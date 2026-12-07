# Prompt: Rettelser efter jeres afprøvning 7. december 2026 (Måner og Asteroidebæltet)

*Skrevet af orkestratoren 7. december 2026 ud fra jeres fund på pc'en (Iris Xe) og skærmbillederne i chatten. Startes efter A2 og før L4. Model: Opus. Effort: høj. Spor: Måner (fundene i "Stå på månerne") og Solsystemet (fundene i Asteroidebæltet), én session, fordi de skal rettes, før der bygges videre oven på dem.*

---

Navngiv chatten "Småting · Rettelser efter afprøvningen 7. december". Læs CLAUDE.md-læsekortet, `docs/stilguide.md` (især regel 10 "Forvandlingen kan følges" og B9/B13 "Handlingen peger på noget, man kan se"), tjekliste D og E, `docs/kode/maaner-staa.md` og `docs/kode/asteroider.md`. Lav én PR pr. område (Asteroidebæltet, Stå på månerne), med skærmbilleder før og efter af hvert punkt på 844×390, 1024×768 og 1920×1080, og `/faerdig`. Spørg orkestratoren med anbefaling først, hvis et punkt kræver et valg.

## Asteroidebæltet (A1)
1. **"Jupiters takt" er kaotisk og for hurtig** (jeres ord: "Jeg forstår slet ikke, hvad der sker"). Byg den om efter stilguidens regel 10: langsomt, delt i dele, der står stille, og en kort tekst ved hvert stop ("1. Klippen går 3 omgange …", "2. Jupiter går 1 …", "3. De mødes samme sted igen og igen, så Jupiter trækker det samme sted hver gang"). Pause mellem delene, og "Næste ›" eller ▶ for at gå videre. Til sidst: hvorfor det giver et hul i bæltet.
2. **Tiden går for hurtigt** i bæltet ("Hvorfor flyver de så hurtigt rundt?"). Overvej en langsommere starthastighed (fx en måned i sekundet), og at ▶/⏩ skifter op.
3. **Datoboksen skifter bredde** efter måneden ("September 2059 · et år i sekundet"). Fast bredde (fx `min-width` og `font-variant-numeric: tabular-nums`, teksten centreret).
4. **"Asteroidebæltet" går ind over nabofelterne** i stedsgitteret "Vælg et sted" (smalt panel, fx 720 px høj pc og tablet). Ordet skal brydes, forkortes eller feltet være bredere, uden at gitteret skrider.

## Stå på månerne (L1-L3)
5. **"Tryk ⏩ øverst" kan ikke findes** (trin 3 på Enceladus). Knapperne for tiden sidder nederst til højre, og på det billede var de skjult. Teksten skal pege på noget, der kan ses (B9): et mærke eller en ring på knappen, og knappen skal være synlig i trinet.
6. **Banetegningen ("Fontænerne", "Banen er tegnet meget mere aflang") står der hele tiden** og forstyrrer. Vis den kun i det trin, der handler om banen, og lad den ellers kunne lukkes eller foldes sammen.
7. **Mellemrumstasten giver et mærkeligt lag:** banetegningen bliver kæmpestor over hele billedet (stiplet bane, gul Saturn-skive, hvid Enceladus) og teksten nederst til venstre. Find ud af hvorfor, og ret det.
8. **Hoppet: "36 m" skal tydeligt sige, at det er højden over Enceladus' overflade** (fx "36 m over isen" med en lille pil ned), og ikke ligge oven i banetegningen.
9. **Skyggerne er pixelerede**, når lyset glider ind over skrænten ved Damascus Sulcus (kantede, sorte klatter). Blødere og skarpere skygger (skyggekortets opløsning og udstrækning, evt. PCF). Står også som punkt til L5, men er så synligt, at det rettes nu.
10. **Europa tæt på er mindre imponerende:** jorden ved Conamara ligner blød beige sand i klumper (ikke is). Mere detalje tæt på (skarp is med rim, revner og kanter), og en farve, der ligner is med salte, ikke sand. Tjek mod drejebogens afsnit 6 ("kan man se, at det er is").
11. **"regnet" i Under isen** (forklaringen "Is ca. 15-25 km (regnet)", "Sten regnet", "Jern regnet"): skriv "beregnet" eller "skønnet" alt efter, hvad der passer fagligt (/faktatjek).

## Ikke i denne session
- Jeres spørgsmål om en højere grafikindstilling på pc'er, der kan klare det, venter på jeres valg (se `docs/orkestrator-status.md`).
