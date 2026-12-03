# RC17 — dependency lock recovery checkpoint

Status: BLOCKED / testing candidate. RC18 not started. Baseline: RC17 Cloud Sync Recovery Candidate (503 files, SHA-256 b7121e10929811fa5e841c67fe8aa796c0a8b7a4100d9efd97d2c5a5ea76a59a).

## Actual checks on 2026-12-02 UTC
- Node v22.16.0 and npm 10.9.2 meet the manifest's Node requirement.
- All three locally available Pitch Path archives lack package-lock.json, npm-shrinkwrap.json, yarn.lock, pnpm-lock.yaml and bun lockfiles. A limited library search did not locate a relevant lockfile. This does not establish that no historical copy exists elsewhere.
- npm cache list is empty. `getent ahosts registry.npmjs.org` returned exit 2.
- `npm ci --include=dev`: exit 1, EUSAGE, missing lockfile.
- `npm install --package-lock-only --ignore-scripts --fetch-retries=0 --fetch-timeout=8000`: combined execution reached its 35-second tool timeout; npm debug log records EAI_AGAIN for registry requests. No lockfile generated. No final npm exit code was obtained for this invocation.
- `npm install --offline --package-lock-only --ignore-scripts --no-audit --no-fund`: exit 1, ENOTCACHED for @google/genai.
- `npm run build`: exit 127, vite: not found.
- `bash -n checks/recover-dependencies.sh`: passed.
- Actual recovery script: exit 1 on `npm ping --fetch-retries=0 --fetch-timeout=8000` with EAI_AGAIN, stopped before generation or build.
- Invalid-lock guard test in disposable directory: rejected mismatching root dependency declarations, exit 1. Test fixture NOT shipped as the project lockfile.

## Added recovery tool
`bash checks/recover-dependencies.sh` in a network-enabled environment with Node 22.12+ (within major 22). Prefer recovering an exact trusted historical lockfile if available. If no lock exists, the tool checks registry access, generates a real npm lock in a temporary directory using the unchanged manifest, copies the lock only after npm succeeds, and checks its root dependency declarations. It then runs clean installation, lint, regression, build and deploy-artifact verification, in that order. It does not deploy or access Supabase. It stops at the first failed gate. The connected success path has not been exercised here; the script cannot guarantee that all declared version ranges resolve or that the resulting build passes. A newly generated lock may resolve different versions within existing semver ranges compared with historical installs. Keep and review that lockfile.

## Preserved state and remaining gates
All 503 baseline files are byte-identical. No changes to package.json, gameplay, Supabase configuration/migrations, or dependency ranges. Prior 63/63 local regression results are retained, not freshly rerun during this dependency-only checkpoint. No actual Supabase test, clean install, frontend typecheck, or successful production build in this checkpoint. Registry access or a genuine compatible lock plus access to required npm tarballs is necessary. Do not advance to RC18 until all required RC17 gates pass.
