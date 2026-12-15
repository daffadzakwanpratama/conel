/* ==========================================================================
   CONEL — Section 1: Scroll-Highlight Copy, Private Conel Chat & Ecosystem
   ========================================================================== */

export function initFeatureSplitSection() {
    const splitBody = document.getElementById('featureSplitBody');
    const statementEl = document.getElementById('fsScrollStatement');
    const ecoViewport = document.getElementById('ecoViewport');
    const ecoTrack = document.getElementById('ecoTrack');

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

      // Track visibility so ambient shimmer pauses when scrolled off-screen
      let isChatStageVisible = true;
      if ('IntersectionObserver' in window) {
        const stageObserver = new IntersectionObserver(
          (entries) => {
            isChatStageVisible = entries[0]?.isIntersecting ?? true;
          },
          { rootMargin: '120px 0px' }
        );
        stageObserver.observe(chatStage);
      }

      // Gentle ambient pixel shimmer (intensifies with Ember pulses when AI is thinking)
      setInterval(() => {
        if (document.hidden || !isChatStageVisible) return;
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

    // 3. Seamless infinite client logo marquee with off-screen pause
    if (ecoTrack && !ecoTrack.dataset.cloned) {
      const originals = Array.from(ecoTrack.children);
      originals.forEach((card) => {
        const clone = card.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        ecoTrack.appendChild(clone);
      });
      ecoTrack.dataset.cloned = '1';
    }

    if (ecoViewport) {
      let isMarqueeVisible = true;
      const syncMarqueePause = () => {
        ecoViewport.classList.toggle('is-paused', document.hidden || !isMarqueeVisible);
      };
      if ('IntersectionObserver' in window) {
        const mqObserver = new IntersectionObserver(
          (entries) => {
            isMarqueeVisible = entries[0]?.isIntersecting ?? true;
            syncMarqueePause();
          },
          { rootMargin: '80px 0px' }
        );
        mqObserver.observe(ecoViewport);
      }
      document.addEventListener('visibilitychange', syncMarqueePause);
    }
  }

