/* ============================================
   NERO — Landing Page Interactions
   ============================================ */

document.addEventListener('DOMContentLoaded', () => {

  // ---- Scroll-triggered animations (all types) ----
  const animatedSelectors = '.fade-up, .fade-left, .fade-right, .scale-in';

  const observerOptions = {
    threshold: 0.12,
    rootMargin: '0px 0px -30px 0px'
  };

  const animObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const el = entry.target;
        // Support explicit delay via data-delay attribute
        const delay = parseInt(el.dataset.delay || '0', 10);

        // Or auto-stagger siblings
        let autoDelay = 0;
        if (!el.dataset.delay) {
          const parent = el.parentElement;
          const siblings = Array.from(parent.querySelectorAll(animatedSelectors));
          const index = siblings.indexOf(el);
          autoDelay = index * 100;
        }

        setTimeout(() => {
          el.classList.add('visible');
        }, delay || autoDelay);

        animObserver.unobserve(el);
      }
    });
  }, observerOptions);

  document.querySelectorAll(animatedSelectors).forEach(el => animObserver.observe(el));

  // Also animate section-title underlines
  const titleObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        titleObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });

  document.querySelectorAll('.section-title').forEach(el => titleObserver.observe(el));

  // ---- Scroll progress bar ----
  const scrollProgress = document.getElementById('scrollProgress');
  function updateScrollProgress() {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    scrollProgress.style.width = progress + '%';
  }

  // ---- Nav scroll state ----
  const nav = document.getElementById('nav');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (y > 40) {
      nav.classList.add('scrolled');
    } else {
      nav.classList.remove('scrolled');
    }
    updateScrollProgress();
  }, { passive: true });

  // ---- Mobile menu toggle ----
  const toggle = document.getElementById('mobileToggle');
  const navLinks = document.getElementById('navLinks');

  if (toggle) {
    toggle.addEventListener('click', () => {
      navLinks.classList.toggle('open');
      toggle.classList.toggle('active');
    });

    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        toggle.classList.remove('active');
      });
    });
  }

  // ---- Animated stat counters ----
  const statNums = document.querySelectorAll('.stat-num[data-count]');

  const countObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const target = parseInt(el.dataset.count, 10);
        animateCount(el, 0, target, 1400);
        countObserver.unobserve(el);
      }
    });
  }, { threshold: 0.5 });

  statNums.forEach(el => countObserver.observe(el));

  function animateCount(el, start, end, duration) {
    const startTime = performance.now();

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out expo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.round(start + (end - start) * eased);
      el.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    }

    requestAnimationFrame(update);
  }

  // ---- Smooth scroll for anchor links ----
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      if (anchor.hasAttribute('data-open-map') || anchor.hasAttribute('data-open-partner')) return;

      const target = document.querySelector(anchor.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });

  // ---- Hero floating particles ----
  const particleContainer = document.getElementById('heroParticles');
  if (particleContainer) {
    for (let i = 0; i < 20; i++) {
      const particle = document.createElement('div');
      particle.className = 'particle';
      particle.style.left = Math.random() * 100 + '%';
      particle.style.bottom = '-10px';
      particle.style.width = (Math.random() * 4 + 2) + 'px';
      particle.style.height = particle.style.width;
      particle.style.animationDuration = (Math.random() * 6 + 6) + 's';
      particle.style.animationDelay = (Math.random() * 8) + 's';
      particle.style.background = Math.random() > 0.5 ? 'var(--green)' : 'var(--cyan)';
      particleContainer.appendChild(particle);
    }
  }

  // ---- Parallax scroll layers ----
  const parallaxElements = [
    { selector: '.hero-glow-1', speed: 0.03 },
    { selector: '.hero-glow-2', speed: -0.04 },
    { selector: '.station-glow', speed: 0.02 },
    { selector: '.product-card-large', speed: 0.015 },
    { selector: '.render-glow', speed: 0.02 },
  ];

  function updateParallax() {
    const scrollY = window.scrollY;
    parallaxElements.forEach(({ selector, speed }) => {
      const el = document.querySelector(selector);
      if (!el) return;
      const rect = el.getBoundingClientRect();
      // Only animate if near viewport
      if (rect.top < window.innerHeight + 200 && rect.bottom > -200) {
        el.style.transform = el.style.transform.replace(/translateY\([^)]*\)/, '') || '';
        const offset = scrollY * speed;
        // Preserve existing transforms by adding parallax
        el.style.setProperty('--parallax-y', offset + 'px');
      }
    });
  }

  // Use lighter parallax via CSS custom property
  if (window.matchMedia('(min-width: 768px)').matches) {
    window.addEventListener('scroll', () => {
      requestAnimationFrame(updateParallax);
    }, { passive: true });
  }

  // ---- Hero visual parallax (enhanced) ----
  const heroVisual = document.querySelector('.hero-visual');
  const heroContent = document.querySelector('.hero-content');
  if (heroVisual && window.matchMedia('(min-width: 768px)').matches) {
    window.addEventListener('scroll', () => {
      const y = window.scrollY;
      if (y < window.innerHeight) {
        // Hero image floats up slowly
        heroVisual.style.transform = `translateY(${y * 0.06}px)`;
        // Hero content moves slightly slower for depth
        if (heroContent) {
          heroContent.style.transform = `translateY(${y * 0.03}px)`;
          heroContent.style.opacity = Math.max(0, 1 - y / (window.innerHeight * 0.8));
        }
      }
    }, { passive: true });
  }

  // ---- Tilt effect on step cards ----
  if (window.matchMedia('(min-width: 768px) and (hover: hover)').matches) {
    document.querySelectorAll('.step-card, .testimonial-card').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(600px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg) translateY(-6px)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  // ---- Mouse glow follow on CTA card ----
  const ctaCard = document.querySelector('.cta-card');
  if (ctaCard) {
    ctaCard.addEventListener('mousemove', (e) => {
      const rect = ctaCard.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const glow = ctaCard.querySelector('.cta-glow');
      if (glow) {
        glow.style.left = x + 'px';
        glow.style.top = y + 'px';
        glow.style.transform = 'translate(-50%, -50%)';
      }
    });
  }

  // ---- Magnetic hover on CTA buttons ----
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.btn-primary.btn-lg, .btn-glow').forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px) translateY(-2px)`;
      });

      btn.addEventListener('mouseleave', () => {
        btn.style.transform = '';
      });
    });
  }

  // ---- FAQ Accordion ----
  document.querySelectorAll('.faq-question').forEach(btn => {
    btn.addEventListener('click', () => {
      const item = btn.closest('.faq-item');
      const isActive = item.classList.contains('active');

      document.querySelectorAll('.faq-item.active').forEach(activeItem => {
        activeItem.classList.remove('active');
        activeItem.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
      });

      if (!isActive) {
        item.classList.add('active');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  // ---- Modals ----
  const mapModal = document.getElementById('mapModal');
  const partnerModal = document.getElementById('partnerModal');

  function openModal(modal) {
    modal.classList.add('open');
    document.body.style.overflow = 'hidden';

    // Initialize Leaflet map when map modal opens
    if (modal === mapModal) {
      document.body.classList.add('map-open');
      setTimeout(() => {
        initLeafletMap();
      }, 100);
    }
  }

  function closeModal(modal) {
    modal.classList.remove('open');
    document.body.style.overflow = '';
    if (modal === mapModal) document.body.classList.remove('map-open');
  }

  document.querySelectorAll('[data-open-map]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(mapModal);
    });
  });

  document.querySelectorAll('[data-open-partner]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal(partnerModal);
    });
  });

  // nerocharge.be/#kaart opent de stationskaart meteen (voor links, stickers en QR-codes)
  if (mapModal && location.hash === '#kaart') {
    openModal(mapModal);
  }

  document.querySelectorAll('[data-close-modal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const overlay = btn.closest('.modal-overlay');
      closeModal(overlay);
    });
  });

  document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal(overlay);
      }
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.modal-overlay.open').forEach(modal => {
        closeModal(modal);
      });
    }
  });

  // ---- Leaflet Map ----
  const venues = [
    { id: 'berlin',   name: 'Berlin Antwerp',    lat: 51.2156089, lng: 4.4023315, address: 'Kleine Markt 1, 2000 Antwerpen' },
    { id: 'tabanco',  name: 'Tabanco',            lat: 51.2126684, lng: 4.3924124, address: 'Scheldestraat 36, 2000 Antwerpen' },
{ id: 'zorro',    name: 'Bar Zorro',           lat: 51.2211635, lng: 4.4041597, address: 'Hendrik Conscienceplein 5, 2000 Antwerpen' },
    { id: 'cordobar',        name: 'Cordobar',           lat: 51.2111453, lng: 4.3964871, address: 'Volkstraat 25, 2000 Antwerpen' },
    { id: 'fidele',          name: 'Fidele',             lat: 51.2107816, lng: 4.3898720, address: 'Wapenstraat 18, 2000 Antwerpen' },
    { id: 'barduport',       name: 'Bar Du Port',        lat: 51.2302109, lng: 4.4107686, address: 'Napoleonkaai 53, 2000 Antwerpen' },
    { id: 'barbossa',        name: 'Barbossa',           lat: 51.2129986, lng: 4.4052336, address: 'Sint-Jorispoort 1, 2000 Antwerpen' },
    { id: 'boeckenberg',     name: 'Boeckenberg sportcentrum', lat: 51.1956272, lng: 4.4711031, address: 'Grensstraat 9, 2100 Antwerpen' },
    { id: 'radisson',        name: 'Radisson Blu Brugge', lat: 51.1954130, lng: 3.2205573, address: 'Frank Van Ackerpromenade 17, 8000 Brugge' },
    { id: 'revista',         name: 'Revista',            lat: 51.2095779, lng: 4.3948830, address: 'Karel Rogierstraat 47, 2000 Antwerpen' },
    { id: 'bowlingstones',   name: 'Bowlingstones Wemmel', lat: 50.8953350, lng: 4.3106674, address: 'Steenweg op Brussel 397, 1780 Wemmel' },
    { id: 'elcitadel',       name: 'El Citadel',          lat: 51.1893155, lng: 4.4867068, address: 'Verlengde Schanslaan, 2150 Antwerpen' },
    { id: 'dentros',         name: 'Den Tros',            lat: 51.2302352, lng: 4.4108699, address: 'Napoleonkaai 55, 2000 Antwerpen' },
    { id: 'leienpaleis',     name: 'Leienpaleis',         lat: 51.2119321, lng: 4.4095532, address: 'Maria-Henriëttalei 1, 2018 Antwerpen' },
    { id: 'zerolatency',     name: 'Zero Latency Antwerpen', lat: 51.2129624, lng: 4.3932639, address: 'Riemstraat 45, 2000 Antwerpen' },
    { id: 'astay',           name: 'A-Stay Hotel',        lat: 51.2143976, lng: 4.4199974, address: 'Pelikaanstraat 86, 2018 Antwerpen' },
    { id: 'meahotel',        name: 'Via Antwerp',         lat: 51.2093194, lng: 4.4301518, address: 'Plantin en Moretuslei 136, 2018 Antwerpen' },
    { id: 'theater',         name: 'Theater Elckerlyck',  lat: 51.2142602, lng: 4.4129967, address: 'Frankrijklei 85/87, 2000 Antwerpen' },
    { id: 'littlethai',      name: 'Little Thai By Sanito', lat: 51.2051699, lng: 4.3884462, address: 'Bolivarplaats 2, 2000 Antwerpen' },
    { id: 'vitrine',         name: 'Vitrine',             lat: 51.2101148, lng: 4.3969476, address: 'Marnixplaats 14, 2000 Antwerpen' },
    { id: 'cafezurich',      name: 'Cafe Zurich',         lat: 51.2105633, lng: 4.3920171, address: 'Verlatstraat 2, 2000 Antwerpen' },
    { id: 'shilling',        name: 'Brasserie Shilling',  lat: 51.2099834, lng: 4.3939946, address: 'Graaf van Egmontstraat 60, 2000 Antwerpen' },
    { id: 'barbrut',         name: 'Bar Brut',            lat: 51.2314299, lng: 4.4097197, address: 'Catharina Pepijnstraat 3, 2000 Antwerpen' },
    { id: 'cafedenengel',    name: 'Cafe den Engel',      lat: 51.2216691, lng: 4.3996378, address: 'Grote Markt 3, 2000 Antwerpen' },
    { id: 'hofvanreyen',     name: 'Hof van Reyen',       lat: 51.1701382, lng: 4.4880291, address: 'Oudebaan 37–39 / Veldkant 14, 2530 Boechout' },
    { id: 'ternesse',        name: 'Ternesse Golf',       lat: 51.2131385, lng: 4.5023951, address: 'Uilenbaan 15, 2160 Wommelgem' },
    { id: 'zerolatencygent', name: 'Zero Latency VR Gent', lat: 51.0486936, lng: 3.7329953, address: 'Zuidstationstraat 11, 9000 Gent' },
    { id: 'hobos',           name: "Hobo's Restaurant",   lat: 50.8757672, lng: 3.4458200, address: 'Wortegemseweg 51, 8790 Waregem' },
    { id: 'horta',           name: 'Grand Café Horta',    lat: 51.2164296, lng: 4.4097790, address: 'Hopland 2, 2000 Antwerpen' },
    { id: 'dragons',         name: 'Dragons Hockey',      lat: 51.2841721, lng: 4.4887745, address: 'Sportendreef 1, 2930 Brasschaat' },
    { id: 'tchauffeureke',   name: "T'chauffeureke",      lat: 51.2183923, lng: 4.3958811, address: 'Sint-Jansvliet 4, 2000 Antwerpen' },
    { id: 'athena',          name: 'Zaal Athena',         lat: 51.2205817, lng: 4.4183455, address: 'Franklin Rooseveltplaats 11, 2060 Antwerpen' },
    { id: 'capital',         name: 'Club Capital',        lat: 51.2129730, lng: 4.4141662, address: 'Rubenslei 37, 2018 Antwerpen' },
    { id: 'bonaparte',       name: 'Bonaparte',           lat: 51.2214534, lng: 4.4008222, address: 'Grote Markt 21, 2000 Antwerpen' },
    { id: 'pixels',          name: 'Pixels on stage',     lat: 51.2077992, lng: 4.4739611, address: 'Corneel Franckstraat 25, 2100 Deurne' },
    { id: 'fenikshof',       name: 'Fenikshof',           lat: 50.9344514, lng: 4.3694655, address: 'Abdijstraat 20, 1850 Grimbergen' },
    { id: 'bowlingplanet',   name: 'Bowlingplanet',       lat: 51.3005472, lng: 4.4085373, address: 'Slijkweg 5, 2180 Antwerpen' },
    { id: 'put19',           name: 'Put 19',             lat: 51.3522783, lng: 3.3046392, address: 'Sparrendreef 74, 8300 Knokke-Heist' },
    { id: 'oosthoek',        name: 'Brasserie Den Oosthoek', lat: 51.3488215, lng: 3.3278493, address: 'Oosthoekplein 25, 8300 Knokke-Heist' },
    { id: 'tvervolg',        name: '\'t Vervolg', lat: 51.2208206, lng: 4.4028663, address: 'Melkmarkt 9, 2000 Antwerpen' },
    { id: 'barbardot',       name: 'Bar Bardot', lat: 51.2189683, lng: 4.4009761, address: 'Groenplaats 3, 2000 Antwerpen' },
    { id: 'beerschot',       name: 'Olympisch Stadion (Beerschot)', lat: 51.1843338, lng: 4.3823455, address: 'Atletenstraat 80, 2020 Antwerpen' },
    { id: 'cafedeprof',      name: 'Café De Prof', lat: 51.2236347, lng: 4.4115573, address: 'Vekestraat 51, 2000 Antwerpen' },
    { id: 'destudio',        name: 'De Studio', lat: 51.2133012, lng: 4.4041822, address: 'Maarschalk Gérardstraat 4, 2000 Antwerpen' },
    { id: 'fitnessedge',     name: 'Fitness Edge', lat: 51.2249133, lng: 4.4063727, address: 'Klapdorp 70A, 2000 Antwerpen' },
    { id: 'funhouse',        name: 'Funhouse Antwerpen', lat: 51.2191285, lng: 4.3992958, address: 'Reyndersstraat 20, 2000 Antwerpen' },
    { id: 'pamela',          name: 'Pamela', lat: 51.2034330, lng: 4.3914607, address: 'Jan van Beersstraat 1, 2018 Antwerpen' },
    { id: 'thebistro',       name: 'The Bistro', lat: 51.2176358, lng: 4.4092542, address: 'Wapper 1, 2000 Antwerpen' },
    { id: 'tram3',           name: 'Tram 3', lat: 51.2198192, lng: 4.4001099, address: 'Oude Koornmarkt 38, 2000 Antwerpen' },
    { id: 'yust',            name: 'Yust Antwerp', lat: 51.1990999, lng: 4.4166240, address: 'Coveliersstraat 6, 2600 Antwerpen' },
    { id: 'vogelenzang',     name: 'De Vogelenzang', lat: 51.2405923, lng: 4.5383625, address: 'Wijnegemsteenweg 193, 2970 Schilde' },
    { id: 'roodeleeuw',      name: 'Roode Leeuw', lat: 51.2901238, lng: 4.4911998, address: 'Bredabaan 262, 2930 Brasschaat' },
    { id: 'winterdorpwijnegem', name: 'Winterdorp Wijnegem', lat: 51.2027233, lng: 4.5130526, address: 'Brieleke 18, 2160 Wommelgem' },
    { id: 'moktdamee',       name: 'Moktdamee', lat: 51.1619289, lng: 4.9911095, address: 'Markt 33, 2440 Geel' },
    { id: 'helios',          name: 'Helios Bowling', lat: 51.1811177, lng: 5.2018658, address: 'Gerheide 48, 2490 Balen' },
    { id: 'tarzanjane',      name: 'Tarzan & Jane', lat: 51.0243521, lng: 5.3498625, address: 'Michel Scheperslaan 183, 3550 Heusden-Zolder' },
    { id: 'lemonbar',        name: 'Lemon Bar', lat: 51.0021133, lng: 3.8826291, address: 'Stationsplein 7, 9230 Wetteren' },
    { id: 'winterdorpdendermonde', name: 'Winterdorp Dendermonde', lat: 51.0257107, lng: 4.1013377, address: 'Parking De Kazerne, 9200 Dendermonde' },
    { id: 'winston',         name: 'Winston 3', lat: 50.7426045, lng: 3.6011975, address: 'Winston Churchillplein 1, 9600 Ronse' },
    { id: 'avelgem',         name: 'Brasserie Avelgem', lat: 50.7755958, lng: 3.4468020, address: 'Kerkstraat 13, 8580 Avelgem' },
    { id: 'ladresse',        name: 'L\'Adresse', lat: 51.3182779, lng: 3.1372447, address: 'Zeedijk 206, 8370 Blankenberge' },
    { id: 'alize',           name: 'Hotel Alizé Mouscron', lat: 50.7427889, lng: 3.2150910, address: 'Passage Saint-Pierre 34, 7700 Mouscron' },
    { id: 'horizon',         name: 'Hotel Horizon', lat: 50.6594278, lng: 3.8628965, address: 'Avenue des Artisans 1, 7822 Ghislenghien' },
    { id: 'casteau',         name: 'Casteau Resort Mons-Soignies', lat: 50.5092492, lng: 4.0026902, address: 'Chaussée de Bruxelles 38, 7061 Casteau' },
    { id: 'belgofrit',       name: 'Belgofrit', lat: 50.2489647, lng: 5.7376448, address: 'Baraque de Fraiture 11, 6690 Vielsalm' },
  ];

  let leafletMap = null;
  const leafletMarkers = {};

  function createNeroIcon() {
    return L.divIcon({
      className: 'nero-marker',
      html: '<div class="nero-marker-inner"><span class="nero-marker-n"></span></div>',
      iconSize: [36, 36],
      iconAnchor: [18, 18],
      popupAnchor: [0, -20],
    });
  }

  function initLeafletMap() {
    if (leafletMap) {
      leafletMap.invalidateSize();
      return;
    }

    leafletMap = L.map('leafletMap', {
      zoomControl: true,
      scrollWheelZoom: true,
    }).setView([51.28, 3.85], 9);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(leafletMap);

    const icon = createNeroIcon();

    venues.forEach(venue => {
      const marker = L.marker([venue.lat, venue.lng], { icon })
        .addTo(leafletMap)
        .bindPopup(
          `<h4>${venue.name}</h4><p>Nero station &middot; ${venue.address}</p>`,
          { className: 'nero-popup', closeButton: false }
        );

      marker.on('click', () => {
        selectVenue(venue.id);
      });

      leafletMarkers[venue.id] = marker;
    });

    // Fit bounds to show all markers
    const group = L.featureGroup(Object.values(leafletMarkers));
    leafletMap.fitBounds(group.getBounds().pad(0.3));
  }

  let userLatLng = null;
  let userMarker = null;
  let routeLayer = null;
  const mapStatus = document.getElementById('mapStatus');
  const mapRoute = document.getElementById('mapRoute');

  function distanceKm(a, b) {
    const R = 6371;
    const toRad = d => d * Math.PI / 180;
    const dLat = toRad(b.lat - a.lat);
    const dLng = toRad(b.lng - a.lng);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  function formatKm(km) {
    return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toFixed(1).replace('.', ',')} km`;
  }

  function setMapStatus(text) {
    if (mapStatus) mapStatus.textContent = text;
  }

  function sortLocationsByDistance() {
    const list = document.getElementById('mapLocations');
    const items = [...list.querySelectorAll('.map-location')];
    const byId = Object.fromEntries(venues.map(v => [v.id, v]));
    items.forEach(loc => {
      const km = distanceKm(userLatLng, byId[loc.dataset.venue]);
      loc.dataset.km = km;
      let label = loc.querySelector('.map-dist');
      if (!label) {
        label = document.createElement('span');
        label.className = 'map-dist';
        loc.appendChild(label);
      }
      label.textContent = formatKm(km);
    });
    items
      .sort((a, b) => a.dataset.km - b.dataset.km)
      .forEach(loc => list.appendChild(loc));
  }

  function locateUser() {
    if (!navigator.geolocation) {
      setMapStatus('Je browser ondersteunt geen locatiebepaling.');
      return;
    }
    setMapStatus('Locatie bepalen...');
    navigator.geolocation.getCurrentPosition(
      pos => {
        userLatLng = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        if (userMarker) userMarker.remove();
        userMarker = L.circleMarker([userLatLng.lat, userLatLng.lng], {
          radius: 8, color: '#ffffff', weight: 3, fillColor: '#00c9ff', fillOpacity: 1,
        }).addTo(leafletMap).bindTooltip('Jij bent hier');
        sortLocationsByDistance();
        const nearest = [...document.querySelectorAll('.map-location')]
          .slice(0, 3)
          .map(loc => leafletMarkers[loc.dataset.venue]);
        leafletMap.fitBounds(L.featureGroup([userMarker, ...nearest]).getBounds().pad(0.3));
        setMapStatus('Stations gesorteerd op afstand. Kies een station voor de route.');
      },
      () => setMapStatus('Je locatie kon niet worden bepaald. Controleer of je toegang tot je locatie hebt gegeven.'),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  async function drawRoute(venue) {
    if (routeLayer) routeLayer.remove();
    const layer = L.layerGroup().addTo(leafletMap);
    routeLayer = layer;

    const straight = distanceKm(userLatLng, venue);
    const showInfo = (detail) => {
      mapRoute.innerHTML = `<strong>${venue.name}</strong><br>${detail}`;
      mapRoute.hidden = false;
    };

    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${userLatLng.lng},${userLatLng.lat};${venue.lng},${venue.lat}?overview=full&geometries=geojson`;
      const data = await (await fetch(url)).json();
      const route = data.routes && data.routes[0];
      if (!route) throw new Error('geen route');
      if (routeLayer !== layer) return;
      const coords = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
      L.polyline(coords, { color: '#00c9ff', weight: 5 }).addTo(layer);
      leafletMap.fitBounds(L.polyline(coords).getBounds().pad(0.2));
      const minutes = Math.round(route.duration / 60);
      showInfo(`${formatKm(route.distance / 1000)} · ca. ${minutes} min met de auto`);
    } catch (err) {
      if (routeLayer !== layer) return;
      L.polyline([[userLatLng.lat, userLatLng.lng], [venue.lat, venue.lng]], {
        color: '#00c9ff', weight: 3, dashArray: '6 8',
      }).addTo(layer);
      showInfo(`${formatKm(straight)} in vogelvlucht (routeberekening niet beschikbaar)`);
    }
  }

  function selectVenue(venueId) {
    const venue = venues.find(v => v.id === venueId);
    document.querySelectorAll('.map-location').forEach(l => {
      l.classList.toggle('active', l.dataset.venue === venueId);
    });
    if (!venue || !leafletMap) return;
    if (userLatLng) {
      drawRoute(venue);
    } else {
      const marker = leafletMarkers[venueId];
      leafletMap.flyTo(marker.getLatLng(), 16, { duration: 0.8 });
      marker.openPopup();
    }
  }

  const mapLocations = document.querySelectorAll('.map-location');
  const venueById = Object.fromEntries(venues.map(v => [v.id, v]));
  mapLocations.forEach(loc => {
    loc.addEventListener('click', () => selectVenue(loc.dataset.venue));

    const venue = venueById[loc.dataset.venue];
    const link = document.createElement('a');
    link.className = 'map-gmaps';
    link.href = `https://www.google.com/maps/dir/?api=1&destination=${venue.lat},${venue.lng}`;
    link.target = '_blank';
    link.rel = 'noopener';
    link.textContent = 'Route openen in Google Maps';
    link.addEventListener('click', e => e.stopPropagation());
    loc.querySelector('h4').parentElement.appendChild(link);
  });

  const nearBtn = document.getElementById('mapNearBtn');
  if (nearBtn) nearBtn.addEventListener('click', locateUser);

  const venueCategory = {
    radisson: 'hotel', astay: 'hotel', meahotel: 'hotel', alize: 'hotel', horizon: 'hotel', casteau: 'hotel', yust: 'hotel',
    zerolatency: 'leisure', zerolatencygent: 'leisure', bowlingstones: 'leisure', bowlingplanet: 'leisure',
    dragons: 'leisure', pixels: 'leisure', leienpaleis: 'leisure', capital: 'leisure', boeckenberg: 'leisure',
    theater: 'leisure', athena: 'leisure', elcitadel: 'leisure', hofvanreyen: 'leisure', ternesse: 'leisure',
    beerschot: 'leisure', destudio: 'leisure', fitnessedge: 'leisure', funhouse: 'leisure', helios: 'leisure',
    tarzanjane: 'leisure', moktdamee: 'leisure', winterdorpwijnegem: 'leisure', winterdorpdendermonde: 'leisure',
  };
  mapLocations.forEach(loc => {
    loc.dataset.cat = venueCategory[loc.dataset.venue] || 'horeca';
  });

  let activeCat = 'all';
  const mapSearchInput = document.getElementById('mapSearch');
  const applyMapFilters = () => {
    const query = mapSearchInput ? mapSearchInput.value.toLowerCase().trim() : '';
    mapLocations.forEach(loc => {
      const matchesSearch = !query
        || loc.dataset.venue.toLowerCase().includes(query)
        || loc.querySelector('h4').textContent.toLowerCase().includes(query);
      const matchesCat = activeCat === 'all' || loc.dataset.cat === activeCat;
      loc.style.display = matchesSearch && matchesCat ? '' : 'none';
    });
  };
  if (mapSearchInput) mapSearchInput.addEventListener('input', applyMapFilters);

  const mapChips = document.querySelectorAll('.map-chip');
  mapChips.forEach(chip => {
    chip.addEventListener('click', () => {
      activeCat = chip.dataset.cat;
      mapChips.forEach(c => c.classList.toggle('active', c === chip));
      applyMapFilters();
    });
  });

  // ---- Partner form submission (Formspree) ----
  const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mqegdknv';

  const partnerForm = document.getElementById('partnerForm');
  const formSuccess = document.getElementById('formSuccess');

  const stickyPartner = document.getElementById('stickyPartner');
  if (stickyPartner) {
    const toggleSticky = () => stickyPartner.classList.toggle('visible', window.scrollY > 500);
    window.addEventListener('scroll', toggleSticky, { passive: true });
    toggleSticky();
  }

  if (partnerForm) {
    const partnerSteps = partnerForm.querySelectorAll('.partner-step');
    const showPartnerStep = (n) => {
      partnerSteps.forEach(step => { step.hidden = step.dataset.step !== String(n); });
    };
    partnerForm.querySelector('[data-next-step]').addEventListener('click', () => {
      const fields = [...partnerSteps[0].querySelectorAll('input, select')];
      if (fields.every(field => field.reportValidity())) showPartnerStep(2);
    });
    partnerForm.querySelector('[data-prev-step]').addEventListener('click', () => showPartnerStep(1));
    document.querySelectorAll('[data-open-partner]').forEach(btn => {
      btn.addEventListener('click', () => showPartnerStep(1));
    });

    partnerForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const submitBtn = partnerForm.querySelector('button[type="submit"]');
      const originalText = submitBtn.innerHTML;
      submitBtn.innerHTML = 'Bezig met verzenden…';
      submitBtn.disabled = true;

      try {
        const response = await fetch(FORMSPREE_ENDPOINT, {
          method: 'POST',
          body: new FormData(partnerForm),
          headers: { 'Accept': 'application/json' }
        });

        if (response.ok) {
          partnerForm.style.display = 'none';
          formSuccess.style.display = 'block';
        } else {
          submitBtn.innerHTML = originalText;
          submitBtn.disabled = false;
          alert('Er ging iets mis. Probeer het opnieuw of stuur een mail naar nerocharge@outlook.com.');
        }
      } catch (err) {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
        alert('Geen verbinding. Controleer je internet en probeer opnieuw.');
      }
    });
  }

  // ---- Cursor-following glow on benefit cards ----
  if (window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.benefit-group').forEach(card => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.background = `radial-gradient(circle 200px at ${x}px ${y}px, rgba(0,232,123,0.04), transparent), var(--white)`;
      });

      card.addEventListener('mouseleave', () => {
        card.style.background = '';
      });
    });
  }
});
