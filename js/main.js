(() => {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PHONE = '393334445556';
  const EMAIL = 'angelomorelli@gmail.com';

  /* Header: trasparente -> solido */
  const header = document.querySelector('.site-header');
  const onScroll = () => header.classList.toggle('is-solid', window.scrollY > 40);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Menu mobile */
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.getElementById('site-nav');
  const toggleLabel = toggle.querySelector('.visually-hidden');
  const setMenu = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggleLabel.textContent = open ? 'Chiudi il menu' : 'Apri il menu';
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  };
  toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
  });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  /* Counter animati */
  const fmt = (n, d) => n.toLocaleString('it-IT', { minimumFractionDigits: d, maximumFractionDigits: d });
  const animateCount = (el) => {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.decimals || '0', 10);
    if (reduceMotion) { el.textContent = fmt(target, dec); return; }
    const start = performance.now(), dur = 1600;
    const step = (t) => {
      const p = Math.min((t - start) / dur, 1);
      el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)), dec);
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* Reveal on scroll + counter */
  const reveals = document.querySelectorAll('.reveal');
  const counters = document.querySelectorAll('[data-count]');
  if ('IntersectionObserver' in window && !reduceMotion) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        if (en.target.dataset.count) animateCount(en.target);
        else en.target.classList.add('is-visible');
        io.unobserve(en.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach((el) => io.observe(el));
    counters.forEach((el) => { el.textContent = fmt(0, parseInt(el.dataset.decimals || '0', 10)); io.observe(el); });
  } else {
    reveals.forEach((el) => el.classList.add('is-visible'));
  }

  /* Preselezione motivo (?motivo=...#contatti) */
  const motivo = document.getElementById('f-motivo');
  const MOTIVI = ['vendere', 'acquistare', 'locazione', 'valutazione', 'altro'];
  const setMotivo = (v) => { if (MOTIVI.includes(v)) motivo.value = v; };
  setMotivo(new URLSearchParams(location.search).get('motivo'));
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-motivo]');
    if (!a) return;
    e.preventDefault();
    setMotivo(a.dataset.motivo);
    history.replaceState(null, '', '?motivo=' + encodeURIComponent(a.dataset.motivo) + '#contatti');
    document.getElementById('contatti').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    document.getElementById('f-nome').focus({ preventScroll: true });
  });

  /* Form contatti: validazione + WhatsApp / mailto */
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  const showError = (field, msg) => {
    field.setAttribute('aria-invalid', 'true');
    let err = document.getElementById(field.id + '-err');
    if (!err) {
      err = document.createElement('p');
      err.className = 'field-error';
      err.id = field.id + '-err';
      field.closest('.field').appendChild(err);
      field.setAttribute('aria-describedby', err.id);
    }
    err.textContent = msg;
  };
  const clearError = (field) => {
    field.removeAttribute('aria-invalid');
    const err = document.getElementById(field.id + '-err');
    if (err) err.textContent = '';
  };
  const messageFor = (f) => {
    if (f.validity.valueMissing) return f.type === 'checkbox' ? 'È necessario accettare l\'informativa privacy.' : 'Campo obbligatorio.';
    if (f.validity.typeMismatch) return 'Inserisci un indirizzo email valido.';
    if (f.validity.patternMismatch) return 'Inserisci un numero di telefono valido.';
    return '';
  };
  form.addEventListener('input', (e) => { if (e.target.checkValidity()) clearError(e.target); });
  form.addEventListener('change', (e) => { if (e.target.checkValidity()) clearError(e.target); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    status.className = 'form-status';
    // trim prima della validazione: spazi soli non contano come valore
    form.querySelectorAll('input[type=text], input[type=email], input[type=tel], textarea').forEach((f) => { f.value = f.value.trim(); });
    let firstInvalid = null;
    Array.from(form.elements).forEach((f) => {
      if (!f.willValidate) return;
      if (f.checkValidity()) clearError(f);
      else { showError(f, messageFor(f)); firstInvalid = firstInvalid || f; }
    });
    if (firstInvalid) {
      status.classList.add('is-error');
      status.textContent = 'Controlla i campi evidenziati e riprova.';
      firstInvalid.focus();
      return;
    }
    const d = new FormData(form);
    const motivoLabel = motivo.options[motivo.selectedIndex].text;
    const text = [
      'Buongiorno Angelo, la contatto dal sito.',
      'Nome: ' + d.get('nome') + ' ' + d.get('cognome'),
      'Email: ' + d.get('email'),
      d.get('telefono') ? 'Telefono: ' + d.get('telefono') : '',
      'Motivo: ' + motivoLabel,
      '',
      d.get('messaggio')
    ].filter((l, i) => l !== '' || i === 5).join('\n');

    const via = e.submitter && e.submitter.value === 'email' ? 'email' : 'whatsapp';
    if (via === 'whatsapp') {
      window.open('https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text), '_blank', 'noopener');
      status.textContent = 'Grazie! Si è aperto WhatsApp con il messaggio già pronto: premi invio per inviarlo.';
    } else {
      location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Richiesta dal sito: ' + motivoLabel) + '&body=' + encodeURIComponent(text);
      status.textContent = 'Grazie! Si è aperto il tuo programma di posta con il messaggio già pronto: conferma l\'invio.';
    }
    status.classList.add('is-ok');
  });

  /* Privacy dialog */
  const dialog = document.getElementById('privacy');
  document.querySelectorAll('[data-open-privacy]').forEach((b) => b.addEventListener('click', () => {
    if (typeof dialog.showModal === 'function') dialog.showModal(); else dialog.setAttribute('open', '');
  }));
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

  document.getElementById('year').textContent = new Date().getFullYear();

  /* Mappa zone (Leaflet) */
  const CITIES = [
    ['Brindisi', 40.6327, 17.9418, 'Sede dell\'ufficio: centro, quartieri residenziali e litorale.'],
    ['Mesagne', 40.5590, 17.8076, 'Centro storico e nuove zone residenziali.'],
    ['Lecce', 40.3529, 18.1743, 'Il capoluogo barocco del Salento.'],
    ['Ostuni', 40.7290, 17.5770, 'La Città Bianca, masserie e trulli.'],
    ['Carovigno', 40.7070, 17.6590, 'Ville e residenze vicino al mare, Torre Guaceto.'],
    ['San Vito dei Normanni', 40.6560, 17.7070, 'Ville e case indipendenti nella campagna brindisina.'],
    ['Ceglie Messapica', 40.6460, 17.5170, 'Porta della Valle d\'Itria.'],
    ['Fasano', 40.8350, 17.3600, 'Tra Selva di Fasano e la costa adriatica.'],
    ['Francavilla Fontana', 40.5310, 17.5850, 'La città degli Imperiali.'],
    ['Oria', 40.4990, 17.6410, 'Borgo storico federiciano.'],
    ['Monopoli', 40.9510, 17.2990, 'Centro storico sul mare e contrade.'],
    ['Otranto', 40.1440, 18.4910, 'La perla d\'Oriente sul Canale d\'Otranto.']
  ];
  const mapWrap = document.querySelector('.map-wrap');
  const mapEl = document.getElementById('map');
  const cityButtons = document.querySelectorAll('#zone-list button');
  cityButtons.forEach((b) => b.setAttribute('aria-pressed', 'false'));

  const fallback = () => {
    mapWrap.classList.add('no-map');
    mapEl.innerHTML = '<p class="map-fallback">Mappa non disponibile al momento. Opero a ' +
      CITIES.map((c) => c[0]).join(', ') + ' e dintorni.</p>';
  };

  const initMap = () => {
    if (!window.L) return fallback();
    const map = L.map(mapEl, { scrollWheelZoom: false, zoomControl: true });
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    const icon = L.divIcon({ className: '', html: '<div class="map-pin"></div>', iconSize: [22, 22], iconAnchor: [11, 26], popupAnchor: [0, -24] });
    const markers = CITIES.map(([name, lat, lng, note], i) => {
      const m = L.marker([lat, lng], { icon, title: name, alt: name }).addTo(map);
      m.bindPopup('<strong>' + name + '</strong>' + note);
      m.on('click', () => setActive(i));
      return m;
    });
    const bounds = L.latLngBounds(CITIES.map((c) => [c[1], c[2]]));
    map.fitBounds(bounds, { padding: [30, 30] });
    // riadatta la vista se il contenitore cambia dimensione, finché l'utente non interagisce
    let touched = false;
    if ('ResizeObserver' in window) {
      new ResizeObserver(() => {
        map.invalidateSize();
        if (!touched) map.fitBounds(bounds, { padding: [30, 30] });
      }).observe(mapEl);
    }

    function setActive(i) {
      touched = true;
      cityButtons.forEach((b, j) => b.setAttribute('aria-pressed', String(i === j)));
    }
    cityButtons.forEach((b) => b.addEventListener('click', () => {
      const i = Number(b.dataset.city);
      setActive(i);
      map.flyTo(markers[i].getLatLng(), 12, { animate: !reduceMotion, duration: 0.8 });
      markers[i].openPopup();
    }));

    // zoom con rotella solo dopo un click sulla mappa
    const enable = () => { touched = true; map.scrollWheelZoom.enable(); mapWrap.classList.add('is-active'); };
    map.on('click focus', enable);
    mapEl.addEventListener('mouseleave', () => { map.scrollWheelZoom.disable(); mapWrap.classList.remove('is-active'); });
  };

  // Leaflet è caricato con defer prima di questo script
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initMap);
  else initMap();
})();
