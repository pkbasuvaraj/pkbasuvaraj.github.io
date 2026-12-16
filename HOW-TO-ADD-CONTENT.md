# How to add trips, blog posts and map places

The site is built by GitHub Pages with Jekyll. There is no PHP and nothing to
install: you add a file on GitHub (or on your computer and push), and the site
rebuilds itself in about a minute.

## Add an official trip with photos (password-locked)

Trip photos are private: the site stores them encrypted and only shows them
after a visitor types the photo password. They are also resized, watermarked
with "© Praveen Basuvaraj", and right-click / drag / save is switched off.

1. Put your original photos on your computer in `photos_private/<trip-name>/`,
   e.g. `photos_private/agu-2026/poster.jpg`. This folder is never uploaded.
2. Make sure your password is in `tools/photo_password.txt` (never uploaded).
3. Run `python tools/protect_photos.py` (needs `pip install pillow cryptography`).
   It writes locked copies to `photos/locked/agu-2026/` and prints the lines
   for step 4.
4. Create `_trips/agu-2026.md`:

```markdown
---
title: "AGU Fall Meeting 2026"
date: 2026-12-07
location: "San Francisco, CA, USA"
city: "San Francisco, CA, USA"     # same as a name in _data/places.yml to share its map pin
country: United States of America   # same spelling as in _data/countries.yml
type: official                      # official or personal (vacation)
timezone: America/Los_Angeles
lat: 37.7840
lng: -122.4010
cover: /photos/locked/agu-2026/poster.jpg.enc
photos:
  - file: /photos/locked/agu-2026/poster.jpg.enc
    caption: "Presenting my MAVEN poster"
  - file: /photos/locked/agu-2026/moscone.jpg.enc
    caption: "Moscone Center"
---

A few lines about the trip, in normal Markdown.
```

5. Commit and push `_trips/agu-2026.md` and the `photos/locked/agu-2026/` folder.
   Never upload the original photos.

The trip then shows up on **Official Trips**, on the **Home** page and on the
**Travel Map**: click the country, then the city, to see the photos.

To change the photo password: put the new password in `tools/photo_password.txt`,
delete `assets/data/photo_lock.json` and the `photos/locked` folder, run the
script again, and push.

## Write a research note (Scientific Interest page)

Create a file in `_posts` named `YEAR-MONTH-DAY-short-title.md`,
e.g. `_posts/2026-12-20-agu-highlights.md`:

```markdown
---
title: "Highlights from AGU 2026"
tags: [conference, mars]
image: /photos/trips/agu-2026/poster.jpg   # optional banner image
---

Your text here. Add a picture anywhere with:

![Caption text](/photos/trips/agu-2026/moscone.jpg)
```

## Countries and cities on the map

- Countries you have visited are listed in `_data/countries.yml`. They light up
  on the Travel Map; clicking one zooms in to its cities.
- Cities are listed in `_data/places.yml`. Copy a block and change the name,
  `type` (institute, official or personal), `country`, `timezone`, `lat`, `lng`
  and events. Gold = institute, blue = official, green = vacation.

## Change the sidebar

The left sidebar is in `_includes/sidebar.html`. Each line like
`<a href="..." class="sb-link">...</a>` is one menu item.

## Preview on your own computer (optional)

```
gem install jekyll jekyll-feed
jekyll serve
```
then open http://localhost:4000
