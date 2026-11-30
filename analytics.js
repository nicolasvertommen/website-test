(function () {
  const GA_ID = 'G-M1K8YC77KC';
  const KEY = 'nero_analytics';

  // Umami: cookieless bezoekersteller, draait voor iedereen.
  // Waarden uit Umami Cloud (EU-regio), website "Nero Charge".
  const UMAMI_SRC = 'https://cloud.umami.is/script.js';
  const UMAMI_WEBSITE_ID = '83cbf3d3-8dfa-4e02-998c-ac8d420b07f0';

  function loadUmami() {
    if (document.querySelector('script[data-website-id]')) return;
    const s = document.createElement('script');
    s.defer = true;
    s.src = UMAMI_SRC;
    s.setAttribute('data-website-id', UMAMI_WEBSITE_ID);
    // Alleen tellen op het echte domein, niet op Netlify-previews of lokaal.
    s.setAttribute('data-domains', 'nerocharge.be,www.nerocharge.be');
    document.head.appendChild(s);
  }

  // Instantly (bezoekersidentificatie via r2.leadsy.ai): enkel na akkoord.
  function loadInstantly() {
    if (document.getElementById('vtag-ai-js')) return;
    const s = document.createElement('script');
    s.id = 'vtag-ai-js';
    s.async = true;
    s.src = 'https://r2.leadsy.ai/tag.js';
    s.setAttribute('data-pid', '1mR2xqMDkzLLijSLS');
    s.setAttribute('data-version', '062024');
    document.body.appendChild(s);
  }

  function loadConsentedTools() {
    loadGoogleAnalytics();
    loadInstantly();
  }

  function loadGoogleAnalytics() {
    if (window.gtag) return;
    const s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    document.head.appendChild(s);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA_ID);
  }

  // Stuurt elk event naar Umami (altijd) en naar GA (alleen na akkoord).
  function track(name, params) {
    if (window.umami && typeof window.umami.track === 'function') {
      window.umami.track(name, params || {});
    }
    if (window.gtag) window.gtag('event', name, params || {});
  }

  function readChoice() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function saveChoice(value) {
    try { localStorage.setItem(KEY, value); } catch (e) {}
  }

  function showBanner() {
    const banner = document.createElement('div');
    banner.className = 'cookie-banner';
    banner.innerHTML =
      '<p>We tellen bezoeken anoniem en zonder cookies. Met jouw akkoord gebruiken we ook Google Analytics, ' +
      'om te zien welke onderdelen van de site nuttig zijn, en Instantly, om te zien welke bedrijven onze site bezoeken. ' +
      '<a href="privacybeleid.html">Privacybeleid</a></p>' +
      '<div class="cookie-banner-actions">' +
      '<button type="button" class="cookie-no">Weigeren</button>' +
      '<button type="button" class="cookie-yes">Akkoord</button>' +
      '</div>';
    document.body.appendChild(banner);

    // Houd de chatknop boven de banner zolang die zichtbaar is.
    const setBannerHeight = () => {
      document.documentElement.style.setProperty('--cookie-banner-h', banner.offsetHeight + 'px');
    };
    setBannerHeight();
    document.body.classList.add('cookie-open');
    window.addEventListener('resize', setBannerHeight);
    const closeBanner = () => {
      banner.remove();
      document.body.classList.remove('cookie-open');
      window.removeEventListener('resize', setBannerHeight);
    };

    banner.querySelector('.cookie-yes').addEventListener('click', () => {
      saveChoice('yes');
      loadConsentedTools();
      closeBanner();
    });
    banner.querySelector('.cookie-no').addEventListener('click', () => {
      saveChoice('no');
      closeBanner();
    });
  }

  loadUmami();

  const choice = readChoice();
  if (choice === 'yes') loadConsentedTools();
  if (choice !== 'yes' && choice !== 'no') showBanner();

  document.addEventListener('click', (e) => {
    const gmaps = e.target.closest('.map-gmaps');
    if (gmaps) {
      track('route_google_maps', { station: gmaps.closest('.map-location').dataset.venue });
      return;
    }
    const chip = e.target.closest('.map-chip');
    if (chip) {
      track('map_filter', { category: chip.dataset.cat });
      return;
    }
    const station = e.target.closest('.map-location');
    if (station) {
      track('station_select', { station: station.dataset.venue });
      return;
    }
    const near = e.target.closest('#mapNearBtn');
    if (near) {
      track('near_me_click');
      return;
    }
    const map = e.target.closest('[data-open-map]');
    if (map) {
      track('open_station_map');
      return;
    }
    const partner = e.target.closest('[data-open-partner]');
    if (partner) {
      track('partner_open', { page: location.pathname });
      return;
    }
    if (e.target.closest('[data-next-step]')) {
      track('partner_step_1_done');
    }
  });

  document.addEventListener('submit', (e) => {
    if (e.target.id === 'partnerForm') track('partner_submit');
  });
})();
