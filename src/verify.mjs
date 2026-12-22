// npm run verify — mechanical checks on the SSoT and on every generated file.
// Exits 1 on any failure. No browser needed (see scripts/e2e-verify.mjs for that).
import { readdir, readFile, stat } from 'node:fs/promises';
import { join, relative, extname } from 'node:path';
import { BANNED, findBanned } from './schema.mjs';
import { ROOT, loadLocales, renderPage, robotsTxt, sitemapXml, llmsTxt, llmsFullTxt } from './build.mjs';
import { EMAIL, LOCALES, ORIGIN, ROUTES, localeUrl } from './site.mjs';

const failures = [];
const passes = [];
const check = (name, ok, detail = '') => { (ok ? passes : failures).push(ok ? name : `${name}${detail ? ` — ${detail}` : ''}`); };
const read = (rel) => readFile(join(ROOT, rel), 'utf8');
const exists = async (rel) => { try { await stat(join(ROOT, rel)); return true; } catch { return false; } };

const decode = (s) => s
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&');
const text = (html) => decode(html.replace(/<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '')).replace(/[ \t\r\n]+/g, ' ').trim();
const attr = (tag, name) => { const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`)); return m ? decode(m[1]) : null; };
const tags = (html, name) => [...html.matchAll(new RegExp(`<${name}\\b[^>]*>`, 'g'))].map((m) => m[0]);

// ---------- 1. SSoT schema ----------
const { locales, errors } = loadLocales();
check('Valibot: all 8 locales conform to LocaleSchema (non-empty, no banned content)', errors.length === 0, errors.join('; '));
check('Valibot: locale set is exactly en, ja, ko, zh-Hans, zh-Hant, fr, de, es',
  Object.keys(locales).sort().join() === ['de', 'en', 'es', 'fr', 'ja', 'ko', 'zh-Hans', 'zh-Hant'].sort().join());

// ---------- 2. generated files are present and up to date ----------
const generated = [...ROUTES.map((r) => r.file), '404.html', 'robots.txt', 'sitemap.xml', 'llms.txt', 'llms-full.txt'];
for (const f of generated) check(`exists: /${f}`, await exists(f));
if (!errors.length) {
  for (const r of ROUTES) check(`up to date: /${r.file} matches a fresh render`, (await read(r.file)) === renderPage(locales[r.code], r), 'run npm run build');
  check('up to date: robots.txt', (await read('robots.txt')) === robotsTxt());
  check('up to date: sitemap.xml', (await read('sitemap.xml')) === sitemapXml());
  check('up to date: llms.txt', (await read('llms.txt')) === llmsTxt());
  check('up to date: llms-full.txt', (await read('llms-full.txt')) === llmsFullTxt());
}

// ---------- 3. banned content in every generated artifact ----------
for (const f of generated) {
  const body = await read(f);
  const hits = findBanned(body);
  check(`no banned terms: /${f}`, hits.length === 0, JSON.stringify(hits));
}

// ...and in every text file of the repo (src/schema.mjs defines the list and is the only exemption).
const SKIP_DIRS = new Set(['node_modules', '.git', '.verify', '.vercel']);
const TEXT_EXT = new Set(['.html', '.css', '.js', '.mjs', '.json', '.md', '.txt', '.xml', '.py', '.svg', '']);
const walk = async (dir) => {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) out.push(...await walk(join(dir, e.name))); }
    else if (e.isFile()) out.push(join(dir, e.name));
  }
  return out;
};
const repoFiles = (await walk(ROOT)).map((p) => relative(ROOT, p));
const scanned = repoFiles.filter((f) => TEXT_EXT.has(extname(f)) && f !== 'src/schema.mjs' && f !== 'package-lock.json');
const repoHits = [];
for (const f of scanned) {
  // Source code legitimately uses "$" (template literals, "$schema"); a "$" next to a number is still banned.
  const body = await read(f);
  const hits = findBanned(body).filter((h) => h.id !== 'currency-dollar');
  if (/\$\s?\d/.test(body)) hits.push({ id: 'currency-dollar-amount', match: body.match(/\$\s?\d+/)[0] });
  if (hits.length) repoHits.push(`${f}: ${JSON.stringify(hits)}`);
}
check(`no banned terms anywhere in the repo (${scanned.length} text files)`, repoHits.length === 0, repoHits.join('; '));
check(`banned list loaded (${BANNED.length} patterns)`, BANNED.length >= 15);

const legacy = ['growth/index.html', 'growth.html', 'assets/gloss-shader.js', 'DESIGN_BRIEF.md', 'scripts/verify.mjs', 'scripts/capture-preview.mjs'];
for (const f of legacy) check(`legacy artifact removed: ${f}`, !(await exists(f)));

// ---------- 4. per-page SEO / GEO / security structure ----------
const expectedAlternates = new Map([...LOCALES.map((l) => [l.hreflang, localeUrl(l)]), ['x-default', `${ORIGIN}/`]]);
for (const r of ROUTES) {
  const html = await read(r.file);
  const t = locales[r.code];
  const loc = LOCALES.find((l) => l.code === r.code);
  const P = r.path;

  check(`${P} <html lang="${loc.hreflang}">`, new RegExp(`<html lang="${loc.hreflang}"`).test(html));
  const canon = tags(html, 'link').filter((x) => attr(x, 'rel') === 'canonical');
  check(`${P} exactly one self-referencing canonical`, canon.length === 1 && attr(canon[0], 'href') === r.url, canon.map((c) => attr(c, 'href')).join());
  const alts = tags(html, 'link').filter((x) => attr(x, 'rel') === 'alternate' && attr(x, 'hreflang'));
  const altMap = new Map(alts.map((a) => [attr(a, 'hreflang'), attr(a, 'href')]));
  const altOk = alts.length === expectedAlternates.size && [...expectedAlternates].every(([k, v]) => altMap.get(k) === v);
  check(`${P} reciprocal hreflang: 8 locales + x-default`, altOk, JSON.stringify([...altMap]));
  check(`${P} one <h1>`, (html.match(/<h1\b/g) || []).length === 1);
  check(`${P} <title> and meta description`, /<title>[^<]+<\/title>/.test(html) && /<meta name="description" content="[^"]+">/.test(html));

  // Scripts: only same-origin src or JSON-LD data blocks; no inline handlers, styles or <style>.
  const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)];
  const badScripts = scripts.filter(([, a, body]) => {
    const type = attr(` ${a}`, 'type');
    const src = attr(` ${a}`, 'src');
    if (type === 'application/ld+json') return false;
    return !(src && src.startsWith('/assets/') && body.trim() === '');
  });
  check(`${P} zero inline executable <script>`, badScripts.length === 0, badScripts.map((s) => s[0].slice(0, 80)).join(' | '));
  check(`${P} zero inline event handlers`, !/<[a-z][^>]*\son[a-z]+\s*=/i.test(html));
  check(`${P} zero style="" attributes and <style> blocks`, !/\sstyle\s*=/i.test(html) && !/<style\b/i.test(html));
  check(`${P} no javascript: URLs`, !/javascript:/i.test(html));

  // JSON-LD
  const ld = scripts.filter(([, a]) => /application\/ld\+json/.test(a)).map(([, , body]) => body);
  let graph = [];
  try { graph = ld.flatMap((b) => JSON.parse(b)['@graph'] || []); } catch (e) { check(`${P} JSON-LD parses`, false, e.message); }
  const types = graph.map((n) => n['@type']);
  for (const ty of ['Organization', 'WebSite', 'Service', 'FAQPage']) check(`${P} JSON-LD has ${ty}`, types.includes(ty));
  const org = graph.find((n) => n['@type'] === 'Organization') || {};
  check(`${P} JSON-LD Organization facts`, org.legalName === '株式会社lemmy' && org.name === 'lemmy, Inc.' && org.email === EMAIL && org.foundingDate === '2025-02' && org.address?.postalCode === '107-0062');
  const svc = graph.find((n) => n['@type'] === 'Service') || {};
  check(`${P} JSON-LD Service is SpinSpread`, svc.name === 'SpinSpread' && svc.provider?.['@id'] === org['@id']);

  // FAQ parity: JSON-LD Q&A must equal the visible <details>/<summary> text, in order.
  const faq = graph.find((n) => n['@type'] === 'FAQPage') || { mainEntity: [] };
  const details = [...html.matchAll(/<details class="qa-item"([^>]*)>\s*<summary>([\s\S]*?)<\/summary>\s*<div class="qa-a">([\s\S]*?)<\/div>\s*<\/details>/g)];
  const visible = details.map(([, a, s, b]) => ({ open: /\sopen\b/.test(a), q: text(s), a: text(b) }));
  const structured = (faq.mainEntity || []).map((q) => ({ q: q.name, a: q.acceptedAnswer?.text }));
  check(`${P} 4 visible <details> Q&A, all collapsed by default`, visible.length === 4 && visible.every((v) => !v.open));
  const parity = structured.length === visible.length && structured.every((s, i) => s.q === visible[i].q && s.a === visible[i].a);
  check(`${P} FAQPage JSON-LD strictly matches visible Q&A`, parity, JSON.stringify({ structured, visible }).slice(0, 400));
  check(`${P} FAQ matches the SSoT locale`, parity && structured.every((s, i) => s.q === t.qa.items[i].q && s.a === t.qa.items[i].a));

  // Images: explicit size, alt present, files exist.
  const imgs = tags(html, 'img');
  const imgBad = imgs.filter((x) => !attr(x, 'width') || !attr(x, 'height') || attr(x, 'alt') === null);
  check(`${P} ${imgs.length} <img> all have width/height/alt`, imgs.length === 5 && imgBad.length === 0);
  const refs = new Set();
  for (const x of [...imgs, ...tags(html, 'source')]) {
    if (attr(x, 'src')) refs.add(attr(x, 'src'));
    for (const part of (attr(x, 'srcset') || '').split(',')) { const u = part.trim().split(/\s+/)[0]; if (u) refs.add(u); }
  }
  const missing = [];
  for (const u of refs) if (!(await exists(u.replace(/^\//, '')))) missing.push(u);
  check(`${P} all ${refs.size} image URLs exist (WebP + JPEG)`, missing.length === 0 && [...refs].some((u) => u.endsWith('.webp')), missing.join());

  // Links: mailto targets, in-page anchors, local routes.
  const hrefs = tags(html, 'a').map((a) => attr(a, 'href')).filter(Boolean);
  const mailtos = hrefs.filter((h) => h.startsWith('mailto:'));
  check(`${P} every mailto is ${EMAIL}`, mailtos.length >= 3 && mailtos.every((h) => h.startsWith(`mailto:${EMAIL}`)));
  const subj = `mailto:${EMAIL}?subject=${encodeURIComponent(t.contact.subject)}`;
  check(`${P} CTA mailto carries the localized subject`, hrefs.includes(subj));
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const deadAnchors = hrefs.filter((h) => h.startsWith('#') && !ids.has(h.slice(1)));
  check(`${P} in-page anchors resolve`, deadAnchors.length === 0, deadAnchors.join());
  const local = hrefs.filter((h) => h.startsWith('/') && !h.startsWith('//'));
  const deadLocal = [];
  for (const h of local) { const p = h.split(/[?#]/)[0]; if (!(await exists(p.endsWith('/') ? `${p.slice(1)}index.html` : p.slice(1)))) deadLocal.push(h); }
  check(`${P} local links resolve`, deadLocal.length === 0, deadLocal.join());
  const langLinks = new Set(hrefs.filter((h) => /^\/[a-z-]+\/$/.test(h)));
  check(`${P} language switcher links to all 8 locale routes (header + drawer)`, LOCALES.every((l) => langLinks.has(`/${l.slug}/`)) && (html.match(/class="lang-link"/g) || []).length === 8 && (html.match(/class="drawer-lang-link"/g) || []).length === 8);
  check(`${P} native language names present`, LOCALES.every((l) => html.includes(`>${l.native}</a>`)));
  check(`${P} copy button + aria-live status`, /data-copy="hello\.ceo@lemmyinc\.com"/.test(html) && /aria-live="polite"[^>]*data-copy-status/.test(html));
  check(`${P} menu drawer dialog wired`, /<dialog class="drawer" id="site-menu"/.test(html) && /aria-controls="site-menu"/.test(html));
}

// ---------- 5. robots.txt ----------
const robots = await read('robots.txt');
const agents = ['*', 'OAI-SearchBot', 'GPTBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-Web', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'];
for (const a of agents) check(`robots.txt allows ${a}`, new RegExp(`User-agent: ${a.replace('*', '\\*')}\\nAllow: /\\n`).test(robots));
check('robots.txt has no Disallow', !/Disallow/i.test(robots));
check('robots.txt declares the sitemap', robots.includes('Sitemap: https://lemmyinc.com/sitemap.xml'));

// ---------- 6. sitemap.xml ----------
const sm = await read('sitemap.xml');
check('sitemap.xml declares sitemap + xhtml namespaces', sm.includes('xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"') && sm.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
const urls = [...sm.matchAll(/<url>([\s\S]*?)<\/url>/g)].map((m) => m[1]);
check('sitemap.xml lists all 9 routes', urls.length === 9 && ROUTES.every((r) => sm.includes(`<loc>${r.url}</loc>`)));
check('sitemap.xml: each URL has 9 reciprocal xhtml:link alternates', urls.every((u) => {
  const links = [...u.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"\/>/g)];
  return links.length === 9 && links.every(([, h, href]) => expectedAlternates.get(h) === href);
}));
check('sitemap.xml is well-formed (balanced tags)', (sm.match(/<url>/g) || []).length === (sm.match(/<\/url>/g) || []).length && sm.trim().endsWith('</urlset>'));

// ---------- 7. llms.txt / llms-full.txt ----------
for (const f of ['llms.txt', 'llms-full.txt']) {
  const body = await read(f);
  check(`${f} is Markdown with an H1`, body.startsWith('# '));
  check(`${f} links all 8 locales + root`, ROUTES.every((r) => body.includes(`(${r.url})`)));
  check(`${f} states the core facts (EN + JA)`, ['株式会社lemmy', 'lemmy, Inc.', 'SpinSpread', 'Yusuke Ikuta', '生田 優輔', EMAIL, '107-0062'].every((s) => body.includes(s)) && /[\u3040-\u30ff]/.test(body));
}

// ---------- 8. JS: no DOM XSS sinks ----------
const SINK = /\b(?:innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\s*\(|new\s+Function\s*\()/;
const jsFiles = repoFiles.filter((f) => /\.(m?js)$/.test(f) && !f.startsWith('src/') && !f.startsWith('scripts/'));
const sinkHits = [];
for (const f of jsFiles) (await read(f)).split('\n').forEach((line, i) => { if (SINK.test(line)) sinkHits.push(`${f}:${i + 1}`); });
check(`zero DOM XSS sinks in shipped JS (${jsFiles.join(', ')})`, jsFiles.length > 0 && sinkHits.length === 0, sinkHits.join());
const toolHits = [];
for (const f of repoFiles.filter((x) => /^(src|scripts)\/.*\.m?js$/.test(x) && x !== 'src/verify.mjs')) (await read(f)).split('\n').forEach((line, i) => { if (SINK.test(line)) toolHits.push(`${f}:${i + 1}`); });
check('zero DOM XSS sinks in build/test tooling', toolHits.length === 0, toolHits.join());
const css = await read('assets/styles.css');
check('styles.css has no remote @import', !/@import/i.test(css));

// ---------- 9. vercel.json security headers ----------
const vercel = JSON.parse(await read('vercel.json'));
const hdr = new Map();
for (const rule of vercel.headers || []) if (rule.source === '/(.*)') for (const h of rule.headers) hdr.set(h.key.toLowerCase(), h.value);
const csp = hdr.get('content-security-policy') || '';
const dir = Object.fromEntries(csp.split(';').map((d) => d.trim()).filter(Boolean).map((d) => { const [k, ...v] = d.split(/\s+/); return [k, v.join(' ')]; }));
check("CSP script-src is exactly 'self'", dir['script-src'] === "'self'");
check("CSP has no 'unsafe-inline' / 'unsafe-eval' anywhere", !/unsafe-inline|unsafe-eval/.test(csp));
check('CSP style-src', dir['style-src'] === "'self' https://fonts.googleapis.com https://api.fontshare.com");
check('CSP font-src', dir['font-src'] === "'self' https://fonts.gstatic.com https://cdn.fontshare.com");
check('CSP img-src / connect-src / default-src', dir['img-src'] === "'self' data:" && dir['connect-src'] === "'self'" && dir['default-src'] === "'self'");
check('CSP frame-ancestors/base-uri/form-action/object-src/upgrade', dir['frame-ancestors'] === "'none'" && dir['base-uri'] === "'self'" && dir['form-action'] === "'self'" && dir['object-src'] === "'none'" && 'upgrade-insecure-requests' in dir);
check('HSTS 2y + includeSubDomains + preload', hdr.get('strict-transport-security') === 'max-age=63072000; includeSubDomains; preload');
check('nosniff / DENY / referrer / COOP / CORP', hdr.get('x-content-type-options') === 'nosniff' && hdr.get('x-frame-options') === 'DENY' && hdr.get('referrer-policy') === 'strict-origin-when-cross-origin' && hdr.get('cross-origin-opener-policy') === 'same-origin' && hdr.get('cross-origin-resource-policy') === 'same-origin');
check('Permissions-Policy present', /camera=\(\)/.test(hdr.get('permissions-policy') || ''));
check('no Access-Control-Allow-Origin: *', !JSON.stringify(vercel).toLowerCase().includes('access-control-allow-origin'));

// ---------- report ----------
console.log(`verify: ${passes.length} passed, ${failures.length} failed`);
if (failures.length) {
  for (const f of failures) console.log(`  ✗ ${f}`);
  process.exit(1);
}
console.log('  ✓ all checks passed');
