// worker/index.js
// Worker API para la comunidad de Cumbia Reverb (/api/subscribe) y fallback a Static Assets.

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS_REGEX = /^[+\d\s().-]{7,30}$/;
const SOURCE_REGEX = /^[a-z0-9_-]+$/i;
const PREVIEW_PREFIX_REGEX = /^[a-z0-9-]+$/;
const MAX_BODY_BYTES = 8192;
const EXPECTED_ACTION = 'subscribe';

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extraHeaders
    }
  });
}

function normalizeEmail(raw) {
  if (typeof raw !== 'string') return null;
  const email = raw.trim().toLowerCase();
  if (!email || email.length > 254 || !EMAIL_REGEX.test(email)) return null;
  return email;
}

function normalizePhone(raw) {
  if (raw === undefined || raw === null) return { valid: true, value: null };
  if (typeof raw !== 'string') return { valid: false, value: null };
  const phone = raw.trim();
  if (!phone) return { valid: true, value: null };
  const digitCount = phone.replace(/\D/g, '').length;
  if (!PHONE_CHARS_REGEX.test(phone) || digitCount < 7) {
    return { valid: false, value: null };
  }
  return { valid: true, value: phone };
}

function normalizeSource(raw) {
  if (typeof raw !== 'string') return 'popup';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 32 || !SOURCE_REGEX.test(trimmed)) return 'popup';
  return trimmed;
}

function isAllowedHostname(hostname, env) {
  if (typeof hostname !== 'string' || !hostname) return false;
  const host = hostname.trim().toLowerCase();

  const allowedExact = (env.TURNSTILE_HOSTNAMES ?? '')
    .split(',')
    .map(item => item.trim().toLowerCase())
    .filter(Boolean);

  if (allowedExact.includes(host)) return true;

  const suffix = (env.TURNSTILE_HOSTNAME_SUFFIX ?? '').trim().toLowerCase();
  if (suffix && host.endsWith(suffix)) {
    const prefix = host.slice(0, -suffix.length);
    return PREVIEW_PREFIX_REGEX.test(prefix);
  }

  return false;
}

async function verifyTurnstile(token, remoteIp, env) {
  if (!env.TURNSTILE_SECRET) {
    console.error(JSON.stringify({ event: 'turnstile_secret_missing' }));
    return { status: 503, error: 'Servicio temporalmente no disponible.' };
  }

  let result;
  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      signal: AbortSignal.timeout(10_000),
      body: new URLSearchParams({
        secret: env.TURNSTILE_SECRET,
        response: token,
        remoteip: remoteIp ?? ''
      })
    });
    if (!res.ok) throw new Error(`siteverify_${res.status}`);
    result = await res.json();
  } catch (err) {
    console.warn(JSON.stringify({ event: 'turnstile_fetch_failed', reason: err?.message ?? 'unknown' }));
    return { status: 403, error: 'No se pudo validar la verificación de seguridad.' };
  }

  if (
    !result?.success ||
    result.action !== EXPECTED_ACTION ||
    !isAllowedHostname(result.hostname, env)
  ) {
    console.warn(JSON.stringify({
      event: 'turnstile_rejected',
      action: result?.action ?? null,
      hostname: result?.hostname ?? null,
      errorCodes: result?.['error-codes'] ?? []
    }));
    return { status: 403, error: 'La verificación de seguridad expiró o es inválida. Intenta de nuevo.' };
  }

  return { status: 200 };
}

async function handleSubscribe(request, env) {
  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Método no permitido.' }, 405, { Allow: 'POST' });
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (!Number.isFinite(contentLength) || contentLength > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, error: 'Solicitud demasiado grande.' }, 413);
    }
  }

  let body;
  try {
    const rawText = await request.text();
    if (rawText.length > MAX_BODY_BYTES) {
      return jsonResponse({ ok: false, error: 'Solicitud demasiado grande.' }, 413);
    }
    body = JSON.parse(rawText);
  } catch {
    return jsonResponse({ ok: false, error: 'Formato JSON inválido.' }, 400);
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return jsonResponse({ ok: false, error: 'Datos inválidos.' }, 400);
  }

  const email = normalizeEmail(body.email);
  if (!email) {
    return jsonResponse({ ok: false, error: 'Ingresa un correo electrónico válido.' }, 400);
  }

  const phoneCheck = normalizePhone(body.phone);
  if (!phoneCheck.valid) {
    return jsonResponse({ ok: false, error: 'Ingresa un número de teléfono válido (o déjalo vacío).' }, 400);
  }

  const token = body.turnstileToken ?? body['cf-turnstile-response'];
  if (typeof token !== 'string' || token.length === 0 || token.length > 2048) {
    return jsonResponse({ ok: false, error: 'Completa la verificación de seguridad e inténtalo de nuevo.' }, 400);
  }

  const remoteIp = request.headers.get('CF-Connecting-IP') ?? '';
  const verification = await verifyTurnstile(token, remoteIp, env);
  if (verification.status !== 200) {
    return jsonResponse({ ok: false, error: verification.error }, verification.status);
  }

  if (!env.DB) {
    console.error(JSON.stringify({ event: 'd1_binding_missing' }));
    return jsonResponse({ ok: false, error: 'Base de datos no disponible.' }, 503);
  }

  const source = normalizeSource(body.source);

  try {
    const existing = await env.DB
      .prepare('SELECT id FROM subscribers WHERE email = ?')
      .bind(email)
      .first();

    await env.DB
      .prepare(`
        INSERT INTO subscribers (email, phone, source)
        VALUES (?, ?, ?)
        ON CONFLICT(email) DO UPDATE SET
          phone = COALESCE(excluded.phone, subscribers.phone),
          updated_at = strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
      `)
      .bind(email, phoneCheck.value, source)
      .run();

    const alreadySubscribed = Boolean(existing);
    console.log(JSON.stringify({
      event: 'subscriber_saved',
      alreadySubscribed,
      hasPhone: Boolean(phoneCheck.value),
      source
    }));

    return jsonResponse({ ok: true, alreadySubscribed }, 200);
  } catch (err) {
    console.error(JSON.stringify({ event: 'd1_write_failed', reason: err?.message ?? 'unknown' }));
    return jsonResponse({ ok: false, error: 'No pudimos guardar tus datos. Intenta de nuevo.' }, 500);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/subscribe') {
      return handleSubscribe(request, env);
    }

    if (url.pathname.startsWith('/api/')) {
      return jsonResponse({ ok: false, error: 'Ruta no encontrada.' }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
