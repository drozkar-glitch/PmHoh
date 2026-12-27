# Kladivo na piráty (`PmHoh` -> `pm-hoh.js`)

## Účel a veřejná distribuce
Veřejný prohlížečový doplněk **Kladivo na piráty** (Manifest V3, `MAIN` world na `document_start`, verze `1.3.1`) pro vyjednávání s piráty ve hře **Heroes of History** (`*.heroesgame.com`).
- Kořen repozitáře obsahuje `manifest.json`, `pm-hoh.js`, `icons/icon16.png`, `icons/icon48.png`, `icons/icon128.png` a český návod `README.md`.
- Čistý uživatelský balíček `dist/Kladivo-na-piraty.zip` obsahuje pouze soubory rozšíření a `JAK-NAINSTALOVAT.txt` přímo v kořeni ZIPu.

## Architektura modulů (`src/*.js` -> `pm-hoh.js`)
- `bundle.json` + `manifest.json`: Konfigurace `js_bundle` a Manifest V3 (`D:\PmHoh`, název **Kladivo na piráty**, verze `1.3.1`).
- `src/01-config-state.js`: WebGL `preserveDrawingBuffer`, stav `HOH`, perzistence `pm_hoh_prefs_v3` a naučených klíčů `pm_hoh_learned_gifts_v1`.
- `src/02-protobuf-net.js`: 64bitový (`BigInt`) Protobuf čteč pro `InventoryDTO`, `InventoryUpdateDTO`, `PlayerDTO` a `HeroTreasureHuntEventStateDTO`.
- `src/02b-negotiation-hook.js`: Parsování `NegotiationGameDTO`, automatické učení `giftId -> resourceKey` podle úbytku skladu a síťový hook.
- `src/03-solver.js`: Minimax / Max-Win řešitel s limity skladu a výpočtem % šance už od `Kola 1/3`.
- `src/04-ui-panel.js`: 3D ikona **Kladivo na piráty**, styly vodorovné tabulky (Auto / Den / Noc), vycentrovaný řádek `Ø Množství`, dynamická šířka podle `sqrt(W * H)`, kompaktní výška na širokoúhlých monitorech a ruční změna šířky rohem.
- `src/04a-icon-cropper.js`: Univerzální 2D detekce podnosu `Nabídka surovin` v `#unity-canvas` pro denní i noční etapy ostrova a neosekaný 1:1 výřez reálných ikon.
- `src/04b-ui-render.js`: Vykreslení tabulky `Pirát 1..N`, Drag & Drop pořadí, rychlá volba `Pirátů: 3..6`, ruční režim a přepínač `Alt + H`.

## Poslední hotové změny
- 2026-12-27: Verze 1.3.1: Oprava 2D detektoru a výřezu ikon v `src/04a-icon-cropper.js` pro noční osvětlení ostrova (3. etapa Honby za pokladem) i denní scény.
