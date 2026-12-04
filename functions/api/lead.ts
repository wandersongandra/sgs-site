import { LEAD_ACTION, MAX_LEAD_BYTES, leadSchema } from '../../src/lib/form-validation';

type Env = {
  LEAD_ALLOWED_ORIGINS?: string;
  TURNSTILE_SECRET_KEY?: string;
  RESEND_API_KEY?: string;
  LEAD_FROM_EMAIL?: string;
  LEAD_TO_EMAIL?: string;
};
type Context = { request: Request; env: Env };
const allowedMarkup: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/gu, char => allowedMarkup[char]);
}
const email = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/u;

function reply(status: number, code: string) {
  return new Response(JSON.stringify({ ok: status === 200, code }), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
      'Content-Security-Policy': "default-src 'none'; frame-ancestors 'none'; base-uri 'none'",
      'Referrer-Policy': 'no-referrer',
      ...(status === 405 ? { Allow: 'POST' } : {}),
    },
  });
}

function isAllowedOrigin(request: Request, setting: string) {
  const origin = request.headers.get('Origin');
  if (!origin || !new Set(setting.split(',').map(item => item.trim()).filter(Boolean)).has(origin)) return false;
  try {
    const declared = new URL(origin);
    const current = new URL(request.url);
    return declared.protocol === 'https:' && declared.origin === origin && declared.origin === current.origin;
  } catch {
    return false;
  }
}

async function readJson(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) throw new Error('empty');
  const data = new Uint8Array(MAX_LEAD_BYTES);
  let offset = 0;
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      if (offset + chunk.value.length > data.length) {
        await reader.cancel().catch(() => {});
        throw new RangeError('limit');
      }
      data.set(chunk.value, offset);
      offset += chunk.value.length;
    }
  } finally { reader.releaseLock(); }
  return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(data.subarray(0, offset)));
}

export async function onRequest({ request, env }: Context): Promise<Response> {
  if (request.method !== 'POST') return reply(405, 'method');
  if (!isAllowedOrigin(request, env.LEAD_ALLOWED_ORIGINS ?? '')) return reply(403, 'origin');
  if (request.headers.get('Content-Type')?.split(';', 1)[0].trim().toLowerCase() !== 'application/json') return reply(415, 'format');
  const size = request.headers.get('Content-Length');
  if (size && (!/^\d+$/.test(size) || Number(size) > MAX_LEAD_BYTES)) return reply(413, 'size');

  let input: unknown;
  try { input = await readJson(request); } catch (error) { return reply(error instanceof RangeError ? 413 : 400, 'payload'); }
  if (input && typeof input === 'object' && !Array.isArray(input)
    && Object.hasOwn(input, 'website') && typeof (input as { website?: unknown }).website === 'string'
    && (input as { website: string }).website !== '') return reply(200, 'accepted');

  const parsed = leadSchema.safeParse(input);
  if (!parsed.success) return reply(400, 'invalid');
  const lead = parsed.data;
  const secret = env.TURNSTILE_SECRET_KEY?.trim();
  const key = env.RESEND_API_KEY?.trim();
  const from = env.LEAD_FROM_EMAIL?.trim();
  const to = env.LEAD_TO_EMAIL?.trim();
  if (!secret || !key || !from || !to || !email.test(from) || !email.test(to)) return reply(503, 'unavailable');

  try {
    const challengeBody = new URLSearchParams({ secret, response: lead.token });
    const remoteIp = request.headers.get('CF-Connecting-IP');
    if (remoteIp) challengeBody.set('remoteip', remoteIp);
    const verification = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: challengeBody,
      signal: AbortSignal.timeout(6000),
    });
    if (!verification.ok) return reply(503, 'unavailable');
    const result = await verification.json() as { success?: boolean; action?: string; hostname?: string } | null;
    if (result?.success !== true || result.action !== LEAD_ACTION || result.hostname !== new URL(request.url).hostname) {
      return reply(403, 'challenge');
    }
    const text = [
      'Pedido recebido pelo site comercial SGS.',
      `Nome: ${lead.name}`, `Empresa: ${lead.company}`, `E-mail: ${lead.email}`,
      `Telefone: ${lead.phone || 'não informado'}`, '', lead.message || 'Sem mensagem adicional.',
    ].join('\n');
    const replyTo = lead.email.replace(/[\r\n]/gu, '');
    const delivery = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from, to: [to], ...(email.test(replyTo) ? { reply_to: replyTo } : {}),
        subject: 'SGS | Pedido de demonstração',
        text, html: '<pre>' + escapeHtml(text) + '</pre>',
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!delivery.ok) return reply(502, 'delivery');
    const receipt = await delivery.json() as { id?: string } | null;
    if (!receipt?.id || typeof receipt.id !== 'string') return reply(502, 'delivery');
    return reply(200, 'accepted');
  } catch {
    return reply(503, 'unavailable');
  }
}
