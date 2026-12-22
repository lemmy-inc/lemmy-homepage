# Image licenses — lemmyinc.com (v4 photography)

All five photographs are different images. Each one is marked **CC0 1.0 (Creative Commons Zero, Public Domain Dedication)** on its Wikimedia Commons file page, checked on 2026-12-21. CC0 needs no attribution, but the authors are credited below anyway.
Every file was cropped and given the same warm film grade (a warm tone, slightly lower saturation, soft contrast). The page also applies `filter: saturate(.94) contrast(1.02)` to all photos so they read as one shoot.
I looked at each image myself: none shows a person's face, and none shows a shop logo or trademark.

| Slot | File | Subject | Author | License | Source (Wikimedia Commons) | Original source |
|---|---|---|---|---|---|---|
| Hero (right half) | `assets/images/hero-golden-hour.jpg` | Roppongi Hills, Azabudai Hills and Tokyo Tower at golden hour, seen from Shibuya Stream | Syced | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Roppongi_Hills_and_Azabudai_Hills_and_Tokyo_Tower_seen_from_Shibuya_Stream.jpg | Own work by Syced |
| Hero floating SpinSpread card | `assets/images/card-palace-dusk.jpg` | Tatsumi-yagura keep, Tokyo Imperial Palace, at dusk | Pierre Blaché (Paris) | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Tatsumi-yagura,_Tokyo_Imperial_Palace_(52158185625).jpg | — |
| About photo | `assets/images/about-alley.jpg` | Alley with wooden walls, Shitamachi Museum, Ueno, Tokyo | Daderot | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Alley_-_Shitamachi_Museum-_Ueno,_Taito,_Tokyo,_Japan_-_DSC08717.JPG | Own work by Daderot |
| Full-bleed band | `assets/images/band-sunset-rooftops.jpg` | Sunset over Tokyo rooftops and towers | 康 复 (calvision) (Tokyo) | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Sunset_on_cityscape_of_Tokyo_(2015-01-19_by_calvision_@Pixabay_617627).jpg | Pixabay 617627 (Pixabay license / CC0 era), archived copy on Commons |
| Contact CTA card | `assets/images/cta-skytree-sunset.jpg` | Tokyo Skytree silhouette against the setting sun | kazuend | CC0 1.0 | https://commons.wikimedia.org/wiki/File:Kazuend_2015-07-21_(Unsplash_9iC8vOi1cCQ).jpg | https://unsplash.com/photos/9iC8vOi1cCQ |

License deed: https://creativecommons.org/publicdomain/zero/1.0/

## Files in this repo

Each original is kept untouched as `assets/images/<name>.jpg`. `scripts/optimize-images.py` writes resized WebP and progressive JPEG copies (`<name>-<width>.webp` / `.jpg`) and `assets/images/manifest.json`; the pages serve those through `<picture>` with explicit `width`/`height`. The film grade is applied in CSS (`--grade` in `assets/styles.css`).
