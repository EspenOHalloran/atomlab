# Prompt: Alle tests på GitHub Actions (prøve)

*Skrevet 22. december 2026 af orkestratoren (7). **Jeres go samme dag: "Ja, prøv GitHub Actions".** Spor: Småting (efter Mælkevejen fra et rigtigt kort). Model: Opus, effort: høj. Én PR, gren `claude/github-actions`.*

**Målet:** Hele samlingen kører på GitHub efter hver merge af kode til `main`, så fejl i dele, som en session ikke selv testede, bliver fundet. Det er en prøve. `--ændret` gøres **ikke** smallere i denne opgave: Det har intet go endnu og tages først op, når Actions har vist sig stabil.

**Læs:** [testværktøjet](erfaringer/testvaerktoejet.md) (tallene fra 22. december), `tests/README.md`, `tests/koer-alle.mjs` og tjekliste F.

## Krav
- Én fil i `.github/workflows/`. Den starter ved push til `main`, når andet end dokumenter er ændret (`docs/**` og `*.md` springes over), og kan startes i hånden (`workflow_dispatch`).
- Samlingen deles i ca. fire job efter tiderne i `tests/tider.json`, så de bliver nogenlunde lige lange. En ny test uden tid skal også med, og ingen test må falde ud (tjek, at jobbene tilsammen giver hele `ALLE`).
- Et nyt push afbryder en kørsel, der er i gang (`concurrency`). Hvert job har en tidsgrænse.
- Kun læseadgang (`permissions: contents: read`), ingen hemmeligheder og kun GitHubs egne actions, låst til en bestemt version.
- Playwright installeres kun på GitHubs maskine i samme version som her. Der kommer ingen `package.json` i repoet (CLAUDE.md).
- Den må ikke røre udgivelsen på GitHub Pages.
- Ved en fejl skal loggen tydeligt sige, hvilken test og hvilket tjek der var rødt.

## Prøven
1. Kør den på grenen først (midlertidig `push` på grenen, som fjernes før merge), og mål tiden pr. job, antal røde og farten mod vores 31 min.
2. Kør den mindst tre gange på den samme kode. En test, der kun nogle gange er rød, undersøges og rettes ved årsagen. Den må ikke slås fra eller springes over, og der må ikke lægges automatiske gentagelser ind, som skjuler den.
3. Merge, og se, at kørslen efter merge er grøn.

**Afvises push af workflowfilen** (rettigheden "workflows" mangler), så gå ikke uden om det: Meld det til orkestratoren med det, brugeren skal godkende.

## Bagefter
Skriv i `tests/README.md` og testværktøjet, hvordan en kørsel læses med `gh api repos/EspenOHalloran/atomlab/actions/runs`, og hvad man gør ved en rød. Orkestratoren ser efter røde kørsler ved hvert tjek (tilføj det i [prompt-orkestrator.md](prompt-orkestrator.md) afsnit 3). Meld tallene og en anbefaling om smallere `--ændret`.
