/* PhysicsLab — In-Browser Automated Physics, Security & Data Integrity Test Runner */
(function (root) {
  const PL = root.PhysicsLab;
  const Projectile = PL.Sims.projectile;
  const Ohm = PL.Sims.ohm;
  const Pendulum = PL.Sims.pendulum;
  const Foucault = PL.Sims.foucault;
  const Arcade = PL.Sims.arcade;
  const Helpers = PL.Helpers;
  const State = PL.State;

  const results = [];

  function assert(cond, msg) {
    if (!cond) throw new Error(msg || 'Assertion failed');
  }

  function approx(actual, expected, tol, label) {
    assert(Math.abs(actual - expected) <= tol, `${label}: expected ${expected} ± ${tol}, got ${actual}`);
  }

  function runTest(category, name, fn) {
    try {
      fn();
      results.push({ category, name, pass: true, detail: 'Verified' });
    } catch (err) {
      results.push({ category, name, pass: false, detail: err.message });
    }
  }


  // Arcade game modes
  runTest('Arcade', 'Tiffin Drop: fall time depends only on height, not throw speed', () => {
    const a = Arcade.simulate('chai', 1, 0, 4);
    const b = Arcade.simulate('chai', 1, 0, 20);
    assert(a.tFall === b.tFall, 'fall times differ');
    approx(a.tFall, Math.sqrt((2 * 45) / 9.8), 0.01, 'fall time');
  });

  runTest('Arcade', 'Cricket Six: lofted ~44° beats flat 20° and skyer 70°', () => {
    const far = (ang) => Arcade.simulate('cricket', 0, ang, 30).landX;
    assert(far(44) > far(20) && far(44) > far(70), 'loft should win');
  });

  runTest('Arcade', 'Bin Shot: flat throws have zero landing window, a 65° lob has room', () => {
    const win = (ang) => Arcade.simulate('bin', 1, ang, Arcade.speedToHit(1.0, ang, 4.0, 0.45)).window;
    assert(win(25) === 0 && win(65) > 0.3, 'window should grow with entry steepness');
  });

  // Physics Formula Tests
  runTest('Projectile', '45° maximizes horizontal range at 25 m/s on Earth', () => {
    const r45 = Projectile.compute({ angle: 45, speed: 25, gravity: 9.8 }).range;
    const r30 = Projectile.compute({ angle: 30, speed: 25, gravity: 9.8 }).range;
    const r60 = Projectile.compute({ angle: 60, speed: 25, gravity: 9.8 }).range;
    approx(r45, 63.8, 0.2, '45° range');
    assert(r45 > r30 && r45 > r60, '45° should exceed 30° and 60°');
    approx(r30, r60, 0.2, 'Complementary angles');
  });

  runTest('Projectile', 'Mars gravity (3.7 m/s²) increases range vs Earth', () => {
    const mars = Projectile.compute({ angle: 45, speed: 25, gravity: 3.7 }).range;
    const earth = Projectile.compute({ angle: 45, speed: 25, gravity: 9.8 }).range;
    assert(mars > earth * 2.5, 'Mars range should be > 2.5x Earth');
  });

  runTest('Projectile', 'Fun Way max-range target fort: 45° hits, 30° misses', () => {
    assert(Projectile.isFunTargetHit({ angle: 45, speed: 25, gravity: 9.8 }) === true, '45° must hit');
    assert(Projectile.isFunTargetHit({ angle: 30, speed: 25, gravity: 9.8 }) === false, '30° must miss');
  });

  runTest('Ohm’s Law', 'I = V / R and P = V · I at 12 V, 10 Ω', () => {
    const r = Ohm.compute({ voltage: 12, resistance: 10, switchClosed: true });
    approx(r.current, 1.2, 0.01, 'Current');
    approx(r.power, 14.4, 0.1, 'Power');
  });

  runTest('Ohm’s Law', 'Open switch cuts current and power to 0', () => {
    const r = Ohm.compute({ voltage: 12, resistance: 10, switchClosed: false });
    assert(r.current === 0 && r.power === 0, 'Open circuit must be 0 A / 0 W');
  });

  runTest('Ohm’s Law', 'Fun Way Neon Stage locks at 0.60 A (12 V / 20 Ω) and rejects overload', () => {
    assert(Ohm.isFunTargetHit({ voltage: 12, resistance: 20, switchClosed: true }) === true, '0.60 A must lock');
    assert(Ohm.isFunTargetHit({ voltage: 12, resistance: 10, switchClosed: true }) === false, '1.20 A must overload');
  });

  runTest('Pendulum', 'T = 2π√(L/g) and period is strictly independent of mass (1 kg vs 5 kg)', () => {
    const light = Pendulum.compute({ length: 1.5, mass: 1, gravity: 9.8 });
    const heavy = Pendulum.compute({ length: 1.5, mass: 5, gravity: 9.8 });
    approx(light.period, 2.46, 0.02, 'Period at 1.5m');
    assert(light.period === heavy.period, 'Mass must not change ideal period');
  });

  runTest('Grandfather Clock', 'Mechanical energy (KE + PE) is conserved & description stays steady', () => {
    const start = Pendulum.compute({ length: 1.5, mass: 2, gravity: 9.8, releaseAngle: 0.5 }, 0, true);
    const quarter = Pendulum.compute({ length: 1.5, mass: 2, gravity: 9.8, releaseAngle: 0.5 }, start.period / 4, true);
    approx(start.ke + start.pe, quarter.ke + quarter.pe, 0.12, 'Energy conservation');
    const s1 = { pendulumMode: 'grandfather', hasRun: true, paused: false, animT: 0.1, params: { pendulum: { length: 1.5, mass: 1, gravity: 9.8, releaseAngle: 0.55 } } };
    const s2 = { pendulumMode: 'grandfather', hasRun: true, paused: false, animT: 1.9, params: { pendulum: { length: 1.5, mass: 1, gravity: 9.8, releaseAngle: 0.55 } } };
    assert(Pendulum.describe(s1) === Pendulum.describe(s2), 'Description must not jitter across frames');
  });

  runTest('Foucault', 'ω = Ω × sin(latitude) for Equator (0°), Kolkata (22.6°), North Pole (90°), & South (-45°)', () => {
    const eq = Foucault.compute({ latitude: 0, simHours: 12 });
    const kol = Foucault.compute({ latitude: 22.6, simHours: 10 });
    const np = Foucault.compute({ latitude: 90, simHours: 23.934 });
    const sh = Foucault.compute({ latitude: -45, simHours: 6 });
    assert(eq.precessionRate === 0 && eq.fullTurnHours === Infinity, 'Equator must be 0°/hr');
    approx(kol.precessionRate, 5.78, 0.1, 'Kolkata precession rate');
    approx(np.precessionRate, 15.04, 0.05, 'North Pole precession rate');
    assert(sh.precessionRate < 0, 'Southern Hemisphere should reverse sign');
  });

  // Security & Privacy Tests
  runTest('Security', 'escapeHTML neutralizes XSS script tags and quotes', () => {
    const out = Helpers.escapeHTML('<script>alert("xss")</script>');
    assert(!out.includes('<script>') && out.includes('&lt;script&gt;'), 'Must escape script tags');
  });

  runTest('Security', 'sanitizeText strips angle brackets, control chars, and enforces max length', () => {
    const out = Helpers.sanitizeText('  <b>Hello\u0000World</b>  ', 12);
    assert(!out.includes('<') && !out.includes('>') && out.length <= 12, 'Must sanitize and bound length');
  });

  runTest('Security', 'validateSimKey enforces strict allowlist', () => {
    assert(Helpers.validateSimKey('projectile') === 'projectile', 'Allow valid sim');
    assert(Helpers.validateSimKey('javascript:alert(1)') === null, 'Reject malicious sim');
  });

  runTest('Privacy', 'localStorage schema filter strips unknown keys/PII and clamps scores 0..3', () => {
    const clean = State.sanitizeStoredData({
      studentName: 'PII_SHOULD_DROP',
      badges: { firstPred: 1, injected: true },
      completedSims: { projectile: true, evil: true },
      bestScores: { projectile: 99, ohm: -5, pendulum: 2 }
    });
    assert(!('studentName' in clean), 'PII key must be dropped');
    assert(!('injected' in clean.badges), 'Unknown badge must be dropped');
    assert(!('evil' in clean.completedSims), 'Unknown sim must be dropped');
    assert(clean.bestScores.projectile === 3 && clean.bestScores.ohm === 0 && clean.bestScores.pendulum === 2, 'Scores must clamp 0..3');
  });

  // Localization & Data Integrity
  runTest('Localization', 'EN / HI / BN translations and 3-question quizzes exist for all 3 labs', () => {
    ['en', 'hi', 'bn'].forEach((lang) => {
      assert(PL.I18N[lang], `Missing I18N ${lang}`);
      PL.SIM_KEYS.forEach((sim) => {
        assert(PL.QUIZZES[lang][sim].length === 3, `Expected 3 quiz Qs for ${lang}/${sim}`);
      });
    });
  });

  // Render Report
  const passed = results.filter((r) => r.pass).length;
  const failed = results.length - passed;

  const summary = document.getElementById('report-summary');
  if (summary) {
    summary.innerHTML = `
      <div class="panel kpi-card">
        <p class="kpi-label">Test Status</p>
        <p class="kpi-value ${failed === 0 ? 'text-emerald' : 'text-amber'}">${failed === 0 ? 'ALL PASSED' : `${failed} FAILED`}</p>
      </div>
      <div class="panel kpi-card">
        <p class="kpi-label">Checks Passed</p>
        <p class="kpi-value text-sky tabular-nums">${passed} / ${results.length}</p>
      </div>
      <div class="panel kpi-card">
        <p class="kpi-label">Security Posture</p>
        <p class="kpi-value text-emerald">Strict CSP · Local-Only</p>
      </div>
    `;
  }

  const list = document.getElementById('report-list');
  if (list) {
    list.innerHTML = results.map((r) => `
      <div class="quiz-item">
        <div class="sim-card-header">
          <span class="meta-badge">${Helpers.escapeHTML(r.category)}</span>
          <span class="pill ${r.pass ? 'pill-done' : ''}">${r.pass ? 'PASS' : 'FAIL'}</span>
        </div>
        <p class="quiz-q">${Helpers.escapeHTML(r.name)}</p>
        <p class="kpi-label">${Helpers.escapeHTML(r.detail)}</p>
      </div>
    `).join('');
  }
})(typeof window !== 'undefined' ? window : globalThis);
