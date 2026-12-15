/* ==========================================================================
   CONEL — Architectural Navbar, Mobile Drawer & Smart Auto-Hide
   ========================================================================== */

export function initNavbar({ withAutoHide = true } = {}) {
  const body = document.body;
  const dockedTopbar = document.getElementById('dockedTopbar');
  const navBrandHome = document.getElementById('navBrandHome');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');
  const heroHeadline = document.querySelector('.hero-monumental');
  const section2El = document.getElementById('products');

  let lastScrollY = window.scrollY;
  let navAutoHideTimer = null;
  let isPointerOverNav = false;

  function openMenu() {
    body.classList.add('is-menu-open');
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'true');
    if (mobileNavDrawer) mobileNavDrawer.setAttribute('aria-hidden', 'false');
  }

  function closeMenu() {
    body.classList.remove('is-menu-open');
    if (mobileMenuBtn) mobileMenuBtn.setAttribute('aria-expanded', 'false');
    if (mobileNavDrawer) mobileNavDrawer.setAttribute('aria-hidden', 'true');
  }

  function toggleMenu() {
    if (body.classList.contains('is-menu-open')) closeMenu();
    else openMenu();
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', toggleMenu);
  if (mobileNavDrawer) {
    mobileNavDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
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

  function scheduleNavAutoHide(delayMs = 2500) {
    clearNavAutoHide();
    navAutoHideTimer = setTimeout(() => {
      const stillInSec2 = section2El ? section2El.getBoundingClientRect().top <= 160 : false;
      if (stillInSec2 && !isPointerOverNav && !body.classList.contains('is-menu-open')) {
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
      const inSec2 = section2El ? section2El.getBoundingClientRect().top <= 160 : false;
      if (inSec2 && !body.classList.contains('is-nav-hidden')) {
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
    const inSection2OrBelow = section2El ? section2El.getBoundingClientRect().top <= 160 : false;
    const passedHeroHeadline = heroHeadline ? heroHeadline.getBoundingClientRect().bottom <= 84 : currentY > 260;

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