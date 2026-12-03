# RC17 acceptance gates (no deployment)

The HTTP acceptance test is for a **disposable local Supabase stack only**, not a hosted production/staging URL or a local tunnel to a remote database. It refuses non-loopback URLs, redirects, and service-role/secret keys. It creates two random accounts and synthetic records, retained only in that disposable stack. It uses Python's standard library (no npm dependency). Passing the harness safety tests does not establish database correctness.

## Clean build
From the source root on a network-enabled machine with Node >=22.12 <23, run:

```sh
bash checks/recover-dependencies.sh
```

Keep the resulting actual `package-lock.json`. No exact historical transitive resolution can be recovered from the semver ranges alone. Do not change `package.json` to work around a network error. If the command fails, retain the logs and do not mark the gate as passed.

## Disposable local Supabase
Prerequisites: installed Supabase CLI, running Docker, and PostgreSQL client `psql`. Use a new empty working directory, NOT the game folder or any linked project. Ensure local test ports are available. No `supabase link`, `db push`, `--remote`, or deployment.

From the game root (Bash):

```sh
ROOT="$PWD"
TEST_DIR=$(mktemp -d -t pitch-rc17-local-XXXXXXXX)
cd "$TEST_DIR"
supabase init
mkdir -p supabase/migrations
cp "$ROOT/supabase/schema.sql" supabase/migrations/202611300001_base_schema.sql
cp "$ROOT"/supabase/migrations/*.sql supabase/migrations/
```

Review the generated local config (`supabase/config.toml` or `config.jsonc`, depending on CLI). Use a unique test project ID, local ports not in use, enable email signup, disable email confirmation **in this disposable project only**. Never link it to a hosted project. Start the local stack with `supabase start`. Confirm the displayed API and database URLs are loopback and correspond to the new stack. Use the local anon/publishable key only. See https://supabase.com/docs/guides/local-development and https://supabase.com/docs/guides/local-development/cli-workflows.

Run the two pre-existing SQL scripts after all seven files (base + six migrations) have been applied by local startup. For the default local PostgreSQL port 54322 and password postgres (adjust to the disposable stack's actual values):

```sh
psql -X -h 127.0.0.1 -p 54322 -U postgres -d postgres -v ON_ERROR_STOP=1 -v isolated_test=1 -f "$ROOT/supabase/tests/rc17_atomic_commit.sql"
psql -X -h 127.0.0.1 -p 54322 -U postgres -d postgres -v ON_ERROR_STOP=1 -v isolated_test=1 -f "$ROOT/supabase/tests/rc17_atomic_write_access.sql"
```

Both scripts roll back their test rows. Do not use them against a remote database. Run the HTTP suite from the project root with the local anon key entered into the environment (do not paste keys into logs):

```sh
cd "$ROOT"
read -rs -p 'Disposable local anon/publishable key: ' PITCH_TEST_ANON_KEY; echo
export PITCH_TEST_ANON_KEY
python verification/rc17-gates/supabase-http-test.py --local-isolated --url http://127.0.0.1:54321
unset PITCH_TEST_ANON_KEY
```

A passing SQL suite and HTTP suite are both required, not interchangeable. The HTTP suite checks actual Auth, PostgREST RPC, RLS, atomic rollback, logical fixture deduplication, stale-revision and conflicting score rejection, concurrent writes, and disabled legacy write paths. It uses synthetic payloads, not personal saves, and is not a full frontend transport test. The full frontend still needs its own browser flow.

Return to the disposable project directory and stop only that local stack (`supabase stop`, not `--all`). Do not delete another project's local volumes. Keep the logs without tokens.

## Browser
Run `python verification/rc17-tabs/browser-test.py` on a browser-enabled machine with Playwright and Chromium. This is the native Web Locks two-tab harness (not the React UI). It must complete without browser policy failures. After clean production build, run the preview locally and verify the actual app: sign-in with a disposable account, postpone a fixture, save offline and reopen, restore the result and check rewards, change club/country, close the writer and reopen another tab, finish the season. Check local and cloud states, browser console and network errors. Never connect preview to production.

## Safety test only (not integration)
`python verification/rc17-gates/test-harness-safety.py`
