# Supabase-only setup V4.2
1. Existing project: https://xlgabtotcflyslhxzlkn.supabase.co. Public publishable key is bundled; never bundle the secret.
2. In deployment server Secrets set SUPABASE_SECRET_KEY to the project secret key. SUPABASE_URL defaults to the existing project. Do not share the secret in chat.
3. Authentication > Providers > Email: enable signup and confirmation. Authentication > URL Configuration: set Site URL and allow the exact deployed game URL and local development URL if needed. Google requires provider configuration separately.
4. Existing four tables and atomic save migration are retained; no new SQL required for new accounts. Keep RLS enabled.
5. npm install; npm run build; npm run dev (or production server with NODE_ENV=production). Test signup, email confirmation, login, logout, recovery, save/reload and two-account isolation.
6. Old owner IDs are not automatically linked to new UUIDs. Back up old data; administrator must verify ownership and migrate separately. Do not delete old remote records. Local import requires confirmation. Declining import disables cloud writes for that session to avoid uploading another user's local save.
