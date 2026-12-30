# The Manila Files

**Season 01 · After Dark**

**Case 01 · Huling Biyahe**

A browser-based detective game set in Quiapo, Manila. Search six original locations, compare physical evidence with witness statements and camera-event records, then submit an evidence-backed assessment.

## Development

The first complete case follows a guest detective across three investigation chapters. The pilot uses React and TypeScript.

Keep each change focused. Check the diff, run the relevant tests, commit one working change, push it to `main` and verify the remote before starting the next one. Keep credentials, local settings, private case drafts and unlicensed assets out of the repository.

## Local setup

Use Node 24 LTS. Install with `npm ci` and run `npm run dev`. Vite prints the local URL.

- `npm run build` checks TypeScript and writes the static game to `dist/`.
- `npm run preview` serves that build.
- `npm run check` runs lint, tests, and the production build.

## Playing the pilot

Open **Start investigation** to create a local detective profile. Search for nine objects per location and earn mastery stars. The investigation board unlocks new locations and paid evidence reviews; each first completion supplies enough stars to progress without grinding. Evidence reviews and retries remain free once unlocked. **Replay** draws nine targets from each location’s pool of 18. The case concludes with an evidence-backed assessment and a follow-up lead.

The camera station presents original illustrated keyframes and analyst event records, with manual stepping, replay, and adjustable clock correction. These are reconstructed stills, not continuous footage. The in-game analyst’s record establishes identity and continuity for the playable prototype; the final video presentation needs a separately verified continuous sequence.

Drag the scene to pan, use the zoom controls to inspect details and tap a label for its translation. Keyboard players can use Tab and Enter to inspect targets and Escape to pause. No account is required.

Run `npm run standalone` to package the game, images and fonts together in `dist/The-Manila-Files.html`. Open that file in a modern desktop browser. Some browsers restrict local saves for downloaded HTML files. Use the same browser and file location when resuming, or play through the development server.

## Browser checks

Run `npx playwright install chromium firefox webkit` once. Run `npm run build` and
`npm run test:browser` to test the production build with isolated guest profiles.
The suite uses desktop Chromium and Firefox, portrait WebKit and landscape Chromium.
Phone projects emulate touch and viewport size. Keep a separate check on a physical phone.

## Development status

- Phases 0–2: planning, foundation and core playable search completed.
- Phase 3: complete Case 01 (*Huling Biyahe*) investigation — pre-dawn opening with reduced-gore comfort choice, detective badge & partner preview, Manila districts overview, Case File workspace (`Case file | Evidence | Lab | Suspects`) with observation/inference pinning, interactive creased-receipt alignment, Tess’s 3-route branching interview, CCTV driver marking with Migs Rivera’s interview, Ben Flores & Luz Ramos garage interviews, Dr. Ana Soriano’s medico-legal lab report paired with the −4 min clock-sync puzzle, 5-suspect assessment with Lia’s targeted free follow-ups, and an interactive epilogue leading to Case 02. Continuous surveillance footage remains a presentation task, not a claim made by the current build.
- Phase 4: completed — three optional bonus stages (Stage 03 Spot the Differences with pixel-aligned `terminaldiff.webp`, Stage 06 Photo Reconstruction 9-piece puzzle, Stage 09 Time Attack 45s + Relaxed 12-find mode), 45-star mastery tracking across nine stages, Detective Profile & 15/30/45-star Commendations screen, procedural Manila ambient soundscapes & sparse noir music with separate music/SFX volume sliders and audio cue captions, subtle live fan motion, smooth stage transitions, desktop 6-label tray support, and key evidence result summaries.
- Phase 5: optional accounts/cloud progress (IndexedDB + Supabase Auth/PostgreSQL with cross-device conflict resolution), real device testing (desktop Safari, physical Android Chrome & iPhone Safari), external playtest and production hosting (Vercel + Cloudflare R2).
- Phase 6: additional cases and post-launch content.
