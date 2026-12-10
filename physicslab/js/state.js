/* PhysicsLab — Application State & Schema-Validated Local-Only Persistence */
(function (root) {
  const STORAGE_KEY = 'physicslab_state';
  const ALLOWED_SIMS = ['projectile', 'ohm', 'pendulum'];
  const ALLOWED_BADGES = ['firstPred', 'mythBuster', 'quizAce', 'labMaster'];

  function getDefaultParams(simKey) {
    const cfgs = (root.PhysicsLab && root.PhysicsLab.CONTROLS_CFG) || {};
    const list = cfgs[simKey] || [];
    const out = {};
    list.forEach((c) => { out[c.id] = c.val; });
    if (simKey === 'ohm') out.switchClosed = true;
    if (simKey === 'pendulum') out.releaseAngle = 0.55;
    if (simKey === 'cricket' || simKey === 'chai' || simKey === 'bin') {
      // arcade game modes: level picker + per-level attempts/stars (session only, never persisted)
      out.level = 0;
      out.attempts = {};
      out.cleared = {};
      out.shot = null;
    }
    if (simKey === 'foucault') {
      out.latitude = 22.6;
      out.simSpeed = 30;
      out.simHours = 0;
      out.topDown = false;
      out.compareMode = false;
    }
    return out;
  }

  /* Strict schema filter: only anonymous booleans and bounded 0..3 scores are ever accepted */
  function sanitizeStoredData(raw) {
    const clean = {
      badges: { firstPred: false, mythBuster: false, quizAce: false, labMaster: false },
      completedSims: {},
      triedSims: {},
      bestScores: { projectile: 0, ohm: 0, pendulum: 0 },
      onboardingDismissed: false
    };
    if (!raw || typeof raw !== 'object') return clean;

    if (raw.badges && typeof raw.badges === 'object') {
      ALLOWED_BADGES.forEach((k) => { clean.badges[k] = Boolean(raw.badges[k]); });
    }
    if (raw.completedSims && typeof raw.completedSims === 'object') {
      ALLOWED_SIMS.forEach((k) => { if (raw.completedSims[k]) clean.completedSims[k] = true; });
    }
    if (raw.triedSims && typeof raw.triedSims === 'object') {
      ALLOWED_SIMS.forEach((k) => { if (raw.triedSims[k]) clean.triedSims[k] = true; });
    }
    if (raw.bestScores && typeof raw.bestScores === 'object') {
      ALLOWED_SIMS.forEach((k) => {
        const n = Number(raw.bestScores[k]);
        clean.bestScores[k] = Number.isFinite(n) ? Math.max(0, Math.min(3, Math.round(n))) : 0;
      });
    }
    clean.onboardingDismissed = Boolean(raw.onboardingDismissed);
    return clean;
  }

  function createInitialState() {
    const state = {
      view: 'home', // 'home' | 'lab' | 'progress'
      lang: 'en',
      sim: 'projectile',
      funMode: false,
      pendulumMode: 'classic',
      ohmMode: 'classic',
      ohmLevel: 0, // 'classic' | 'grandfather' | 'foucault'
      projectileMode: 'classic', // 'classic' | 'fort' | 'cricket' | 'chai' | 'bin'
      paused: false,
      step: 1,
      selectedPrediction: null,
      hasRun: false,
      hintLevel: 0,
      quizAnswers: {},
      checkedSteps: { projectile: {}, ohm: {}, pendulum: {} },
      filters: { subject: 'all', topic: 'all', difficulty: 'all' },
      params: {
        projectile: getDefaultParams('projectile'),
        ohm: getDefaultParams('ohm'),
        pendulum: getDefaultParams('pendulum'),
        foucault: getDefaultParams('foucault'),
        cricket: getDefaultParams('cricket'),
        chai: getDefaultParams('chai'),
        bin: getDefaultParams('bin')
      },
      badges: {
        firstPred: false,
        mythBuster: false,
        quizAce: false,
        labMaster: false
      },
      completedSims: {},
      triedSims: {},
      bestScores: { projectile: 0, ohm: 0, pendulum: 0 },
      onboardingDismissed: false,
      animFrame: null,
      animT: 0,
      dragging: null
    };

    try {
      if (typeof localStorage !== 'undefined') {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        const safe = sanitizeStoredData(parsed);
        state.badges = safe.badges;
        state.completedSims = safe.completedSims;
        state.triedSims = safe.triedSims;
        state.bestScores = safe.bestScores;
        state.onboardingDismissed = safe.onboardingDismissed;
      }
    } catch (e) {}
    return state;
  }

  function saveProgress(state) {
    try {
      if (typeof localStorage === 'undefined') return;
      const safe = sanitizeStoredData({
        badges: state.badges,
        completedSims: state.completedSims,
        triedSims: state.triedSims,
        bestScores: state.bestScores,
        onboardingDismissed: state.onboardingDismissed
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(safe));
    } catch (e) {}
  }

  function resetAllProgress(state) {
    state.badges = { firstPred: false, mythBuster: false, quizAce: false, labMaster: false };
    state.completedSims = {};
    state.triedSims = {};
    state.bestScores = { projectile: 0, ohm: 0, pendulum: 0 };
    state.checkedSteps = { projectile: {}, ohm: {}, pendulum: {} };
    state.onboardingDismissed = false;
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(STORAGE_KEY);
      }
    } catch (e) {}
  }

  function resetSimParams(state, simKey) {
    state.params[simKey] = getDefaultParams(simKey);
    if (simKey === 'pendulum') {
      state.params.foucault = getDefaultParams('foucault');
    }
    if (simKey === 'projectile') {
      ['cricket', 'chai', 'bin'].forEach((k) => { state.params[k] = getDefaultParams(k); });
    }
  }

  root.PhysicsLab = root.PhysicsLab || {};
  root.PhysicsLab.State = {
    STORAGE_KEY,
    sanitizeStoredData,
    createInitialState,
    getDefaultParams,
    saveProgress,
    resetSimParams,
    resetAllProgress
  };
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = root.PhysicsLab.State;
  }
})(typeof window !== 'undefined' ? window : globalThis);
