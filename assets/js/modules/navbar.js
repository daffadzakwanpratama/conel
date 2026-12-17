/* ==========================================================================
   CONEL — Architectural Navbar, Mobile Drawer & Smart Auto-Hide
   ========================================================================== */

export function initNavbar({ withAutoHide = true } = {}) {
  const body = document.body;
  const dockedTopbar = document.getElementById('dockedTopbar');
  const navBrandHome = document.getElementById('navBrandHome');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');
  const heroHeadline = document.querySelector('.hero-monumental, .pricing-title');
  const section2El = document.getElementById('products');

  let lastScrollY = window.scrollY;
  let navAutoHideTimer = null;
  let isPointerOverNav = false;

  function closeAllAccordions() {
    if (!mobileNavDrawer) return;
    mobileNavDrawer.querySelectorAll('.nav-mobile-acc.is-open').forEach((acc) => {
      acc.classList.remove('is-open');
      const btn = acc.querySelector('[data-mobile-acc]');
      if (btn) btn.setAttribute('aria-expanded', 'false');
    });
  }

  function openMenu() {
    body.classList.add('is-menu-open');
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'true');
    if (mobileNavDrawer) mobileNavDrawer.setAttribute('aria-hidden', 'false');
  }

  function closeMenu() {
    body.classList.remove('is-menu-open');
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
    if (mobileNavDrawer) mobileNavDrawer.setAttribute('aria-hidden', 'true');
    closeAllAccordions();
  }

  function toggleMenu() {
    if (body.classList.contains('is-menu-open')) closeMenu();
    else openMenu();
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', toggleMenu);
  if (mobileNavDrawer) {
    mobileNavDrawer.querySelectorAll('a[href]').forEach((link) => {
      link.addEventListener('click', () => {
        const href = link.getAttribute('href') || '';
        if (href.startsWith('#')) closeMenu();
      });
    });

    mobileNavDrawer.querySelectorAll('[data-mobile-acc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const acc = btn.closest('.nav-mobile-acc');
        if (!acc) return;
        const willOpen = !acc.classList.contains('is-open');
        closeAllAccordions();
        if (willOpen) {
          acc.classList.add('is-open');
          btn.setAttribute('aria-expanded', 'true');
        }
      });
    });
  }
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  body.classList.remove('is-nav-hidden');
  if (!body.classList.contains('is-docked')) {
    requestAnimationFrame(() => {
      body.classList.add('is-ready', 'is-docked');
    });
  }

  if (navBrandHome) {
    navBrandHome.addEventListener('click', (e) => {
      e.preventDefault();
      closeMenu();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (!withAutoHide) return;

  function clearNavAutoHide() {
    if (navAutoHideTimer) {
      clearTimeout(navAutoHideTimer);
      navAutoHideTimer = null;
    }
  }

  function isInLowerSections() {
    if (section2El) return section2El.getBoundingClientRect().top <= 160;
    return window.scrollY > 220;
  }

  function scheduleNavAutoHide(delayMs = 2500) {
    clearNavAutoHide();
    navAutoHideTimer = setTimeout(() => {
      if (isInLowerSections() && !isPointerOverNav && !body.classList.contains('is-menu-open')) {
        body.classList.add('is-nav-hidden');
      }
      navAutoHideTimer = null;
    }, delayMs);
  }

  if (dockedTopbar) {
    dockedTopbar.addEventListener('pointerenter', () => {
      isPointerOverNav = true;
      clearNavAutoHide();
    });
    dockedTopbar.addEventListener('pointerleave', () => {
      isPointerOverNav = false;
      if (isInLowerSections() && !body.classList.contains('is-nav-hidden')) {
        scheduleNavAutoHide(1800);
      }
    });
  }

  let scrollRaf = null;

  function onNavScroll() {
    scrollRaf = null;
    if (body.classList.contains('is-menu-open')) return;

    const currentY = window.scrollY;
    const delta = currentY - lastScrollY;
    const inSection2OrBelow = isInLowerSections();
    const passedHeroHeadline = heroHeadline ? heroHeadline.getBoundingClientRect().bottom <= 84 : currentY > 220;

    if (inSection2OrBelow) {
      if (delta > 4) {
        clearNavAutoHide();
        body.classList.add('is-nav-hidden');
      } else if (delta < -4) {
        body.classList.remove('is-nav-hidden');
        scheduleNavAutoHide(2500);
      }
    } else {
      clearNavAutoHide();
      if (!passedHeroHeadline || currentY <= 16) {
        body.classList.remove('is-nav-hidden');
      } else if (delta > 4) {
        body.classList.add('is-nav-hidden');
      } else if (delta < -4) {
        body.classList.remove('is-nav-hidden');
      }
    }

    lastScrollY = currentY;
  }

  window.addEventListener('scroll', () => {
    if (!scrollRaf) {
      scrollRaf = requestAnimationFrame(onNavScroll);
    }
  }, { passive: true });
}