# Kladivo na piráty (`PmHoh` -> `pm-hoh.js`)

## Účel a veřejná distribuce
Veřejný prohlížečový doplněk **Kladivo na piráty** (Manifest V3, `MAIN` world na `document_start`, verze `1.3.1`) pro vyjednávání s piráty ve hře **Heroes of History** (`*.heroesgame.com`).
- Kořen repozitáře obsahuje `manifest.json`, `pm-hoh.js`, `icons/icon16.png`, `icons/icon48.png`, `icons/icon128.png` a český návod `README.md`.
- Čistý uživatelský balíček `dist/Kladivo-na-piraty.zip` obsahuje pouze soubory rozšíření a `JAK-NAINSTALOVAT.txt` přímo v kořeni ZIPu.

## Architektura modulů (`src/*.js` -> `pm-hoh.js`)
- `src/01-config-state.js`, `src/02-protobuf-net.js`, `src/02b-negotiation-hook.js`, `src/03-solver.js`, `src/04-ui-panel.js`, `src/04a-icon-cropper.js`, `src/04b-ui-render.js`.

## Poslední hotové změny
- 2026-12-27: Veřejné vydání v1.3.1 na GitHubu (oprava 2D výřezu ikon pro noční i denní etapy ostrova, `dist/Kladivo-na-piraty.zip` a GitHub Release `v1.3.1`).