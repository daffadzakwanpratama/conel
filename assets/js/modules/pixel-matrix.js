/* ==========================================================================
   CONEL — Architectural Pixel-Matrix Hover Engine ([data-pixel-cell])
   ========================================================================== */

export function initPixelMatrix() {
  if (window.matchMedia('(hover: none), (pointer: coarse)').matches) {
    return { prewarmAll() {} };
  }

  const TILE_SIZE = 11;
  const STAGGER_MS = 270;
  const TILE_FADE_MS = 145;
  const MOBILE_BP = 900;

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

    function clearCanvasFull() {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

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

      clearCanvasFull();
      if (!hovering) canvas.style.visibility = 'hidden';
      return true;
    }

    function getPalette() {
      if (isAccent) {
        return { r: 240, g: 78, b: 35 }; // CONEL Ember #F04E23
      }
      return { r: 26, g: 26, b: 24 };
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

      const now = performance.now();
      animStart = now - 16;
      if (rafIdCell) cancelAnimationFrame(rafIdCell);
      renderAt(now);
    }

    const parentGroup = el.closest('.nav-cell-group');
    const hoverTarget = parentGroup && el.classList.contains('nav-cell') ? parentGroup : el;

    hoverTarget.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse' || window.innerWidth <= MOBILE_BP) return;
      setHover(true);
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

    hoverTarget.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return;
      setHover(false);
    });

    el.addEventListener('click', () => el.blur());

    instances.push({ el, prebuild });
  }

  cells.forEach(setupCell);

  function prewarmAll() {
    instances.forEach((inst) => inst.prebuild());
  }

  prewarmAll();
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(prewarmAll);
  }
  window.addEventListener('resize', prewarmAll);

  return { prewarmAll };
}