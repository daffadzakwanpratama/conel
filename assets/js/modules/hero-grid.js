/* ==========================================================================
   CONEL — Hero Interactive 40x40px Cursor Grid Trail
   ========================================================================== */

export function initHeroCursorGrid() {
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
      if (!document.body.classList.contains('is-docked')) return;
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
