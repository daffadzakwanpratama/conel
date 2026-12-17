/* ==========================================================================
   CONEL — Pricing Page Entry Point (pricing.html)
   ========================================================================== */

import { initNavbar } from '../modules/navbar.js';
import { initPageTransitions } from '../modules/page-transition.js';
import { initPixelMatrix } from '../modules/pixel-matrix.js';
import { initEmberCursor } from '../modules/cursor.js';

initNavbar({ withAutoHide: false });
initPageTransitions();
const pixelEngine = initPixelMatrix();
initEmberCursor();
pixelEngine.prewarmAll();

// Billing (Monthly/Annual) & Currency (IDR/USD) dummy pricing toggle
const priceTable = {
  IDR: {
    monthly: { starter: 'Rp 4.9M', growth: 'Rp 14.9M', note: 'Billed monthly · Cancel anytime' },
    annual:  { starter: 'Rp 3.9M', growth: 'Rp 11.9M', note: 'Billed annually · Save 20%' },
  },
  USD: {
    monthly: { starter: '$299', growth: '$899', note: 'Billed monthly · Cancel anytime' },
    annual:  { starter: '$239', growth: '$719', note: 'Billed annually · Save 20%' },
  },
};

let billing = 'monthly';
let currency = 'IDR';

function updatePrices() {
  const set = priceTable[currency][billing];
  const sEl = document.querySelector('[data-price="starter"]');
  const gEl = document.querySelector('[data-price="growth"]');
  if (sEl) sEl.textContent = set.starter;
  if (gEl) gEl.textContent = set.growth;
  document.querySelectorAll('[data-bill-note]').forEach((el) => {
    el.textContent = set.note;
  });
}

document.querySelectorAll('[data-billing]').forEach((btn) => {
  btn.addEventListener('click', () => {
    billing = btn.dataset.billing;
    document.querySelectorAll('[data-billing]').forEach((b) => b.classList.toggle('is-active', b === btn));
    updatePrices();
  });
});

document.querySelectorAll('[data-currency]').forEach((btn) => {
  btn.addEventListener('click', () => {
    currency = btn.dataset.currency;
    document.querySelectorAll('[data-currency]').forEach((b) => b.classList.toggle('is-active', b === btn));
    updatePrices();
  });
});

// FAQ accordion
document.querySelectorAll('.faq-q').forEach((btn) => {
  btn.addEventListener('click', () => {
    const item = btn.closest('.faq-item');
    const open = item.classList.toggle('is-open');
    btn.setAttribute('aria-expanded', String(open));
  });
});