// Astro middleware — gates /portal/* routes behind Supabase auth.
// Runs on every request before the page renders.

import { defineMiddleware } from 'astro:middleware';
import type { APIContext, MiddlewareNext } from 'astro';
import { createSupabaseServerClient } from './lib/supabase';

// Security headers for SSR responses. Static (prerendered) pages get the same set from
// vercel.json. Values are portal/proposal-safe: same-origin framing stays allowed.
const SECURITY_HEADERS: Record<string, string> = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'X-Frame-Options': 'SAMEORIGIN',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  'Strict-Transport-Security': 'max-age=31536000',
};

function withSecurityHeaders(res: Response): Response {
  try {
    for (const [k, v] of Object.entries(SECURITY_HEADERS)) {
      if (!res.headers.has(k)) res.headers.set(k, v);
    }
  } catch {
    /* immutable headers (rare) — vercel.json still applies at the edge */
  }
  return res;
}

const PUBLIC_PORTAL_ROUTES = new Set([
  '/portal/login',
  '/portal/auth/callback',
  '/portal/auth/signout',
]);

export const onRequest = defineMiddleware(async (context, next) => {
  return withSecurityHeaders(await gate(context, next));
});

async function gate(context: APIContext, next: MiddlewareNext): Promise<Response> {
  const url = new URL(context.request.url);
  const path = url.pathname;

  // Only gate /portal/*
  if (!path.startsWith('/portal')) {
    return next();
  }

  // Public portal routes (login, auth callback) — no gate
  if (PUBLIC_PORTAL_ROUTES.has(path)) {
    return next();
  }

  // Authenticated routes — verify session
  const supabase = createSupabaseServerClient({
    cookies: context.cookies,
    request: context.request,
  });
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    // Not signed in — bounce to login, preserving intended destination
    const next_param = encodeURIComponent(path + url.search);
    return context.redirect(`/portal/login?next=${next_param}`);
  }

  // Make user available to all downstream pages via Astro.locals
  context.locals.user = user;
  context.locals.supabase = supabase;

  // Admin gate for /portal/admin/*
  if (path.startsWith('/portal/admin')) {
    const { data: adminRow } = await supabase
      .from('admin_users')
      .select('user_id')
      .eq('user_id', user.id)
      .maybeSingle();

    if (!adminRow) {
      return context.redirect('/portal/dashboard');
    }
    context.locals.isAdmin = true;
  }

  return next();
}
