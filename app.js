/* ==========================================================================
   CONEL — Procedural High-Complexity Architectural CAD Logo Animation
   ========================================================================== */

(() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';

  const html = document.documentElement;
  const body = document.body;

  // Prevent browser from restoring old scroll position on page refresh during intro
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  const preloaderLine = document.getElementById('preloaderLine');
  const preloaderPercent = document.getElementById('preloaderPercent');
  const logoViewport = document.getElementById('logoViewport');
  const replayBtn = document.getElementById('replayBtn');
  const xrayBtn = document.getElementById('xrayBtn');

  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileNavDrawer = document.getElementById('mobileNavDrawer');

  const cadDatum = document.getElementById('cadDatum');
  const cadConstruction = document.getElementById('cadConstruction');
  const cadPixels = document.getElementById('cadPixels');
  const cadHatching = document.getElementById('cadHatching');
  const cadSkeleton = document.getElementById('cadSkeleton');
  const cadPrimary = document.getElementById('cadPrimary');
  const cadAnnotations = document.getElementById('cadAnnotations');

  const PRELOADER_DURATION_MS = 5800;
  const HOLD_AT_100_MS = 320;

  let rafId = null;
  let finishTimer = null;
  let isWireframePinned = false;
  let isDocked = false;
  let touchStartY = 0;

  const strokeEntries = [];
  const pixelEntries = [];

  /* ========================================================================
     SVG HELPERS
     ======================================================================== */

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [key, val] of Object.entries(attrs)) {
      el.setAttribute(key, String(val));
    }
    return el;
  }

  function addAnimatedShape(parent, tag, attrs, start, end) {
    const el = createSvgEl(tag, attrs);
    parent.appendChild(el);

    const isDashed = Boolean(attrs['stroke-dasharray']);
    let length = 0;

    if (!isDashed && typeof el.getTotalLength === 'function') {
      length = el.getTotalLength();
      el.style.strokeDasharray = `${length}`;
      el.style.strokeDashoffset = `${length}`;
    } else {
      el.style.opacity = '0';
    }

    const targetOpacity = attrs['stroke-opacity'] !== undefined
      ? parseFloat(attrs['stroke-opacity'])
      : 1;

    strokeEntries.push({
      el,
      length,
      isDashed,
      targetOpacity,
      start: Math.max(0, Math.min(0.98, start)),
      end: Math.max(0.02, Math.min(1, end)),
    });
  }

  function addLine(parent, x1, y1, x2, y2, attrs, start, end) {
    addAnimatedShape(parent, 'line', { x1, y1, x2, y2, ...attrs }, start, end);
  }

  function addCrosshair(parent, cx, cy, size, color, start, end) {
    addLine(parent, cx - size, cy, cx + size, cy, {
      stroke: color,
      'stroke-width': 0.9,
    }, start, end);
    addLine(parent, cx, cy - size, cx, cy + size, {
      stroke: color,
      'stroke-width': 0.9,
    }, start, end);
  }

  /* ========================================================================
     PROCEDURAL CAD BLUEPRINT BUILDER (250+ Precision Lines)
     ======================================================================== */

  function buildComplexCadGeometry() {
    strokeEntries.length = 0;
    pixelEntries.length = 0;
    [cadDatum, cadConstruction, cadPixels, cadHatching, cadSkeleton, cadPrimary, cadAnnotations].forEach(
      (g) => (g.innerHTML = '')
    );

    const inkFine = '#8B8A82';
    const inkMid = '#54534D';
    const inkDark = '#22221E';
    const red = '#DF4424';

    /* ----------------------------------------------------------------------
       STAGE 1 (0.00 - 0.24): GLOBAL DATUM FRAME, HORIZONTAL/VERTICAL RULERS
       ---------------------------------------------------------------------- */

    // Outer technical frame (double hairline)
    addAnimatedShape(cadDatum, 'rect', {
      x: 56, y: 74, width: 928, height: 312,
      stroke: inkFine, 'stroke-width': 0.65, 'stroke-opacity': 0.55,
    }, 0.01, 0.16);

    addAnimatedShape(cadDatum, 'rect', {
      x: 72, y: 90, width: 896, height: 280,
      stroke: inkFine, 'stroke-width': 0.5, 'stroke-dasharray': '3 5', 'stroke-opacity': 0.45,
    }, 0.04, 0.18);

    // Major horizontal typographic datum lines (ascender, cap, C-cut, optical-center, baseline, descender)
    const hLines = [
      { y: 120, op: 0.32, dash: '2 6' },
      { y: 148, op: 0.52, dash: '4 4' }, // top of red square
      { y: 160, op: 0.72, dash: '' },    // cap-height
      { y: 180.5, op: 0.36, dash: '3 5' }, // E top bar inner
      { y: 206, op: 0.48, dash: '3 4' }, // C upper horizontal terminal cut
      { y: 230.5, op: 0.60, dash: '6 4' }, // optical centerline
      { y: 254, op: 0.48, dash: '3 4' }, // C lower horizontal terminal cut
      { y: 281.5, op: 0.36, dash: '3 5' }, // E/L bottom bar inner
      { y: 302, op: 0.75, dash: '' },    // baseline
      { y: 334, op: 0.35, dash: '2 6' }, // bottom measurement axis
    ];

    hLines.forEach((h, i) => {
      const s = 0.02 + i * 0.014;
      addLine(cadDatum, 56, h.y, 984, h.y, {
        stroke: inkFine,
        'stroke-width': h.dash ? 0.6 : 0.8,
        'stroke-opacity': h.op,
        ...(h.dash ? { 'stroke-dasharray': h.dash } : {}),
      }, s, s + 0.14);
    });

    // Vertical letter-cell & structural column dividers
    const vColumns = [
      104, 154, 158, 204, 208, 258, // 3 stepped squares edges
      316, 382, 438,                // C bounds & center
      453.5, 518.2, 583,            // O bounds & center
      602, 626, 695, 719,           // N stems
      740, 764, 832,                // E stems & edge
      852, 876, 941,                // L stems & edge
    ];

    vColumns.forEach((vx, i) => {
      const s = 0.05 + (i / vColumns.length) * 0.16;
      const isMajor = [104, 258, 316, 453.5, 602, 740, 852, 941].includes(vx);
      addLine(cadDatum, vx, 74, vx, 386, {
        stroke: inkFine,
        'stroke-width': isMajor ? 0.7 : 0.45,
        'stroke-opacity': isMajor ? 0.48 : 0.28,
        ...(isMajor ? {} : { 'stroke-dasharray': '2 4' }),
      }, s, s + 0.12);
    });

    // Top & bottom millimeter ruler ticks
    for (let x = 80; x <= 960; x += 16) {
      const isMajor = (x - 80) % 80 === 0;
      const tickLen = isMajor ? 10 : 4.5;
      const t = 0.03 + ((x - 80) / 880) * 0.18;
      addLine(cadDatum, x, 74, x, 74 + tickLen, {
        stroke: isMajor ? inkMid : inkFine,
        'stroke-width': isMajor ? 0.85 : 0.5,
        'stroke-opacity': isMajor ? 0.7 : 0.4,
      }, t, t + 0.04);
      addLine(cadDatum, x, 386, x, 386 - tickLen, {
        stroke: isMajor ? inkMid : inkFine,
        'stroke-width': isMajor ? 0.85 : 0.5,
        'stroke-opacity': isMajor ? 0.7 : 0.4,
      }, t, t + 0.04);
    }

    // Left & right vertical ruler ticks
    for (let y = 90; y <= 370; y += 14) {
      const isMajor = (y - 90) % 70 === 0;
      const tickLen = isMajor ? 9 : 4;
      const t = 0.04 + ((y - 90) / 280) * 0.16;
      addLine(cadDatum, 56, y, 56 + tickLen, y, {
        stroke: inkFine,
        'stroke-width': isMajor ? 0.8 : 0.45,
        'stroke-opacity': isMajor ? 0.65 : 0.38,
      }, t, t + 0.04);
      addLine(cadDatum, 984, y, 984 - tickLen, y, {
        stroke: inkFine,
        'stroke-width': isMajor ? 0.8 : 0.45,
        'stroke-opacity': isMajor ? 0.65 : 0.38,
      }, t, t + 0.04);
    }

    /* ----------------------------------------------------------------------
       STAGE 2 (0.14 - 0.46): COMPASS ARCS, TANGENTS & 45° PROJECTION RAYS
       ---------------------------------------------------------------------- */

    // 45° diagonal projection rays cutting through the 3 stepped squares
    const diagRays = [
      [62, 344, 300, 106, red, 0.55],
      [86, 344, 310, 120, inkMid, 0.38],
      [104, 302, 258, 148, inkDark, 0.55],
      [62, 290, 246, 106, inkFine, 0.35],
      [104, 148, 258, 302, inkFine, 0.35],
      [104, 248, 158, 302, inkMid, 0.42],
      [154, 198, 208, 252, inkMid, 0.42],
      [204, 148, 258, 202, red, 0.50],
    ];

    diagRays.forEach(([x1, y1, x2, y2, color, op], i) => {
      const s = 0.14 + i * 0.022;
      addLine(cadConstruction, x1, y1, x2, y2, {
        stroke: color,
        'stroke-width': 0.75,
        'stroke-opacity': op,
      }, s, s + 0.14);
    });

    // Concentric compass circles & ellipses constructing C (cx=382, cy=230.5) and O (cx=518.2, cy=230.5)
    const compassShapes = [
      // C compass rings
      { cx: 382, cy: 230.5, rx: 88, ry: 88, op: 0.25, dash: '3 5' },
      { cx: 382, cy: 230.5, rx: 72, ry: 84, op: 0.38, dash: '' },
      { cx: 382, cy: 230.5, rx: 63, ry: 73.5, op: 0.55, dash: '' },
      { cx: 382, cy: 230.5, rx: 48, ry: 62, op: 0.35, dash: '2 4' },
      { cx: 382, cy: 230.5, rx: 38, ry: 51, op: 0.52, dash: '' },
      { cx: 382, cy: 230.5, rx: 18, ry: 18, op: 0.42, dash: '' },
      // O compass rings
      { cx: 518.2, cy: 230.5, rx: 90, ry: 90, op: 0.25, dash: '3 5' },
      { cx: 518.2, cy: 230.5, rx: 74, ry: 84, op: 0.38, dash: '' },
      { cx: 518.2, cy: 230.5, rx: 52, ry: 62, op: 0.35, dash: '2 4' },
      { cx: 518.2, cy: 230.5, rx: 22, ry: 22, op: 0.42, dash: '' },
      { cx: 518.2, cy: 230.5, rx: 8, ry: 8, op: 0.55, dash: '' },
    ];

    compassShapes.forEach((c, i) => {
      const s = 0.18 + i * 0.018;
      addAnimatedShape(cadConstruction, 'ellipse', {
        cx: c.cx, cy: c.cy, rx: c.rx, ry: c.ry,
        stroke: i === 5 || i === 10 ? red : inkMid,
        'stroke-width': 0.7,
        'stroke-opacity': c.op,
        ...(c.dash ? { 'stroke-dasharray': c.dash } : {}),
      }, s, s + 0.16);
    });

    // Radial spokes from C and O centers + horizontal cut guides on C terminals
    const spokeAngles = [0, 24, 45, 90, 135, 180, 225, 270, 315, 336];
    spokeAngles.forEach((deg, i) => {
      const rad = (deg * Math.PI) / 180;
      const s = 0.22 + i * 0.015;
      const isCTerminal = deg === 24 || deg === 336;
      addLine(
        cadConstruction,
        382, 230.5,
        382 + Math.cos(rad) * (isCTerminal ? 94 : 80),
        230.5 + Math.sin(rad) * (isCTerminal ? 94 : 80),
        {
          stroke: isCTerminal ? red : inkFine,
          'stroke-width': isCTerminal ? 0.85 : 0.5,
          'stroke-opacity': isCTerminal ? 0.65 : 0.35,
        },
        s, s + 0.11
      );
      addLine(
        cadConstruction,
        518.2, 230.5,
        518.2 + Math.cos(rad) * 84,
        230.5 + Math.sin(rad) * 84,
        {
          stroke: inkFine,
          'stroke-width': 0.5,
          'stroke-opacity': 0.32,
        },
        s + 0.03, s + 0.14
      );
    });

    // Extended diagonal vector rays along N's slanted bar
    const nSlopeRays = [
      [598, 113, 732, 323, red, 0.55],
      [584, 131, 718, 341, inkMid, 0.45],
      [602, 302, 719, 160, inkFine, 0.35],
      [626, 302, 695, 160, inkFine, 0.32],
    ];
    nSlopeRays.forEach(([x1, y1, x2, y2, color, op], i) => {
      addLine(cadConstruction, x1, y1, x2, y2, {
        stroke: color,
        'stroke-width': 0.75,
        'stroke-opacity': op,
      }, 0.28 + i * 0.025, 0.44 + i * 0.025);
    });

    // E and L structural diagonal triangulation rays
    const elRays = [
      [740, 160, 832, 302],
      [740, 302, 832, 160],
      [740, 230.5, 832, 160],
      [740, 230.5, 832, 302],
      [852, 160, 941, 302],
      [852, 302, 941, 160],
      [876, 281.5, 941, 218],
    ];
    elRays.forEach(([x1, y1, x2, y2], i) => {
      addLine(cadConstruction, x1, y1, x2, y2, {
        stroke: inkFine,
        'stroke-width': 0.55,
        'stroke-opacity': 0.38,
      }, 0.31 + i * 0.018, 0.45 + i * 0.018);
    });

    /* ----------------------------------------------------------------------
       STAGE 2.5 (0.10 - 0.86): DITHERED 10x10 PIXEL-MATRIX COALESCENCE
       Forms the 3 stepped squares from scattered micro-pixels (left & bottom
       trail -> crisp 10x10 pixel grid -> seamlessly fuses into solid squares).
       ---------------------------------------------------------------------- */

    const pixelSquares = [
      { x: 104, y: 248, size: 54, color: '#65686E', appear: 0.08, coalesce: 0.44, fuse: 0.64 },
      { x: 154, y: 198, size: 54, color: '#A6A9AF', appear: 0.16, coalesce: 0.52, fuse: 0.72 },
      { x: 204, y: 148, size: 54, color: '#EE5024', appear: 0.24, coalesce: 0.60, fuse: 0.80 },
    ];

    // Deterministic 4x4 Bayer-like dither threshold for authentic scattered pixel edges
    const bayer4 = [
      [0.06, 0.56, 0.18, 0.68],
      [0.81, 0.31, 0.93, 0.43],
      [0.25, 0.75, 0.12, 0.62],
      [0.99, 0.49, 0.87, 0.37],
    ];

    pixelSquares.forEach((sq, sqIdx) => {
      const N = 10;
      const step = sq.size / N; // 5.4px
      const basePx = 4.15;      // Crisp 1.25px hairline gap between pixels
      const solidPx = step + 0.2;

      const sqGroup = createSvgEl('g', {});
      cadPixels.appendChild(sqGroup);

      // 1. Core 10x10 pixel matrix
      for (let row = 0; row < N; row++) {
        for (let col = 0; col < N; col++) {
          const cx = sq.x + col * step + step / 2;
          const cy = sq.y + row * step + step / 2;

          // Diagonal wave from bottom-left (col=0, row=9) -> top-right (col=9, row=0)
          const diagFrac = ((col + (N - 1 - row)) / (2 * (N - 1)));
          const jitter = bayer4[row & 3][col & 3] * 0.09;
          const pStart = sq.appear + diagFrac * 0.16 + jitter;
          const pEnd = pStart + 0.08;

          const rect = createSvgEl('rect', {
            x: cx - basePx / 2,
            y: cy - basePx / 2,
            width: basePx,
            height: basePx,
            fill: sq.color,
            opacity: 0,
          });
          sqGroup.appendChild(rect);

          pixelEntries.push({
            el: rect,
            kind: 'core',
            cx,
            cy,
            basePx,
            solidPx,
            appearStart: pStart,
            appearEnd: pEnd,
            fuseStart: sq.fuse + diagFrac * 0.06,
            fuseEnd: Math.min(0.97, sq.fuse + 0.14 + diagFrac * 0.06),
          });
        }
      }

      // 2. Trailing dithered scatter pixels along LEFT and BOTTOM edges (just like reference!)
      for (let row = 0; row < N + 5; row++) {
        for (let col = -5; col < N; col++) {
          // Skip interior of the 10x10 core
          if (row >= 0 && row < N && col >= 0 && col < N) continue;

          // Compute Manhattan/radial distance outside the left/bottom border
          const dx = col < 0 ? -col : 0;
          const dy = row >= N ? row - (N - 1) : 0;
          const dist = Math.hypot(dx, dy);

          // Fade density smoothly as distance increases (1..5.5 cells out)
          if (dist > 5.2) continue;
          const density = Math.max(0, 1 - (dist - 0.5) / 5.0);
          const threshold = bayer4[(row + sqIdx + 8) & 3][(col + sqIdx + 8) & 3];
          if (threshold > density * 0.92) continue;

          const startCx = sq.x + col * step + step / 2;
          const startCy = sq.y + row * step + step / 2;

          // Target pull point inside the nearest edge of the square
          const targetCol = Math.max(0, Math.min(N - 1, col + 2));
          const targetRow = Math.max(0, Math.min(N - 1, row - 2));
          const targetCx = sq.x + targetCol * step + step / 2;
          const targetCy = sq.y + targetRow * step + step / 2;

          const distFrac = dist / 5.2;
          const pAppear = sq.appear + (1 - distFrac) * 0.1 + threshold * 0.08;
          const pCoalesceStart = sq.coalesce + (1 - distFrac) * 0.08;
          const pCoalesceEnd = Math.min(0.92, pCoalesceStart + 0.18 + distFrac * 0.06);

          const rect = createSvgEl('rect', {
            x: startCx - basePx / 2,
            y: startCy - basePx / 2,
            width: basePx,
            height: basePx,
            fill: sq.color,
            opacity: 0,
          });
          sqGroup.appendChild(rect);

          pixelEntries.push({
            el: rect,
            kind: 'scatter',
            startCx,
            startCy,
            targetCx,
            targetCy,
            basePx,
            appearStart: pAppear,
            appearEnd: pAppear + 0.07,
            coalesceStart: pCoalesceStart,
            coalesceEnd: pCoalesceEnd,
          });
        }
      }
    });

    /* ----------------------------------------------------------------------
       STAGE 3 (0.28 - 0.58): 3x3 MICRO-GRIDS INSIDE MARK & LETTER SKELETONS
       ---------------------------------------------------------------------- */

    const squares = [
      { x: 104, y: 248, size: 54, color: inkDark },
      { x: 154, y: 198, size: 54, color: inkMid },
      { x: 204, y: 148, size: 54, color: red },
    ];

    squares.forEach((sq, idx) => {
      const baseT = 0.26 + idx * 0.07;
      // Outer halo offset square
      addAnimatedShape(cadSkeleton, 'rect', {
        x: sq.x - 5, y: sq.y - 5, width: sq.size + 10, height: sq.size + 10,
        stroke: sq.color, 'stroke-width': 0.55, 'stroke-opacity': 0.4,
      }, baseT, baseT + 0.12);

      // 3x3 internal subdivision grid
      for (let k = 1; k <= 2; k++) {
        const off = (sq.size / 3) * k;
        addLine(cadSkeleton, sq.x + off, sq.y, sq.x + off, sq.y + sq.size, {
          stroke: sq.color, 'stroke-width': 0.55, 'stroke-opacity': 0.48,
        }, baseT + 0.03, baseT + 0.14);
        addLine(cadSkeleton, sq.x, sq.y + off, sq.x + sq.size, sq.y + off, {
          stroke: sq.color, 'stroke-width': 0.55, 'stroke-opacity': 0.48,
        }, baseT + 0.05, baseT + 0.15);
      }

      // Inscribed circle inside each square
      addAnimatedShape(cadSkeleton, 'circle', {
        cx: sq.x + sq.size / 2,
        cy: sq.y + sq.size / 2,
        r: sq.size / 2 - 2,
        stroke: sq.color, 'stroke-width': 0.65, 'stroke-opacity': 0.45,
      }, baseT + 0.06, baseT + 0.18);
    });

    // Centerline skeletons running inside N, E, L
    const skeletons = [
      // N spine
      { d: 'M 614 302 L 614 160 L 707 302 L 707 160', s: 0.36, e: 0.52 },
      // E spine
      { d: 'M 832 170.2 L 752 170.2 L 752 291.7 L 832 291.7 M 752 229.2 L 828 229.2', s: 0.40, e: 0.56 },
      // L spine
      { d: 'M 864 160 L 864 291.7 L 941 291.7', s: 0.44, e: 0.58 },
    ];
    skeletons.forEach((sk) => {
      addAnimatedShape(cadSkeleton, 'path', {
        d: sk.d,
        stroke: red,
        'stroke-width': 0.85,
        'stroke-opacity': 0.55,
      }, sk.s, sk.e);
    });

    /* ----------------------------------------------------------------------
       STAGE 4 (0.44 - 0.82): DENSE PLOTTER DIAGONAL CROSS-HATCHING
       Every single hatch line animates individually inside each glyph clip!
       ---------------------------------------------------------------------- */

    const hatchRegions = [
      { clip: 'url(#clipSq1)', x0: 96,  x1: 168, y0: 242, y1: 308, step: 7.5, s: 0.42, e: 0.58, color: inkDark, cross: true },
      { clip: 'url(#clipSq2)', x0: 146, x1: 218, y0: 192, y1: 258, step: 8.5, s: 0.46, e: 0.62, color: inkMid, cross: false },
      { clip: 'url(#clipSq3)', x0: 196, x1: 268, y0: 142, y1: 208, step: 7.5, s: 0.50, e: 0.66, color: red, cross: true },
      { clip: 'url(#clipC)',   x0: 310, x1: 446, y0: 152, y1: 310, step: 8.5, s: 0.50, e: 0.70, color: inkMid, cross: false },
      { clip: 'url(#clipO)',   x0: 448, x1: 590, y0: 152, y1: 310, step: 8.5, s: 0.54, e: 0.74, color: inkMid, cross: false },
      { clip: 'url(#clipN)',   x0: 596, x1: 726, y0: 154, y1: 308, step: 8.5, s: 0.58, e: 0.77, color: inkMid, cross: true },
      { clip: 'url(#clipE)',   x0: 734, x1: 838, y0: 154, y1: 308, step: 8.5, s: 0.62, e: 0.80, color: inkMid, cross: false },
      { clip: 'url(#clipL)',   x0: 846, x1: 948, y0: 154, y1: 308, step: 8.5, s: 0.66, e: 0.83, color: inkMid, cross: true },
    ];

    hatchRegions.forEach((reg) => {
      const group = createSvgEl('g', { 'clip-path': reg.clip });
      cadHatching.appendChild(group);

      const h = reg.y1 - reg.y0;
      const lines = [];
      for (let x = reg.x0 - h; x <= reg.x1 + h; x += reg.step) {
        lines.push([x, reg.y1, x + h, reg.y0]);
      }

      lines.forEach(([x1, y1, x2, y2], idx) => {
        const frac = lines.length > 1 ? idx / (lines.length - 1) : 0;
        const ls = reg.s + frac * (reg.e - reg.s) * 0.65;
        const le = Math.min(0.95, ls + (reg.e - reg.s) * 0.35);
        addLine(group, x1, y1, x2, y2, {
          stroke: reg.color,
          'stroke-width': 0.68,
          'stroke-opacity': 0.55,
        }, ls, le);
      });

      // Secondary counter-hatching (135°) on selected regions for rich CAD density
      if (reg.cross) {
        const crossStep = reg.step * 1.85;
        const crossLines = [];
        for (let x = reg.x0 - h; x <= reg.x1 + h; x += crossStep) {
          crossLines.push([x, reg.y0, x + h, reg.y1]);
        }
        crossLines.forEach(([x1, y1, x2, y2], idx) => {
          const frac = crossLines.length > 1 ? idx / (crossLines.length - 1) : 0;
          const ls = reg.s + 0.05 + frac * (reg.e - reg.s) * 0.55;
          const le = Math.min(0.96, ls + 0.12);
          addLine(group, x1, y1, x2, y2, {
            stroke: reg.color,
            'stroke-width': 0.45,
            'stroke-opacity': 0.32,
          }, ls, le);
        });
      }
    });

    /* ----------------------------------------------------------------------
       STAGE 5 (0.60 - 0.94): CRISP PRIMARY LOGO CONTOURS (HIGH PRECISION)
       ---------------------------------------------------------------------- */

    // 3 Stepped Squares primary borders
    addAnimatedShape(cadPrimary, 'rect', {
      x: 104, y: 248, width: 54, height: 54,
      stroke: inkDark, 'stroke-width': 1.5,
    }, 0.58, 0.72);

    addAnimatedShape(cadPrimary, 'rect', {
      x: 154, y: 198, width: 54, height: 54,
      stroke: inkDark, 'stroke-width': 1.5,
    }, 0.62, 0.76);

    addAnimatedShape(cadPrimary, 'rect', {
      x: 204, y: 148, width: 54, height: 54,
      stroke: red, 'stroke-width': 1.75,
    }, 0.66, 0.80);

    // Primary crisp vector contours for C O N E L (matching reference font)
    const primaryPaths = [
      // C
      { d: 'M 438 206 C 433 175 412 157 382 157 C 341 157 316 187 316 230.5 C 316 274 341 304 382 304 C 413 304 434 285 438 254 L 413 254 C 409 272 398 282 382 282 C 356 282 341.5 262 341.5 230.5 C 341.5 199 356 179 382 179 C 398 179 409 189 413 206 Z', s: 0.66, e: 0.82 },
      // O outer
      { d: 'M 518.2 157 C 477 157 453.5 186.5 453.5 230.5 C 453.5 274.5 477 304 518.2 304 C 559.5 304 583 274.5 583 230.5 C 583 186.5 559.5 157 518.2 157 Z', s: 0.70, e: 0.85 },
      // O inner
      { d: 'M 518.2 179.5 C 545.5 179.5 557 200 557 230.5 C 557 261 545.5 281.5 518.2 281.5 C 491 281.5 479.5 261 479.5 230.5 C 479.5 200 491 179.5 518.2 179.5 Z', s: 0.73, e: 0.87 },
      // N
      { d: 'M 602 302 L 602 160 L 628 160 L 695 265 L 695 160 L 719 160 L 719 302 L 693 302 L 626 197 L 626 302 Z', s: 0.76, e: 0.90 },
      // E
      { d: 'M 740 302 L 740 160 L 832 160 L 832 180.5 L 764 180.5 L 764 219 L 828 219 L 828 239.5 L 764 239.5 L 764 281.5 L 832 281.5 L 832 302 Z', s: 0.80, e: 0.93 },
      // L
      { d: 'M 852 302 L 852 160 L 876 160 L 876 281.5 L 941 281.5 L 941 302 Z', s: 0.84, e: 0.96 },
    ];

    primaryPaths.forEach((p) => {
      addAnimatedShape(cadPrimary, 'path', {
        d: p.d,
        stroke: inkDark,
        'stroke-width': 1.55,
        'stroke-linejoin': 'miter',
      }, p.s, p.e);
    });

    /* ----------------------------------------------------------------------
       STAGE 6 (0.76 - 0.99): VERTEX ANCHOR NODES, CROSSHAIRS & DIMENSIONS
       ---------------------------------------------------------------------- */

    // Corner registration crosshairs
    addCrosshair(cadAnnotations, 56, 74, 7, inkDark, 0.76, 0.86);
    addCrosshair(cadAnnotations, 984, 74, 7, inkDark, 0.78, 0.88);
    addCrosshair(cadAnnotations, 56, 386, 7, inkDark, 0.80, 0.90);
    addCrosshair(cadAnnotations, 984, 386, 7, inkDark, 0.82, 0.92);

    // Optical center crosshairs on C, O, and the red apex square
    addCrosshair(cadAnnotations, 231, 175, 8, red, 0.78, 0.90);
    addCrosshair(cadAnnotations, 382, 230.5, 9, red, 0.82, 0.93);
    addCrosshair(cadAnnotations, 518.2, 230.5, 9, red, 0.85, 0.95);

    // Precision anchor vertex boxes at key structural corners
    const vertices = [
      [104, 302], [158, 248], [204, 198], [258, 148],
      [438, 206], [438, 254],
      [518.2, 157], [518.2, 304],
      [602, 160], [719, 302],
      [740, 160], [832, 302],
      [852, 160], [941, 302],
    ];

    vertices.forEach(([vx, vy], i) => {
      const s = 0.80 + (i / vertices.length) * 0.14;
      addAnimatedShape(cadAnnotations, 'rect', {
        x: vx - 2.5, y: vy - 2.5, width: 5, height: 5,
        stroke: i % 3 === 0 ? red : inkDark,
        'stroke-width': 0.9,
        fill: '#ffffff',
      }, s, Math.min(0.99, s + 0.06));
    });

    // Bottom architectural dimension line spanning total width (104 -> 941)
    addLine(cadAnnotations, 104, 334, 941, 334, {
      stroke: inkMid, 'stroke-width': 0.85,
    }, 0.84, 0.96);
    addLine(cadAnnotations, 104, 326, 104, 342, { stroke: red, 'stroke-width': 1 }, 0.86, 0.94);
    addLine(cadAnnotations, 258, 328, 258, 340, { stroke: inkMid, 'stroke-width': 0.8 }, 0.88, 0.95);
    addLine(cadAnnotations, 941, 326, 941, 342, { stroke: red, 'stroke-width': 1 }, 0.90, 0.98);

    // Left height dimension bracket (160 -> 302)
    addLine(cadAnnotations, 82, 160, 82, 302, {
      stroke: inkMid, 'stroke-width': 0.85,
    }, 0.85, 0.96);
    addLine(cadAnnotations, 76, 160, 88, 160, { stroke: red, 'stroke-width': 1 }, 0.87, 0.95);
    addLine(cadAnnotations, 76, 302, 88, 302, { stroke: red, 'stroke-width': 1 }, 0.89, 0.97);
  }

  /* ========================================================================
     TIMELINE & PROGRESS CHOREOGRAPHY
     ======================================================================== */

  function pacingCurve(t) {
    // Organic drafting acceleration: crisp start, detailed dense middle, smooth lock-in
    const smooth = t < 0.5
      ? 2 * t * t
      : 1 - Math.pow(-2 * t + 2, 2.15) / 2;
    return Math.max(0, Math.min(1, 0.42 * t + 0.58 * smooth));
  }

  function renderProgress(p) {
    const pct = Math.round(p * 100);
    preloaderLine.style.width = `${(p * 100).toFixed(2)}%`;
    preloaderPercent.textContent = `${pct}%`;

    for (let i = 0; i < strokeEntries.length; i++) {
      const entry = strokeEntries[i];
      const local = Math.max(0, Math.min(1, (p - entry.start) / (entry.end - entry.start)));
      const eased = 1 - Math.pow(1 - local, 2.8);

      if (entry.isDashed) {
        entry.el.style.opacity = `${(eased * entry.targetOpacity).toFixed(3)}`;
      } else {
        entry.el.style.strokeDashoffset = `${(entry.length * (1 - eased)).toFixed(2)}`;
      }
    }

    // Animate dithered 10x10 pixel matrices & trailing scatter particles
    for (let i = 0; i < pixelEntries.length; i++) {
      const px = pixelEntries[i];

      if (px.kind === 'core') {
        const appT = Math.max(0, Math.min(1, (p - px.appearStart) / (px.appearEnd - px.appearStart)));
        const fuseT = Math.max(0, Math.min(1, (p - px.fuseStart) / (px.fuseEnd - px.fuseStart)));
        const fuseEased = fuseT * fuseT * (3 - 2 * fuseT);

        // Grow gently from 0 -> basePx (crisp 10x10 grid) -> solidPx (gaps close into solid square)
        const appearScale = 1 - Math.pow(1 - appT, 3);
        const curSize = appT <= 0
          ? 0
          : (px.basePx + (px.solidPx - px.basePx) * fuseEased) * appearScale;

        px.el.setAttribute('x', (px.cx - curSize / 2).toFixed(2));
        px.el.setAttribute('y', (px.cy - curSize / 2).toFixed(2));
        px.el.setAttribute('width', curSize.toFixed(2));
        px.el.setAttribute('height', curSize.toFixed(2));
        px.el.setAttribute('opacity', (appearScale * 0.96).toFixed(3));
      } else {
        // Trailing scatter pixel: appears crisp, then glides inward & absorbs into the square
        const appT = Math.max(0, Math.min(1, (p - px.appearStart) / (px.appearEnd - px.appearStart)));
        const coalT = Math.max(0, Math.min(1, (p - px.coalesceStart) / (px.coalesceEnd - px.coalesceStart)));
        const coalEased = coalT * coalT * (3 - 2 * coalT);

        const cx = px.startCx + (px.targetCx - px.startCx) * coalEased;
        const cy = px.startCy + (px.targetCy - px.startCy) * coalEased;
        const size = px.basePx * (1 - Math.pow(1 - appT, 2)) * (1 - coalEased * 0.55);
        const opacity = appT * (1 - coalEased);

        px.el.setAttribute('x', (cx - size / 2).toFixed(2));
        px.el.setAttribute('y', (cy - size / 2).toFixed(2));
        px.el.setAttribute('width', Math.max(0, size).toFixed(2));
        px.el.setAttribute('height', Math.max(0, size).toFixed(2));
        px.el.setAttribute('opacity', Math.max(0, opacity).toFixed(3));
      }
    }
  }

  function startIntro() {
    if (rafId) cancelAnimationFrame(rafId);
    if (finishTimer) clearTimeout(finishTimer);

    // Reset back to centered intro state
    closeMenu();
    body.classList.remove('is-dark-section', 'is-nav-hidden');
    window.scrollTo({ top: 0, behavior: 'instant' });
    isDocked = false;
    isWireframePinned = false;

    logoViewport.style.transition = 'none';
    logoViewport.style.transform = 'translate3d(0px, 0px, 0px) scale(1)';
    void logoViewport.offsetWidth; // force reflow before re-enabling transition
    logoViewport.style.transition = '';

    xrayBtn.classList.remove('is-active');
    xrayBtn.setAttribute('aria-pressed', 'false');

    html.classList.add('is-loading');
    html.classList.remove('is-awaiting-scroll');
    body.classList.remove('is-ready', 'is-docked', 'is-dark-section', 'is-awaiting-scroll', 'show-wireframe');
    body.classList.add('is-loading');

    renderProgress(0);

    const startTime = performance.now();

    function tick(now) {
      const rawT = Math.min(1, (now - startTime) / PRELOADER_DURATION_MS);
      const progress = pacingCurve(rawT);

      renderProgress(progress);

      if (rawT < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        renderProgress(1);
        finishTimer = setTimeout(() => {
          html.classList.remove('is-loading');
          body.classList.remove('is-loading');
          // Keep page pinned at y=0 until first scroll gesture triggers logo dock + Vision reveal
          html.classList.add('is-awaiting-scroll');
          body.classList.add('is-ready', 'is-awaiting-scroll');
        }, HOLD_AT_100_MS);
      }
    }

    rafId = requestAnimationFrame(tick);
  }

  /* ========================================================================
     ONE-SHOT SCROLL TRIGGER -> SMOOTH DOCK INTO TOP-LEFT NAVBAR HOME
     ======================================================================== */

  function computeDockedTransform() {
    const baseWidth = logoViewport.offsetWidth || Math.min(1040, window.innerWidth * 0.92);
    // Crisp navbar logo width (~122px visible CONEL width -> ~150px viewport width)
    const targetViewportWidth = window.innerWidth < 640 ? 126 : 150;
    const targetScale = targetViewportWidth / baseWidth;

    // Align visual left edge of CONEL (at x=104/1040 = 10% inside viewport) to navbar left margin
    const dockMarginLeft = window.innerWidth < 640 ? 18 : 28;
    const dockedCenterX = dockMarginLeft + baseWidth * targetScale * 0.40;
    const dockedCenterY = 34; // dead vertical center of 68px architectural navbar

    const dx = dockedCenterX - window.innerWidth / 2;
    const dy = dockedCenterY - window.innerHeight / 2;

    return `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${targetScale.toFixed(4)})`;
  }

  function triggerDockToNavbar() {
    if (!body.classList.contains('is-ready') || isDocked) return;

    isDocked = true;
    isWireframePinned = false;
    html.classList.remove('is-awaiting-scroll');
    body.classList.remove('show-wireframe', 'is-awaiting-scroll');
    xrayBtn.classList.remove('is-active');
    xrayBtn.setAttribute('aria-pressed', 'false');

    window.scrollTo({ top: 0, behavior: 'instant' });
    body.classList.add('is-docked');
    logoViewport.style.transform = computeDockedTransform();
  }

  // Block all scroll attempts until intro finishes 100%; first downward gesture docks logo & reveals Vision at y=0
  window.addEventListener('wheel', (e) => {
    if (body.classList.contains('is-loading')) {
      e.preventDefault();
      return;
    }
    if (body.classList.contains('is-awaiting-scroll')) {
      e.preventDefault();
      if (e.deltaY > 4) triggerDockToNavbar();
      return;
    }
  }, { passive: false });

  let lastScrollY = 0;

  window.addEventListener('scroll', () => {
    if (body.classList.contains('is-loading') || body.classList.contains('is-awaiting-scroll')) {
      window.scrollTo(0, 0);
      lastScrollY = 0;
      return;
    }

    if (!isDocked || body.classList.contains('is-menu-open')) return;

    const currentY = window.scrollY;
    const delta = currentY - lastScrollY;

    if (currentY <= 16) {
      body.classList.remove('is-nav-hidden');
    } else if (delta > 4) {
      // Immediately & gently hide when scrolling down from Hero
      body.classList.add('is-nav-hidden');
    } else if (delta < -4) {
      // Gently reappear when scrolling back up
      body.classList.remove('is-nav-hidden');
    }

    lastScrollY = currentY;
  }, { passive: true });

  window.addEventListener('touchstart', (e) => {
    if (e.touches.length) touchStartY = e.touches[0].clientY;
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (body.classList.contains('is-loading')) {
      e.preventDefault();
      return;
    }
    if (body.classList.contains('is-awaiting-scroll')) {
      e.preventDefault();
      if (e.touches.length && touchStartY - e.touches[0].clientY > 12) {
        triggerDockToNavbar();
      }
      return;
    }
  }, { passive: false });

  window.addEventListener('keydown', (e) => {
    const isScrollKey = ['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' '].includes(e.key);
    if (body.classList.contains('is-loading') && isScrollKey) {
      e.preventDefault();
      return;
    }
    if (body.classList.contains('is-awaiting-scroll') && isScrollKey) {
      e.preventDefault();
      if (['ArrowDown', 'PageDown', ' '].includes(e.key)) {
        triggerDockToNavbar();
      }
    }
  });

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
     INTERACTIVE CONTROLS (NAVBAR HOME CLICK + REPLAY + WIREFRAME)
     ======================================================================== */

  if (replayBtn) replayBtn.addEventListener('click', startIntro);

  xrayBtn.addEventListener('click', () => {
    if (!body.classList.contains('is-ready') || isDocked) return;
    isWireframePinned = !isWireframePinned;
    body.classList.toggle('show-wireframe', isWireframePinned);
    xrayBtn.classList.toggle('is-active', isWireframePinned);
    xrayBtn.setAttribute('aria-pressed', String(isWireframePinned));
  });

  // Navbar Home click behavior when docked; wireframe peek when still centered
  function handleLogoActivate() {
    if (!body.classList.contains('is-ready')) return;
    if (isDocked) {
      closeMenu();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  logoViewport.addEventListener('click', handleLogoActivate);
  logoViewport.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleLogoActivate();
    }
  });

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

  // Build procedural CAD lines, pre-warm all site animations during preloader, and launch!
  buildComplexCadGeometry();
  navbarPixelEngine.prewarmAll();
  startIntro();
})();
