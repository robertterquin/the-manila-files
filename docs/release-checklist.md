# Release & External Playtest Checklist · Case 01 (*Huling Biyahe*)

Use this checklist before tagging v1.0 or inviting external playtesters.

## 1. Automated Gate (Required)
- [ ] `npm run check` passes (0 ESLint errors/warnings, all Vitest unit + content-integrity suites green, `tsc --noEmit` + Vite build clean).
- [ ] `npm run standalone` builds `dist/The-Manila-Files.html` with all 20 `.webp` assets embedded.
- [ ] `npm run test:browser` passes across Chromium desktop, Firefox desktop, portrait WebKit phone, and landscape Chromium phone (all 5 suites: `terminal`, `case`, `phase4`, `scenes`, `release`).

## 2. Optional Cloud Sync Setup (Supabase)
1. Create a Supabase project and run [`supabase/schema.sql`](../supabase/schema.sql) in the SQL Editor.
2. Under **Authentication → URL Configuration**, add your production domain (and `http://localhost:5173` for local tests) to Redirect URLs.
3. Add environment variables in Vercel (or `.env.local` locally; never commit secrets):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
4. Verify magic-link sign-in, initial backup push, cross-device conflict merge (`Keep this device` / `Use cloud save` / `Merge highest progress`), and sign-out keeping local guest data intact.

## 3. Production Hosting (Vercel)
1. Connect the GitHub repository to Vercel (`vercel.json` configures Vite static output, long-lived asset caching, and security headers).
2. Confirm `/` loads cleanly on cold cache and deep reloads recover guest progress from IndexedDB / `localStorage`.

## 4. Real-Device QA Matrix
Test on actual physical hardware before external playtest:

| Device / Browser | Orientation | Verify |
| :--- | :--- | :--- |
| Desktop Chrome | 1366×768+ | 6-label search tray, mouse zoom/pan, keyboard Tab+Enter play, fan motion |
| Desktop Firefox | 1024×768+ | Full Case 01 playthrough, audio sliders, Profile & Commendations modal |
| Desktop Safari | 1280×800+ | Web Audio unlock after first click, WebP scenes, dialog backdrop & focus |
| Physical iPhone Safari | Portrait + Landscape | Safe-area insets, touch tap targets, tap-to-pan, receipt crease alignment, reload mid-round |
| Physical Android Chrome | Portrait + Landscape | Slow-3G loading notice, browser Back dismisses modals & guards active search, IndexedDB recovery |

## 5. Comfort, Accessibility & Cultural Review
- [ ] **Reduced gore** toggle works from Opening and Settings without hiding any searchable clue.
- [ ] **Larger text** scales dialogue, buttons, and tray labels without overlapping controls.
- [ ] **Reduce motion** disables fan spin and stage animations cleanly.
- [ ] **Audio cue captions** appear clearly when muted/unmuted and separate Music/SFX sliders scale independently.
- [ ] **Filipino reviewer check**: Confirm natural Taglish cadence, Quiapo signage/prop details, and clear English translations.
- [ ] **Continuous CCTV note**: Confirm external playtesters know whether they are reviewing the reconstructed keyframe presentation or upgraded continuous surveillance footage.

## 6. External Playtest Questions
Ask 5–10 first-time players (desktop + mobile) to record:
1. Did you reach your first investigation decision (Terminal → Dispatch log) within 5 minutes?
2. Were any hidden-object targets or Stage 03 differences unclear or hard to tap on your screen?
3. Did the 3-finding accusation feel fair and solvable solely from the in-game evidence?
4. Did any reload, pause, or tab switch lose progress or charge an extra star?
