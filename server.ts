import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbzrzPJj76qLWu3d_7nFrVIPpeRSe5NrAbxeTkQqskBzboKvLZqMoXbA_aZkxaEijGmY/exec';

const ALLOWED_HOSTS = new Set(['script.google.com', 'script.googleusercontent.com']);

function isValidAppsScriptUrl(urlString: string): boolean {
  try {
    const parsed = new URL(urlString);
    return parsed.protocol === 'https:' && parsed.hostname === 'script.google.com' && parsed.pathname.startsWith('/macros/s/');
  } catch {
    return false;
  }
}

function isAllowedRedirectHost(host: string): boolean {
  const lower = host.toLowerCase();
  if (ALLOWED_HOSTS.has(lower)) return true;
  return lower.endsWith('.googleusercontent.com');
}

async function fetchWithAllowedRedirects(
  targetUrl: string,
  init: RequestInit,
  maxRedirects = 6
): Promise<Response> {
  let currentUrl = targetUrl;
  let currentInit: RequestInit = { ...init, redirect: 'manual' };

  for (let i = 0; i <= maxRedirects; i++) {
    const parsed = new URL(currentUrl);
    if (parsed.protocol !== 'https:' || !isAllowedRedirectHost(parsed.hostname)) {
      throw new Error(`Redirect ke domain tidak tepercaya (${parsed.hostname}) diblokir demi keamanan.`);
    }

    const res = await fetch(currentUrl, currentInit);
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      if (!location) return res;
      const nextUrl = new URL(location, currentUrl).toString();
      const nextParsed = new URL(nextUrl);
      if (nextParsed.hostname.toLowerCase().includes('accounts.google.com')) {
        throw new Error("Web App Apps Script meminta login Google. Pastikan akses deployment diatur ke 'Anyone'.");
      }
      currentUrl = nextUrl;
      // Google Apps Script 302 after POST redirects to GET on script.googleusercontent.com
      if (res.status === 302 || res.status === 303) {
        currentInit = {
          method: 'GET',
          headers: { Accept: 'application/json', 'Cache-Control': 'no-store' },
          redirect: 'manual',
        };
      }
      continue;
    }
    return res;
  }
  throw new Error('Terlalu banyak pengalihan (redirect) dari server Apps Script.');
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true, limit: '1mb' }));

  // Proxy GET requests to Google Apps Script (Feed & Dashboard)
  app.get('/api/apps-script', async (req, res) => {
    try {
      const action = typeof req.query.action === 'string' ? req.query.action.trim() : '';
      const base = DEFAULT_APPS_SCRIPT_URL;
      if (!isValidAppsScriptUrl(base)) {
        return res.status(400).json({ status: 'error', message: 'URL Apps Script tidak valid.' });
      }
      const target = action ? `${base}?action=${encodeURIComponent(action)}` : base;

      const upstream = await fetchWithAllowedRedirects(target, {
        method: 'GET',
        headers: {
          Accept: 'application/json',
          'Cache-Control': 'no-store',
        },
      });

      const bodyText = await upstream.text();
      res.status(upstream.status);
      const contentType = upstream.headers.get('content-type') || 'application/json; charset=utf-8';
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'no-store');
      return res.send(bodyText);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal terhubung ke Google Apps Script.';
      return res.status(502).json({ status: 'error', success: false, message, error: message });
    }
  });

  // Proxy POST requests to Google Apps Script (Submit & Reply)
  app.post('/api/apps-script', async (req, res) => {
    try {
      if (!isValidAppsScriptUrl(DEFAULT_APPS_SCRIPT_URL)) {
        return res.status(400).json({ status: 'error', message: 'URL Apps Script tidak valid.' });
      }

      const payload = req.body && typeof req.body === 'object' ? req.body : {};
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(payload)) {
        if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
          params.append(key, String(value));
        }
      }

      const upstream = await fetchWithAllowedRedirects(DEFAULT_APPS_SCRIPT_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          Accept: 'application/json',
          'Cache-Control': 'no-store',
        },
        body: params.toString(),
      });

      const bodyText = await upstream.text();
      res.status(upstream.status);
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      return res.send(bodyText);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal mengirim data ke Google Apps Script.';
      return res.status(502).json({ status: 'error', success: false, message, error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SIPANDU e-Pengaduan RSUD web server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
