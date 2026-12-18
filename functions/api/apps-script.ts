const DEFAULT_APPS_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbzrzPJj76qLWu3d_7nFrVIPpeRSe5NrAbxeTkQqskBzboKvLZqMoXbA_aZkxaEijGmY/exec';

const ALLOWED_HOSTS = new Set(['script.google.com', 'script.googleusercontent.com']);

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
      throw new Error(
        `Redirect ke domain tidak tepercaya (${parsed.hostname}) diblokir demi keamanan.`
      );
    }

    const res = await fetch(currentUrl, currentInit);
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      if (!location) return res;
      const nextUrl = new URL(location, currentUrl).toString();
      const nextParsed = new URL(nextUrl);
      if (nextParsed.hostname.toLowerCase().includes('accounts.google.com')) {
        throw new Error(
          "Web App Apps Script meminta login Google. Pastikan akses deployment diatur ke 'Anyone'."
        );
      }
      currentUrl = nextUrl;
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

function corsHeaders(): Record<string, string> {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Accept',
    'Cache-Control': 'no-store',
  };
}

export async function onRequestOptions(): Promise<Response> {
  return new Response(null, {
    status: 204,
    headers: corsHeaders(),
  });
}

export async function onRequestGet(context: { request: Request }): Promise<Response> {
  try {
    const url = new URL(context.request.url);
    const action = url.searchParams.get('action')?.trim() || '';
    const target = action
      ? `${DEFAULT_APPS_SCRIPT_URL}?action=${encodeURIComponent(action)}`
      : DEFAULT_APPS_SCRIPT_URL;

    const upstream = await fetchWithAllowedRedirects(target, {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        'Cache-Control': 'no-store',
      },
    });

    const bodyText = await upstream.text();
    const contentType =
      upstream.headers.get('content-type') || 'application/json; charset=utf-8';

    return new Response(bodyText, {
      status: upstream.status,
      headers: {
        ...corsHeaders(),
        'Content-Type': contentType,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Gagal terhubung ke Google Apps Script.';
    return new Response(
      JSON.stringify({ status: 'error', success: false, message, error: message }),
      {
        status: 502,
        headers: {
          ...corsHeaders(),
          'Content-Type': 'application/json; charset=utf-8',
        },
      }
    );
  }
}

export async function onRequestPost(context: { request: Request }): Promise<Response> {
  try {
    const contentType = context.request.headers.get('content-type') || '';
    const params = new URLSearchParams();

    if (contentType.includes('application/json')) {
      const payload = (await context.request.json()) as Record<string, unknown>;
      for (const [key, value] of Object.entries(payload || {})) {
        if (
          typeof value === 'string' ||
          typeof value === 'number' ||
          typeof value === 'boolean'
        ) {
          params.append(key, String(value));
        }
      }
    } else {
      const text = await context.request.text();
      const parsed = new URLSearchParams(text);
      parsed.forEach((value, key) => params.append(key, value));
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
    return new Response(bodyText, {
      status: upstream.status,
      headers: {
        ...corsHeaders(),
        'Content-Type': 'application/json; charset=utf-8',
      },
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Gagal mengirim data ke Google Apps Script.';
    return new Response(
      JSON.stringify({ status: 'error', success: false, message, error: message }),
      {
        status: 502,
        headers: {
          ...corsHeaders(),
          'Content-Type': 'application/json; charset=utf-8',
        },
      }
    );
  }
}
