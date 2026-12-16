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

/* ── Citation badges + Research at a glance (papers, citations, h-index, talks) ── */
(async function () {
  const badges = Array.from(document.querySelectorAll('.cite-badge'));
  const counts = await Promise.all(badges.map(async badge => {
    const doi = badge.getAttribute('data-doi');
    if (!doi) return null;
    const count = await fetchCitationCount(doi);
    badge.innerHTML = count !== null ? `📊 ${count} Citations` : `📊 Scholar`;
    return count;
  }));
  const set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  set('gPubs', document.querySelectorAll('#publications .pub-item').length || '–');
  set('gTalks', document.querySelectorAll('#conferences .conf-item').length || '–');
  const got = counts.filter(c => c !== null).sort((a, b) => b - a);
  if (got.length) {
    set('gCites', got.reduce((a, b) => a + b, 0));
    let h = 0; got.forEach((c, i) => { if (c >= i + 1) h = i + 1; });
    set('gH', h);
  }
})();

/* ── Mars right now: Mars Year, solar longitude Ls and heliocentric distance
      (Allison & McEwen 2000, Planet. Space Sci. 48, 215; the NASA GISS Mars24 algorithm) ── */
(function () {
  if (!document.getElementById('mLs')) return;
  const rad = Math.PI / 180;
  function marsNow() {
    const jdUT = Date.now() / 86400000 + 2440587.5;
    const jdTT = jdUT + 69.184 / 86400;
    const dt = jdTT - 2451545.0;
    const M = (19.3871 + 0.52402073 * dt) * rad;
    const aFMS = 270.3871 + 0.524038496 * dt;
    const A = [0.0071, 0.0057, 0.0039, 0.0037, 0.0021, 0.0020, 0.0018];
    const tau = [2.2353, 2.7543, 1.1177, 15.7866, 2.1354, 2.4694, 32.8493];
    const phi = [49.409, 168.173, 191.837, 21.736, 15.704, 95.528, 49.095];
    let pbs = 0;
    for (let i = 0; i < 7; i++) pbs += A[i] * Math.cos(((0.985626 * dt / tau[i]) + phi[i]) * rad);
    const eoc = (10.691 + 3.0e-7 * dt) * Math.sin(M) + 0.623 * Math.sin(2 * M) + 0.050 * Math.sin(3 * M) +
                0.005 * Math.sin(4 * M) + 0.0005 * Math.sin(5 * M) + pbs;
    const Ls = ((aFMS + eoc) % 360 + 360) % 360;
    const r = 1.52367934 * (1.00436 - 0.09309 * Math.cos(M) - 0.004336 * Math.cos(2 * M) - 0.00031 * Math.cos(3 * M) - 0.00003 * Math.cos(4 * M));
    // Mars Year 1 began on 11 April 1955 (Clancy et al. 2000); one Mars year = 686.9726 days
    const MY = Math.floor((jdTT - 2435208.5 + (Ls < 5 ? 10 : Ls > 355 ? -10 : 0)) / 686.9726) + 1;
    return { Ls, r, MY };
  }
  const seasons = ['Spring', 'Summer', 'Autumn', 'Winter'];
  function render() {
    const m = marsNow();
    document.getElementById('mMY').textContent = 'MY ' + m.MY;
    document.getElementById('mLs').textContent = m.Ls.toFixed(2) + '°';
    let season = seasons[Math.floor(m.Ls / 90)];
    if (m.Ls >= 180) season += ' · dust season';
    if (Math.abs(m.Ls - 251) < 15) season += ' · near perihelion';
    if (Math.abs(m.Ls - 71) < 15) season += ' · near aphelion';
    document.getElementById('mSeason').textContent = season;
    document.getElementById('mR').textContent = m.r.toFixed(4) + ' AU';
  }
  render(); setInterval(render, 60000);
})();

/* ── Space weather at Earth (NOAA SWPC real-time JSON) ── */
(function () {
  if (!document.getElementById('wKp')) return;
  const base = 'https://services.swpc.noaa.gov/';
  // SWPC products come as [header, ...rows] arrays or as lists of objects; turn both into objects
  const rows = j => Array.isArray(j) && Array.isArray(j[0]) ? j.slice(1).map(r => Object.fromEntries(j[0].map((k, i) => [k, r[i]]))) : (j || []);
  const last = (list, key) => { for (let i = list.length - 1; i >= 0; i--) { const v = parseFloat(list[i][key]); if (!isNaN(v)) return { v, t: list[i].time_tag }; } return null; };
  const get = u => fetch(base + u, { cache: 'no-cache' }).then(r => r.ok ? r.json() : Promise.reject()).then(rows);
  const set = (id, html, cls) => { const el = document.getElementById(id); if (el) { el.innerHTML = html; if (cls) el.className = cls; } };
  async function load() {
    try {
      const kpRows = await get('products/noaa-planetary-k-index.json').catch(() => get('json/planetary_k_index_1m.json'));
      const kp = last(kpRows, 'Kp') || last(kpRows, 'kp_index') || last(kpRows, 'estimated_kp');
      if (kp) {
        const g = kp.v >= 5 ? ' · G' + Math.min(5, Math.floor(kp.v) - 4) + ' storm' : kp.v >= 4 ? ' · active' : ' · quiet';
        set('wKp', kp.v.toFixed(2) + g, kp.v >= 5 ? 'wx-storm' : kp.v >= 4 ? 'wx-active' : 'wx-quiet');
      }
    } catch (e) { set('wKp', 'n/a'); }
    try {
      const pl = await get('products/solar-wind/plasma-1-day.json');
      const v = last(pl, 'speed'), n = last(pl, 'density');
      if (v) set('wV', Math.round(v.v) + ' km/s');
      if (n) set('wN', n.v.toFixed(1) + ' cm<sup>−3</sup>');
      if (v && v.t) set('wTime', '· updated ' + new Date(v.t.replace(' ', 'T') + (/Z$/.test(v.t) ? '' : 'Z')).toUTCString().slice(17, 22) + ' UTC');
    } catch (e) { set('wV', 'n/a'); set('wN', 'n/a'); }
    try {
      const mg = await get('products/solar-wind/mag-1-day.json');
      const bz = last(mg, 'bz_gsm');
      if (bz) set('wBz', (bz.v > 0 ? '+' : '') + bz.v.toFixed(1) + ' nT' + (bz.v < -5 ? ' · southward' : ''));
    } catch (e) { set('wBz', 'n/a'); }
  }
  load(); setInterval(load, 5 * 60000);
})();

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
    if (!t || key || t.closest('a.photo-card, a.tl-thumb')) return;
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

/* ── Travel Map: countries → cities → photos, local time and live Google map ── */
(function () {
  const el = document.getElementById('travelMap');
  const D = window.MAP_DATA;
  if (!el || !D || typeof L === 'undefined') return;

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TYPES = {
    institute: { label: 'Institute', color: '#f0b429', rank: 3 },
    official:  { label: 'Official visit', color: '#3b82f6', rank: 2 },
    personal:  { label: 'Vacation', color: '#22c55e', rank: 1 }
  };
  const typeOf = t => TYPES[t] ? t : 'official';
  const show = { institute: true, official: true, personal: true };

  // ── Cities: places from _data/places.yml plus trips (merged by city name)
  const cities = [], byName = {};
  (D.places || []).forEach(p => {
    if (p.lat == null) return;
    const c = { name: p.name, country: p.country, tz: p.timezone, lat: p.lat, lng: p.lng, type: typeOf(p.type || p.kind), events: p.events || [], trips: [] };
    cities.push(c); byName[p.name] = c;
  });
  (D.trips || []).forEach(t => {
    let c = byName[t.city];
    if (!c) { c = { name: t.city, country: t.country, tz: t.timezone, lat: t.lat, lng: t.lng, type: typeOf(t.type), events: [], trips: [] }; cities.push(c); byName[t.city] = c; }
    c.trips.push(t);
  });
  const visible = c => show[c.type];
  const citiesIn = (country, all) => cities.filter(c => c.country === country && (all || visible(c)));
  const countries = new Set(D.countries || []);
  cities.forEach(c => c.country && countries.add(c.country));
  // A country's colour is its "highest" kind of visit among the visible ones
  function countryType(n) {
    let best = null;
    citiesIn(n).forEach(c => { if (!best || TYPES[c.type].rank > TYPES[best].rank) best = c.type; });
    return best;
  }

  // ── Map and base layers (no API key needed)
  const map = L.map(el, { worldCopyJump: true, scrollWheelZoom: false, minZoom: 1, zoomSnap: 0.25, zoomControl: true }).setView([30, 15], 2);
  const cartoAttr = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';
  const bases = {
    street: L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { maxZoom: 19, subdomains: 'abcd', attribution: cartoAttr }),
    satellite: L.layerGroup([
      L.tileLayer('https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2020_3857/default/g/{z}/{y}/{x}.jpg', {
        maxZoom: 17, maxNativeZoom: 15,
        attribution: '<a href="https://s2maps.eu">Sentinel-2 cloudless</a> by EOX (Copernicus Sentinel data 2020)'
      }),
      L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png', { maxZoom: 19, subdomains: 'abcd', pane: 'shadowPane', attribution: cartoAttr })
    ]),
    dark: L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', { maxZoom: 19, subdomains: 'abcd', attribution: cartoAttr })
  };
  let base = bases.street.addTo(map);
  document.querySelectorAll('#baseSwitch button').forEach(b => b.addEventListener('click', () => {
    map.removeLayer(base); base = bases[b.dataset.base].addTo(map);
    document.querySelectorAll('#baseSwitch button').forEach(x => x.classList.toggle('on', x === b));
  }));
  map.on('click', () => map.scrollWheelZoom.enable());

  const crumbs = document.getElementById('mapCrumbs');
  const panel = document.getElementById('mapPanel');
  const cityLayer = L.layerGroup().addTo(map);
  let countryLayer = null, current = null, currentCity = null;
  const layersByCountry = {};

  function styleFor(f) {
    const n = f.properties.name, t = countries.has(n) ? countryType(n) : null;
    if (!t) return { color: 'rgba(90,120,170,0.35)', weight: 0.5, fillOpacity: 0, interactive: false };
    if (current && n !== current) return { color: TYPES[t].color, weight: 0.8, opacity: 0.4, fillColor: TYPES[t].color, fillOpacity: 0.08 };
    if (n === current) return { color: TYPES[t].color, weight: 2.5, opacity: 1, fillColor: TYPES[t].color, fillOpacity: 0.06 };
    return { color: TYPES[t].color, weight: 1.2, opacity: 1, fillColor: TYPES[t].color, fillOpacity: 0.4 };
  }

  // Main landmass of a country (so France doesn't zoom out to French Guiana), stretched to its cities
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
    citiesIn(name).forEach(c => { if (Math.abs(c.lng - (b ? b.getCenter().lng : c.lng)) < 40) b = b ? b.extend([c.lat, c.lng]) : L.latLngBounds([[c.lat, c.lng], [c.lat, c.lng]]); });
    return b;
  }

  // ── Local time and time zone
  function timeIn(tz) {
    const d = new Date();
    try {
      const time = d.toLocaleTimeString('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
      const day = d.toLocaleDateString('en-GB', { timeZone: tz, weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
      const part = opt => (new Intl.DateTimeFormat('en-US', Object.assign({ timeZone: tz }, opt)).formatToParts(d).find(p => p.type === 'timeZoneName') || {}).value || '';
      const abbr = part({ timeZoneName: 'short' });
      let off = ''; try { off = part({ timeZoneName: 'longOffset' }).replace('GMT', 'UTC'); } catch (e) {}
      if (!off || off === 'UTC') off = 'UTC±00:00';
      return { time, day, abbr: /^GMT|^UTC/.test(abbr) ? '' : abbr, off, tz };
    } catch (e) { return null; }
  }
  const zoneLine = t => (t.abbr ? esc(t.abbr) + ' · ' : '') + esc(t.off);
  function tick() {
    document.querySelectorAll('[data-clock]').forEach(el => {
      const t = timeIn(el.dataset.clock); if (!t) return;
      el.innerHTML = '<b>' + t.time + '</b><span>' + zoneLine(t) + '<br>' + esc(t.day) + '</span>';
    });
  }
  setInterval(tick, 1000);
  const clockBox = (label, tz) => '<div class="pclock"><div class="pclock-l">' + esc(label) + '</div><div class="pclock-t" data-clock="' + esc(tz) + '"></div><div class="pclock-z">' + esc(tz) + '</div></div>';
  const badge = t => '<span class="tbadge" style="--c:' + TYPES[t].color + '">' + TYPES[t].label + '</span>';

  // ── Right-hand panel
  function panelWorld() {
    const n = { institute: 0, official: 0, personal: 0 };
    cities.forEach(c => n[c.type]++);
    const you = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const list = Array.from(countries).sort().map(name => {
      const t = countryType(name);
      if (!t) return '';
      return '<button class="plist-item" data-country="' + esc(name) + '"><i style="background:' + TYPES[t].color + '"></i>' + esc(name) +
        '<span>' + citiesIn(name).length + '</span></button>';
    }).join('');
    panel.innerHTML = '<div class="ptitle">🌍 World</div>' +
      '<div class="pclocks">' + clockBox('Prague (institute)', 'Europe/Prague') + (you && you !== 'Europe/Prague' ? clockBox('Your time', you) : '') + '</div>' +
      '<div class="pcounts"><span style="--c:' + TYPES.institute.color + '"><b>' + n.institute + '</b> institute</span><span style="--c:' + TYPES.official.color + '"><b>' + n.official +
      '</b> official</span><span style="--c:' + TYPES.personal.color + '"><b>' + n.personal + '</b> vacation</span></div>' +
      '<div class="psub">Countries</div><div class="plist">' + list + '</div>';
    panel.querySelectorAll('[data-country]').forEach(b => b.addEventListener('click', () => selectCountry(b.dataset.country)));
    tick();
  }

  function panelCountry(name) {
    const cs = citiesIn(name);
    const zones = []; cs.forEach(c => { if (c.tz && !zones.includes(c.tz)) zones.push(c.tz); });
    panel.innerHTML = '<div class="ptitle">' + esc(name) + '</div>' +
      '<div class="pclocks">' + zones.map(z => clockBox(zones.length > 1 ? z.split('/').pop().replace(/_/g, ' ') : 'Local time', z)).join('') + '</div>' +
      '<div class="psub">Cities</div><div class="plist">' + cs.map((c, i) =>
        '<button class="plist-item" data-city="' + i + '"><i style="background:' + TYPES[c.type].color + '"></i>' + esc(c.name.replace(/, [^,]+$/, '')) +
        (c.trips.length ? '<span>📷</span>' : '') + '</button>').join('') + '</div>' +
      (cs.length ? '' : '<p class="pnote">Nothing to show with the current filters.</p>');
    panel.querySelectorAll('[data-city]').forEach(b => b.addEventListener('click', () => selectCity(cs[+b.dataset.city], true)));
    tick();
  }

  function gEmbed(c, kind) {
    return 'https://maps.google.com/maps?q=' + c.lat + ',' + c.lng + '&t=' + kind + '&z=' + (kind === 'k' ? 16 : 14) + '&hl=en&output=embed';
  }
  function panelCity(c) {
    const T = TYPES[c.type];
    let h = '<button class="pback" data-back>← ' + esc(c.country) + '</button>' +
      '<div class="ptitle">' + esc(c.name) + '</div>' + badge(c.type) +
      (c.tz ? '<div class="pclocks">' + clockBox('Local time', c.tz) + '</div>' : '');
    if (c.events.length) h += '<ul class="pevents">' + c.events.map(e => '<li>' + esc(e) + '</li>').join('') + '</ul>';
    c.trips.forEach(t => {
      h += '<div class="psub">📷 ' + esc(t.title) + ' · ' + esc(t.date) + '</div><div class="pthumbs">' + t.photos.map((ph, i) => {
        const enc = /\.enc(\?|$)/.test(ph.src);
        return enc
          ? '<img class="locked-img" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" data-enc="' + esc(ph.src) + '" alt="" draggable="false" data-trip="' + esc(t.id) + '" data-i="' + i + '">'
          : '<img src="' + esc(ph.src) + '" alt="" draggable="false" data-trip="' + esc(t.id) + '" data-i="' + i + '">';
      }).join('') + '</div><a class="plink" href="' + esc(t.url) + '">Open trip page →</a>';
    });
    h += '<div class="gmap"><div class="gmap-tabs"><button data-g="m" class="on">Google Map</button><button data-g="k">Satellite</button></div>' +
      '<iframe loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="' + gEmbed(c, 'm') + '" title="Google map of ' + esc(c.name) + '"></iframe></div>' +
      '<div class="pbtns">' +
      '<a class="btn-glass" target="_blank" rel="noopener" href="https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=' + c.lat + ',' + c.lng + '">🚶 Street View</a>' +
      '<a class="btn-glass" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + c.lat + ',' + c.lng + '">Google Maps ↗</a>' +
      '<a class="btn-glass" target="_blank" rel="noopener" href="https://maps.apple.com/?ll=' + c.lat + ',' + c.lng + '&q=' + encodeURIComponent(c.name) + '&t=h">Apple Maps ↗</a></div>';
    panel.innerHTML = h;
    panel.querySelector('[data-back]').addEventListener('click', () => selectCountry(c.country));
    panel.querySelectorAll('[data-g]').forEach(b => b.addEventListener('click', () => {
      panel.querySelector('.gmap iframe').src = gEmbed(c, b.dataset.g);
      panel.querySelectorAll('[data-g]').forEach(x => x.classList.toggle('on', x === b));
    }));
    panel.querySelectorAll('img[data-trip]').forEach(im => im.addEventListener('click', () => {
      const t = c.trips.find(x => x.id === im.dataset.trip);
      if (t && window.openLightbox) window.openLightbox(t.photos, +im.dataset.i);
    }));
    window.PhotoLock.hydrate(panel);
    tick();
    if (window.innerWidth < 900) panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // ── Pins
  function pinIcon(c, active) {
    return L.divIcon({
      className: 'map-pin2' + (c.trips.length ? ' has-photos' : '') + (active ? ' active' : ''),
      html: '<span style="background:' + TYPES[c.type].color + '"></span>',
      iconSize: [18, 18], iconAnchor: [9, 9]
    });
  }
  function drawPins(list) {
    cityLayer.clearLayers();
    list.forEach(c => {
      c.marker = L.marker([c.lat, c.lng], { icon: pinIcon(c, c === currentCity), zIndexOffset: c.trips.length ? 1000 : 0, riseOnHover: true })
        .bindTooltip(esc(c.name) + ' · ' + TYPES[c.type].label + (c.trips.length ? ' · 📷' : ''), { direction: 'top', offset: [0, -8], className: 'map-tip' })
        .on('click', () => selectCity(c, false));
      cityLayer.addLayer(c.marker);
    });
  }

  function renderCrumbs() {
    let h = '<button class="crumb" data-world>🌍 World</button>';
    if (current) h += '<span class="crumb-sep">›</span><button class="crumb" data-cty>' + esc(current) + '</button>';
    if (currentCity) h += '<span class="crumb-sep">›</span><span class="crumb crumb-on">' + esc(currentCity.name.replace(/, [^,]+$/, '')) + '</span>';
    crumbs.innerHTML = h;
    crumbs.querySelector('[data-world]').addEventListener('click', showWorld);
    const ct = crumbs.querySelector('[data-cty]'); if (ct) ct.addEventListener('click', () => selectCountry(current));
  }

  function selectCountry(name, keepView) {
    current = name; currentCity = null;
    history.replaceState(null, '', '#' + encodeURIComponent(name));
    countryLayer.setStyle(styleFor);
    drawPins(citiesIn(name));
    const b = countryBounds(name);
    if (b && !keepView) map.flyToBounds(b, { padding: [30, 30], maxZoom: 7, duration: 0.9 });
    renderCrumbs(); panelCountry(name);
  }
  function selectCity(c, fly) {
    if (current !== c.country) { current = c.country; countryLayer.setStyle(styleFor); drawPins(citiesIn(c.country)); }
    currentCity = c;
    cityLayer.eachLayer(m => { const cc = cities.find(x => x.marker === m); if (cc) m.setIcon(pinIcon(cc, cc === c)); });
    if (fly) map.flyTo([c.lat, c.lng], Math.max(map.getZoom(), 9), { duration: 0.8 });
    renderCrumbs(); panelCity(c);
  }
  function showWorld() {
    current = null; currentCity = null;
    history.replaceState(null, '', location.pathname);
    countryLayer.setStyle(styleFor);
    drawPins(cities.filter(visible));
    fitWorld(true);
    renderCrumbs(); panelWorld();
  }

  function fitWorld(fly) {
    const pts = cities.filter(visible).map(c => [c.lat, c.lng]);
    if (!pts.length) return map.setView([30, 15], 2);
    const b = L.latLngBounds(pts).pad(0.08);
    fly ? map.flyToBounds(b, { duration: 0.9, maxZoom: 4 }) : map.fitBounds(b, { maxZoom: 4 });
  }
  // Country outlines are coarse, so fade them out once you zoom in to city level
  map.createPane('countries').style.zIndex = 350;
  map.on('zoomend', () => { map.getPane('countries').style.opacity = map.getZoom() >= 7 ? 0 : map.getZoom() >= 6 ? 0.5 : 1; });

  // ── Filters
  document.querySelectorAll('#mapFilters input').forEach(cb => cb.addEventListener('change', () => {
    show[cb.value] = cb.checked;
    if (!countryLayer) return;
    countryLayer.setStyle(styleFor);
    if (currentCity && !visible(currentCity)) currentCity = null;
    if (current) { drawPins(citiesIn(current)); currentCity ? panelCity(currentCity) : panelCountry(current); }
    else { drawPins(cities.filter(visible)); panelWorld(); }
    stats();
  }));

  function stats() {
    const box = document.getElementById('mapStats'); if (!box) return;
    const vis = cities.filter(visible);
    const nC = new Set(vis.map(c => c.country)).size;
    const nE = vis.reduce((a, c) => a + c.events.length, 0);
    const nP = vis.reduce((a, c) => a + c.trips.reduce((b, t) => b + t.photos.length, 0), 0);
    box.innerHTML = '<span><b>' + nC + '</b> countries</span><span><b>' + vis.length + '</b> cities</span>' +
      '<span><b>' + nE + '</b> meetings &amp; visits</span><span><b>' + nP + '</b> photos</span>';
  }

  fetch(D.geojson).then(r => r.json()).then(geo => {
    countryLayer = L.geoJSON(geo, {
      pane: 'countries',
      style: styleFor,
      onEachFeature: (f, layer) => {
        const n = f.properties.name;
        layersByCountry[n] = layer;
        if (!countries.has(n)) return;
        layer.bindTooltip(() => {
          const cs = citiesIn(n), k = {};
          cs.forEach(c => k[c.type] = (k[c.type] || 0) + 1);
          return '<b>' + esc(n) + '</b><br>' + Object.keys(k).map(t => k[t] + ' ' + TYPES[t].label.toLowerCase()).join(', ');
        }, { sticky: true, className: 'map-tip' });
        layer.on('mouseover', () => { if (n !== current && countryType(n)) layer.setStyle({ fillOpacity: current ? 0.2 : 0.6 }); });
        layer.on('mouseout', () => layer.setStyle(styleFor(f)));
        layer.on('click', e => { if (!countryType(n)) return; L.DomEvent.stopPropagation(e); selectCountry(n); });
      }
    }).addTo(map);
    drawPins(cities.filter(visible));
    fitWorld(false);

    // Deep links: /map/#India, or /map/#trip-id from a trip page
    const h = decodeURIComponent(location.hash.slice(1));
    const trip = (D.trips || []).find(t => t.id === h);
    if (trip && byName[trip.city]) { selectCountry(trip.country); selectCity(byName[trip.city], false); }
    else if (countries.has(h)) selectCountry(h);
    else { renderCrumbs(); panelWorld(); }
  });
  stats();
})();
