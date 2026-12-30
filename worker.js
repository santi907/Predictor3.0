// worker.js – Proxy CORS para Bzzoiro (Cloudflare Workers)
const TARGET_ORIGIN = 'https://bzzoiro.com';
const ALLOWED_ORIGINS = new Set([
  'https://santi907.github.io',
  'http://localhost:5500',
  'http://127.0.0.1:5500',
]);

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : 'https://santi907.github.io';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Access-Control-Allow-Headers': 'Authorization, Content-Type',
    'Access-Control-Max-Age': '86400',
    'Vary': 'Origin',
  };
}

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    if (request.method !== 'GET') {
      return new Response('Method Not Allowed', {
        status: 405,
        headers: corsHeaders(request),
      });
    }

    const url = new URL(request.url);
    const targetUrl = new URL(url.pathname + url.search, TARGET_ORIGIN);

    // Prioriza el secreto del Worker; si no existe, usa el header enviado por el cliente
    const token = env.BZZOIRO_TOKEN || request.headers.get('Authorization')?.replace(/^Token\s+/i, '');
    if (!token) {
      return new Response(JSON.stringify({ error: 'Token no configurado' }), {
        status: 401,
        headers: { ...corsHeaders(request), 'Content-Type': 'application/json' },
      });
    }

    const upstream = await fetch(targetUrl.toString(), {
      method: 'GET',
      headers: {
        'Authorization': `Token ${token}`,
        'Accept': 'application/json',
      },
    });

    const body = await upstream.text();
    return new Response(body, {
      status: upstream.status,
      headers: {
        ...corsHeaders(request),
        'Content-Type': upstream.headers.get('Content-Type') || 'application/json',
        'Cache-Control': 'public, max-age=60',
      },
    });
  },
};
