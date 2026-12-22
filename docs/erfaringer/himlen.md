# Himlen fra rigtige data (3D-reviewet 1b, 22. december 2026)

- **`fraÆkvator` i `planeter.js` giver allerede programmets retninger.** Første udgave byttede akserne en gang til bagefter, så himlen stod forkert, uden at det kunne ses på et billede. `tests/himmel.mjs` fandt det, fordi den regner på kendte steder (Orion, de Magellanske Skyer) og ikke kun ser, om der er en himmel.
- **En spejlvendt himmel ligner en rigtig.** Himlen ses indefra, så rektascensionen vokser mod venstre. Test det med noget, der har en fast højre og venstre side (Betelgeuse til venstre for Bellatrix, når nord er op), og sammenlign lyset i det tegnede billede med det spejlvendte sted.
- **Vilkårene afgør kilden:** Hipparcos må kun bruges ikke-kommercielt (CC BY-NC 3.0 IGO), så stjernerne ligger i deres egen fil og er undtaget i `LICENSE`. For UCAC3 kunne vilkårene ikke findes, så de to pletter er skåret ud.
- **Årstider på en anden planet skal have en halvkugle:** "Om foråret på Mars" er efterår ved Gale, der ligger syd for ækvator. Skriv "når foråret begynder på den nordlige halvkugle".
- **`koer-alle.mjs` kender ikke `--help`:** Ukendte flag springes over, og så starter hele samlingen.
