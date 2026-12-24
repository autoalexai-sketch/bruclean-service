// Anonimowe liczniki: bez cookies, bez localStorage, bez identyfikatora osoby.
// Wysyłamy: rodzaj zdarzenia, ścieżkę strony, domenę źródła wejścia, telefon/komputer.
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
})();
