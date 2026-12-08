// ============================================================
// NINJA DIGITAL — INTERACTIONS
// ============================================================

const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ============================================================
// MEASUREMENT: one helper for every event (dataLayer → GTM;
// gtag directly only when GA4 runs without GTM; Meta Pixel for leads)
// ============================================================
function track(event, params) {
  params = params || {};
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push(Object.assign({ event: event }, params));
  const t = window.ninjaTracking;
  if (t && t.directGa4 && typeof window.gtag === 'function') window.gtag('event', event, params);
  if (event === 'generate_lead' && typeof window.fbq === 'function') {
    window.fbq('track', 'Lead', { content_name: params.lead_topic || '' }, { eventID: params.lead_id });
  }
}
window.ninjaTrack = track;

// Where on the page an element lives (for {location} params).
function ctaLocation(el) {
  const explicit = el.closest('[data-cta-location]');
  if (explicit) return explicit.getAttribute('data-cta-location');
  if (el.closest('.nav, header')) return 'nav';
  if (el.closest('footer')) return 'footer';
  const sec = el.closest('section[id], section[class]');
  if (sec) return sec.id || sec.className.split(' ')[0];
  return 'page';
}

// ---------- WHATSAPP: prefilled text per page (built centrally) ----------
const WA_NUMBER = '972545822451';
const pageLabel = document.body.dataset.pageLabel || document.title.split('|')[0].trim();
const waText = 'היי, הגעתי מעמוד ' + pageLabel;
document.querySelectorAll('a[href*="wa.me/"]').forEach((a) => {
  try {
    const u = new URL(a.href);
    if (!u.pathname.includes(WA_NUMBER)) return;
    if (!u.searchParams.has('text')) {
      // encodeURIComponent (%20), not URLSearchParams ('+'), which WhatsApp may show literally.
      a.href = u.origin + u.pathname + '?text=' + encodeURIComponent(waText);
    }
  } catch {}
});

// ---------- CLICK EVENTS: contact channels + CTAs ----------
document.addEventListener('click', (e) => {
  const a = e.target.closest('a, button');
  if (!a) return;
  const href = a.getAttribute('href') || '';
  const loc = ctaLocation(a);
  if (href.includes('wa.me/')) { track('contact_whatsapp', { location: loc }); return; }
  if (href.startsWith('tel:')) { track('contact_phone', { location: loc }); return; }
  if (href.startsWith('mailto:')) { track('contact_email', { location: loc }); return; }
  if (a.matches('.btn, .cta-mini, [data-cta]') && a.type !== 'submit') {
    track('cta_click', {
      location: loc,
      cta_text: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 80),
      cta_href: href.slice(0, 200),
    });
  }
}, { capture: true });

// ---------- SCROLL MILESTONES ----------
(() => {
  const marks = [25, 50, 75, 90];
  const fired = new Set();
  const onScrollDepth = () => {
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    if (max <= 0) return;
    const pct = (h.scrollTop / max) * 100;
    for (const m of marks) {
      if (pct >= m && !fired.has(m)) {
        fired.add(m);
        track('scroll_depth', { percent: m });
      }
    }
    if (fired.size === marks.length) window.removeEventListener('scroll', onScrollDepth);
  };
  window.addEventListener('scroll', onScrollDepth, { passive: true });
})();

// ---------- THANK-YOU: fire generate_lead once, only for a lead the server confirmed ----------
(() => {
  if (!document.querySelector('[data-thank-you]')) return;
  let pending = null;
  try {
    pending = JSON.parse(sessionStorage.getItem('ninja_pending_lead') || 'null');
    sessionStorage.removeItem('ninja_pending_lead');
  } catch {}
  if (pending && pending.lead_id) {
    track('generate_lead', {
      lead_id: pending.lead_id,
      form_id: pending.form_id || 'contact',
      lead_topic: pending.lead_topic || '',
      lead_source_page: pending.page || '',
    });
  }
})();

// ---------- CURSOR RING (follows the native cursor; never hides it) ----------
const cursorRing = document.getElementById('cursorRing');
if (cursorRing && !REDUCED_MOTION && window.matchMedia('(pointer: fine)').matches && window.innerWidth > 900) {
  let mouseX = 0, mouseY = 0, ringX = 0, ringY = 0, running = false;
  const animateRing = () => {
    ringX += (mouseX - ringX) * 0.18;
    ringY += (mouseY - ringY) * 0.18;
    cursorRing.style.transform = `translate(${ringX - 18}px, ${ringY - 18}px)`;
    if (Math.abs(mouseX - ringX) > 0.3 || Math.abs(mouseY - ringY) > 0.3) requestAnimationFrame(animateRing);
    else running = false;
  };
  document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    cursorRing.classList.add('on');
    if (!running) { running = true; requestAnimationFrame(animateRing); }
  }, { passive: true });
  document.addEventListener('mouseover', (e) => {
    const hit = e.target.closest && e.target.closest('a, button, [data-cursor], summary, input, textarea, select');
    cursorRing.classList.toggle('active', !!hit);
  });
  document.addEventListener('mouseleave', () => cursorRing.classList.remove('on'));
}

// ---------- SCROLL PROGRESS BAR ----------
const scrollProgress = document.getElementById('scrollProgress');
const updateScrollProgress = () => {
  if (!scrollProgress) return;
  const h = document.documentElement;
  const scrolled = h.scrollTop / (h.scrollHeight - h.clientHeight);
  scrollProgress.style.width = (scrolled * 100) + '%';
};
window.addEventListener('scroll', updateScrollProgress, { passive: true });

// ---------- NAV SCROLL EFFECT ----------
const nav = document.getElementById('nav');
const onScroll = () => {
  if (!nav) return;
  if (window.scrollY > 30) nav.classList.add('scrolled');
  else nav.classList.remove('scrolled');
};
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

// ---------- BURGER MENU + SERVICES DISCLOSURE ----------
const burger = document.getElementById('burger');
const navLinks = document.getElementById('navLinks');
const MOBILE_BREAKPOINT = 900;
const FOCUSABLE = 'a[href], button:not([disabled])';

const isMenuOpen = () => !!(navLinks && navLinks.classList.contains('open'));
const drawerFocusables = () => {
  if (!navLinks) return [];
  return [...navLinks.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null && getComputedStyle(el).visibility !== 'hidden');
};

const closeDropdowns = () => {
  document.querySelectorAll('.nav-dd').forEach((dd) => {
    dd.classList.remove('dd-open');
    const b = dd.querySelector('.nav-dd-btn');
    if (b) b.setAttribute('aria-expanded', 'false');
  });
};

const closeMobileMenu = (returnFocus) => {
  if (!navLinks || !burger) return;
  navLinks.classList.remove('open');
  burger.classList.remove('open');
  burger.setAttribute('aria-expanded', 'false');
  burger.setAttribute('aria-label', 'פתח תפריט');
  document.body.style.overflow = '';
  document.documentElement.style.overflow = '';
  closeDropdowns();
  if (returnFocus) burger.focus();
};

const openMobileMenu = () => {
  if (!navLinks || !burger) return;
  navLinks.classList.add('open');
  burger.classList.add('open');
  burger.setAttribute('aria-expanded', 'true');
  burger.setAttribute('aria-label', 'סגור תפריט');
  document.body.style.overflow = 'hidden';
  document.documentElement.style.overflow = 'hidden';
  // Move focus into the drawer once it is visible.
  requestAnimationFrame(() => { const f = drawerFocusables()[0]; if (f) f.focus({ preventScroll: true }); });
};

if (burger && navLinks) burger.addEventListener('click', () => {
  if (isMenuOpen()) closeMobileMenu(false); else openMobileMenu();
});

// Services disclosure (desktop: caret button; mobile: caret button or first tap on the label)
const toggleDropdown = (dd, force) => {
  const open = typeof force === 'boolean' ? force : !dd.classList.contains('dd-open');
  document.querySelectorAll('.nav-dd.dd-open').forEach((other) => { if (other !== dd) other.classList.remove('dd-open'); });
  dd.classList.toggle('dd-open', open);
  const b = dd.querySelector('.nav-dd-btn');
  if (b) b.setAttribute('aria-expanded', open ? 'true' : 'false');
  return open;
};
document.querySelectorAll('.nav-dd').forEach((dd) => {
  const btn = dd.querySelector('.nav-dd-btn');
  const trigger = dd.querySelector('.nav-trigger');
  if (btn) btn.addEventListener('click', (e) => {
    e.preventDefault();
    const open = toggleDropdown(dd);
    if (open && window.innerWidth > MOBILE_BREAKPOINT) {
      const first = dd.querySelector('.dd-item');
      if (first) first.focus();
    }
  });
  if (trigger) trigger.addEventListener('click', (e) => {
    // Mobile: first tap opens the accordion, second tap navigates.
    if (window.innerWidth <= MOBILE_BREAKPOINT && !dd.classList.contains('dd-open')) {
      e.preventDefault();
      toggleDropdown(dd, true);
    }
  });
  // Desktop: leaving the panel with the keyboard closes it.
  dd.addEventListener('focusout', (e) => {
    if (window.innerWidth > MOBILE_BREAKPOINT && !dd.contains(e.relatedTarget)) toggleDropdown(dd, false);
  });
});

// Escape closes the open layer; Tab stays inside the open drawer.
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const openDd = document.querySelector('.nav-dd.dd-open');
    if (openDd && !isMenuOpen()) {
      toggleDropdown(openDd, false);
      const b = openDd.querySelector('.nav-dd-btn');
      if (b) b.focus();
      return;
    }
    if (isMenuOpen()) closeMobileMenu(true);
    return;
  }
  if (e.key === 'Tab' && isMenuOpen() && burger) {
    const items = [burger, ...drawerFocusables()];
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    else if (!items.includes(document.activeElement)) { e.preventDefault(); first.focus(); }
  }
});

// Close mobile menu when clicking any actual destination link (NOT the dropdown trigger itself)
if (navLinks) navLinks.querySelectorAll('a:not(.nav-trigger)').forEach(a => {
  a.addEventListener('click', () => {
    if (window.innerWidth <= MOBILE_BREAKPOINT) closeMobileMenu(false);
  });
});

// Reset state when resizing back to desktop
window.addEventListener('resize', () => {
  if (window.innerWidth > MOBILE_BREAKPOINT && isMenuOpen()) closeMobileMenu(false);
});

// ---------- REVEAL ON SCROLL ----------
const revealEls = document.querySelectorAll('[data-reveal]');
if (!('IntersectionObserver' in window)) {
  revealEls.forEach(el => el.classList.add('in'));
}
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      io.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });
revealEls.forEach(el => io.observe(el));

// Auto-reveal certain elements that aren't tagged
document.querySelectorAll('.service-card, .why-item, .stat-card, .testi, .ts-cat, .price-card, .bento-card, .vt-step, .faq-item, .cd').forEach(el => {
  if (!el.hasAttribute('data-reveal')) {
    el.setAttribute('data-reveal', '');
    el.classList.add(...[]);
    io.observe(el);
  }
});

// ---------- COUNTERS ----------
const counters = document.querySelectorAll('[data-count]');
const animateCounter = (el) => {
  const target = parseFloat(el.dataset.count);
  const suffix = el.dataset.suffix || (el.querySelector('span') ? el.querySelector('span').textContent : '');
  const isDecimal = el.dataset.suffix === '.';
  // Short and starting near the real value: a slow count from 0 briefly shows
  // a wrong number next to text that states the right one.
  const duration = REDUCED_MOTION ? 0 : 650;
  const FROM = 0.7;
  const start = performance.now();
  const tick = (now) => {
    const t = duration ? Math.min(1, (now - start) / duration) : 1;
    const eased = 1 - Math.pow(1 - t, 3);
    let val = target * (FROM + (1 - FROM) * eased);
    let display;
    if (isDecimal) {
      display = (val / 10).toFixed(1);
      el.innerHTML = `<span class="post">×</span>${display}`;
    } else if (suffix) {
      display = Math.floor(val);
      el.innerHTML = display + `<span>${suffix}</span>`;
    } else {
      display = Math.floor(val);
      el.innerHTML = display;
    }
    if (t < 1) requestAnimationFrame(tick);
    else {
      if (isDecimal) {
        el.innerHTML = `<span class="post">×</span>${(target / 10).toFixed(1)}`;
      } else if (suffix) {
        el.innerHTML = target + `<span>${suffix}</span>`;
      } else {
        el.innerHTML = target;
      }
    }
  };
  requestAnimationFrame(tick);
};
const counterIO = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterIO.unobserve(entry.target);
    }
  });
}, { threshold: 0.4 });
counters.forEach(c => counterIO.observe(c));

// ---------- TILT CARDS ----------
if (!REDUCED_MOTION) document.querySelectorAll('[data-tilt]').forEach(card => {
  card.addEventListener('mousemove', (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const rotX = ((y - cy) / cy) * -4;
    const rotY = ((x - cx) / cx) * 4;
    card.style.transform = `translateY(-6px) perspective(1000px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;

    const glow = card.querySelector('.card-glow, .bento-glow');
    if (glow) {
      glow.style.left = `${x - 200}px`;
      glow.style.top = `${y - 200}px`;
    }
  });
  card.addEventListener('mouseleave', () => { card.style.transform = ''; });
});

// ---------- MAGNETIC BUTTONS ----------
if (!REDUCED_MOTION) document.querySelectorAll('[data-magnetic]').forEach(btn => {
  btn.addEventListener('mousemove', (e) => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    btn.style.transform = `translate(${x * 0.2}px, ${y * 0.2 - 3}px)`;
  });
  btn.addEventListener('mouseleave', () => { btn.style.transform = ''; });
});

// ---------- HERO PARALLAX (mouse tracking) ----------
const heroVisual = document.getElementById('heroVisual');
if (heroVisual && !REDUCED_MOTION) {
  const hero = document.getElementById('hero');
  const parallaxItems = heroVisual.querySelectorAll('[data-parallax]');
  const shuriken = heroVisual.querySelector('.hero-shuriken');

  hero.addEventListener('mousemove', (e) => {
    const rect = hero.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / rect.width;
    const y = (e.clientY - rect.top - rect.height / 2) / rect.height;

    parallaxItems.forEach(item => {
      const speed = parseFloat(item.dataset.parallax) || 0.05;
      const offsetX = x * 60 * speed * 5;
      const offsetY = y * 60 * speed * 5;
      item.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
    });

    if (shuriken) {
      shuriken.style.transform = `translate(${x * 20}px, ${y * 20}px)`;
    }
  });

  hero.addEventListener('mouseleave', () => {
    parallaxItems.forEach(item => { item.style.transform = ''; });
    if (shuriken) shuriken.style.transform = '';
  });
}

// ---------- HERO PARTICLES ----------
const particlesContainer = document.getElementById('heroParticles');
if (particlesContainer && !REDUCED_MOTION) {
  const particleCount = 30;
  for (let i = 0; i < particleCount; i++) {
    const p = document.createElement('span');
    p.style.left = Math.random() * 100 + '%';
    p.style.bottom = '-20px';
    p.style.setProperty('--dur', (8 + Math.random() * 12) + 's');
    p.style.animationDelay = Math.random() * 12 + 's';
    p.style.opacity = (0.3 + Math.random() * 0.5);
    if (Math.random() > 0.6) p.style.background = 'var(--red)';
    particlesContainer.appendChild(p);
  }
}

// ---------- VERTICAL TIMELINE PROGRESS ----------
const vtFill = document.getElementById('vtFill');
const updateVtFill = () => {
  if (!vtFill) return;
  const timeline = vtFill.closest('.vtimeline');
  if (!timeline) return;
  const rect = timeline.getBoundingClientRect();
  const winH = window.innerHeight;
  const top = rect.top;
  const height = rect.height;
  // Progress: 0 when timeline-top is at 70% of viewport, 1 when timeline-bottom is at 30%
  const start = winH * 0.7;
  const end = winH * 0.3;
  const totalDistance = height + start - end;
  const traveled = start - top;
  const progress = Math.max(0, Math.min(1, traveled / totalDistance));
  vtFill.style.height = (progress * 100) + '%';
};
window.addEventListener('scroll', updateVtFill, { passive: true });
window.addEventListener('resize', updateVtFill);
updateVtFill();

// ---------- FAQ — only one open at a time ----------
document.querySelectorAll('.faq-item').forEach(item => {
  item.addEventListener('toggle', () => {
    if (item.open) {
      document.querySelectorAll('.faq-item').forEach(other => {
        if (other !== item && other.open) other.open = false;
      });
    }
  });
});

// ---------- FORM HANDLING (contact) ----------
// Field-level errors (aria-invalid + aria-describedby), attribution + time-to-submit
// sent to /api/lead. generate_lead fires on /thank-you, only after the server
// confirmed the lead with a lead_id.
const form = document.getElementById('leadForm');
const status = document.getElementById('formStatus');
const formStart = performance.now();

function setFieldError(input, msg) {
  if (!input) return;
  const errId = input.id + '-error';
  let err = document.getElementById(errId);
  if (!err) {
    err = document.createElement('p');
    err.id = errId;
    err.className = 'field-error';
    input.insertAdjacentElement('afterend', err);
  }
  err.textContent = msg || '';
  if (msg) {
    input.setAttribute('aria-invalid', 'true');
    const ids = new Set((input.getAttribute('aria-describedby') || '').split(' ').filter(Boolean));
    ids.add(errId);
    input.setAttribute('aria-describedby', [...ids].join(' '));
  } else {
    input.removeAttribute('aria-invalid');
  }
}

const PHONE_RE = /^(0\d{8,9}|\+?\d{9,15})$/;
function validateLeadForm() {
  const errors = [];
  const name = form.elements.name;
  const phone = form.elements.phone;
  const email = form.elements.email;
  const nameV = name.value.trim();
  const phoneV = phone.value.replace(/[\s\-().]/g, '');
  const emailV = email ? email.value.trim() : '';
  setFieldError(name, nameV.length < 2 ? 'נא להזין שם מלא' : '');
  if (nameV.length < 2) errors.push(name);
  setFieldError(phone, !PHONE_RE.test(phoneV) ? 'נא להזין טלפון תקין, לדוגמה 050-0000000' : '');
  if (!PHONE_RE.test(phoneV)) errors.push(phone);
  if (email) {
    const bad = emailV && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailV);
    setFieldError(email, bad ? 'כתובת המייל לא תקינה' : '');
    if (bad) errors.push(email);
  }
  return errors;
}

if (form) {
  ['name', 'phone', 'email'].forEach((n) => {
    const el = form.elements[n];
    if (el) el.addEventListener('blur', () => { if (el.getAttribute('aria-invalid') === 'true') validateLeadForm(); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.className = 'form-status';
    status.textContent = '';

    const errors = validateLeadForm();
    if (errors.length) {
      status.classList.add('err');
      status.textContent = 'יש לתקן את השדות המסומנים.';
      errors[0].focus();
      return;
    }

    const btn = form.querySelector('button[type="submit"]');
    const original = btn.textContent;
    btn.textContent = 'שולח...';
    btn.disabled = true;

    const fd = new FormData(form);
    fd.set('_elapsed', String(Math.round(performance.now() - formStart)));
    fd.set('page', location.pathname);
    if (window.NinjaAttribution) window.NinjaAttribution.attach(fd);

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: fd,
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        if (data.lead_id) {
          try {
            sessionStorage.setItem('ninja_pending_lead', JSON.stringify({
              lead_id: data.lead_id,
              form_id: 'contact',
              lead_topic: (form.elements.topic && form.elements.topic.value) || '',
              page: location.pathname,
            }));
          } catch {}
        }
        status.classList.add('ok');
        status.textContent = 'קיבלנו! מעבירים אתכם...';
        form.reset();
        window.location.href = '/thank-you';
        return;
      }
      status.classList.add('err');
      status.textContent = data.error === 'invalid_phone'
        ? 'הטלפון לא תקין. נסו שוב.'
        : 'השליחה נכשלה. נסו שוב או כתבו לנו ב-WhatsApp: 054-582-2451.';
    } catch (err) {
      status.classList.add('err');
      status.textContent = 'השליחה נכשלה. בדקו את החיבור לאינטרנט ונסו שוב.';
    } finally {
      btn.textContent = original;
      btn.disabled = false;
    }
  });
}

// ---------- SMOOTH SCROLL ----------
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', (e) => {
    const id = a.getAttribute('href');
    if (id.length > 1) {
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        const top = target.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top, behavior: REDUCED_MOTION ? 'auto' : 'smooth' });
      }
    }
  });
});

// ============================================================
// NINJA SPLIT EFFECT — click a heading, it slices in 2 halves
// ============================================================
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  function splitHeading(e) {
    const el = e.currentTarget;
    if (el.classList.contains('ninja-cutting')) return;

    e.preventDefault();
    e.stopPropagation();
    el.classList.add('ninja-cutting');

    // Make container positioned for absolute children
    const cs = getComputedStyle(el);
    if (cs.position === 'static') el.style.position = 'relative';

    // Cards (multi-element + background) need a different cloning strategy
    const isCard = el.classList.contains('metric-card') || el.hasAttribute('data-ninja-cut-card');

    let top, bot;
    const line = document.createElement('span');
    line.className = 'ninja-slice-line';

    if (isCard) {
      // Deep-clone the whole card so background, layout & sparklines are preserved
      top = el.cloneNode(true);
      bot = el.cloneNode(true);
      top.className = 'ninja-card-clone ninja-card-clone-top';
      bot.className = 'ninja-card-clone ninja-card-clone-bot';
      // Remove any leftover nested clone artefacts
      top.querySelectorAll('.ninja-card-clone, .ninja-half, .ninja-slice-line').forEach(n => n.remove());
      bot.querySelectorAll('.ninja-card-clone, .ninja-half, .ninja-slice-line').forEach(n => n.remove());
    } else {
      const inner = el.innerHTML;
      top = document.createElement('span');
      bot = document.createElement('span');
      top.className = 'ninja-half ninja-half-top';
      bot.className = 'ninja-half ninja-half-bot';
      top.innerHTML = inner;
      bot.innerHTML = inner;
    }

    el.appendChild(top);
    el.appendChild(bot);
    el.appendChild(line);

    // Hide original content but keep dimensions
    el.classList.add('ninja-hide-text');

    setTimeout(() => {
      top.remove();
      bot.remove();
      line.remove();
      el.classList.remove('ninja-cutting', 'ninja-hide-text');
    }, 700);
  }

  function bind() {
    const selector = '.page-hero h1, .section-head h2, .hero-title, .metric-card, [data-ninja-cut]';
    document.querySelectorAll(selector).forEach(el => {
      if (el.dataset.ninjaBound) return;
      el.dataset.ninjaBound = '1';
      el.style.cursor = 'pointer';
      el.addEventListener('click', splitHeading);
    });
  }

  bind();
})();

// ============================================================
// KATANA SECTION DIVIDERS — draws once when section enters view
// ============================================================
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  const skip = ['hero', 'strip'];

  // Opt-in only ([data-katana]): a signature used twice a page stays a
  // signature; before every section it became wallpaper.
  document.querySelectorAll('main section[data-katana]').forEach((sec) => {
    if (sec.id && skip.includes(sec.id)) return;

    // Ensure section is positioned (so absolute child anchors correctly)
    const cs = getComputedStyle(sec);
    if (cs.position === 'static') sec.style.position = 'relative';

    // Insert real div at top of section (NOT a pseudo-element — avoids conflicts)
    const line = document.createElement('div');
    line.className = 'katana-line';
    sec.insertBefore(line, sec.firstChild);
  });

  const katanaIO = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('slashed');
        katanaIO.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5, rootMargin: '-80px 0px -20% 0px' });

  document.querySelectorAll('.katana-line').forEach(l => katanaIO.observe(l));
})();

// ============================================================
// SHURIKEN STORM EASTER EGG — click logo 5x
// ============================================================
(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;

  const logo = document.querySelector('.nav .logo');
  if (!logo) return;

  // === Persist click count across page navigations via sessionStorage ===
  const KEY = 'ninjaLogoClicks';
  const TIMEKEY = 'ninjaLogoLastClick';
  const TRIGGER = 'ninjaTriggerStorm';
  const WINDOW_MS = 1500;

  // Check if storm should fire on this page load
  if (sessionStorage.getItem(TRIGGER) === '1') {
    sessionStorage.removeItem(TRIGGER);
    setTimeout(() => triggerShurikenStorm(), 250);
  }

  // ========== Quiet hint ==========
  // No popup. Once per session, after 20s on a page (desktop only), the logo
  // mark catches one gold glint. Whoever clicks it finds the rest.
  const HINT_SHOWN = 'ninjaHintShown';
  if (window.matchMedia('(pointer: fine)').matches && window.innerWidth > 900 && sessionStorage.getItem(HINT_SHOWN) !== '1') {
    setTimeout(() => {
      if (document.hidden) return;
      sessionStorage.setItem(HINT_SHOWN, '1');
      logo.classList.add('logo-glint');
      setTimeout(() => logo.classList.remove('logo-glint'), 1600);
    }, 20000);
  }

  logo.addEventListener('click', () => {
    const now = Date.now();
    const last = parseInt(sessionStorage.getItem(TIMEKEY) || '0', 10);
    let count = parseInt(sessionStorage.getItem(KEY) || '0', 10);

    // If too long since last click, reset
    if (now - last > WINDOW_MS) count = 0;
    count++;

    sessionStorage.setItem(KEY, String(count));
    sessionStorage.setItem(TIMEKEY, String(now));

    if (count >= 5) {
      sessionStorage.setItem(TRIGGER, '1');
      sessionStorage.setItem(KEY, '0');
    }
    // Don't preventDefault — let navigation happen normally.
    // The storm will fire on the next page load if triggered.
  });

  const SHURIKEN_SVG = `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">
    <defs>
      <linearGradient id="es-r" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0" stop-color="#ff2a3c"/>
        <stop offset="1" stop-color="#8b0000"/>
      </linearGradient>
    </defs>
    <path d="M32 4 L38 26 L60 32 L38 38 L32 60 L26 38 L4 32 L26 26 Z" fill="url(#es-r)" stroke="#ffd166" stroke-width="2"/>
    <circle cx="32" cy="32" r="4" fill="#0a0a0a" stroke="#ffd166" stroke-width="1"/>
  </svg>`;

  function triggerShurikenStorm() {
    // Vignette
    const vignette = document.createElement('div');
    vignette.className = 'shuriken-vignette';
    document.body.appendChild(vignette);
    setTimeout(() => vignette.remove(), 2500);

    // Toast
    const toast = document.createElement('div');
    toast.className = 'ninja-toast';
    toast.textContent = 'מצב נינג׳ה הופעל';
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 2500);

    // 35 flying shurikens
    for (let i = 0; i < 35; i++) {
      setTimeout(() => spawnFlyingShuriken(), i * 25);
    }

    // Console message for the curious
    console.log('%cNINJA MODE: מצאת את הסוד.',
      'background: #ff2a3c; color: #ffd166; font-weight: 900; padding: 8px 16px; border-radius: 6px; font-size: 14px;');
  }

  function spawnFlyingShuriken() {
    const s = document.createElement('div');
    s.className = 'flying-shuriken-projectile';
    s.innerHTML = SHURIKEN_SVG;

    const fromLeft = Math.random() > 0.5;
    const startY = Math.random() * 90;
    const endY = Math.random() * 90;
    const size = 24 + Math.random() * 28;
    const dur = 900 + Math.random() * 700;
    const spins = (Math.random() > 0.5 ? 1 : -1) * (3 + Math.random() * 4);

    s.style.width = size + 'px';
    s.style.height = size + 'px';
    s.style.top = startY + 'vh';
    s.style[fromLeft ? 'left' : 'right'] = '-15%';

    document.body.appendChild(s);

    s.animate(
      [
        { transform: `translate(0, 0) rotate(0deg)`, opacity: 1 },
        { transform: `translate(${fromLeft ? '120vw' : '-120vw'}, ${endY - startY}vh) rotate(${spins * 360}deg)`, opacity: 0.85 }
      ],
      { duration: dur, easing: 'cubic-bezier(.4,0,.65,1)', fill: 'forwards' }
    );

    setTimeout(() => s.remove(), dur + 100);
  }
})();

// ============================================================
// SHURIKEN TARGET GAME
// ============================================================
(function shurikenGame() {
  const arena = document.getElementById('gameArena');
  if (!arena) return;

  const hudHits = document.getElementById('hudHits');
  const hudAcc = document.getElementById('hudAcc');
  const hudBest = document.getElementById('hudBest');
  const hint = document.getElementById('gameHint');
  const reset = document.getElementById('hudReset');
  const targets = [...arena.querySelectorAll('.target')];

  const SHURIKEN_HTML = `<svg viewBox="0 0 64 64" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="gtsh" x1="0" x2="1" y1="0" y2="1">
      <stop offset="0" stop-color="#ff2a3c"/><stop offset="1" stop-color="#8b0000"/>
    </linearGradient></defs>
    <path d="M32 4 L38 26 L60 32 L38 38 L32 60 L26 38 L4 32 L26 26 Z" fill="url(#gtsh)" stroke="#ffd166" stroke-width="2.5"/>
    <circle cx="32" cy="32" r="5" fill="#0a0a0a" stroke="#ffd166" stroke-width="1.5"/>
    <circle cx="32" cy="32" r="2" fill="#ffd166"/>
  </svg>`;

  let hits = 0, misses = 0, best = 0, gameOver = false;
  try { best = parseInt(localStorage.getItem('ninjaGameBest') || '0', 10) || 0; } catch {}
  hudBest.textContent = best;

  const TARGET_SIZE = () => parseFloat(getComputedStyle(targets[0]).width) || 96;

  function placeTarget(t, all) {
    const r = arena.getBoundingClientRect();
    const sz = TARGET_SIZE();
    const padTop = 70, padBottom = 60, padSides = 24;
    const maxX = Math.max(40, r.width - sz - padSides * 2);
    const maxY = Math.max(40, r.height - sz - padTop - padBottom);
    let x, y, ok = false, attempts = 0;
    while (!ok && attempts++ < 40) {
      x = padSides + Math.random() * maxX;
      y = padTop + Math.random() * maxY;
      ok = true;
      for (const o of all) {
        if (o === t) continue;
        const ox = parseFloat(o.style.left) || 0;
        const oy = parseFloat(o.style.top) || 0;
        if (Math.abs(ox - x) < sz * 1.15 && Math.abs(oy - y) < sz * 1.15) { ok = false; break; }
      }
    }
    t.style.left = x + 'px';
    t.style.top = y + 'px';
  }

  function placeAll() { targets.forEach(t => placeTarget(t, targets)); }

  // Stagger float timing per target so motion looks organic
  targets.forEach(t => {
    t.style.animationDuration = (5.5 + Math.random() * 3.5).toFixed(2) + 's';
    t.style.animationDelay = (-Math.random() * 5).toFixed(2) + 's';
  });

  // Lazy place — wait until arena has size. Inside a closed <details>
  // (homepage easter egg) wait for it to open instead of polling every frame.
  const gameBox = arena.closest('details');
  function tryPlace() {
    if (gameBox && !gameBox.open) return; // placed when the box opens
    if (arena.getBoundingClientRect().width < 100) {
      requestAnimationFrame(tryPlace);
    } else {
      placeAll();
    }
  }
  if (gameBox) gameBox.addEventListener('toggle', () => { if (gameBox.open) tryPlace(); });
  tryPlace();

  let resizeTO;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTO);
    resizeTO = setTimeout(placeAll, 180);
  });

  function updateHUD() {
    hudHits.textContent = hits;
    const total = hits + misses;
    hudAcc.textContent = total ? Math.round(hits / total * 100) + '%' : '—';
    if (hits > best) {
      best = hits;
      hudBest.textContent = best;
      try { localStorage.setItem('ninjaGameBest', best); } catch {}
    }
  }

  function spawnShuriken(x, y) {
    const sh = document.createElement('div');
    sh.className = 'thrown-shuriken';
    sh.innerHTML = SHURIKEN_HTML;
    sh.style.left = x + 'px';
    sh.style.top = y + 'px';
    arena.appendChild(sh);
    setTimeout(() => sh.remove(), 520);
  }

  function spawnSparks(x, y) {
    const N = 14;
    for (let i = 0; i < N; i++) {
      const s = document.createElement('div');
      s.className = 'spark';
      s.style.left = x + 'px';
      s.style.top = y + 'px';
      arena.appendChild(s);
      const a = (i / N) * Math.PI * 2 + Math.random() * 0.5;
      const d = 55 + Math.random() * 55;
      const dx = Math.cos(a) * d;
      const dy = Math.sin(a) * d;
      s.animate(
        [
          { transform: 'translate(0,0) scale(1)', opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px) scale(0.2)`, opacity: 0 }
        ],
        { duration: 600 + Math.random() * 250, easing: 'cubic-bezier(.4,.4,.7,1)', fill: 'forwards' }
      );
      setTimeout(() => s.remove(), 900);
    }
  }

  function spawnKpiFly(x, y, text) {
    const k = document.createElement('div');
    k.className = 'kpi-fly';
    k.textContent = text;
    k.style.left = x + 'px';
    k.style.top = y + 'px';
    arena.appendChild(k);
    setTimeout(() => k.remove(), 1200);
  }

  function showVictory() {
    if (arena.querySelector('.victory-banner')) return;
    const banner = document.createElement('div');
    banner.className = 'victory-banner';
    banner.innerHTML = `
      <h3>חמש פגיעות. דיוק מלא.</h3>
      <p>כל מטרה כאן היא מספר אמיתי מקייס שלנו.<br>רוצים לראות איך זה נראה אצלכם?</p>
      <a href="/contact" class="btn btn-primary" data-cursor="link">לתיאום פגישה</a>
    `;
    arena.appendChild(banner);
    if (arena.contains(document.activeElement) || document.activeElement === document.body) {
      const cta = banner.querySelector('a');
      if (cta) cta.focus();
    }
  }

  function rearm(t) {
    setTimeout(() => {
      t.classList.remove('hit');
      t.style.opacity = '';
      t.style.filter = '';
      placeTarget(t, targets);
    }, 750);
  }

  // One code path for mouse, touch and keyboard throws.
  function throwAt(x, y, t) {
    if (gameOver) return;
    const r = arena.getBoundingClientRect();
    if (!REDUCED_MOTION) spawnShuriken(x, y);
    if (hint) hint.classList.add('hidden');

    if (t && !t.classList.contains('hit')) {
      hits++;
      t.classList.add('hit');
      const tr = t.getBoundingClientRect();
      const cx = (tr.left + tr.width / 2) - r.left;
      const cy = (tr.top + tr.height / 2) - r.top;
      if (!REDUCED_MOTION) setTimeout(() => spawnSparks(cx, cy), 220);
      spawnKpiFly(cx, cy, t.dataset.value || '');
      updateHUD();
      if (hits >= 5) {
        gameOver = true;
        setTimeout(showVictory, REDUCED_MOTION ? 0 : 600);
      } else {
        // Keep keyboard focus inside the game: move to the next live target.
        if (document.activeElement === t) {
          const next = targets.find(o => o !== t && !o.classList.contains('hit'));
          if (next) next.focus();
        }
        rearm(t);
      }
    } else if (!t) {
      misses++;
      updateHUD();
    }
  }

  arena.addEventListener('click', (e) => {
    if (e.target.closest('.game-hud')) return;
    if (e.target.closest('.victory-banner')) return;
    const r = arena.getBoundingClientRect();
    throwAt(e.clientX - r.left, e.clientY - r.top, e.target.closest('.target'));
  });

  reset.addEventListener('click', (e) => {
    e.stopPropagation();
    hits = 0;
    misses = 0;
    gameOver = false;
    arena.querySelector('.victory-banner')?.remove();
    targets.forEach(t => {
      t.classList.remove('hit');
      t.style.opacity = '';
      t.style.filter = '';
    });
    placeAll();
    if (hint) hint.classList.remove('hidden');
    updateHUD();
  });

  // Keyboard: Tab between targets, Enter/Space throws at the focused one.
  targets.forEach(t => {
    t.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const r = arena.getBoundingClientRect();
        const tr = t.getBoundingClientRect();
        throwAt(tr.left + tr.width / 2 - r.left, tr.top + tr.height / 2 - r.top, t);
      }
    });
  });
})();
