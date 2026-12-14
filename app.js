/* ==========================================================================
   CONEL — Editorial Greeting Curtain, Architectural Navbar & Interactions
   ========================================================================== */

(() => {
  const html = document.documentElement;
  const body = document.body;

  // Prevent browser from restoring old scroll position during initial curtain
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }

  const greetingCurtain = document.getElementById('greetingCurtain');
  const logoViewport = document.getElementById('logoViewport');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');

  const CURTAIN_HOLD_MS = 1350;
  const CURTAIN_EXIT_MS = 850;

  let isDocked = false;
  let lastScrollY = 0;

  /* ========================================================================
     DOCKED NAVBAR LOGO POSITIONING
     ======================================================================== */

  function computeDockedTransform() {
    if (!logoViewport) return '';
    const baseWidth = logoViewport.offsetWidth || Math.min(1040, window.innerWidth * 0.92);
    // Crisp navbar logo width (~122px visible CONEL width -> ~150px viewport width)
    const targetViewportWidth = window.innerWidth < 640 ? 126 : 150;
    const targetScale = targetViewportWidth / baseWidth;

    // Align visual left edge of CONEL (at x=104/1040 = 10% inside viewport) to framed navbar left margin
    const frameInset = window.innerWidth <= 640 ? 6 : 12;
    const dockMarginLeft = frameInset + (window.innerWidth < 640 ? 14 : 20);
    const dockedCenterX = dockMarginLeft + baseWidth * targetScale * 0.40;
    const dockedCenterY = frameInset + 34; // dead vertical center of 68px framed architectural navbar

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

  /* ========================================================================
     EDITORIAL GREETING CURTAIN (~1.2s)
     ======================================================================== */

  function revealMainPage() {
    html.classList.remove('is-loading');
    body.classList.remove('is-loading', 'is-nav-hidden');
    body.classList.add('is-ready', 'is-docked');
    lastScrollY = 0;
  }

  function runGreetingCurtain() {
    window.scrollTo({ top: 0, behavior: 'instant' });
    dockLogoInstantly();

    const prefersReducedMotion =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!greetingCurtain || prefersReducedMotion) {
      if (greetingCurtain) greetingCurtain.classList.add('is-done');
      revealMainPage();
      return;
    }

    // Trigger masked greeting rise on next frame
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        greetingCurtain.classList.add('is-active');
      });
    });

    // Lift curtain smoothly after ~1.15s and reveal Navbar + Hero
    setTimeout(() => {
      greetingCurtain.classList.add('is-leaving');
      setTimeout(revealMainPage, 120);
      setTimeout(() => {
        greetingCurtain.classList.add('is-done');
      }, CURTAIN_EXIT_MS);
    }, CURTAIN_HOLD_MS);
  }

  /* ========================================================================
     SCROLL LOCK DURING CURTAIN & SMOOTH AUTO-HIDE NAVBAR
     ======================================================================== */

  window.addEventListener('wheel', (e) => {
    if (body.classList.contains('is-loading')) {
      e.preventDefault();
    }
  }, { passive: false });

  window.addEventListener('touchmove', (e) => {
    if (body.classList.contains('is-loading')) {
      e.preventDefault();
    }
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    const isScrollKey = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key);
    if (body.classList.contains('is-loading') && isScrollKey) {
      e.preventDefault();
    }
  });

  const dockedTopbar = document.getElementById('dockedTopbar');
  const heroHeadline = document.querySelector('.hero-monumental');
  const section2El = document.getElementById('products');
  let navAutoHideTimer = null;
  let isPointerOverNav = false;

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

  // Keep navbar open while user is hovering over it or the logo, then auto-hide after leaving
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

  window.addEventListener('scroll', () => {
    if (body.classList.contains('is-loading')) {
      window.scrollTo(0, 0);
      lastScrollY = 0;
      return;
    }

    if (!isDocked || body.classList.contains('is-menu-open')) return;

    const currentY = window.scrollY;
    const delta = currentY - lastScrollY;

    const inSection2OrBelow = section2El
      ? section2El.getBoundingClientRect().top <= 160
      : false;

    const passedHeroHeadline = heroHeadline
      ? heroHeadline.getBoundingClientRect().bottom <= 84
      : currentY > 260;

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
  }, { passive: true });

  // Keep docked navbar logo accurately positioned on window resize
  window.addEventListener('resize', () => {
    if (isDocked) {
      logoViewport.style.transition = 'none';
      logoViewport.style.transform = computeDockedTransform();
      void logoViewport.offsetWidth;
      logoViewport.style.transition = '';
    }
  });

  /* ========================================================================
     MOBILE ARCHITECTURAL DRAWER CONTROLS
     ======================================================================== */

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
    if (body.classList.contains('is-menu-open')) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  if (mobileMenuBtn) mobileMenuBtn.addEventListener('click', toggleMenu);

  if (mobileNavDrawer) {
    mobileNavDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });
  }

  // Close mobile drawer on Escape
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu();
  });

  /* ========================================================================
     ARCHITECTURAL PIXEL-MATRIX NAVBAR HOVER & EMBER CURSOR SQUARE
     (Pre-generated & GPU-warmed during initial intro preloader so hover is instant!)
     ======================================================================== */

  function initNavbarPixelMatrix() {
    const TILE_SIZE = 11;
    const STAGGER_MS = 270;
    const TILE_FADE_MS = 145;

    const cells = Array.from(document.querySelectorAll('[data-pixel-cell]'));
    const instances = [];

    function setupCell(el) {
      const isAccent = el.dataset.pixelCell === 'accent';
      const canvas = document.createElement('canvas');
      canvas.className = 'pixel-hover-canvas';
      canvas.setAttribute('aria-hidden', 'true');
      el.insertBefore(canvas, el.firstChild);

      const ctx = canvas.getContext('2d', { alpha: true });
      let cols = 0;
      let rows = 0;
      let w = 0;
      let h = 0;
      let tiles = [];
      let hovering = false;
      let animStart = 0;
      let rafIdCell = null;

      function prebuild() {
        const rect = el.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2) return false;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const nextW = Math.ceil(rect.width);
        const nextH = Math.ceil(rect.height);
        const nextCols = Math.max(1, Math.ceil(nextW / TILE_SIZE));
        const nextRows = Math.max(1, Math.ceil(nextH / TILE_SIZE));

        if (nextW === w && nextH === h && nextCols === cols && nextRows === rows && tiles.length) {
          return true;
        }

        w = nextW;
        h = nextH;
        cols = nextCols;
        rows = nextRows;

        canvas.width = Math.ceil(w * dpr);
        canvas.height = Math.ceil(h * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        const tileW = w / cols;
        const tileH = h / rows;
        const maxProg = Math.max(1, (cols - 1) * 0.68 + (rows - 1) * 1.15);

        tiles = new Array(cols * rows);
        for (let row = 0; row < rows; row++) {
          for (let col = 0; col < cols; col++) {
            const rawProg = (col * 0.68 + row * 1.15) / maxProg;
            const jitter = row === 0 && col === 0 ? 0 : Math.random();
            tiles[row * cols + col] = {
              x: Math.floor(col * tileW),
              y: Math.floor(row * tileH),
              tw: Math.ceil(tileW) + 0.5,
              th: Math.ceil(tileH) + 0.5,
              inDelay: (rawProg * 0.78 + jitter * 0.22) * STAGGER_MS,
              outDelay: ((1 - rawProg) * 0.78 + jitter * 0.22) * (STAGGER_MS * 0.75),
              delay: 0,
              value: hovering ? 1 : 0,
              from: hovering ? 1 : 0,
            };
          }
        }

        // Pre-warm GPU texture backing during intro preloader, then hide until hovered
        clearCanvasFull();
        if (!hovering) canvas.style.visibility = 'hidden';
        return true;
      }

      function clearCanvasFull() {
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.restore();
      }

      function getPalette() {
        if (isAccent) {
          return { r: 240, g: 78, b: 35 }; // CONEL Ember #F04E23
        }
        const isDark = body.classList.contains('is-dark-section') && !body.classList.contains('is-menu-open');
        return isDark
          ? { r: 244, g: 244, b: 242 } // Crisp Paper White on dark sections
          : { r: 26, g: 26, b: 24 };   // Deep Charcoal Ink on light sections
      }

      function renderAt(now) {
        if (!tiles.length) {
          rafIdCell = null;
          return;
        }

        const elapsed = now - animStart;
        const target = hovering ? 1 : 0;
        const { r, g, b } = getPalette();

        clearCanvasFull();

        let allDone = true;
        for (let i = 0; i < tiles.length; i++) {
          const tile = tiles[i];
          const local = (elapsed - tile.delay) / TILE_FADE_MS;
          let val;
          if (local <= 0) {
            val = tile.from;
            allDone = false;
          } else if (local >= 1) {
            val = target;
          } else {
            // Immediate ignition on first step (no dead gap) + crisp 4-step pixel quantization
            const stepped = hovering
              ? Math.min(1, Math.ceil(local * 4) / 4)
              : Math.max(0, Math.floor((1 - local) * 4) / 4);
            val = hovering
              ? tile.from + (1 - tile.from) * stepped
              : tile.from * stepped;
            allDone = false;
          }
          tile.value = val;

          if (val > 0.01) {
            ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${val.toFixed(3)})`;
            ctx.fillRect(tile.x, tile.y, tile.tw, tile.th);
          }
        }

        if (!allDone) {
          rafIdCell = requestAnimationFrame(renderAt);
        } else {
          rafIdCell = null;
          if (!hovering) {
            clearCanvasFull();
            canvas.style.visibility = 'hidden';
          }
        }
      }

      function setHover(nextHover) {
        if (hovering === nextHover) return;
        hovering = nextHover;
        if (!tiles.length && !prebuild()) return;

        canvas.style.visibility = 'visible';

        for (let i = 0; i < tiles.length; i++) {
          const tile = tiles[i];
          tile.from = tile.value;
          tile.delay = nextHover ? tile.inDelay : tile.outDelay;
        }

        // Start 16ms ahead so top-left corner pixels ignite synchronously on frame 0!
        const now = performance.now();
        animStart = now - 16;
        if (rafIdCell) cancelAnimationFrame(rafIdCell);
        renderAt(now);
      }

      // For dropdown parent cells, track hover on the entire group so the cell stays filled while browsing its dropdown
      const parentGroup = el.closest('.nav-cell-group');
      const hoverTarget = parentGroup && el.classList.contains('nav-cell') ? parentGroup : el;
      hoverTarget.addEventListener('pointerenter', () => {
        setHover(true);
        // Pre-warm child dropdown item canvases the instant the dropdown opens (display: flex)
        if (parentGroup && el.classList.contains('nav-cell')) {
          requestAnimationFrame(() => {
            instances.forEach((inst) => {
              if (inst.el.closest('.nav-cell-group') === parentGroup && inst.el !== el) {
                inst.prebuild();
              }
            });
          });
        }
      });
      hoverTarget.addEventListener('pointerleave', () => setHover(false));

      // Release focus after mouse click so dropdown never stays stuck open
      el.addEventListener('click', () => {
        el.blur();
      });

      instances.push({ el, prebuild });
    }

    cells.forEach(setupCell);

    function prewarmAll() {
      instances.forEach((inst) => inst.prebuild());
    }

    // Pre-build immediately during initial load/preloader, again once web fonts finish loading, and on resize
    prewarmAll();
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(prewarmAll);
    }
    window.addEventListener('resize', prewarmAll);

    // Global Ember square cursor tracker across the entire page (desktop fine-pointer only)
    const cursorSq = document.getElementById('navCursorSq');
    if (cursorSq && window.matchMedia('(pointer: fine)').matches) {
      let sqX = -100;
      let sqY = -100;
      let targetX = -100;
      let targetY = -100;
      let isInside = false;
      let sqRaf = null;

      function tickCursor() {
        sqX += (targetX - sqX) * 0.42;
        sqY += (targetY - sqY) * 0.42;
        cursorSq.style.transform = `translate3d(${(sqX - 13).toFixed(1)}px, ${(sqY - 4).toFixed(1)}px, 0) scale(${isInside ? 1 : 0.4})`;
        if (isInside || Math.hypot(targetX - sqX, targetY - sqY) > 0.4) {
          sqRaf = requestAnimationFrame(tickCursor);
        } else {
          sqRaf = null;
        }
      }

      function hideCursorSq() {
        isInside = false;
        cursorSq.classList.remove('is-visible');
      }

      window.addEventListener('pointermove', (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!isInside) {
          sqX = targetX;
          sqY = targetY;
          isInside = true;
          cursorSq.classList.add('is-visible');
        }
        if (!sqRaf) sqRaf = requestAnimationFrame(tickCursor);
      }, { passive: true });

      document.documentElement.addEventListener('pointerleave', hideCursorSq);
      window.addEventListener('blur', hideCursorSq);
    }

    return { prewarmAll };
  }

  const navbarPixelEngine = initNavbarPixelMatrix();

  /* ========================================================================
     INTERACTIVE CONTROLS (NAVBAR HOME CLICK)
     ======================================================================== */

  function handleLogoActivate() {
    if (!body.classList.contains('is-ready')) return;
    if (isDocked) {
      closeMenu();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  if (logoViewport) {
    logoViewport.addEventListener('click', handleLogoActivate);
    logoViewport.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleLogoActivate();
      }
    });
  }

  logoViewport.addEventListener('pointerdown', () => {
    if (!body.classList.contains('is-ready') || isDocked || isWireframePinned) return;
    body.classList.add('show-wireframe');
  });

  window.addEventListener('pointerup', () => {
    if (!isWireframePinned) {
      body.classList.remove('show-wireframe');
    }
  });


  /* ========================================================================
     SECTION 1: SCROLL-HIGHLIGHT COPY & ECOSYSTEM TICKER
     ======================================================================== */

  function initFeatureSplitSection() {
    const splitBody = document.getElementById('featureSplitBody');
    const statementEl = document.getElementById('fsScrollStatement');
    const ecoTrack = document.getElementById('ecoTrack');
    const ecoPrevBtn = document.getElementById('ecoPrevBtn');
    const ecoNextBtn = document.getElementById('ecoNextBtn');

    if (!splitBody || !statementEl) return;

    // 1. Wrap each word in <span class="sr-word"> during initial load
    const rawWords = statementEl.textContent.trim().split(/\s+/);
    statementEl.innerHTML = rawWords
      .map((word) => `<span class="sr-word">${word}</span>`)
      .join(' ');
    const wordSpans = Array.from(statementEl.querySelectorAll('.sr-word'));

    // 2. Scroll-scrubbed word illumination
    let fsTicking = false;

    function updateFeatureSplit() {
      const rect = splitBody.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const startY = vh * 0.88;
      const travel = Math.max(1, rect.height * 0.78);
      const rawP = (startY - rect.top) / travel;
      const p = Math.max(0, Math.min(1, rawP));

      const litCount = Math.round(p * wordSpans.length);
      for (let i = 0; i < wordSpans.length; i++) {
        wordSpans[i].classList.toggle('is-lit', i < litCount);
      }
    }

    function onScrollFS() {
      if (fsTicking) return;
      fsTicking = true;
      requestAnimationFrame(() => {
        updateFeatureSplit();
        fsTicking = false;
      });
    }

    window.addEventListener('scroll', onScrollFS, { passive: true });
    window.addEventListener('resize', updateFeatureSplit);
    updateFeatureSplit();

    // 3. After-Effects Style Private Conel AI Chat Choreography
    const chatStage = document.getElementById('conelChatStage');
    const pixelBackdrop = document.getElementById('ccPixelBackdrop');
    const statusText = document.getElementById('ccStatusText');
    const userMsg = document.getElementById('ccUserMsg');
    const userBubble = document.getElementById('ccUserBubble');
    const aiMsg = document.getElementById('ccAiMsg');
    const aiThinking = document.getElementById('ccThinking');
    const thinkLabel = document.getElementById('ccThinkLabel');
    const aiBody = document.getElementById('ccAiBody');
    const aiChips = document.getElementById('ccAiChips');
    const placeholderEl = document.getElementById('ccPlaceholder');
    const typedTextEl = document.getElementById('ccTypedText');
    const sendBtn = document.getElementById('ccSendBtn');
    const nextPromptBtn = document.getElementById('ccNextPromptBtn');

    if (chatStage && pixelBackdrop && typedTextEl && userBubble && aiBody) {
      // Build dithered pixel backdrop (36 x 6 = 216 subtle squares)
      const pxCells = [];
      const frag = document.createDocumentFragment();
      for (let i = 0; i < 216; i++) {
        const cell = document.createElement('span');
        cell.className = 'cc-px';
        const row = Math.floor(i / 36);
        const seed = ((i * 29 + row * 13) % 17) / 17;
        const baseOp = seed > 0.52 ? (0.04 + (seed - 0.52) * 0.28) : 0.015;
        cell.style.setProperty('--op', baseOp.toFixed(3));
        frag.appendChild(cell);
        pxCells.push(cell);
      }
      pixelBackdrop.appendChild(frag);

      // Gentle ambient pixel shimmer (intensifies with Ember pulses when AI is thinking)
      setInterval(() => {
        if (document.hidden) return;
        const isThinking = chatStage.classList.contains('is-thinking');
        const count = isThinking ? 8 : 3;
        for (let k = 0; k < count; k++) {
          const idx = Math.floor(Math.random() * pxCells.length);
          const cls = isThinking && Math.random() > 0.55 ? 'is-ember' : 'is-pulse';
          pxCells[idx].classList.add(cls);
          setTimeout(() => pxCells[idx].classList.remove('is-pulse', 'is-ember'), 650);
        }
      }, 360);

      const SCENARIOS = [
        {
          prompt: 'Audit our Q4 vendor contracts and flag data privacy risks.',
          thinking: 'Scanning 14 internal contracts locally on Node ID-01...',
          answer:
            'Done. Flagged 3 high-priority clauses involving cross-border data transfer in Vendor B & C. Drafted compliant Indonesian PDP revisions ready for legal review.',
          chips: [
            { text: '0 BYTES SENT EXTERNALLY', ember: true },
            { text: '3 CLAUSES FLAGGED' },
            { text: '0.8s LOCAL' },
          ],
        },
        {
          prompt: 'Summarize today’s operations log and draft a leadership brief.',
          thinking: 'Aggregating internal telemetry across 4 departments...',
          answer:
            'Throughput rose 18% with zero downtime across Jakarta nodes. Two procurement approvals are pending sign-off — executive brief is ready to export.',
          chips: [
            { text: '100% INDONESIA HOSTED', ember: true },
            { text: '4 SOURCES SYNCED' },
            { text: 'BRIEF READY' },
          ],
        },
        {
          prompt: 'How fast can we connect our SaaS product to CONEL AI Engine?',
          thinking: 'Mapping private API architecture & deployment specs...',
          answer:
            'Connect via our drop-in private endpoint in under a day. Dedicated Indonesian inference, custom fine-tuning, and full enterprise privacy out of the box.',
          chips: [
            { text: 'ONE ENGINE · MANY APPS', ember: true },
            { text: 'DROP-IN API' },
            { text: 'ZERO GPU SETUP' },
          ],
        },
      ];

      let scenarioIdx = 0;
      let runToken = 0;
      let hasStarted = false;

      function wait(ms, token) {
        return new Promise((resolve) => {
          setTimeout(() => resolve(token === runToken), ms);
        });
      }

      async function playScenario(idx) {
        const token = ++runToken;
        const sc = SCENARIOS[idx % SCENARIOS.length];

        // Reset stage cleanly
        chatStage.classList.remove('is-typing', 'is-thinking');
        userMsg.classList.remove('is-shown', 'is-exiting');
        aiMsg.classList.remove('is-shown', 'is-exiting');
        aiThinking.classList.remove('is-active');
        sendBtn.classList.remove('is-ready', 'is-pressed');
        placeholderEl.classList.remove('is-hidden');
        typedTextEl.textContent = '';
        userBubble.textContent = '';
        aiBody.innerHTML = '';
        aiChips.innerHTML = '';
        statusText.textContent = 'Ready to answer · Private Conel';

        if (!(await wait(450, token))) return;

        // Phase 1: Realistic human typing into composer
        chatStage.classList.add('is-typing');
        placeholderEl.classList.add('is-hidden');
        let typed = '';
        for (let i = 0; i < sc.prompt.length; i++) {
          if (token !== runToken) return;
          const ch = sc.prompt[i];
          typed += ch;
          typedTextEl.textContent = typed;
          if (i === 4) sendBtn.classList.add('is-ready');
          const delay = ch === ' ' ? 42 + Math.random() * 34 : 22 + Math.random() * 36;
          if (!(await wait(delay, token))) return;
        }

        if (!(await wait(340, token))) return;

        // Phase 2: Tactile Send button press & message launch
        sendBtn.classList.add('is-pressed');
        if (!(await wait(140, token))) return;
        sendBtn.classList.remove('is-pressed', 'is-ready');
        chatStage.classList.remove('is-typing');
        typedTextEl.textContent = '';
        placeholderEl.classList.remove('is-hidden');

        userBubble.textContent = sc.prompt;
        userMsg.classList.add('is-shown');

        if (!(await wait(280, token))) return;

        // Phase 3: Private Conel Thinking on Indonesian Node
        chatStage.classList.add('is-thinking');
        statusText.textContent = 'Thinking · Hosted in Indonesia';
        thinkLabel.textContent = sc.thinking;
        aiThinking.classList.add('is-active');
        aiMsg.classList.add('is-shown');

        if (!(await wait(1150, token))) return;

        // Phase 4: Live LLM token-by-token streaming
        aiThinking.classList.remove('is-active');
        statusText.textContent = 'Streaming response · Private Conel';
        const tokens = sc.answer.split(' ');
        let built = '';
        for (let i = 0; i < tokens.length; i++) {
          if (token !== runToken) return;
          built += (i === 0 ? '' : ' ') + tokens[i];
          aiBody.innerHTML = `${built}<span class="cc-stream-cursor"></span>`;
          const stepDelay = 34 + Math.random() * 44;
          if (!(await wait(stepDelay, token))) return;
        }

        // Finalize response & reveal structured insight chips
        aiBody.textContent = sc.answer;
        chatStage.classList.remove('is-thinking');
        statusText.textContent = 'Answered locally · Private Conel';

        sc.chips.forEach((chip, cIdx) => {
          const span = document.createElement('span');
          span.className = chip.ember ? 'cc-chip cc-chip-ember' : 'cc-chip';
          span.style.animationDelay = `${cIdx * 95}ms`;
          span.textContent = chip.text;
          aiChips.appendChild(span);
        });

        // Phase 5: Hold for reading, then gracefully exit to next scenario
        if (!(await wait(3600, token))) return;
        userMsg.classList.add('is-exiting');
        aiMsg.classList.add('is-exiting');
        if (!(await wait(420, token))) return;

        scenarioIdx = (idx + 1) % SCENARIOS.length;
        playScenario(scenarioIdx);
      }

      // Start smoothly as soon as Section 1 enters viewport
      const chatObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && !hasStarted) {
              hasStarted = true;
              playScenario(scenarioIdx);
              chatObserver.disconnect();
            }
          });
        },
        { threshold: 0.2 }
      );
      chatObserver.observe(chatStage);

      // Allow visitors to click "Example prompts" to jump straight to the next demo
      if (nextPromptBtn) {
        nextPromptBtn.addEventListener('click', () => {
          hasStarted = true;
          scenarioIdx = (scenarioIdx + 1) % SCENARIOS.length;
          playScenario(scenarioIdx);
        });
      }
    }

    // 3. Ecosystem strip arrow stepping
    if (ecoTrack && ecoPrevBtn && ecoNextBtn) {
      let ecoIndex = 0;
      const cards = ecoTrack.querySelectorAll('.fs-eco-card');

      function applyEcoStep() {
        const visibleCount = window.innerWidth <= 960 ? 2 : 3;
        const maxIndex = Math.max(0, cards.length - visibleCount);
        ecoIndex = Math.max(0, Math.min(maxIndex, ecoIndex));
        const stepPct = (100 / visibleCount) * ecoIndex;
        ecoTrack.style.transform = `translate3d(-${stepPct.toFixed(3)}%, 0, 0)`;
      }

      ecoPrevBtn.addEventListener('click', () => {
        ecoIndex -= 1;
        applyEcoStep();
      });

      ecoNextBtn.addEventListener('click', () => {
        ecoIndex += 1;
        applyEcoStep();
      });

      window.addEventListener('resize', applyEcoStep);
    }
  }

  initFeatureSplitSection();

  /* ========================================================================
     HERO: INTERACTIVE 40x40px ARCHITECTURAL CURSOR GRID TRAIL (OPSI 1)
     ======================================================================== */

  function initHeroCursorGrid() {
    const heroEl = document.getElementById('vision');
    const gridCanvas = document.getElementById('heroGridCanvas');
    if (!heroEl || !gridCanvas || !window.matchMedia('(pointer: fine)').matches) return;

    const gCtx = gridCanvas.getContext('2d', { alpha: true });
    const CELL = 40; // Matches .drafting-grid 40px x 40px exactly
    let w = 0;
    let h = 0;
    let dpr = 1;
    let lastKey = '';
    let rafGrid = null;
    const activeCells = new Map(); // key "col,row" -> { col, row, alpha, isEmber }

    function resizeGrid() {
      const rect = heroEl.getBoundingClientRect();
      w = Math.ceil(rect.width);
      h = Math.ceil(rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      gridCanvas.width = Math.ceil(w * dpr);
      gridCanvas.height = Math.ceil(h * dpr);
      gCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function ignite(col, row, alpha, isEmber) {
      if (col < 0 || row < 0 || col * CELL >= w || row * CELL >= h) return;
      const key = `${col},${row}`;
      const existing = activeCells.get(key);
      if (!existing || alpha > existing.alpha) {
        activeCells.set(key, {
          col,
          row,
          alpha,
          isEmber: existing ? existing.isEmber || isEmber : isEmber,
        });
      }
    }

    function renderGrid() {
      gCtx.save();
      gCtx.setTransform(1, 0, 0, 1, 0, 0);
      gCtx.clearRect(0, 0, gridCanvas.width, gridCanvas.height);
      gCtx.restore();

      for (const [key, cell] of activeCells.entries()) {
        cell.alpha *= 0.925;
        if (cell.alpha < 0.008) {
          activeCells.delete(key);
          continue;
        }
        gCtx.fillStyle = cell.isEmber
          ? `rgba(240, 78, 35, ${cell.alpha.toFixed(3)})`
          : `rgba(14, 14, 16, ${cell.alpha.toFixed(3)})`;
        gCtx.fillRect(cell.col * CELL + 1, cell.row * CELL + 1, CELL - 1, CELL - 1);
      }

      if (activeCells.size > 0) {
        rafGrid = requestAnimationFrame(renderGrid);
      } else {
        rafGrid = null;
      }
    }

    heroEl.addEventListener('pointermove', (e) => {
      if (!body.classList.contains('is-docked')) return;
      const rect = heroEl.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const col = Math.floor(x / CELL);
      const row = Math.floor(y / CELL);
      const key = `${col},${row}`;
      if (key === lastKey) return;
      lastKey = key;

      const isEmber = Math.random() < 0.18;
      ignite(col, row, isEmber ? 0.17 : 0.11, isEmber);

      // Subtle architectural dither trail on 1-2 adjacent squares
      const offsets = [
        [1, 0], [-1, 0], [0, 1], [0, -1],
      ];
      const pick = offsets[Math.floor(Math.random() * offsets.length)];
      ignite(col + pick[0], row + pick[1], 0.055, false);

      if (!rafGrid) rafGrid = requestAnimationFrame(renderGrid);
    }, { passive: true });

    heroEl.addEventListener('pointerleave', () => {
      lastKey = '';
    });

    window.addEventListener('resize', resizeGrid);
    resizeGrid();
  }

  initHeroCursorGrid();

  /* ========================================================================
     SECTION 2: PROBLEMS 4-COLUMN INTERACTIVE CAD GRID
     ======================================================================== */

  function initProblemsSection() {
    const grid = document.getElementById('problemsGrid');
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll('[data-prob-card]'));
    if (!cards.length) return;

    function setActiveCard(activeEl) {
      cards.forEach((card) => {
        card.classList.toggle('is-active', card === activeEl);
      });
    }

    cards.forEach((card) => {
      card.addEventListener('pointerenter', () => setActiveCard(card));
      card.addEventListener('click', () => setActiveCard(card));
    });
  }

  initProblemsSection();

  /* ========================================================================
     SECTION 3+4 UNIFIED: PINNED STATEMENT SWAP -> IN-PLACE AI AGENT ASSEMBLY
     ======================================================================== */

  function initUnifiedAgentShowcase() {
    const runway = document.getElementById('architecture');
    const stmt1 = document.getElementById('archStmt1');
    const stmt2 = document.getElementById('archStmt2');
    const progressBar = document.getElementById('archProgressBar');

    const stageWrap = document.getElementById('amStageWrap');
    const wireframe = document.getElementById('amWireframe');
    const stack = document.getElementById('amStack');
    const monoEl = document.getElementById('amMockupMono');
    const colorBeam = document.getElementById('amColorBeam');
    const beamTag = document.getElementById('amBeamTag');
    const footNote = document.getElementById('amFootNote');
    const footPct = document.getElementById('amFootPct');
    const stepPills = Array.from(document.querySelectorAll('[data-am-step]'));
    if (!runway || !stack || !monoEl) return;

    // Clone the exact mockup once as the full-color top layer revealed by clip-path
    const colorEl = monoEl.cloneNode(true);
    colorEl.id = 'amMockupColor';
    colorEl.classList.remove('am-mockup-mono');
    colorEl.classList.add('am-mockup-color');
    colorEl.setAttribute('aria-hidden', 'true');
    stack.insertBefore(colorEl, colorBeam);

    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const range01 = (p, a, b) => clamp01((p - a) / (b - a));
    const easeOut = (t) => 1 - Math.pow(1 - t, 3);

    const l2Pairs = Array.from(monoEl.querySelectorAll('.am-l2')).map((mEl, i) => ({
      mono: mEl,
      color: colorEl.querySelectorAll('.am-l2')[i],
      idx: parseInt(mEl.dataset.l2 || String(i), 10),
    }));

    const l3Pairs = Array.from(monoEl.querySelectorAll('.am-l3')).map((mEl, i) => ({
      mono: mEl,
      color: colorEl.querySelectorAll('.am-l3')[i],
      idx: parseInt(mEl.dataset.l3 || String(i), 10),
    }));

    const stageLabels = [
      'LAYER 01 / 04 — ARCHITECTURAL WIREFRAME',
      'LAYER 02 / 04 — INTERFACE COMPONENTS',
      'LAYER 03 / 04 — AGENT INTELLIGENCE & TOOLS',
      'LAYER 04 / 04 — LIVE COLORIZATION & PRODUCTION UI',
    ];

    let rafUnified = null;

    function renderUnifiedStage() {
      rafUnified = null;
      const rect = runway.getBoundingClientRect();
      const maxScroll = Math.max(1, runway.offsetHeight - window.innerHeight);
      const p = clamp01(-rect.top / maxScroll);

      if (progressBar) {
        const barP = range01(p, 0.14, 1.0);
        progressBar.style.width = `${(barP * 100).toFixed(2)}%`;
      }

      // PHASE A (0.00 -> 0.25): Statement 1 sits behind Section 2, uncovered on scroll, then fades (0.20 -> 0.26)
      if (stmt1) {
        const s1Out = range01(p, 0.20, 0.26);
        const op1 = Math.max(0, 1 - s1Out);
        const y1 = -s1Out * 10;
        const blur1 = s1Out * 8;
        stmt1.style.opacity = op1.toFixed(3);
        stmt1.style.transform = `translate3d(0, ${y1.toFixed(1)}px, 0)`;
        stmt1.style.filter = `blur(${blur1.toFixed(1)}px)`;
      }

      // PHASE B (0.29 -> 0.48): Statement 2 fades in sharply (0.29 -> 0.35), holds, then recedes behind mockup (0.40 -> 0.48)
      if (stmt2) {
        const s2In = easeOut(range01(p, 0.29, 0.35));
        const s2Out = range01(p, 0.40, 0.48);
        const op2 = Math.max(0, s2In * (1 - s2Out));
        const scale2 = 1 - s2Out * 0.06;
        const blur2 = (1 - s2In) * 9 + s2Out * 10;
        stmt2.style.opacity = op2.toFixed(3);
        stmt2.style.transform = `translate3d(0, 0, 0) scale(${scale2.toFixed(3)})`;
        stmt2.style.filter = `blur(${blur2.toFixed(1)}px)`;
      }

      // PHASE C (0.44 -> 1.00): Mockup emerges IN-PLACE dead-center! Map p [0.44..1.00] -> m [0..1]
      const m = range01(p, 0.44, 1.0);

      if (stageWrap) {
        const wrapIn = easeOut(range01(m, 0.0, 0.10));
        stageWrap.style.opacity = wrapIn.toFixed(3);
        stageWrap.style.transform = `scale(${(0.965 + wrapIn * 0.035).toFixed(4)})`;
        stageWrap.style.pointerEvents = wrapIn > 0.5 ? 'auto' : 'none';
      }

      // LAYER 1: Wireframe crisp (m: 0.00 -> 0.28), fades cleanly as solid UI locks in (0.28 -> 0.48)
      if (wireframe) {
        const wfIn = easeOut(range01(m, 0.0, 0.08));
        const wfOut = range01(m, 0.28, 0.48);
        wireframe.style.opacity = Math.max(0, wfIn * (1 - wfOut)).toFixed(3);
      }

      // Base mockup shell fades in over wireframe (m: 0.18 -> 0.34)
      const shellT = easeOut(range01(m, 0.18, 0.34));
      monoEl.style.opacity = shellT.toFixed(3);
      colorEl.style.opacity = shellT.toFixed(3);

      // LAYER 2: Structural panels assemble sequentially (m: 0.22 -> 0.48)
      l2Pairs.forEach((pair) => {
        const start = 0.22 + pair.idx * 0.055;
        const t = easeOut(range01(m, start, start + 0.14));
        const y = (1 - t) * 18;
        const styleOp = t.toFixed(3);
        const styleTf = `translate3d(0, ${y.toFixed(1)}px, 0)`;
        pair.mono.style.opacity = styleOp;
        pair.mono.style.transform = styleTf;
        if (pair.color) {
          pair.color.style.opacity = styleOp;
          pair.color.style.transform = styleTf;
        }
      });

      // LAYER 3: Agent intelligence & live content cascades in (m: 0.46 -> 0.72)
      l3Pairs.forEach((pair) => {
        const start = 0.46 + pair.idx * 0.06;
        const t = easeOut(range01(m, start, start + 0.13));
        const y = (1 - t) * 14;
        const blur = (1 - t) * 5;
        const styleOp = t.toFixed(3);
        const styleTf = `translate3d(0, ${y.toFixed(1)}px, 0)`;
        const styleFl = `blur(${blur.toFixed(1)}px)`;
        pair.mono.style.opacity = styleOp;
        pair.mono.style.transform = styleTf;
        pair.mono.style.filter = styleFl;
        if (pair.color) {
          pair.color.style.opacity = styleOp;
          pair.color.style.transform = styleTf;
          pair.color.style.filter = styleFl;
        }
      });

      // LAYER 4: Scroll-Scrubbed Colorization Sweep (m: 0.70 -> 0.96)
      const colorT = range01(m, 0.70, 0.96);
      const sweepPct = colorT * 100;
      colorEl.style.clipPath = `inset(0 0 ${(100 - sweepPct).toFixed(2)}% 0)`;

      if (colorBeam) {
        const beamVisible = colorT > 0.01 && colorT < 0.99;
        colorBeam.style.opacity = beamVisible ? '1' : '0';
        colorBeam.style.top = `${sweepPct.toFixed(2)}%`;
        if (beamTag) beamTag.textContent = `COLORIZING · ${Math.round(sweepPct)}%`;
      }

      stack.style.boxShadow = colorT > 0.05
        ? `0 ${(14 * colorT).toFixed(1)}px ${(38 * colorT).toFixed(1)}px rgba(14, 14, 16, ${(0.09 * colorT).toFixed(3)})`
        : 'none';

      // Update step pills & footer readout
      const activeIdx = m < 0.22 ? 0 : m < 0.46 ? 1 : m < 0.70 ? 2 : 3;
      stepPills.forEach((pill, idx) => {
        pill.classList.toggle('is-active', idx === activeIdx);
        pill.classList.toggle('is-done', idx < activeIdx);
      });
      if (footNote) footNote.textContent = stageLabels[activeIdx];
      if (footPct) footPct.textContent = `${Math.round(m * 100)}%`;
    }

    function onUnifiedScroll() {
      if (!rafUnified) rafUnified = requestAnimationFrame(renderUnifiedStage);
    }

    window.addEventListener('scroll', onUnifiedScroll, { passive: true });
    window.addEventListener('resize', onUnifiedScroll);
    renderUnifiedStage();
  }

  initUnifiedAgentShowcase();

  // Pre-warm navbar pixel cells and launch Editorial Greeting Curtain
  navbarPixelEngine.prewarmAll();
  runGreetingCurtain();
})();