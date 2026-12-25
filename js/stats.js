// Anonimowe liczniki: bez cookies, bez localStorage, bez identyfikatora osoby.
// Wysyłamy: rodzaj zdarzenia, ścieżkę strony, domenę źródła wejścia, telefon/komputer, nazwę obejrzanej części strony.
// Treści formularza nie czytamy ani nie wysyłamy.
(() => {
  'use strict';
  if (location.hostname !== 'brucleanservice.pl' || navigator.webdriver ||
      navigator.globalPrivacyControl || navigator.doNotTrack === '1') return;
  const send = (t, extra) => fetch('https://bruclean-stats.autoalexai.workers.dev/e', {
    method: 'POST', keepalive: true, credentials: 'omit', referrerPolicy: 'no-referrer',
    headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ t, p: location.pathname, d: matchMedia('(max-width: 767px)').matches ? 'm' : 'd', ...extra }),
  }).catch(() => {}); // Statystyka nigdy nie może przeszkodzić klientowi.

  let from = '';
  try { from = new URL(document.referrer).hostname; } catch { /* wejście bezpośrednie */ }
  const navigation = performance.getEntriesByType('navigation')[0]?.type;
  send('view');
  if (from !== location.hostname && navigation !== 'reload' && navigation !== 'back_forward') send('visit', { r: from });

  document.addEventListener('click', event => {
    const target = event.target.closest?.('a[href], #bc-widget-btn');
    if (!target) return;
    const href = target.getAttribute('href') || '';
    if (target.id === 'bc-widget-btn') send('chat_open');
    else if (href.startsWith('tel:')) send('tel');
    else if (href.startsWith('mailto:')) send('email');
    else if (href.startsWith('https://wa.me/')) send('whatsapp');
  }, true);
  document.addEventListener('bruclean:lead-sent', () => send('form_sent'));

  // Część strony liczymy raz na otwarcie, gdy jej nagłówek był widoczny co najmniej sekundę.
  const parts = [
    ['opinie', /opini/i],
    ['pytania', /^najcz(ęstsze|ęściej)/i],
    ['cena', /^(ile kosztuj|wycena indywidualna)/i],
    ['zdjecia', /^(realizacj[ae](?! klient)|efekty prac|zdjęcia|przykładowe zdjęcia|zobacz realizacje)/i],
    ['zakres', /^(zakres (prac|usług)|zobacz nasze usługi|mycie, czyszczenie i impregnacja)/i],
    ['przebieg', /^(jak przebiega zlecenie|jak pracujemy)/i],
    ['obszar', /^(gdzie (pracujemy|dojeżdżamy)|obszar działania)/i],
  ];
  const watched = new Map();
  const form = document.querySelector('#contact-form');
  if (form) watched.set(form, () => send('form_seen'));
  const seen = new Set();
  for (const heading of document.querySelectorAll('main h2, section h2')) {
    if (heading.closest('a') || heading.querySelector('a')) continue; // odnośnik do innej strony
    const text = heading.textContent.trim();
    const key = parts.find(([, words]) => words.test(text))?.[0];
    if (key) watched.set(heading, () => { if (!seen.has(key)) { seen.add(key); send('section', { s: key }); } });
  }
  if (watched.size && 'IntersectionObserver' in window) {
    const timers = new Map();
    const observer = new IntersectionObserver(entries => entries.forEach(({ target, isIntersecting }) => {
      clearTimeout(timers.get(target));
      if (isIntersecting) timers.set(target, setTimeout(() => {
        if (document.visibilityState !== 'visible') return;
        observer.unobserve(target);
        watched.get(target)();
      }, 1000));
    }), { rootMargin: '0px 0px -15% 0px' });
    watched.forEach((_, element) => observer.observe(element));
  }
  form?.addEventListener('input', () => send('form_start'), { once: true });
})();
