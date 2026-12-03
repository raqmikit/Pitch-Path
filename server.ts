import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { rejectLegacyCloudWrite } from './src/server/legacyCloudWrite.ts';
import {
  type AuthenticatedRequest,
  requireSupabaseAuth,
  requireVerifiedEmail,
} from './src/server/supabaseAuthMiddleware.ts';
import {
  fetchSupabaseCareer,
  fetchSupabaseHallOfFame,
  fetchSupabaseMatchLogs,
  getSupabaseRestConfig,
  isSafeUid,
} from './src/server/supabaseRest.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '4mb' }));

  // Authenticated private career fetch (owner derived strictly from verified Supabase access token)
  app.get('/api/supabase/career', requireSupabaseAuth, async (req: AuthenticatedRequest, res) => {
    const config = getSupabaseRestConfig();
    if (!config) {
      res.status(503).json({ configured: false, error: 'Supabase backend is not configured' });
      return;
    }

    const uid = req.user?.uid;
    if (!isSafeUid(uid)) {
      res.status(401).json({ error: 'Invalid authenticated user' });
      return;
    }

    try {
      const career = await fetchSupabaseCareer(config, uid);
      res.json({ configured: true, career });
    } catch {
      res.status(502).json({ configured: true, error: 'Unable to fetch career from Supabase' });
    }
  });

  // Legacy split writes cannot carry a revision plus an atomic match batch.
  // Keep the route and auth checks, but require an upgraded client before writing.
  app.put('/api/supabase/career', requireSupabaseAuth, requireVerifiedEmail, rejectLegacyCloudWrite);

  // Authenticated private match logs fetch
  app.get('/api/supabase/match-logs', requireSupabaseAuth, async (req: AuthenticatedRequest, res) => {
    const config = getSupabaseRestConfig();
    if (!config) {
      res.status(503).json({ configured: false, error: 'Supabase backend is not configured' });
      return;
    }

    const uid = req.user?.uid;
    if (!isSafeUid(uid)) {
      res.status(401).json({ error: 'Invalid authenticated user' });
      return;
    }

    try {
      const rows = await fetchSupabaseMatchLogs(config, uid);
      res.json({ configured: true, logs: rows });
    } catch {
      res.status(502).json({ configured: true, error: 'Unable to load match logs from Supabase' });
    }
  });

  // The old service-role match insert would bypass atomic fixture identity.
  app.post('/api/supabase/match-logs', requireSupabaseAuth, requireVerifiedEmail, rejectLegacyCloudWrite);

  // Public non-PII Hall of Fame leaderboard
  app.get('/api/supabase/hall-of-fame', async (_req, res) => {
    const config = getSupabaseRestConfig();
    if (!config) {
      res.json({ configured: false, entries: [] });
      return;
    }

    try {
      const entries = await fetchSupabaseHallOfFame(config);
      res.json({ configured: true, entries });
    } catch {
      res.status(502).json({ configured: true, entries: [], error: 'Unable to load leaderboard' });
    }
  });

  if (IS_PROD) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

void startServer();
