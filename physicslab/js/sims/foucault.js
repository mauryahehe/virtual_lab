/* PhysicsLab — Earth in Motion: Foucault Pendulum Simulation (Museum + Top-Down + Comparison) */
(function (root) {
  const OMEGA_EARTH_DEG_HR = 15.04107; // 360° / 23.93447 sidereal hours

  const LOCATIONS = {
    equator: { lat: 0, label: 'Equator (0°)' },
    kolkata: { lat: 22.6, label: 'Kolkata (22.6° N)' },
    london: { lat: 51.5, label: 'London (51.5° N)' },
    pole: { lat: 90, label: 'North Pole (90° N)' }
  };

  function safeNum(val, fallback) {
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function compute(params) {
    const p = params || {};
    const latitude = Math.max(-90, Math.min(90, safeNum(p.latitude, 22.6)));
    const simHours = Math.max(0, safeNum(p.simHours, 0));
    const latRad = (latitude * Math.PI) / 180;
    const precessionRate = OMEGA_EARTH_DEG_HR * Math.sin(latRad); // deg/hr
    const precessionAngle = precessionRate * simHours; // deg relative to museum floor
    const absRate = Math.abs(precessionRate);
    const fullTurnHours = absRate > 0.01 ? +(360 / absRate).toFixed(1) : Infinity;

    return {
      latitude: +latitude.toFixed(1),
      precessionRate: +precessionRate.toFixed(2),
      precessionAngle: +((precessionAngle % 360 + 360) % 360).toFixed(1),
      signedAngle: +precessionAngle.toFixed(1),
      simHours: +simHours.toFixed(2),
      fullTurnHours
    };
  }

  function drawCompassRing(ctx, cx, cy, rx, ry, floorRotRad, swingPhase, showLabels) {
    // Marble floor ellipse
    const floorGrad = ctx.createRadialGradient(cx, cy, Math.min(rx, ry) * 0.1, cx, cy, Math.max(rx, ry));
    floorGrad.addColorStop(0, '#1e293b');
    floorGrad.addColorStop(0.75, '#0f172a');
    floorGrad.addColorStop(1, '#020617');
    ctx.fillStyle = floorGrad;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Brass rim
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Rotating floor degree ticks & compass directions
    ctx.save();
    for (let deg = 0; deg < 360; deg += 15) {
      const a = ((deg - 90) * Math.PI) / 180 + floorRotRad;
      const isMajor = deg % 90 === 0;
      const rIn = isMajor ? 0.8 : 0.88;
      ctx.strokeStyle = isMajor ? '#fbbf24' : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = isMajor ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(cx + rx * rIn * Math.cos(a), cy + ry * rIn * Math.sin(a));
      ctx.lineTo(cx + rx * 0.98 * Math.cos(a), cy + ry * 0.98 * Math.sin(a));
      ctx.stroke();
    }

    if (showLabels) {
      const dirs = [
        { deg: 0, text: 'N', color: '#fbbf24' },
        { deg: 90, text: 'E', color: '#e2e8f0' },
        { deg: 180, text: 'S', color: '#e2e8f0' },
        { deg: 270, text: 'W', color: '#e2e8f0' }
      ];
      ctx.font = 'bold 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      dirs.forEach((d) => {
        const a = ((d.deg - 90) * Math.PI) / 180 + floorRotRad;
        ctx.fillStyle = d.color;
        ctx.fillText(d.text, cx + rx * 0.66 * Math.cos(a), cy + ry * 0.66 * Math.sin(a));
      });
    }
    ctx.restore();

    // Fixed inertial swing plane (cyan line stays fixed in space!)
    ctx.save();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - rx * 0.72, cy);
    ctx.lineTo(cx + rx * 0.72, cy);
    ctx.stroke();
    ctx.restore();

    // Bob shadow oscillating along the fixed inertial plane
    const bobOffset = Math.sin(swingPhase) * rx * 0.62;
    ctx.fillStyle = 'rgba(56, 189, 248, 0.3)';
    ctx.beginPath();
    ctx.ellipse(cx + bobOffset, cy, 10, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    return { bobX: cx + bobOffset, bobY: cy };
  }

  function drawComparison(ctx, w, h, state) {
    const p = state.params.foucault;
    const cities = [
      { key: 'equator', name: 'Equator (0°)', lat: 0 },
      { key: 'kolkata', name: 'Kolkata (22.6° N)', lat: 22.6 },
      { key: 'pole', name: 'North Pole (90° N)', lat: 90 }
    ];
    const colW = w / 3;
    const r = Math.min(colW * 0.38, h * 0.32);
    const cy = h * 0.54;
    const swingPhase = state.animT * 2.4;

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Comparison Mode · Simulated Day: ${p.simHours.toFixed(1)} hr (Inertial Plane = Cyan)`, w / 2, 18);

    cities.forEach((city, idx) => {
      const cx = colW * idx + colW / 2;
      const res = compute({ latitude: city.lat, simHours: p.simHours });
      const floorRotRad = (-res.signedAngle * Math.PI) / 180;
      const { bobX, bobY } = drawCompassRing(ctx, cx, cy, r, r, floorRotRad, swingPhase, true);

      // Brass bob (top-down)
      ctx.fillStyle = '#fbbf24';
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bobX, bobY, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 11px Inter, system-ui, sans-serif';
      ctx.fillText(city.name, cx, 38);
      ctx.fillStyle = '#7dd3fc';
      ctx.font = '600 10px Inter, system-ui, sans-serif';
      ctx.fillText(`ω = ${res.precessionRate}°/hr`, cx, h - 22);
      ctx.fillStyle = '#fde68a';
      ctx.fillText(`Δθ = ${res.precessionAngle}°`, cx, h - 8);
    });
  }

  function draw(ctx, w, h, state) {
    const p = state.params.foucault;
    const res = compute(p);

    if (p.compareMode) {
      drawComparison(ctx, w, h, state);
      return;
    }

    const swingPhase = state.hasRun && !state.paused ? state.animT * 2.4 : 0.6;
    // Floor rotates beneath the fixed inertial swing plane (opposite sign so apparent plane precesses clockwise in NH)
    const floorRotRad = (-res.signedAngle * Math.PI) / 180;

    if (p.topDown) {
      const cx = w / 2;
      const cy = h / 2 + 8;
      const r = Math.min(w * 0.34, h * 0.38);
      const { bobX, bobY } = drawCompassRing(ctx, cx, cy, r, r, floorRotRad, swingPhase, true);

      // Brass bob top-down
      const grad = ctx.createRadialGradient(bobX - 3, bobY - 3, 2, bobX, bobY, 11);
      grad.addColorStop(0, '#fef08a');
      grad.addColorStop(1, '#b45309');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(bobX, bobY, 10, 0, Math.PI * 2);
      ctx.fill();

      // Earth rotation arrow arc
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, r + 14, -Math.PI * 0.78, -Math.PI * 0.35);
      ctx.stroke();

      ctx.fillStyle = '#e2e8f0';
      ctx.font = 'bold 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Top-Down Museum Floor View', 14, 20);
      ctx.fillStyle = '#7dd3fc';
      ctx.fillText('--- Inertial Swing Plane (Fixed)', 14, 36);
      ctx.fillStyle = '#6ee7b7';
      ctx.textAlign = 'right';
      ctx.fillText(`Floor Rotates Beneath (${res.precessionRate}°/hr)`, w - 14, 20);
      return;
    }

    // Perspective Science Museum Dome View
    const cx = w / 2;
    const domeTopY = 18;
    const floorY = h - 54;

    // Warm museum dome backdrop
    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, '#0f172a');
    bgGrad.addColorStop(0.55, '#1e293b');
    bgGrad.addColorStop(1, '#090d16');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    // Tall arched glass museum dome ribs
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.22)';
    ctx.lineWidth = 1.5;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(cx, domeTopY);
      ctx.quadraticCurveTo(cx + i * (w * 0.16), h * 0.22, cx + i * (w * 0.24), floorY + 12);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
    ctx.beginPath();
    ctx.arc(cx, domeTopY + 8, Math.min(w * 0.44, 220), 0, Math.PI);
    ctx.stroke();

    // Soft museum spotlight cone from ceiling
    const lightGrad = ctx.createRadialGradient(cx, domeTopY + 10, 6, cx, floorY, w * 0.42);
    lightGrad.addColorStop(0, 'rgba(253, 230, 138, 0.18)');
    lightGrad.addColorStop(1, 'rgba(253, 230, 138, 0)');
    ctx.fillStyle = lightGrad;
    ctx.fillRect(0, 0, w, h);

    // Circular museum floor in perspective
    const rx = Math.min(w * 0.38, 175);
    const ry = 42;
    const { bobX } = drawCompassRing(ctx, cx, floorY, rx, ry, floorRotRad, swingPhase, true);

    // Long suspension wire from museum dome
    const bobY = floorY - 26 - Math.abs(Math.sin(swingPhase)) * 12;
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx, domeTopY);
    ctx.lineTo(bobX, bobY);
    ctx.stroke();

    // Ceiling mount
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(cx, domeTopY, 5, 0, Math.PI * 2);
    ctx.fill();

    // Large gleaming brass Foucault bob
    const bobGrad = ctx.createRadialGradient(bobX - 5, bobY - 5, 2, bobX, bobY, 16);
    bobGrad.addColorStop(0, '#fef08a');
    bobGrad.addColorStop(0.6, '#d97706');
    bobGrad.addColorStop(1, '#78350f');
    ctx.fillStyle = bobGrad;
    ctx.beginPath();
    ctx.arc(bobX, bobY, 15, 0, Math.PI * 2);
    ctx.fill();

    // Museum telemetry HUD
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`Lat: ${res.latitude}° · ω = ${res.precessionRate}°/hr`, 14, 22);
    ctx.fillStyle = '#7dd3fc';
    ctx.font = '600 10px Inter, system-ui, sans-serif';
    ctx.fillText(`Simulated Day: ${res.simHours.toFixed(1)} hr · Apparent Shift: ${res.precessionAngle}°`, 14, 38);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#6ee7b7';
    const rotLabel = res.latitude > 0 ? 'Earth rotates CCW (view from N)' : (res.latitude < 0 ? 'Earth rotates CW (view from S)' : 'Equator: 0°/hr horizontal shift');
    ctx.fillText(rotLabel, w - 14, 22);
  }

  function describe(state) {
    const res = compute(state.params.foucault);
    return `Foucault Pendulum at latitude ${res.latitude}°: Earth rotates beneath the fixed inertial swing plane, producing an apparent precession rate of ${res.precessionRate}°/hr (simulated time ${res.simHours} hr, floor shift ${res.precessionAngle}°).`;
  }

  function onKeyDown(key, state) {
    const H = root.PhysicsLab.Helpers;
    const p = state.params.foucault;
    if (key === 'ArrowRight') { p.latitude = H.snapToStep(p.latitude + 5, 1, -90, 90); return true; }
    if (key === 'ArrowLeft') { p.latitude = H.snapToStep(p.latitude - 5, 1, -90, 90); return true; }
    if (key === 'ArrowUp') { p.simSpeed = H.snapToStep(p.simSpeed + 10, 5, 5, 120); return true; }
    if (key === 'ArrowDown') { p.simSpeed = H.snapToStep(p.simSpeed - 10, 5, 5, 120); return true; }
    if (key === ' ') { state.paused = !state.paused; return true; }
    return false;
  }

  function needsAnimation(state) {
    return state.hasRun && !state.paused && !root.PhysicsLab.Helpers.prefersReducedMotion();
  }

  const FoucaultSim = {
    OMEGA_EARTH_DEG_HR,
    LOCATIONS,
    compute,
    draw,
    describe,
    onKeyDown,
    needsAnimation
  };
  root.PhysicsLab = root.PhysicsLab || {};
  root.PhysicsLab.Sims = root.PhysicsLab.Sims || {};
  root.PhysicsLab.Sims.foucault = FoucaultSim;
  if (typeof module !== 'undefined' && module.exports) module.exports = FoucaultSim;
})(typeof window !== 'undefined' ? window : globalThis);
