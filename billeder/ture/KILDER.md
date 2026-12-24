# Turenes billeder i det runde vindue på forsiden (Ture)

Alle billeder i mappen er taget i AtomLab selv (skærmbilleder af turenes egne scener, december 2026) med
`tests/vaerktoejer/tur-billeder.mjs` og beskåret ens med `lav_ture.py` (24. december 2026), så de ligner verdenernes vinduer i
[billeder/verdener](../verdener/KILDER.md): motivet i midten, mørk baggrund og den samme mørke kant. Filen hedder turens id
fra `js/data/forloeb/liste.js`. Der er ingen billeder udefra ud over dem, scenerne selv bruger: Kilderne til planeternes
og månernes overflader står i [billeder/solsystem/KILDER.md](../solsystem/KILDER.md) og i "Om AtomLab" i menuens hjælp.

## Et nyt turbillede
1. Start en server (`python3 -m http.server 8765` i roden), og kør `UD=mappe node tests/vaerktoejer/tur-billeder.mjs <turens id>`
   (ca. 10 s pr. billede, to pr. trin). Skilte er skjult, for der skal ingen tekst være i vinduet. `TRIN=2` tager kun trin 2, og
   `SKARP=2` dobbelt så mange pixel (nødvendigt, hvis motivet er under ca. 500 px bredt).
2. Vælg det flotteste øjeblik: ét tydeligt motiv, der kan kendes på 110 px (vinduet på telefonen) og ikke ligner nabobillederne.
3. Skriv en linje i `T` i `lav_ture.py`: det rå billedes navn (`fil`), motivets midte og radius (`x`, `y`, `r`, andele af billedets
   bredde), og hvor meget det fylder (`fyld`, ca. 0,8-0,95). Er det lyst, så brug `gamma` over 1 (`styrke` under 1 gør det gråt).
4. Kør `python3 billeder/ture/lav_ture.py mappe <turens id> --ark ark.jpg`. Den skriver `<turens id>.jpg` (512×512, højst 90 KB,
   helst ca. 30 KB) og et ark til at se på. Uden id laves alle, der har et råt billede i mappen.

De rå billeder gemmes ikke. `-gammel` i `T` er billedet, der lå her før 24. december 2026 (kan hentes med `git show 242adbb:billeder/ture/<id>.jpg`).
