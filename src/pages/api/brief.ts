import type { APIRoute } from 'astro';
import { validateContact, buildAnswers, normalizePhone } from '../../lib/brief-validation';
import { sendEmail } from '../../lib/resend';
import { isTooFast, parseAttribution, rateLimited } from '../../lib/lead-safety';

export const prerender = false;

const ADMIN_EMAIL = 'sharon@samp.ninja';

// Same safety pattern as /api/lead: size bound, honeypot, time-to-submit, rate limit,
// bounded answers. The brief row is the source of truth, but if Supabase is unavailable
// the full brief still goes out by email so nothing is lost. Returns { ok, lead_id }.
export const POST: APIRoute = async ({ request }) => {
  const len = Number(request.headers.get('content-length') ?? '0');
  if (len > 256 * 1024) return json({ ok: false, success: false, error: 'too_large' }, 413);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return json({ ok: false, success: false, error: 'invalid_form' }, 400);
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';

  // honeypot + time-to-submit (a 9-step brief cannot be filled in under 2.5s)
  if ((form.get('_honey') ?? '').toString().trim() || isTooFast(form.get('_elapsed'))) {
    return json({ ok: true, success: true, lead_id: null });
  }
  if (rateLimited(`brief:${ip}`, 5)) {
    return json({ ok: false, success: false, error: 'rate_limited' }, 429);
  }

  const contact = {
    business_name: (form.get('business_name') ?? '').toString().trim().slice(0, 120),
    contact_name: (form.get('contact_name') ?? '').toString().trim().slice(0, 80),
    phone: (form.get('phone') ?? '').toString().trim().slice(0, 20),
    email: (form.get('email') ?? '').toString().trim().slice(0, 254),
  };

  const v = validateContact(contact);
  if (!v.ok) return json({ ok: false, success: false, error: v.error }, 400);

  const answers = buildAnswers(form);
  const attribution = parseAttribution(form.get('attribution'));
  const id = crypto.randomUUID();

  // persist (best effort: never lose the email path)
  let saved = false;
  try {
    const { createSupabaseServiceClient } = await import('../../lib/supabase');
    const supabase = createSupabaseServiceClient();
    const { error } = await supabase.from('intake_briefs').insert({
      id,
      business_name: contact.business_name,
      contact_name: contact.contact_name,
      phone: normalizePhone(contact.phone),
      email: contact.email || null,
      answers: { ...answers, _attribution: attribution },
      ip,
    });
    if (error) console.error('[brief] insert failed', error.message);
    else saved = true;
  } catch (err) {
    console.error('[brief] supabase unavailable', (err as Error).message);
  }

  const mail = await sendEmail({
    to: [ADMIN_EMAIL],
    reply_to: contact.email || undefined,
    subject: `אפיון חדש: ${contact.business_name}${saved ? '' : ' (לא נשמר ב-DB)'}`,
    html: renderAdmin(contact, answers, id),
  }).catch(() => ({ ok: false }));

  if (!saved && !mail.ok) return json({ ok: false, success: false, error: 'save_failed' }, 502);

  return json({ ok: true, success: true, lead_id: id });
};

function renderAdmin(
  c: { business_name: string; contact_name: string; phone: string; email: string },
  answers: Record<string, unknown>,
  id: string,
) {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const rows = Object.entries(answers)
    .map(
      ([k, val]) =>
        `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee;"><strong>${esc(k)}</strong></td><td style="padding:6px 10px;border-bottom:1px solid #eee;">${esc(Array.isArray(val) ? val.join(', ') : String(val))}</td></tr>`,
    )
    .join('');
  return `
    <div style="font-family:'Heebo',system-ui,sans-serif;max-width:680px;margin:0 auto;color:#0a0a0a;direction:rtl;">
      <h2>אפיון חדש — ${esc(c.business_name)}</h2>
      <p>איש קשר: ${esc(c.contact_name)} · ${esc(c.phone)} · ${esc(c.email || '—')}</p>
      <p>מזהה רשומה: <code>${esc(id)}</code></p>
      <table style="border-collapse:collapse;width:100%;margin-top:14px;">${rows}</table>
    </div>`;
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}
