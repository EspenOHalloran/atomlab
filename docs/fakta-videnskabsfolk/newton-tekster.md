# Teksterne i Newtons bog: siderne, oversættelsen og faktatjekket (N5a)

*Lavet 23. december 2026 af Opus (effort høj) til [drejebogen](../drejebog-newton.md) afsnit 7. Hele teksten sætning for sætning (24 rækker på latin og 7 på engelsk, med dansk) står kun ét sted: `BOGEN.linjer` i `js/data/opdagelser/newton.js`. Her står, hvordan den er kontrolleret. N5b skriver faktatjekket af "Om Newton" nederst.*

## 1. Afskriften
- **Latinen** er læst på sidebillederne `n400`, `n403` og `n404` (archive.org `philosophiaenat00newt`, 1.930 × 2.674 px), ikke i OCR'en. Det lange s er skrevet som s, æ som ae, og accenterne er udeladt (à → a, reciprocè → reciproce). Det siger noten i "Linje for linje".
- **Engelsk (1728):** s. 5, 6 og 7 er læst på billederne `n34`, `n35` og `n38` (Wellcome, `b30538567`). Gamle stavemåder er beholdt: encreased, area's og highths. Titelbladet siger "Translated into English", og forordet siger, at originalen er på latin.
- **Kopernikus' 60⅓:** Nævneren er slidt på siden og ligner næsten et 8-tal. 60⅓ står i faktafilen fra før, passer til den slidte form og er det tal, gåden bruger. Den engelske udgave fra 1729 har også "60" og en brøk ved Kopernikus, men brøken er ikke til at læse i OCR'en. **Ret sikker**, ikke sikker.

## 2. Oversættelsen
- **Kontrollen:** Sætning 4 er holdt op mod Andrew Mottes engelske oversættelse (London 1729, archive.org `bim_eighteenth-century_principia-english-th_newton-sir-isaac_1729_2`, s. 215-217, læst i OCR-teksten). Den bygger på 3. udgave, så tal og eksempler er andre, men de sætninger, der er ens, har samme mening: Månen, der slippes, 60 · 60, "very same force, which we commonly call gravity", de to kræfter og Jorden, der står stille.
- **Resten** (s. 403 og de øverste linjer på s. 406) er vores egen oversættelse uden kontrol. Ingen, der er uddannet i latin, har læst den. Det skal stå i "Ærligt talt" (N5b).
- **Valg:** "Gravitare in terram" er "er tung mod Jorden" (ordret). "In ratione sesquialtera" er "i halvanden potens" med en forklaring i parentes. "Miles" er "mil (engelske)".
- **Forskelle fra 1687 til 3. udgave** (kan bruges i "For nørder"): 1687 har Kircher 62½ og "ca. 61" efter rettelsen af Tycho. 1729 har Street i stedet for Kircher og "60" med en brøk.

## 3. Faktatjekket
| Påstand | Kilde | Resultat |
|---|---|---|
| Newton skrev selv, at han først lavede en let udgave, så flere kunne læse den | S. 401 (`n398`) og forordet i 1728-bogen | OK |
| Tegningen kom på tryk i 1728, året efter hans død | Titelbladet (M DCC XXVIII), død 31. marts 1727 (ny kalender) | OK |
| Galilei fandt månerne 77 år før | 1610 → 1687 | OK |
| Io: 1 døgn, 18 timer og 28⅗ minut. "I dag måler man næsten det samme" | S. 403. I dag 1,769 døgn = 1 døgn, 18 timer og 27-28 minutter | OK |
| Afstand³ / tid² er ens for alle fire måner (55,4) | Regnet med tabellen, testes i Node | OK (inden for 0,3 %) |
| En Paris-fod er 32,5 cm, og 15 1/12 fod er 4,9 m | Regnet (faktafilen afsnit 4) | OK |
| De to yderste ringe er ting, der kastes fra større højder | S. 7: "from greater heights". Teksten siger ikke direkte "ringene" | OK, vores læsning af figuren |
