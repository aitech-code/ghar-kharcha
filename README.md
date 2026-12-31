# Ghar Kharcha

Know what your house will cost before you build it. English and Urdu, made for phones first.

## Run it on your computer

1. Open this folder in VS Code.
2. Open the terminal: menu Terminal > New Terminal.
3. Type `npm install` and press Enter. Do this once.
4. Type `npm run dev` and press Enter.
5. Hold Ctrl and click the link it shows.

`npm test` checks the calculator. `npm run build` makes the final files in `dist`.

## Put it online (Cloudflare, from GitHub)

Build command: `npm run build`. Deploy command: `npx wrangler deploy`. The settings are in `wrangler.jsonc`.

## What is where

| Folder or file | What it holds |
| --- | --- |
| `src/engine/calculator.js` | Quantities, rates and totals. No AI. Starting prices are in `PRICES`, trade labour in `TRADES`. |
| `src/engine/report.js` | 3D model and the PDF report |
| `src/engine/planReader.js` | Reads room names and sizes from a PDF plan |
| `src/pages` | One file for each screen |
| `public/prices.json` | The newest city prices and their dates |
| `tests` | Checks that totals, items and payment stages always agree |

## Update the prices

1. Open `public/prices.json`.
2. Change the prices. The order is Peshawar, Lahore, Islamabad.
3. Change `updated` to today, and the date of each price you changed.
4. Push to GitHub. Every phone gets the new prices the next time the app opens.

The app ignores a set that is older, incomplete, or less than half or more than double the price in use. The date shows on the cost page and on every page of the PDF.

## Build stages

- [x] 1. Calculator, all screens, English and Urdu, PDF plan upload, 3D view, PDF report
- [ ] 2. AI: scanned plans, rate finder with RAG, BOQ checker, budget adviser
- [ ] 3. Real Peshawar rates, user trials, demo video

## Rules

- Never put an API key in this code, in GitHub or in chat. In stage 2 the key is stored as a Cloudflare secret.
- This is a budget estimate, not a structural design. An engineer must check it.
