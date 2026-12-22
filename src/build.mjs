// Static site generator for lemmyinc.com.
// Validates every locale against the Valibot SSoT schema, then writes
// prerendered HTML for "/" + 8 locale routes, 404.html, robots.txt,
// sitemap.xml, llms.txt and llms-full.txt into the repo root (the web root).
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { flattenIssues, parseLocale } from './schema.mjs';
import { locales } from './locales.mjs';
import {
  DEFAULT_LOCALE, EMAIL, FACTS, FONT_FAMILIES, HAND_TEXT, LASTMOD, LOCALES, ORIGIN, ROUTES, localeUrl,
} from './site.mjs';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

// ---------- helpers ----------
const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ESC[c]);
let SEP = '<br>';
const lines = (arr) => arr.map(esc).join(SEP);
const mailto = (subject) => `mailto:${EMAIL}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`;
const scriptGroup = (code) =>
  code === 'ja' ? 'ja' : code === 'ko' ? 'ko' : code === 'zh-Hans' ? 'zh-hans' : code === 'zh-Hant' ? 'zh-hant' : 'latin';
const localeMeta = (code) => LOCALES.find((l) => l.code === code);

// Inline icons (markup only; colours come from currentColor in styles.css).
const ICON_CHEVRON = '<svg class="ico-chevron" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true" focusable="false"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_CLOSE = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const ICON_COPY = '<svg class="ico-copy" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><rect x="5.5" y="5.5" width="8" height="8" rx="2" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M10.5 3.5v-.5a1.5 1.5 0 0 0-1.5-1.5H4A1.5 1.5 0 0 0 2.5 3v5A1.5 1.5 0 0 0 4 9.5h.5" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
const ICON_CHECK = '<svg class="ico-check" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const ICON_PLUS = '<svg class="qa-icon" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path class="qa-icon-v" d="M8 3v10" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><path d="M3 8h10" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';

// ---------- images ----------
const manifest = JSON.parse(await readFile(join(ROOT, 'assets/images/manifest.json'), 'utf8'));
const IMG = {
  hero: { name: 'hero-golden-hour', sizes: '(min-width: 1024px) 50vw, 100vw' },
  card: { name: 'card-palace-dusk', sizes: '(min-width: 1024px) 200px, (min-width: 700px) 180px, 120px' },
  about: { name: 'about-alley', sizes: '(min-width: 1024px) 450px, 100vw' },
  band: { name: 'band-sunset-rooftops', sizes: '100vw' },
  cta: { name: 'cta-skytree-sunset', sizes: '(min-width: 1024px) 90vw, 100vw' },
};
const picture = (slot, { alt = '', cls = '', eager = false } = {}) => {
  const { name, sizes } = IMG[slot];
  const m = manifest[name];
  if (!m) throw new Error(`image manifest has no entry for ${name}; run npm run images`);
  const set = (ext) => m.variants.map((x) => `/assets/images/${name}-${x.w}.${ext} ${x.w}w`).join(', ');
  const largest = m.variants[m.variants.length - 1];
  const fallback = m.variants[Math.min(1, m.variants.length - 1)];
  const loading = eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
  return `<picture class="${cls}"><source type="image/webp" srcset="${set('webp')}" sizes="${sizes}"><img src="/assets/images/${name}-${fallback.w}.jpg" srcset="${set('jpg')}" sizes="${sizes}" width="${largest.w}" height="${largest.h}" alt="${esc(alt)}" ${loading} decoding="async"></picture>`;
};
export const OG_IMAGE = (() => {
  const m = manifest['hero-golden-hour'];
  const v = m.variants.find((x) => x.w === 1400) || m.variants[0];
  return { url: `${ORIGIN}/assets/images/hero-golden-hour-${v.w}.jpg`, w: v.w, h: v.h };
})();

// ---------- asset fingerprints (cache busting) ----------
const fingerprint = async (rel) => createHash('sha256').update(await readFile(join(ROOT, rel))).digest('hex').slice(0, 10);
const CSS_V = await fingerprint('assets/styles.css');
const JS_V = await fingerprint('assets/app.js');

const fontHref = (code) => {
  const fams = FONT_FAMILIES[code] || FONT_FAMILIES.latin;
  return `https://fonts.googleapis.com/css2?${fams.map((f) => `family=${f}`).join('&')}&display=swap`;
};
const HAND_HREF = `https://fonts.googleapis.com/css2?family=Klee+One:wght@400&display=swap&text=${encodeURIComponent(HAND_TEXT)}`;
const SATOSHI_HREF = 'https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap';

// ---------- JSON-LD ----------
export const jsonLd = (t, route) => {
  const org = `${ORIGIN}/#organization`;
  const graph = [
    {
      '@type': 'Organization',
      '@id': org,
      name: FACTS.legalNameEn,
      legalName: FACTS.legalNameJa,
      alternateName: [FACTS.legalNameJa, 'lemmy'],
      url: `${ORIGIN}/`,
      email: EMAIL,
      foundingDate: FACTS.founded,
      description: t.about.body,
      address: {
        '@type': 'PostalAddress',
        streetAddress: FACTS.streetEn,
        addressLocality: FACTS.locality,
        addressRegion: FACTS.region,
        postalCode: FACTS.postalCode,
        addressCountry: FACTS.country,
      },
      employee: {
        '@type': 'Person',
        name: FACTS.ceoEn,
        alternateName: FACTS.ceoJa,
        jobTitle: t.company.ceoRole,
      },
      contactPoint: { '@type': 'ContactPoint', email: EMAIL, contactType: 'customer inquiries' },
    },
    {
      '@type': 'WebSite',
      '@id': `${ORIGIN}/#website`,
      url: `${ORIGIN}/`,
      name: FACTS.legalNameEn,
      alternateName: FACTS.legalNameJa,
      inLanguage: LOCALES.map((l) => l.hreflang),
      publisher: { '@id': org },
    },
    {
      '@type': 'Service',
      '@id': `${ORIGIN}/#spinspread`,
      name: FACTS.service,
      serviceType: t.jsonld.serviceType,
      description: t.qa.items[1].a,
      provider: { '@id': org },
      areaServed: { '@type': 'Country', name: 'Japan' },
      audience: { '@type': 'BusinessAudience', audienceType: t.jsonld.audience },
      url: route.url,
    },
    {
      '@type': 'FAQPage',
      '@id': `${route.url}#faq`,
      url: route.url,
      inLanguage: localeMeta(t.code).hreflang,
      isPartOf: { '@id': `${ORIGIN}/#website` },
      about: { '@id': org },
      mainEntity: t.qa.items.map((it) => ({
        '@type': 'Question',
        name: it.q,
        acceptedAnswer: { '@type': 'Answer', text: it.a },
      })),
    },
  ];
  return { '@context': 'https://schema.org', '@graph': graph };
};
// "<" is escaped so no string can close the data block.
const ldScript = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`;

// ---------- page partials ----------
const langLinks = (current, cls) =>
  LOCALES.map((l) => {
    const cur = l.code === current ? ' aria-current="page"' : '';
    return `<li><a class="${cls}" href="/${l.slug}/" hreflang="${l.hreflang}" lang="${l.hreflang}"${cur}>${esc(l.native)}</a></li>`;
  }).join('');

const navItems = (t) => [
  ['#spinspread', t.nav.spinspread],
  ['#about', t.nav.about],
  ['#qa', t.nav.qa],
  ['#company', t.nav.company],
  ['#contact', t.nav.contact],
];

const head = (t, route) => {
  const meta = localeMeta(t.code);
  const alternates = [
    ...LOCALES.map((l) => `<link rel="alternate" hreflang="${l.hreflang}" href="${localeUrl(l)}">`),
    `<link rel="alternate" hreflang="x-default" href="${ORIGIN}/">`,
  ].join('\n');
  const ogAlt = LOCALES.filter((l) => l.code !== t.code).map((l) => `<meta property="og:locale:alternate" content="${l.og}">`).join('\n');
  return `<!doctype html>
<html lang="${meta.hreflang}" dir="ltr" data-script="${scriptGroup(t.code)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.meta.title)}</title>
<meta name="description" content="${esc(t.meta.description)}">
<meta name="robots" content="index, follow, max-image-preview:large">
<link rel="canonical" href="${route.url}">
${alternates}
<meta name="theme-color" content="#EFECE6">
<meta name="color-scheme" content="light">
<meta name="format-detection" content="telephone=no">
<meta property="og:type" content="website">
<meta property="og:site_name" content="lemmy, Inc.">
<meta property="og:title" content="${esc(t.meta.title)}">
<meta property="og:description" content="${esc(t.meta.description)}">
<meta property="og:url" content="${route.url}">
<meta property="og:locale" content="${meta.og}">
${ogAlt}
<meta property="og:image" content="${OG_IMAGE.url}">
<meta property="og:image:width" content="${OG_IMAGE.w}">
<meta property="og:image:height" content="${OG_IMAGE.h}">
<meta property="og:image:alt" content="${esc(t.meta.ogImageAlt)}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://api.fontshare.com">
<link rel="preconnect" href="https://cdn.fontshare.com" crossorigin>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${esc(SATOSHI_HREF)}">
<link rel="stylesheet" href="${esc(fontHref(t.code))}">
<link rel="stylesheet" href="${esc(HAND_HREF)}">
<link rel="stylesheet" href="/assets/styles.css?v=${CSS_V}">
${ldScript(jsonLd(t, route))}
<script src="/assets/app.js?v=${JS_V}" defer></script>
</head>`;
};

const masthead = (t, route) => {
  const meta = localeMeta(t.code);
  const home = route.isDefault ? '/' : `/${meta.slug}/`;
  return `<header class="masthead">
  <a class="logo" href="${home}" aria-label="lemmy, Inc."><span>lemmy</span></a>
  <div class="masthead-tools">
    <details class="lang" data-lang-menu>
      <summary class="lang-btn"><span class="sr-only">${esc(t.ui.language)}: </span><span lang="${meta.hreflang}">${esc(meta.native)}</span>${ICON_CHEVRON}</summary>
      <ul class="lang-list">${langLinks(t.code, 'lang-link')}</ul>
    </details>
    <button class="menu-btn" type="button" aria-haspopup="dialog" aria-expanded="false" aria-controls="site-menu" data-menu-open>
      <span class="sr-only">${esc(t.ui.menu)}</span><i></i><i></i><i></i>
    </button>
  </div>
</header>`;
};

const drawer = (t) => `<dialog class="drawer" id="site-menu" aria-labelledby="site-menu-title">
  <div class="drawer-panel">
    <div class="drawer-top">
      <p class="drawer-title" id="site-menu-title">lemmy<span class="sr-only"> — ${esc(t.ui.menu)}</span></p>
      <button class="drawer-close" type="button" data-menu-close aria-label="${esc(t.ui.close)}">${ICON_CLOSE}</button>
    </div>
    <nav class="drawer-nav" aria-label="${esc(t.ui.primaryNav)}">
      <ol>${navItems(t).map(([href, label], i) => `<li><a href="${href}" data-menu-link><span class="drawer-no" aria-hidden="true">0${i + 1}</span>${esc(label)}</a></li>`).join('')}</ol>
    </nav>
    <div class="drawer-lang">
      <p class="drawer-h">${esc(t.ui.language)}</p>
      <ul>${langLinks(t.code, 'drawer-lang-link')}</ul>
    </div>
    <a class="drawer-mail" href="${mailto(t.contact.subject)}">${EMAIL}</a>
  </div>
</dialog>`;

const hero = (t) => {
  const split = (over) => `<div class="kicker"><i></i>TOKYO · MINAMI-AOYAMA</div>
        ${over ? `<p class="h1">${lines(t.hero.h1)}</p>` : `<h1 id="hero-title">${lines(t.hero.h1)}</h1>`}
        <p class="lede">${lines(t.hero.lede)}</p>`;
  return `<section class="hero" id="top" aria-labelledby="hero-title">
    <div class="hero-photo">${picture('hero', { cls: 'hero-pic', eager: true })}</div>
    <div class="split">
      <div class="base">
        ${split(false)}
      </div>
      <div class="over" aria-hidden="true">
        ${split(true)}
      </div>
    </div>
    <dl class="hero-index">
      <dt>→ NO.001</dt><dd>LEMMY, INC.</dd>
      <dt>EST.</dt><dd>2025.02</dd>
      <dt>BASE</dt><dd>TOKYO</dd>
    </dl>
    <nav class="navlist" aria-label="${esc(t.ui.primaryNav)}">
      <a href="#spinspread">/ ${esc(t.nav.spinspread)}</a>
      <a href="#about">${esc(t.nav.about)}</a>
      <a href="#company">${esc(t.nav.company)}</a>
      <a href="#contact">${esc(t.nav.contact)}</a>
    </nav>
    <article class="feat" id="spinspread" aria-labelledby="ss-title">
      ${picture('card', { alt: t.card.imgAlt, cls: 'feat-pic', eager: true })}
      <div class="fb">
        <p class="tag">→ NO.002 · SERVICE</p>
        <h2 class="feat-title" id="ss-title">SpinSpread</h2>
        <p class="feat-text">${lines(t.card.text)}</p>
        <a class="pill" href="#contact">${esc(t.card.cta)}</a>
      </div>
    </article>
    <div class="dots" aria-hidden="true"><i class="on"></i><i></i><i></i></div>
  </section>`;
};

const about = (t) => `<section class="sec" id="about" aria-labelledby="about-title">
    <div class="about">
      <div class="lbl"><p>/ About</p><small>→ NO.003</small><span class="hand" lang="ja">${HAND_TEXT}</span></div>
      <div class="about-copy">
        <h2 class="h2" id="about-title">${lines(t.about.h2)}</h2>
        <p class="body">${esc(t.about.body)}</p>
        <p class="sig"><i></i><span>SPINSPREAD · TIKTOK-FIRST · TOKYO</span></p>
      </div>
      <figure class="about-fig">
        ${picture('about', { alt: t.about.imgAlt, cls: 'about-pic' })}
        <figcaption>${esc(t.about.figcaption)}</figcaption>
      </figure>
    </div>
  </section>`;

const band = (t) => `<section class="band" aria-labelledby="band-title">
    ${picture('band', { cls: 'band-pic' })}
    <div class="in">
      <p class="bk"><i></i>TOKYO, AT DUSK<i></i></p>
      <h2 id="band-title">${lines(t.band.h2)}</h2>
      <p class="cap">${esc(t.band.cap)}</p>
    </div>
  </section>`;

const contact = (t) => `<section class="cta" id="contact" aria-labelledby="contact-title">
    <div class="cta-card">
      ${picture('cta', { cls: 'cta-pic' })}
      <div class="cta-in">
        <div class="cta-top"><p class="lbl">/ Contact</p><span>INQUIRY · → NO.005</span></div>
        <div>
          <h2 id="contact-title">${lines(t.contact.h2)}</h2>
          <p class="sub">${lines(t.contact.sub)}</p>
          <div class="cta-row">
            <a class="pill pill-light" href="${mailto(t.contact.subject)}">${esc(t.contact.cta)}</a>
            <div class="mail">
              <a class="ml" href="${mailto(t.contact.subject)}">${EMAIL}</a>
              <button class="copy" type="button" data-copy="${EMAIL}" data-label="${esc(t.ui.copy)}" data-copied="${esc(t.ui.copied)}" data-announce="${esc(t.ui.copiedAnnounce)}" data-failed="${esc(t.ui.copyFailed)}">${ICON_COPY}${ICON_CHECK}<span class="copy-label">${esc(t.ui.copy)}</span></button>
            </div>
          </div>
          <p class="sr-only" role="status" aria-live="polite" aria-atomic="true" data-copy-status></p>
        </div>
      </div>
    </div>
  </section>`;

const qa = (t) => `<section class="qa" id="qa" aria-labelledby="qa-title">
    <div class="lbl"><h2 id="qa-title">/ Q&amp;A<span class="lbl-sub">${esc(t.qa.title)}</span></h2><small>→ NO.006</small></div>
    <div class="qa-list">
      ${t.qa.items.map((it) => `<details class="qa-item">
        <summary><span class="qa-q">${esc(it.q)}</span>${ICON_PLUS}</summary>
        <div class="qa-a"><p>${esc(it.a)}</p></div>
      </details>`).join('\n      ')}
    </div>
  </section>`;

const company = (t) => `<section class="company" id="company" aria-labelledby="company-title">
    <div class="lbl"><h2 id="company-title">/ Company<span class="lbl-sub">${esc(t.company.title)}</span></h2><small>→ NO.007</small></div>
    <dl>
      <div><dt>COMPANY</dt><dd lang="ja">${FACTS.legalNameJa}</dd><dd>${FACTS.legalNameEn}</dd><dd class="dd-muted">${esc(t.company.founded)}</dd></div>
      <div><dt>CEO</dt><dd>${esc(t.company.ceoRole)}</dd><dd>${lines(t.company.ceoName)}</dd></div>
      <div><dt>ADDRESS</dt><dd>${lines(t.company.address)}</dd></div>
      <div><dt>EMAIL</dt><dd><a href="${mailto(t.contact.subject)}">${EMAIL}</a></dd></div>
    </dl>
  </section>`;

const footer = (t) => {
  const ceo = `${t.company.ceoRole} ${t.company.ceoName[0]}${t.company.ceoName[1] ? ` (${t.company.ceoName[1]})` : ''}`;
  return `<footer class="site-footer">
    <div class="f-grid">
      <div><p class="f-lead">${lines(t.hero.h1)}</p></div>
      <nav aria-label="${esc(t.ui.primaryNav)}">
        <p class="f-h">MENU</p>
        <ul>${navItems(t).map(([href, label]) => `<li><a href="${href}">${esc(label)}</a></li>`).join('')}</ul>
      </nav>
      <div>
        <p class="f-h">COMPANY</p>
        <p>${FACTS.legalNameJa} / ${FACTS.legalNameEn}<br>${esc(ceo)}<br><span lang="ja">〒${FACTS.postalCode} ${FACTS.addressJa}</span><br><a href="${mailto(t.contact.subject)}">${EMAIL}</a></p>
      </div>
    </div>
    <p class="wordmark" aria-hidden="true">lemmy.</p>
    <div class="f-bottom"><span>© 2026 lemmy, Inc.</span><a href="#top">${esc(t.ui.toTop)} ↑</a><span>TOKYO · MINAMI-AOYAMA</span></div>
  </footer>`;
};

export const renderPage = (t, route) => {
  SEP = scriptGroup(t.code) === 'latin' ? ' <br>' : '<br>';
  return `${head(t, route)}
<body>
<a class="skip" href="#main">${esc(t.ui.skip)}</a>
<div class="stage">
 <div class="sheet">
  ${masthead(t, route)}
  <main id="main" tabindex="-1">
  ${hero(t)}

  ${about(t)}

  ${band(t)}

  ${contact(t)}

  ${qa(t)}

  ${company(t)}
  </main>

  ${footer(t)}
 </div>
</div>
${drawer(t)}
</body>
</html>
`;
};

const render404 = () => `<!doctype html>
<html lang="en" dir="ltr" data-script="latin">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Page not found — lemmy, Inc.</title>
<meta name="robots" content="noindex, follow">
<meta name="theme-color" content="#EFECE6">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://api.fontshare.com">
<link rel="preconnect" href="https://cdn.fontshare.com" crossorigin>
<link rel="stylesheet" href="${esc(SATOSHI_HREF)}">
<link rel="stylesheet" href="${esc(fontHref('latin'))}">
<link rel="stylesheet" href="/assets/styles.css?v=${CSS_V}">
</head>
<body>
<div class="stage">
 <div class="sheet nf">
  <main class="nf-in">
    <p class="kicker"><i></i>404 · NOT FOUND</p>
    <h1>This page isn’t here.<br><span lang="ja">ページが見つかりません。</span></h1>
    <ul class="nf-links">${LOCALES.map((l) => `<li><a href="/${l.slug}/" hreflang="${l.hreflang}" lang="${l.hreflang}">${esc(l.native)}</a></li>`).join('')}</ul>
    <a class="pill" href="/">lemmyinc.com</a>
  </main>
 </div>
</div>
</body>
</html>
`;

// ---------- crawler & agent files ----------
const AI_BOTS = ['OAI-SearchBot', 'GPTBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-Web', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'];
export const robotsTxt = () => `# lemmyinc.com — every page is public, static HTML.
User-agent: *
Allow: /

${AI_BOTS.map((b) => `User-agent: ${b}\nAllow: /`).join('\n\n')}

Sitemap: ${ORIGIN}/sitemap.xml
`;

export const sitemapXml = () => {
  const alts = [
    ...LOCALES.map((l) => `    <xhtml:link rel="alternate" hreflang="${l.hreflang}" href="${localeUrl(l)}"/>`),
    `    <xhtml:link rel="alternate" hreflang="x-default" href="${ORIGIN}/"/>`,
  ].join('\n');
  const urls = ROUTES.map((r) => `  <url>
    <loc>${r.url}</loc>
    <lastmod>${LASTMOD}</lastmod>
${alts}
  </url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${urls}
</urlset>
`;
};

const localeIndex = () => LOCALES.map((l) => `- [${l.native}](${localeUrl(l)}) — ${l.hreflang}`).join('\n');

export const llmsTxt = () => {
  const en = locales.en;
  return `# lemmy, Inc. (株式会社lemmy)

> lemmy, Inc. is a studio in Minami-Aoyama, Tokyo, founded in February 2025, that helps overseas consumer apps find a natural place in everyday life in Japan. Its service, SpinSpread, is TikTok-first: Japanese creators share everyday moments with an app on their own accounts, clearly labeled as PR. Details are provided by email: ${EMAIL}.

株式会社lemmyは、2025年2月に設立した東京・南青山のスタジオです。SpinSpreadを通じて、日本のクリエイターの言葉で、海外のコンシューマーアプリを日本の暮らしに届けます。詳細はメール（${EMAIL}）でご案内します。

## Facts

- Legal name: ${FACTS.legalNameJa} / ${FACTS.legalNameEn}
- Service: ${FACTS.service} — ${en.jsonld.serviceType}
- CEO: ${FACTS.ceoEn} (${FACTS.ceoJa})
- Founded: February 2025
- Address: ${FACTS.addressEnLines.join(', ')} / 〒${FACTS.postalCode} ${FACTS.addressJa}
- Contact: ${EMAIL}
- For: ${en.jsonld.audience}

## Pages

- [lemmyinc.com (English, default)](${ORIGIN}/)
${localeIndex()}

## Optional

- [Full facts and Q&A in English and Japanese](${ORIGIN}/llms-full.txt)
- [Sitemap](${ORIGIN}/sitemap.xml)
`;
};

export const llmsFullTxt = () => {
  const block = (t, heading) => `## ${heading}

${t.about.body}

${t.qa.items.map((it) => `### ${it.q}\n\n${it.a}`).join('\n\n')}
`;
  return `# lemmy, Inc. (株式会社lemmy) — full facts

> Canonical facts about lemmy, Inc. and SpinSpread, mirrored from the visible text of ${ORIGIN}/. This file contains only what the site states.

## Entity

| Field | Value |
|---|---|
| Legal name | ${FACTS.legalNameJa} / ${FACTS.legalNameEn} |
| Service | ${FACTS.service} |
| CEO | ${FACTS.ceoEn} (${FACTS.ceoJa}) |
| Founded | February 2025 (2025年2月) |
| Headquarters | ${FACTS.addressEnLines.join(', ')} |
| 所在地 | 〒${FACTS.postalCode} ${FACTS.addressJa} |
| Email | ${EMAIL} |
| Website | ${ORIGIN}/ |

${block(locales.en, 'English')}
${block(locales.ja, '日本語')}
## Pages in every language

- [lemmyinc.com (English, default)](${ORIGIN}/)
${localeIndex()}
`;
};

// ---------- main ----------
export const loadLocales = () => {
  const out = {};
  const errors = [];
  for (const l of LOCALES) {
    const data = locales[l.code];
    if (!data) { errors.push(`${l.code}: missing locale`); continue; }
    const r = parseLocale(data);
    if (!r.success) errors.push(...flattenIssues(r.issues).map((m) => `${l.code}.${m}`));
    else if (r.output.code !== l.code) errors.push(`${l.code}: code mismatch (${r.output.code})`);
    else out[l.code] = r.output;
  }
  return { locales: out, errors };
};

const write = async (rel, content) => {
  const p = join(ROOT, rel);
  await mkdir(dirname(p), { recursive: true });
  await writeFile(p, content, 'utf8');
  return rel;
};

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];
if (isMain) {
  const { locales: valid, errors } = loadLocales();
  if (errors.length) {
    console.error('Locale schema validation failed:\n  ' + errors.join('\n  '));
    process.exit(1);
  }
  const written = [];
  for (const route of ROUTES) written.push(await write(route.file, renderPage(valid[route.code], route)));
  written.push(await write('404.html', render404()));
  written.push(await write('robots.txt', robotsTxt()));
  written.push(await write('sitemap.xml', sitemapXml()));
  written.push(await write('llms.txt', llmsTxt()));
  written.push(await write('llms-full.txt', llmsFullTxt()));
  console.log(`Built ${written.length} files (default locale: ${DEFAULT_LOCALE}):\n  ${written.join('\n  ')}`);
}
