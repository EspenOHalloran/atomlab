# Prompt: Ilds bord fra Blender til alle (4)

**Brugt og færdig 24. december 2026.** Status står i [molekyler.md](../lige-nu/molekyler.md).

*Skrevet 24. december 2026 af session 3. **I har sagt ja 24. december 2026: "Ilds bord til alle", altså også på tabletten** ([dommen](../plan-grafisk-loeft.md#ilds-bord-dommen-24-december-2026), nr. 80 i [Ikke afprøvet](../ikke-afproevet.md)). Lille opgave, én PR. **Model: Opus. Effort: høj.** Spor: Molekyler.*

## Prompt (kopiér)
> Navngiv chatten "Molekyler · Ilds bord til alle". Brugeren har sagt ja til Ilds bord fra Blender. Læs `docs/prompt-ild-blender-4.md`, afsnittet "Bordet fra Blender" i `docs/kode/ild.md` og "Når den nye bliver den, alle får" i `docs/erfaringer/blender.md`. Følg listen, og kør `/faerdig`.

## Listen
1. `VIL_HAVE` i `js/ild/bord.js`: Alle får det nye, og `?ildbord=gammel` viser det gamle (som `?lysbord=gammel`). Det gamle bliver som nødløsning. Siger brugeren "kun på pc", så lad `LAV_KVALITET` få det gamle.
2. **Studsen** på brænderens fod ligner en spids oven på lakken. Ret den i `billeder/ild/lav_ildbord.py` (den skal gå ind i foden), og bag igen (ca. et halvt minut).
3. **Introturen** (`docs/drejebog-introtur.md`): Se efter, om dens første scene bruger det nye bord, og at den ikke viser "Henter bordet …" midt i filmen.
4. Vend adresserne i `tests/ild-blender.mjs` og `tests/vaerktoejer/ild-billeder.mjs`, og kør de fem gamle tests begge veje (`sed` på en kopi af testmappen: `?test` bliver til `?test&ildbord=gammel`).
5. Status: nr. 80 på prøvelisten, `docs/lige-nu/molekyler.md` og køen i `docs/plan-grafisk-loeft.md`.
