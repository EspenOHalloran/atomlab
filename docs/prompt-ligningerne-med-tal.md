# Prompt: Tallene sat ind i Einsteins ligninger

*Skrevet af orkestratoren 8. december 2026 efter jeres ønske: "kan vi her sætte værdierne ind i ligningen, så det bliver endnu mere tydeligt? … noget lækkert, så man ser tallene inde i ligningen og forstår, hvad der sker." Gælder Einsteins bog i Opdagelserne (`js/data/opdagelser/einstein.js`, regnestykket under ligningen, fx "Med 99 % af lysets fart: 0,99 · 0,99 = 0,98 …"). **Venter, til ugegrænsen er nulstillet, og I har sagt go** (jeres ønske 8. december: "tænk godt over det, brug de ressourcer, der skal til"). Model: Opus. Effort: høj. Spor: Videnskabsfolkene.*

---

Navngiv chatten "Videnskabsfolkene · Tallene i Einsteins ligninger". Læs CLAUDE.md-læsekortet, `docs/stilguide.md` (regel 10 "Forvandlingen kan følges") og tjekliste D, og find, hvordan ligningen og leddene tegnes i Einsteins bog.

**Det skal ske:** Når man trykker på en fart (10 %, 50 %, 87 %, 99 %), bliver ligningen selv til regnestykket, trin for trin, med de samme bogstaver og farver som leddene ovenover:

1. τ = **20 s** · √(1 − (**0,99**)²)  (bogstaverne glider over i tallene; *t* og *v/V* får hver sin farve)
2. τ = 20 s · √(1 − **0,98**)
3. τ = 20 s · √**0,02**
4. τ = 20 s · **0,14**
5. τ = **2,8 s**  (svaret lyser op og passer med uret "Fløjet")

- Hvert trin står ca. 1 s, så man kan følge det (ROLIG: alle trin på én gang, uden bevægelse). Man kan trykke sig igennem med "Næste trin ›" eller se det køre.
- Samme idé i de to andre ligninger på hans sider (E = mc² og den om tyngdens tid), hvis de har et regnestykke.
- Tallene afrundes, som teksten gør i dag (0,99² ≈ 0,98), og det står ærligt et sted (fx "afrundet").
- I samme typografi som bogen (serif, som siden), ikke som en app-knap.
- Skærmbilleder før og efter på 844×390, 1024×768 og 1920×1080, 5-10 tjek (trinene kommer i rækkefølge, svaret passer med uret, ROLIG), `/faerdig`, PR og merge.

## Intet dobbelt (jeres ønske 8. december 2026)
Længere nede på siden står allerede "Regn selv: Hvor meget bagud?" (et ur med 1 % af lysets fart i et døgn, Einsteins lette udgave ½(v/V)², tre trin og et gæt). Det må ikke blive to regnestykker, der siger det samme. Derfor:

- **Ved ligningen (dette arbejde):** Den animerede indsættelse **erstatter** den nuværende tekst ("Med 99 % af lysets fart: 0,99 · 0,99 = 0,98 …"). Den viser den *nøjagtige* ligning, og det er programmet, der regner, når man vælger en fart. Rollen er: "se, hvad ligningen gør med tallene".
- **"Regn selv" (bliver, hvor den er):** Det er barnet, der regner, med den *lette* udgave. Den får samme sprog: tallene står inde i formlen og skifter trin for trin, når barnet trykker (½ · (**0,01**)² → ½ · **0,0001** → **0,00005** s pr. sekund → · 86.400 → **4,3 s**). Rollen er: "regn det selv".
- **Ens udseende i begge:** samme farver for *v/V*, *t* og svaret, samme skrift (bogens serif til ligningerne, i dag er "Regn selv" blandet), og samme måde at gå et trin frem på.
- **Tjek hele siden igennem** for andre steder, hvor det samme regnes to gange (fx E = mc² og tyngdens tid), og saml dem efter samme princip: ét sted, hvor programmet viser, og højst ét sted, hvor barnet selv regner.
- **Effort:** høj. Skift til xhigh, hvis animationen af ligningen (bogstaver, der glider over i tal, rødder og brøker, der skifter størrelse) viser sig svær at få pæn på telefon.
