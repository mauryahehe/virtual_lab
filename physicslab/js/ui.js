/* PhysicsLab — UI Rendering Module (Fun Way, Grandfather Clock, Foucault, ARIA & Step 5 Fix) */
(function (root) {
  const SPECIAL_PROMPTS = {
    ohmFuse: {
      title: "Don't Blow the Fuse! — Circuit Safety Game",
      goal: 'Power the hostel appliance inside its safe current zone without blowing the fuse!',
      dragHint: 'Interactive: Drag the rheostat wiper or adjust Voltage/Resistance, then hit Run before the fuse pops!',
      predictPrompt: 'If you LOWER resistance R while keeping voltage V the same, what happens to the fuse?',
      options: [
        { id: 'safer', label: 'Current drops — fuse stays safer', correct: false, msg: 'Careful! By I = V/R, lowering R INCREASES current I—pushing it closer to blowing the fuse!' },
        { id: 'blows', label: 'Current spikes — fuse can blow!', correct: true, msg: 'Spot on! Lowering resistance R makes current I = V/R jump up. Once I exceeds the fuse rating, the wire melts and snaps to protect the appliance!' },
        { id: 'same', label: 'Current stays the same', correct: false, msg: 'Resistance directly limits current in I = V/R. Less resistance means more current and higher fuse risk!' }
      ],
      formula: 'I = V / R   |   Safety Rule: keep I ≤ I_fuse (raise R or lower V to stop overloads!)',
      stepsToTry: [
        'Predict what lowering resistance does, then run Hostel Kettle (keep I in 0.70–1.00 A).',
        'Try pushing R down to 5 Ω on purpose to watch the fuse POP with comic smoke!',
        'Beat all 3 levels: Hostel Kettle, Gaming PC Rig, and Diwali Lights.'
      ]
    },
    ohmRobot: {
      title: 'Sleepy Robot Charger — Power Tuning Game',
      goal: 'Feed Robo-Chai the exact target electrical power P = V · I to wake him up without overheating!',
      dragHint: 'Interactive: Slide Voltage & Resistance (or drag the rheostat) to hit the exact Watt target!',
      predictPrompt: 'If you DOUBLE voltage V across the same resistor R, how does power P = V²/R change?',
      options: [
        { id: 'double', label: 'Power doubles (2×)', correct: false, msg: 'Watch out! Doubling V also doubles I, so P = V · I = V²/R jumps by 4×—easy way to overheat Robo-Chai!' },
        { id: 'quad', label: 'Power quadruples (4×)', correct: true, msg: 'Brilliant! Because I = V/R, electrical power is P = V · I = V²/R. Doubling V multiplies power by 4×!' },
        { id: 'half', label: 'Power drops in half', correct: false, msg: 'Higher voltage pushes more current, so power P = V²/R rises sharply!' }
      ],
      formula: 'P = V · I = V² / R   |   Too low = Zzz (asleep), Too high = Overheat!',
      stepsToTry: [
        'Predict how voltage affects power, then hit 12 W (±1.5 W) to wake Robo-Chai.',
        'Overpower him (> 15 W) to see him overheat, then raise R to cool him down.',
        'Switch levels to beat Turbo Vacuum (18 W) and Exam All-Nighter (24 W).'
      ]
    },
    grandfather: {
      title: 'Giant Grandfather Clock — Mechanical Exhibit',
      goal: 'Pull and release the brass pendulum, watch the clock hands tick, and discover how pendulum length regulates traditional clocks.',
      dragHint: 'Interactive: Drag the brass pendulum bob left or right to pull & release, or drag up/down to change length!',
      predictPrompt: "What do you think will happen to the clock's ticking if we make the pendulum longer?",
      options: [
        { id: 'faster', label: 'Ticks faster (shorter period)', correct: false, msg: 'A longer pendulum has farther to swing and less restoring acceleration at the same angle, so each tick takes LONGER—the clock runs slower! Also note: changing bob mass does not change the ideal period.' },
        { id: 'slower', label: 'Ticks slower (longer period)', correct: true, msg: 'Exactly right! Because T = 2π√(L/g), increasing length L increases the time period T, so the clock ticks slower. Clockmakers turn a small nut below the brass bob to raise or lower L by millimeters to tune the clock! (Note: mass cancels out in an ideal pendulum.)' },
        { id: 'same', label: 'Ticks at the exact same rate', correct: false, msg: 'Only bob mass leaves the period unchanged—string length L directly controls T through T = 2π√(L/g). Longer L always slows the ticking.' }
      ],
      formula: 'T = 2π · √(L / g)  |  Illustrative clock hands slow down as T grows (Mass m cancels out!)',
      stepsToTry: [
        'Pull the brass pendulum bob sideways and release it to watch the clock hands tick.',
        'Slide String Length from 1.5 m to 2.8 m and watch the ticking slow down and the Angle–Time wave stretch.',
        'Change Bob Mass from 1 kg to 5 kg and verify that Time Period (T) stays identical.'
      ]
    },
    foucault: {
      title: 'Earth in Motion — The Foucault Pendulum',
      goal: 'Watch a giant museum pendulum keep its swing plane in space while Earth rotates beneath the circular compass floor.',
      dragHint: 'Interactive: Switch locations (Equator, Kolkata, London, North Pole), toggle Top-Down View, or launch 3-City Comparison Mode.',
      predictPrompt: 'If the pendulum keeps approximately the same swing plane in space, why does its direction appear to change relative to the museum floor?',
      options: [
        { id: 'wind', label: 'Air currents inside the museum push the bob sideways', correct: false, msg: 'Even in a sealed hall, the shift follows latitude with mathematical precision: ω = Ω × sin(latitude). The real cause is that the museum floor is attached to a rotating Earth!' },
        { id: 'earth', label: 'Earth rotates beneath the fixed swing plane', correct: true, msg: 'Spot on! In this simplified ideal model, the pendulum keeps swinging in an approximately fixed plane in inertial space while Earth—and the museum floor—rotates underneath it at ω = Ω × sin(latitude). At the Equator (0°), there is no horizontal precession; at the Poles (90°), the floor completes a full 360° turn in one sidereal day (23.93 hr).' },
        { id: 'magnet', label: "Earth's magnetic field twists the brass bob", correct: false, msg: 'Brass is non-magnetic. The apparent rotation rate depends strictly on latitude via ω = Ω × sin(latitude)—direct mechanical proof of Earth’s rotation!' }
      ],
      formula: 'ω = Ω × sin(latitude)   (Ω = 15.04°/hr sidereal; simplified ideal Foucault model)',
      stepsToTry: [
        'Predict why the swing plane shifts, then click Run to watch Kolkata (22.6° N) rotate beneath the pendulum.',
        'Click Top-Down View and test Equator (0°/hr) vs. North Pole (15.04°/hr).',
        'Enable Comparison Mode to watch Equator, Kolkata, and North Pole precess side by side.'
      ]
    }
  };

  function getDict(state) {
    return root.PhysicsLab.I18N[state.lang] || root.PhysicsLab.I18N.en;
  }

  function getActivePromptSet(state) {
    if (state.sim === 'ohm' && state.ohmMode === 'fuse') return SPECIAL_PROMPTS.ohmFuse;
    if (state.sim === 'ohm' && state.ohmMode === 'robot') return SPECIAL_PROMPTS.ohmRobot;
    if (state.sim === 'pendulum' && state.pendulumMode === 'grandfather') return SPECIAL_PROMPTS.grandfather;
    if (state.sim === 'pendulum' && state.pendulumMode === 'foucault') return SPECIAL_PROMPTS.foucault;
    const arc = getArcadeMode(state);
    if (arc) return root.PhysicsLab.Sims.arcade.PROMPTS[arc];
    return getDict(state).sims[state.sim];
  }

  /* 'cricket' | 'chai' | 'bin' while one of the projectile game modes is active, else null */
  function getArcadeMode(state) {
    const A = root.PhysicsLab.Sims && root.PhysicsLab.Sims.arcade;
    return A && state.sim === 'projectile' && A.isArcade(state.projectileMode) ? state.projectileMode : null;
  }

  /* Which CONTROLS_CFG / params key drives the sliders right now */
  function getControlsKey(state) {
    if (state.sim === 'pendulum' && state.pendulumMode === 'foucault') return 'foucault';
    return getArcadeMode(state) || state.sim;
  }

  function updateLangButtons(state) {
    document.querySelectorAll('.lang-btn').forEach((btn) => {
      const active = btn.dataset.lang === state.lang;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.documentElement.lang = state.lang;
  }

  function updateBadgeUI(state) {
    const dict = getDict(state);
    const list = [
      { key: 'firstPred', icon: '🎯' },
      { key: 'mythBuster', icon: '⚡' },
      { key: 'quizAce', icon: '🏆' },
      { key: 'labMaster', icon: '🚀' }
    ];
    const earned = list.filter((b) => state.badges[b.key]).length;
    document.getElementById('ui-badges-count').textContent = `${earned}/4`;

    const understoodCount = root.PhysicsLab.SIM_KEYS.filter((k) => !!state.completedSims[k]).length;
    const progressBtnText = document.getElementById('ui-progress-btn');
    if (progressBtnText) {
      progressBtnText.textContent = `${dict.progressBtn} (${understoodCount}/3)`;
    }

    document.getElementById('badges-shelf').innerHTML = list.map((b) => `
      <div class="badge-chip ${state.badges[b.key] ? 'earned' : ''}">
        <span aria-hidden="true">${b.icon}</span>
        <span>${dict.badges[b.key]}</span>
      </div>
    `).join('');
  }

  function renderTeacherModalText(state) {
    const dict = getDict(state);
    const m = dict.teacherModal;
    document.getElementById('ui-modal-title').textContent = m.title;
    document.getElementById('ui-modal-desc').textContent = m.desc;
    document.getElementById('ui-modal-sim-label').textContent = m.simLabel;
    document.getElementById('ui-modal-note-label').textContent = m.noteLabel;
    document.getElementById('ui-modal-url-label').textContent = m.urlLabel;
    document.getElementById('btn-preview-link').textContent = m.testBtn;
    document.getElementById('btn-copy-link').textContent = m.copyBtn;

    const select = document.getElementById('teacher-sim-select');
    Array.from(select.options).forEach((opt) => {
      if (dict.sims[opt.value]) opt.textContent = dict.sims[opt.value].name;
    });
  }

  function renderFilterBar(state) {
    const dict = getDict(state);
    const f = dict.filters;
    const m = dict.meta;

    document.getElementById('ui-filter-subject-label').textContent = f.subjectLabel;
    document.getElementById('ui-filter-topic-label').textContent = f.topicLabel;
    document.getElementById('ui-filter-difficulty-label').textContent = f.difficultyLabel;
    document.getElementById('btn-clear-filters').textContent = f.clearBtn;

    const subSel = document.getElementById('filter-subject');
    subSel.innerHTML = `<option value="all">${f.allSubjects}</option><option value="physics">${m.subjects.physics}</option>`;
    subSel.value = state.filters.subject;

    const topSel = document.getElementById('filter-topic');
    topSel.innerHTML = `
      <option value="all">${f.allTopics}</option>
      <option value="mechanics">${m.topics.mechanics}</option>
      <option value="electricity">${m.topics.electricity}</option>
      <option value="oscillations">${m.topics.oscillations}</option>
    `;
    topSel.value = state.filters.topic;

    const diffSel = document.getElementById('filter-difficulty');
    diffSel.innerHTML = `
      <option value="all">${f.allDifficulties}</option>
      <option value="beginner">${m.difficulties.beginner}</option>
      <option value="intermediate">${m.difficulties.intermediate}</option>
    `;
    diffSel.value = state.filters.difficulty;
  }

  function renderHome(state, onOpenSim, onClearFilters) {
    const dict = getDict(state);
    const { svgIcon, SIM_KEYS, SIM_META } = root.PhysicsLab;

    document.getElementById('ui-subtitle').textContent = dict.subtitle;
    document.getElementById('ui-teacher-btn').textContent = dict.teacherBtn;
    document.getElementById('ui-hero-pill').textContent = dict.heroPill;
    document.getElementById('ui-hero-title').textContent = dict.heroTitle;
    document.getElementById('ui-hero-desc').textContent = dict.heroDesc;
    document.getElementById('ui-library-heading').textContent = dict.libraryHeading;

    renderFilterBar(state);

    const filteredKeys = SIM_KEYS.filter((key) => {
      const meta = SIM_META[key];
      if (state.filters.subject !== 'all' && meta.subject !== state.filters.subject) return false;
      if (state.filters.topic !== 'all' && meta.topic !== state.filters.topic) return false;
      if (state.filters.difficulty !== 'all' && meta.difficulty !== state.filters.difficulty) return false;
      return true;
    });

    const f = dict.filters;
    document.getElementById('ui-filter-count').textContent = `${f.showing} ${filteredKeys.length} ${f.of} ${SIM_KEYS.length}`;

    const icons = { projectile: 'crosshair', ohm: 'zap', pendulum: 'activity' };
    const grid = document.getElementById('library-cards');

    if (filteredKeys.length === 0) {
      grid.innerHTML = `
        <div class="panel empty-filter-box">
          <p>${f.emptyMsg}</p>
          <button type="button" id="btn-empty-clear" class="btn btn-secondary">${f.clearBtn}</button>
        </div>
      `;
      const emptyBtn = document.getElementById('btn-empty-clear');
      if (emptyBtn && onClearFilters) emptyBtn.addEventListener('click', onClearFilters);
    } else {
      grid.innerHTML = filteredKeys.map((key) => {
        const s = dict.sims[key];
        const meta = SIM_META[key];
        const done = !!state.completedSims[key];
        const tried = !!state.triedSims[key];
        const statusCls = done ? 'pill-done' : (tried ? 'pill-progress' : '');
        const statusText = done ? dict.completedLabel : (tried ? dict.inProgressLabel : dict.notStartedLabel);

        return `
          <article class="panel sim-card">
            <div class="sim-card-top">
              <div class="sim-card-header">
                <div class="sim-icon-box sim-icon-${key}">${svgIcon(icons[key], 'icon-lg')}</div>
                <span class="pill ${statusCls}">${statusText}</span>
              </div>
              <h4 class="sim-card-title">${s.name}</h4>
              <div class="meta-badges">
                <span class="meta-badge">${dict.meta.subjects[meta.subject]}</span>
                <span class="meta-badge">${dict.meta.topics[meta.topic]}</span>
                <span class="meta-badge meta-badge-${meta.difficulty}">${dict.meta.difficulties[meta.difficulty]}</span>
              </div>
              <p class="sim-card-desc">${s.cardDesc}</p>
            </div>
            <button type="button" data-open-sim="${key}" class="btn btn-primary btn-full open-sim-btn">
              ${done ? dict.reviewLab : (tried ? dict.continueLab : dict.startLab)}
            </button>
          </article>
        `;
      }).join('');

      grid.querySelectorAll('.open-sim-btn').forEach((btn) => {
        btn.addEventListener('click', () => onOpenSim(btn.dataset.openSim));
      });
    }

    const onboard = document.getElementById('onboarding-strip');
    if (onboard) onboard.classList.toggle('hidden', !!state.onboardingDismissed);
    updateBadgeUI(state);
    renderTeacherModalText(state);
  }

  function renderProgressView(state, onOpenSim, onResetProgress) {
    const dict = getDict(state);
    const p = dict.progress;
    const { SIM_KEYS, SIM_META } = root.PhysicsLab;

    document.getElementById('ui-subtitle').textContent = dict.subtitle;
    document.getElementById('ui-teacher-btn').textContent = dict.teacherBtn;
    document.getElementById('ui-progress-back').textContent = dict.backBtn;
    document.getElementById('ui-progress-title').textContent = p.title;
    document.getElementById('ui-progress-subtitle').textContent = p.subtitle;
    document.getElementById('btn-reset-progress').textContent = p.resetBtn;

    const understoodCount = SIM_KEYS.filter((k) => !!state.completedSims[k]).length;
    const badgeCount = Object.values(state.badges).filter(Boolean).length;
    const pct = Math.round((understoodCount / SIM_KEYS.length) * 100);

    document.getElementById('progress-summary').innerHTML = `
      <div class="panel kpi-card">
        <p class="kpi-label">${p.masteredLabel}</p>
        <p class="kpi-value text-emerald tabular-nums">${understoodCount} / ${SIM_KEYS.length} (${pct}%)</p>
        <div class="progress-bar-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100" aria-label="${p.masteredLabel}">
          <div class="progress-bar-fill progress-fill-${pct}"></div>
        </div>
      </div>
      <div class="panel kpi-card">
        <p class="kpi-label">${p.badgesLabel}</p>
        <p class="kpi-value text-amber tabular-nums">${badgeCount} / 4</p>
      </div>
    `;

    const grid = document.getElementById('progress-cards');
    grid.innerHTML = SIM_KEYS.map((key) => {
      const s = dict.sims[key];
      const meta = SIM_META[key];
      const done = !!state.completedSims[key];
      const tried = !!state.triedSims[key];
      const best = state.bestScores[key] || 0;
      const statusCls = done ? 'pill-done' : (tried ? 'pill-progress' : '');
      const statusText = done ? dict.completedLabel : (tried ? dict.inProgressLabel : dict.notStartedLabel);

      return `
        <article class="panel progress-card">
          <div class="sim-card-top">
            <div class="sim-card-header">
              <h3 class="sim-card-title">${s.name}</h3>
              <span class="pill ${statusCls}">${statusText}</span>
            </div>
            <div class="meta-badges">
              <span class="meta-badge">${dict.meta.subjects[meta.subject]}</span>
              <span class="meta-badge">${dict.meta.topics[meta.topic]}</span>
              <span class="meta-badge meta-badge-${meta.difficulty}">${dict.meta.difficulties[meta.difficulty]}</span>
            </div>
            <p class="kpi-label">${p.bestScoreLabel}: <strong class="text-sky tabular-nums">${best}/3</strong></p>
            <p class="explain-formula">${done || tried ? s.formula : p.formulaLocked}</p>
          </div>
          <button type="button" data-open-sim="${key}" class="btn btn-primary btn-full progress-open-btn">
            ${done ? dict.reviewLab : (tried ? dict.continueLab : dict.startLab)}
          </button>
        </article>
      `;
    }).join('');

    grid.querySelectorAll('.progress-open-btn').forEach((btn) => {
      btn.addEventListener('click', () => onOpenSim(btn.dataset.openSim));
    });

    const resetBtn = document.getElementById('btn-reset-progress');
    resetBtn.onclick = () => {
      if (window.confirm(p.resetConfirm)) onResetProgress();
    };

    updateBadgeUI(state);
    renderTeacherModalText(state);
  }

  /* FIXED: Step 5 turns green (step-pill-done) with checkmark when state.step >= 6 */
  function renderStepBar(state) {
    const steps = getDict(state).steps;
    document.getElementById('step-bar').innerHTML = steps.map((label, idx) => {
      const n = idx + 1;
      const isDone = n < state.step;
      const isActive = n === state.step;
      const cls = isDone ? 'step-pill-done' : (isActive ? 'step-pill-active' : '');
      return `<span class="step-pill ${cls}" ${isActive ? 'aria-current="step"' : ''}>${isDone ? '✓ ' : ''}${label}</span>`;
    }).join('');
  }

  function renderStepsToTry(state) {
    const dict = getDict(state);
    const promptSet = getActivePromptSet(state);
    const steps = promptSet.stepsToTry || dict.sims[state.sim].stepsToTry || [];
    const checkedMap = state.checkedSteps[state.sim] || {};
    const list = document.getElementById('steps-to-try-list');
    document.getElementById('ui-steps-heading').textContent = dict.stepsHeading;

    list.innerHTML = steps.map((text, idx) => {
      const isChecked = !!checkedMap[idx];
      return `
        <li>
          <label class="step-check-item ${isChecked ? 'checked' : ''}">
            <input type="checkbox" data-step-idx="${idx}" ${isChecked ? 'checked' : ''} />
            <span><span class="step-num">${idx + 1}.</span>${text}</span>
          </label>
        </li>
      `;
    }).join('');

    list.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener('change', () => {
        const idx = cb.dataset.stepIdx;
        state.checkedSteps[state.sim] = state.checkedSteps[state.sim] || {};
        state.checkedSteps[state.sim][idx] = cb.checked;
        cb.closest('.step-check-item').classList.toggle('checked', cb.checked);
      });
    });
  }

  function renderModeControls(state) {
    const funBtn = document.getElementById('btn-fun-mode');
    const isFunActive = state.sim === 'pendulum' ? state.pendulumMode !== 'classic' : state.funMode;
    funBtn.classList.toggle('active', isFunActive);
    funBtn.setAttribute('aria-pressed', isFunActive ? 'true' : 'false');
    funBtn.textContent = isFunActive ? '✨ Fun Way: ON' : '✨ Fun Way';
    // Projectile has its own game-mode bar, so the single Fun Way toggle is only for Ohm's Law
    funBtn.classList.toggle('hidden', state.sim === 'projectile' || state.sim === 'pendulum');

    const projBar = document.getElementById('projectile-mode-bar');
    projBar.classList.toggle('hidden', state.sim !== 'projectile');
    projBar.querySelectorAll('.mode-tab').forEach((btn) => {
      const active = btn.dataset.jmode === state.projectileMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    renderArcadeToolbar(state);

    const pendBar = document.getElementById('pendulum-mode-bar');
    pendBar.classList.toggle('hidden', state.sim !== 'pendulum');
    pendBar.querySelectorAll('.mode-tab').forEach((btn) => {
      const active = btn.dataset.pmode === state.pendulumMode;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    const pauseBtn = document.getElementById('btn-pause-sim');
    const showPause = state.sim === 'pendulum' && state.pendulumMode !== 'classic';
    pauseBtn.classList.toggle('hidden', !showPause);
    pauseBtn.textContent = state.paused ? '▶ Resume' : '⏸ Pause';

    const ohmBar = document.getElementById('ohm-mode-bar');
    if (ohmBar) {
      ohmBar.classList.toggle('hidden', state.sim !== 'ohm');
      ohmBar.querySelectorAll('.mode-tab[data-omode]').forEach((btn) => {
        const active = btn.dataset.omode === (state.ohmMode || 'classic');
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    const ohmLvlBar = document.getElementById('ohm-level-toolbar');
    if (ohmLvlBar) {
      const showOhmLvls = state.sim === 'ohm' && (state.ohmMode === 'fuse' || state.ohmMode === 'robot');
      ohmLvlBar.classList.toggle('hidden', !showOhmLvls);
      if (showOhmLvls && root.PhysicsLab.Sims && root.PhysicsLab.Sims.ohm) {
        const lvls = state.ohmMode === 'fuse' ? root.PhysicsLab.Sims.ohm.FUSE_LEVELS : root.PhysicsLab.Sims.ohm.ROBOT_LEVELS;
        const cur = state.ohmLevel || 0;
        ohmLvlBar.innerHTML = lvls.map((L, idx) => `
          <button type="button" data-ohm-level="${idx}" class="level-chip ${idx === cur ? 'active' : ''}" aria-pressed="${idx === cur}">
            L${idx + 1} · ${L.name}
          </button>
        `).join('');
      }
    }

    const foucaultBar = document.getElementById('foucault-toolbar');
    const isFoucault = state.sim === 'pendulum' && state.pendulumMode === 'foucault';
    foucaultBar.classList.toggle('hidden', !isFoucault);
    if (isFoucault) {
      const fp = state.params.foucault;
      foucaultBar.querySelectorAll('.preset-btn[data-lat]').forEach((btn) => {
        const lat = parseFloat(btn.dataset.lat);
        btn.classList.toggle('active', Math.abs(fp.latitude - lat) < 0.5);
      });
      const tdBtn = document.getElementById('btn-foucault-topdown');
      tdBtn.classList.toggle('active', !!fp.topDown);
      tdBtn.setAttribute('aria-pressed', fp.topDown ? 'true' : 'false');

      const cmpBtn = document.getElementById('btn-foucault-compare');
      cmpBtn.classList.toggle('active', !!fp.compareMode);
      cmpBtn.setAttribute('aria-pressed', fp.compareMode ? 'true' : 'false');
    }
  }

  function renderLabStaticText(state) {
    const dict = getDict(state);
    const s = dict.sims[state.sim];
    const promptSet = getActivePromptSet(state);

    document.getElementById('ui-subtitle').textContent = dict.subtitle;
    document.getElementById('ui-teacher-btn').textContent = dict.teacherBtn;
    document.getElementById('ui-back-btn').textContent = dict.backBtn;
    document.getElementById('ui-goal-tag').textContent = dict.goalTag;
    document.getElementById('ui-predict-heading').textContent = dict.predictHeading;
    document.getElementById('ui-controls-heading').textContent = dict.controlsHeading;
    document.getElementById('ui-run-btn').textContent = dict.runBtn;
    document.getElementById('ui-reset-btn').textContent = dict.resetBtn;
    document.getElementById('ui-ghost-note').textContent = dict.ghostNote;
    document.getElementById('ui-canvas-title').textContent = dict.canvasTitle;

    let graphSub = dict.graphs[state.sim].title;
    if (state.sim === 'pendulum' && state.pendulumMode === 'grandfather') graphSub = 'Angle θ vs. Time (Live Wave)';
    if (state.sim === 'pendulum' && state.pendulumMode === 'foucault') graphSub = 'Precession Rate ω vs. Latitude';
    if (getArcadeMode(state)) graphSub = 'Position vs. Time (x steady, y curved)';
    document.getElementById('ui-graph-title').textContent = `${dict.graphTitle} — ${graphSub}`;

    document.getElementById('ui-legend-ghost').textContent = dict.legendGhost;
    document.getElementById('ui-legend-real').textContent = dict.legendReal;
    document.getElementById('ui-quiz-heading').textContent = dict.quizHeading;
    document.getElementById('ui-hint-btn').textContent = `${dict.hintLabel} (${state.hintLevel}/3)`;
    document.getElementById('btn-hint').setAttribute('aria-expanded', state.hintLevel > 0 ? 'true' : 'false');

    document.getElementById('sim-title').textContent = promptSet.title || s.name;
    let goalText = promptSet.goal || s.goal;
    if (state.sim === 'projectile' && state.funMode) {
      goalText = 'Fun Way: Aim the slingshot to knock down the target fort placed at the exact maximum range!';
    } else if (state.sim === 'ohm' && state.ohmMode === 'fuse') {
      const lvl = root.PhysicsLab.Sims.ohm.FUSE_LEVELS[state.ohmLevel || 0];
      goalText = lvl ? lvl.brief : goalText;
    } else if (state.sim === 'ohm' && state.ohmMode === 'robot') {
      const lvl = root.PhysicsLab.Sims.ohm.ROBOT_LEVELS[state.ohmLevel || 0];
      goalText = lvl ? lvl.brief : goalText;
    } else if (state.sim === 'ohm' && (state.ohmMode === 'stage' || state.funMode)) {
      goalText = 'Fun Way: Tune the rheostat and battery to hit 0.60 A and light up the Neon Concert Stage without overloading it!';
    }
    document.getElementById('sim-goal').textContent = goalText;
    document.getElementById('predict-prompt').textContent = promptSet.predictPrompt || s.predictPrompt;
    document.getElementById('ui-drag-hint').textContent = promptSet.dragHint || s.dragHint;

    const hintBox = document.getElementById('hint-box');
    if (state.hintLevel > 0) {
      hintBox.textContent = s.hints[state.hintLevel - 1];
      hintBox.classList.remove('hidden');
    } else {
      hintBox.classList.add('hidden');
    }

    document.querySelectorAll('.sim-nav-btn').forEach((btn) => {
      const k = btn.dataset.sim;
      btn.textContent = dict.sims[k].name;
      btn.classList.toggle('active', k === state.sim);
      btn.setAttribute('aria-pressed', k === state.sim ? 'true' : 'false');
    });

    renderModeControls(state);
    renderStepsToTry(state);
    updateBadgeUI(state);
    renderTeacherModalText(state);
  }

  function renderPredictOptions(state, onSelectPrediction) {
    const dict = getDict(state);
    const promptSet = getActivePromptSet(state);
    const box = document.getElementById('predict-options');
    box.innerHTML = promptSet.options.map((opt) => {
      const active = state.selectedPrediction === opt.id;
      return `
        <button type="button" data-pred="${opt.id}" aria-pressed="${active}" class="pred-opt ${active ? 'selected' : ''}">
          ${opt.label}
        </button>
      `;
    }).join('');

    document.getElementById('predict-status').textContent = state.selectedPrediction
      ? dict.predictLocked
      : dict.predictRequired;

    box.querySelectorAll('.pred-opt').forEach((btn) => {
      btn.addEventListener('click', () => onSelectPrediction(btn.dataset.pred));
    });
  }

  function renderControls(state, onParamChange) {
    const dict = getDict(state);
    const cfgKey = getControlsKey(state);
    const cfgs = root.PhysicsLab.CONTROLS_CFG[cfgKey];
    const p = state.params[cfgKey];
    const labels = {
      ...dict.controls,
      latitude: 'Latitude (φ)',
      simSpeed: 'Simulated Day Speed'
    };
    const box = document.getElementById('sim-controls');

    box.innerHTML = cfgs.map((c) => `
      <div class="control-row">
        <div class="control-label-row">
          <label for="slider-${c.id}" class="control-label">${labels[c.id]}</label>
          <span id="readout-${c.id}" class="control-value tabular-nums">${p[c.id]} ${c.unit}</span>
        </div>
        <input id="slider-${c.id}" type="range" min="${c.min}" max="${c.max}" step="${c.step}" value="${p[c.id]}" aria-valuetext="${p[c.id]} ${c.unit}" />
      </div>
    `).join('');

    cfgs.forEach((c) => {
      document.getElementById(`slider-${c.id}`).addEventListener('input', (e) => {
        const val = parseFloat(e.target.value);
        state.params[cfgKey][c.id] = val;
        e.target.setAttribute('aria-valuetext', `${val} ${c.unit}`);
        document.getElementById(`readout-${c.id}`).textContent = `${val} ${c.unit}`;
        onParamChange();
      });
    });
  }

  function syncControlInputs(state) {
    const cfgKey = getControlsKey(state);
    const cfgs = root.PhysicsLab.CONTROLS_CFG[cfgKey];
    const p = state.params[cfgKey];
    cfgs.forEach((c) => {
      const slider = document.getElementById(`slider-${c.id}`);
      const readout = document.getElementById(`readout-${c.id}`);
      if (slider) {
        slider.value = p[c.id];
        slider.setAttribute('aria-valuetext', `${p[c.id]} ${c.unit}`);
      }
      if (readout) readout.textContent = `${p[c.id]} ${c.unit}`;
    });
  }

  function renderKPIs(state) {
    const dict = getDict(state);
    const reveal = state.hasRun;
    const masked = dict.kpiHidden;
    const kpiContainer = document.getElementById('sim-kpis');

    if (state.sim === 'pendulum' && state.pendulumMode === 'grandfather') {
      const res = root.PhysicsLab.Sims.pendulum.compute(state.params.pendulum, state.animT, state.hasRun && !state.dragging);
      kpiContainer.className = 'extended-kpi-grid';
      const items = [
        { label: 'Length (L)', val: `${res.length.toFixed(1)} m`, color: 'text-sky' },
        { label: 'Angle (θ)', val: `${res.angleDeg.toFixed(1)}°`, color: 'text-amber' },
        { label: 'Period (T)', val: reveal ? `${res.period.toFixed(2)} s` : masked, color: 'text-sky' },
        { label: 'Oscillations', val: `${res.oscillations}`, color: 'text-emerald' },
        { label: 'Elapsed', val: `${res.elapsed.toFixed(1)} s`, color: 'text-indigo' },
        { label: 'Speed (v)', val: `${res.speed.toFixed(2)} m/s`, color: 'text-sky' },
        { label: 'KE / PE', val: `${res.ke.toFixed(2)} / ${res.pe.toFixed(2)} J`, color: 'text-amber' }
      ];
      kpiContainer.innerHTML = items.map((k) => `
        <div class="panel kpi-card">
          <p class="kpi-label">${k.label}</p>
          <p class="kpi-value tabular-nums ${k.color}">${k.val}</p>
        </div>
      `).join('');
      return;
    }

    if (state.sim === 'pendulum' && state.pendulumMode === 'foucault') {
      if (!state.params.foucault && root.PhysicsLab.State) {
        state.params.foucault = root.PhysicsLab.State.getDefaultParams('foucault');
      }
      const foucMod = root.PhysicsLab.Sims && root.PhysicsLab.Sims.foucault;
      const res = foucMod
        ? foucMod.compute(state.params.foucault)
        : { latitude: 22.6, precessionRate: 5.78, simHours: 0, precessionAngle: 0, fullTurnHours: 62.3 };
      kpiContainer.className = 'extended-kpi-grid';
      const fullTurn = Number.isFinite(res.fullTurnHours) ? `${res.fullTurnHours} hr` : 'Never (0°)';
      const items = [
        { label: 'Latitude', val: `${res.latitude}°`, color: 'text-sky' },
        { label: 'Precession ω', val: reveal ? `${res.precessionRate}°/hr` : masked, color: 'text-amber' },
        { label: 'Sim Time', val: `${res.simHours.toFixed(1)} hr`, color: 'text-indigo' },
        { label: 'Floor Shift', val: `${res.precessionAngle}°`, color: 'text-emerald' },
        { label: '360° Cycle', val: reveal ? fullTurn : masked, color: 'text-sky' }
      ];
      kpiContainer.innerHTML = items.map((k) => `
        <div class="panel kpi-card">
          <p class="kpi-label">${k.label}</p>
          <p class="kpi-value tabular-nums ${k.color}">${k.val}</p>
        </div>
      `).join('');
      return;
    }

    if (getArcadeMode(state)) {
      kpiContainer.className = 'extended-kpi-grid';
      kpiContainer.innerHTML = root.PhysicsLab.Sims.arcade.kpis(state, masked).map((k) => `
        <div class="panel kpi-card">
          <p class="kpi-label">${k.label}</p>
          <p class="kpi-value tabular-nums ${k.color}">${k.val}</p>
        </div>
      `).join('');
      return;
    }

    kpiContainer.className = 'kpi-grid';
    const simMod = root.PhysicsLab.Sims[state.sim];
    const res = simMod.compute(state.params[state.sim]);
    let items = [];
    if (state.sim === 'projectile') {
      items = [
        { label: dict.kpis.range, val: reveal ? `${res.range.toFixed(1)} m` : masked, color: 'text-sky' },
        { label: dict.kpis.maxH, val: reveal ? `${res.maxH.toFixed(1)} m` : masked, color: 'text-indigo' },
        { label: dict.kpis.flightTime, val: reveal ? `${res.flightTime.toFixed(2)} s` : masked, color: 'text-emerald' }
      ];
    } else if (state.sim === 'ohm') {
      items = [
        { label: dict.kpis.current, val: reveal ? `${res.current.toFixed(2)} A` : masked, color: 'text-sky' },
        { label: dict.kpis.power, val: reveal ? `${res.power.toFixed(1)} W` : masked, color: 'text-amber' },
        { label: dict.kpis.resistance, val: `${res.resistance} Ω`, color: 'text-indigo' }
      ];
    } else {
      items = [
        { label: dict.kpis.period, val: reveal ? `${res.period.toFixed(2)} s` : masked, color: 'text-sky' },
        { label: dict.kpis.freq, val: reveal ? `${res.freq.toFixed(2)} Hz` : masked, color: 'text-emerald' },
        { label: dict.kpis.mass, val: `${res.mass} kg`, color: 'text-amber' }
      ];
    }

    kpiContainer.innerHTML = items.map((k) => `
      <div class="panel kpi-card">
        <p class="kpi-label">${k.label}</p>
        <p class="kpi-value tabular-nums ${k.color}">${k.val}</p>
      </div>
    `).join('');
  }

  function renderExplanation(state) {
    const card = document.getElementById('explain-card');
    if (!state.hasRun) {
      card.classList.add('hidden');
      return;
    }
    const dict = getDict(state);
    const promptSet = getActivePromptSet(state);
    const chosen = promptSet.options.find((o) => o.id === state.selectedPrediction) || promptSet.options[0];

    card.classList.remove('hidden', 'explain-correct', 'explain-bust');
    card.classList.add(chosen.correct ? 'explain-correct' : 'explain-bust');

    const badge = document.getElementById('explain-badge');
    badge.textContent = chosen.correct ? dict.explainCorrectBadge : dict.explainBustBadge;
    badge.className = chosen.correct
      ? 'explain-badge explain-badge-correct'
      : 'explain-badge explain-badge-bust';

    document.getElementById('explain-title').textContent = chosen.correct
      ? dict.explainCorrectTitle
      : dict.explainBustTitle;
    document.getElementById('explain-body').textContent = chosen.msg;
    document.getElementById('explain-formula').textContent = promptSet.formula;

    if (!chosen.correct && !state.badges.mythBuster) {
      state.badges.mythBuster = true;
      root.PhysicsLab.State.saveProgress(state);
      updateBadgeUI(state);
    }
  }

  function renderQuiz(state, onAnswerQuiz) {
    const card = document.getElementById('quiz-card');
    if (!state.hasRun) {
      card.classList.add('hidden');
      return;
    }
    card.classList.remove('hidden');
    const langQuizzes = root.PhysicsLab.QUIZZES[state.lang] || root.PhysicsLab.QUIZZES.en;
    const qs = langQuizzes[state.sim];
    const box = document.getElementById('quiz-container');
    let score = 0;

    box.innerHTML = qs.map((item, qi) => {
      const picked = state.quizAnswers[qi];
      if (picked === item.ans) score += 1;
      return `
        <div class="quiz-item">
          <p class="quiz-q">${qi + 1}. ${item.q}</p>
          <div class="quiz-opts">
            ${item.opts.map((o, oi) => {
              let cls = '';
              if (picked !== undefined) {
                if (oi === item.ans) cls = 'correct';
                else if (oi === picked) cls = 'wrong';
              }
              return `<button type="button" data-q="${qi}" data-o="${oi}" aria-pressed="${picked === oi}" class="quiz-opt ${cls}">${o}</button>`;
            }).join('')}
          </div>
        </div>
      `;
    }).join('');

    document.getElementById('quiz-score').textContent = `${score}/3`;

    box.querySelectorAll('.quiz-opt').forEach((btn) => {
      btn.addEventListener('click', () => {
        const qi = parseInt(btn.dataset.q, 10);
        const oi = parseInt(btn.dataset.o, 10);
        onAnswerQuiz(qi, oi);
      });
    });
  }

  /* Level picker + brief for Cricket Six / Tiffin Drop / Bin Shot */
  function renderArcadeToolbar(state) {
    const bar = document.getElementById('arcade-toolbar');
    if (!bar) return;
    const A = root.PhysicsLab.Sims && root.PhysicsLab.Sims.arcade;
    const m = A && getArcadeMode(state) ? A.toolbarModel(state) : null;
    bar.classList.toggle('hidden', !m);
    if (!m) { bar.innerHTML = ''; return; }
    const esc = root.PhysicsLab.Helpers.escapeHTML;
    bar.innerHTML = `
      <div class="arcade-row">
        <span class="arcade-title">Pick a level</span>
        ${m.levels.map((l) => `
          <button type="button" data-level="${l.idx}" aria-pressed="${l.active}"
            class="level-chip ${l.active ? 'active' : ''} ${l.stars ? 'cleared' : ''}"
            title="${esc(l.name)}${l.stars ? ' — cleared with ' + l.stars + ' star(s)' : ''}">${l.idx + 1}${l.stars ? ' ' + '★'.repeat(l.stars - 1) : ''}</button>
        `).join('')}
        <span class="arcade-stats">Attempts this level: <strong>${m.attempts}</strong></span>
      </div>
      <p class="arcade-brief">${esc(m.brief)}</p>
    `;
  }

  function getActiveSimModule(state) {
    if (state.sim === 'pendulum' && state.pendulumMode === 'foucault') {
      return root.PhysicsLab.Sims.foucault;
    }
    if (getArcadeMode(state)) return root.PhysicsLab.Sims.arcade;
    return root.PhysicsLab.Sims[state.sim];
  }

  function updateCanvasDescription(state) {
    const simMod = getActiveSimModule(state);
    const descEl = document.getElementById('canvas-description');
    const canvasEl = document.getElementById('lab-canvas');
    if (simMod && simMod.describe) {
      const text = simMod.describe(state);
      if (descEl && descEl.textContent !== text) descEl.textContent = text;
      if (canvasEl) canvasEl.setAttribute('aria-label', text);
    }
  }

  function drawCurrentSim(state) {
    try {
      const canvas = document.getElementById('lab-canvas');
      const stage = root.PhysicsLab.Helpers.setupCanvas(canvas);
      if (!stage) return;
      root.PhysicsLab.Helpers.drawLabGrid(stage.ctx, stage.w, stage.h);

      const promptSet = getActivePromptSet(state);
      const chosen = promptSet.options.find((o) => o.id === state.selectedPrediction);
      const simMod = getActiveSimModule(state);
      if (simMod && simMod.draw) {
        simMod.draw(stage.ctx, stage.w, stage.h, state, chosen);
      } else {
        stage.ctx.fillStyle = '#fde68a';
        stage.ctx.font = 'bold 13px Inter, system-ui, sans-serif';
        stage.ctx.textAlign = 'center';
        stage.ctx.fillText('Simulation module missing — ensure js/sims/foucault.js is loaded.', stage.w / 2, stage.h / 2);
      }
    } catch (e) {
      if (typeof console !== 'undefined' && console.error) console.error('PhysicsLab draw error:', e);
    }
  }

  function drawLiveGraph(state) {
    try {
      const graphCanvas = document.getElementById('lab-graph-canvas');
      const dict = getDict(state);
      if (graphCanvas && root.PhysicsLab.Graph) {
        root.PhysicsLab.Graph.draw(graphCanvas, state, dict);
        let label = dict.graphs[state.sim].title;
        if (state.sim === 'pendulum' && state.pendulumMode === 'grandfather') label = 'Grandfather Clock Angle vs Time wave';
        if (state.sim === 'pendulum' && state.pendulumMode === 'foucault') label = 'Foucault Precession Rate vs Latitude';
        if (getArcadeMode(state)) label = 'Horizontal distance and height against time';
        graphCanvas.setAttribute('aria-label', state.hasRun ? label : dict.graphLocked);
      }
    } catch (e) {}
  }

  root.PhysicsLab = root.PhysicsLab || {};
  root.PhysicsLab.UI = {
    getDict,
    getActiveSimModule,
    getArcadeMode,
    renderArcadeToolbar,
    updateLangButtons,
    updateBadgeUI,
    renderHome,
    renderProgressView,
    renderStepBar,
    renderStepsToTry,
    renderModeControls,
    renderLabStaticText,
    renderPredictOptions,
    renderControls,
    syncControlInputs,
    renderKPIs,
    renderExplanation,
    renderQuiz,
    updateCanvasDescription,
    drawCurrentSim,
    drawLiveGraph
  };
})(typeof window !== 'undefined' ? window : globalThis);
