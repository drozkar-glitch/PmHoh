# Kladivo na piráty (`PmHoh` -> `pm-hoh.js`)

## Účel a veřejná distribuce
Veřejný prohlížečový doplněk **Kladivo na piráty** (Manifest V3, `MAIN` world na `document_start`, verze `1.3.2`) pro vyjednávání s piráty ve hře **Heroes of History** (`*.heroesgame.com`).
- Kořen repozitáře obsahuje `manifest.json`, `pm-hoh.js`, `icons/icon16.png`, `icons/icon48.png`, `icons/icon128.png` a český návod `README.md`.
- Čistý uživatelský balíček `dist/Kladivo-na-piraty.zip` obsahuje pouze soubory rozšíření a `JAK-NAINSTALOVAT.txt` přímo v kořeni ZIPu.
- `.github/workflows/build.yml` (Node 24) po každém sestavení automaticky spojí `src/*.js` do `pm-hoh.js`, srovná verzi v `manifest.json` i v patičce UI, přebalí `dist/Kladivo-na-piraty.zip`, zapíše výsledek do větve `main` a publikuje `pm-hoh.js` i ZIP do GitHub Release `js-latest` a `vX.Y.Z`.

## Architektura modulů (`src/*.js` -> `pm-hoh.js`)
- `bundle.json` + `manifest.json`: Konfigurace `js_bundle` a Manifest V3 (`D:\PmHoh`, název **Kladivo na piráty**, verze `1.3.2`).
- `src/01-config-state.js`: WebGL `preserveDrawingBuffer`, stav `HOH`, perzistence `pm_hoh_prefs_v3` a naučených klíčů `pm_hoh_learned_gifts_v1`.
- `src/02-protobuf-net.js`: 64bitový (`BigInt`) Protobuf čteč pro `InventoryDTO`, `InventoryUpdateDTO`, `PlayerDTO` a `HeroTreasureHuntEventStateDTO`.
- `src/02b-negotiation-hook.js`: Parsování `NegotiationGameDTO`, automatické učení `giftId -> resourceKey` podle úbytku skladu a síťový hook.
- `src/03-solver.js`: Minimax / Max-Win řešitel s limity skladu a výpočtem % šance už od `Kola 1/3`.
- `src/04-ui-panel.js`: 3D ikona **Kladivo na piráty**, styly vodorovné tabulky (Auto / Den / Noc), vycentrovaný řádek `Ø Množství`, dynamická šířka podle `sqrt(W * H)`, kompaktní výška na širokoúhlých monitorech a ruční změna šířky rohem.
- `src/04a-icon-cropper.js`: Univerzální 2D detekce podnosu `Nabídka surovin` v `#unity-canvas` pro denní i noční etapy ostrova a neosekaný 1:1 výřez reálných ikon.
- `src/04b-ui-render.js`: Vykreslení tabulky `Pirát 1..N` s aktivní verzí v patičce, Drag & Drop pořadí, rychlá volba `Pirátů: 3..6`, ruční režim a přepínač `Alt + H`.

## Poslední hotové změny
- 2026-12-27: Verze 1.3.2: Automatické Node 24 workflow `.github/workflows/build.yml` (synchronizace `main`, `dist/Kladivo-na-piraty.zip` i `js-latest` bez nutnosti ručních skriptů) a zobrazení aktivní verze přímo v patičce tabulky.
