# PM HoH (`pm-hoh.js`)

## Účel projektu
Modulární prohlížečový doplněk (Manifest V3, `MAIN` world na `document_start`) pro hru **Heroes of History** (`*.heroesgame.com`), který na pozadí čte Protobuf komunikaci skladu (`/game/startup`, `/game/wakeup`) a při otevření vyjednávání (`/game/negotiation-game/*`) zobrazuje vodorovnou **Tabulku Vyjednávání** ve stylu FoE se skutečnými ikonami vyříznutými přímo z WebGL plátna hry (`#unity-canvas`).

## Architektura modulů (`src/*.js` -> `pm-hoh.js`)
- `bundle.json` + `manifest.json`: Konfigurace `js_bundle` a Manifest V3 (`D:\PmHoh`).
- `src/01-config-state.js`: Zapnutí `preserveDrawingBuffer` na WebGL kontextu, stav `HOH`, perzistence `pm_hoh_prefs_v3` a naučených klíčů surovin `pm_hoh_learned_gifts_v1`, přirozené pořadí `1..K` zleva doprava.
- `src/02-protobuf-net.js`: 64bitový (`BigInt`) Protobuf čteč, přímé vyhledávání `Any` bloků (`InventoryDTO`, `InventoryUpdateDTO`, `PlayerDTO`, `HeroTreasureHuntEventStateDTO`).
- `src/02b-negotiation-hook.js`: Parsování `NegotiationGameDTO`, automatické učení `giftId -> resourceKey` podle úbytku skladu v `InventoryUpdateDTO`, spouštění výřezu ikon z plátna a síťový hook.
- `src/03-solver.js`: Minimax / Max-Win řešitel s limity skladu a výpočtem % šance už od `Kola 1/3`.
- `src/04-ui-panel.js` + `src/04b-ui-render.js`: Automatická detekce a výřez reálných ikon z dolní lišty `#unity-canvas`, dynamické zarovnání sloupců přímo nad piráty, přepínač `Alt + H` a `Auto | Den | Noc` motiv.

## Poslední hotové změny
- 2026-12-25: Verze 1.2.0 — živý výřez reálných ikon z `#unity-canvas`, pevné pořadí `1..K` zleva doprava, automatické učení neznámých surovin z `InventoryUpdateDTO` (odstranění `-50` a falešných ikon) a zarovnání šířky nad piráty.
