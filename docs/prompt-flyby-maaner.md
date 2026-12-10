# Prompt: Jupiters måner i flybyen og vejen til landing fra flybyen

*Skrevet 10. december 2026 af orkestratoren (session_01VDmQuAAsEdCFE9BweHJCAV) efter jeres spørgsmål og jeres go samme dag. Spor: Solsystemet. Titel: "Solsystemet · Månerne i flybyen". Opus, effort høj. Lille til mellem opgave.*

## Baggrund (jeres spørgsmål 10. december 2026)
1. *"Hvorfor er Jupiters måner ikke med i flyby af Jupiter?"* Jeres svar 7. november 2026 (`docs/plan-jupiter.md`, afsnit med svar 4) var: Månerne kommer med i flybyen, når de er bygget færdige. Flybyen fik derfor 5 stop. J3 (månerne) blev færdig samme dag, og Europa har siden fået "Stå på Europa" og "Under isen", men ingen har lagt månerne ind i flybyen. Det er et glemt hul.
2. *"Skal der i flyby af Saturn, når man når til Titan, være mulighed for at klikke 'land på Titan'?"* Svaret er ja. Titans side har allerede "🧍 Stå ved Titans søer" og "Land med Huygens" (`js/data/sider/saturn.js`), men i flybyen ligger de i panelet og kan være langt nede, især på tablet.

## Opgaven
**A. Jupiters fire måner i flybyen** (`TUR` i `js/kosmos/jupiter.js`):
- Ét stop pr. måne efter "I Jupiters skygge", i rækkefølgen Io, Europa, Ganymedes og Callisto (indefra og ud, som ved Saturn). Turen får 9 stop. Ret kommentaren "Io kommer med, når månerne er bygget færdige" og `docs/plan-jupiter.md`.
- Flyvningen til en måne skal bruge det besøg, der findes i forvejen (tryk på en måne). Se, hvordan Saturns flyby flyver til sine måner, og genbrug det. Lav ikke en ny vej.
- Undertekster under ca. 160 tegn, en vinkel hver: Io (vulkanerne, det mest vulkanske sted i solsystemet), Europa (havet under isen), Ganymedes (den største måne, større end Merkur, eget magnetfelt) og Callisto (den mest krateroversåede overflade). Tag fakta fra månernes sider og `docs/fakta-solsystemet.md` (del 5), og kør `/faktatjek` (læs fælderne først).
- `TUR_SLUT` skal stadig passe.

**B. Vejen til landing fra flybyen** (Jupiter og Saturn):
- Ved stop, hvor man kan lande eller stå, skal knappen ses uden at rulle: **Europa** ("🧍 Stå på Europa" og "Se under isen"), **Enceladus** ("🧍 Stå på Enceladus") og **Titan** ("🧍 Stå ved Titans søer" og "Land med Huygens"). Brug stoppets `nu`-linje ("Lige nu" i panelet), som Jupiters stop allerede gør med kontakterne. Lav ikke en ny slags knap. Tjek først, om Saturns måne-stop kan få `nu` (i dag får de kun `tekst: m.kort`).
- Knapperne skal virke midt i turen: Turen stopper pænt, og ‹ tilbage fra landingen fører tilbage til Saturn eller Jupiter (tjek, at stien/brødkrummen passer, se også [prompt-hvor-er-jeg.md](prompt-hvor-er-jeg.md), uden at bygge den).

## Krav
- Stilguiden: B9 (handlingen peger på noget, der ses) og regel 10. Tjekliste D og E. Skærmbilleder af de nye stop på 844×390, 1024×768, 800×1280 og 1920×1080, før og efter. Knappen skal kunne ses uden at rulle på 844×390.
- Tests: Udvid Jupiters flyby-test (alle 9 stop med `hop`, vent på `!tur().flyver`) og tjek, at landingsknappen findes ved Europa, Enceladus og Titan og fører det rigtige sted hen. `node tests/koer-alle.mjs --ændret`.
- Commit og push ved hver delopgave. `/faerdig`, PR og merge med `gh api` (REST), og tjek `.merged`.
- Skriv i `docs/lige-nu/solsystemet.md`, og læg en linje i `docs/ikke-afproevet.md` (flybyen med månerne på tablet).

## Læs først
`docs/lige-nu/solsystemet.md`, `docs/plan-jupiter.md` (afsnit 4 og svarene), `js/solsystem/flyby.js`, `TUR` og flyby-koden i `js/kosmos/jupiter.js` og `js/kosmos/saturn.js`, månernes sider i `js/data/sider/jupiter.js` og `saturn.js`, stilguiden B9 og tjekliste D.
