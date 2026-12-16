---
title: "Holes in the Martian ionosphere: what we know about plasma depletion events"
kicker: "Research note · Martian ionosphere"
order: 1
icon: "🔴"
color: "#e0603a"
summary: "Sudden, tenfold drops in plasma density seen by MAVEN and Mars Express. How we found them, what three papers have shown, and what is still open."
tags: [mars, maven, mars-express, ionosphere]
---

<div class="note-stats">
  <div><b>≥ 10×</b><span>drop in plasma density inside an event</span></div>
  <div><b>1,000+</b><span>events in MAVEN data, 2014 to 2021</span></div>
  <div><b>150–500 km</b><span>typical altitude range</span></div>
  <div><b>up to 750 km</b><span>size seen with MAVEN and Mars Express together</span></div>
  <div><b>hours</b><span>how long one event can last</span></div>
  <div><b>18–30 h</b><span>repeat time of 80 recurring events</span></div>
</div>

## What is a plasma depletion event?

Mars has no global magnetic field, but it does have an ionosphere: a layer of charged gas made mostly by sunlight ionising the upper atmosphere. When NASA's **MAVEN** spacecraft flies through it, the plasma density usually changes smoothly with altitude. Sometimes, though, the density **suddenly falls by a factor of ten or more** and then recovers a little later along the orbit. We call these sudden drops **plasma depletion events (PDEs)**.

Inside a PDE every ion species drops together, the electron temperature jumps up, and electrostatic waves become much stronger. They look like bubbles or holes in the ionosphere.

<figure class="note-fig">
<svg viewBox="0 0 720 300" role="img" aria-label="Schematic of a plasma depletion event along a spacecraft pass">
  <defs>
    <linearGradient id="pdeBg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e0603a" stop-opacity="0.14"/><stop offset="1" stop-color="#e0603a" stop-opacity="0"/></linearGradient>
  </defs>
  <rect x="300" y="20" width="140" height="240" fill="url(#pdeBg)" rx="6"/>
  <text x="370" y="38" text-anchor="middle" fill="#e0603a" font-size="13" font-weight="700">depletion</text>
  <line x1="60" y1="260" x2="690" y2="260" stroke="#8a94a8"/>
  <line x1="60" y1="20" x2="60" y2="260" stroke="#8a94a8"/>
  <text x="375" y="288" text-anchor="middle" fill="#a8b0c0" font-size="13">time along the spacecraft orbit →</text>
  <path d="M60 80 C 160 78, 240 84, 300 88 C 320 92, 330 170, 345 196 C 360 210, 385 210, 398 196 C 412 170, 420 96, 440 90 C 520 84, 620 86, 690 88" fill="none" stroke="#7eb8ff" stroke-width="3"/>
  <text x="80" y="70" fill="#7eb8ff" font-size="13" font-weight="700">ion and electron density</text>
  <path d="M371 92 L371 200" stroke="#7eb8ff" stroke-dasharray="4 4"/>
  <text x="362" y="182" fill="#7eb8ff" font-size="13" text-anchor="end">÷10 or more</text>
  <path d="M60 230 C 200 228, 280 230, 300 228 C 330 222, 340 140, 370 130 C 400 140, 412 222, 440 228 C 540 230, 640 229, 690 230" fill="none" stroke="#f0b429" stroke-width="2.5"/>
  <text x="520" y="220" fill="#f0b429" font-size="13" font-weight="700">electron temperature</text>
  <path d="M60 250 L300 250 L310 236 L318 248 L326 226 L334 244 L342 220 L350 242 L358 218 L366 240 L374 216 L382 238 L390 222 L398 244 L406 228 L414 246 L424 236 L440 250 L690 250" fill="none" stroke="#a78bfa" stroke-width="2"/>
  <text x="520" y="247" fill="#a78bfa" font-size="13" font-weight="700">wave activity</text>
</svg>
<figcaption>Sketch (not real data) of what MAVEN sees when it crosses a PDE: density drops by ten times or more, electron temperature rises, and electrostatic wave power grows by up to a hundred times.</figcaption>
</figure>

## Where do they happen?

<figure class="note-fig">
<svg viewBox="0 0 720 340" role="img" aria-label="Schematic of Mars with dayside and nightside ionosphere and depletion bubbles">
  <defs>
    <radialGradient id="sunG"><stop offset="0" stop-color="#fff3c4"/><stop offset="1" stop-color="#f0b429" stop-opacity="0"/></radialGradient>
    <linearGradient id="dayNight" x1="0" x2="1"><stop offset="0.45" stop-color="#c8643c"/><stop offset="0.55" stop-color="#3a1d16"/></linearGradient>
    <linearGradient id="iono" x1="0" x2="1"><stop offset="0.4" stop-color="#7eb8ff" stop-opacity="0.45"/><stop offset="0.6" stop-color="#7eb8ff" stop-opacity="0.12"/></linearGradient>
  </defs>
  <circle cx="40" cy="170" r="70" fill="url(#sunG)"/>
  <text x="25" y="270" fill="#f0b429" font-size="13">Sun</text>
  <g stroke="#f0b429" stroke-opacity="0.5"><line x1="95" y1="120" x2="200" y2="120"/><line x1="95" y1="170" x2="200" y2="170"/><line x1="95" y1="220" x2="200" y2="220"/></g>
  <ellipse cx="400" cy="170" rx="250" ry="120" fill="none" stroke="#a8b0c0" stroke-dasharray="5 5"/>
  <text x="560" y="60" fill="#a8b0c0" font-size="13">MAVEN orbit</text>
  <circle cx="400" cy="170" r="118" fill="url(#iono)"/>
  <text x="300" y="44" fill="#7eb8ff" font-size="13">ionosphere</text>
  <circle cx="400" cy="170" r="92" fill="url(#dayNight)"/>
  <text x="330" y="175" fill="#fff" font-size="14" font-weight="700">day</text>
  <text x="430" y="175" fill="#c9cfdb" font-size="14" font-weight="700">night</text>
  <g fill="#050810" stroke="#e0603a" stroke-width="2">
    <ellipse cx="505" cy="110" rx="17" ry="9" transform="rotate(-40 505 110)"/>
    <ellipse cx="514" cy="200" rx="18" ry="9" transform="rotate(35 514 200)"/>
    <ellipse cx="470" cy="262" rx="15" ry="8" transform="rotate(70 470 262)"/>
    <ellipse cx="300" cy="86" rx="12" ry="6" transform="rotate(30 300 86)"/>
  </g>
  <g fill="none" stroke="#2dd4bf" stroke-width="1.5" stroke-opacity="0.8">
    <path d="M470 250 q 30 -40 60 -10"/><path d="M462 258 q 40 -60 80 -10"/>
  </g>
  <text x="560" y="300" fill="#2dd4bf" font-size="13">crustal magnetic fields</text>
  <text x="545" y="150" fill="#e0603a" font-size="13" font-weight="700">depletions: mostly nightside,</text>
  <text x="545" y="168" fill="#e0603a" font-size="13" font-weight="700">often above crustal fields</text>
</svg>
<figcaption>Sketch (not to scale). Most PDEs are found on the nightside and over regions with strong crustal magnetic fields, but they also appear on the dayside. They are stretched more horizontally than vertically.</figcaption>
</figure>

## What our papers have shown

<div class="note-timeline">
  <div class="nt-item">
    <div class="nt-year">2022</div>
    <div>
      <b><a href="https://doi.org/10.1029/2022JE007302" target="_blank" rel="noopener">Ionospheric plasma depletions at Mars observed by MAVEN</a></b> <span class="nt-j">JGR Planets 127(11)</span>
      <ul>
        <li>Built an automated method to find PDEs in MAVEN plasma and magnetic field data.</li>
        <li>About 580 events in 8,619 orbits (October 2014 to May 2021), in every season.</li>
        <li>All ion species drop together, by up to ten times, and the electron temperature jumps.</li>
        <li>Mostly on the nightside, at about 150 to 500 km.</li>
        <li>From the spacecraft speed and event duration, they are bubble-like and longer horizontally than vertically.</li>
      </ul>
    </div>
  </div>
  <div class="nt-item">
    <div class="nt-year">2024</div>
    <div>
      <b><a href="https://doi.org/10.1029/2023JE008227" target="_blank" rel="noopener">On the formation mechanism of Martian dayside ionospheric PDEs</a></b> <span class="nt-j">JGR Planets 129(6)</span>
      <ul>
        <li>Focused on the dayside events, where sunlight should keep refilling the plasma.</li>
        <li>Dayside PDEs come with stronger electrostatic fluctuations.</li>
        <li>Inside the depletions the magnetic field changes little, while low-frequency wave power rises by up to two orders of magnitude.</li>
        <li>Proposed mechanism: ambipolar diffusion, set off by a sudden escape of suprathermal electrons.</li>
      </ul>
    </div>
  </div>
  <div class="nt-item">
    <div class="nt-year">2025</div>
    <div>
      <b><a href="https://doi.org/10.1029/2025JE008934" target="_blank" rel="noopener">Spatial and temporal extent of PDEs in the ionosphere of Mars</a></b> <span class="nt-j">JGR Planets 130(10)</span>
      <ul>
        <li>Extended catalogue: more than 1,000 PDEs in MAVEN data.</li>
        <li>80 PDEs showed up again at the same place 18 to 30 hours later, so some events recur.</li>
        <li>First multi-spacecraft view: MAVEN together with Mars Express.</li>
        <li>A single PDE can span up to 750 km and last several hours.</li>
      </ul>
    </div>
  </div>
  <div class="nt-item nt-next">
    <div class="nt-year">Next</div>
    <div>
      <b>Observations meet modelling</b>
      <ul>
        <li>Combining MAVEN observations with numerical simulations (AGU Fall Meeting 2026, with W.-L. Tseng, D. Píša and I. Lai).</li>
        <li>The <a href="{{ '/science/gacr-project-plasma-irregularities-mars/' | relative_url }}">GAČR project (2027 to 2029)</a> will test the formation mechanisms and measure how much these events matter for atmospheric escape.</li>
      </ul>
    </div>
  </div>
</div>

## Why it matters

- **Atmospheric escape.** Mars lost most of its atmosphere to space. Large holes in the ionosphere change where and how charged particles can leave.
- **Radio links and radar.** Spacecraft radio signals and orbital radars pass through the ionosphere, so large density holes can disturb them.
- **Plasma physics.** PDEs are a natural laboratory for plasma instabilities on a planet without a global magnetic field.

<p class="note-small">Numbers come from the papers listed above and their conference abstracts. Please see the papers for the exact definitions and methods.</p>
