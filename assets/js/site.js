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

/* ── Photo Lightbox (trip galleries and blog images) ── */
(function () {
  const lb = document.getElementById('lightbox');
  if (!lb) return;
  const img = document.getElementById('lbImg'), cap = document.getElementById('lbCap');
  let list = [], idx = 0;
  function show(i) {
    idx = (i + list.length) % list.length;
    img.src = list[idx].currentSrc || list[idx].src;
    cap.textContent = list[idx].dataset.caption || list[idx].alt || '';
  }
  function open(group, el) {
    list = Array.from(group.querySelectorAll('img'));
    show(list.indexOf(el));
    lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
  }
  function close() { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); }
  document.querySelectorAll('[data-gallery]').forEach(group => {
    group.querySelectorAll('img').forEach(el => el.addEventListener('click', () => open(group, el)));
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

/* ── Travel Map (Leaflet) ── */
(function () {
  const el = document.getElementById('travelMap');
  if (!el || typeof L === 'undefined') return;
  const map = L.map(el, { worldCopyJump: true, scrollWheelZoom: false }).setView([30, 20], 2);
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    maxZoom: 18, subdomains: 'abcd',
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'
  }).addTo(map);
  map.on('click', () => map.scrollWheelZoom.enable());

  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const icon = cls => L.divIcon({ className: 'map-pin ' + cls, iconSize: [16, 16], iconAnchor: [8, 8], popupAnchor: [0, -8] });
  const bounds = [], markers = {};
  let nEvents = 0;

  (window.MAP_PLACES || []).forEach(p => {
    if (p.lat == null) return;
    const ev = (p.events || []).map(e => '<li>' + esc(e) + '</li>').join('');
    nEvents += (p.events || []).length;
    L.marker([p.lat, p.lng], { icon: icon(p.kind === 'home' ? 'pin-home' : 'pin-place') })
      .bindPopup('<div class="pop"><div class="pop-t">' + esc(p.name) + '</div><ul>' + ev + '</ul></div>')
      .addTo(map);
    bounds.push([p.lat, p.lng]);
  });
  (window.MAP_TRIPS || []).forEach(t => {
    const m = L.marker([t.lat, t.lng], { icon: icon('pin-trip'), zIndexOffset: 1000 })
      .bindPopup('<a class="pop" href="' + esc(t.url) + '">' + (t.img ? '<img src="' + esc(t.img) + '" alt="">' : '') +
        '<div class="pop-t">' + esc(t.title) + '</div><div class="pop-s">📍 ' + esc(t.location) + ' · ' + esc(t.date) + '</div>' +
        '<div class="pop-more">Open photos →</div></a>', { maxWidth: 240 })
      .addTo(map);
    markers[t.id] = m;
    bounds.push([t.lat, t.lng]);
  });
  if (bounds.length) map.fitBounds(bounds, { padding: [30, 30], maxZoom: 5 });

  const id = decodeURIComponent(location.hash.slice(1));
  if (markers[id]) { map.setView(markers[id].getLatLng(), 8); markers[id].openPopup(); }

  const stats = document.getElementById('mapStats');
  if (stats) {
    const nPlaces = bounds.length;
    stats.innerHTML = '<span><b>' + (window.MAP_TRIPS || []).length + '</b> trips with photos</span>' +
      '<span><b>' + nPlaces + '</b> places</span><span><b>' + nEvents + '</b> meetings &amp; visits</span>';
  }
})();
