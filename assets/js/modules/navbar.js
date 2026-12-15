/* ==========================================================================
   CONEL — Architectural Navbar, Mobile Drawer, Docked Logo & Smart Auto-Hide
   ========================================================================== */

export function initNavbar({ withLogoDock = true, withAutoHide = true } = {}) {
  const body = document.body;
  const dockedTopbar = document.getElementById('dockedTopbar');
  const logoViewport = document.getElementById('logoViewport');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');
  const heroHeadline = document.querySelector('.hero-monumental');
  const section2El = document.getElementById('products');

  let isDocked = !withLogoDock;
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

  function computeDockedTransform() {
    if (!logoViewport) return '';
    const baseWidth = logoViewport.offsetWidth || Math.min(1040, window.innerWidth * 0.92);
    const targetViewportWidth = window.innerWidth < 640 ? 126 : 150;
    const targetScale = targetViewportWidth / baseWidth;
    const frameInset = window.innerWidth <= 640 ? 6 : 12;
    const dockMarginLeft = frameInset + (window.innerWidth < 640 ? 14 : 20);
    const dockedCenterX = dockMarginLeft + baseWidth * targetScale * 0.40;
    const dockedCenterY = frameInset + 34;
    const dx = dockedCenterX - window.innerWidth / 2;
    const dy = dockedCenterY - window.innerHeight / 2;
    return `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${targetScale.toFixed(4)})`;
  }

  function dockLogoInstantly() {
    if (!logoViewport) return;
    isDocked = true;
    logoViewport.style.transition = 'none';
    logoViewport.style.transform = computeDockedTransform();
    void logoViewport.offsetWidth;
    logoViewport.style.transition = '';
  }

  if (withLogoDock && logoViewport) {
    dockLogoInstantly();
    body.classList.remove('is-nav-hidden');
    requestAnimationFrame(() => {
      body.classList.add('is-ready', 'is-docked');
    });

    const handleLogoActivate = () => {
      if (!body.classList.contains('is-ready')) return;
      if (isDocked) {
        closeMenu();
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    };

    logoViewport.addEventListener('click', handleLogoActivate);
    logoViewport.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleLogoActivate();
      }
    });

    window.addEventListener('resize', () => {
      if (isDocked) dockLogoInstantly();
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

  [dockedTopbar, logoViewport].forEach((el) => {
    if (!el) return;
    el.addEventListener('pointerenter', () => {
      isPointerOverNav = true;
      clearNavAutoHide();
    });
    el.addEventListener('pointerleave', () => {
      isPointerOverNav = false;
      const inSec2 = section2El ? section2El.getBoundingClientRect().top <= 160 : false;
      if (inSec2 && !body.classList.contains('is-nav-hidden')) {
        scheduleNavAutoHide(1800);
      }
    });
  });

  let scrollRaf = null;

  function onNavScroll() {
    scrollRaf = null;
    if (!isDocked || body.classList.contains('is-menu-open')) return;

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