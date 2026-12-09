// Measurement IDs come from env only (Sharon provides them in Vercel).
// Anything unset or malformed renders nothing.
//
// Rules (documented in the stage report):
// - GTM is the hub. When PUBLIC_GTM_ID is set, GA4 / Google Ads tags live inside GTM and
//   PUBLIC_GA4_ID is ignored here (prevents double-counting).
// - PUBLIC_GA4_ID alone loads gtag.js directly (fallback when there is no GTM container).
// - PUBLIC_META_PIXEL_ID loads the Pixel directly, and only after the visitor accepts all
//   cookies. Do not also add the Pixel inside GTM.

const pick = (raw: unknown, re: RegExp): string => {
  const v = typeof raw === 'string' ? raw.trim() : '';
  return re.test(v) ? v : '';
};

export const GTM_ID = pick(import.meta.env.PUBLIC_GTM_ID, /^GTM-[A-Z0-9]{4,12}$/);
const GA4_RAW = pick(import.meta.env.PUBLIC_GA4_ID, /^G-[A-Z0-9]{4,14}$/);
export const GA4_ID = GTM_ID ? '' : GA4_RAW;
export const META_PIXEL_ID = pick(import.meta.env.PUBLIC_META_PIXEL_ID, /^\d{8,20}$/);

/** True when at least one cookie-setting tag is configured → the consent banner is needed. */
export const trackingEnabled = Boolean(GTM_ID || GA4_ID || META_PIXEL_ID);

/** Paths that never get marketing tags (client-private pages). */
export function isTrackedPath(pathname: string): boolean {
  return !pathname.startsWith('/proposal') && !pathname.startsWith('/portal') && !pathname.startsWith('/brief');
}
