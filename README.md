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
