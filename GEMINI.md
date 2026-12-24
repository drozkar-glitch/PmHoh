# PM HoH (`pm-hoh.js`)

## Účel projektu
Modulární prohlížečový doplněk (Manifest V3, `MAIN` world na `document_start`) pro hru **Heroes of History** (`*.heroesgame.com`), který na pozadí čte Protobuf komunikaci skladu (`/game/startup`, `/game/wakeup`) a zobrazuje vodorovnou **Tabulku Vyjednávání** ve stylu FoE výhradně při aktivním otevřeném vyjednávání (`/game/negotiation-game/*`).

## Architektura modulů (`src/*.js` -> `pm-hoh.js`)
- `bundle.json` + `manifest.json`: Konfigurace `js_bundle` a Manifest V3 (`D:\PmHoh`).
- `src/01-config-state.js`: Stav `HOH`, uložení voleb v `localStorage` (`pm_hoh_prefs_v2`), mapování epoch a osobních trojic zboží z `PlayerDTO`, Drag & Drop pořadí surovin.
- `src/02-protobuf-net.js`: 64bitový (`BigInt`) Protobuf čteč, přímé vyhledávání `Any` bloků (`InventoryDTO`, `InventoryUpdateDTO`, `PlayerDTO`, `HeroTreasureHuntEventStateDTO`).
- `src/02b-negotiation-hook.js`: Parsování `NegotiationGameDTO`, detekce ukončení/vzdání vyjednávání, automatické skrytí 2,5 s po výhře a síťový hook `fetch` / `XMLHttpRequest`.
- `src/03-solver.js`: Minimax / Max-Win řešitel s Drag & Drop prioritou, limity skladu a výpočtem % šance už od `Kola 1/3`.
- `src/04-ui-panel.js` + `src/04b-ui-render.js`: Vodorovná **Tabulka Vyjednávání** ve stylu FoE (mimo vyjednávání 100% skrytá `display: none`), klávesová zkratka `Alt + H`, SVG piktogramy surovin, tečkový ukazatel pozice v dolní liště hry a `Auto | Den | Noc` motiv.

## Poslední hotové změny
- 2026-12-24: Úplné skrytí panelu mimo aktivní vyjednávání (`display: none`), automatické schování po výhře/vzdání a přepínač `Alt + H`.
