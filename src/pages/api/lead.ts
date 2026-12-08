import type { APIRoute } from 'astro';
import {
  readLead, validateLead, isTooFast, parseAttribution, rateLimited, normalizePhone,
  type Attribution,
} from '../../lib/lead-safety';
import { saveLead, markLeadNotified } from '../../lib/lead-store';

export const prerender = false;

const TO_EMAIL = 'sharon@samp.ninja';
const FROM_EMAIL = process.env.LEAD_FROM_EMAIL ?? 'NINJA Digital <hello@send.samp.ninja>';
const REPLY_TO_CUSTOMER = 'sharon@samp.ninja';

const SERVICE_BLURBS: Record<string, string> = {
  'גוגל אדס': 'אנחנו בונים תשתיות אגרסיביות בגוגל אדס: bid management אוטומטי, audience signals חכמים, אופטימיזציה יומית. המדד היחיד שמעניין אותנו זה ROAS.',
  'SEO אורגני': 'SEO אצלנו מבוסס על topic clusters, schema markup ו-EEAT אמיתי. מילות המפתח שאנחנו מדרגים הן אלה שמייצרות לידים, לא רק תנועה.',
  'בניית אתר / התממשקויות': 'אתרים שנבנים לקונברסיה. סטאק מודרני, ביצועים מושלמים, והתממשקויות ל-CRM ולסליקה שעובדות באמת ולא רק על הנייר.',
  'פלאשי / ניהול לקוחות': 'הקמה ותחזוקה שוטפת של פלאשי. אוטומציות SMS ו-WhatsApp, סגמנטציה חכמה, ושימור לקוחות שעובד מהיום הראשון.',
  'מועדון לקוחות': 'מועדון שלא נשאר במגירה. מנגנוני נקודות, הפניות ואוטומציות. לקוחות חוזרים זה ה-ROAS האמיתי.',
  'חבילה משולבת': 'כשגוגל אדס, SEO, אתר ומועדון רצים מאותה מערכת, התוצאות מכפילות. אנחנו בונים את כל הצינור מקצה לקצה.',
  'חנות אונליין (WooCommerce / Shopify)': 'חנויות WooCommerce ו-Shopify שבנויות למכירה ולתפעול: קטלוג, סינון, פיד לגוגל, ומדידת רכישות עם ערך הזמנה.',
  'דפי נחיתה': 'דפי נחיתה שמשתנים לפי האזור ומה שהגולש חיפש, בנויים לשיחה או לטופס ומחוברים למדידה של Google Ads.',
  'מערכת עסקית בהתאמה אישית': 'מערכות ליקוט, מלאי, הצעות מחיר ודשבורדים, שנבנות מעל המערכות שכבר יש לכם.',
  'עוזר AI לחנות': 'עוזר חיפוש ומכירה מבוסס AI שמחובר לקטלוג החי שלכם וממליץ רק על מוצרים שבמלאי.',
  'מיתוג ועיצוב': 'ספר מותג, עיצוב לדיגיטל ולדפוס, ותמונות מוצר שמופקות ב-AI עם בקרה של מעצב.',
  'Meta Ads וקריאייטיב': 'קמפיינים בפייסבוק ובאינסטגרם, יחד עם העיצובים, הסרטונים והריילס, בכמה גרסאות לבדיקה.',
  'מדידה ו-Tracking': 'אודיט והקמה של מדידה: GA4, המרות, שיחות וטפסים, ומקור הליד עד המכירה.',
  'צילום ווידאו': 'צילום מוצר ועסק, וידאו קצר לרשתות ולמודעות, ושילוב הפקה ב-AI כשזה מתאים.',
  'כתיבת תוכן': 'תוכן לאתר, מאמרים, תיאורי מוצר וקופי למודעות, שנכתב סביב מה שהקורא מחפש.',
  'ניהול רשתות חברתיות': 'תוכנית תוכן, עיצובים, ריילס ומענה, מתואמים עם הפרסום הממומן.',
};

// Flow: parse → honeypot / time-to-submit / rate-limit → validate & bound →
// persist to Supabase `leads` (best effort) → email (Resend) → { ok, lead_id }.
// A lead counts as accepted if it was saved OR emailed; it is never lost silently.
// Native (no-JS) form posts get a 303 redirect to /thank-you instead of JSON.
export const POST: APIRoute = async ({ request }) => {
  const wantsJson = (request.headers.get('accept') ?? '').includes('application/json');
  const reply = (body: Record<string, unknown>, status = 200) => {
    if (wantsJson) return json(body, status);
    const to = body.ok ? '/thank-you' : `/contact?error=${encodeURIComponent(String(body.error ?? 'failed'))}#leadForm`;
    return new Response(null, { status: 303, headers: { Location: to } });
  };

  const len = Number(request.headers.get('content-length') ?? '0');
  if (len > 64 * 1024) return reply({ ok: false, success: false, error: 'too_large' }, 413);

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return reply({ ok: false, success: false, error: 'invalid_form' }, 400);
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? 'unknown';

  // Bots: answer like a success (no signal to retry) but without a lead_id,
  // so the page never fires a conversion for them.
  if ((form.get('_honey') ?? '').toString().trim() || isTooFast(form.get('_elapsed'))) {
    console.log('[lead] dropped as bot', ip);
    return reply({ ok: true, success: true, lead_id: null });
  }
  if (rateLimited(`lead:${ip}`)) {
    return reply({ ok: false, success: false, error: 'rate_limited' }, 429);
  }

  const lead = readLead(form);
  const v = validateLead(lead);
  if (!v.ok) return reply({ ok: false, success: false, error: v.error }, 400);

  const attribution = parseAttribution(form.get('attribution'));
  const { name, phone, email, topic, msg } = lead;
  const page = lead.page || refererPath(request);
  const lead_id = crypto.randomUUID();

  console.log('[lead]', JSON.stringify({ lead_id, name, phone, email, topic, msg: msg.slice(0, 200), page, ip }));

  const { saved } = await saveLead({
    id: lead_id,
    name,
    phone: normalizePhone(phone),
    email: email || null,
    topic: topic || null,
    message: msg || null,
    source_page: page || null,
    attribution,
    user_agent: (request.headers.get('user-agent') ?? '').slice(0, 300) || null,
  });

  const key = process.env.RESEND_API_KEY;
  if (!key) {
    // No email transport configured (local/dev): keep the previous behaviour and accept.
    console.warn('[lead] RESEND_API_KEY missing; saved to DB:', saved);
    return reply({ ok: true, success: true, lead_id, transport: saved ? 'db_only' : 'logged_only' });
  }

  const adminRes = await sendEmail(key, {
    to: [TO_EMAIL],
    reply_to: email || undefined,
    subject: `ליד חדש: ${name}${topic ? ` (${topic})` : ''}`,
    html: renderAdmin({ name, phone, email, topic, msg, ip, page, lead_id, attribution, saved }),
  }).catch((err) => {
    console.error('[lead] resend error', (err as Error).message);
    return { ok: false } as Response;
  });

  if (saved) await markLeadNotified(lead_id, adminRes.ok);

  if (!adminRes.ok && !saved) {
    // Neither stored nor emailed: tell the visitor so they can use WhatsApp/phone.
    return reply({ ok: false, success: false, error: 'send_failed' }, 502);
  }

  if (email && adminRes.ok) {
    const customerRes = await sendEmail(key, {
      to: [email],
      reply_to: REPLY_TO_CUSTOMER,
      subject: `תודה ${name}, קיבלנו את הפנייה`,
      html: renderCustomer({ name, phone, topic, msg }),
    }).catch(() => ({ ok: false }) as Response);
    if (!customerRes.ok) {
      console.error('[lead] customer thank-you failed but admin sent — continuing');
    }
  }

  return reply({ ok: true, success: true, lead_id });
};

function refererPath(request: Request): string {
  try {
    const r = request.headers.get('referer');
    return r ? new URL(r).pathname.slice(0, 200) : '';
  } catch {
    return '';
  }
}

function touchLine(label: string, t: Attribution['first']): string {
  if (!t) return '';
  const parts = Object.entries(t)
    .filter(([k]) => k !== 'ts')
    .map(([k, v]) => `${k}=${v}`)
    .join(' · ');
  return parts ? `${label}: ${parts}${t.ts ? ` (${t.ts.slice(0, 10)})` : ''}` : '';
}

async function sendEmail(
  key: string,
  payload: { to: string[]; reply_to?: string; subject: string; html: string },
) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from: FROM_EMAIL, ...payload }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    console.error('[lead] resend rejected', res.status, text.slice(0, 200));
  }
  return res;
}


function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

function escape(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function renderAdmin(d: {
  name: string; phone: string; email: string; topic: string; msg: string; ip: string;
  page: string; lead_id: string; attribution: Attribution; saved: boolean;
}) {
  const row = (label: string, value: string) =>
    value
      ? `<tr><td style="padding:6px 10px;border-bottom:1px solid #eee;"><strong>${escape(label)}</strong></td><td style="padding:6px 10px;border-bottom:1px solid #eee;">${escape(value)}</td></tr>`
      : '';
  return `
    <div style="font-family:system-ui,-apple-system,'Heebo',sans-serif;max-width:640px;margin:0 auto;color:#0a0a0a;direction:rtl;">
      <h2 style="font-weight:700;letter-spacing:-0.01em;">ליד חדש מאתר NINJA Digital</h2>
      <table style="border-collapse:collapse;width:100%;margin-top:14px;">
        ${row('שם', d.name)}
        ${row('טלפון', d.phone)}
        ${row('אימייל', d.email)}
        ${row('מעוניין ב', d.topic)}
        ${row('עמוד', d.page)}
        ${row('מקור ראשון', touchLine('first', d.attribution.first))}
        ${row('מקור אחרון', touchLine('last', d.attribution.last))}
        ${row('IP', d.ip)}
        ${row('מזהה ליד', d.lead_id)}
        ${row('נשמר ב-DB', d.saved ? 'כן' : 'לא (רק במייל)')}
      </table>
      ${d.msg ? `<h3 style="margin-top:22px;">פרטים נוספים</h3><div style="white-space:pre-wrap;background:#f7f7f7;padding:12px;border-radius:6px;">${escape(d.msg)}</div>` : ''}
    </div>
  `;
}

function renderCustomer(d: { name: string; phone: string; topic: string; msg: string }) {
  const recapRow = (label: string, value: string) =>
    value
      ? `<tr><td style="padding:6px 0;color:#71717a;width:90px;font-size:13px;">${escape(label)}</td><td style="padding:6px 0;color:#0a0a0a;font-size:14px;">${escape(value)}</td></tr>`
      : '';
  const recap = [d.name && recapRow('שם', d.name), d.phone && recapRow('טלפון', d.phone), d.topic && recapRow('נושא', d.topic)]
    .filter(Boolean)
    .join('');

  const blurb = SERVICE_BLURBS[d.topic];

  return `
<!DOCTYPE html>
<html lang="he" dir="rtl"><body style="margin:0;padding:0;background:#f5f5f7;">
<div style="background:#f5f5f7;padding:40px 16px;font-family:'Heebo',system-ui,Arial,sans-serif;direction:rtl;color:#0a0a0a;">
  <table role="presentation" align="center" width="560" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;width:100%;margin:0 auto;border-collapse:collapse;">
    <tr>
      <td style="background:#ffffff;border:1px solid #e5e5ea;border-radius:18px;padding:44px 36px;">
        <div style="text-align:center;margin-bottom:32px;">
          <img src="https://www.samp.ninja/brand/assets/shuriken-mark-512.png" width="56" height="56" alt="" style="display:block;margin:0 auto 14px;border:0;outline:none;">
          <div style="font-family:'Rubik',Arial,sans-serif;font-weight:900;letter-spacing:0.22em;font-size:13px;color:#0a0a0a;">NINJA DIGITAL</div>
        </div>
        <h1 style="font-family:'Rubik',Arial,sans-serif;font-size:30px;font-weight:900;color:#0a0a0a;margin:0 0 14px;text-align:center;line-height:1.15;letter-spacing:-0.01em;">תודה, ${escape(d.name)}.</h1>
        <p style="color:#52525b;font-size:16px;line-height:1.7;margin:0 0 28px;text-align:center;">קיבלנו את הפנייה. נחזור אליכם בתוך יום עבודה.</p>
        ${blurb ? `<div style="border-right:3px solid #ff2a3c;background:#fafafa;padding:18px 22px;margin-bottom:28px;border-radius:6px;color:#27272a;font-size:14px;line-height:1.75;">${escape(blurb)}</div>` : ''}
        ${recap ? `
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="background:#fafafa;border-radius:12px;margin-bottom:28px;border-collapse:separate;">
          <tr><td style="padding:18px 22px;">
            <div style="font-size:11px;color:#a1a1aa;letter-spacing:0.2em;text-transform:uppercase;font-weight:700;margin-bottom:10px;">פרטים שהשארת</div>
            <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="width:100%;line-height:1.8;">${recap}</table>
          </td></tr>
        </table>` : ''}
        <div style="border-top:1px solid #e5e5ea;padding-top:24px;text-align:center;">
          <div style="color:#0a0a0a;font-weight:700;font-size:14px;margin-bottom:6px;">שרון, NINJA Digital</div>
          <div style="font-size:13px;line-height:1.8;color:#52525b;">
            <a href="https://wa.me/972545822451" style="color:#a07b00;text-decoration:none;font-weight:600;">WhatsApp 054-582-2451</a>
            &nbsp;·&nbsp;
            <a href="mailto:sharon@samp.ninja" style="color:#a07b00;text-decoration:none;font-weight:600;">sharon@samp.ninja</a>
          </div>
        </div>
      </td>
    </tr>
    <tr>
      <td style="text-align:center;padding-top:18px;">
        <a href="https://www.samp.ninja" style="color:#a1a1aa;font-size:11px;text-decoration:none;letter-spacing:0.22em;">WWW.SAMP.NINJA</a>
      </td>
    </tr>
  </table>
</div>
</body></html>
  `.trim();
}
