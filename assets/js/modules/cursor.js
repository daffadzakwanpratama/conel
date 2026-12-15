/* ==========================================================================
   CONEL — Global Ember Square Cursor Follower (Desktop Fine Pointer)
   ========================================================================== */

export function initEmberCursor() {
  const cursorSq = document.getElementById('navCursorSq');
  if (!cursorSq || !window.matchMedia('(pointer: fine)').matches) return;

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