/* liqni.bg only: cookie consent + Google Ads conversion tracking.
   The Google tag loads only after the visitor presses "Приемам".
   Conversions: a click on a phone number (tel:) and a click on Viber. */
(function () {
  'use strict';
  var ADS = 'AW-18642618288';
  var SEND_TO = {
    call: ADS + '/dofUCOO-s88dELCPv7lF',
    viber: ADS + '/M7yVCOa-s88dELCPv7lF'
  };
  var KEY = 'liqni-consent';
  var loaded = false;

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag('consent', 'default', {
    ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'denied'
  });

  function stored() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function store(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadTag() {
    if (loaded) return;
    loaded = true;
    gtag('consent', 'update', {
      ad_storage: 'granted', ad_user_data: 'granted', ad_personalization: 'denied', analytics_storage: 'denied'
    });
    gtag('js', new Date());
    gtag('config', ADS);
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ADS;
    document.head.appendChild(s);
  }

  // Count the click, never block or delay the call itself.
  document.addEventListener('click', function (e) {
    if (!loaded) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var href = a.getAttribute('href');
    var kind = href.indexOf('tel:') === 0 ? 'call' : href.indexOf('viber:') === 0 ? 'viber' : null;
    if (!kind) return;
    gtag('event', 'conversion', { send_to: SEND_TO[kind], value: 1.0, currency: 'EUR', transport_type: 'beacon' });
  }, true);

  var css = '' +
    '.cookie-banner{position:fixed;z-index:950;left:16px;bottom:16px;max-width:420px;padding:20px 22px;' +
    'background:#15120E;color:#F2ECE1;border:1px solid rgba(201,164,92,.5);border-radius:14px;' +
    'box-shadow:0 18px 40px -12px rgba(0,0,0,.55);font:400 .9375rem/1.55 var(--font-sans,system-ui,sans-serif)}' +
    '.cookie-banner[hidden]{display:none}' +
    '.cookie-banner h2{margin:0 0 6px;font:600 1.25rem/1.2 var(--font-serif,Georgia,serif);color:#E8CF95}' +
    '.cookie-banner p{margin:0;color:#D9D2C5}' +
    '.cookie-actions{display:flex;gap:10px;margin-top:16px}' +
    '.cookie-actions button{flex:1;min-height:46px;padding:0 16px;border-radius:999px;cursor:pointer;' +
    'font:700 .9375rem/1 var(--font-sans,system-ui,sans-serif)}' +
    '.cookie-accept{border:0;background:var(--gold-gradient,#C9A45C);color:#14110D}' +
    '.cookie-decline{border:1px solid rgba(232,207,149,.7);background:transparent;color:#F2ECE1}' +
    '.cookie-actions button:focus-visible{outline:2px solid #E8CF95;outline-offset:3px}' +
    '.cookie-settings{padding:0;border:0;background:none;color:inherit;font:inherit;text-decoration:underline;cursor:pointer}' +
    '@media (max-width:1024px){.cookie-banner{left:12px;right:12px;max-width:none;' +
    'bottom:calc(86px + env(safe-area-inset-bottom));padding:16px 18px}}' +
    '@media print{.cookie-banner{display:none!important}}';

  var banner;
  function build() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    banner = document.createElement('section');
    banner.className = 'cookie-banner';
    banner.setAttribute('role', 'dialog');
    banner.setAttribute('aria-labelledby', 'cookie-title');
    banner.hidden = true;
    banner.innerHTML =
      '<h2 id="cookie-title">Бисквитки</h2>' +
      '<p>С Ваше съгласие използваме бисквитки на Google Ads, за да разберем кои реклами водят до обаждания. ' +
      'Без съгласие не ги зареждаме, а сайтът работи по същия начин.</p>' +
      '<div class="cookie-actions">' +
      '<button type="button" class="cookie-decline">Отказвам</button>' +
      '<button type="button" class="cookie-accept">Приемам</button></div>';
    document.body.appendChild(banner);
    banner.querySelector('.cookie-accept').addEventListener('click', function () { store('granted'); banner.hidden = true; loadTag(); });
    banner.querySelector('.cookie-decline').addEventListener('click', function () {
      var was = stored();
      store('denied');
      banner.hidden = true;
      if (was === 'granted') location.reload(); // stop the tag that is already running
    });

    var bottom = document.querySelector('.footer-bottom');
    if (bottom) {
      var p = document.createElement('p');
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cookie-settings';
      btn.textContent = 'Настройки за бисквитки';
      btn.addEventListener('click', function () { banner.hidden = false; banner.querySelector('.cookie-accept').focus(); });
      p.appendChild(btn);
      bottom.appendChild(p);
    }
  }

  function start() {
    build();
    var v = stored();
    if (v === 'granted') loadTag();
    else if (v !== 'denied') banner.hidden = false;
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
