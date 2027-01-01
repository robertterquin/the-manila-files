# The Manila Files

**Season 01 · After Dark**

**Case 01 · Huling Biyahe (Quiapo) & Case 02 · Kambal na Tala (Binondo)**

A browser-based Filipino detective game set across Manila’s districts. Search original documentary locations, compare physical evidence with branching witness statements, medico-legal reports and synchronized camera records, then submit an evidence-backed assessment.

## Development

The first complete case follows a guest detective across three investigation chapters. The pilot uses React and TypeScript.

Keep each change focused. Check the diff, run the relevant tests, commit one working change, push it to `main` and verify the remote before starting the next one. Keep credentials, local settings, private case drafts and unlicensed assets out of the repository.

## Local setup

Use Node 24 LTS. Install with `npm ci` and run `npm run dev`. Vite prints the local URL.

- `npm run build` checks TypeScript and writes the static game to `dist/`.
- `npm run preview` serves that build.
- `npm run check` runs lint, tests, and the production build.
- `npm run test:release` runs `check`, builds `dist/The-Manila-Files.html`, and runs all Playwright browser suites.

## Optional cloud sync & hosting

Guest local saves work out of the box (persisted in both `localStorage` and IndexedDB, with JSON export/import backup and conflict resolution). To enable optional cross-device Supabase cloud sync, run `supabase/schema.sql` in your Supabase SQL Editor and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (see `.env.example`). `vercel.json` is preconfigured for static SPA deployment on Vercel; see `docs/release-checklist.md` before external playtests.

## Playing the pilot

Open **Start investigation** to create a local detective profile. Search for nine objects per location and earn mastery stars. The investigation board unlocks new locations and paid evidence reviews; each first completion supplies enough stars to progress without grinding. Evidence reviews and retries remain free once unlocked. **Replay** draws nine targets from each location’s pool of 18. The case concludes with an evidence-backed assessment and a follow-up lead.

The camera station presents original illustrated keyframes and analyst event records, with manual stepping, replay, and adjustable clock correction. These are reconstructed stills, not continuous footage. The in-game analyst’s record establishes identity and continuity for the playable prototype; the final video presentation needs a separately verified continuous sequence.

Drag the scene to pan, scroll/pinch or use the zoom controls to inspect details, press `L` (or tap the Loupe icon) for a 2.4× optical magnifying lens, and tap a label for its translation. Keyboard players can use Tab and Enter to inspect targets and Escape to pause. No account is required.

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
- Phase 5: completed (code & release engineering) — IndexedDB persistence with `localStorage` migration and recovery, save revision envelopes with JSON backup/restore, optional Supabase magic-link auth/cloud sync + PostgreSQL RLS schema (`supabase/schema.sql`), cross-device Save Conflict Resolution UI (`Keep this device` / `Use incoming` / `Merge highest progress`), automated Case 01 content integrity test suite, pointer-click E2E coverage across all six scenes + backup/conflict/slow-network E2E checks, `vercel.json` hosting config, CI standalone artifact upload, and `docs/release-checklist.md` for physical device QA and external playtesting.
- Phase 6: started & Case 02 shipped — multi-case Season 01 catalog & career mastery tracking (`75 ★` across Quiapo + Binondo), **Case 02 · Binondo (*Kambal na Tala*)** unlocked on the Manila districts map with 6 original Binondo documentary photographs (108 visually verified coordinates), 6 cast portraits, interactive torn carbon stub `B-409` alignment, twin `J-184` ledger exhibits, Ate Sally’s 3-route branching interview, Jun/Victor/Dante/Gina interviews, Estero & back-corridor CCTV `−6 min` clock sync, Dr. Ana Soriano Report `ML-25-0122`, 5-suspect assessment with Lia’s targeted free follow-ups, interactive epilogue leading to **Case 03 (Intramuros)**, standalone 35-asset offline packaging, and end-to-end Playwright coverage (`e2e/binondo.pw.ts`). Future Phase 6 expansions: Case 03 (*Intramuros*) and Case 04 (*Tondo*).
- Phase 7: completed — tactile gameplay & detective interactivity upgrades across Case 01 and Case 02: mouse-wheel & two-finger pinch-to-zoom, live 4-second streak decay bar, found-object gold pulse rings, subtle miss shake, immediate `Key evidence logged` banners + paper chime, toggleable 2.4× optical **Magnifying Loupe** (`L` shortcut), click-to-link contradiction highlighting on receipts and ledgers, tap-to-skip Taglish typewriter dialogue (`SpokenLine`, respecting Reduce Motion), **Present Exhibit** confrontation shelves across all Case 01 & Case 02 witnesses, interactive **Midnight Timeline** boards linking directly to backing exhibits/CCTV, CRT `REC ●` CCTV timecode HUD with shutter SFX, direct click-on-frame tagging and glowing `Synced` clock lock, dismissible **Det. Lia Field Tips**, direct **Continue to Case 02: Binondo** epilogue handoff, WebKit touch final-find guard, and end-to-end Playwright verification (`e2e/interactivity.pw.ts`).
- Phase 8: completed — visual polish, behind-the-cage VFX & interactive detective tools: 3-layer parallax HTML5 Canvas Manila rain with cursor wake deflection, click-to-splash puddles & subtle Home mouse parallax (`NoirRain`), real behind-the-cage pixel-masked electric fan canvas (`SceneAtmosphere` extracting each photograph's real metal wire grille & hub cap so blades spin strictly behind the wires across all 8 fan scenes), rising broth/steamer wisps, CRT monitor scanbars, warm lamp breath, district-aware backdrops for Case 01 (Quiapo) & Case 02 (Binondo), clickable `1.0× ↔ 2.0×` zoom readout pill, tactile paper receipts/ledgers with serrated edges, drag/align SFX, desk tilt & animated highlighter sweeps, interactive **Suspect Corkboard** status tags (`Prime suspect` / `Watching` / `Cleared`), **Evidence** category filter chips, collapsible **Detective’s Field Notes** checklist & quick-clue scratchpad drawer (`FieldNotes`), spring bonus tile/difference feedback, witness portrait active-speaking glow & Present Exhibit amber reaction flash, dual-ring camera-lock find rings, damped miss recoil, CCTV channel-switch flash, smooth score count-up & sequential spring star bursts, and angled `CASE CLOSED` dossier stamps (all honoring `Reduce motion`).
- Phase 10: completed — architecture, modular CSS & component test hardening across 25 micro-atomic commits: split monolithic `src/style.css` bottom-up into 10 cascade-preserving feature stylesheets under `src/styles/` (`exhibits.css`, `case-board.css`, `bonus.css`, `profile.css`, `atmosphere.css`, `account.css`, `search-fx.css`, `dialogue.css`, `timeline-hud.css`, `notes.css`) with zero CSS output regressions; extracted shared search primitives (`PanControls.tsx`, `useFieldTip.ts`, `useSearchViewport.ts`) and wired both Case 01 (`SearchScene.tsx`) and Case 02 (`BinondoSearch.tsx`) to eliminate ~360 lines of duplicate zoom/pinch/loupe/pan code; and added 9 focused Vitest + React DOM component test suites (`SpokenLine`, `PresentShelf`, `ResultsTally`, `PaperEvidence`, `BinondoExhibits`, `CaseTimeline`, `FieldNotes`, `CaseBoardViews`, `ProfileView`), bringing unit test coverage to 21 suites / 53 tests verified alongside standalone packaging and Playwright cross-viewport regression checks.
- Phase 11: completed — Case 02 bonus stages & Season 01 career depth across 24 micro-atomic commits: added all three Case 02 (*Binondo*) bonus stages (Stage 03 Spot the Differences with pixel-aligned `storefrontdiff.webp`, Stage 06 Photo Reconstruction on `teahouse.webp`, Stage 09 Time Attack 45s + Relaxed 12-find mode on `counting.webp`) raising Case 02 to `45 ★` mastery (`90 ★` Season 01 total) and expanding the standalone bundle to 36 inlined WebP assets; generalized `BonusDifferences`, `BonusReconstruction`, and `BonusTimeAttack` for multi-case reuse; added 5-tier **Detective Career Ranks** (`Probationary Detective` → `Manila Chief Inspector`) displayed in the Home footer and upgraded **Detective Profile** (`Case 01 · Quiapo | Case 02 · Binondo | Case Archive` tabs); added **Manila Case Archive & Replay Challenges** (`Clean Sweep`, `No-Hint Run`, `Night Shift` ribbons persisted across all 12 scenes with 1-click challenge replay launch); added the interactive **`?` Keyboard Shortcuts** sheet (`ShortcutSheet.tsx` + `shortcuts.css`, guarded against text input focus); and expanded automated verification to 26 Vitest suites / 65 unit tests plus `e2e/phase11.pw.ts` (30 Playwright browser checks across desktop, portrait phone, and landscape phone).
