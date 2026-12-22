// Single source of truth for what a locale must contain and what the site
// must never say. build.mjs refuses to render a locale that fails LocaleSchema;
// verify.mjs re-checks the schema and scans every generated artifact with BANNED.
import * as v from 'valibot';

// Banned content. Pricing, currency, calculators, stat walls, unverified
// claims, fake clients, Retro/NewMatch, and filler words. Patterns are tested
// against generated HTML, JSON-LD, llms.txt, llms-full.txt, robots and sitemap,
// and against the repo's own text files (this file is the only exemption).
export const BANNED = [
  { id: 'currency-dollar', re: /\$/ },
  { id: 'currency-yen', re: /[¥￥]|[0-9０-９]\s*円/ },
  { id: 'currency-code', re: /\b(?:USD|JPY)\b/i },
  { id: 'pricing-en', re: /\b(?:price|prices|pricing|priced|fee|fees|cost|costs|quote|quotes)\b/i },
  { id: 'pricing-ja', re: /料金|価格|費用|見積|プラン|ドル/ },
  { id: 'pricing-ko', re: /요금|가격|비용|견적|달러/ },
  { id: 'pricing-zh', re: /价格|價格|费用|費用|收费|收費|报价|報價|美元/ },
  { id: 'pricing-fr', re: /\b(?:prix|tarifs?|devis)\b/i },
  { id: 'pricing-de', re: /\b(?:Preis\w*|Kosten|Angebot)\b/i },
  { id: 'pricing-es', re: /\b(?:precios?|tarifas?|cotizaci[oó]n)\b/i },
  { id: 'calculator', re: /calculat|estimator|試算|계산기|计算器|計算機/i },
  { id: 'stat-follower-band', re: /3\s*k\s*[-–~〜]\s*10\s*k|3,000\s*[-–~〜]\s*10,000|3千\s*[-–~〜]\s*1万/i },
  { id: 'stat-200', re: /[~〜約]\s*200\b/ },
  { id: 'stat-30', re: /[~〜約]\s*30\b/ },
  { id: 'stat-070', re: /0\.70\b|×\s*0\.7\b|70\s*%/ },
  { id: 'retro', re: /\bRetro\b/i },
  { id: 'newmatch', re: /NewMatch/i },
  { id: 'fake-client', re: /\b(?:testimonials?|trusted by|our clients|clients include|case stud(?:y|ies)|Bump)\b/i },
  { id: 'guarantee', re: /\bguarantee|保証|보장|保证|保證|garanti|Garantie|garant[ií]a/i },
  { id: 'filler', re: /\b(?:unleash|elevate|revolutioni[sz]e|seamless|cutting-edge|supercharge)\b/i },
];

export const findBanned = (text) =>
  BANNED.filter(({ re }) => re.test(text)).map(({ id, re }) => {
    const m = text.match(re);
    return { id, match: m ? m[0] : '' };
  });

// A non-empty, trimmed string with no banned content.
const Text = v.pipe(
  v.string(),
  v.trim(),
  v.nonEmpty('must not be empty'),
  v.check((s) => findBanned(s).length === 0, (issue) => `banned content: ${JSON.stringify(findBanned(issue.input))}`),
);
const Lines = v.pipe(v.array(Text), v.minLength(1, 'needs at least one line'));

const QA = v.strictObject({ q: Text, a: Text });

export const LocaleSchema = v.strictObject({
  code: v.picklist(['en', 'ja', 'ko', 'zh-Hans', 'zh-Hant', 'fr', 'de', 'es']),
  meta: v.strictObject({
    title: Text,
    description: v.pipe(Text, v.maxLength(200, 'meta description over 200 chars')),
    ogImageAlt: Text,
  }),
  ui: v.strictObject({
    skip: Text,
    menu: Text,
    close: Text,
    language: Text,
    primaryNav: Text,
    copy: Text,
    copied: Text,
    copiedAnnounce: Text,
    copyFailed: Text,
    toTop: Text,
  }),
  nav: v.strictObject({ spinspread: Text, about: Text, qa: Text, company: Text, contact: Text }),
  hero: v.strictObject({ h1: Lines, lede: Lines }),
  card: v.strictObject({ text: Lines, cta: Text, imgAlt: Text }),
  about: v.strictObject({ h2: Lines, body: Text, figcaption: Text, imgAlt: Text }),
  band: v.strictObject({ h2: Lines, cap: Text }),
  contact: v.strictObject({ h2: Lines, sub: Lines, cta: Text, subject: Text }),
  qa: v.strictObject({
    title: Text,
    items: v.pipe(v.array(QA), v.length(4, 'Q&A must have exactly 4 items')),
  }),
  company: v.strictObject({
    title: Text,
    founded: Text,
    ceoRole: Text,
    ceoName: Lines,
    address: Lines,
  }),
  jsonld: v.strictObject({ serviceType: Text, audience: Text }),
});

export const parseLocale = (data) => v.safeParse(LocaleSchema, data);
export const flattenIssues = (issues) =>
  issues.map((i) => `${(i.path || []).map((p) => p.key).join('.') || '(root)'}: ${i.message}`);
