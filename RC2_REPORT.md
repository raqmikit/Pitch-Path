# RC2 dependency correction
Netlify RC1 failed at npm install: Vite 8.4.0 requires optional peer esbuild ^0.27.0 or ^0.28.0, while root requested ^0.25.0. Pin root esbuild to 0.28.2, as identified in Netlify log. No force or legacy-peer-deps. No database changes.
Regression suite passed using locally available TypeScript. npm lockfile generation timed out; dependency installation and actual Vite build remain pending on Netlify. Retry with cleared build cache. Preserve RC1 as rollback.
