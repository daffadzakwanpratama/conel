/* ==========================================================================
   CONEL — Section 2: What We Build 4-Column Interactive Grid
   ========================================================================== */

export function initWhatWeBuildSection() {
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