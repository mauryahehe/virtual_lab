/* PhysicsLab — Projectile "Arcade" modes: Cricket Six, Tiffin Drop, Bin Shot.
 * Same physics as the classic lab (no air drag) but with launch height, obstacles, levels and a score.
 * Pure-physics functions (simulate / speedToHit) are exported for unit tests; draw code is canvas-only. */
(function (root) {
  'use strict';

  const G = 9.8;
  const MODES = ['cricket', 'chai', 'bin'];

  /* Slider limits — must match CONTROLS_CFG in data/quizzes.js (a unit test checks this). */
  const LIMITS = {
    cricket: { angle: { min: 10, max: 70, step: 1 }, speed: { min: 20, max: 36, step: 1 } },
    chai: { speed: { min: 2, max: 25, step: 0.1 } },
    bin: { angle: { min: 15, max: 80, step: 1 }, speed: { min: 3, max: 11, step: 0.05 } }
  };

  const SCENES = {
    cricket: {
      y0: 1.0,
      levels: [
        { name: 'Net practice', rope: 60, fielder: null, brief: 'No fielders. Just clear the rope at 60 m.' },
        { name: 'Deep fielder', rope: 80, fielder: { x: 42, reach: 3.2 }, brief: 'A fielder at 42 m can jump and reach 3.2 m. Clear him AND the 80 m rope.' },
        { name: 'Last ball', rope: 100, fielder: { x: 65, reach: 3.6 }, brief: 'Rope at 100 m, long-on waiting at 65 m. Max swing speed is 36 m/s. Find the sweet-spot angle.' }
      ]
    },
    chai: {
      tol: 1.5,
      levels: [
        { name: '1st floor', H: 20, d: 18, brief: 'Balcony is 20 m up. Rahul stands 18 m from the wall holding a plate.' },
        { name: 'Terrace', H: 45, d: 36, brief: 'Terrace is 45 m up. Rahul is 36 m away. Taller building = longer fall.' },
        { name: 'Sky tower', H: 80, d: 70, brief: '80 m up! Rahul is 70 m away. Hint: first find the fall time.' }
      ]
    },
    bin: {
      y0: 1.0, binH: 0.45, half: 0.3,
      levels: [
        { name: 'Front row', d: 2.5, teacher: null, brief: 'Bin is 2.5 m away. Easy… or is it?' },
        { name: 'Back bench', d: 4.0, teacher: null, brief: 'Bin is 4 m away. Think about HOW the ball enters the bin.' },
        { name: 'Sir is watching', d: 5.5, teacher: { x: 2.7, h: 1.9, w: 0.5 }, brief: 'Sir stands in the middle (1.9 m tall). Go over his head without him noticing.' }
      ]
    }
  };

  /* ------------------------------------------------------------------ physics */
  function num(v, f) { const n = Number(v); return Number.isFinite(n) ? n : f; }
  function clampTo(mode, key, v) {
    const L = LIMITS[mode][key];
    return Math.min(L.max, Math.max(L.min, num(v, L.min)));
  }

  function flight(y0, speed, angleDeg) {
    const rad = (angleDeg * Math.PI) / 180;
    const vx = speed * Math.cos(rad);
    const vy = speed * Math.sin(rad);
    const tLand = (vy + Math.sqrt(vy * vy + 2 * G * y0)) / G;
    return { vx, vy, tLand, maxH: y0 + (vy > 0 ? (vy * vy) / (2 * G) : 0), landX: vx * tLand };
  }
  function heightAtX(f, y0, x) {
    const t = x / f.vx;
    return y0 + f.vy * t - 0.5 * G * t * t;
  }
  function samplePath(y0, vx, vy, tEnd, n) {
    const pts = [];
    for (let i = 0; i <= n; i += 1) {
      const t = (tEnd * i) / n;
      pts.push({ t, x: vx * t, y: Math.max(0, y0 + vy * t - 0.5 * G * t * t) });
    }
    return pts;
  }
  const r1 = (v) => +v.toFixed(1);
  const r2 = (v) => +v.toFixed(2);

  function simCricket(levelIdx, angle, speed) {
    const sc = SCENES.cricket;
    const L = sc.levels[levelIdx];
    const f = flight(sc.y0, speed, angle);
    let code;
    let text;
    let tEnd = f.tLand;
    const land = r1(f.landX);

    if (L.fielder && f.landX >= L.fielder.x) {
      const yf = heightAtX(f, sc.y0, L.fielder.x);
      if (yf <= L.fielder.reach) {
        code = 'caught';
        tEnd = L.fielder.x / f.vx;
        text = `Caught! At ${L.fielder.x} m the ball was only ${r1(yf)} m high and the fielder reaches ${L.fielder.reach} m. Loft it higher!`;
      }
    }
    if (!code) {
      if (f.landX >= L.rope) {
        code = 'six';
        text = `SIX! It landed ${land} m away — ${r1(f.landX - L.rope)} m beyond the rope.`;
      } else if (L.fielder ? f.landX < L.fielder.x : f.landX < 30) {
        code = 'short';
        text = `Mistimed. It landed only ${land} m away — nowhere near the rope at ${L.rope} m.`;
      } else {
        code = 'four';
        text = `Just a FOUR. It landed ${land} m away, ${r1(L.rope - f.landX)} m short of the rope.`;
      }
    }
    return {
      mode: 'cricket', level: levelIdx, angle, speed, code, text, win: code === 'six',
      label: { six: 'SIX!', caught: 'CAUGHT', four: 'FOUR', short: 'MISTIMED' }[code],
      pts: samplePath(sc.y0, f.vx, f.vy, tEnd, 90), tTotal: tEnd, landX: land, maxH: r1(f.maxH),
      airTime: r2(tEnd), vx: f.vx, vy: f.vy, y0: sc.y0
    };
  }

  function simBin(levelIdx, angle, speed) {
    const sc = SCENES.bin;
    const L = sc.levels[levelIdx];
    const f = flight(sc.y0, speed, angle);
    let code;
    let text;
    let tEnd = f.tLand;

    if (L.teacher) {
      const x0 = L.teacher.x - L.teacher.w / 2;
      const x1 = L.teacher.x + L.teacher.w / 2;
      if (f.landX >= x0) {
        for (let k = 0; k <= 6; k += 1) {
          const x = x0 + ((x1 - x0) * k) / 6;
          if (x > f.landX) break;
          const y = heightAtX(f, sc.y0, x);
          if (y <= L.teacher.h) {
            code = 'teacher';
            tEnd = x / f.vx;
            text = `Oops! The ball hit Sir (it was only ${r2(y)} m high at his position, he is ${L.teacher.h} m tall). Lob it higher!`;
            break;
          }
        }
      }
    }

    // where does the ball cross the bin's rim height, and how steeply?
    const dy = sc.y0 - sc.binH;
    const tc = (f.vy + Math.sqrt(f.vy * f.vy + 2 * G * dy)) / G;
    const xc = f.vx * tc;
    const vyc = f.vy - G * tc;
    const tanPhi = Math.abs(vyc) / f.vx; // steepness of the way down
    const slide = sc.binH / Math.max(0.01, tanPhi); // sideways drift while falling the bin's depth
    const lo = L.d - sc.half;
    const hi = L.d + sc.half - slide; // must still be inside the far wall when it reaches the bottom
    const window = r2(Math.max(0, hi - lo));
    const entry = r1((Math.atan(tanPhi) * 180) / Math.PI);

    if (!code) {
      if (xc >= lo && xc <= hi) {
        code = 'swish';
        text = `SWISH! It crossed the rim at ${r2(xc)} m, coming down at ${entry}° below horizontal. Landing window was only ${window} m wide.`;
      } else if (xc >= lo - 0.18 && xc <= hi + 0.18) {
        code = 'rim';
        text = xc > hi
          ? `Clank! It came in at only ${entry}° and hit the far wall. Steeper entry = bigger window.`
          : 'Clank! It clipped the near rim and bounced out. So close!';
      } else if (xc < L.d) {
        code = 'short';
        text = `Short! It reached the rim height at ${r2(xc)} m, the bin is at ${L.d} m.`;
      } else {
        code = 'long';
        text = `Too far! It crossed the rim height at ${r2(xc)} m, the bin is at ${L.d} m.`;
      }
    }
    return {
      mode: 'bin', level: levelIdx, angle, speed, code, text, win: code === 'swish',
      label: { swish: 'SWISH!', rim: 'RIM OUT', short: 'SHORT', long: 'TOO FAR', teacher: 'SIR CAUGHT IT' }[code],
      pts: samplePath(sc.y0, f.vx, f.vy, tEnd, 80), tTotal: tEnd, landX: r2(xc), maxH: r2(f.maxH),
      airTime: r2(tEnd), vx: f.vx, vy: f.vy, y0: sc.y0, entryAngle: entry, window
    };
  }

  function simChai(levelIdx, speed) {
    const sc = SCENES.chai;
    const L = sc.levels[levelIdx];
    const tFall = Math.sqrt((2 * L.H) / G);
    const land = speed * tFall;
    const diff = land - L.d;
    let code;
    let text;
    if (Math.abs(diff) <= sc.tol) {
      code = 'plate';
      text = `On the plate! The tiffin landed ${r1(land)} m from the wall (Rahul is at ${L.d} m).`;
    } else if (diff < 0) {
      code = 'short';
      text = `Splat, ${r1(-diff)} m short of Rahul. Throw a bit faster.`;
    } else {
      code = 'long';
      text = `Overshot by ${r1(diff)} m — Rahul's lunch is on the road. Throw a bit slower.`;
    }
    return {
      mode: 'chai', level: levelIdx, angle: 0, speed, code, text, win: code === 'plate',
      label: { plate: 'DELIVERED!', short: 'TOO SHORT', long: 'OVERSHOT' }[code],
      pts: samplePath(L.H, speed, 0, tFall, 70), tTotal: tFall, landX: r1(land), maxH: L.H,
      airTime: r2(tFall), vx: speed, vy: 0, y0: L.H, tFall: r2(tFall)
    };
  }

  function simulate(mode, levelIdx, angle, speed) {
    const lv = Math.max(0, Math.min(2, Math.floor(num(levelIdx, 0))));
    if (mode === 'cricket') return simCricket(lv, clampTo('cricket', 'angle', angle), clampTo('cricket', 'speed', speed));
    if (mode === 'bin') return simBin(lv, clampTo('bin', 'angle', angle), clampTo('bin', 'speed', speed));
    if (mode === 'chai') return simChai(lv, clampTo('chai', 'speed', speed));
    return null;
  }

  /* Speed a shot at `angleDeg` needs to pass exactly through (x, yTarget) — used to draw the "your guess" ghost. */
  function speedToHit(y0, angleDeg, x, yTarget) {
    const rad = (angleDeg * Math.PI) / 180;
    const c = Math.cos(rad);
    const denom = 2 * c * c * (y0 + x * Math.tan(rad) - yTarget);
    if (denom <= 0) return null;
    return Math.sqrt((G * x * x) / denom);
  }

  /* ------------------------------------------------------------------ state helpers */
  function isArcade(mode) { return MODES.indexOf(mode) !== -1; }
  function activeMode(state) { return state.sim === 'projectile' && isArcade(state.projectileMode) ? state.projectileMode : null; }
  function levelOf(state, mode) { return Math.max(0, Math.min(2, (state.params[mode] && state.params[mode].level) || 0)); }
  function getShot(state) {
    const m = activeMode(state);
    return m && state.params[m] ? state.params[m].shot : null;
  }
  function livePreview(state) {
    const m = activeMode(state);
    const p = state.params[m];
    return simulate(m, p.level, p.angle, p.speed);
  }

  /* Fire the shot: records attempt and stars. Returns the result so the app can toast it. */
  function fire(state) {
    const m = activeMode(state);
    const p = state.params[m];
    const res = simulate(m, p.level, p.angle, p.speed);
    p.attempts = p.attempts || {};
    p.cleared = p.cleared || {};
    p.attempts[p.level] = (p.attempts[p.level] || 0) + 1;
    res.attemptNo = p.attempts[p.level];
    if (res.win) {
      const n = p.attempts[p.level];
      const stars = n <= 1 ? 3 : (n <= 3 ? 2 : 1);
      p.cleared[p.level] = Math.max(p.cleared[p.level] || 0, stars);
      res.stars = stars;
    }
    p.shot = res;
    return res;
  }

  function toolbarModel(state) {
    const m = activeMode(state);
    if (!m) return null;
    const p = state.params[m];
    const lv = SCENES[m].levels;
    return {
      mode: m,
      level: p.level,
      title: TITLES[m],
      brief: lv[p.level].brief,
      attempts: (p.attempts && p.attempts[p.level]) || 0,
      levels: lv.map((l, i) => ({ idx: i, name: l.name, stars: (p.cleared && p.cleared[i]) || 0, active: i === p.level }))
    };
  }

  function setLevel(state, idx) {
    const m = activeMode(state);
    if (!m) return;
    state.params[m].level = Math.max(0, Math.min(2, idx));
    state.params[m].shot = null;
  }

  function kpis(state, masked) {
    const m = activeMode(state);
    const shot = getShot(state);
    const show = state.hasRun && shot;
    const v = (x) => (show ? x : masked);
    if (m === 'chai') {
      return [
        { label: 'Result', val: v(shot && shot.label), color: shot && shot.win ? 'text-emerald' : 'text-tomato' },
        { label: 'Landed at', val: v(shot && `${shot.landX} m`), color: 'text-sky' },
        { label: 'Fall time', val: v(shot && `${shot.tFall} s`), color: 'text-emerald' },
        { label: 'Drop height', val: `${SCENES.chai.levels[levelOf(state, 'chai')].H} m`, color: 'text-amber' }
      ];
    }
    if (m === 'bin') {
      return [
        { label: 'Result', val: v(shot && shot.label), color: shot && shot.win ? 'text-emerald' : 'text-tomato' },
        { label: 'Rim height at', val: v(shot && `${shot.landX} m`), color: 'text-sky' },
        { label: 'Peak height', val: v(shot && `${shot.maxH} m`), color: 'text-indigo' },
        { label: 'Entry angle', val: v(shot && `${shot.entryAngle}°`), color: 'text-amber' }
      ];
    }
    return [
      { label: 'Result', val: v(shot && shot.label), color: shot && shot.win ? 'text-emerald' : 'text-tomato' },
      { label: 'Landed at', val: v(shot && `${shot.landX} m`), color: 'text-sky' },
      { label: 'Peak height', val: v(shot && `${shot.maxH} m`), color: 'text-indigo' },
      { label: 'Air time', val: v(shot && `${shot.airTime} s`), color: 'text-emerald' }
    ];
  }

  /* ------------------------------------------------------------------ prompts (English; Hindi/Bengali fall back to this) */
  const TITLES = { cricket: 'Cricket Six — Clear the Rope', chai: 'Tiffin Drop — Balcony Delivery', bin: 'Bin Shot — Paper Ball Challenge' };

  const PROMPTS = {
    cricket: {
      title: TITLES.cricket,
      goal: 'Hit the ball over the boundary rope (and over the fielder!) for a SIX. You control bat angle and swing speed.',
      dragHint: 'Drag the yellow handle to set shot angle and power, then press Run to swing.',
      predictPrompt: 'Same swing speed every time. Which shot sends the ball the farthest?',
      options: [
        { id: 'flat', label: 'A flat drive (about 20°): fast and straight', correct: false, ghostAngle: 20, msg: 'A flat ball is fast but it hits the ground early. Range depends on BOTH how long you stay in the air and how fast you move sideways. Flat = lots of sideways speed, but very little air time.' },
        { id: 'loft', label: 'A lofted shot, a little under 45°', correct: true, ghostAngle: 44, msg: 'Yes! 45° balances sideways speed and air time. Because the bat meets the ball about 1 m above the ground, the best angle is slightly LESS than 45° (about 44° here). That is why proper sixes look like a lofted drive, not a skyer.' },
        { id: 'sky', label: 'A skyer (about 70°): highest means farthest', correct: false, ghostAngle: 70, msg: 'A skyer stays up for ages but barely moves forward, so the fielder is waiting under it. Height is not distance. Range = v²·sin(2θ)/g, and sin(2θ) is biggest at 45°.' }
      ],
      formula: 'R = v² · sin(2θ) / g    (bat height adds a little extra, so best θ is a bit under 45°)',
      stepsToTry: [
        'Lock your prediction, then hit level 1 at 45° and 30 m/s. Easy six!',
        'Go to level 2 and try a flat 12° drive. Watch the fielder catch it, then loft it.',
        'In level 3 find a pair of angle and speed that just clears 100 m. How wide is your angle window?'
      ]
    },
    chai: {
      title: TITLES.chai,
      goal: 'Throw the tiffin sideways from the balcony so it lands on Rahul\'s plate. A second tiffin is simply DROPPED at the same moment.',
      dragHint: 'Drag the yellow handle left or right to set the throw speed, then press Run.',
      predictPrompt: 'You THROW one tiffin sideways and DROP the other straight down at the same instant from the same balcony. Which one hits the ground first?',
      options: [
        { id: 'dropped', label: 'The dropped one: it only has to go down', correct: false, msg: 'Going sideways does not slow the fall. Gravity only pulls DOWN, so the thrown tiffin falls exactly as fast as the dropped one. They land at the same moment, just in different places.' },
        { id: 'thrown', label: 'The thrown one: it has more speed', correct: false, msg: 'Extra speed sideways does not make the fall faster. Falling is decided only by height and gravity. Both tiffins land together.' },
        { id: 'same', label: 'Both land at exactly the same time', correct: true, msg: 'Correct! Horizontal and vertical motion are independent. Fall time = √(2H/g) depends only on height. The throw speed only decides HOW FAR it travels while falling. That is why you aim by choosing speed after knowing the fall time.' }
      ],
      formula: 't = √(2H / g)    and    x = v · t   (v only stretches the distance, never the time)',
      stepsToTry: [
        'Run once and watch the faint lines joining the two tiffins at every tick. They stay perfectly level.',
        'Change the throw speed and check that the fall time in the card never changes.',
        'Level 3: calculate t = √(2·80/9.8) first, then speed = 70 / t.'
      ]
    },
    bin: {
      title: TITLES.bin,
      goal: 'Land the crumpled paper ball in the dustbin from your desk. Sir is watching, so the shot also has to look innocent.',
      dragHint: 'Drag the yellow handle to set angle and power, then press Run to throw.',
      predictPrompt: 'The bin is far away. You can reach it with a flat throw or a high lob. Which one gives the bin the biggest chance to catch the ball?',
      options: [
        { id: 'flat', label: 'A flat, fast throw (about 25°)', correct: false, ghostAngle: 25, msg: 'A flat ball arrives almost sideways, so it hits the far wall of the bin before it can drop in. Coming in at a shallow angle makes the bin look narrow.' },
        { id: 'lob', label: 'A high lob (about 65°)', correct: true, ghostAngle: 65, msg: 'Yes! A steep lob comes DOWN almost vertically, so the full opening of the bin is available. That is why basketball players shoot with arc. The steeper the entry, the bigger the landing window.' },
        { id: 'same', label: 'It makes no difference, only landing spot matters', correct: false, ghostAngle: 45, msg: 'The landing spot matters, but the angle you arrive with decides whether the ball can actually drop through the opening. After the run, check the "Entry angle" card.' }
      ],
      formula: 'Entry angle: tan φ = |v_y| / v_x    |    drift inside bin = depth / tan φ',
      stepsToTry: [
        'Throw level 1 flat (20°) and then as a lob (70°). Compare the entry angle.',
        'Try level 2 at 45°: it is possible, but the speed window is tiny. Then repeat it at 65° and feel how much easier it is.',
        'Level 3: Sir blocks flat throws, so you are forced to lob over his head.'
      ]
    }
  };

  /* ------------------------------------------------------------------ layout */
  function getLayout(mode, level, w, h) {
    const sc = SCENES[mode];
    const L = sc.levels[level];
    const groundY = h - 34;
    let startX = 46;
    let worldW;
    let worldH;
    let launchH;
    if (mode === 'cricket') { worldW = L.rope + 14; worldH = 30; launchH = sc.y0; }
    else if (mode === 'bin') { startX = 64; worldW = L.d + 1.6; worldH = 5.2; launchH = sc.y0; }
    else { startX = Math.min(120, Math.max(86, w * 0.14)); worldW = L.d * 1.28; worldH = L.H * 1.16; launchH = L.H; }
    const scale = Math.min((w - startX - 28) / worldW, (groundY - 24) / worldH);
    const launchY = groundY - launchH * scale;
    return { sc, L, groundY, startX, scale, launchY, launchH, worldW, worldH };
  }
  function toPx(lay, x, y) { return { x: lay.startX + x * lay.scale, y: lay.groundY - y * lay.scale }; }

  function handlePos(mode, lay, params) {
    const lim = LIMITS[mode];
    const frac = (params.speed - lim.speed.min) / (lim.speed.max - lim.speed.min);
    const dist = 38 + frac * 50;
    if (mode === 'chai') return { x: lay.startX + dist, y: lay.launchY };
    const rad = (params.angle * Math.PI) / 180;
    return { x: lay.startX + Math.cos(rad) * dist, y: lay.launchY - Math.sin(rad) * dist };
  }

  /* ------------------------------------------------------------------ drawing helpers */
  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) { ctx.roundRect(x, y, w, h, r); return; }
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function rnd(i) { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  function label(ctx, text, x, y, color, size, align) {
    ctx.font = `700 ${size || 11}px "DM Sans", system-ui, sans-serif`;
    ctx.textAlign = align || 'center';
    ctx.fillStyle = color || '#fff';
    ctx.fillText(text, x, y);
  }
  function hand(ctx, text, x, y, color, size, align) {
    ctx.font = `700 ${size || 20}px Caveat, "Bradley Hand", cursive`;
    ctx.textAlign = align || 'center';
    ctx.fillStyle = color || '#fff';
    ctx.fillText(text, x, y);
  }
  function person(ctx, x, groundY, hpx, opts) {
    // simple stick-and-blob person, height hpx (pixels)
    const o = opts || {};
    const head = Math.max(5, hpx * 0.13);
    ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(2, hpx * 0.06);
    ctx.strokeStyle = o.color || '#f1e6d0';
    ctx.fillStyle = o.skin || '#f2c9a0';
    const hipY = groundY - hpx * 0.45;
    const shY = groundY - hpx * 0.8;
    ctx.beginPath();
    ctx.moveTo(x, hipY); ctx.lineTo(x - hpx * 0.12, groundY);
    ctx.moveTo(x, hipY); ctx.lineTo(x + hpx * 0.12, groundY);
    ctx.moveTo(x, hipY); ctx.lineTo(x, shY);
    if (o.armsUp) {
      ctx.moveTo(x, shY); ctx.lineTo(x - hpx * 0.2, groundY - hpx * 1.02);
      ctx.moveTo(x, shY); ctx.lineTo(x + hpx * 0.2, groundY - hpx * 1.02);
    } else {
      ctx.moveTo(x, shY); ctx.lineTo(x + hpx * 0.22, shY + hpx * 0.18);
      ctx.moveTo(x, shY); ctx.lineTo(x - hpx * 0.18, shY + hpx * 0.2);
    }
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, shY - head * 1.1, head, 0, Math.PI * 2);
    ctx.fill();
  }

  /* ------------------------------------------------------------------ scenes */
  function sceneCricket(ctx, w, h, lay, t) {
    const { groundY, startX, scale, L } = lay;
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#080d26'); sky.addColorStop(0.7, '#2b2a63'); sky.addColorStop(1, '#6b3f7a');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, groundY);
    for (let i = 0; i < 40; i += 1) {
      ctx.fillStyle = `rgba(255,255,255,${0.25 + rnd(i + 9) * 0.5})`;
      ctx.fillRect(rnd(i) * w, rnd(i + 50) * groundY * 0.6, 1.5, 1.5);
    }
    // floodlight towers
    const fl = Math.min(w - 40, startX + (L.rope + 6) * scale);
    ctx.strokeStyle = '#8c86a8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(fl, groundY - 4); ctx.lineTo(fl, groundY - 150); ctx.stroke();
    const glow = ctx.createRadialGradient(fl, groundY - 150, 2, fl, groundY - 150, 70);
    glow.addColorStop(0, 'rgba(255,245,200,0.9)'); glow.addColorStop(1, 'rgba(255,245,200,0)');
    ctx.fillStyle = glow; ctx.fillRect(fl - 80, groundY - 230, 160, 160);
    // grass stripes
    for (let i = 0; i < 14; i += 1) {
      ctx.fillStyle = i % 2 ? '#1c7a3c' : '#1f8a45';
      ctx.fillRect((w / 14) * i, groundY, w / 14 + 1, h - groundY);
    }
    ctx.fillStyle = '#c9a66b'; ctx.fillRect(startX - 24, groundY, 54, 5); // pitch
    // crowd behind the rope
    const ropeX = startX + L.rope * scale;
    for (let i = 0; i < 90; i += 1) {
      const cx = ropeX + 8 + rnd(i) * Math.max(10, w - ropeX - 14);
      const cy = groundY - 4 - rnd(i + 3) * 22;
      ctx.fillStyle = ['#ff5a36', '#ffc531', '#38b6ff', '#f4efe2', '#0fa38d'][i % 5];
      ctx.beginPath(); ctx.arc(cx, cy + Math.sin(t * 4 + i) * 0.8, 2.6, 0, Math.PI * 2); ctx.fill();
    }
    // rope
    ctx.strokeStyle = '#fffdf6'; ctx.lineWidth = 3; ctx.setLineDash([8, 6]);
    ctx.beginPath(); ctx.moveTo(ropeX, groundY + 2); ctx.lineTo(ropeX, groundY - 40); ctx.stroke(); ctx.setLineDash([]);
    label(ctx, `ROPE ${L.rope} m`, ropeX, groundY - 46, '#ffc531', 11);
    // fielder
    if (L.fielder) {
      const fx = startX + L.fielder.x * scale;
      person(ctx, fx, groundY, 3.2 * scale * 0.5 + 24, { armsUp: true, color: '#ffffff', skin: '#e0a878' });
      ctx.strokeStyle = 'rgba(255,90,54,0.9)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.5;
      const ry = groundY - L.fielder.reach * scale;
      ctx.beginPath(); ctx.moveTo(fx - 14, ry); ctx.lineTo(fx + 14, ry); ctx.stroke(); ctx.setLineDash([]);
      label(ctx, `reach ${L.fielder.reach} m`, fx, ry - 6, '#ff9b82', 10);
    }
    // batter
    person(ctx, startX - 8, groundY, 34, { color: '#38b6ff', skin: '#e0a878' });
    ctx.strokeStyle = '#d9a35a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(startX - 2, groundY - 18); ctx.lineTo(startX + 9, groundY - 4); ctx.stroke();
    // distance ticks
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '10px "DM Sans", sans-serif'; ctx.textAlign = 'center';
    const step = L.rope > 85 ? 20 : 10;
    for (let m = step; m < L.rope + 10; m += step) {
      const tx = startX + m * scale;
      if (tx > w - 14) break;
      ctx.fillRect(tx, groundY + 5, 1, 5);
      ctx.fillText(`${m}`, tx, groundY + 22);
    }
  }

  function sceneBin(ctx, w, h, lay, t) {
    const { groundY, startX, scale, L, sc } = lay;
    ctx.fillStyle = '#d9c8a0'; ctx.fillRect(0, 0, w, groundY);
    ctx.fillStyle = '#c3b18a'; ctx.fillRect(0, groundY - 26, w, 26); // wainscot
    // blackboard
    ctx.fillStyle = '#26443a'; rrect(ctx, w * 0.42, 14, w * 0.34, 62, 4); ctx.fill();
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 4; rrect(ctx, w * 0.42, 14, w * 0.34, 62, 4); ctx.stroke();
    hand(ctx, 'R = v² sin2θ / g', w * 0.59, 52, '#f4efe2', 24);
    // floor
    ctx.fillStyle = '#a56a38'; ctx.fillRect(0, groundY, w, h - groundY);
    ctx.strokeStyle = 'rgba(0,0,0,0.18)'; ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 46) { ctx.beginPath(); ctx.moveTo(x, groundY); ctx.lineTo(x - 14, h); ctx.stroke(); }
    // desk + student
    const deskTop = groundY - 0.8 * scale;
    ctx.fillStyle = '#7a4a22'; ctx.fillRect(startX - 46, deskTop, 54, 6);
    ctx.fillRect(startX - 42, deskTop, 4, groundY - deskTop); ctx.fillRect(startX + 2, deskTop, 4, groundY - deskTop);
    person(ctx, startX - 16, deskTop, 0.9 * scale, { color: '#6b4eff', skin: '#e0a878' });
    // bin
    const bx = startX + L.d * scale;
    const half = sc.half * scale;
    const bh = sc.binH * scale;
    ctx.fillStyle = '#4b5563';
    ctx.beginPath();
    ctx.moveTo(bx - half - 2, groundY - bh); ctx.lineTo(bx + half + 2, groundY - bh);
    ctx.lineTo(bx + half - 3, groundY); ctx.lineTo(bx - half + 3, groundY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9ca3af'; ctx.fillRect(bx - half - 3, groundY - bh - 3, half * 2 + 6, 4);
    label(ctx, 'BIN', bx, groundY + 14, '#fff7e0', 10);
    // sir
    if (L.teacher) {
      const tx = startX + L.teacher.x * scale;
      person(ctx, tx, groundY, L.teacher.h * scale / 0.93, { color: '#3a2a1a', skin: '#e0a878' });
      ctx.fillStyle = '#fffdf6'; rrect(ctx, tx - 16, groundY - L.teacher.h * scale - 28, 32, 15, 4); ctx.fill();
      label(ctx, 'SIR', tx, groundY - L.teacher.h * scale - 17, '#1b1710', 10);
      ctx.strokeStyle = 'rgba(255,90,54,0.9)'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.5;
      const ty = groundY - L.teacher.h * scale;
      ctx.beginPath(); ctx.moveTo(tx - 16, ty); ctx.lineTo(tx + 16, ty); ctx.stroke(); ctx.setLineDash([]);
    }
    // ticks
    ctx.fillStyle = '#3b2a1a'; ctx.font = '10px "DM Sans", sans-serif'; ctx.textAlign = 'center';
    for (let m = 1; m <= L.d + 1; m += 1) {
      const tx = startX + m * scale;
      if (tx > w - 14) break;
      ctx.fillRect(tx, groundY + 4, 1, 5);
      ctx.fillText(`${m} m`, tx, groundY + 22);
    }
  }

  function sceneChai(ctx, w, h, lay, t) {
    const { groundY, startX, scale, L, sc } = lay;
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#2a1b52'); sky.addColorStop(0.55, '#c9506a'); sky.addColorStop(1, '#ffb25e');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, w, groundY);
    ctx.fillStyle = '#ffe9a8'; ctx.beginPath(); ctx.arc(w * 0.78, groundY - 40, 26, 0, Math.PI * 2); ctx.fill(); // sun
    // distant skyline
    ctx.fillStyle = 'rgba(60,30,80,0.55)';
    for (let i = 0; i < 12; i += 1) {
      const bw = 26 + rnd(i) * 26; const bh = 20 + rnd(i + 7) * 70;
      ctx.fillRect(startX + 40 + i * 52, groundY - bh, bw, bh);
    }
    // ground / road
    ctx.fillStyle = '#4a4458'; ctx.fillRect(0, groundY, w, h - groundY);
    ctx.fillStyle = '#6d6680'; ctx.fillRect(0, groundY, w, 3);
    // building
    const bTop = Math.max(8, groundY - L.H * scale);
    ctx.fillStyle = '#c4572f'; ctx.fillRect(startX - 64, bTop, 64, groundY - bTop);
    ctx.fillStyle = '#e9d9a8';
    const rows = Math.max(2, Math.floor((groundY - bTop) / 26));
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < 2; c += 1) {
        const lit = rnd(r * 3 + c) > 0.45;
        ctx.fillStyle = lit ? '#ffe08a' : '#7a3a22';
        ctx.fillRect(startX - 54 + c * 28, bTop + 12 + r * 26, 16, 14);
      }
    }
    ctx.fillStyle = '#8a3a1c'; ctx.fillRect(startX - 66, bTop - 5, 70, 7);   // balcony slab
    ctx.strokeStyle = '#2a1608'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(startX - 2, bTop - 5); ctx.lineTo(startX - 2, bTop - 22); ctx.stroke(); // rail
    person(ctx, startX - 26, bTop - 5, 28, { color: '#fffdf6', skin: '#e0a878' });
    // Rahul with plate
    const rx = startX + L.d * scale;
    const plateHalf = sc.tol * scale;
    person(ctx, rx, groundY, 30, { color: '#38b6ff', skin: '#e0a878', armsUp: true });
    ctx.fillStyle = '#e8edf3'; ctx.strokeStyle = '#1b1710'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.ellipse(rx, groundY - 2, Math.max(8, plateHalf), 3.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    label(ctx, 'Rahul', rx, groundY - 40, '#fff7e0', 11);
    // ticks
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.font = '10px "DM Sans", sans-serif'; ctx.textAlign = 'center';
    const step = L.d > 50 ? 20 : 10;
    for (let m = step; m <= L.d * 1.25; m += step) {
      const tx = startX + m * scale;
      if (tx > w - 14) break;
      ctx.fillRect(tx, groundY + 5, 1, 5);
      ctx.fillText(`${m} m`, tx, groundY + 22);
    }
  }

  /* ------------------------------------------------------------------ main draw */
  function drawBall(ctx, mode, x, y, kind) {
    if (mode === 'cricket') {
      ctx.fillStyle = '#e63946'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else if (mode === 'bin') {
      ctx.fillStyle = '#fffdf6'; ctx.strokeStyle = '#8c8573'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(x, y, 5.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 3, y - 1); ctx.lineTo(x, y + 2); ctx.lineTo(x + 3, y - 2); ctx.stroke();
    } else {
      // stacked steel tiffin: thrown = mustard lid, dropped = pink lid
      ctx.fillStyle = '#cfd6df'; ctx.strokeStyle = '#1b1710'; ctx.lineWidth = 1.2;
      rrect(ctx, x - 6, y - 8, 12, 16, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = kind === 'drop' ? '#ff7aa8' : '#ffc531';
      ctx.fillRect(x - 6, y - 8, 12, 4);
      ctx.strokeStyle = '#1b1710'; ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.lineTo(x + 6, y); ctx.stroke();
    }
  }

  function durationOf(shot) {
    return Math.min(3.6, Math.max(1.3, shot.tTotal * 0.55));
  }

  function draw(ctx, w, h, state, chosen) {
    const mode = activeMode(state);
    if (!mode) return;
    const p = state.params[mode];
    const lay = getLayout(mode, p.level, w, h);
    const { groundY, startX, scale, launchY } = lay;
    const reduced = root.PhysicsLab.Helpers.prefersReducedMotion();
    const shot = state.hasRun ? p.shot : null;
    const prog = shot ? (reduced ? 1 : Math.min(1, state.animT / durationOf(shot))) : 0;

    if (mode === 'cricket') sceneCricket(ctx, w, h, lay, state.animT);
    else if (mode === 'bin') sceneBin(ctx, w, h, lay, state.animT);
    else sceneChai(ctx, w, h, lay, state.animT);

    // ---- ghost (the student's prediction)
    if (chosen && chosen.ghostAngle && mode !== 'chai') {
      const target = mode === 'cricket'
        ? { x: lay.L.rope, y: 0 }
        : { x: lay.L.d, y: lay.sc.binH };
      const y0 = lay.sc.y0;
      const v = speedToHit(y0, chosen.ghostAngle, target.x, target.y);
      if (v) {
        const rad = (chosen.ghostAngle * Math.PI) / 180;
        const vx = v * Math.cos(rad); const vy = v * Math.sin(rad);
        const tEnd = target.x / vx;
        ctx.save(); ctx.setLineDash([7, 5]); ctx.strokeStyle = '#ffc531'; ctx.lineWidth = 2.5; ctx.beginPath();
        for (let i = 0; i <= 60; i += 1) {
          const tt = (tEnd * i) / 60;
          const pt = toPx(lay, vx * tt, y0 + vy * tt - 0.5 * G * tt * tt);
          if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke(); ctx.restore();
        const top = toPx(lay, target.x * 0.5, y0 + vy * (tEnd / 2) - 0.5 * G * (tEnd / 2) * (tEnd / 2));
        hand(ctx, `your guess: ${chosen.ghostAngle}° (needs ${v.toFixed(1)} m/s)`, Math.min(w - 90, Math.max(90, top.x)), Math.max(18, top.y - 10), '#ffc531', 18);
      }
    } else if (chosen && mode === 'chai') {
      hand(ctx, chosen.id === 'same' ? 'your bet: both land together' : `your bet: the ${chosen.id} one lands first`, w / 2, 24, '#ffc531', 20);
    }

    // ---- aim preview (short dotted arc from the CURRENT sliders)
    const pre = livePreview(state);
    ctx.save(); ctx.setLineDash([2, 6]); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 3; ctx.beginPath();
    const nPre = Math.max(2, Math.floor(pre.pts.length * 0.3));
    for (let i = 0; i <= nPre; i += 1) {
      const pt = toPx(lay, pre.pts[i].x, pre.pts[i].y);
      if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke(); ctx.restore();

    // ---- the real shot
    if (shot) {
      const tNow = shot.tTotal * prog;
      const stepT = mode === 'bin' ? 0.2 : 0.5;
      // trail
      ctx.strokeStyle = '#38b6ff'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.beginPath();
      let last = null;
      for (let i = 0; i < shot.pts.length; i += 1) {
        const q = shot.pts[i];
        if (q.t > tNow + 1e-9) break;
        const pt = toPx(lay, q.x, q.y);
        if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
        last = q;
      }
      const cur = { x: shot.vx * tNow, y: Math.max(0, shot.y0 + shot.vy * tNow - 0.5 * G * tNow * tNow) };
      const curPx = toPx(lay, cur.x, cur.y);
      ctx.lineTo(curPx.x, curPx.y); ctx.stroke();

      // strobe dots (every stepT seconds) — and for tiffin: the twin "dropped" tiffin + level lines
      for (let k = 1; k * stepT <= tNow + 1e-9; k += 1) {
        const tt = k * stepT;
        const sx = shot.vx * tt; const sy = Math.max(0, shot.y0 + shot.vy * tt - 0.5 * G * tt * tt);
        const sp = toPx(lay, sx, sy);
        ctx.fillStyle = '#fffdf6'; ctx.strokeStyle = '#1b1710'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(sp.x, sp.y, 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        if (mode === 'chai') {
          const dp = toPx(lay, 0, sy);
          ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.setLineDash([3, 4]); ctx.lineWidth = 1;
          ctx.beginPath(); ctx.moveTo(dp.x, dp.y); ctx.lineTo(sp.x, sp.y); ctx.stroke(); ctx.setLineDash([]);
          ctx.fillStyle = '#ff7aa8'; ctx.beginPath(); ctx.arc(dp.x, dp.y, 3, 0, Math.PI * 2); ctx.fill();
        }
        label(ctx, `${tt.toFixed(1)}s`, sp.x, sp.y - 8, 'rgba(255,255,255,0.8)', 9);
      }
      if (mode === 'chai') {
        const dp = toPx(lay, 0, cur.y);
        drawBall(ctx, mode, dp.x, dp.y, 'drop');
      }
      if (cur.y >= 0) drawBall(ctx, mode, curPx.x, curPx.y, 'throw');

      // result banner + confetti
      if (prog >= 0.995) {
        const col = shot.win ? '#6df0c4' : '#ff9b82';
        hand(ctx, shot.label, w / 2, 40, col, 38);
        if (shot.win && !reduced) {
          const t2 = Math.max(0, state.animT - durationOf(shot));
          for (let i = 0; i < 42; i += 1) {
            const cx = rnd(i) * w;
            const cy = ((t2 * (60 + rnd(i + 5) * 90)) + rnd(i + 9) * -80) % (h + 20);
            if (t2 <= 0 || cy < 0) continue;
            ctx.fillStyle = ['#ff5a36', '#ffc531', '#38b6ff', '#6df0c4', '#ff7aa8'][i % 5];
            ctx.fillRect(cx + Math.sin(t2 * 4 + i) * 8, cy, 5, 8);
          }
        }
      }
    }

    // ---- launcher + drag handle
    const hp = handlePos(mode, lay, p);
    ctx.save(); ctx.setLineDash([3, 3]); ctx.strokeStyle = 'rgba(255,197,49,0.85)'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(startX, launchY); ctx.lineTo(hp.x, hp.y); ctx.stroke(); ctx.restore();
    const dragging = state.dragging === 'arcade';
    ctx.fillStyle = dragging ? '#fff3b0' : '#ffc531'; ctx.strokeStyle = '#1b1710'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(hp.x, hp.y, dragging ? 10 : 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    if (!shot || prog < 0.02) { if (mode !== 'chai') drawBall(ctx, mode, startX, launchY, 'throw'); else drawBall(ctx, mode, startX, launchY, 'throw'); }

    // ---- HUD
    const L = lay.L;
    hand(ctx, `Level ${p.level + 1}: ${L.name}`, 12, 22, '#fffdf6', 20, 'left');
    ctx.font = '700 11px "DM Sans", sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,0.9)';
    const readout = mode === 'chai'
      ? `speed ${p.speed} m/s sideways`
      : `${p.angle}°  ·  ${p.speed} m/s`;
    ctx.fillText(readout, 14, 38);
  }

  /* ------------------------------------------------------------------ graph: x(t) and y(t) stacked */
  function drawGraph(ctx, w, h, state) {
    const shot = getShot(state);
    if (!shot) return;
    const padL = 54; const padR = 16;
    const plotW = w - padL - padR;
    const panelH = (h - 28) / 2;
    const tMax = shot.tTotal;

    function panel(top, title, yMax, fn, color, note) {
      const bottom = top + panelH - 20;
      const topPlot = top + 12;
      ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1; ctx.fillStyle = '#b9c2dc';
      ctx.font = '10px "DM Sans", sans-serif'; ctx.textAlign = 'right';
      [0, 0.5, 1].forEach((f) => {
        const py = bottom - f * (bottom - topPlot);
        ctx.beginPath(); ctx.moveTo(padL, py); ctx.lineTo(padL + plotW, py); ctx.stroke();
        ctx.fillText((yMax * f).toFixed(yMax < 10 ? 1 : 0), padL - 6, py + 3);
      });
      ctx.strokeStyle = '#8791b3'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(padL, topPlot); ctx.lineTo(padL, bottom); ctx.lineTo(padL + plotW, bottom); ctx.stroke();
      ctx.strokeStyle = color; ctx.lineWidth = 2.8; ctx.beginPath();
      for (let i = 0; i <= 60; i += 1) {
        const tt = (tMax * i) / 60;
        const px = padL + (tt / tMax) * plotW;
        const py = bottom - (Math.max(0, fn(tt)) / yMax) * (bottom - topPlot);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.textAlign = 'left'; ctx.fillStyle = color; ctx.font = '700 11px "DM Sans", sans-serif';
      ctx.fillText(title, padL + 8, topPlot + 11);
      ctx.fillStyle = '#b9c2dc'; ctx.font = '10px "DM Sans", sans-serif'; ctx.textAlign = 'right';
      ctx.fillText(note, padL + plotW - 6, topPlot + 11);
    }

    const xMax = Math.max(1, shot.vx * tMax);
    const yMax = Math.max(1, shot.maxH);
    panel(0, 'distance x (m)', xMax, (t) => shot.vx * t, '#38b6ff', 'straight line = constant sideways speed');
    panel(panelH + 4, 'height y (m)', yMax, (t) => shot.y0 + shot.vy * t - 0.5 * G * t * t, '#ffc531', 'curve = gravity at work');
    ctx.fillStyle = '#b9c2dc'; ctx.font = '10px "DM Sans", sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(`time (s) →  0 … ${tMax.toFixed(1)}`, padL + plotW / 2, h - 3);
  }

  /* ------------------------------------------------------------------ description, input */
  function describe(state) {
    const m = activeMode(state);
    const p = state.params[m];
    const L = SCENES[m].levels[p.level];
    const shot = state.hasRun ? p.shot : null;
    const aim = m === 'chai' ? `speed ${p.speed} m/s` : `angle ${p.angle}°, speed ${p.speed} m/s`;
    if (!shot) return `${TITLES[m]}, level ${p.level + 1} (${L.name}). ${L.brief} Current aim: ${aim}. Choose a prediction, then press Run.`;
    return `${shot.text} (${shot.angle}° at ${shot.speed} m/s)`;
  }

  function onKeyDown(key, state) {
    const m = activeMode(state);
    const p = state.params[m];
    const lim = LIMITS[m];
    const KEY_SPEED_STEP = { cricket: 1, chai: 0.5, bin: 0.2 }[m];
    const set = (k, v) => { p[k] = +Math.min(lim[k].max, Math.max(lim[k].min, v)).toFixed(2); return true; };
    if (key === 'ArrowUp') return set('speed', p.speed + KEY_SPEED_STEP);
    if (key === 'ArrowDown') return set('speed', p.speed - KEY_SPEED_STEP);
    if (m !== 'chai' && key === 'ArrowRight') return set('angle', p.angle + 1);
    if (m !== 'chai' && key === 'ArrowLeft') return set('angle', p.angle - 1);
    if (m === 'chai' && key === 'ArrowRight') return set('speed', p.speed + KEY_SPEED_STEP);
    if (m === 'chai' && key === 'ArrowLeft') return set('speed', p.speed - KEY_SPEED_STEP);
    return false;
  }

  function onPointerDown(pt, w, h, state) {
    const m = activeMode(state);
    const p = state.params[m];
    const lay = getLayout(m, p.level, w, h);
    const hp = handlePos(m, lay, p);
    if (root.PhysicsLab.Helpers.distance(pt.x, pt.y, hp.x, hp.y) <= 26) {
      state.dragging = 'arcade';
      return true;
    }
    return false;
  }

  function onPointerMove(pt, w, h, state) {
    if (state.dragging !== 'arcade') return false;
    const m = activeMode(state);
    const p = state.params[m];
    const lay = getLayout(m, p.level, w, h);
    const lim = LIMITS[m];
    const H = root.PhysicsLab.Helpers;
    const dx = Math.max(4, pt.x - lay.startX);
    const dy = Math.max(0, lay.launchY - pt.y);
    const dist = m === 'chai' ? dx : Math.hypot(dx, dy);
    const frac = Math.min(1, Math.max(0, (dist - 38) / 50));
    p.speed = H.snapToStep(lim.speed.min + frac * (lim.speed.max - lim.speed.min), lim.speed.step, lim.speed.min, lim.speed.max);
    if (m !== 'chai') {
      const ang = (Math.atan2(Math.max(2, dy), dx) * 180) / Math.PI;
      p.angle = H.snapToStep(ang, lim.angle.step, lim.angle.min, lim.angle.max);
    }
    return true;
  }

  function onPointerUp(state) {
    if (state.dragging === 'arcade') { state.dragging = null; return true; }
    return false;
  }

  function needsAnimation(state) {
    if (!state.hasRun || state.paused || root.PhysicsLab.Helpers.prefersReducedMotion()) return false;
    const shot = getShot(state);
    if (!shot) return false;
    return state.animT < durationOf(shot) + (shot.win ? 2.6 : 0.1);
  }

  const Arcade = {
    MODES, LIMITS, SCENES, PROMPTS, TITLES,
    isArcade, activeMode, simulate, speedToHit, flight,
    fire, getShot, toolbarModel, setLevel, kpis,
    draw, drawGraph, describe, onKeyDown, onPointerDown, onPointerMove, onPointerUp, needsAnimation
  };
  root.PhysicsLab = root.PhysicsLab || {};
  root.PhysicsLab.Sims = root.PhysicsLab.Sims || {};
  root.PhysicsLab.Sims.arcade = Arcade;
  if (typeof module !== 'undefined' && module.exports) module.exports = Arcade;
})(typeof window !== 'undefined' ? window : globalThis);
