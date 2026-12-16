# How to add trips, blog posts and map places

The site is built by GitHub Pages with Jekyll. There is no PHP and nothing to
install: you add a file on GitHub (or on your computer and push), and the site
rebuilds itself in about a minute.

## Add an official trip with photos

1. Upload your photos to a new folder, e.g. `photos/trips/agu-2026/`
   (on GitHub: **Add file → Upload files**, and type the folder name in the path).
   Tip: resize big phone photos to about 2000 px wide first so pages load fast.
2. Create a file in the `_trips` folder, e.g. `_trips/agu-2026.md`, with this inside:

```markdown
---
title: "AGU Fall Meeting 2026"
date: 2026-12-07
location: "San Francisco, CA, USA"
lat: 37.7840          # right-click the place in Google Maps to copy lat, lng
lng: -122.4010
cover: /photos/trips/agu-2026/poster.jpg
photos:
  - file: /photos/trips/agu-2026/poster.jpg
    caption: "Presenting my MAVEN poster"
  - file: /photos/trips/agu-2026/moscone.jpg
    caption: "Moscone Center"
---

A few lines about the trip, in normal Markdown.
```

The trip then shows up on the **Official Trips** page, on the **Home** page
(latest three) and as a red pin on the **Travel Map**.
The file name (`agu-2026`) becomes the web address: `/trips/agu-2026/`.

## Write a blog post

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

## Add a place to the map without a trip page

Conferences and visits without photos are listed in `_data/places.yml`.
Copy one of the blocks there and change the name, `lat`, `lng` and events.

## Change the sidebar

The left sidebar is in `_includes/sidebar.html`. Each line like
`<a href="..." class="sb-link">...</a>` is one menu item.

## Preview on your own computer (optional)

```
gem install jekyll jekyll-feed
jekyll serve
```
then open http://localhost:4000
