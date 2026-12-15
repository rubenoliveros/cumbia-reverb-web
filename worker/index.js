// worker/index.js
// Worker API para Cumbia Reverb (/api/subscribe y /api/booking) y fallback a Static Assets.

import { EmailMessage } from 'cloudflare:email';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_CHARS_REGEX = /^[+\d\s().-]{7,30}$/;
const SOURCE_REGEX = /^[a-z0-9_-]+$/i;
const PREVIEW_PREFIX_REGEX = /^[a-z0-9-]+$/;
const SUBSCRIBE_MAX_BODY_BYTES = 8192;
const BOOKING_MAX_BODY_BYTES = 16384;
const BOOKING_FROM = 'booking@cumbiareverb.com';
const BOOKING_TO = 'cumbiareverb@gmail.com';

function jsonResponse(payload, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
      'Cross-Origin-Resource-Policy': 'same-origin',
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

function normalizeRequiredText(raw, maxLen) {
  if (typeof raw !== 'string') return null;
  const value = raw.trim();
  if (!value || value.length > maxLen) return null;
  return value;
}

function normalizeOptionalText(raw, maxLen) {
  if (raw === undefined || raw === null) return { valid: true, value: null };
  if (typeof raw !== 'string') return { valid: false, value: null };
  const value = raw.trim();
  if (!value) return { valid: true, value: null };
  if (value.length > maxLen) return { valid: false, value: null };
  return { valid: true, value };
}

function normalizeSource(raw) {
  if (typeof raw !== 'string') return 'popup';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 32 || !SOURCE_REGEX.test(trimmed)) return 'popup';
  return trimmed;
}

function stripHeaderNewlines(value) {
  return String(value ?? '').replace(/[\r\n]+/g, ' ').trim();
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function utf8ToBase64(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}

function encodeRfc2047(text) {
  return `=?UTF-8?B?${utf8ToBase64(stripHeaderNewlines(text))}?=`;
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

function validateApiRequest(request, env) {
  const contentType = (request.headers.get('content-type') ?? '').toLowerCase();
  if (!contentType.startsWith('application/json')) {
    return jsonResponse({ ok: false, error: 'Tipo de contenido no soportado.' }, 415);
  }

  const fetchSite = (request.headers.get('sec-fetch-site') ?? '').trim().toLowerCase();
  if (fetchSite === 'cross-site') {
    return jsonResponse({ ok: false, error: 'Origen no permitido.' }, 403);
  }

  const origin = request.headers.get('origin');
  if (origin) {
    try {
      const originHost = new URL(origin).hostname;
      if (!isAllowedHostname(originHost, env)) {
        return jsonResponse({ ok: false, error: 'Origen no permitido.' }, 403);
      }
    } catch {
      return jsonResponse({ ok: false, error: 'Origen inválido.' }, 403);
    }
  }

  return null;
}

async function checkRateLimit(request, env, scope) {
  if (!env.API_RATE_LIMITER) return null;

  const remoteIp = (request.headers.get('CF-Connecting-IP') ?? 'unknown').trim() || 'unknown';
  try {
    const { success } = await env.API_RATE_LIMITER.limit({ key: `${scope}:${remoteIp}` });
    if (!success) {
      return jsonResponse(
        { ok: false, error: 'Demasiadas solicitudes. Espera un minuto e intenta de nuevo.' },
        429,
        { 'Retry-After': '60' }
      );
    }
  } catch (err) {
    console.warn(JSON.stringify({ event: 'rate_limit_check_failed', scope, reason: err?.message ?? 'unknown' }));
  }

  return null;
}

async function parseJsonBody(request, maxBytes) {
  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader) {
    const contentLength = Number(contentLengthHeader);
    if (!Number.isFinite(contentLength) || contentLength < 0 || contentLength > maxBytes) {
      return { error: jsonResponse({ ok: false, error: 'Solicitud demasiado grande.' }, 413) };
    }
  }

  if (!request.body) {
    return { error: jsonResponse({ ok: false, error: 'Datos inválidos.' }, 400) };
  }

  let rawBytes;
  const reader = request.body.getReader();
  try {
    const chunks = [];
    let totalBytes = 0;

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;

      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => {});
        return { error: jsonResponse({ ok: false, error: 'Solicitud demasiado grande.' }, 413) };
      }
      chunks.push(value);
    }

    rawBytes = new Uint8Array(totalBytes);
    let offset = 0;
    for (const chunk of chunks) {
      rawBytes.set(chunk, offset);
      offset += chunk.byteLength;
    }
  } catch {
    await reader.cancel().catch(() => {});
    return { error: jsonResponse({ ok: false, error: 'Error al leer la solicitud.' }, 400) };
  }

  let body;
  try {
    body = JSON.parse(new TextDecoder().decode(rawBytes));
  } catch {
    return { error: jsonResponse({ ok: false, error: 'Formato JSON inválido.' }, 400) };
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { error: jsonResponse({ ok: false, error: 'Datos inválidos.' }, 400) };
  }

  return { body };
}

async function verifyTurnstile(token, expectedAction, remoteIp, env) {
  if (!env.TURNSTILE_SECRET) {
    console.error(JSON.stringify({ event: 'turnstile_secret_missing', expectedAction }));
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
    console.warn(JSON.stringify({
      event: 'turnstile_fetch_failed',
      expectedAction,
      reason: err?.message ?? 'unknown'
    }));
    return { status: 403, error: 'No se pudo validar la verificación de seguridad.' };
  }

  if (
    !result?.success ||
    result.action !== expectedAction ||
    !isAllowedHostname(result.hostname, env)
  ) {
    console.warn(JSON.stringify({
      event: 'turnstile_rejected',
      expectedAction,
      action: result?.action ?? null,
      hostname: result?.hostname ?? null,
      errorCodes: result?.['error-codes'] ?? []
    }));
    return { status: 403, error: 'La verificación de seguridad expiró o es inválida. Intenta de nuevo.' };
  }

  return { status: 200 };
}

async function sendBookingNotification(env, booking) {
  if (!env.BOOKING_EMAIL) {
    console.warn(JSON.stringify({ event: 'booking_email_binding_missing' }));
    return false;
  }

  const prefix = env.ENVIRONMENT === 'preview' ? '[PREVIEW] ' : '';
  const subject = stripHeaderNewlines(`${prefix}Solicitud de Concierto: ${booking.eventName} (${booking.city})`);
  const replyTo = stripHeaderNewlines(booking.email);

  const text = [
    'Nueva solicitud de concierto recibida desde cumbiareverb.com:',
    '',
    `Evento: ${booking.eventName}`,
    `Tipo: ${booking.eventType}`,
    `Ciudad / País: ${booking.city}`,
    `Fecha estimada: ${booking.eventDate}`,
    `Contacto / Productora: ${booking.contactName}`,
    `Correo para responder: ${booking.email}`,
    `Teléfono / WhatsApp: ${booking.phone}`,
    '',
    'Detalles adicionales:',
    booking.message || 'Sin notas adicionales.',
    '',
    '---',
    'Puedes responder directamente a este correo para escribirle al promotor.'
  ].join('\n');

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #1a1a1d; line-height: 1.55;">
      <h2 style="margin: 0 0 12px;">Nueva solicitud de concierto — Cumbia Reverb</h2>
      <table style="border-collapse: collapse; width: 100%; max-width: 560px;">
        <tr><td style="padding: 6px 0; font-weight: 700;">Evento:</td><td style="padding: 6px 0;">${escapeHtml(booking.eventName)}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 700;">Tipo:</td><td style="padding: 6px 0;">${escapeHtml(booking.eventType)}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 700;">Ciudad / País:</td><td style="padding: 6px 0;">${escapeHtml(booking.city)}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 700;">Fecha estimada:</td><td style="padding: 6px 0;">${escapeHtml(booking.eventDate)}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 700;">Contacto:</td><td style="padding: 6px 0;">${escapeHtml(booking.contactName)}</td></tr>
        <tr><td style="padding: 6px 0; font-weight: 700;">Correo:</td><td style="padding: 6px 0;"><a href="mailto:${escapeHtml(booking.email)}">${escapeHtml(booking.email)}</a></td></tr>
        <tr><td style="padding: 6px 0; font-weight: 700;">Teléfono / WhatsApp:</td><td style="padding: 6px 0;">${escapeHtml(booking.phone)}</td></tr>
      </table>
      <p style="margin: 16px 0 6px; font-weight: 700;">Detalles adicionales:</p>
      <p style="margin: 0; white-space: pre-wrap;">${escapeHtml(booking.message || 'Sin notas adicionales.')}</p>
      <hr style="margin: 20px 0; border: none; border-top: 1px solid #ddd;" />
      <p style="font-size: 12px; color: #555;">Responde directamente a este mensaje para contactar a ${escapeHtml(booking.contactName)}.</p>
    </div>
  `;

  try {
    await env.BOOKING_EMAIL.send({
      to: BOOKING_TO,
      from: { email: BOOKING_FROM, name: 'Cumbia Reverb Web' },
      replyTo,
      subject,
      text,
      html
    });
    return true;
  } catch (structuredErr) {
    try {
      const rawMime = [
        `From: Cumbia Reverb Web <${BOOKING_FROM}>`,
        `To: <${BOOKING_TO}>`,
        `Reply-To: <${replyTo}>`,
        `Subject: ${encodeRfc2047(subject)}`,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset="UTF-8"',
        'Content-Transfer-Encoding: base64',
        '',
        utf8ToBase64(text)
      ].join('\r\n');

      await env.BOOKING_EMAIL.send(new EmailMessage(BOOKING_FROM, BOOKING_TO, rawMime));
      return true;
    } catch (mimeErr) {
      console.error(JSON.stringify({
        event: 'booking_email_failed',
        structuredReason: structuredErr?.message ?? 'unknown',
        mimeReason: mimeErr?.message ?? 'unknown'
      }));
      return false;
    }
  }
}

async function handleSubscribe(request, env) {
  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Método no permitido.' }, 405, { Allow: 'POST' });
  }

  const originError = validateApiRequest(request, env);
  if (originError) return originError;

  const rateLimitError = await checkRateLimit(request, env, 'subscribe');
  if (rateLimitError) return rateLimitError;

  const parsed = await parseJsonBody(request, SUBSCRIBE_MAX_BODY_BYTES);
  if (parsed.error) return parsed.error;
  const { body } = parsed;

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
  const verification = await verifyTurnstile(token, 'subscribe', remoteIp, env);
  if (verification.status !== 200) {
    return jsonResponse({ ok: false, error: verification.error }, verification.status);
  }

  if (!env.DB) {
    console.error(JSON.stringify({ event: 'd1_binding_missing' }));
    return jsonResponse({ ok: false, error: 'Base de datos no disponible.' }, 503);
  }

  const source = normalizeSource(body.source);

  try {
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

    console.log(JSON.stringify({
      event: 'subscriber_saved',
      hasPhone: Boolean(phoneCheck.value),
      source
    }));

    return jsonResponse({ ok: true }, 200);
  } catch (err) {
    console.error(JSON.stringify({ event: 'd1_write_failed', reason: err?.message ?? 'unknown' }));
    return jsonResponse({ ok: false, error: 'No pudimos guardar tus datos. Intenta de nuevo.' }, 500);
  }
}

async function handleBooking(request, env) {
  if (request.method !== 'POST') {
    return jsonResponse({ ok: false, error: 'Método no permitido.' }, 405, { Allow: 'POST' });
  }

  const originError = validateApiRequest(request, env);
  if (originError) return originError;

  const rateLimitError = await checkRateLimit(request, env, 'booking');
  if (rateLimitError) return rateLimitError;

  const parsed = await parseJsonBody(request, BOOKING_MAX_BODY_BYTES);
  if (parsed.error) return parsed.error;
  const { body } = parsed;

  const eventName = normalizeRequiredText(body.eventName, 160);
  const city = normalizeRequiredText(body.city, 120);
  const eventDate = normalizeRequiredText(body.eventDate, 40);
  const eventType = normalizeRequiredText(body.eventType, 80);
  const contactName = normalizeRequiredText(body.contactName, 120);
  const email = normalizeEmail(body.email);
  const phoneCheck = normalizePhone(body.phone);
  const messageCheck = normalizeOptionalText(body.message, 2000);

  if (!eventName || !city || !eventDate || !eventType || !contactName) {
    return jsonResponse({ ok: false, error: 'Completa todos los campos obligatorios del evento.' }, 400);
  }

  if (!email) {
    return jsonResponse({ ok: false, error: 'Ingresa un correo electrónico válido para poder responderte.' }, 400);
  }

  if (!phoneCheck.valid || !phoneCheck.value) {
    return jsonResponse({ ok: false, error: 'Ingresa un número de teléfono o WhatsApp válido.' }, 400);
  }

  if (!messageCheck.valid) {
    return jsonResponse({ ok: false, error: 'Los detalles adicionales superan el límite permitido.' }, 400);
  }

  const token = body.turnstileToken ?? body['cf-turnstile-response'];
  if (typeof token !== 'string' || token.length === 0 || token.length > 2048) {
    return jsonResponse({ ok: false, error: 'Completa la verificación de seguridad e inténtalo de nuevo.' }, 400);
  }

  const remoteIp = request.headers.get('CF-Connecting-IP') ?? '';
  const verification = await verifyTurnstile(token, 'booking', remoteIp, env);
  if (verification.status !== 200) {
    return jsonResponse({ ok: false, error: verification.error }, verification.status);
  }

  if (!env.DB) {
    console.error(JSON.stringify({ event: 'd1_binding_missing' }));
    return jsonResponse({ ok: false, error: 'Base de datos no disponible.' }, 503);
  }

  let bookingId = null;
  try {
    const insertResult = await env.DB
      .prepare(`
        INSERT INTO bookings (event_name, city, event_date, event_type, contact_name, email, phone, message)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .bind(eventName, city, eventDate, eventType, contactName, email, phoneCheck.value, messageCheck.value)
      .run();

    bookingId = insertResult?.meta?.last_row_id ?? null;
  } catch (err) {
    console.error(JSON.stringify({ event: 'd1_booking_insert_failed', reason: err?.message ?? 'unknown' }));
    return jsonResponse({ ok: false, error: 'No pudimos guardar tu solicitud. Intenta de nuevo.' }, 500);
  }

  const emailed = await sendBookingNotification(env, {
    eventName,
    city,
    eventDate,
    eventType,
    contactName,
    email,
    phone: phoneCheck.value,
    message: messageCheck.value
  });

  if (emailed && bookingId !== null) {
    try {
      await env.DB
        .prepare('UPDATE bookings SET emailed = 1 WHERE id = ?')
        .bind(bookingId)
        .run();
    } catch {
      // No bloquear respuesta si solo falló el flag emailed
    }
  }

  console.log(JSON.stringify({
    event: 'booking_saved',
    emailed,
    hasMessage: Boolean(messageCheck.value)
  }));

  return jsonResponse({ ok: true, emailed }, 200);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api/subscribe') {
      return handleSubscribe(request, env);
    }

    if (url.pathname === '/api/booking') {
      return handleBooking(request, env);
    }

    if (url.pathname.startsWith('/api/')) {
      return jsonResponse({ ok: false, error: 'Ruta no encontrada.' }, 404);
    }

    return env.ASSETS.fetch(request);
  }
};
