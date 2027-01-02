# Koden: Yderst ude (Kuiperbæltet og sonderne)

*Byggetrin U1 i [drejebogen](../drejebog-ud-af-solsystemet.md), færdigt 2. januar 2027 (status prøve, [lige-nu/solsystemet.md](../lige-nu/solsystemet.md)).*

## Data (uden Three.js)
- `billeder/solsystem/yderst/lav_yderst.py`: henter JPL's SBDB (klassen TNO) og Horizons, og skriver `baner.bin`, `js/data/yderst/banefil.js` og `js/data/yderst/sonder.js`. Ca. 1 min. JPL afbryder forbindelsen en gang imellem, så den prøver igen.
  - **Banerne er om solsystemets tyngdepunkt, ikke Solen** (`regn_bary`): Solen vugger, så a om Solen svinger 0,5 % (op til 31 % for de længste baner). Farten regnes med Solens og planeternes masse (`N_FAKTOR`, feltet `nFaktor` i listerne, læst af `bevægelse` i `js/data/asteroider/baner.js`). Så passer de kendte på under 0,01 AU i 1977-2100. Uden `nFaktor` er fejlen 0,04 AU i 2090.
  - **`baner.bin`** (50 KB): 3.938 kloder med Pluto, sorteret efter H, 13 byte pr. klode: a (logaritmisk, 28-400 AU), e (0-0,97), i (0-180°), Ω, ω, M (Uint16) og round((H + 2) · 8). Samme epoke som asteroidebæltet (JD 2461200,5).
  - **Pluto har ingen condition code** hos JPL og tages med for sig.
- `js/data/yderst/baner.js`: `hentIskloder(antal)` (hentes én gang, deles med overblikket), `kendtPlads(id, dag)`, `ukendte(antal)` (de opdigtede, fast frø). Listerne har de samme navne som asteroidernes, så `elementer` og `pladsAf` bruges til begge.
- `js/data/yderst/sonder-plads.js`: `sondePlads(id, ms)` (Hermite mellem ca. 90 punkter, tættest ved planeterne, null før opsendelsen, lige ud efter det sidste punkt), `sondeTal` (afstande, lystid, fart) og `sondeSpor`.
- `js/data/yderst/maal.js`: `lineal(auPrPx, maksPx)`, `lysTidTekst`, `iDag` (et forkert ur giver 2. januar 2027). `tekster.js`: alle tekster, sondernes regnes af datoen (`lavSider(ms)`).

## Fænomenet (`js/kosmos/yderst.js`, prikkerne i `js/yderst/isbaelte.js`)
- **Den flydende midte:** Kameraets mål `F` (AU, 64 bit) står altid i scenens midte. 1 AU er `k` enheder: `K0` = 0,2, og nærmere end `W_NÆR` = 20 AU vokser k, så kameraet altid er mindst 4 enheder fra målet. Over `HIMMEL` = 1.500 enheder lægges ting ind på en kugle i samme retning (`tilVerden`). Zoomer man selv, følger k med i `hvertBillede`.
- **Stederne:** `kant` (ved Neptun, starten, med den gule ring), `yderst` (hele bæltet), `sonderne` og `eris`, `haumea`, `makemake` (hele bæltet med en ring om prikken). Turen ud fra Neptun tager `UD_S` = 6 s, og bæltet tændes som en bølge (`front` i AU, `uFront` i shaderen), når kameraet er over 25 AU væk. Glimtet har et langt efterglød bag fronten (9 AU) og er svagere, når bæltet er lille på skærmen (`uGlimt`), ellers bliver telefonen hvid.
- **Lysstyrken** følger bæltets størrelse på skærmen (`uLys`), ellers bliver midten hvid på telefonen.
- **Navnene** vælger selv højre eller venstre side og skjules, hvis de ligger bag datoen, knapperne eller fanerne (`målSpærret`, `fri`). Solens navn er sidst i listen, så sonderne får pladsen først. New Horizons har kun navnet, ikke afstanden (der er ikke plads ved siden af fanen "Om Voyager 1 og 2").
- **Det frie felt** (`målFelt`, `.yd-felt`): Er vinduet under `LAVT` = 480 px højt (telefonen på langs), står 3D-billedet midt i feltet over datoen og knapperne. Det sker med skallens `hul`, så kameraets mål stadig er Solen, når man drejer. `gåTil` skriver knapperne og måler feltet, før `blik` regner afstanden. `.yd-felt` har `transition: none !important`, ellers måles den gamle højde med Reducer bevægelse.
- **Kameraet følger sonderne** (`følgSonder`, `passSonder`): Skifter året ved `sonderne`, passer kameraet hele tiden bæltet og de opsendte sonder ind, til man selv drejer eller zoomer.
- **Tiden** står på i dag. ⏩ er 2 år i sekundet til 2099, skyderen "År" 1978-2099 (kameraet følger med ved sonderne), og "↩ Til i dag" kommer frem, når datoen er en anden.
- **ROLIG:** en toning på 0,4 s (`ton`) i stedet for flyvningerne.
- **Testadgang** (`fænomen()`): `gå`, `sted`, `hop`, `spol(s)`, `front`, `w`, `k`, `navne`, `sonde(id)`, `lineal`, `afstandPx(au)`, `neptunPx`, `sætDato`, `ukendte`, `ring`.
- Billeder: `tests/vaerktoejer/yderst-billeder.mjs` (`ud5.2` fryser turen ud efter 5,2 s, og `tilbage` er turen til overblikket). Test: `tests/yderst.mjs`.
- **Links hertil:** Pluto, Neptun, Asteroidebæltet (For nørder), overblikket (Ærligt talt), Ordbogens Kuiperbælte og gåden om Planet 9 (`seDet`).

## Overblikket (`js/kosmos/overblik.js`)
Kuiperbæltet er de rigtige iskloder (`hentIskloder`). Et tryk i ringen (34-52 AU, `BÆLTER`) flyver ind til `yderst`, og mærket "Voyager 1 ›" (`tegnVoyager`, `.ob-voyager`) står ved kanten i sondens retning og fører til `sonderne`. Stedet gives videre med `startVed` i `js/yderst/start.js`.
