import { describe, it, expect } from 'vitest';
import {
  clean, isValidPhone, isTooFast, parseAttribution, readLead, validateLead, rateLimited, LIMITS,
} from './lead-safety';

describe('clean', () => {
  it('trims, strips control chars and caps length', () => {
    expect(clean('  שלום\u0000 ', 10)).toBe('שלום');
    expect(clean('a'.repeat(50), 5)).toBe('aaaaa');
    expect(clean('line1\nline2', 50, true)).toBe('line1\nline2');
    expect(clean('line1\nline2', 50)).toBe('line1 line2');
  });
});

describe('isValidPhone', () => {
  it('accepts Israeli and international numbers', () => {
    expect(isValidPhone('050-123-4567')).toBe(true);
    expect(isValidPhone('+1 (617) 555-0134')).toBe(true);
  });
  it('rejects junk', () => {
    expect(isValidPhone('123')).toBe(false);
    expect(isValidPhone('abc')).toBe(false);
  });
});

describe('isTooFast', () => {
  it('allows missing value (no-JS post)', () => expect(isTooFast(null)).toBe(false));
  it('flags fast submits', () => expect(isTooFast('800')).toBe(true));
  it('passes human timing', () => expect(isTooFast('9000')).toBe(false));
  it('flags garbage', () => expect(isTooFast('abc')).toBe(true));
});

describe('parseAttribution', () => {
  it('whitelists keys and bounds values', () => {
    const raw = JSON.stringify({
      first: { utm_source: 'google', gclid: 'abc', evil: 'x', ts: 1765000000000 },
      last: { fbclid: 'z'.repeat(2000) },
    });
    const a = parseAttribution(raw);
    expect(a.first).toMatchObject({ utm_source: 'google', gclid: 'abc' });
    expect((a.first as Record<string, unknown>).evil).toBeUndefined();
    expect(a.first?.ts).toMatch(/^\d{4}-/);
    expect(a.last?.fbclid?.length).toBe(LIMITS.attributionValue);
  });
  it('returns empty on bad input', () => {
    expect(parseAttribution('not json')).toEqual({ first: null, last: null });
    expect(parseAttribution('x'.repeat(LIMITS.attributionRaw + 1))).toEqual({ first: null, last: null });
  });
});

describe('readLead + validateLead', () => {
  it('validates a good lead', () => {
    const f = new FormData();
    f.set('name', 'דני');
    f.set('phone', '0501234567');
    f.set('email', 'dani@example.com');
    expect(validateLead(readLead(f))).toEqual({ ok: true });
  });
  it('rejects bad email when given', () => {
    const f = new FormData();
    f.set('name', 'דני');
    f.set('phone', '0501234567');
    f.set('email', 'nope');
    expect(validateLead(readLead(f))).toEqual({ ok: false, error: 'invalid_email' });
  });
});

describe('rateLimited', () => {
  it('blocks after max hits in window', () => {
    const k = 'test-ip';
    for (let i = 0; i < 5; i++) expect(rateLimited(k, 5, 1000, 1000 + i)).toBe(false);
    expect(rateLimited(k, 5, 1000, 1010)).toBe(true);
    expect(rateLimited(k, 5, 1000, 5000)).toBe(false);
  });
});
