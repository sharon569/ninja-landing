/**
 * Only same-site portal paths are allowed as post-login destinations.
 * Blocks `javascript:` URLs, protocol-relative `//evil.com` and backslash tricks.
 */
export function safeNext(raw: string | null | undefined, fallback = '/portal/dashboard'): string {
  if (!raw) return fallback;
  if (!raw.startsWith('/portal/') && raw !== '/portal') return fallback;
  if (raw.startsWith('//') || raw.includes('\\') || /[\u0000-\u001f]/.test(raw)) return fallback;
  return raw;
}
