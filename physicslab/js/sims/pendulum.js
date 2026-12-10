/* PhysicsLab — Simple Pendulum + Giant Grandfather Clock Experience */
(function (root) {
  function safeNum(val, fallback) {
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function compute(params, animT, running) {
    const p = params || {};
    const length = Math.max(0.2, safeNum(p.length, 1.5));
    const mass = Math.max(0.1, safeNum(p.mass, 1.0));
    const gravity = Math.max(0.5, safeNum(p.gravity, 9.8));
    const releaseAngle = safeNum(p.releaseAngle, 0.55);
    const period = 2 * Math.PI * Math.sqrt(length / gravity);
    const freq = 1 / period;
    const omega = (2 * Math.PI) / period;
    const t = running ? Math.max(0, safeNum(animT, 0)) : 0;

    const theta = running ? releaseAngle * Math.cos(omega * t) : releaseAngle;
    const angularVel = running ? -releaseAngle * omega * Math.sin(omega * t) : 0;
    const speed = Math.abs(length * angularVel);
    const ke = 0.5 * mass * speed * speed;
    const pe = mass * gravity * length * (1 - Math.cos(theta));
    const oscillations = running ? Math.floor(t / period) : 0;

    return {
      period: +period.toFixed(2),
      freq: +freq.toFixed(2),
      mass: +mass.toFixed(1),
      length: +length.toFixed(1),
      angleDeg: +((theta * 180) / Math.PI).toFixed(1),
      theta,
      speed: +speed.toFixed(2),
      ke: +ke.toFixed(2),
      pe: +pe.toFixed(2),
      oscillations,
      elapsed: +t.toFixed(1)
    };
  }

  function getLayout(w, h, params, isGrandfather) {
    if (isGrandfather) {
      const pivotX = w / 2;
      const pivotY = Math.max(96, h * 0.36);
      const maxRopePx = Math.max(85, h - pivotY - 40);
      const minRopePx = 46;
      const ratio = (params.length - 0.5) / 2.5;
      const ropePx = minRopePx + Math.max(0, Math.min(1, ratio)) * (maxRopePx - minRopePx);
      const bobR = 13 + params.mass * 1.8;
      return { pivotX, pivotY, ropePx, minRopePx, maxRopePx, bobR };
    }
    const pivotX = w / 2;
    const pivotY = 28;
    const maxRopePx = Math.max(110, h - pivotY - 46);
    const minRopePx = 56;
    const ratio = (params.length - 0.5) / 2.5;
    const ropePx = minRopePx + Math.max(0, Math.min(1, ratio)) * (maxRopePx - minRopePx);
    const bobR = 11 + params.mass * 2.2;
    return { pivotX, pivotY, ropePx, minRopePx, maxRopePx, bobR };
  }

  function getCurrentTheta(state) {
    const p = state.params.pendulum;
    const releaseAngle = p.releaseAngle !== undefined ? p.releaseAngle : 0.55;
    const reduced = root.PhysicsLab.Helpers.prefersReducedMotion();
    if (state.dragging === 'bob' || !state.hasRun || reduced) return releaseAngle;
    const T = 2 * Math.PI * Math.sqrt(p.length / Math.max(0.5, p.gravity));
    const omega = (2 * Math.PI) / T;
    return releaseAngle * Math.cos(omega * state.animT);
  }

  function drawGrandfatherClock(ctx, w, h, state, chosen) {
    const p = state.params.pendulum;
    const res = compute(p, state.animT, state.hasRun && !state.dragging);
    const { pivotX, pivotY, ropePx, bobR } = getLayout(w, h, p, true);
    const theta = getCurrentTheta(state);
    const cx = w / 2;

    // Warm museum wall backdrop
    const wall = ctx.createRadialGradient(cx, h * 0.4, 20, cx, h * 0.5, w * 0.65);
    wall.addColorStop(0, '#1e293b');
    wall.addColorStop(1, '#090d16');
    ctx.fillStyle = wall;
    ctx.fillRect(0, 0, w, h);

    // Oversized Antique Wooden Clock Case
    const caseW = Math.min(240, w - 48);
    const caseLeft = cx - caseW / 2;
    const caseTop = 10;
    const caseH = h - 18;

    // Wood grain gradient & shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 18;
    const wood = ctx.createLinearGradient(caseLeft, 0, caseLeft + caseW, 0);
    wood.addColorStop(0, '#451a03');
    wood.addColorStop(0.25, '#78350f');
    wood.addColorStop(0.5, '#5c280a');
    wood.addColorStop(0.8, '#78350f');
    wood.addColorStop(1, '#3b1502');
    ctx.fillStyle = wood;
    ctx.fillRect(caseLeft, caseTop, caseW, caseH);
    ctx.restore();

    // Ornate golden trim border
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(caseLeft + 3, caseTop + 3, caseW - 6, caseH - 6);

    // Top Clock Face (Illustrative ticking driven by pendulum period T)
    const faceR = Math.min(42, pivotY - 16);
    const faceY = caseTop + faceR + 10;
    const faceGrad = ctx.createRadialGradient(cx, faceY, 4, cx, faceY, faceR);
    faceGrad.addColorStop(0, '#fef9c3');
    faceGrad.addColorStop(0.85, '#fde68a');
    faceGrad.addColorStop(1, '#d97706');
    ctx.fillStyle = faceGrad;
    ctx.beginPath();
    ctx.arc(cx, faceY, faceR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Roman numerals
    ctx.fillStyle = '#451a03';
    ctx.font = 'bold 9px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('XII', cx, faceY - faceR + 9);
    ctx.fillText('III', cx + faceR - 9, faceY);
    ctx.fillText('VI', cx, faceY + faceR - 9);
    ctx.fillText('IX', cx - faceR + 9, faceY);

    // Illustrative escapement rate: longer period T = slower clock ticks (T_ref = 2.0s)
    const tickSeconds = state.hasRun ? (state.animT * (2.0 / Math.max(0.4, res.period))) : 0;
    const secA = (tickSeconds / 60) * Math.PI * 2 - Math.PI / 2;
    const minA = ((10 + tickSeconds / 60) / 60) * Math.PI * 2 - Math.PI / 2;
    const hrA = ((10 + tickSeconds / 3600) / 12) * Math.PI * 2 - Math.PI / 2;

    // Hour, Minute, Second hands
    ctx.strokeStyle = '#1c1917';
    ctx.lineWidth = 2.8;
    ctx.beginPath();
    ctx.moveTo(cx, faceY);
    ctx.lineTo(cx + Math.cos(hrA) * (faceR * 0.45), faceY + Math.sin(hrA) * (faceR * 0.45));
    ctx.stroke();

    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, faceY);
    ctx.lineTo(cx + Math.cos(minA) * (faceR * 0.68), faceY + Math.sin(minA) * (faceR * 0.68));
    ctx.stroke();

    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(cx, faceY);
    ctx.lineTo(cx + Math.cos(secA) * (faceR * 0.76), faceY + Math.sin(secA) * (faceR * 0.76));
    ctx.stroke();

    // Glass Pendulum Cabinet Window
    const winLeft = caseLeft + 18;
    const winW = caseW - 36;
    const winTop = pivotY - 4;
    const winH = caseTop + caseH - winTop - 12;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(winLeft, winTop, winW, winH);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2;
    ctx.strokeRect(winLeft, winTop, winW, winH);

    // Subtle glass reflection sheen
    ctx.fillStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.beginPath();
    ctx.moveTo(winLeft, winTop);
    ctx.lineTo(winLeft + winW * 0.45, winTop);
    ctx.lineTo(winLeft, winTop + winH * 0.55);
    ctx.closePath();
    ctx.fill();

    // Visible string-length measurement bar inside cabinet
    const rulerX = winLeft + 12;
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.55)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(rulerX, pivotY);
    ctx.lineTo(rulerX, pivotY + ropePx);
    ctx.stroke();
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`L=${p.length}m`, rulerX + 4, pivotY + ropePx * 0.52);

    // Brass hanging rod & antique brass bob
    const bx = pivotX + ropePx * Math.sin(theta);
    const by = pivotY + ropePx * Math.cos(theta);

    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(bx, by);
    ctx.stroke();

    const bobGrad = ctx.createRadialGradient(bx - 4, by - 4, 2, bx, by, bobR);
    bobGrad.addColorStop(0, '#fef9c3');
    bobGrad.addColorStop(0.5, '#f59e0b');
    bobGrad.addColorStop(1, '#92400e');
    ctx.fillStyle = bobGrad;
    ctx.beginPath();
    ctx.arc(bx, by, bobR, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#451a03';
    ctx.font = 'bold 9px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${p.mass}kg`, bx, by + 3);

    // Side callout on canvas
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('Giant Grandfather Clock', 12, 20);
    ctx.fillStyle = '#a8b8cc';
    ctx.font = '10px Inter, system-ui, sans-serif';
    ctx.fillText(`T = ${res.period}s · θ = ${res.angleDeg}°`, 12, 35);
    ctx.fillText(`Oscillations: ${res.oscillations}`, 12, 50);

    // Ghost indicator if predicted
    if (chosen && chosen.label) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fbbf24';
      ctx.fillText(`Guess: ${chosen.id}`, w - 12, 20);
    }
  }

  function draw(ctx, w, h, state, chosen) {
    if (state.pendulumMode === 'grandfather') {
      drawGrandfatherClock(ctx, w, h, state, chosen);
      return;
    }

    const p = state.params.pendulum;
    const { pivotX, pivotY, ropePx, bobR } = getLayout(w, h, p, false);
    const T = 2 * Math.PI * Math.sqrt(p.length / Math.max(0.5, p.gravity));
    const omega = (2 * Math.PI) / T;
    const releaseAngle = p.releaseAngle !== undefined ? p.releaseAngle : 0.55;
    const reduced = root.PhysicsLab.Helpers.prefersReducedMotion();
    const theta = getCurrentTheta(state);

    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(pivotX - 64, pivotY);
    ctx.lineTo(pivotX + 64, pivotY);
    ctx.stroke();

    ctx.save();
    ctx.setLineDash([3, 4]);
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(pivotX, pivotY + ropePx + 18);
    ctx.stroke();
    ctx.restore();

    if (chosen && chosen.ghostMult) {
      const ghostOmega = omega / chosen.ghostMult;
      const gTheta = (state.hasRun && state.dragging !== 'bob' && !reduced)
        ? releaseAngle * Math.cos(ghostOmega * state.animT)
        : (reduced && state.hasRun ? releaseAngle * (chosen.ghostMult === 1 ? 1 : (chosen.ghostMult > 1 ? 0.65 : -0.5)) : releaseAngle);
      const gx = pivotX + ropePx * Math.sin(gTheta);
      const gy = pivotY + ropePx * Math.cos(gTheta);
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pivotX, pivotY);
      ctx.lineTo(gx, gy);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(gx, gy, 13, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    const bx = pivotX + ropePx * Math.sin(theta);
    const by = pivotY + ropePx * Math.cos(theta);
    const isDragging = state.dragging === 'bob';

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pivotX, pivotY);
    ctx.lineTo(bx, by);
    ctx.stroke();

    ctx.fillStyle = isDragging ? '#fde68a' : '#38bdf8';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx, by, bobR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${p.mass}kg`, bx, by + 3);
  }

  function describe(state) {
    const p = state.params.pendulum;
    const res = compute(p, state.animT, state.hasRun);
    if (state.pendulumMode === 'grandfather') {
      const status = !state.hasRun ? 'ready to run' : (state.paused ? 'paused' : 'ticking');
      return `Giant Grandfather Clock (${status}): length ${p.length.toFixed(1)} m, bob mass ${p.mass.toFixed(1)} kg, gravity ${p.gravity.toFixed(1)} m/s², period ${res.period.toFixed(2)} s. Longer length slows clock ticking; mass does not change the ideal period.`;
    }
    if (!state.hasRun) {
      return `Simple pendulum with string length ${p.length} m, bob mass ${p.mass} kg, gravity ${p.gravity} m/s². Predict the swing period and run the experiment.`;
    }
    return `Simple pendulum swinging with length ${p.length} m and mass ${p.mass} kg (g = ${p.gravity} m/s²): period is ${res.period} s and frequency is ${res.freq} Hz. Changing mass does not change the period.`;
  }

  function onKeyDown(key, state) {
    const H = root.PhysicsLab.Helpers;
    const p = state.params.pendulum;
    if (key === 'ArrowDown') { p.length = H.snapToStep(p.length + 0.1, 0.1, 0.5, 3.0); return true; }
    if (key === 'ArrowUp') { p.length = H.snapToStep(p.length - 0.1, 0.1, 0.5, 3.0); return true; }
    if (key === 'ArrowRight') { p.mass = H.snapToStep(p.mass + 0.5, 0.5, 0.5, 5.0); return true; }
    if (key === 'ArrowLeft') { p.mass = H.snapToStep(p.mass - 0.5, 0.5, 0.5, 5.0); return true; }
    if (key === ' ') { state.paused = !state.paused; return true; }
    return false;
  }

  function onPointerDown(pt, w, h, state) {
    const p = state.params.pendulum;
    const isGF = state.pendulumMode === 'grandfather';
    const { pivotX, pivotY, ropePx, bobR } = getLayout(w, h, p, isGF);
    const theta = getCurrentTheta(state);
    const bx = pivotX + ropePx * Math.sin(theta);
    const by = pivotY + ropePx * Math.cos(theta);
    const H = root.PhysicsLab.Helpers;

    if (H.distance(pt.x, pt.y, bx, by) <= bobR + 22) {
      state.dragging = 'bob';
      return true;
    }
    return false;
  }

  function onPointerMove(pt, w, h, state) {
    if (state.dragging !== 'bob') return false;
    const p = state.params.pendulum;
    const isGF = state.pendulumMode === 'grandfather';
    const { pivotX, pivotY, minRopePx, maxRopePx } = getLayout(w, h, p, isGF);
    const H = root.PhysicsLab.Helpers;

    const dx = pt.x - pivotX;
    const dy = Math.max(24, pt.y - pivotY);
    const dist = Math.hypot(dx, dy);
    const ratio = H.clamp((dist - minRopePx) / (maxRopePx - minRopePx), 0, 1);

    p.length = H.snapToStep(0.5 + ratio * 2.5, 0.1, 0.5, 3.0);
    p.releaseAngle = H.clamp(Math.atan2(dx, dy), -0.85, 0.85);
    return true;
  }

  function onPointerUp(state) {
    if (state.dragging === 'bob') {
      state.dragging = null;
      state.animT = 0;
      return true;
    }
    return false;
  }

  function needsAnimation(state) {
    return state.hasRun && !state.paused && state.dragging !== 'bob' && !root.PhysicsLab.Helpers.prefersReducedMotion();
  }

  const PendulumSim = { compute, draw, describe, onKeyDown, onPointerDown, onPointerMove, onPointerUp, needsAnimation };
  root.PhysicsLab = root.PhysicsLab || {};
  root.PhysicsLab.Sims = root.PhysicsLab.Sims || {};
  root.PhysicsLab.Sims.pendulum = PendulumSim;
  if (typeof module !== 'undefined' && module.exports) module.exports = PendulumSim;
})(typeof window !== 'undefined' ? window : globalThis);
