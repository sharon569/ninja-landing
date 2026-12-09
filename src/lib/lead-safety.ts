// Shared input safety for the public lead endpoints (/api/lead, /api/brief).
// Pure functions only, so they are unit-tested in lead-safety.test.ts.

/** Minimum time (ms) a human needs between page load and submit. Below that = bot. */
export const MIN_SUBMIT_MS = 2500;

export const LIMITS = {
  name: 80,
  phone: 20,
  email: 254,
  topic: 80,
  msg: 2000,
  page: 200,
  attributionRaw: 6000,
  attributionValue: 500,
} as const;

/** Trim, drop control chars (keeps \n and \t), and cap length. */
export function clean(v: unknown, max: number, multiline = false): string {
  let s = (v ?? '').toString();
  s = multiline
    ? s.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    : s.replace(/[\u0000-\u001F\u007F]/g, ' ');
  return s.trim().slice(0, max);
}

export function normalizePhone(raw: string): string {
  return raw.replace(/[\s\-().]/g, '');
}

/** Israeli local (0XXXXXXXX[X]) or international (+ and 9-15 digits, e.g. US clients). */
export function isValidPhone(raw: string): boolean {
  return /^(0\d{8,9}|\+?\d{9,15})$/.test(normalizePhone(raw));
}

export function isValidEmail(raw: string): boolean {
  return raw.length <= LIMITS.email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw);
}

/**
 * Time-to-submit check. `_elapsed` is ms between form render and submit, sent by the
 * page script. Missing (no-JS native post) is allowed so real users are never blocked;
 * present and too fast = bot.
 */
export function isTooFast(elapsedRaw: unknown): boolean {
  const s = (elapsedRaw ?? '').toString().trim();
  if (!s) return false;
  const n = Number(s);
  if (!Number.isFinite(n)) return true;
  return n >= 0 && n < MIN_SUBMIT_MS;
}

const TOUCH_KEYS = [
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id',
  'gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid',
  'landing_page', 'referrer', 'direct',
] as const;

export type Touch = Partial<Record<(typeof TOUCH_KEYS)[number], string>> & { ts?: string };
export interface Attribution { first: Touch | null; last: Touch | null }

function cleanTouch(t: unknown): Touch | null {
  if (!t || typeof t !== 'object') return null;
  const src = t as Record<string, unknown>;
  const out: Touch = {};
  for (const k of TOUCH_KEYS) {
    const v = src[k];
    if (typeof v === 'string' && v.trim()) out[k] = clean(v, LIMITS.attributionValue);
  }
  const ts = Number(src.ts);
  if (Number.isFinite(ts) && ts > 0) out.ts = new Date(ts).toISOString();
  return Object.keys(out).length ? out : null;
}

/** Parse the client `attribution` JSON field into a whitelisted, size-bounded object. */
export function parseAttribution(raw: unknown): Attribution {
  const empty: Attribution = { first: null, last: null };
  const s = (raw ?? '').toString();
  if (!s || s.length > LIMITS.attributionRaw) return empty;
  try {
    const obj = JSON.parse(s);
    if (!obj || typeof obj !== 'object') return empty;
    return { first: cleanTouch(obj.first), last: cleanTouch(obj.last) };
  } catch {
    return empty;
  }
}

export interface LeadInput {
  name: string;
  phone: string;
  email: string;
  topic: string;
  msg: string;
  page: string;
}

export function readLead(form: FormData): LeadInput {
  return {
    name: clean(form.get('name'), LIMITS.name),
    phone: clean(form.get('phone'), LIMITS.phone),
    email: clean(form.get('email'), LIMITS.email),
    topic: clean(form.get('topic'), LIMITS.topic),
    msg: clean(form.get('msg'), LIMITS.msg, true),
    page: clean(form.get('page'), LIMITS.page),
  };
}

export function validateLead(l: LeadInput): { ok: true } | { ok: false; error: string } {
  if (l.name.length < 2) return { ok: false, error: 'invalid_name' };
  if (!isValidPhone(l.phone)) return { ok: false, error: 'invalid_phone' };
  if (l.email && !isValidEmail(l.email)) return { ok: false, error: 'invalid_email' };
  return { ok: true };
}

/** Best-effort per-instance rate limit (serverless instances are short-lived; this only blunts bursts). */
const hits = new Map<string, number[]>();
export function rateLimited(key: string, max = 5, windowMs = 10 * 60 * 1000, now = Date.now()): boolean {
  const list = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(key, list);
  if (hits.size > 5000) hits.clear();
  return list.length > max;
}
