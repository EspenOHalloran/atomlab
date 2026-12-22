# Prompt: Detaljerne længere ud på Normal ("Stå på månerne")

*Skrevet af orkestratoren 22. december 2026. Jeres go samme dag: "Ja, prøv det på Normal". Spor Måner, Opus høj, én PR.*

> Spor Måner: Lad jordens fine detaljer gå længere ud på grafiktrinnet Normal i "Stå på månerne", med en kontakt i måleren. Læs denne fil, `docs/kode/maaner-jorden.md` (afsnittene om flisen, "Tones ind og ud", `D_TRE` og tabellen) og tjekliste E.

## Udgangspunktet
Flisen toner ud 35-70 m fra kameraet på Normal. På Høj går den store udgave ud til 140-260 m, og en kantet støj giver bakkerne et mønster ud til 600-1.000 m (`js/maaner/detalje.js`, `efterTrin`). Iris Xe har ca. 1,5 ms luft på Normal (`docs/plan-hoej-2.md`), og opslagene i flisen med anisotropi var det dyreste sidst (`docs/maalinger/grafiktrin-2026-12.md`).

## Opgaven
1. Normal: ca. 70-140 m for den store flise, anisotropi som nu. Prøv også støjen alene (uden ekstra opslag): Erfaringen fra Høj er, at flisen næsten er flad langt ude, så støjen kan give mere for prisen. Vælg det, der ses tydeligst pr. pris, og sig hvorfor.
2. En kontakt i måleren (`?maal`), så brugeren kan skifte mellem før og efter på stedet.
3. Tablet og Høj må ikke ændre sig. Skyggerne på Europa er godkendt 22. december 2026 og må heller ikke ændre sig.
4. Før- og efterbilleder fra Europa, Enceladus og Titan, sammenlignet i testbrowseren. Vis orkestratoren dem før merge.
5. Skriv målingen i `docs/ikke-afproevet.md`: Iris Xe på Normal, stående på Europa, 30 s med og uden kontakten. Godt nok: højst +1 ms, og billederne følger skærmen som før. Ellers rulles det tilbage.

## Til sidst
Merge `main` ind, følg `/faerdig`, ret `docs/kode/maaner-jorden.md` og `docs/lige-nu/maaner.md`, og arkivér denne prompt.
