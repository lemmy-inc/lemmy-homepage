// lemmyinc.com interactions. Progressive enhancement only: every word on the
// page is in the static HTML. No DOM-HTML sinks (textContent/attributes only),
// no inline handlers, loaded with `defer` from 'self' under a strict CSP.
(() => {
  'use strict';

  const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select, textarea, summary, [tabindex]:not([tabindex="-1"])';

  // ---------- menu drawer (native <dialog> + explicit focus trap) ----------
  const drawer = document.getElementById('site-menu');
  const openBtn = document.querySelector('[data-menu-open]');
  if (drawer && openBtn && typeof drawer.showModal === 'function') {
    const focusables = () => [...drawer.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null || el === document.activeElement);

    const open = () => {
      if (drawer.open) return;
      drawer.showModal();
      document.documentElement.classList.add('menu-open');
      openBtn.setAttribute('aria-expanded', 'true');
      const first = drawer.querySelector('.drawer-nav a') || focusables()[0];
      if (first) first.focus();
    };
    const close = () => { if (drawer.open) drawer.close(); };

    openBtn.addEventListener('click', open);
    drawer.querySelectorAll('[data-menu-close]').forEach((b) => b.addEventListener('click', close));
    // In-page links: close first so the page can scroll to the target.
    drawer.querySelectorAll('[data-menu-link]').forEach((a) => a.addEventListener('click', close));

    // Backdrop: the dialog box itself fills the viewport; the panel is the only content.
    drawer.addEventListener('click', (e) => { if (e.target === drawer) close(); });

    // Escape: the dialog fires `cancel`; close it ourselves so focus handling is uniform.
    drawer.addEventListener('cancel', (e) => { e.preventDefault(); close(); });

    drawer.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === first || !drawer.contains(document.activeElement))) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && (document.activeElement === last || !drawer.contains(document.activeElement))) {
        e.preventDefault(); first.focus();
      }
    });

    drawer.addEventListener('close', () => {
      document.documentElement.classList.remove('menu-open');
      openBtn.setAttribute('aria-expanded', 'false');
      openBtn.focus({ preventScroll: true });
    });
  }

  // ---------- header language dropdown (<details>) ----------
  const langMenus = [...document.querySelectorAll('[data-lang-menu]')];
  document.addEventListener('click', (e) => {
    langMenus.forEach((d) => { if (d.open && !d.contains(e.target)) d.open = false; });
  });
  langMenus.forEach((d) => {
    d.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && d.open) {
        d.open = false;
        const s = d.querySelector('summary');
        if (s) s.focus();
      }
    });
  });

  // ---------- copy email ----------
  const status = document.querySelector('[data-copy-status]');
  const writeClipboard = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch { /* fall through */ }
    }
    // Fallback for non-secure contexts / denied permission.
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.className = 'sr-only';
    document.body.append(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch { ok = false; }
    ta.remove();
    return ok;
  };

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    const label = btn.querySelector('.copy-label');
    let timer = 0;
    btn.addEventListener('click', async () => {
      const ok = await writeClipboard(btn.dataset.copy || '');
      window.clearTimeout(timer);
      btn.dataset.state = ok ? 'copied' : 'failed';
      if (label) label.textContent = ok ? btn.dataset.copied : btn.dataset.label;
      if (status) {
        status.textContent = '';
        // A fresh text node after clearing makes screen readers re-announce repeats.
        window.requestAnimationFrame(() => { status.textContent = ok ? btn.dataset.announce : btn.dataset.failed; });
      }
      timer = window.setTimeout(() => {
        delete btn.dataset.state;
        if (label) label.textContent = btn.dataset.label;
      }, 2600);
    });
  });
})();
