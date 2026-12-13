(() => {
  'use strict';

  const settings = document.querySelector('[data-cookie-settings]');
  if (!settings || settings.dataset.initialized) return;
  settings.dataset.initialized = 'true';

  // v2: v1 was collected while analytics was disabled, so it cannot authorise GA4 (fresh consent required).
  const key = 'bruclean_consent_v2';
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  // Only GA4 (owner's own property) is active, and only after analytics consent. Approved 13.12.2026.
  const integrations = Object.freeze({ gtm: false, ga4: true, googleTag: false, googleAds: false, metaPixel: false });
  const measurementId = 'G-51PNVH2740';
  const disableFlag = 'ga-disable-' + measurementId;

  function validPreference(value) {
    if (value?.version !== 2 || typeof value.analytics !== 'boolean' ||
        typeof value.marketing !== 'boolean' || typeof value.updatedAt !== 'string') return false;
    const timestamp = new Date(value.updatedAt);
    const age = Date.now() - timestamp.getTime();
    return age >= 0 && age < lifetime && timestamp.toISOString() === value.updatedAt;
  }

  function readPreference() {
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return null;
      let value;
      try {
        value = JSON.parse(raw);
      } catch {
        // A corrupt value is handled like an expired one.
      }
      if (validPreference(value)) return value;
      localStorage.removeItem(key);
    } catch {
      // Unavailable storage is treated like a new visit.
    }
    return null;
  }

  let preference = readPreference();
  function consentMode() {
    return Object.freeze({
      analytics_storage: validPreference(preference) && preference.analytics ? 'granted' : 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
  }

  Object.defineProperty(window, 'brucleanConsent', {
    value: Object.freeze({ integrations, getConsentMode: consentMode }),
  });

  // GA4 loads only after analytics consent. Revoking sets the official disable flag, so no further hits.
  let analyticsLoaded = false;
  function analyticsAllowed() {
    const allowed = validPreference(preference) && preference.analytics;
    return allowed;
  }
  function applyAnalytics() {
    const allowed = validPreference(preference) && preference.analytics;
    window[disableFlag] = !allowed;
    if (!allowed) {
      if (analyticsLoaded) window.gtag('consent', 'update', { analytics_storage: 'denied' });
      return;
    }
    if (analyticsLoaded) {
      window.gtag('consent', 'update', { analytics_storage: 'granted' });
      return;
    }
    analyticsLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent', 'default', consentMode());
    window.gtag('js', new Date());
    // GA4 reads the address bar, so only utm_source/medium/campaign stay in it; other parameters
    // (click IDs, anything a visitor pasted) are removed before the tag loads. The referrer is sent as an origin.
    const kept = [...new URLSearchParams(location.search)].filter(([name]) => /^utm_(?:source|medium|campaign)$/.test(name));
    const query = new URLSearchParams(kept).toString();
    const clean = location.pathname + (query ? '?' + query : '') + location.hash;
    if (clean !== location.pathname + location.search + location.hash) history.replaceState(history.state, '', clean);
    let referrer = '';
    try { referrer = document.referrer ? new URL(document.referrer).origin + '/' : ''; } catch { referrer = ''; }
    window.gtag('set', { page_referrer: referrer });
    window.gtag('config', measurementId, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtag/js?id=' + measurementId;
    document.head.append(script);
  }

  // Events carry no personal data: no names, phone numbers or form content.
  function track(name) {
    if (!analyticsAllowed()) {
      window[disableFlag] = true;
      return;
    }
    if (analyticsLoaded && !window[disableFlag]) window.gtag('event', name);
  }
  document.addEventListener('click', event => {
    const link = event.target.closest?.('a[href]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (href.startsWith('tel:')) track('click_phone');
    else if (/^https:\/\/(?:wa\.me|api\.whatsapp\.com)\//.test(href)) track('click_whatsapp');
  });
  window.addEventListener('bruclean:lead', () => track('generate_lead'));

  function clearLegacyTracking() {
    for (const storageName of ['localStorage', 'sessionStorage']) {
      try {
        window[storageName].removeItem('bruclean_cookie_consent');
        window[storageName].removeItem('bruclean_consent_v1');
      } catch {
        // Browsing and the in-page controls remain available without storage.
      }
    }
    const analyticsCookie = /^(?:_ga(?:_[A-Z0-9]+)?|_gid|_gat(?:_[\w-]+)?)$/i;
    const marketingCookie = /^(?:_gac_[\w-]+|_gcl_[\w-]+|_fbp|_fbc)$/i;
    const keepAnalytics = analyticsAllowed();
    const optionalCookie = { test: name => marketingCookie.test(name) || (!keepAnalytics && analyticsCookie.test(name)) };
    const paths = new Set(['/']);
    let path = '';
    for (const segment of location.pathname.split('/').filter(Boolean)) {
      if (!/^[\w.-]+$/.test(segment)) break;
      path += '/' + segment;
      paths.add(path);
      paths.add(path + '/');
    }
    try {
      for (const entry of document.cookie.split(';')) {
        const name = entry.split('=', 1)[0].trim();
        if (!optionalCookie.test(name)) continue;
        for (const path of paths) {
          const expired = name + '=; Max-Age=0; Path=' + path;
          document.cookie = expired;
          if (location.hostname === 'brucleanservice.pl') {
            document.cookie = expired + '; Domain=brucleanservice.pl';
          }
        }
      }
    } catch {
      // Cookies restricted by the browser or HttpOnly remain outside this module's control.
    }
  }

  const banner = document.createElement('section');
  banner.className = 'privacy-banner';
  banner.hidden = Boolean(preference);
  banner.setAttribute('aria-labelledby', 'privacy-banner-title');
  banner.innerHTML = `
    <h2 id="privacy-banner-title">Ustawienia prywatności</h2>
    <p>Niezbędne technologie umożliwiają działanie strony. Analityka (Google Analytics 4) działa tylko po Twojej zgodzie, marketing jest wyłączony. Preferencje możesz zmienić w dowolnym momencie w stopce.</p>
    <div class="privacy-actions">
      <button type="button" data-choice="all">Zaakceptuj wszystkie</button>
      <button type="button" data-choice="none">Odrzuć opcjonalne</button>
      <button type="button" data-choice="open">Ustawienia cookies</button>
      <button type="button" data-choice="dismiss">Zamknij bez zapisu</button>
    </div>`;

  const dialog = document.createElement('dialog');
  dialog.className = 'privacy-dialog';
  dialog.setAttribute('aria-labelledby', 'privacy-settings-title');
  dialog.setAttribute('aria-describedby', 'privacy-settings-summary');
  dialog.innerHTML = `
    <h2 id="privacy-settings-title">Ustawienia prywatności</h2>
    <p id="privacy-settings-summary">Zgoda dotyczy wybranych kategorii. Zgoda analityczna włącza Google Analytics 4 bez sygnałów reklamowych. Integracje marketingowe pozostają wyłączone.</p>
    <fieldset>
      <legend>Kategorie</legend>
      <p><strong>Niezbędne</strong> — zawsze dostępne, w tym zapis preferencji, formularz i czat.</p>
      <label><input type="checkbox" name="analytics"> Analityczne</label>
      <p>Google Analytics 4: statystyki odwiedzin oraz zdarzenia wysłania formularza i kliknięcia telefonu lub WhatsApp, bez danych z formularza.</p>
      <label><input type="checkbox" name="marketing"> Marketingowe</label>
      <p>Opcjonalny pomiar reklam po sprawdzeniu i odrębnym uruchomieniu integracji.</p>
    </fieldset>
    <p>Preferencje zapisujemy w tej przeglądarce na 180 dni. Jeśli zapis jest niedostępny, wybór obowiązuje na tej stronie do jej zamknięcia lub odświeżenia.</p>
    <div class="privacy-actions">
      <button type="button" data-choice="all">Zaakceptuj wszystkie</button>
      <button type="button" data-choice="none">Odrzuć opcjonalne</button>
      <button type="button" data-choice="save">Zapisz ustawienia</button>
      <button type="button" data-choice="dismiss">Zamknij bez zapisu</button>
    </div>`;

  const main = document.querySelector('main') ?? document.body;
  main.prepend(banner);
  document.body.append(dialog);
  settings.hidden = false;
  const analytics = dialog.querySelector('[name="analytics"]');
  const marketing = dialog.querySelector('[name="marketing"]');
  function showPreferences() {
    const current = validPreference(preference) ? preference : null;
    analytics.checked = current?.analytics ?? false;
    marketing.checked = current?.marketing ?? false;
  }

  function hideBanner(origin) {
    banner.hidden = true;
    if (origin && !banner.contains(origin)) return;
    const target = main.querySelector('h1') ?? main;
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  }

  let dialogOpener;
  function save(allowAnalytics, allowMarketing, origin) {
    preference = {
      version: 2, analytics: allowAnalytics, marketing: allowMarketing,
      updatedAt: new Date().toISOString(),
    };
    try {
      localStorage.setItem(key, JSON.stringify(preference));
    } catch {
      // Keep the explicit selection in memory only.
    }
    clearLegacyTracking();
    applyAnalytics();
    if (dialog.open) dialog.close();
    hideBanner(origin);
  }

  function openSettings(event) {
    if (dialog.open) return;
    dialogOpener = event.target.closest('button');
    showPreferences();
    dialog.showModal();
    analytics.focus();
  }

  function handleChoice(event) {
    const choice = event.target.closest('button')?.dataset.choice;
    switch (choice) {
      case 'all': save(true, true, dialog.open ? dialogOpener : event.target); break;
      case 'none': save(false, false, dialog.open ? dialogOpener : event.target); break;
      case 'save': save(analytics.checked, marketing.checked, dialogOpener); break;
      case 'open': openSettings(event); break;
      case 'dismiss':
        if (dialog.open) dialog.close();
        else hideBanner(event.target);
        break;
    }
  }

  banner.addEventListener('click', handleChoice);
  dialog.addEventListener('click', handleChoice);
  settings.addEventListener('click', openSettings);
  window.addEventListener('storage', event => {
    if (event.key !== key && event.key !== null) return;
    preference = readPreference();
    banner.hidden = Boolean(preference);
    if (dialog.open) showPreferences();
    clearLegacyTracking();
    applyAnalytics();
  });
  clearLegacyTracking();
  applyAnalytics();
})();
