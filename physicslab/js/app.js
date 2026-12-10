/* PhysicsLab — Application Controller, Animation Loop, Fun Way, Grandfather Clock & Foucault */
(function (root) {
  const PL = root.PhysicsLab;
  const UI = PL.UI;
  const Helpers = PL.Helpers;
  const State = PL.State;

  let state = null;
  let lastModalTrigger = null;
  let kpiThrottle = 0;

  function stopAnimation() {
    if (state && state.animFrame) {
      cancelAnimationFrame(state.animFrame);
      state.animFrame = null;
    }
  }

  function scrollToTop() {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }

  function setVisibleView(viewName) {
    state.view = viewName;
    document.getElementById('view-home').classList.toggle('hidden', viewName !== 'home');
    document.getElementById('view-lab').classList.toggle('hidden', viewName !== 'lab');
    document.getElementById('view-progress').classList.toggle('hidden', viewName !== 'progress');
    scrollToTop();
  }

  function ensureAnimationLoop() {
    const simMod = UI.getActiveSimModule(state);
    if (!simMod || !simMod.needsAnimation || !simMod.needsAnimation(state)) {
      stopAnimation();
      UI.drawCurrentSim(state);
      return;
    }
    if (state.animFrame) return;

    let last = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      state.animT += dt;

      // Advance Foucault simulated day hours
      if (state.sim === 'pendulum' && state.pendulumMode === 'foucault') {
        const sp = state.params.foucault.simSpeed || 30;
        state.params.foucault.simHours += dt * (sp / 6);
      }

      UI.drawCurrentSim(state);

      // Update live telemetry & angle-vs-time wave smoothly (~10fps for DOM KPIs)
      kpiThrottle += dt;
      if (state.sim === 'pendulum' && state.pendulumMode === 'grandfather') {
        UI.drawLiveGraph(state);
      }
      if (kpiThrottle >= 0.12 && state.sim === 'pendulum' && state.pendulumMode !== 'classic') {
        kpiThrottle = 0;
        UI.renderKPIs(state);
      }

      const activeSim = UI.getActiveSimModule(state);
      if (state.view === 'lab' && activeSim && activeSim.needsAnimation(state)) {
        state.animFrame = requestAnimationFrame(tick);
      } else {
        state.animFrame = null;
      }
    }
    state.animFrame = requestAnimationFrame(tick);
  }

  function handleSelectPrediction(predId) {
    state.selectedPrediction = predId;
    if (state.step < 3) state.step = 3;
    if (!state.badges.firstPred) {
      state.badges.firstPred = true;
      State.saveProgress(state);
      UI.updateBadgeUI(state);
    }
    UI.renderPredictOptions(state, handleSelectPrediction);
    UI.renderStepBar(state);
    UI.drawCurrentSim(state);
    UI.drawLiveGraph(state);
    Helpers.showToast(UI.getDict(state).predictionLockedToast);
  }

  function handleParamChange() {
    UI.renderKPIs(state);
    UI.renderModeControls(state);
    UI.drawCurrentSim(state);
    UI.updateCanvasDescription(state);
    UI.drawLiveGraph(state);
    ensureAnimationLoop();
  }

  function handleQuizAnswer(qi, oi) {
    state.quizAnswers[qi] = oi;
    const qs = (PL.QUIZZES[state.lang] || PL.QUIZZES.en)[state.sim];
    const answeredCount = Object.keys(state.quizAnswers).length;
    const score = qs.reduce((acc, q, i) => acc + (state.quizAnswers[i] === q.ans ? 1 : 0), 0);

    // Fix: mark Step 5 as completed (step = 6) once all 3 questions are answered!
    state.step = answeredCount >= qs.length ? 6 : 5;

    UI.renderQuiz(state, handleQuizAnswer);
    UI.renderStepBar(state);

    if (score > (state.bestScores[state.sim] || 0)) {
      state.bestScores[state.sim] = score;
    }

    if (score === qs.length) {
      state.badges.quizAce = true;
      state.completedSims[state.sim] = true;
      if (Object.keys(state.completedSims).length >= PL.SIM_KEYS.length) state.badges.labMaster = true;
      Helpers.showToast(UI.getDict(state).quizPerfectToast);
    }
    State.saveProgress(state);
    UI.updateBadgeUI(state);
  }

  function clearFilters() {
    state.filters = { subject: 'all', topic: 'all', difficulty: 'all' };
    UI.renderHome(state, (simKey) => openSim(simKey, true), clearFilters);
  }

  function openSim(simKey, shouldResetParams) {
    stopAnimation();
    setVisibleView('lab');
    state.sim = PL.SIM_KEYS.includes(simKey) ? simKey : 'projectile';
    state.step = 2;
    state.selectedPrediction = null;
    state.hasRun = false;
    state.paused = false;
    state.hintLevel = 0;
    state.quizAnswers = {};
    state.animT = 0;
    state.dragging = null;
    // funMode is shared with Ohm's Fun Way; projectile's "fort" is its own mode tab
    state.funMode = state.sim === 'projectile' && state.projectileMode === 'fort';

    if (shouldResetParams) {
      State.resetSimParams(state, state.sim);
    }

    UI.renderLabStaticText(state);
    UI.renderStepBar(state);
    UI.renderPredictOptions(state, handleSelectPrediction);
    UI.renderControls(state, handleParamChange);
    UI.renderKPIs(state);
    UI.renderExplanation(state);
    UI.renderQuiz(state, handleQuizAnswer);
    UI.drawCurrentSim(state);
    UI.updateCanvasDescription(state);
    UI.drawLiveGraph(state);
    UI.drawLiveGraph(state);
    scrollToTop();
    requestAnimationFrame(scrollToTop);
  
  }

  function switchPendulumMode(mode) {
    stopAnimation();
    state.pendulumMode = mode;
    state.selectedPrediction = null;
    state.hasRun = false;
    state.paused = false;
    state.animT = 0;
    state.step = 2;
    if (!state.params.foucault) {
      state.params.foucault = State.getDefaultParams('foucault');
    }
    state.params.foucault.simHours = 0;

    UI.renderLabStaticText(state);
    UI.renderStepBar(state);
    UI.renderPredictOptions(state, handleSelectPrediction);
    UI.renderControls(state, handleParamChange);
    UI.renderKPIs(state);
    UI.renderExplanation(state);
    UI.drawCurrentSim(state);
    UI.updateCanvasDescription(state);
    UI.drawLiveGraph(state);
  }

  function switchOhmMode(mode) {
    stopAnimation();
    state.ohmMode = mode;
    state.ohmLevel = 0;
    state.funMode = mode === 'stage';
    state.selectedPrediction = null;
    state.hasRun = false;
    state.paused = false;
    state.animT = 0;
    state.dragging = null;
    state.step = 2;

    UI.renderLabStaticText(state);
    UI.renderStepBar(state);
    UI.renderPredictOptions(state, handleSelectPrediction);
    UI.renderControls(state, handleParamChange);
    UI.renderKPIs(state);
    UI.renderExplanation(state);
    UI.renderQuiz(state, handleQuizAnswer);
    UI.drawCurrentSim(state);
    UI.updateCanvasDescription(state);
    UI.drawLiveGraph(state);

    const hello = {
      classic: 'Classic Circuit: explore I = V / R with the draggable rheostat!',
      stage: 'Neon Concert Stage: hit 0.60 A to light up the show!',
      fuse: "Don't Blow the Fuse: power the hostel appliance without tripping the MCB!",
      robot: 'Sleepy Robot Charger: feed Robo-Chai exact Watts to wake him up!'
    };
    Helpers.showToast(hello[mode] || '');
  }

  function switchProjectileMode(mode) {
    stopAnimation();
    state.projectileMode = mode;
    state.funMode = mode === 'fort';
    state.selectedPrediction = null;
    state.hasRun = false;
    state.paused = false;
    state.animT = 0;
    state.dragging = null;
    state.step = 2;

    UI.renderLabStaticText(state);
    UI.renderStepBar(state);
    UI.renderPredictOptions(state, handleSelectPrediction);
    UI.renderControls(state, handleParamChange);
    UI.renderKPIs(state);
    UI.renderExplanation(state);
    UI.renderQuiz(state, handleQuizAnswer);
    UI.drawCurrentSim(state);
    UI.updateCanvasDescription(state);
    UI.drawLiveGraph(state);

    const hello = {
      classic: 'Classic Lab: pure physics, no distractions.',
      fort: 'Angry Fort: hit the fort at exactly max range!',
      cricket: 'Cricket Six: clear the fielder and the rope!',
      chai: 'Tiffin Drop: throw sideways, but WHEN does it land?',
      bin: 'Bin Shot: lob it in before Sir turns around!'
    };
    Helpers.showToast(hello[mode] || '');
  }

  function applyTheme(theme) {
    const night = theme === 'night';
    document.documentElement.setAttribute('data-theme', night ? 'night' : 'paper');
    const btn = document.getElementById('btn-theme');
    const ico = document.getElementById('icon-theme');
    if (btn) btn.setAttribute('aria-pressed', night ? 'true' : 'false');
    if (ico) ico.textContent = night ? '☀️' : '🌙';
  }

  function goHome() {
    stopAnimation();
    setVisibleView('home');
    UI.renderHome(state, (simKey) => openSim(simKey, true), clearFilters);
  }

  function openProgress() {
    stopAnimation();
    setVisibleView('progress');
    UI.renderProgressView(
      state,
      (simKey) => openSim(simKey, true),
      () => {
        State.resetAllProgress(state);
        Helpers.showToast(UI.getDict(state).progressResetToast);
        openProgress();
      }
    );
  }

  function updateTeacherLinkPreview() {
    const sim = document.getElementById('teacher-sim-select').value;
    const note = Helpers.sanitizeText(document.getElementById('teacher-note-input').value, 180);
    const hasHttpOrigin = window.location.protocol === 'http:' || window.location.protocol === 'https:';
    const base = hasHttpOrigin
      ? `${window.location.origin}${window.location.pathname}`
      : 'index.html';
    document.getElementById('teacher-url-out').value = `${base}?sim=${encodeURIComponent(sim)}&note=${encodeURIComponent(note)}`;
  }

  function openTeacherModal() {
    lastModalTrigger = document.activeElement;
    updateTeacherLinkPreview();
    const modal = document.getElementById('teacher-modal');
    modal.classList.remove('hidden');
    const firstFocus = document.getElementById('teacher-sim-select');
    if (firstFocus) firstFocus.focus();
  }

  function closeTeacherModal() {
    const modal = document.getElementById('teacher-modal');
    if (modal.classList.contains('hidden')) return;
    modal.classList.add('hidden');
    if (lastModalTrigger && typeof lastModalTrigger.focus === 'function') {
      lastModalTrigger.focus();
    }
  }

  function bindModalFocusTrap() {
    const modal = document.getElementById('teacher-modal');
    modal.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab') return;
      const focusable = modal.querySelectorAll('button, select, input, [tabindex]:not([tabindex="-1"])');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  function bindCanvasInteraction() {
    const canvas = document.getElementById('lab-canvas');
    if (!canvas) return;

    canvas.addEventListener('pointerdown', (e) => {
      if (state.view !== 'lab') return;
      const rect = canvas.getBoundingClientRect();
      const pt = Helpers.getCanvasPointer(canvas, e);
      const simMod = UI.getActiveSimModule(state);
      if (simMod && simMod.onPointerDown && simMod.onPointerDown(pt, rect.width, rect.height, state)) {
        try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
        canvas.classList.add('is-grabbing');
        UI.syncControlInputs(state);
        handleParamChange();
      }
    });

    canvas.addEventListener('pointermove', (e) => {
      if (state.view !== 'lab' || !state.dragging) return;
      const rect = canvas.getBoundingClientRect();
      const pt = Helpers.getCanvasPointer(canvas, e);
      const simMod = UI.getActiveSimModule(state);
      if (simMod && simMod.onPointerMove && simMod.onPointerMove(pt, rect.width, rect.height, state)) {
        UI.syncControlInputs(state);
        handleParamChange();
      }
    });

    function releaseDrag() {
      if (!state.dragging) return;
      const simMod = UI.getActiveSimModule(state);
      if (simMod && simMod.onPointerUp) simMod.onPointerUp(state);
      canvas.classList.remove('is-grabbing');
      UI.drawCurrentSim(state);
      UI.drawLiveGraph(state);
      ensureAnimationLoop();
    }

    canvas.addEventListener('pointerup', releaseDrag);
    canvas.addEventListener('pointercancel', releaseDrag);
    canvas.classList.remove('is-grabbing');

    canvas.addEventListener('keydown', (e) => {
      if (state.view !== 'lab') return;
      const simMod = UI.getActiveSimModule(state);
      if (simMod && simMod.onKeyDown && simMod.onKeyDown(e.key, state)) {
        e.preventDefault();
        UI.syncControlInputs(state);
        handleParamChange();
      }
    });
  }

  function injectStaticIcons() {
    const { svgIcon } = PL;
    const map = [
      ['icon-brand', 'atom', 'icon-lg'],
      ['icon-progress', 'barChart', 'icon-sm'],
      ['icon-share', 'share', 'icon-sm'],
      ['icon-award', 'award', ''],
      ['icon-back', 'arrowLeft', 'icon-sm'],
      ['icon-progress-back', 'arrowLeft', 'icon-sm'],
      ['icon-hint', 'lightbulb', 'icon-sm'],
      ['icon-reset', 'reset', 'icon-sm'],
      ['icon-sparkles', 'sparkles', ''],
      ['icon-sliders', 'sliders', ''],
      ['icon-steps', 'listChecks', ''],
      ['icon-play', 'play', 'icon-sm'],
      ['icon-hand', 'hand', 'icon-sm'],
      ['icon-graph', 'trendingUp', 'icon-sm'],
      ['icon-quiz', 'checkSquare', ''],
      ['icon-link', 'link', ''],
      ['icon-close', 'close', 'icon-lg']
    ];
    map.forEach(([id, name, cls]) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = svgIcon(name, cls);
    });
  }

  function init() {
    state = State.createInitialState();
    injectStaticIcons();
    UI.updateLangButtons(state);

    // Language switcher
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.lang = btn.dataset.lang;
        UI.updateLangButtons(state);
        UI.updateBadgeUI(state);
        if (state.view === 'home') {
          UI.renderHome(state, (simKey) => openSim(simKey, true), clearFilters);
        } else if (state.view === 'progress') {
          openProgress();
        } else {
          UI.renderLabStaticText(state);
          UI.renderStepBar(state);
          UI.renderPredictOptions(state, handleSelectPrediction);
          UI.renderControls(state, handleParamChange);
          UI.renderKPIs(state);
          UI.renderExplanation(state);
          UI.renderQuiz(state, handleQuizAnswer);
          UI.drawCurrentSim(state);
          UI.drawLiveGraph(state);
        }
      });
    });

    // Fun Way Toggle Button
    document.getElementById('btn-fun-mode').addEventListener('click', () => {
      if (state.sim === 'pendulum') {
        const nextMode = state.pendulumMode === 'classic' ? 'grandfather' : 'classic';
        switchPendulumMode(nextMode);
        Helpers.showToast(nextMode === 'grandfather' ? 'Giant Grandfather Clock exhibit unlocked!' : 'Switched back to Classic Pendulum Lab.');
      } else if (state.sim === 'ohm') {
        const nextMode = (state.ohmMode || 'classic') === 'classic' ? 'fuse' : 'classic';
        switchOhmMode(nextMode);
      } else {
        state.funMode = !state.funMode;
        UI.renderLabStaticText(state);
        UI.drawCurrentSim(state);
        UI.updateCanvasDescription(state);
        Helpers.showToast(state.funMode ? 'Fun Way ON! Aim the slingshot to hit the max-range target fort!' : 'Classic Lab Mode active.');
      }
    });

    // Pendulum 3-Mode Switcher
    document.querySelectorAll('.mode-tab[data-pmode]').forEach((btn) => {
      btn.addEventListener('click', () => switchPendulumMode(btn.dataset.pmode));
    });

    // Ohm's Law 4-Mode Switcher
    document.querySelectorAll('.mode-tab[data-omode]').forEach((btn) => {
      btn.addEventListener('click', () => switchOhmMode(btn.dataset.omode));
    });

    // Ohm Game level picker (Fuse / Robot)
    const ohmLvlEl = document.getElementById('ohm-level-toolbar');
    if (ohmLvlEl) {
      ohmLvlEl.addEventListener('click', (e) => {
        const chip = e.target.closest('[data-ohm-level]');
        if (!chip) return;
        state.ohmLevel = parseInt(chip.dataset.ohmLevel, 10) || 0;
        state.hasRun = false;
        state.animT = 0;
        stopAnimation();
        UI.renderLabStaticText(state);
        UI.renderKPIs(state);
        UI.drawCurrentSim(state);
        UI.updateCanvasDescription(state);
        UI.drawLiveGraph(state);
      });
    }

    // Projectile game modes: Classic | Angry Fort | Cricket Six | Tiffin Drop | Bin Shot
    document.querySelectorAll('.mode-tab[data-jmode]').forEach((btn) => {
      btn.addEventListener('click', () => switchProjectileMode(btn.dataset.jmode));
    });

    // Arcade level picker (event delegation: the toolbar is re-rendered often)
    document.getElementById('arcade-toolbar').addEventListener('click', (e) => {
      const chip = e.target.closest('[data-level]');
      if (!chip) return;
      PL.Sims.arcade.setLevel(state, parseInt(chip.dataset.level, 10));
      state.hasRun = false;
      state.animT = 0;
      stopAnimation();
      UI.renderLabStaticText(state);
      UI.renderKPIs(state);
      UI.renderExplanation(state);
      UI.renderQuiz(state, handleQuizAnswer);
      UI.updateCanvasDescription(state);
      UI.drawCurrentSim(state);
      UI.drawLiveGraph(state);
    });

    // Paper / Night theme (stored separately from progress; it is just one word)
    let savedTheme = 'night';
    try { savedTheme = localStorage.getItem('physicslab_theme') === 'paper' ? 'paper' : 'night'; } catch (err) {}
    applyTheme(savedTheme);
    document.getElementById('btn-theme').addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'night' ? 'paper' : 'night';
      applyTheme(next);
      try { localStorage.setItem('physicslab_theme', next); } catch (err) {}
    });

    // Pause / Resume
    document.getElementById('btn-pause-sim').addEventListener('click', () => {
      state.paused = !state.paused;
      UI.renderModeControls(state);
      UI.updateCanvasDescription(state);
      ensureAnimationLoop();
    });

    // Foucault Location Presets & View Toggles
    document.querySelectorAll('.preset-btn[data-lat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.params.foucault.latitude = parseFloat(btn.dataset.lat);
        state.params.foucault.simHours = 0;
        UI.syncControlInputs(state);
        handleParamChange();
      });
    });

    document.getElementById('btn-foucault-topdown').addEventListener('click', () => {
      state.params.foucault.topDown = !state.params.foucault.topDown;
      if (state.params.foucault.topDown) state.params.foucault.compareMode = false;
      handleParamChange();
    });

    document.getElementById('btn-foucault-compare').addEventListener('click', () => {
      state.params.foucault.compareMode = !state.params.foucault.compareMode;
      if (state.params.foucault.compareMode) state.params.foucault.topDown = false;
      handleParamChange();
    });

    // Library filters
    ['subject', 'topic', 'difficulty'].forEach((key) => {
      const sel = document.getElementById(`filter-${key}`);
      if (sel) {
        sel.addEventListener('change', () => {
          state.filters[key] = sel.value;
          UI.renderHome(state, (simKey) => openSim(simKey, true), clearFilters);
        });
      }
    });
    document.getElementById('btn-clear-filters').addEventListener('click', clearFilters);

    // Navigation
    document.getElementById('btn-home-logo').addEventListener('click', goHome);
    document.getElementById('btn-back-home').addEventListener('click', goHome);
    document.getElementById('btn-progress-back').addEventListener('click', goHome);
    document.getElementById('btn-progress-nav').addEventListener('click', openProgress);

    document.querySelectorAll('.sim-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => openSim(btn.dataset.sim, true));
    });

    document.getElementById('btn-run-sim').addEventListener('click', () => {
      if (!state.selectedPrediction) {
        Helpers.showToast(UI.getDict(state).predictFirstToast);
        return;
      }
      state.hasRun = true;
      state.paused = false;
      state.triedSims[state.sim] = true;
      State.saveProgress(state);
      state.animT = 0;
      if (state.sim === 'pendulum' && state.pendulumMode === 'foucault') {
        state.params.foucault.simHours = 0;
      }
      state.step = 4;
      let arcadeResult = null;
      if (UI.getArcadeMode(state)) {
        arcadeResult = PL.Sims.arcade.fire(state);
        if (arcadeResult.win) {
          // clearing any arcade level counts as having tried the lab
          state.triedSims.projectile = true;
          State.saveProgress(state);
        }
      }
      UI.renderStepBar(state);
      UI.renderModeControls(state);
      UI.renderKPIs(state);
      UI.renderExplanation(state);
      UI.renderQuiz(state, handleQuizAnswer);
      UI.updateCanvasDescription(state);
      UI.drawLiveGraph(state);
      ensureAnimationLoop();
      if (arcadeResult) {
        const stars = arcadeResult.win ? ' ' + '★'.repeat(arcadeResult.stars) : '';
        Helpers.showToast(`${arcadeResult.label}${stars}`);
      } else {
        Helpers.showToast(UI.getDict(state).experimentRunningToast);
      }
    });

    document.getElementById('btn-reset-sim').addEventListener('click', () => openSim(state.sim, true));

    document.getElementById('btn-hint').addEventListener('click', () => {
      const dict = UI.getDict(state);
      const hints = dict.sims[state.sim].hints;
      state.hintLevel = Math.min(3, state.hintLevel + 1);
      document.getElementById('ui-hint-btn').textContent = `${dict.hintLabel} (${state.hintLevel}/3)`;
      document.getElementById('btn-hint').setAttribute('aria-expanded', 'true');
      const box = document.getElementById('hint-box');
      box.textContent = hints[state.hintLevel - 1];
      box.classList.remove('hidden');
    });

    // Teacher modal
    document.getElementById('btn-teacher-modal').addEventListener('click', openTeacherModal);
    document.getElementById('btn-close-teacher').addEventListener('click', closeTeacherModal);
    document.getElementById('teacher-sim-select').addEventListener('change', updateTeacherLinkPreview);
    document.getElementById('teacher-note-input').addEventListener('input', updateTeacherLinkPreview);
    bindModalFocusTrap();

    document.getElementById('btn-copy-link').addEventListener('click', () => {
      const out = document.getElementById('teacher-url-out');
      out.select();
      const onCopied = () => Helpers.showToast(UI.getDict(state).linkCopiedToast);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(out.value).then(onCopied).catch(() => {
          try { document.execCommand('copy'); } catch (e) {}
          onCopied();
        });
      } else {
        try { document.execCommand('copy'); } catch (e) {}
        onCopied();
      }
    });

    document.getElementById('btn-preview-link').addEventListener('click', () => {
      const sim = document.getElementById('teacher-sim-select').value;
      const note = Helpers.sanitizeText(document.getElementById('teacher-note-input').value, 180);
      closeTeacherModal();
      const banner = document.getElementById('assignment-banner');
      banner.textContent = `${UI.getDict(state).assignmentPrefix} ${note}`;
      banner.classList.remove('hidden');
      openSim(sim, true);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeTeacherModal();
    });

    window.addEventListener('resize', () => {
      if (state.view === 'lab') {
        UI.drawCurrentSim(state);
        UI.drawLiveGraph(state);
      }
    });

    if (window.matchMedia) {
      try {
        const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
        if (mq.addEventListener) {
          mq.addEventListener('change', () => {
            if (state.view === 'lab') ensureAnimationLoop();
          });
        }
      } catch (e) {}
    }

    // Graceful image fallback (CSP-safe, no inline onerror)
    const heroImg = document.getElementById('hero-exhibit-img');
    if (heroImg) {
      heroImg.addEventListener('error', () => heroImg.classList.add('hidden'));
    }

    // 30-Second Quick Start Onboarding controls
    const dismissOnboard = document.getElementById('btn-dismiss-onboarding');
    if (dismissOnboard) {
      dismissOnboard.addEventListener('click', () => {
        state.onboardingDismissed = true;
        State.saveProgress(state);
        const strip = document.getElementById('onboarding-strip');
        if (strip) strip.classList.add('hidden');
      });
    }

    const showOnboard = document.getElementById('btn-show-onboarding');
    if (showOnboard) {
      showOnboard.addEventListener('click', () => {
        state.onboardingDismissed = false;
        State.saveProgress(state);
        goHome();
        window.scrollTo({ top: 0, behavior: Helpers.prefersReducedMotion() ? 'auto' : 'smooth' });
      });
    }

    const footerClear = document.getElementById('btn-footer-clear-data');
    if (footerClear) {
      footerClear.addEventListener('click', () => {
        const dict = UI.getDict(state);
        if (window.confirm(dict.progress.resetConfirm)) {
          State.resetAllProgress(state);
          Helpers.showToast(dict.progressResetToast);
          if (state.view === 'progress') openProgress();
          else goHome();
        }
      });
    }

    bindCanvasInteraction();

    try {
      const qs = new URLSearchParams(window.location.search);
      const urlSim = Helpers.validateSimKey(qs.get('sim'), PL.SIM_KEYS);
      const urlNote = Helpers.sanitizeText(qs.get('note') || '', 180);
      if (urlNote) {
        const banner = document.getElementById('assignment-banner');
        banner.textContent = `${UI.getDict(state).assignmentPrefix} ${urlNote}`;
        banner.classList.remove('hidden');
      }
      if (urlSim) {
        openSim(urlSim, true);
      } else {
        goHome();
      }
    } catch (e) {
      goHome();
    }
  }

  window.addEventListener('DOMContentLoaded', init);
})(typeof window !== 'undefined' ? window : globalThis);
