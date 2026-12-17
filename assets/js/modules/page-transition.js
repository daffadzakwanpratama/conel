/* ==========================================================================
   CONEL — Smooth Cross-Page Navigation Transitions
   ========================================================================== */

export function initPageTransitions({ durationMs = 190 } = {}) {
  let isLeaving = false;

  // Restore visibility when returning via browser Back/Forward cache (bfcache)
  window.addEventListener('pageshow', () => {
    isLeaving = false;
    document.body.classList.remove('is-page-leaving');
  });

  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || isLeaving) return;
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    const link = e.target.closest('a[href]');
    if (!link) return;
    if (link.hasAttribute('download') || link.getAttribute('aria-disabled') === 'true') return;

    const target = (link.getAttribute('target') || '').toLowerCase();
    if (target && target !== '_self') return;

    const rawHref = link.getAttribute('href') || '';
    if (
      !rawHref ||
      rawHref.startsWith('#') ||
      rawHref.startsWith('mailto:') ||
      rawHref.startsWith('tel:') ||
      rawHref.startsWith('javascript:')
    ) {
      return;
    }

    let destUrl;
    try {
      destUrl = new URL(link.href, window.location.href);
    } catch {
      return;
    }

    // Only animate same-origin navigations to a different document
    if (destUrl.origin !== window.location.origin) return;
    if (destUrl.pathname === window.location.pathname && destUrl.search === window.location.search) {
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    e.preventDefault();
    isLeaving = true;
    document.body.classList.add('is-page-leaving');

    window.setTimeout(() => {
      document.body.classList.remove('is-menu-open');
      window.location.href = destUrl.href;
    }, durationMs);
  });
}
