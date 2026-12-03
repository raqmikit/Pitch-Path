#!/usr/bin/env bash
# RC17: recover a genuine npm lock and run release gates without deploying.
set -euo pipefail
cd "$(dirname "$0")/.."
root="$PWD"
node -e 'const [major,minor]=process.versions.node.split(".").map(Number); if(major!==22||minor<12){console.error("Required Node >=22.12 <23"); process.exit(1)}'
printf 'Node %s; npm %s\n' "$(node -v)" "$(npm -v)"
if [ ! -f package-lock.json ]; then
  echo 'No lockfile: checking access to configured npm registry.'
  npm ping --fetch-retries=0 --fetch-timeout=8000
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' EXIT
  cp package.json "$tmp/package.json"
  # Honor the project registry configuration, if present, without changing it.
  if [ -f .npmrc ]; then cp .npmrc "$tmp/.npmrc"; fi
  (cd "$tmp" && npm install --package-lock-only --ignore-scripts --no-audit --no-fund --fetch-retries=1 --fetch-timeout=30000)
  cmp "$root/package.json" "$tmp/package.json"
  test -s "$tmp/package-lock.json"
  # Never overwrite a lockfile added concurrently.
  (set -o noclobber; cat "$tmp/package-lock.json" > "$root/package-lock.json")
  echo 'Generated npm lockfile. Keep and review it; historical exact versions cannot be inferred from semver ranges.'
else
  echo 'Using existing package-lock.json without regenerating it.'
fi
node --input-type=commonjs <<'NODE'
const fs=require('node:fs');
const assert=require('node:assert/strict');
const p=JSON.parse(fs.readFileSync('package.json','utf8'));
const l=JSON.parse(fs.readFileSync('package-lock.json','utf8'));
assert.ok(l.lockfileVersion>=2 && l.packages?.[''], 'Expected npm lockfile with root package');
for(const k of ['dependencies','devDependencies','optionalDependencies','peerDependencies']) {
  const sort=o=>Object.fromEntries(Object.entries(o||{}).sort(([a],[b])=>a.localeCompare(b)));
  assert.deepEqual(sort(l.packages[''][k]),sort(p[k]),`Lockfile root ${k} differs from manifest`);
}
console.log('Lockfile root declarations match package.json.');
NODE
npm ci --include=dev
npm run lint
npm run test:regression
npm run build
node checks/deployArtifact.cjs
printf '\nLocal build gates passed. Actual isolated Supabase verification remains a separate release gate. No deployment performed.\n'
