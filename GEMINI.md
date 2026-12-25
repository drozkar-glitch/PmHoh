# Kladivo na piráty (`PmHoh` -> `pm-hoh.js`)

## Účel projektu
Modulární prohlížečový doplněk **Kladivo na piráty** (Manifest V3, `MAIN` world na `document_start`) pro hru **Heroes of History** (`*.heroesgame.com`), který na pozadí čte Protobuf komunikaci skladu (`/game/startup`, `/game/wakeup`) a při otevření vyjednávání (`/game/negotiation-game/*`) zobrazuje vodorovnou tabulku ve stylu FoE se skutečnými ikonami vyříznutými přímo z WebGL plátna hry (`#unity-canvas`).

## Architektura modulů (`src/*.js` -> `pm-hoh.js`)
- `bundle.json` + `manifest.json`: Konfigurace `js_bundle` a Manifest V3 (`D:\PmHoh`, název **Kladivo na piráty**, 3D PNG ikony v `icons/`).
- `src/01-config-state.js`: Zapnutí `preserveDrawingBuffer` na WebGL kontextu, stav `HOH`, perzistence `pm_hoh_prefs_v3` a naučených klíčů surovin `pm_hoh_learned_gifts_v1`, přirozené pořadí `1..K` zleva doprava.
- `src/02-protobuf-net.js`: 64bitový (`BigInt`) Protobuf čteč, přímé vyhledávání `Any` bloků (`InventoryDTO`, `InventoryUpdateDTO`, `PlayerDTO`, `HeroTreasureHuntEventStateDTO`).
- `src/02b-negotiation-hook.js`: Parsování `NegotiationGameDTO`, automatické učení `giftId -> resourceKey` podle úbytku skladu v `InventoryUpdateDTO`, spouštění výřezu ikon z plátna a síťový hook.
- `src/03-solver.js`: Minimax / Max-Win řešitel s limity skladu a výpočtem % šance už od `Kola 1/3`.
- `src/04-ui-panel.js`: 3D ikona **Kladivo na piráty**, styly vodorovné tabulky (Auto / Den / Noc) a dynamické zarovnání šířky přímo nad postavy.
- `src/04a-icon-cropper.js`: Automatická 2D detekce vodorovných i svislých hran dolního podnosu v `#unity-canvas` a neosekaný 1:1 výřez reálných ikon surovin.
- `src/04b-ui-render.js`: Vykreslení tabulky **Kladivo na piráty**, Drag & Drop pořadí surovin, rychlá volba postav `3..6`, ruční režim a přepínač `Alt + H`.

## Poslední hotové změny
- 2026-12-25: Verze 1.3.0: Přejmenování pluginu na **Kladivo na piráty**, nová 3D pirátská ikona s válečným kladivem a přesná 2D detekce výšky dolního podnosu pro neosekaný výřez ikon surovin na všech poměrech stran monitoru.
