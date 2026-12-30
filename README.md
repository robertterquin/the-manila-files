# The Manila Files

**Season 01 · After Dark**

**Case 01 · Huling Biyahe**

A browser-based detective game set in Quiapo, Manila. Search the jeepney terminal, compare the dispatch log with witness statements, and decide which details hold up.

## Development

The first playable sequence follows a guest detective through a search, a piece of evidence and an interview. The pilot uses React and TypeScript.

Keep each change focused. Check the diff, run the relevant tests, commit one working change, push it to `main` and verify the remote before starting the next one. Keep credentials, local settings, private case drafts and unlicensed assets out of the repository.

## Local setup

Use Node 24 LTS. Install with `npm ci` and run `npm run dev`. Vite prints the local URL.

- `npm run build` checks TypeScript and writes the static game to `dist/`.
- `npm run preview` serves that build.
- `npm run check` runs lint, tests, and the production build.

## Playing the pilot

Open **Start investigation** to create a local detective profile. Search for nine objects, earn a star, match the dispatch record and question Rudy. The pilot ends with the first contradiction. **Replay** draws nine new targets from a pool of 18.

Drag the scene to pan, use the zoom controls to inspect details and tap a label for its translation. Keyboard players can use Tab and Enter to inspect targets and Escape to pause. No account is required.

Run `npm run standalone` to package the game, images and fonts together in `dist/The-Manila-Files.html`. Open that file in a modern desktop browser. Some browsers restrict local saves for downloaded HTML files. Use the same browser and file location when resuming, or play through the development server.

## Browser checks

Run `npx playwright install chromium firefox webkit` once. Run `npm run build` and
`npm run test:browser` to test the production build with isolated guest profiles.
The suite uses desktop Chromium and Firefox, portrait WebKit and landscape Chromium.
Phone projects emulate touch and viewport size. Keep a separate check on a physical phone.
