# PM HoH (`pm-hoh.js`)

## Účel projektu
Modulární prohlížečový doplněk a Userscript (`js_bundle`) pro hru **Heroes of History** (`*.heroesgame.com`), který automaticky čte binární Protobuf komunikaci vyjednávání v Honbě za pokladem (`/game/negotiation-game/*`) a v plovoucím panelu počítá matematicky optimální tahy (Max-Win / Minimax) s ochranou vzácných surovin a limitů skladu.

## Architektura modulů (`src/*.js` -> `pm-hoh.js`)
- `bundle.json`: Konfigurace Stavitele (`PmHoh` -> `pm-hoh.js`, `wrapIife: true`, `guardFlag: "__PM_HOH_LOADED__"`, Userscript hlavička pro Tampermonkey/Violentmonkey).
- `src/01-config-state.js`: Sdílený stav `HOH`, perzistence nastavení v `localStorage` (`pm_hoh_prefs_v1`), dynamický český překladač surovin napříč epochami a úrovněmi, správa zámků `Šetřit` a limitů kusů.
- `src/02-protobuf-net.js`: Bezpečný 64bitový (`BigInt`) binární Protobuf dekodér bez externích knihoven, odposlech `fetch` a `XMLHttpRequest` (včetně same-origin `iframe`), parsování `NegotiationGameDTO` a `InventoryUpdateDTO`.
- `src/03-solver.js`: Dynamický řešitel pro libovolný počet pirátů (`2..6`) a surovin (`2..12`), přesná simulace pravidel vyjednávání (`0 = zelená`, `1 = žlutá`, `2 = červená`), výpočet % šance na dořešení ve zbývajících tazích a detekce 100% jistých pozic.
- `src/04-ui-panel.js`: Plovoucí posuvný a sbalitelný panel s prostorovým 3D SVG symbolem bez textu, přepínačem motivu `Auto | Den | Noc`, kartami doporučeného tahu `#1..#K`, správou surovin, historií kol a záložním ručním režimem.

## Ověřený Protobuf protokol (`NegotiationGameDTO`)
- `field 1`: ID relace vyjednávání (16bajtové UUID v `f1.f1`).
- `field 2`: `HeroTreasureHuntEncounterLocationDTO` (identifikace střetu).
- `field 4` (repeated): Dynamická nabídka surovin pro danou úroveň v přesném pořadí dolní lišty zleva doprava (`0..K-1`). Podpole `f1.f1` = `giftId`, `f2` = `float32` násobitel, `f1.f2` = `TreasureHuntAgeDynamicChangeDTO` (`ResourceGiftDTO` / `GoodGiftDTO`).
- `field 5` (varint): Počet zbývajících tahů (`0` pokud je v Protobuf3 pole vynecháno).
- `field 6` (repeated): Odehrané tahy (`f1` = `turnIndex` od `0`, `f2` = sloty pirátů `f1=pirateIndex`, `f2=giftId`, `f3=result` kde `0`/vynecháno = ZELENÁ, `1` = ŽLUTÁ, `2` = ČERVENÁ).

## Ukládaná data (`localStorage`)
- Klíč `pm_hoh_prefs_v1`: motiv (`auto`/`light`/`dark`), pozice panelu (`top`, `left`), sbalení (`minimized`), výchozí počet pirátů před 1. tahem (`defaultPirates`), mapa šetřených surovin (`savedKeys`) a ručních limitů (`maxCaps`).

## Poslední hotové změny
- 2026-12-24: Kompletní vytvoření projektu `PmHoh` v1.0.0 pro Stavitel Aplikací.

## Plán TODO
- Doplnit případné nové speciální eventové suroviny do českého slovníku, pokud je InnoGames přidá v budoucích sezónách.
