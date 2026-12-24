# PM HoH (`pm-hoh.js`)

## Účel projektu
Modulární prohlížečový doplněk (Manifest V3, `MAIN` world na `document_start`) pro hru **Heroes of History** (`*.heroesgame.com`), který automaticky čte Protobuf komunikaci skladu (`/game/startup`, `/game/wakeup`) i vyjednávání (`/game/negotiation-game/*`) a zobrazuje vodorovnou **Tabulku Vyjednávání** ve stylu FoE přímo nad postavami.

## Architektura modulů (`src/*.js` -> `pm-hoh.js`)
- `bundle.json` + `manifest.json`: Konfigurace `js_bundle` a Manifest V3 (`D:\PmHoh`).
- `src/01-config-state.js`: Stav `HOH`, uložení voleb v `localStorage` (`pm_hoh_prefs_v2`), mapování epoch a osobních trojic zboží z `PlayerDTO`, Drag & Drop pořadí surovin.
- `src/02-protobuf-net.js`: 64bitový (`BigInt`) Protobuf čteč, přímé vyhledávání `Any` bloků (`InventoryDTO`, `InventoryUpdateDTO`, `PlayerDTO`, `HeroTreasureHuntEventStateDTO`).
- `src/02b-negotiation-hook.js`: Parsování `NegotiationGameDTO` a síťový hook `fetch` / `XMLHttpRequest`.
- `src/03-solver.js`: Minimax / Max-Win řešitel s Drag & Drop prioritou, limity skladu a výpočtem % šance už od `Kola 1/3`.
- `src/04-ui-panel.js` + `src/04b-ui-render.js`: Vodorovná **Tabulka Vyjednávání** ve stylu FoE nad postavami, SVG piktogramy surovin, tečkový ukazatel pozice v dolní liště hry a `Auto | Den | Noc` motiv.

## Poslední hotové změny
- 2026-12-24: Přestavba v1.1.0 do vodorovné FoE Tabulky Vyjednávání s napojením na celkový sklad z `InventoryDTO` a osobní zboží z `PlayerDTO`.
