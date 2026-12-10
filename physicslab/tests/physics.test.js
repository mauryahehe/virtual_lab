/* PhysicsLab — Automated Physics & Integrity Tests (Zero Dependencies)
 * Run with: node tests/physics.test.js
 */
const assert = require('assert');
const Projectile = require('../js/sims/projectile.js');
const Ohm = require('../js/sims/ohm.js');
const Pendulum = require('../js/sims/pendulum.js');
const Arcade = require('../js/sims/arcade.js');
const Helpers = require('../js/helpers.js');
const { I18N } = require('../data/translations.js');
const { SIM_KEYS, SIM_META, QUIZZES } = require('../data/quizzes.js');

let passed = 0;

function test(name, fn) {
  try {
    fn();
    passed += 1;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    console.error(`  FAIL  ${name}`);
    console.error(`        ${err.message}`);
    process.exitCode = 1;
  }
}

console.log('\nPhysicsLab Automated Test Suite\n');

// 1. Projectile Motion
test('Projectile: 45° maximizes horizontal range at 25 m/s on Earth', () => {
  const r30 = Projectile.compute({ angle: 30, speed: 25, gravity: 9.8 });
  const r45 = Projectile.compute({ angle: 45, speed: 25, gravity: 9.8 });
  const r60 = Projectile.compute({ angle: 60, speed: 25, gravity: 9.8 });
  assert.strictEqual(r45.range, 63.8);
  assert.strictEqual(r45.maxH, 15.9);
  assert.strictEqual(r45.flightTime, 3.61);
  assert.ok(r45.range > r30.range && r45.range > r60.range);
});

test('Projectile: complementary angles (30° and 60°) produce identical range', () => {
  const r30 = Projectile.compute({ angle: 30, speed: 25, gravity: 9.8 });
  const r60 = Projectile.compute({ angle: 60, speed: 25, gravity: 9.8 });
  assert.strictEqual(r30.range, r60.range);
  assert.ok(r60.flightTime > r30.flightTime);
});

test('Projectile: lower gravity (Mars 3.7 m/s²) increases range', () => {
  const earth = Projectile.compute({ angle: 45, speed: 25, gravity: 9.8 });
  const mars = Projectile.compute({ angle: 45, speed: 25, gravity: 3.7 });
  assert.ok(mars.range > earth.range * 2.5);
});

test('Projectile: handles NaN and zero/negative gravity safely', () => {
  const res = Projectile.compute({ angle: NaN, speed: undefined, gravity: -5 });
  assert.ok(Number.isFinite(res.range) && res.range > 0);
  assert.ok(Number.isFinite(res.flightTime) && res.flightTime > 0);
});

// 2. Ohm's Law
test("Ohm's Law: I = V / R and P = V * I at 12 V, 10 Ω", () => {
  const res = Ohm.compute({ voltage: 12, resistance: 10, switchClosed: true });
  assert.strictEqual(res.current, 1.2);
  assert.strictEqual(res.power, 14.4);
});

test("Ohm's Law: doubling resistance (10 Ω → 20 Ω) halves current", () => {
  const r10 = Ohm.compute({ voltage: 12, resistance: 10, switchClosed: true });
  const r20 = Ohm.compute({ voltage: 12, resistance: 20, switchClosed: true });
  assert.strictEqual(r20.current, r10.current / 2);
});

test("Ohm's Law: open switch produces 0 A and 0 W", () => {
  const res = Ohm.compute({ voltage: 12, resistance: 10, switchClosed: false });
  assert.strictEqual(res.current, 0);
  assert.strictEqual(res.power, 0);
});

test("Ohm's Law: zero/negative resistance does not divide by zero", () => {
  const res = Ohm.compute({ voltage: 12, resistance: 0, switchClosed: true });
  assert.ok(Number.isFinite(res.current) && res.resistance >= 1);
});

// 3. Simple Pendulum
test('Pendulum: T = 2π√(L/g) for L = 1.5 m on Earth', () => {
  const res = Pendulum.compute({ length: 1.5, mass: 1.0, gravity: 9.8 });
  assert.strictEqual(res.period, 2.46);
  assert.strictEqual(res.freq, 0.41);
});

test('Pendulum: period is strictly independent of bob mass (1 kg vs 5 kg)', () => {
  const light = Pendulum.compute({ length: 1.5, mass: 1.0, gravity: 9.8 });
  const heavy = Pendulum.compute({ length: 1.5, mass: 5.0, gravity: 9.8 });
  assert.strictEqual(light.period, heavy.period);
  assert.strictEqual(light.freq, heavy.freq);
});

test('Pendulum: 4× string length doubles the period', () => {
  const shortP = Pendulum.compute({ length: 0.5, mass: 1.0, gravity: 9.8 });
  const longP = Pendulum.compute({ length: 2.0, mass: 1.0, gravity: 9.8 });
  assert.ok(Math.abs(longP.period - shortP.period * 2) < 0.03);
});

test('Pendulum: handles NaN and invalid length/gravity safely', () => {
  const res = Pendulum.compute({ length: -1, mass: NaN, gravity: 0 });
  assert.ok(Number.isFinite(res.period) && res.period > 0);
});

// 4. Helpers & Data Integrity
test('Helpers: clamp and snapToStep behave accurately', () => {
  assert.strictEqual(Helpers.clamp(120, 15, 80), 80);
  assert.strictEqual(Helpers.clamp(-5, 15, 80), 15);
  assert.strictEqual(Helpers.snapToStep(43.2, 5, 15, 80), 45);
  assert.strictEqual(Helpers.snapToStep(1.46, 0.1, 0.5, 3.0), 1.5);
});

test('Data integrity: EN / HI / BN translations, metadata, steps, and quizzes are complete', () => {
  ['en', 'hi', 'bn'].forEach((lang) => {
    SIM_KEYS.forEach((sim) => {
      assert.ok(SIM_META[sim], `Missing meta for ${sim}`);
      assert.ok(I18N[lang].sims[sim], `Missing sim dict for ${lang}.${sim}`);
      assert.strictEqual(I18N[lang].sims[sim].stepsToTry.length, 3, `Expected 3 stepsToTry for ${lang}.${sim}`);
      assert.ok(I18N[lang].graphs[sim], `Missing graph strings for ${lang}.${sim}`);
      assert.strictEqual(QUIZZES[lang][sim].length, 3, `Expected 3 quiz items for ${lang}.${sim}`);
    });
  });
});


// 7. Arcade game modes (Cricket Six, Tiffin Drop, Bin Shot)
const { CONTROLS_CFG } = require('../data/quizzes.js');

test('Arcade: slider limits in arcade.js match CONTROLS_CFG', () => {
  ['cricket', 'chai', 'bin'].forEach((mode) => {
    CONTROLS_CFG[mode].forEach((c) => {
      const lim = Arcade.LIMITS[mode][c.id];
      assert.ok(lim, `${mode}.${c.id} missing`);
      assert.deepStrictEqual([lim.min, lim.max, lim.step], [c.min, c.max, c.step], `${mode}.${c.id}`);
    });
  });
});

test('Tiffin Drop: fall time depends only on height, never on throw speed', () => {
  const slow = Arcade.simulate('chai', 1, 0, 4);
  const fast = Arcade.simulate('chai', 1, 0, 20);
  assert.strictEqual(slow.tFall, fast.tFall);
  assert.ok(Math.abs(slow.tFall - Math.sqrt((2 * 45) / 9.8)) < 0.01);
  assert.ok(fast.landX > slow.landX);
});

test('Tiffin Drop: speed = d / sqrt(2H/g) wins every level', () => {
  Arcade.SCENES.chai.levels.forEach((L, i) => {
    const v = Math.round((L.d / Math.sqrt((2 * L.H) / 9.8)) * 10) / 10;
    assert.strictEqual(Arcade.simulate('chai', i, 0, v).code, 'plate', `level ${i + 1}`);
  });
});

test('Cricket Six: a lofted ~44° shot beats a flat drive and a skyer at equal speed', () => {
  const far = (a) => Arcade.simulate('cricket', 0, a, 30).landX;
  assert.ok(far(44) > far(20) && far(44) > far(70));
  // bat is 1 m up, so the optimum is slightly under 45°
  let best = 0; let bestA = 0;
  for (let a = 10; a <= 70; a += 1) { if (far(a) > best) { best = far(a); bestA = a; } }
  assert.ok(bestA >= 42 && bestA <= 44, `best angle ${bestA}`);
});

test('Cricket Six: a flat drive at a deep fielder is caught, a lofted one clears him', () => {
  assert.strictEqual(Arcade.simulate('cricket', 1, 12, 36).code, 'caught');
  assert.strictEqual(Arcade.simulate('cricket', 1, 40, 34).code, 'six');
});

test('Bin Shot: flat throws can never go in, steep lobs get a wider landing window', () => {
  const win = (a) => {
    const v = Arcade.speedToHit(1.0, a, 4.0, 0.45);
    return Arcade.simulate('bin', 1, a, v).window;
  };
  assert.strictEqual(win(25), 0);
  assert.ok(win(65) > win(45) && win(45) > win(35));
});

test('Bin Shot: Sir (level 3) intercepts a flat throw but not a lob', () => {
  const flat = Arcade.simulate('bin', 2, 25, Arcade.speedToHit(1.0, 25, 5.5, 0.45));
  assert.strictEqual(flat.code, 'teacher');
  const v = Arcade.speedToHit(1.0, 65, 5.5, 0.45);
  assert.strictEqual(Arcade.simulate('bin', 2, 65, Math.round(v * 20) / 20).code, 'swish');
});

test('Arcade: every level of every mode can be won by some slider setting', () => {
  ['cricket', 'bin'].forEach((mode) => {
    const L = Arcade.LIMITS[mode];
    for (let lv = 0; lv < 3; lv += 1) {
      let ok = false;
      for (let a = L.angle.min; a <= L.angle.max && !ok; a += L.angle.step) {
        for (let v = L.speed.min; v <= L.speed.max + 1e-9 && !ok; v += L.speed.step) {
          if (Arcade.simulate(mode, lv, a, v).win) ok = true;
        }
      }
      assert.ok(ok, `${mode} level ${lv + 1} unwinnable`);
    }
  });
});

console.log(`\nTotal passed: ${passed}\n`);

// 5. Fun Way, Grandfather Clock & Foucault Pendulum
const Foucault = require('../js/sims/foucault.js');

test('Projectile Fun Way: 45° hits the max-range target fort while 30° misses', () => {
  const hit = Projectile.compute({ angle: 45, speed: 25, gravity: 9.8 });
  const miss = Projectile.compute({ angle: 30, speed: 25, gravity: 9.8 });
  assert.strictEqual(hit.hitTarget, true);
  assert.strictEqual(miss.hitTarget, false);
});

test('Grandfather Clock: mechanical energy (KE + PE) is conserved between release and bottom', () => {
  const params = { length: 1.5, mass: 2.0, gravity: 9.8, releaseAngle: 0.5 };
  const T = 2 * Math.PI * Math.sqrt(params.length / params.gravity);
  const atTop = Pendulum.compute(params, 0, true);
  const atBottom = Pendulum.compute(params, T / 4, true);
  assert.strictEqual(atTop.ke, 0);
  assert.ok(atTop.pe > 0);
  assert.ok(atBottom.ke > 0);
  assert.ok(Math.abs((atTop.ke + atTop.pe) - (atBottom.ke + atBottom.pe)) < 0.25);
});

test('Foucault Pendulum: Equator has 0°/hr precession; North Pole completes ~15.04°/hr (~23.9 hr/turn)', () => {
  const eq = Foucault.compute({ latitude: 0, simHours: 12 });
  const pole = Foucault.compute({ latitude: 90, simHours: 23.93447 });
  const kolkata = Foucault.compute({ latitude: 22.6, simHours: 10 });
  assert.strictEqual(eq.precessionRate, 0);
  assert.strictEqual(eq.fullTurnHours, Infinity);
  assert.ok(Math.abs(pole.precessionRate - 15.04) < 0.02);
  assert.ok(Math.abs(kolkata.precessionRate - 15.04107 * Math.sin((22.6 * Math.PI) / 180)) < 0.05);
});

test("Ohm's Law Fun Way: locks target at 0.60 A (12 V / 20 Ω) and rejects overload or open switch", () => {
  assert.strictEqual(Ohm.isFunTargetHit({ voltage: 12, resistance: 20, switchClosed: true }), true);
  assert.strictEqual(Ohm.isFunTargetHit({ voltage: 12, resistance: 10, switchClosed: true }), false);
  assert.strictEqual(Ohm.isFunTargetHit({ voltage: 12, resistance: 20, switchClosed: false }), false);
});

test('Grandfather Clock: description stays stable across animation frames (no screen shake)', () => {
  const s1 = { pendulumMode: 'grandfather', hasRun: true, paused: false, animT: 0.1, params: { pendulum: { length: 1.5, mass: 1, gravity: 9.8, releaseAngle: 0.55 } } };
  const s2 = { pendulumMode: 'grandfather', hasRun: true, paused: false, animT: 1.7, params: { pendulum: { length: 1.5, mass: 1, gravity: 9.8, releaseAngle: 0.55 } } };
  assert.strictEqual(Pendulum.describe(s1), Pendulum.describe(s2));
});

const StateMod = require('../js/state.js');
const FoucaultMod = require('../js/sims/foucault.js');

test('Security: escapeHTML neutralizes script injection and quotes', () => {
  const escaped = Helpers.escapeHTML('<script>alert("xss")</script>');
  assert.strictEqual(escaped.includes('<script>'), false);
  assert.strictEqual(escaped.includes('&lt;script&gt;'), true);
});

test('Security: sanitizeText strips angle brackets, control chars, and enforces max length', () => {
  const cleaned = Helpers.sanitizeText('  <b>Hello\u0000World</b>  ', 12);
  assert.strictEqual(cleaned.includes('<'), false);
  assert.strictEqual(cleaned.includes('>'), false);
  assert.ok(cleaned.length <= 12);
});

test('Security: validateSimKey enforces strict allowlist', () => {
  assert.strictEqual(Helpers.validateSimKey('ohm'), 'ohm');
  assert.strictEqual(Helpers.validateSimKey('javascript:alert(1)'), null);
});

test('Privacy: localStorage schema filter drops unknown keys/PII and clamps scores 0..3', () => {
  const clean = StateMod.sanitizeStoredData({
    studentEmail: 'drop@me',
    badges: { firstPred: true, evil: true },
    completedSims: { pendulum: true, hack: true },
    bestScores: { projectile: 99, ohm: -3, pendulum: 2 }
  });
  assert.strictEqual('studentEmail' in clean, false);
  assert.strictEqual('evil' in clean.badges, false);
  assert.strictEqual('hack' in clean.completedSims, false);
  assert.strictEqual(clean.bestScores.projectile, 3);
  assert.strictEqual(clean.bestScores.ohm, 0);
  assert.strictEqual(clean.bestScores.pendulum, 2);
});

test('Foucault Pendulum: Kolkata (22.6° N) and Southern Hemisphere (-45°) follow ω = Ω·sin(φ)', () => {
  const kol = FoucaultMod.compute({ latitude: 22.6, simHours: 10 });
  const sh = FoucaultMod.compute({ latitude: -45, simHours: 10 });
  assert.ok(Math.abs(kol.precessionRate - 5.78) < 0.1);
  assert.ok(sh.precessionRate < 0);
});

test("Ohm's Law Fuse Game: blows above maxI and wins inside safe zone", () => {
  const safe = Ohm.evaluateFuse({ voltage: 12, resistance: 15, switchClosed: true }, 0); // 0.80 A
  const blown = Ohm.evaluateFuse({ voltage: 12, resistance: 8, switchClosed: true }, 0); // 1.50 A > 1.00 A
  assert.strictEqual(safe.win, true);
  assert.strictEqual(blown.blown, true);
});

test("Ohm's Law Sleepy Robot Game: wakes at 12 W, snores when low, overheats when high", () => {
  const happy = Ohm.evaluateRobot({ voltage: 12, resistance: 12, switchClosed: true }, 0); // 12 W
  const sleepy = Ohm.evaluateRobot({ voltage: 6, resistance: 20, switchClosed: true }, 0); // 1.8 W
  const hot = Ohm.evaluateRobot({ voltage: 24, resistance: 10, switchClosed: true }, 0); // 57.6 W
  assert.strictEqual(happy.win, true);
  assert.strictEqual(sleepy.status, 'sleepy');
  assert.strictEqual(hot.status, 'overheat');
});
