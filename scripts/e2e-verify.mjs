// End-to-end verification in real headless Chrome over CDP.
// Serves the repo root on 127.0.0.1 with the exact vercel.json headers
// (CSP included), redirects and 404 handling, then checks every route at
// 1440 / 900 / 390px and drives the interactive UX on /ja/ and /en/.
//
//   node scripts/e2e-verify.mjs            (CHROME=/path/to/chrome to override)
//   SHOTS_ALL=/tmp/dir [SHOTS_FULL=1] node scripts/e2e-verify.mjs   also saves every route × viewport
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, extname, join, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { locales } from '../src/locales.mjs';
import { EMAIL, LOCALES, ROUTES } from '../src/site.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CHROME = process.env.CHROME || '/usr/bin/google-chrome';
const SHOT_DIR = '/workspace/lemmy-outbound/website-visual-concepts/prod-verify';
const SHOTS_ALL = process.env.SHOTS_ALL || '';
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900, mobile: false },
  { name: 'tablet', width: 900, height: 1180, mobile: true },
  { name: 'mobile', width: 390, height: 844, mobile: true },
];

const results = [];
const ok = (name, pass, detail = '') => {
  results.push({ name, pass, detail });
  console.log(`${pass ? '  ✓' : '  ✗'} ${name}${!pass && detail ? ` — ${detail}` : ''}`);
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- local server that mirrors vercel.json ----------
const vercel = JSON.parse(await readFile(join(ROOT, 'vercel.json'), 'utf8'));
const vercelRe = (source) => new RegExp(`^${source.replace(/\(\.\*\)/g, '(.*)')}$`);
const headerRules = (vercel.headers || []).map((r) => ({ re: vercelRe(r.source), headers: r.headers }));
const redirects = (vercel.redirects || []).map((r) => ({ re: vercelRe(r.source), ...r }));
const MIME = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml; charset=utf-8', '.md': 'text/markdown; charset=utf-8',
};
const headersFor = (path) => {
  const h = {};
  for (const r of headerRules) if (r.re.test(path)) for (const { key, value } of r.headers) h[key] = value;
  return h;
};
const isFile = async (p) => { try { return (await stat(p)).isFile(); } catch { return false; } };

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://local');
  let path;
  try { path = decodeURIComponent(url.pathname); } catch { res.writeHead(400).end(); return; }
  const base = headersFor(path);
  const redirect = redirects.find((r) => r.re.test(path));
  if (redirect) { res.writeHead(redirect.permanent ? 308 : 307, { ...base, location: redirect.destination }).end(); return; }
  if (path.split('/').some((seg) => seg.startsWith('.')) || /^\/(node_modules|src|scripts)\//.test(path)) { res.writeHead(404, base).end(); return; }
  let file = normalize(join(ROOT, path));
  if (!file.startsWith(ROOT + sep) && file !== ROOT) { res.writeHead(403, base).end(); return; }
  if (path.endsWith('/')) file = join(file, 'index.html');
  else if (!extname(path) && await isFile(join(file, 'index.html'))) { res.writeHead(308, { ...base, location: `${path}/` }).end(); return; }
  if (await isFile(file)) {
    const body = await readFile(file);
    res.writeHead(200, { ...base, 'content-type': MIME[extname(file)] || 'application/octet-stream' }).end(body);
  } else {
    res.writeHead(404, { ...base, 'content-type': MIME['.html'] }).end(await readFile(join(ROOT, '404.html')));
  }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const ORIGIN = `http://127.0.0.1:${server.address().port}`;

// ---------- Chrome + CDP ----------
const profile = await mkdtemp(join(tmpdir(), 'lemmy-e2e-'));
const chrome = spawn(CHROME, [
  '--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
  '--hide-scrollbars', '--no-sandbox', '--disable-gpu', '--force-color-profile=srgb', '--lang=en-US', 'about:blank',
], { stdio: ['ignore', 'ignore', 'pipe'] });
const cleanup = async () => {
  try { chrome.kill('SIGKILL'); } catch {}
  server.close();
  await rm(profile, { recursive: true, force: true }).catch(() => {});
};
const wsUrl = await new Promise((res, rej) => {
  let buf = '';
  chrome.stderr.on('data', (d) => { buf += d; const m = buf.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res(m[1]); });
  setTimeout(() => rej(new Error(`Chrome did not start:\n${buf}`)), 20000);
});
const ws = new WebSocket(wsUrl);
await new Promise((r, j) => { ws.onopen = r; ws.onerror = j; });
let msgId = 0;
const pending = new Map();
const listeners = new Set();
ws.onmessage = (ev) => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) {
    const { res, rej } = pending.get(m.id); pending.delete(m.id);
    m.error ? rej(new Error(`${m.error.message}`)) : res(m.result);
  } else if (m.method) for (const l of listeners) l(m);
};
const send = (method, params = {}, sessionId) => new Promise((res, rej) => {
  const id = ++msgId; pending.set(id, { res, rej });
  ws.send(JSON.stringify({ id, method, params, sessionId }));
});
const waitFor = (sessionId, method, pred = () => true, timeout = 15000) => new Promise((res, rej) => {
  const l = (m) => { if (m.sessionId === sessionId && m.method === method && pred(m.params)) { listeners.delete(l); clearTimeout(t); res(m.params); } };
  const t = setTimeout(() => { listeners.delete(l); rej(new Error(`timeout waiting for ${method}`)); }, timeout);
  listeners.add(l);
});

// Injected before any page script (CDP injection is not subject to the page CSP).
const PROBE = `window.__csp = []; document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(e.violatedDirective + ' ' + e.blockedURI), true);`;

const openTab = async (vp) => {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const log = { console: [], exceptions: [], logErrors: [], failed: [], csp: [], docs: [] };
  const l = (m) => {
    if (m.sessionId !== sessionId) return;
    const p = m.params;
    if (m.method === 'Runtime.consoleAPICalled' && (p.type === 'error' || p.type === 'assert')) log.console.push(p.args.map((a) => a.value ?? a.description).join(' '));
    if (m.method === 'Runtime.exceptionThrown') log.exceptions.push(p.exceptionDetails.exception?.description || p.exceptionDetails.text);
    if (m.method === 'Log.entryAdded' && p.entry.level === 'error') log.logErrors.push(`${p.entry.source}: ${p.entry.text} ${p.entry.url || ''}`);
    if (m.method === 'Network.loadingFailed' && !p.canceled) log.failed.push(`${p.errorText} ${p.blockedReason || ''}`);
    if (m.method === 'Audits.issueAdded' && /ContentSecurityPolicy/.test(p.issue.code)) log.csp.push(JSON.stringify(p.issue.details).slice(0, 200));
    if (m.method === 'Network.responseReceived' && p.type === 'Document') log.docs.push({ url: p.response.url, status: p.response.status, headers: p.response.headers });
  };
  listeners.add(l);
  for (const d of ['Page', 'Runtime', 'Log', 'Network', 'Audits']) await send(`${d}.enable`, {}, sessionId);
  await send('Page.addScriptToEvaluateOnNewDocument', { source: PROBE }, sessionId);
  await send('Emulation.setDeviceMetricsOverride', { width: vp.width, height: vp.height, deviceScaleFactor: 2, mobile: vp.mobile }, sessionId);
  if (vp.mobile) await send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 }, sessionId);
  await send('Browser.grantPermissions', { origin: ORIGIN, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] });
  const evaluate = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true, userGesture: true }, sessionId);
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  const goto = async (path) => {
    const loaded = waitFor(sessionId, 'Page.loadEventFired');
    await send('Page.navigate', { url: ORIGIN + path }, sessionId);
    await loaded;
    await evaluate('document.fonts.ready.then(() => true)');
  };
  const center = async (selector) => evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return null;
    el.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = el.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
  const clickAt = async ({ x, y }) => {
    await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }, sessionId);
    await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 }, sessionId);
    await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 }, sessionId);
  };
  const click = async (selector) => {
    const c = await center(selector);
    if (!c) throw new Error(`no element for ${selector}`);
    await sleep(60);
    await clickAt(c);
  };
  const KEYS = { Escape: 27, Tab: 9, Enter: 13 };
  const press = async (key, modifiers = 0) => {
    const base = { key, code: key, windowsVirtualKeyCode: KEYS[key], nativeVirtualKeyCode: KEYS[key], modifiers };
    await send('Input.dispatchKeyEvent', { type: 'rawKeyDown', ...base }, sessionId);
    await send('Input.dispatchKeyEvent', { type: 'keyUp', ...base }, sessionId);
  };
  const shot = async (file, full = false) => {
    let clip;
    if (full) {
      const h = await evaluate('document.documentElement.scrollHeight');
      clip = { x: 0, y: 0, width: vp.width, height: h, scale: 1 };
    }
    const s = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: full, ...(clip ? { clip } : {}) }, sessionId);
    await mkdir(dirname(file), { recursive: true });
    await writeFile(file, Buffer.from(s.data, 'base64'));
  };
  const close = async () => { listeners.delete(l); await send('Target.closeTarget', { targetId }).catch(() => {}); };
  return { sessionId, log, evaluate, goto, click, clickAt, press, shot, close, center };
};

// Scroll through the page so lazy images load, then return to the top.
const settle = async (tab) => {
  await tab.evaluate(`(async () => {
    const step = Math.max(400, innerHeight * 0.8);
    for (let y = 0; y < document.documentElement.scrollHeight; y += step) { scrollTo({ top: y, behavior: 'instant' }); await new Promise(r => setTimeout(r, 70)); }
    scrollTo({ top: document.documentElement.scrollHeight, behavior: 'instant' });
    await Promise.all([...document.images].map(i => i.complete ? 0 : new Promise(r => { i.addEventListener('load', r, { once: true }); i.addEventListener('error', r, { once: true }); setTimeout(r, 8000); })));
    scrollTo({ top: 0, behavior: 'instant' });
    await new Promise(r => setTimeout(r, 150));
    return true;
  })()`);
};

const expectedCsp = headerRules.find((r) => r.re.test('/')).headers.find((h) => h.key === 'Content-Security-Policy').value;

try {
  console.log(`e2e: serving ${ROOT} at ${ORIGIN} with vercel.json headers`);

  // ---------- HTTP-level checks ----------
  console.log('\nHTTP');
  for (const r of ROUTES) {
    const res = await fetch(ORIGIN + r.path, { redirect: 'manual' });
    ok(`GET ${r.path} → 200 with CSP + HSTS`, res.status === 200 && res.headers.get('content-security-policy') === expectedCsp && /preload/.test(res.headers.get('strict-transport-security') || ''), `${res.status}`);
  }
  for (const p of ['/robots.txt', '/sitemap.xml', '/llms.txt', '/llms-full.txt']) {
    const res = await fetch(ORIGIN + p);
    ok(`GET ${p} → 200`, res.status === 200);
  }
  const nf = await fetch(`${ORIGIN}/no-such-page/`, { redirect: 'manual' });
  ok('unknown path → 404 page', nf.status === 404 && (await nf.text()).includes('noindex'));
  const legacy = await fetch(`${ORIGIN}/growth/`, { redirect: 'manual' });
  ok('legacy /growth/ → permanent redirect to /', [301, 308].includes(legacy.status) && legacy.headers.get('location') === '/');
  const noAcao = await fetch(`${ORIGIN}/`, { headers: { Origin: 'https://evil.example' } });
  ok('no Access-Control-Allow-Origin header', !noAcao.headers.has('access-control-allow-origin'));

  // ---------- every route × viewport ----------
  for (const vp of VIEWPORTS) {
    console.log(`\nRoutes @ ${vp.width}px`);
    const tab = await openTab(vp);
    for (const r of ROUTES) {
      Object.values(tab.log).forEach((a) => { a.length = 0; });
      await tab.goto(r.path);
      await settle(tab);
      const state = await tab.evaluate(`(() => ({
        lang: document.documentElement.lang,
        csp: window.__csp.slice(),
        broken: [...document.images].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.currentSrc || i.src),
        webp: [...document.images].every(i => i.currentSrc.endsWith('.webp')),
        sizedImgs: [...document.images].every(i => i.getAttribute('width') && i.getAttribute('height')),
        overflowX: document.documentElement.scrollWidth - innerWidth,
        bodyOverflowX: document.body.scrollWidth - innerWidth,
        wide: [...document.querySelectorAll('body *')].filter(el => { const r = el.getBoundingClientRect(); return r.width && (r.right > innerWidth + 1 || r.left < -1) && !el.closest('.drawer, .sr-only, .hero-photo, .band, .cta-card, .split .over') && getComputedStyle(el).position !== 'fixed'; }).slice(0, 5).map(el => el.tagName + '.' + el.className),
        satoshi: document.fonts.check('500 16px Satoshi'),
        hasH1: !!document.querySelector('h1')?.textContent.trim(),
      }))()`);
      const doc = tab.log.docs.find((d) => d.url === ORIGIN + r.path);
      const tag = `${r.path} @${vp.width}`;
      ok(`${tag} HTTP 200 + <html lang=${state.lang}>`, doc?.status === 200 && state.lang === LOCALES.find((l) => l.code === r.code).hreflang, `${doc?.status}`);
      ok(`${tag} zero console errors`, tab.log.console.length === 0 && tab.log.logErrors.length === 0, [...tab.log.console, ...tab.log.logErrors].join(' | '));
      ok(`${tag} zero page errors`, tab.log.exceptions.length === 0, tab.log.exceptions.join(' | '));
      ok(`${tag} zero CSP violations`, state.csp.length === 0 && tab.log.csp.length === 0, [...state.csp, ...tab.log.csp].join(' | '));
      ok(`${tag} zero failed requests`, tab.log.failed.length === 0, tab.log.failed.join(' | '));
      ok(`${tag} zero broken images (WebP served, sized)`, state.broken.length === 0 && state.webp && state.sizedImgs, state.broken.join());
      ok(`${tag} zero horizontal overflow`, state.overflowX <= 0 && state.bodyOverflowX <= 0 && state.wide.length === 0, `scrollWidth+${state.overflowX} ${state.wide.join(', ')}`);
      ok(`${tag} Satoshi loaded, h1 present`, state.satoshi && state.hasH1);
      if (SHOTS_ALL) await tab.shot(join(SHOTS_ALL, `${r.path === '/' ? 'root' : r.path.replace(/\//g, '')}-${vp.name}.png`), process.env.SHOTS_FULL === '1');
    }
    await tab.close();
  }

  // ---------- interactive UX ----------
  const interactive = async (code, vp) => {
    const slug = LOCALES.find((l) => l.code === code).slug;
    const t = locales[code];
    console.log(`\nInteractive /${slug}/ @ ${vp.width}px`);
    const tab = await openTab(vp);
    await tab.goto(`/${slug}/`);
    await settle(tab);

    // Menu drawer: open → focus inside → Tab trap → Escape → focus returns.
    await tab.click('[data-menu-open]');
    await sleep(250);
    let s = await tab.evaluate(`({ open: document.getElementById('site-menu').open, inside: document.getElementById('site-menu').contains(document.activeElement), expanded: document.querySelector('[data-menu-open]').getAttribute('aria-expanded'), focus: document.activeElement.textContent.trim() })`);
    ok(`menu opens via click, focus moves into drawer (${s.focus})`, s.open && s.inside && s.expanded === 'true', JSON.stringify(s));
    let trapped = true;
    for (let i = 0; i < 18; i++) {
      await tab.press('Tab');
      if (!(await tab.evaluate(`document.getElementById('site-menu').contains(document.activeElement)`))) trapped = false;
    }
    for (let i = 0; i < 6; i++) {
      await tab.press('Tab', 8);
      if (!(await tab.evaluate(`document.getElementById('site-menu').contains(document.activeElement)`))) trapped = false;
    }
    ok('focus trap keeps Tab / Shift+Tab inside the drawer', trapped);
    await tab.press('Escape');
    await sleep(200);
    s = await tab.evaluate(`({ open: document.getElementById('site-menu').open, back: document.activeElement === document.querySelector('[data-menu-open]'), expanded: document.querySelector('[data-menu-open]').getAttribute('aria-expanded'), locked: document.documentElement.classList.contains('menu-open') })`);
    ok('Escape closes the drawer and returns focus to the menu button', !s.open && s.back && s.expanded === 'false' && !s.locked, JSON.stringify(s));

    await tab.click('[data-menu-open]');
    await sleep(250);
    await tab.clickAt({ x: 6, y: Math.round(vp.height / 2) });
    await sleep(200);
    s = await tab.evaluate(`({ open: document.getElementById('site-menu').open, back: document.activeElement === document.querySelector('[data-menu-open]') })`);
    ok('backdrop click closes the drawer and returns focus', !s.open && s.back, JSON.stringify(s));

    await tab.click('[data-menu-open]');
    await sleep(250);
    await tab.click('.drawer-nav a[href="#qa"]');
    await sleep(900);
    s = await tab.evaluate(`({ open: document.getElementById('site-menu').open, hash: location.hash, top: Math.round(document.getElementById('qa').getBoundingClientRect().top) })`);
    ok('drawer in-page link closes the drawer and lands on #qa', !s.open && s.hash === '#qa' && Math.abs(s.top) < vp.height, JSON.stringify(s));

    // Q&A <details>
    s = await tab.evaluate(`[...document.querySelectorAll('.qa-item')].map(d => d.open)`);
    ok('Q&A: 4 items collapsed by default', s.length === 4 && s.every((x) => !x), JSON.stringify(s));
    await tab.click('.qa-item:nth-of-type(2) summary');
    await sleep(450);
    s = await tab.evaluate(`(() => { const d = document.querySelectorAll('.qa-item')[1]; return { open: d.open, h: Math.round(d.querySelector('.qa-a').getBoundingClientRect().height), text: d.querySelector('.qa-a').textContent.trim() }; })()`);
    ok('Q&A: clicking a summary opens it and reveals the answer', s.open && s.h > 20 && s.text === t.qa.items[1].a, JSON.stringify(s).slice(0, 160));
    await tab.click('.qa-item:nth-of-type(2) summary');
    await sleep(450);
    ok('Q&A: clicking again collapses it', !(await tab.evaluate(`document.querySelectorAll('.qa-item')[1].open`)));

    // Copy email
    await tab.click('[data-copy]');
    await sleep(400);
    s = await tab.evaluate(`(async () => {
      const b = document.querySelector('[data-copy]'); const st = document.querySelector('[data-copy-status]');
      let clip = null; try { clip = await navigator.clipboard.readText(); } catch (e) { clip = 'ERR ' + e.message; }
      return { state: b.dataset.state, label: b.querySelector('.copy-label').textContent, live: st.getAttribute('aria-live'), status: st.textContent, check: getComputedStyle(b.querySelector('.ico-check')).display, clip };
    })()`);
    ok(`copy button: copied state + check icon + "${t.ui.copied}"`, s.state === 'copied' && s.label === t.ui.copied && s.check !== 'none', JSON.stringify(s));
    ok(`copy button: aria-live="polite" announces "${t.ui.copiedAnnounce}"`, s.live === 'polite' && s.status === t.ui.copiedAnnounce, JSON.stringify(s));
    ok('copy button: clipboard holds the address', s.clip === EMAIL, s.clip);

    // mailto
    s = await tab.evaluate(`({ cta: document.querySelector('.cta-row .pill').getAttribute('href'), all: [...document.querySelectorAll('a[href^="mailto:"]')].map(a => a.getAttribute('href')) })`);
    const subject = new URL(s.cta.replace('mailto:', 'mailto://')).searchParams.get('subject');
    ok(`CTA mailto:${EMAIL} with localized subject "${subject}"`, s.cta.startsWith(`mailto:${EMAIL}?subject=`) && subject === t.contact.subject && s.all.every((h) => h.startsWith(`mailto:${EMAIL}`)), JSON.stringify(s).slice(0, 200));

    // SpinSpread card → #contact (smooth scroll unless reduced motion)
    await tab.evaluate(`scrollTo({ top: 0, behavior: 'instant' }), history.replaceState(null, '', location.pathname), true`);
    await tab.click('.feat .pill');
    await sleep(1400);
    s = await tab.evaluate(`({ hash: location.hash, top: Math.round(document.getElementById('contact').getBoundingClientRect().top), sb: getComputedStyle(document.documentElement).scrollBehavior })`);
    ok('SpinSpread card links to #contact and scrolls it into view (smooth)', s.hash === '#contact' && s.top >= -2 && s.top < vp.height / 2 && s.sb === 'smooth', JSON.stringify(s));
    await send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] }, tab.sessionId);
    s = await tab.evaluate(`({ sb: getComputedStyle(document.documentElement).scrollBehavior, anim: getComputedStyle(document.querySelector('.drawer-panel')).animationName })`);
    ok('prefers-reduced-motion: smooth scroll and drawer animation off', s.sb === 'auto' && s.anim === 'none', JSON.stringify(s));
    await send('Emulation.setEmulatedMedia', { features: [] }, tab.sessionId);

    // Header language switcher
    await tab.evaluate(`scrollTo({ top: 0, behavior: 'instant' }), true`);
    const target = code === 'ja' ? LOCALES.find((l) => l.code === 'en') : LOCALES.find((l) => l.code === 'ja');
    await tab.click('.lang-btn');
    await sleep(200);
    s = await tab.evaluate(`({ open: document.querySelector('[data-lang-menu]').open, names: [...document.querySelectorAll('.lang-link')].map(a => a.textContent), current: document.querySelector('.lang-link[aria-current="page"]').textContent })`);
    ok('header language switcher opens with 8 native names', s.open && s.names.join('|') === LOCALES.map((l) => l.native).join('|') && s.current === LOCALES.find((l) => l.code === code).native, JSON.stringify(s));
    await tab.press('Escape');
    await sleep(100);
    s = await tab.evaluate(`({ open: document.querySelector('[data-lang-menu]').open, focus: document.activeElement.classList.contains('lang-btn') })`);
    ok('Escape closes the language dropdown and keeps focus on it', !s.open && s.focus, JSON.stringify(s));
    await tab.click('.lang-btn');
    await sleep(200);
    let nav = waitFor(tab.sessionId, 'Page.loadEventFired');
    await tab.click(`.lang-link[hreflang="${target.hreflang}"]`);
    await nav;
    s = await tab.evaluate(`({ path: location.pathname, lang: document.documentElement.lang })`);
    ok(`header switcher navigates to /${target.slug}/`, s.path === `/${target.slug}/` && s.lang === target.hreflang, JSON.stringify(s));

    // Drawer language switcher
    const ko = LOCALES.find((l) => l.code === 'ko');
    await tab.click('[data-menu-open]');
    await sleep(250);
    nav = waitFor(tab.sessionId, 'Page.loadEventFired');
    await tab.click(`.drawer-lang-link[hreflang="${ko.hreflang}"]`);
    await nav;
    s = await tab.evaluate(`({ path: location.pathname, lang: document.documentElement.lang })`);
    ok('drawer language switcher navigates to /ko/', s.path === '/ko/' && s.lang === 'ko', JSON.stringify(s));

    ok(`interactive /${slug}/ @${vp.width}: zero console/page errors + CSP violations`, !tab.log.console.length && !tab.log.exceptions.length && !tab.log.logErrors.length && !tab.log.csp.length,
      [...tab.log.console, ...tab.log.exceptions, ...tab.log.logErrors, ...tab.log.csp].join(' | '));
    await tab.close();
  };
  await interactive('ja', VIEWPORTS[0]);
  await interactive('en', VIEWPORTS[0]);
  await interactive('ja', VIEWPORTS[2]);

  // ---------- screenshots ----------
  console.log(`\nScreenshots → ${SHOT_DIR}`);
  const shots = [
    { file: 'prod-ja-desktop.png', path: '/ja/', vp: VIEWPORTS[0], full: false },
    { file: 'prod-en-desktop.png', path: '/en/', vp: VIEWPORTS[0], full: false },
    { file: 'prod-ja-mobile.png', path: '/ja/', vp: VIEWPORTS[2], full: false },
    { file: 'prod-ja-full.png', path: '/ja/', vp: VIEWPORTS[0], full: true },
  ];
  for (const s of shots) {
    const tab = await openTab(s.vp);
    await tab.goto(s.path);
    await settle(tab);
    await sleep(300);
    await tab.shot(join(SHOT_DIR, s.file), s.full);
    ok(`saved ${s.file} (${s.vp.width}px @2x${s.full ? ', full page' : ''})`, true);
    await tab.close();
  }
} catch (e) {
  ok('e2e run completed', false, e.stack || String(e));
} finally {
  try { await send('Browser.close'); } catch {}
  await cleanup();
}

const failed = results.filter((r) => !r.pass);
console.log(`\ne2e: ${results.length - failed.length} passed, ${failed.length} failed`);
process.exit(failed.length ? 1 : 0);
