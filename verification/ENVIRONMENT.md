# Environment and execution boundaries
- Reference: PITCH-PATH-V8.2-RC17-CLOUD-SYNC-CANDIDATE.zip (not RC16.3).
- Node v22.16.0; npm 10.9.2; globally installed TypeScript compiler. No dependency installation was achieved.
- `npm ci --include=dev` returned EUSAGE because no package-lock.json or npm-shrinkwrap.json exists.
- `npm install --package-lock-only --ignore-scripts --fetch-retries=0 --fetch-timeout=8000` returned EAI_AGAIN resolving registry.npmjs.org (@google/genai). No lock generated; package.json untouched.
- `npm run build` returned 127: vite: not found. `npm run lint` returned 2: TS2688 missing vite/client.
- No isolated Supabase endpoint/account was supplied; no environment variable names identifying a test/staging Supabase project were present. No psql or Docker available in this environment. No live requests, SQL deployment, data changes, or Netlify deployment were performed.
- Local regression uses compiled core TypeScript and a mock cloud transport, not a real Supabase instance. Syntax-only transpilation is not full frontend typechecking.
