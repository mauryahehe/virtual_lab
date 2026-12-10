/* PhysicsLab — Projectile Motion Simulation (Classic + Fun Way Target Challenge) */
(function (root) {
  function safeNum(val, fallback) {
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function compute(params) {
    const p = params || {};
    const angle = Math.min(89, Math.max(1, safeNum(p.angle, 30)));
    const speed = Math.max(0, safeNum(p.speed, 25));
    const gravity = Math.max(0.5, safeNum(p.gravity, 9.8));
    const rad = (angle * Math.PI) / 180;
    const flightTime = (2 * speed * Math.sin(rad)) / gravity;
    const range = (speed * speed * Math.sin(2 * rad)) / gravity;
    const maxH = (speed * speed * Math.sin(rad) * Math.sin(rad)) / (2 * gravity);
    const targetRange = (speed * speed) / gravity; // Max range at 45°
    const hitTarget = Math.abs(range - targetRange) <= Math.max(1.8, targetRange * 0.03);
    return {
      flightTime: +flightTime.toFixed(2),
      range: +range.toFixed(1),
      maxH: +maxH.toFixed(1),
      targetRange: +targetRange.toFixed(1),
      hitTarget
    };
  }

  function getLayout(w, h, params, chosen) {
    const groundY = h - 34;
    const startX = 46;
    const rad = (params.angle * Math.PI) / 180;
    const g = Math.max(0.5, params.gravity);

    const maxTheoryRange = (params.speed * params.speed) / g;
    const actualH = (params.speed * params.speed * Math.sin(rad) * Math.sin(rad)) / (2 * g);
    let ghostH = 0;
    if (chosen && chosen.ghostAngle) {
      const gRad = (chosen.ghostAngle * Math.PI) / 180;
      ghostH = (params.speed * params.speed * Math.sin(gRad) * Math.sin(gRad)) / (2 * g);
    }
    const maxSpanX = Math.max(85, maxTheoryRange * 1.12);
    const maxSpanY = Math.max(35, Math.max(actualH, ghostH, maxTheoryRange * 0.35) * 1.2);
    const scale = Math.min((w - 86) / maxSpanX, (groundY - 26) / maxSpanY);

    const handleDist = 42 + ((params.speed - 10) / 25) * 44;
    const handleX = startX + Math.cos(rad) * handleDist;
    const handleY = groundY - Math.sin(rad) * handleDist;

    return { groundY, startX, scale, rad, g, handleX, handleY, maxTheoryRange };
  }

  function drawFunBackdrop(ctx, w, h, groundY, targetX, hitNow) {
    // Twilight sky & grassy ground
    const sky = ctx.createLinearGradient(0, 0, 0, groundY);
    sky.addColorStop(0, '#0c1e3a');
    sky.addColorStop(1, '#1e3a5f');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, groundY);

    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, groundY, w, h - groundY);
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(0, groundY, w, 4);

    // Target wooden fort + piggy at exact max range (45° landing spot)
    const fx = Math.min(w - 28, targetX);
    if (!hitNow) {
      // Wooden tower
      ctx.fillStyle = '#b45309';
      ctx.fillRect(fx - 14, groundY - 26, 28, 26);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = 2;
      ctx.strokeRect(fx - 14, groundY - 26, 28, 26);
      // Green target piggy
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(fx, groundY - 35, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#14532d';
      ctx.beginPath();
      ctx.arc(fx - 3.5, groundY - 37, 1.8, 0, Math.PI * 2);
      ctx.arc(fx + 3.5, groundY - 37, 1.8, 0, Math.PI * 2);
      ctx.fill();
      // Target flag label
      ctx.fillStyle = '#fde68a';
      ctx.font = 'bold 10px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('TARGET', fx, groundY - 50);
    } else {
      // Celebratory star burst on direct hit!
      ctx.fillStyle = '#fde047';
      for (let i = 0; i < 8; i += 1) {
        const a = (i * Math.PI) / 4;
        ctx.beginPath();
        ctx.arc(fx + Math.cos(a) * 18, groundY - 22 + Math.sin(a) * 18, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 12px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('BOOM! DIRECT HIT!', fx, groundY - 46);
    }
  }

  function drawBird(ctx, x, y) {
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(x, y, 9, 0, Math.PI * 2);
    ctx.fill();
    // White belly & angry eyebrows + beak
    ctx.fillStyle = '#fef2f2';
    ctx.beginPath();
    ctx.arc(x + 2, y + 3, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.moveTo(x + 8, y - 1);
    ctx.lineTo(x + 14, y + 1);
    ctx.lineTo(x + 8, y + 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(x + 4, y - 2, 1.7, 0, Math.PI * 2);
    ctx.fill();
  }

  function draw(ctx, w, h, state, chosen) {
    const p = state.params.projectile;
    const res = compute(p);
    const layout = getLayout(w, h, p, chosen);
    const { groundY, startX, scale, rad, g, handleX, handleY, maxTheoryRange } = layout;
    const reduced = root.PhysicsLab.Helpers.prefersReducedMotion();

    const totalT = (2 * p.speed * Math.sin(rad)) / g;
    const animDuration = Math.min(2.2, Math.max(0.65, totalT * 0.45));
    const progress = !state.hasRun ? 0 : (reduced ? 1 : Math.min(1, state.animT / animDuration));
    const targetX = startX + maxTheoryRange * scale;
    const hitNow = state.funMode && progress >= 0.98 && res.hitTarget;

    if (state.funMode) {
      drawFunBackdrop(ctx, w, h, groundY, targetX, hitNow);
    } else {
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(20, groundY);
      ctx.lineTo(w - 20, groundY);
      ctx.stroke();
    }

    // Distance ruler ticks
    const maxVisibleM = Math.floor((w - startX - 24) / scale);
    const tickStep = maxVisibleM > 300 ? 100 : (maxVisibleM > 140 ? 50 : 20);
    ctx.fillStyle = state.funMode ? '#f8fafc' : '#a8b8cc';
    ctx.font = '10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (let m = tickStep; m <= maxVisibleM; m += tickStep) {
      const tx = startX + m * scale;
      ctx.beginPath();
      ctx.moveTo(tx, groundY);
      ctx.lineTo(tx, groundY + 6);
      ctx.stroke();
      ctx.fillText(`${m}m`, tx, groundY + 18);
    }

    // Protractor arc
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.35)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(startX, groundY, 38, -Math.PI / 2, 0);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`${p.angle}°`, startX + 42, groundY - 8);

    // Ghost predicted trajectory
    if (chosen && chosen.ghostAngle) {
      const gRad = (chosen.ghostAngle * Math.PI) / 180;
      const gT = (2 * p.speed * Math.sin(gRad)) / g;
      ctx.save();
      ctx.setLineDash([6, 5]);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let i = 0; i <= 50; i += 1) {
        const tt = (gT * i) / 50;
        const x = startX + (p.speed * Math.cos(gRad) * tt) * scale;
        const y = groundY - (p.speed * Math.sin(gRad) * tt - 0.5 * g * tt * tt) * scale;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Actual trajectory
    if (progress > 0) {
      ctx.strokeStyle = state.funMode ? '#f8fafc' : '#38bdf8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      const steps = 60;
      let bx = startX;
      let by = groundY;
      const limit = Math.max(1, Math.floor(steps * progress));
      for (let i = 0; i <= limit; i += 1) {
        const tt = (totalT * i) / steps;
        bx = startX + (p.speed * Math.cos(rad) * tt) * scale;
        by = groundY - (p.speed * Math.sin(rad) * tt - 0.5 * g * tt * tt) * scale;
        if (i === 0) ctx.moveTo(bx, by);
        else ctx.lineTo(bx, by);
      }
      ctx.stroke();

      // Stroboscope: a dot every 0.5 s. Equal time gaps make the sideways spacing even (constant vx)
      // while the height changes unevenly (gravity), the picture students usually never see.
      const tNow = totalT * progress;
      for (let k = 1; k * 0.5 <= tNow + 1e-9; k += 1) {
        const tt = k * 0.5;
        const sx = startX + (p.speed * Math.cos(rad) * tt) * scale;
        const sy = groundY - (p.speed * Math.sin(rad) * tt - 0.5 * g * tt * tt) * scale;
        if (sy > groundY + 1) break;
        ctx.fillStyle = '#fffdf6';
        ctx.strokeStyle = '#1b1710';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.font = '9px "DM Sans", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(`${tt.toFixed(1)}s`, sx, sy - 8);
      }

      if (state.funMode) {
        drawBird(ctx, bx, by);
      } else {
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(bx, by, 7, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Interactive drag vector & launcher (Slingshot in Fun Way, Cannon in Classic)
    ctx.save();
    ctx.setLineDash([3, 3]);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(startX, groundY);
    ctx.lineTo(handleX, handleY);
    ctx.stroke();
    ctx.restore();

    if (state.funMode) {
      // Slingshot fork
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(startX, groundY);
      ctx.lineTo(startX, groundY - 16);
      ctx.lineTo(startX - 7, groundY - 26);
      ctx.moveTo(startX, groundY - 16);
      ctx.lineTo(startX + 7, groundY - 26);
      ctx.stroke();
      if (progress === 0) drawBird(ctx, startX, groundY - 20);
    } else {
      ctx.save();
      ctx.translate(startX, groundY);
      ctx.rotate(-rad);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(0, -5, 30, 10);
      ctx.restore();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath();
      ctx.arc(startX, groundY, 8, 0, Math.PI * 2);
      ctx.fill();
    }

    const isDragging = state.dragging === 'cannon';
    ctx.fillStyle = isDragging ? '#fde68a' : '#38bdf8';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(handleX, handleY, isDragging ? 9 : 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (state.funMode) {
      ctx.fillStyle = '#fef08a';
      ctx.font = 'bold 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';
      const statusTxt = !state.hasRun
        ? `Fun Way: Hit the fort at max range (${res.targetRange} m)!`
        : (res.hitTarget ? `DIRECT HIT at ${res.range} m! 45° unlocks maximum range!` : `Landed at ${res.range} m — target is at ${res.targetRange} m. Adjust angle!`);
      ctx.fillText(statusTxt, 14, 20);
    }
  }

  function describe(state) {
    const p = state.params.projectile;
    const res = compute(p);
    if (state.funMode) {
      if (!state.hasRun) {
        return `Fun Way Angry Bird slingshot aimed at ${p.angle}°, speed ${p.speed} m/s. Target fort sits at maximum range ${res.targetRange} m.`;
      }
      return res.hitTarget
        ? `Direct hit! Bird launched at ${p.angle}° landed at ${res.range} m and knocked down the target fort.`
        : `Bird launched at ${p.angle}° landed at ${res.range} m, short of the target fort at ${res.targetRange} m.`;
    }
    if (!state.hasRun) {
      return `Projectile cannon aimed at ${p.angle}°, speed ${p.speed} m/s, gravity ${p.gravity} m/s². Select a prediction and run the experiment to launch.`;
    }
    return `Projectile launched at ${p.angle}°, ${p.speed} m/s (g = ${p.gravity} m/s²): horizontal range ${res.range} m, max height ${res.maxH} m, flight time ${res.flightTime} s.`;
  }

  function onKeyDown(key, state) {
    const H = root.PhysicsLab.Helpers;
    const p = state.params.projectile;
    if (key === 'ArrowRight') { p.angle = H.snapToStep(p.angle + 5, 5, 15, 80); return true; }
    if (key === 'ArrowLeft') { p.angle = H.snapToStep(p.angle - 5, 5, 15, 80); return true; }
    if (key === 'ArrowUp') { p.speed = H.snapToStep(p.speed + 1, 1, 10, 35); return true; }
    if (key === 'ArrowDown') { p.speed = H.snapToStep(p.speed - 1, 1, 10, 35); return true; }
    return false;
  }

  function onPointerDown(pt, w, h, state) {
    const p = state.params.projectile;
    const layout = getLayout(w, h, p, null);
    const H = root.PhysicsLab.Helpers;
    if (H.distance(pt.x, pt.y, layout.handleX, layout.handleY) <= 24 ||
        H.distance(pt.x, pt.y, layout.startX, layout.groundY) <= 36) {
      state.dragging = 'cannon';
      return true;
    }
    return false;
  }

  function onPointerMove(pt, w, h, state) {
    if (state.dragging !== 'cannon') return false;
    const H = root.PhysicsLab.Helpers;
    const groundY = h - 34;
    const startX = 46;
    const dx = Math.max(4, pt.x - startX);
    const dy = Math.max(4, groundY - pt.y);
    const angleDeg = (Math.atan2(dy, dx) * 180) / Math.PI;
    const dist = Math.hypot(dx, dy);
    const speedRaw = 10 + ((dist - 42) / 44) * 25;

    state.params.projectile.angle = H.snapToStep(angleDeg, 5, 15, 80);
    state.params.projectile.speed = H.snapToStep(speedRaw, 1, 10, 35);
    return true;
  }

  function onPointerUp(state) {
    if (state.dragging === 'cannon') {
      state.dragging = null;
      return true;
    }
    return false;
  }

  function needsAnimation(state) {
    if (!state.hasRun || state.paused || root.PhysicsLab.Helpers.prefersReducedMotion()) return false;
    const p = state.params.projectile;
    const rad = (p.angle * Math.PI) / 180;
    const totalT = (2 * p.speed * Math.sin(rad)) / Math.max(0.5, p.gravity);
    const animDuration = Math.min(2.2, Math.max(0.65, totalT * 0.45));
    return state.animT < animDuration + 0.05;
  }

  const ProjectileSim = { compute, draw, describe, onKeyDown, onPointerDown, onPointerMove, onPointerUp, needsAnimation };
  root.PhysicsLab = root.PhysicsLab || {};
  root.PhysicsLab.Sims = root.PhysicsLab.Sims || {};
  root.PhysicsLab.Sims.projectile = ProjectileSim;
  if (typeof module !== 'undefined' && module.exports) module.exports = ProjectileSim;
})(typeof window !== 'undefined' ? window : globalThis);
