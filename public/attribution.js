// ============================================================
// NINJA DIGITAL: attribution capture (first + last touch, 90 days)
// Stores utm_*, click IDs, landing page and referrer in localStorage and
// exposes window.NinjaAttribution.get() so forms can send it with the lead.
// First-party only, never sent anywhere except our own /api/lead and /api/brief.
// ============================================================
(function () {
  var KEY = 'ninja_attr';
  var TTL = 90 * 24 * 60 * 60 * 1000;
  var PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id',
    'gclid', 'gbraid', 'wbraid', 'fbclid', 'msclkid'];

  function read() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (!s || typeof s !== 'object') return {};
      var now = Date.now();
      if (s.first && !(now - s.first.ts < TTL)) delete s.first;
      if (s.last && !(now - s.last.ts < TTL)) delete s.last;
      return s;
    } catch (e) { return {}; }
  }
  function write(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function clip(v, n) { return String(v == null ? '' : v).slice(0, n || 300); }

  function capture() {
    var url;
    try { url = new URL(location.href); } catch (e) { return; }
    var touch = {};
    var hasParams = false;
    PARAMS.forEach(function (p) {
      var v = url.searchParams.get(p);
      if (v) { touch[p] = clip(v); hasParams = true; }
    });
    var ref = document.referrer || '';
    var external = false;
    if (ref) {
      try { external = new URL(ref).hostname.replace(/^www\./, '') !== location.hostname.replace(/^www\./, ''); }
      catch (e) { external = false; }
    }
    var s = read();
    // A new touch = campaign params in the URL, or arriving from another site.
    // Plain internal navigation never overwrites attribution.
    if (!hasParams && !external && s.first) return;
    if (!hasParams && !external && !s.first) {
      // Direct first visit: record it once so the landing page is known.
      touch.direct = '1';
    }
    touch.landing_page = clip(url.pathname + url.search, 500);
    touch.referrer = external ? clip(ref, 500) : '';
    touch.ts = Date.now();
    if (!s.first) s.first = touch;
    s.last = touch;
    write(s);
  }

  capture();

  window.NinjaAttribution = {
    get: function () {
      var s = read();
      return { first: s.first || null, last: s.last || null };
    },
    /** Appends `attribution` (JSON) to a FormData before sending. */
    attach: function (fd) {
      try { fd.set('attribution', JSON.stringify(this.get())); } catch (e) {}
      return fd;
    }
  };
})();
