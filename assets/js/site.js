/* ── Interactive Ripple Effect for Chips ── */
function createRipple(event) {
  const button = event.currentTarget;
  const circle = document.createElement("span");
  const diameter = Math.max(button.clientWidth, button.clientHeight);
  const radius = diameter / 2;
  circle.style.width = circle.style.height = `${diameter}px`;
  circle.style.left = `${event.clientX - button.getBoundingClientRect().left - radius}px`;
  circle.style.top = `${event.clientY - button.getBoundingClientRect().top - radius}px`;
  circle.style.position = "absolute";
  circle.style.borderRadius = "50%";
  circle.style.background = "rgba(255, 255, 255, 0.4)";
  circle.style.transform = "scale(0)";
  circle.style.animation = "ripple 0.6s linear";
  circle.style.pointerEvents = "none";
  button.style.position = "relative";
  button.style.overflow = "hidden";
  const existing = button.getElementsByClassName("ripple")[0];
  if (existing) existing.remove();
  circle.classList.add("ripple");
  button.appendChild(circle);
  setTimeout(() => circle.remove(), 600);
}

const style = document.createElement('style');
style.innerHTML = `@keyframes ripple { to { transform: scale(4); opacity: 0; } }`;
document.head.appendChild(style);


/* ── Live Citation Fetching ── */
async function fetchCitationCount(doi) {
  try {
    const res = await fetch(`https://api.openalex.org/works/https://doi.org/${doi}`);
    if (res.ok) {
      const data = await res.json();
      if (typeof data.cited_by_count === 'number') return data.cited_by_count;
    }
  } catch (e) {}

  try {
    const res2 = await fetch(`https://api.semanticscholar.org/graph/v1/paper/DOI:${doi}?fields=citationCount`);
    if (res2.ok) {
      const data2 = await res2.json();
      if (typeof data2.citationCount === 'number') return data2.citationCount;
    }
  } catch (e) {}
  return null;
}

document.querySelectorAll('.cite-badge').forEach(async (badge) => {
  const doi = badge.getAttribute('data-doi');
  if (doi) {
    const count = await fetchCitationCount(doi);
    if (count !== null) {
      badge.innerHTML = `📊 ${count} Citations`;
    } else {
      badge.innerHTML = `📊 Scholar`;
    }
  }
});

/* ── Accurate Visitor Counter ── */
(async function() {
  const visitEl = document.getElementById('visitCount');
  const base = 'https://hits.sh/pkbasuvaraj.github.io';
  // Record this visit on every page load (the .svg endpoint increments the count),
  // and wait for it (up to 3 s) so the number shown below includes this visit.
  await new Promise(resolve => {
    const img = new Image();
    img.onload = img.onerror = resolve;
    setTimeout(resolve, 3000);
    img.src = base + '.svg?nocache=' + Date.now();
  });
  try {
    const res = await fetch(base + '.json?nocache=' + Date.now());
    if (!res.ok) throw new Error();
    const data = await res.json();
    if (!data || !data.count) throw new Error();
    if (visitEl) visitEl.textContent = Number(data.count).toLocaleString();
  } catch (e) {
    if (visitEl) visitEl.textContent = 'Active';
  }
})();

/* ── Navigation & Reveal Observer ── */
const hamBtn = document.getElementById('hamBtn');
const sidebar = document.getElementById('sidebar');
hamBtn.addEventListener('click', () => sidebar.classList.toggle('visible'));
// Close the mobile menu after picking a link
document.querySelectorAll('.sb-link').forEach(l => l.addEventListener('click', () => sidebar.classList.remove('visible')));

const observer = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal, .section').forEach(el => observer.observe(el));

// On the home page, highlight the sidebar link of the section being read
if (document.body.classList.contains('page-home')) {
  const secLinks = Array.from(document.querySelectorAll('.sb-link[data-sec]'));
  const secs = secLinks.map(l => document.getElementById(l.dataset.sec)).filter(Boolean);
  const markActive = () => {
    let current = secs[0];
    secs.forEach(sec => { if (sec.getBoundingClientRect().top < window.innerHeight * 0.35) current = sec; });
    document.querySelectorAll('.sb-link').forEach(l => l.classList.toggle('active', l.dataset.sec === current.id));
  };
  window.addEventListener('scroll', markActive, { passive: true });
  markActive();
}

/* ── Interactive Space Background Canvas (Scroll Parallax + Planets) ── */
const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let stars = [];
let planets = [];
let mouse = { x: -1000, y: -1000 };
let currentScroll = 0;
let targetScroll = 0;

window.addEventListener('scroll', () => { targetScroll = window.scrollY; });
window.addEventListener('mousemove', (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
window.addEventListener('mouseout', () => { mouse.x = -1000; mouse.y = -1000; });

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  
  // Stars
  stars = Array.from({ length: 180 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    z: Math.random() * 1.5 + 0.5,
    baseX: Math.random() * canvas.width,
    baseY: Math.random() * canvas.height
  }));
  
  // Planets (Fixed initial horizontal positions, vertical positions depend on scroll)
  planets = [
    { x: canvas.width * 0.85, baseY: canvas.height * 0.6, r: 60, color: '#c0502a', name: 'Mars', parallax: 0.3 }, // Mars travels faster
    { x: canvas.width * 0.15, baseY: canvas.height * 1.2, r: 120, color: '#d4a870', name: 'Jupiter', parallax: 0.15 } // Jupiter is deeper/slower
  ];
}

function draw() {
  // Smooth scroll interpolation
  currentScroll += (targetScroll - currentScroll) * 0.08;
  
  // Dynamic Background Gradient based on Scroll
  let maxScroll = document.body.scrollHeight - window.innerHeight;
  let scrollPct = maxScroll > 0 ? currentScroll / maxScroll : 0;
  
  let r = Math.floor(5 + (scrollPct * 30)); // Morphs from dark blue to dark reddish/gold
  let g = Math.floor(8 + (scrollPct * 15));
  let b = Math.floor(16 - (scrollPct * 5));
  
  ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  // Draw Planets (Parallax Effect)
  planets.forEach(p => {
    let pY = p.baseY - (currentScroll * p.parallax);
    
    // Draw glow
    let glow = ctx.createRadialGradient(p.x, pY, p.r*0.8, p.x, pY, p.r*1.5);
    glow.addColorStop(0, p.color);
    glow.addColorStop(1, 'transparent');
    ctx.beginPath(); ctx.arc(p.x, pY, p.r*1.5, 0, Math.PI*2);
    ctx.fillStyle = glow; ctx.globalAlpha = 0.3; ctx.fill();
    
    // Draw Planet
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(p.x, pY, p.r, 0, Math.PI * 2);
    ctx.fillStyle = p.color; ctx.fill();
    
    // Simple Jupiter Stripes
    if(p.name === 'Jupiter') {
      ctx.fillStyle = 'rgba(138, 88, 40, 0.4)';
      ctx.fillRect(p.x - p.r + 15, pY - 30, p.r*2 - 30, 20);
      ctx.fillRect(p.x - p.r + 5, pY + 15, p.r*2 - 10, 25);
      
      // Great Red Spot
      ctx.fillStyle = 'rgba(160, 40, 20, 0.6)';
      ctx.beginPath(); ctx.ellipse(p.x + 30, pY + 25, 20, 12, 0, 0, Math.PI*2); ctx.fill();
    }
    
    // Martian Ice Cap
    if(p.name === 'Mars') {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.beginPath(); ctx.ellipse(p.x, pY - p.r + 10, 25, 8, 0, 0, Math.PI*2); ctx.fill();
    }
  });

  // Draw Interactive Stars
  ctx.fillStyle = '#ffffff';
  stars.forEach(s => {
    // Scroll Parallax for Stars
    let sY = s.baseY - (currentScroll * (s.z * 0.2));
    // Wrap stars vertically
    while (sY < 0) sY += canvas.height;
    while (sY > canvas.height) sY -= canvas.height;
    
    // Mouse Repel
    let dx = mouse.x - s.baseX;
    let dy = mouse.y - sY;
    let distance = Math.sqrt(dx * dx + dy * dy);
    let repelDist = 120;
    
    if (distance < repelDist) {
      let force = (repelDist - distance) / repelDist;
      s.x = s.baseX - (dx * force);
      s.y = sY - (dy * force);
    } else {
      s.x = s.baseX;
      s.y = sY;
    }

    ctx.globalAlpha = 0.2 + (s.z * 0.2);
    ctx.beginPath(); ctx.arc(s.x, s.y, s.z, 0, Math.PI * 2); ctx.fill();
  });
  
  requestAnimationFrame(draw);
}
window.addEventListener('resize', resize);
resize();
draw();

/* ── Private photos: decrypt password-locked (.enc) photos in the browser ── */
window.PhotoLock = (function () {
  const meta = document.querySelector('meta[name="photo-lock"]');
  const lockUrl = meta && meta.content;
  const STORE = 'pkbPhotoPw';
  let key = null, lockInfo = null, waiting = [];
  const cache = {};
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

  async function deriveKey(pw) {
    if (!lockInfo) lockInfo = await (await fetch(lockUrl, { cache: 'no-cache' })).json();
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']);
    const k = await crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt: b64(lockInfo.salt), iterations: lockInfo.iterations, hash: 'SHA-256' },
      base, { name: 'AES-GCM', length: 256 }, false, ['decrypt']);
    const chk = b64(lockInfo.check);
    await crypto.subtle.decrypt({ name: 'AES-GCM', iv: chk.slice(0, 12) }, k, chk.slice(12)); // throws if wrong
    return k;
  }

  async function unlock(pw) {
    key = await deriveKey(pw);
    try { sessionStorage.setItem(STORE, pw); } catch (e) {}
    document.body.classList.add('photos-unlocked');
    hydrate(document);
    waiting.splice(0).forEach(fn => fn());
  }

  async function url(src) {
    if (!/\.enc(\?|$)/.test(src)) return src;
    if (!key) throw new Error('locked');
    if (!cache[src]) cache[src] = (async () => {
      const buf = new Uint8Array(await (await fetch(src)).arrayBuffer());
      const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: buf.slice(0, 12) }, key, buf.slice(12));
      return URL.createObjectURL(new Blob([plain], { type: 'image/jpeg' }));
    })();
    return cache[src];
  }

  function hydrate(root) {
    if (!key) return;
    root.querySelectorAll('img[data-enc]').forEach(im => {
      url(im.dataset.enc).then(u => { im.src = u; im.classList.remove('locked-img'); }).catch(() => {});
    });
  }

  // Password dialog
  const modal = document.getElementById('pwModal');
  const input = document.getElementById('pwInput');
  const err = document.getElementById('pwErr');
  function ask(then) {
    if (key) { if (then) then(); return; }
    if (then) waiting.push(then);
    if (!modal) return;
    err.textContent = ''; input.value = '';
    modal.classList.add('open'); modal.setAttribute('aria-hidden', 'false');
    setTimeout(() => input.focus(), 50);
  }
  function closeModal() { modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true'); waiting = []; }
  if (modal) {
    document.getElementById('pwCancel').addEventListener('click', closeModal);
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    document.getElementById('pwForm').addEventListener('submit', async e => {
      e.preventDefault();
      const ok = document.getElementById('pwOk');
      ok.disabled = true; err.textContent = 'Checking…';
      try {
        const cbs = waiting.splice(0);
        await unlock(input.value);
        modal.classList.remove('open'); modal.setAttribute('aria-hidden', 'true');
        cbs.forEach(fn => fn());
      } catch (x) { err.textContent = 'Wrong password, please try again.'; }
      ok.disabled = false;
    });
  }
  document.addEventListener('click', e => {
    const t = e.target.closest('.unlock-btn, img.locked-img');
    if (!t || key || t.closest('a.photo-card')) return;
    e.preventDefault(); e.stopPropagation();
    ask();
  }, true);

  // Remember the password for this browser tab only
  const saved = (() => { try { return sessionStorage.getItem(STORE); } catch (e) { return null; } })();
  if (saved && lockUrl) unlock(saved).catch(() => { try { sessionStorage.removeItem(STORE); } catch (e) {} });

  return { url, hydrate, ask, isUnlocked: () => !!key };
})();

/* ── Make photos harder to save: no right-click, drag or long-press menu on images ── */
document.addEventListener('contextmenu', e => {
  if (e.target.closest('img, .lightbox, .gallery, .photo-card, .leaflet-popup')) e.preventDefault();
});
document.addEventListener('dragstart', e => { if (e.target.tagName === 'IMG') e.preventDefault(); });
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'S')) e.preventDefault();
});

/* ── Photo Lightbox (trip galleries, blog images and map popups) ── */
(function () {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  const img = document.getElementById('lbImg'), cap = document.getElementById('lbCap');
  let list = [], idx = 0;
  function show(i) {
    idx = (i + list.length) % list.length;
    const item = list[idx];
    cap.textContent = item.caption || '';
    img.removeAttribute('src');
    window.PhotoLock.url(item.src).then(u => { if (list[idx] === item) img.src = u; });
  }
  // items: [{ src, caption }]
  window.openLightbox = function (items, start) {
    const go = () => { list = items; show(start || 0); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); };
    if (items.some(it => /\.enc(\?|$)/.test(it.src)) && !window.PhotoLock.isUnlocked()) window.PhotoLock.ask(go);
    else go();
  };
  function close() { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); img.removeAttribute('src'); }
  document.querySelectorAll('[data-gallery]').forEach(group => {
    const imgs = Array.from(group.querySelectorAll('img'));
    const items = imgs.map(el => ({ src: el.dataset.enc || el.currentSrc || el.src, caption: el.dataset.caption || el.alt || '' }));
    imgs.forEach((el, i) => el.addEventListener('click', () => { if (window.PhotoLock.isUnlocked() || !el.dataset.enc) window.openLightbox(items, i); }));
  });
  lb.querySelector('.lb-close').addEventListener('click', close);
  lb.querySelector('.lb-prev').addEventListener('click', e => { e.stopPropagation(); show(idx - 1); });
  lb.querySelector('.lb-next').addEventListener('click', e => { e.stopPropagation(); show(idx + 1); });
  lb.addEventListener('click', e => { if (e.target === lb) close(); });
  document.addEventListener('keydown', e => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(idx - 1);
    if (e.key === 'ArrowRight') show(idx + 1);
  });
})();

/* ── Travel Map: countries → cities → photos (Leaflet) ── */
(function () {
  const el = document.getElementById('travelMap');
  const D = window.MAP_DATA;
  if (!el || !D || typeof L === 'undefined') return;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const visited = new Set(D.countries || []);

  // ── Build cities: places from _data/places.yml, plus trips (merged by city name)
  const cities = [], byName = {};
  (D.places || []).forEach(p => {
    if (p.lat == null) return;
    const c = { name: p.name, country: p.country, tz: p.timezone, lat: p.lat, lng: p.lng, kind: p.kind, events: p.events || [], trips: [] };
    cities.push(c); byName[p.name] = c;
  });
  (D.trips || []).forEach(t => {
    let c = byName[t.city];
    if (!c) { c = { name: t.city, country: t.country, tz: t.timezone, lat: t.lat, lng: t.lng, events: [], trips: [] }; cities.push(c); byName[t.city] = c; }
    c.trips.push(t);
  });
  cities.forEach(c => { if (c.country) visited.add(c.country); });
  const citiesIn = country => cities.filter(c => c.country === country);

  // ── Map
  const map = L.map(el, { worldCopyJump: true, scrollWheelZoom: false, minZoom: 2, zoomSnap: 0.25 }).setView([30, 15], 2);
  // Base maps: Google-style street map (default), satellite, and the dark space theme
  const esri = 'https://server.arcgisonline.com/ArcGIS/rest/services/';
  const esriAttr = 'Tiles &copy; <a href="https://www.esri.com/">Esri</a> &mdash; Esri, HERE, Garmin, USGS, NGA, EPA, NPS';
  const street = L.tileLayer(esri + 'World_Street_Map/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: esriAttr });
  const satellite = L.layerGroup([
    L.tileLayer(esri + 'World_Imagery/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, attribution: 'Imagery &copy; Esri, Maxar, Earthstar Geographics' }),
    L.tileLayer(esri + 'Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', { maxZoom: 19, pane: 'shadowPane' })
  ]);
  const dark = L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    maxZoom: 19, subdomains: 'abcd',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
  });
  street.addTo(map);
  L.control.layers({ 'Map': street, 'Satellite': satellite, 'Dark': dark }, null, { position: 'topright', collapsed: false }).addTo(map);
  map.on('click', () => map.scrollWheelZoom.enable());

  const crumbs = document.getElementById('mapCrumbs');
  const chips = document.getElementById('mapChips');
  const cityLayer = L.layerGroup().addTo(map);
  let countryLayer = null, current = null;
  const layersByCountry = {};

  const baseStyle = f => visited.has(f.properties.name)
    ? { color: '#d49a20', weight: 1.2, fillColor: '#f0b429', fillOpacity: 0.4 }
    : { color: 'rgba(90,120,170,0.35)', weight: 0.5, fillOpacity: 0 };

  // Bounds of a country: its main landmass (largest polygon, so France doesn't zoom out to
  // French Guiana or the USA to Alaska), stretched to include every city I've been to.
  function ringArea(r) { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += (r[j][0] + r[i][0]) * (r[j][1] - r[i][1]); return Math.abs(a / 2); }
  function countryBounds(name) {
    const layer = layersByCountry[name];
    let b = null;
    if (layer) {
      const g = layer.feature.geometry;
      const polys = g.type === 'MultiPolygon' ? g.coordinates : [g.coordinates];
      let best = polys[0];
      polys.forEach(p => { if (ringArea(p[0]) > ringArea(best[0])) best = p; });
      b = L.latLngBounds(best[0].map(([x, y]) => [y, x]));
    }
    citiesIn(name).forEach(c => { b = b ? b.extend([c.lat, c.lng]) : L.latLngBounds([[c.lat, c.lng], [c.lat, c.lng]]); });
    return b;
  }

  function cityPopup(c) {
    let h = '<div class="pop"><div class="pop-t">' + esc(c.name) + '</div>';
    if (c.tz) h += '<div class="pop-time" data-tz="' + esc(c.tz) + '"></div>';
    if (c.events.length) h += '<ul>' + c.events.map(e => '<li>' + esc(e) + '</li>').join('') + '</ul>';
    c.trips.forEach(t => {
      h += '<div class="pop-trip"><div class="pop-s">📷 ' + esc(t.title) + ' · ' + esc(t.date) + '</div><div class="pop-thumbs">';
      t.photos.slice(0, 6).forEach((ph, i) => {
        const enc = /\.enc(\?|$)/.test(ph.src);
        h += enc
          ? '<img class="locked-img" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" data-enc="' + esc(ph.src) + '" alt="" draggable="false" data-trip="' + esc(t.id) + '" data-i="' + i + '">'
          : '<img src="' + esc(ph.src) + '" alt="" draggable="false" data-trip="' + esc(t.id) + '" data-i="' + i + '">';
      });
      h += '</div><a class="pop-more" href="' + esc(t.url) + '">Open trip page →</a></div>';
    });
    if (!c.trips.length) h += '<div class="pop-s pop-nophotos">No photos added yet</div>';
    h += '<a class="pop-gmaps" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + c.lat + ',' + c.lng + '">Open in Google Maps ↗</a>';
    return h + '</div>';
  }

  function showCities(list) {
    cityLayer.clearLayers();
    list.forEach(c => {
      const cls = c.trips.length ? 'pin-trip' : (c.kind === 'home' ? 'pin-home' : 'pin-place');
      const m = L.marker([c.lat, c.lng], {
        icon: L.divIcon({ className: 'map-pin ' + cls, iconSize: [16, 16], iconAnchor: [8, 8], popupAnchor: [0, -8] }),
        zIndexOffset: c.trips.length ? 1000 : 0
      }).bindPopup(cityPopup(c), { maxWidth: 280, minWidth: 220 })
        .bindTooltip(esc(c.name), { direction: 'top', offset: [0, -8], className: 'map-tip' });
      m.on('popupopen', e => {
        window.PhotoLock.hydrate(e.popup.getElement());
        tick();
        e.popup.getElement().querySelectorAll('img[data-trip]').forEach(im => im.addEventListener('click', () => {
          const t = c.trips.find(x => x.id === im.dataset.trip);
          if (t && window.openLightbox) window.openLightbox(t.photos, +im.dataset.i);
        }));
      });
      c.marker = m;
      cityLayer.addLayer(m);
    });
  }

  function renderChips() {
    if (!chips) return;
    if (!current) {
      const names = Array.from(visited).sort();
      chips.innerHTML = names.map(n => {
        const k = citiesIn(n).length;
        return '<button class="chip map-chip" data-country="' + esc(n) + '">' + esc(n) + (k ? ' <span>' + k + '</span>' : '') + '</button>';
      }).join('');
      chips.querySelectorAll('[data-country]').forEach(b => b.addEventListener('click', () => selectCountry(b.dataset.country)));
    } else {
      const cs = citiesIn(current);
      chips.innerHTML = cs.length
        ? cs.map((c, i) => '<button class="chip map-chip" data-city="' + i + '">' + (c.trips.length ? '📷 ' : '') + esc(c.name) + '</button>').join('')
        : '<span class="page-meta">No cities added for ' + esc(current) + ' yet.</span>';
      chips.querySelectorAll('[data-city]').forEach(b => b.addEventListener('click', () => {
        const c = cs[+b.dataset.city];
        map.flyTo([c.lat, c.lng], Math.max(map.getZoom(), 8), { duration: 0.8 });
        map.once('moveend', () => c.marker && c.marker.openPopup());
      }));
    }
  }

  function renderCrumbs() {
    crumbs.innerHTML = '<button class="crumb" data-world>🌍 World</button>' +
      (current ? '<span class="crumb-sep">›</span><span class="crumb crumb-on">' + esc(current) + '</span>' : '');
    crumbs.querySelector('[data-world]').addEventListener('click', showWorld);
  }

  function selectCountry(name) {
    current = name;
    if (location.hash.slice(1) !== encodeURIComponent(name)) history.replaceState(null, '', '#' + encodeURIComponent(name));
    countryLayer.setStyle(f => f.properties.name === name
      ? { color: '#d49a20', weight: 2.5, fillColor: '#e8c060', fillOpacity: 0.06 }
      : Object.assign(baseStyle(f), { fillOpacity: 0, opacity: 0.2 }));
    showCities(citiesIn(name));
    const b = countryBounds(name);
    if (b) map.flyToBounds(b, { padding: [40, 40], maxZoom: 6, duration: 0.9 });
    renderCrumbs(); renderChips(); tick();
  }

  function showWorld() {
    current = null;
    history.replaceState(null, '', location.pathname);
    map.closePopup();
    countryLayer.setStyle(baseStyle);
    showCities([]);
    map.flyTo([30, 15], 2, { duration: 0.9 });
    renderCrumbs(); renderChips(); tick();
  }

  // ── Live local time and time zone
  const HOME_TZ = 'Europe/Prague';
  function timeIn(tz) {
    const d = new Date();
    try {
      const time = d.toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
      const day = d.toLocaleDateString('en-GB', { timeZone: tz, weekday: 'short', day: 'numeric', month: 'short' });
      const part = (opt) => (new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: tz }, opt)).formatToParts(d).find(p => p.type === 'timeZoneName') || {}).value || '';
      const abbr = part({ timeZoneName: 'short' });
      let off = ''; try { off = part({ timeZoneName: 'longOffset' }).replace('GMT', 'UTC') || 'UTC'; } catch (e) {}
      if (off === 'UTC' || off === '') off = 'UTC±00:00';
      return { time, day, abbr: /^GMT|^UTC/.test(abbr) ? '' : abbr, off, tz };
    } catch (e) { return null; }
  }
  const tzLabel = t => t.tz.split('/').pop().replace(/_/g, ' ');
  function clockHtml(label, t) {
    return '<span class="clk"><span class="clk-l">' + esc(label) + '</span> <b>' + t.time + '</b> <span class="clk-z">' +
      (t.abbr ? esc(t.abbr) + ' · ' : '') + esc(t.off) + ' · ' + esc(t.day) + '</span></span>';
  }
  const clock = document.getElementById('mapClock');
  function tick() {
    if (clock) {
      let h = '🕐 ';
      if (!current) {
        const home = timeIn(HOME_TZ), you = timeIn(Intl.DateTimeFormat().resolvedOptions().timeZone);
        h += clockHtml('Prague', home);
        if (you && you.tz !== HOME_TZ) h += clockHtml('Your time', you);
      } else {
        const zones = [];
        citiesIn(current).forEach(c => { if (c.tz && !zones.includes(c.tz)) zones.push(c.tz); });
        h += zones.length
          ? zones.map(z => { const t = timeIn(z); return t ? clockHtml(zones.length > 1 ? tzLabel(t) : current, t) : ''; }).join('')
          : '<span class="clk-z">No time zone set</span>';
      }
      clock.innerHTML = h;
    }
    document.querySelectorAll('.pop-time[data-tz]').forEach(el => {
      const t = timeIn(el.dataset.tz);
      if (t) el.innerHTML = '🕐 <b>' + t.time + '</b> ' + (t.abbr ? esc(t.abbr) + ' · ' : '') + esc(t.off) + '<br><span>' + esc(t.day) + ' · ' + esc(t.tz) + '</span>';
    });
  }
  setInterval(tick, 1000);

  function stats() {
    const box = document.getElementById('mapStats');
    if (!box) return;
    const nEvents = cities.reduce((a, c) => a + c.events.length, 0);
    const nPhotos = (D.trips || []).reduce((a, t) => a + t.photos.length, 0);
    box.innerHTML = '<span><b>' + visited.size + '</b> countries</span><span><b>' + cities.length + '</b> cities</span>' +
      '<span><b>' + nEvents + '</b> meetings &amp; visits</span><span><b>' + nPhotos + '</b> photos</span>';
  }

  fetch(D.geojson).then(r => r.json()).then(geo => {
    countryLayer = L.geoJSON(geo, {
      style: baseStyle,
      onEachFeature: (f, layer) => {
        const n = f.properties.name;
        layersByCountry[n] = layer;
        if (!visited.has(n)) { layer.options.interactive = false; return; }
        const k = citiesIn(n).length;
        layer.bindTooltip('<b>' + esc(n) + '</b>' + (k ? '<br>' + k + (k > 1 ? ' cities' : ' city') : ''), { sticky: true, className: 'map-tip' });
        layer.on('mouseover', () => { if (n !== current) layer.setStyle({ fillOpacity: 0.65 }); });
        layer.on('mouseout', () => { if (n !== current) layer.setStyle({ fillOpacity: current ? 0 : 0.4 }); });
        layer.on('click', e => { L.DomEvent.stopPropagation(e); selectCountry(n); });
      }
    }).addTo(map);
    countryLayer.bringToBack();

    // Deep links: /map/#India, or /map/#trip-id from a trip page
    const h = decodeURIComponent(location.hash.slice(1));
    const trip = (D.trips || []).find(t => t.id === h);
    if (trip && trip.country) {
      selectCountry(trip.country);
      map.once('moveend', () => { const c = byName[trip.city]; if (c && c.marker) c.marker.openPopup(); });
    } else if (visited.has(h)) selectCountry(h);
    else { renderCrumbs(); renderChips(); }
  });
  stats(); tick();
})();
