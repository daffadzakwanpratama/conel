/* ==========================================================================
   CONEL — Section 3: Pinned Statement Swap & Floating Gliding Client Cards
   ========================================================================== */

export function initClientWorksStage() {
  const runway = document.getElementById('architecture');
  const stmt1 = document.getElementById('archStmt1');
  const stmt2 = document.getElementById('archStmt2');
  const worksWrap = document.getElementById('works');
  const worksHeader = document.getElementById('worksHeader');
  const worksMarquee = document.getElementById('worksMarquee');
  const marqueeTrack = document.getElementById('worksMarqueeTrack');
  if (!runway) return;

  // Duplicate floating cards once for a seamless infinite left-to-right glide
  if (marqueeTrack && !marqueeTrack.dataset.cloned) {
    const originals = Array.from(marqueeTrack.children);
    originals.forEach((card) => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      marqueeTrack.appendChild(clone);
    });
    marqueeTrack.dataset.cloned = '1';
  }

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const range01 = (p, a, b) => clamp01((p - a) / (b - a));
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  let rafArch = null;

  function renderArchitecture() {
    rafArch = null;
    const rect = runway.getBoundingClientRect();
    const maxScroll = Math.max(1, runway.offsetHeight - window.innerHeight);
    const p = clamp01(-rect.top / maxScroll);

    // PHASE 1 (0.00 -> 0.30): Statement 1 uncovered behind Section 2, then fades (0.20 -> 0.30)
    if (stmt1) {
      const s1Out = range01(p, 0.20, 0.30);
      const op1 = Math.max(0, 1 - s1Out);
      stmt1.style.opacity = op1.toFixed(3);
      stmt1.style.transform = `translate3d(0, ${(-s1Out * 12).toFixed(1)}px, 0)`;
      stmt1.style.filter = `blur(${(s1Out * 9).toFixed(1)}px)`;
    }

    // PHASE 2 (0.32 -> 0.58): Statement 2 fades in (0.32 -> 0.42), holds, then blurs away (0.48 -> 0.58)
    if (stmt2) {
      const s2In = easeOut(range01(p, 0.32, 0.42));
      const s2Out = range01(p, 0.48, 0.58);
      const op2 = Math.max(0, s2In * (1 - s2Out));
      const y2 = (1 - s2In) * 14 - s2Out * 12;
      const scale2 = 1 - s2Out * 0.04;
      const blur2 = (1 - s2In) * 10 + s2Out * 12;
      stmt2.style.opacity = op2.toFixed(3);
      stmt2.style.transform = `translate3d(0, ${y2.toFixed(1)}px, 0) scale(${scale2.toFixed(3)})`;
      stmt2.style.filter = `blur(${blur2.toFixed(1)}px)`;
    }

    // PHASE 3 (0.58 -> 0.78 reveal, 0.78 -> 1.00 comfortable reading hold before releasing)
    if (worksWrap) {
      const wrapT = easeOut(range01(p, 0.58, 0.72));
      worksWrap.style.opacity = wrapT.toFixed(3);
      worksWrap.style.transform = `translate3d(0, ${((1 - wrapT) * 26).toFixed(1)}px, 0) scale(${(0.968 + wrapT * 0.032).toFixed(4)})`;
      worksWrap.style.filter = `blur(${((1 - wrapT) * 10).toFixed(1)}px)`;
      worksWrap.style.pointerEvents = wrapT > 0.65 ? 'auto' : 'none';

      if (worksHeader) {
        const hT = easeOut(range01(p, 0.60, 0.74));
        worksHeader.style.opacity = hT.toFixed(3);
        worksHeader.style.transform = `translate3d(0, ${((1 - hT) * 16).toFixed(1)}px, 0)`;
      }

      if (worksMarquee) {
        const mT = easeOut(range01(p, 0.64, 0.78));
        worksMarquee.style.opacity = mT.toFixed(3);
        worksMarquee.style.transform = `translate3d(0, ${((1 - mT) * 24).toFixed(1)}px, 0)`;
      }
    }
  }

  function scrollToClientWorks(behavior = 'smooth') {
    const runwayTop = runway.getBoundingClientRect().top + window.scrollY;
    const maxScroll = Math.max(1, runway.offsetHeight - window.innerHeight);
    const targetY = Math.round(runwayTop + maxScroll * 0.80);
    window.scrollTo({ top: targetY, behavior });
  }

  // Ensure #architecture links land directly on the revealed Client Works stage (not behind Section 2)
  document.querySelectorAll('a[href="#architecture"]').forEach((link) => {
    link.addEventListener('click', (e) => {
      e.preventDefault();
      if (history.replaceState) {
        history.replaceState(null, '', '#architecture');
      }
      scrollToClientWorks('smooth');
    });
  });

  if (window.location.hash === '#architecture') {
    requestAnimationFrame(() => scrollToClientWorks('auto'));
  }

  function onArchScroll() {
    if (!rafArch) rafArch = requestAnimationFrame(renderArchitecture);
  }

  window.addEventListener('scroll', onArchScroll, { passive: true });
  window.addEventListener('resize', onArchScroll);
  renderArchitecture();
}