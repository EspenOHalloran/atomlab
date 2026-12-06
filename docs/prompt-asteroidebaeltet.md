# Prompt: Solsystemet · Faktagrundlag og drejebog for asteroidebæltet

*Skrevet af orkestratoren 6. december 2026 efter jeres ønske: asteroidebæltet opprioriteres sammen med landing på månerne, med flot 3D. Model: Opus. Effort: xhigh (jeres krav 6. december, se nedenfor). Spor: Solsystemet.*


**Jeres krav (6. december 2026, ordret):** "Den skal sidde der. Altså fortælling, ui/ux og 3d skal være i top. Hvis de betyder xhigh eller max så er det sådan det skal være." Derfor: **effort xhigh** til drejebogen og til hvert byggetrin; **max** til et trin med en ny, svær shader (fx Titans dis eller isen på Europa), hvis drejebogen vurderer, at det løfter kvaliteten. Drejebogen skal have en wow-gennemgang pr. trin (stilguiden C1), en gennemgang af UI/UX på telefon, tablet og pc (tjekliste D) og en fortælling, der kan læses højt.

---

Navngiv chatten "Solsystemet · Asteroidebæltet: fakta og drejebog". **Opgaven er dokumenter, ikke kode.** Byggetrinnene kommer bagefter, hver med sit go.

## Læs først (kort)
- CLAUDE.md-læsekortet, [lige-nu/solsystemet.md](lige-nu/solsystemet.md), [retning.md](retning.md), [stilguide.md](stilguide.md) (især C1, wow i 3D), tjekliste D og E.
- Idé (3) i [ideer.md](ideer.md) (grep "Asteroidebæltet"), [plan-solsystemet.md](plan-solsystemet.md) (grep "Asteroidebæltet") og skabelonen [drejebog-merkur-pluto.md](drejebog-merkur-pluto.md).
- Hvordan bæltet tegnes i dag (`js/solsystem/`, grep "asteroid"), og teknikken fra flybyen, Stå på Mars og formmodellerne af Saturns måner (S3b).

## 1. Faktagrundlag: `docs/fakta-asteroidebaeltet.md`
Ceres (dværgplanet, Occator og de lyse pletter, mulig saltvand under overfladen), Vesta (Rheasilvia, den høje top), at bæltet er næsten tomt (afstand mellem asteroider, samlet masse), Kirkwood-hullerne og Jupiters rolle, hvorfor der ikke blev en planet, Dawn (2007-2018), og gerne Psyche (undervejs) og Lucy, hvis de passer ind. Tal med kilde (NASA/JPL, ESA, artikler). `/faktatjek` (læs [de kendte fælder](erfaringer/fakta-faelder.md) først). Sig det forsigtigt, hvis du er i tvivl.

## 2. Drejebog: `docs/drejebog-asteroidebaeltet.md`
- **Én kernesætning** (fx at bæltet er næsten tomt, og at Jupiter forhindrede en planet) og et forløb med Forløb-klodsen. Hvad skal han kunne sige bagefter?
- **Wow i 3D, konkret:** flyvningen ind i bæltet (prikkerne bliver til klipper, men der er langt imellem), Ceres og Vesta som formmodeller med Dawns kort og højder, lyset, de første 5 sekunder. Hvad er nyt, og hvad genbruges?
- **Data:** formmodeller og kort med fri licens (Dawn: PDS/SBN, USGS). Tjek med `curl`, om kilderne kan hentes. Et lukket domæne sendes til orkestratoren (brugeren åbner det).
- **Ydelse** på Tab A11 (`LAV_KVALITET`).
- **Byggetrin:** 2-4 trin, hver én PR, med effort (xhigh; max til en ny, svær shader, hvis det løfter kvaliteten) og en prompt pr. trin.

**Rør ikke sporet Måner** (`js/maaner*`, `docs/lige-nu/maaner.md`), som kører samtidig. Ret sporets fil (planen), og merge. Bed så orkestratoren om go til trin 1 med din anbefaling.
