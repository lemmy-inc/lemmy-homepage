// Site-wide facts and locale registry. These are the only entity facts the
// generator may print. Source: lemmy-hub docs/SUMMARY.md and the Notion
// "SpinSpread Start" page (company section only — the site carries no commercial terms).

export const ORIGIN = 'https://lemmyinc.com';
export const EMAIL = 'hello.ceo@lemmyinc.com';
export const LASTMOD = '2026-12-21';

export const FACTS = {
  legalNameJa: '株式会社lemmy',
  legalNameEn: 'lemmy, Inc.',
  service: 'SpinSpread',
  ceoJa: '生田 優輔',
  ceoEn: 'Yusuke Ikuta',
  founded: '2025-02',
  postalCode: '107-0062',
  addressJa: '東京都港区南青山3-1-36 青山丸竹ビル6F',
  addressEnLines: ['6F Aoyama Marutake Bldg.', '3-1-36 Minami-Aoyama, Minato-ku', 'Tokyo 107-0062, Japan'],
  streetEn: '6F Aoyama Marutake Bldg., 3-1-36 Minami-Aoyama',
  locality: 'Minato-ku',
  region: 'Tokyo',
  country: 'JP',
};

// Order here is the order of the language switcher and of hreflang links.
// `hreflang` is the BCP 47 tag; `slug` is the URL directory.
export const LOCALES = [
  { code: 'en', hreflang: 'en', slug: 'en', native: 'English', og: 'en_US' },
  { code: 'ja', hreflang: 'ja', slug: 'ja', native: '日本語', og: 'ja_JP' },
  { code: 'ko', hreflang: 'ko', slug: 'ko', native: '한국어', og: 'ko_KR' },
  { code: 'zh-Hans', hreflang: 'zh-Hans', slug: 'zh-hans', native: '简体中文', og: 'zh_CN' },
  { code: 'zh-Hant', hreflang: 'zh-Hant', slug: 'zh-hant', native: '繁體中文', og: 'zh_TW' },
  { code: 'fr', hreflang: 'fr', slug: 'fr', native: 'Français', og: 'fr_FR' },
  { code: 'de', hreflang: 'de', slug: 'de', native: 'Deutsch', og: 'de_DE' },
  { code: 'es', hreflang: 'es', slug: 'es', native: 'Español', og: 'es_ES' },
];

export const DEFAULT_LOCALE = 'en';

export const localeUrl = (loc) => `${ORIGIN}/${loc.slug}/`;

// Every route the build emits: "/" (English, x-default) plus one per locale.
export const ROUTES = [
  { path: '/', file: 'index.html', code: DEFAULT_LOCALE, url: `${ORIGIN}/`, isDefault: true },
  ...LOCALES.map((l) => ({ path: `/${l.slug}/`, file: `${l.slug}/index.html`, code: l.code, url: localeUrl(l), isDefault: false })),
];

// Google Fonts families per script. Noto Sans JP ships on every page because
// the Company row always prints the Japanese legal name and address.
export const FONT_FAMILIES = {
  ja: ['Noto+Sans+JP:wght@400;500;700'],
  ko: ['Noto+Sans+KR:wght@400;500;700', 'Noto+Sans+JP:wght@400;500'],
  'zh-Hans': ['Noto+Sans+SC:wght@400;500;700', 'Noto+Sans+JP:wght@400;500'],
  'zh-Hant': ['Noto+Sans+TC:wght@400;500;700', 'Noto+Sans+JP:wght@400;500'],
  latin: ['Noto+Sans+JP:wght@400;500'],
};

// The handwritten accent is always the Japanese "東京から。" in Klee One,
// so only those glyphs are requested.
export const HAND_TEXT = '東京から。';
