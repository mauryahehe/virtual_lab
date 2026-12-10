/* PhysicsLab — Ohm's Law Circuit Simulation (Physics + Canvas + Fun Way Neon Stage + Drag/Keyboard + Accessibility) */
(function (root) {
  const FUN_TARGET_CURRENT = 0.60;
  const FUN_TOLERANCE = 0.03;

  function safeNum(val, fallback) {
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function compute(params) {
    const p = params || {};
    const voltage = Math.max(0, safeNum(p.voltage, 12));
    const resistance = Math.max(1, safeNum(p.resistance, 10));
    const switchClosed = p.switchClosed !== false;
    const current = switchClosed ? voltage / resistance : 0;
    const power = voltage * current;
    return {
      current: +current.toFixed(2),
      power: +power.toFixed(1),
      resistance: +resistance.toFixed(0),
      switchClosed
    };
  }

  function isFunTargetHit(params) {
    const res = compute(params);
    return res.switchClosed && Math.abs(res.current - FUN_TARGET_CURRENT) <= FUN_TOLERANCE;
  }

  function getLayout(w, h, params) {
    const cx = w / 2;
    const cy = h / 2 + 12;
    const rw = Math.min(340, w - 104);
    const rh = 130;
    const left = cx - rw / 2;
    const top = cy - rh / 2;
    const rheoLeft = cx - 56;
    const rheoWidth = 112;
    const rheoY = top + rh;
    const ratio = (params.resistance - 5) / 35;
    const wiperX = rheoLeft + Math.max(0, Math.min(1, ratio)) * rheoWidth;
    const switchX = left + rw * 0.25;
    const switchY = top;
    return { cx, cy, rw, rh, left, top, rheoLeft, rheoWidth, rheoY, wiperX, switchX, switchY };
  }

  function drawFunStageBackdrop(ctx, w, h, state, phys) {
    const I = phys.current;
    const hit = isFunTargetHit(state.params.ohm);
    const overload = phys.switchClosed && I > FUN_TARGET_CURRENT + FUN_TOLERANCE;

    // Concert stage dark violet/midnight backdrop
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#130724');
    bg.addColorStop(0.6, '#0b1022');
    bg.addColorStop(1, '#020617');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Subtle concert spotlights from top corners when switch is ON
    if (phys.switchClosed && I > 0) {
      const alpha = Math.min(0.24, 0.05 + I * 0.16);
      const beamColor = hit ? `rgba(52, 211, 153, ${alpha})` : (overload ? `rgba(244, 63, 94, ${alpha})` : `rgba(236, 72, 153, ${alpha})`);
      ctx.fillStyle = beamColor;
      ctx.beginPath();
      ctx.moveTo(24, 0);
      ctx.lineTo(w * 0.42, h);
      ctx.lineTo(w * 0.16, h);
      ctx.closePath();
      ctx.fill();

      ctx.beginPath();
      ctx.moveTo(w - 24, 0);
      ctx.lineTo(w * 0.84, h);
      ctx.lineTo(w * 0.58, h);
      ctx.closePath();
      ctx.fill();
    }

    // Neon STAGE POWER sign at top left
    ctx.save();
    ctx.font = '800 12px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    if (phys.switchClosed && I > 0) {
      ctx.shadowColor = hit ? '#34d399' : (overload ? '#f43f5e' : '#ec4899');
      ctx.shadowBlur = hit ? 14 : Math.min(18, 4 + I * 10);
      ctx.fillStyle = hit ? '#6ee7b7' : (overload ? '#fda4af' : '#f9a8d4');
    } else {
      ctx.fillStyle = '#475569';
    }
    ctx.fillText('⚡ NEON STAGE POWER-UP', 14, 22);
    ctx.restore();

    // Target current challenge bar at top right
    const barW = Math.min(148, w * 0.34);
    const barX = w - barW - 14;
    const barY = 12;
    const barH = 10;
    const fillRatio = Math.min(1, I / 1.2);
    const targetX = barX + (FUN_TARGET_CURRENT / 1.2) * barW;

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = hit ? '#34d399' : (overload ? '#fb7185' : '#f472b6');
    ctx.fillRect(barX, barY, barW * fillRatio, barH);

    // Target marker notch at 0.60 A
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(targetX, barY - 3);
    ctx.lineTo(targetX, barY + barH + 3);
    ctx.stroke();

    ctx.font = 'bold 10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'right';
    let statusMsg = 'Target: 0.60 A (Switch OFF)';
    let statusColor = '#94a3b8';
    if (phys.switchClosed) {
      if (!state.hasRun) {
        statusMsg = 'Target: 0.60 A · Predict & Run!';
        statusColor = '#fde68a';
      } else if (hit) {
        statusMsg = '★ STAGE LIT! 0.60 A LOCKED!';
        statusColor = '#6ee7b7';
      } else if (overload) {
        statusMsg = `OVERLOAD (${I.toFixed(2)} A) — raise R or lower V`;
        statusColor = '#fda4af';
      } else {
        statusMsg = `TOO DIM (${I.toFixed(2)} A) — lower R or raise V`;
        statusColor = '#f9a8d4';
      }
    }
    ctx.fillStyle = statusColor;
    ctx.fillText(statusMsg, w - 14, 36);
  }

  function draw(ctx, w, h, state, chosen) {
    const p = state.params.ohm;
    const phys = compute(p);
    const I = phys.current;
    const reduced = root.PhysicsLab.Helpers.prefersReducedMotion();
    const { cx, cy, rw, rh, left, top, rheoLeft, rheoWidth, rheoY, wiperX, switchX, switchY } = getLayout(w, h, p);

    if (state.funMode) {
      drawFunStageBackdrop(ctx, w, h, state, phys);
    }

    const hit = state.funMode && isFunTargetHit(p);

    // Circuit wire loop
    ctx.strokeStyle = phys.switchClosed ? (state.funMode ? (hit ? '#34d399' : '#c084fc') : '#64748b') : '#334155';
    ctx.lineWidth = 4;
    ctx.strokeRect(left, top, rw, rh);

    // Interactive circuit switch
    ctx.fillStyle = '#020617';
    ctx.fillRect(switchX - 18, switchY - 12, 36, 24);
    ctx.fillStyle = '#a8b8cc';
    ctx.beginPath();
    ctx.arc(switchX - 12, switchY, 4, 0, Math.PI * 2);
    ctx.arc(switchX + 12, switchY, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = phys.switchClosed ? '#34d399' : '#fb7185';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(switchX - 12, switchY);
    if (phys.switchClosed) ctx.lineTo(switchX + 12, switchY);
    else ctx.lineTo(switchX + 10, switchY - 13);
    ctx.stroke();
    ctx.fillStyle = phys.switchClosed ? '#6ee7b7' : '#fecdd3';
    ctx.font = 'bold 10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(phys.switchClosed ? 'ON' : 'OFF', switchX, switchY - 16);

    // Electrons along wire loop (static positions if prefers-reduced-motion)
    if (phys.switchClosed) {
      const speed = state.hasRun ? Math.min(2.6, 0.35 + I * 0.7) : 0.25;
      const offset = reduced ? 0 : state.animT * 70 * speed;
      const perim = 2 * (rw + rh);
      const count = 14;
      ctx.fillStyle = state.funMode ? (hit ? '#6ee7b7' : '#f472b6') : '#38bdf8';
      for (let i = 0; i < count; i++) {
        const d = ((i / count) * perim + offset) % perim;
        let ex;
        let ey;
        if (d < rw) { ex = left + d; ey = top; }
        else if (d < rw + rh) { ex = left + rw; ey = top + (d - rw); }
        else if (d < 2 * rw + rh) { ex = left + rw - (d - rw - rh); ey = top + rh; }
        else { ex = left; ey = top + rh - (d - 2 * rw - rh); }
        ctx.beginPath();
        ctx.arc(ex, ey, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Battery on left
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = state.funMode ? '#f472b6' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.fillRect(left - 24, cy - 22, 48, 44);
    ctx.strokeRect(left - 24, cy - 22, 48, 44);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${p.voltage}V`, left, cy + 4);

    // Interactive Rheostat on bottom
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#a5b4fc';
    ctx.lineWidth = 2;
    ctx.fillRect(rheoLeft, rheoY - 13, rheoWidth, 26);
    ctx.strokeRect(rheoLeft, rheoY - 13, rheoWidth, 26);

    ctx.strokeStyle = 'rgba(199, 210, 254, 0.35)';
    ctx.lineWidth = 1;
    for (let x = rheoLeft + 10; x < rheoLeft + rheoWidth - 6; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, rheoY - 11);
      ctx.lineTo(x, rheoY + 11);
      ctx.stroke();
    }

    // Rheostat wiper handle
    const isDragging = state.dragging === 'rheostat';
    ctx.fillStyle = isDragging ? '#fde68a' : '#a5b4fc';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2;
    ctx.fillRect(wiperX - 8, rheoY - 21, 16, 14);
    ctx.strokeRect(wiperX - 8, rheoY - 21, 16, 14);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px Inter, system-ui, sans-serif';
    ctx.fillText(`${p.resistance} Ω`, cx, rheoY + 28);

    // Bulb / Neon Stage Lamp on top
    if (phys.switchClosed && I > 0) {
      const glow = Math.min(54, 12 + (p.voltage * I) * 1.45);
      const grad = ctx.createRadialGradient(cx, top, 4, cx, top, glow);
      if (state.funMode) {
        grad.addColorStop(0, hit ? 'rgba(52, 211, 153, 0.95)' : 'rgba(236, 72, 153, 0.95)');
        grad.addColorStop(1, 'rgba(236, 72, 153, 0)');
      } else {
        grad.addColorStop(0, 'rgba(251, 191, 36, 0.95)');
        grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, top, glow, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = phys.switchClosed ? (state.funMode ? (hit ? '#6ee7b7' : '#f9a8d4') : '#fef08a') : '#475569';
    ctx.beginPath();
    ctx.arc(cx, top, 12, 0, Math.PI * 2);
    ctx.fill();

    // Ammeter on right
    const meterX = left + rw;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(meterX, cy, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#6ee7b7';
    ctx.font = 'bold 11px Inter, system-ui, sans-serif';
    ctx.fillText(state.hasRun ? `${I.toFixed(2)}A` : '?.??A', meterX, cy + 4);

    if (chosen && chosen.ghostI !== undefined) {
      ctx.fillStyle = '#fde68a';
      ctx.font = '600 11px Inter, system-ui, sans-serif';
      ctx.fillText(`⟶ ${chosen.ghostI} A`, cx + 44, top - 24);
    }
  }

  function describe(state) {
    const p = state.params.ohm;
    const res = compute(p);
    const sw = res.switchClosed ? 'closed (ON)' : 'open (OFF)';
    if (state.funMode) {
      if (!state.hasRun) {
        return `Neon Stage Power-Up (${p.voltage} V, ${p.resistance} Ω, switch ${sw}): predict current and run the experiment to tune the stage to 0.60 A.`;
      }
      const hitText = isFunTargetHit(p) ? 'Target 0.60 A locked—the Neon Concert Stage is lit!' : `Aim for 0.60 A (currently ${res.current.toFixed(2)} A).`;
      return `Neon Stage Power-Up (${p.voltage} V, ${p.resistance} Ω, switch ${sw}): current is ${res.current.toFixed(2)} A, power is ${res.power.toFixed(1)} W. ${hitText}`;
    }
    if (!state.hasRun) {
      return `Ohm's Law circuit with ${p.voltage} V battery, ${p.resistance} Ω rheostat, and switch ${sw}. Predict current and run the experiment to reveal the ammeter reading.`;
    }
    return `Ohm's Law circuit (${p.voltage} V, ${p.resistance} Ω, switch ${sw}): current is ${res.current.toFixed(2)} A and bulb power is ${res.power.toFixed(1)} W.`;
  }

  function onKeyDown(key, state) {
    const H = root.PhysicsLab.Helpers;
    const p = state.params.ohm;
    if (key === 'ArrowRight') { p.resistance = H.snapToStep(p.resistance + 1, 1, 5, 40); return true; }
    if (key === 'ArrowLeft') { p.resistance = H.snapToStep(p.resistance - 1, 1, 5, 40); return true; }
    if (key === 'ArrowUp') { p.voltage = H.snapToStep(p.voltage + 1, 1, 2, 24); return true; }
    if (key === 'ArrowDown') { p.voltage = H.snapToStep(p.voltage - 1, 1, 2, 24); return true; }
    if (key === ' ' || key === 'Enter') { p.switchClosed = !p.switchClosed; return true; }
    return false;
  }

  function onPointerDown(pt, w, h, state) {
    const p = state.params.ohm;
    const layout = getLayout(w, h, p);
    const H = root.PhysicsLab.Helpers;

    if (H.distance(pt.x, pt.y, layout.switchX, layout.switchY) <= 24) {
      p.switchClosed = !p.switchClosed;
      return true;
    }

    if (pt.x >= layout.rheoLeft - 14 && pt.x <= layout.rheoLeft + layout.rheoWidth + 14 &&
        Math.abs(pt.y - layout.rheoY) <= 28) {
      state.dragging = 'rheostat';
      onPointerMove(pt, w, h, state);
      return true;
    }
    return false;
  }

  function onPointerMove(pt, w, h, state) {
    if (state.dragging !== 'rheostat') return false;
    const p = state.params.ohm;
    const layout = getLayout(w, h, p);
    const H = root.PhysicsLab.Helpers;
    const ratio = H.clamp((pt.x - layout.rheoLeft) / layout.rheoWidth, 0, 1);
    p.resistance = H.snapToStep(5 + ratio * 35, 1, 5, 40);
    return true;
  }

  function onPointerUp(state) {
    if (state.dragging === 'rheostat') {
      state.dragging = null;
      return true;
    }
    return false;
  }

  function needsAnimation(state) {
    return state.hasRun && state.params.ohm.switchClosed !== false && !root.PhysicsLab.Helpers.prefersReducedMotion();
  }

  const OhmSim = {
    FUN_TARGET_CURRENT,
    compute,
    isFunTargetHit,
    draw,
    describe,
    onKeyDown,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    needsAnimation
  };
  root.PhysicsLab = root.PhysicsLab || {};
  root.PhysicsLab.Sims = root.PhysicsLab.Sims || {};
  root.PhysicsLab.Sims.ohm = OhmSim;
  if (typeof module !== 'undefined' && module.exports) module.exports = OhmSim;
})(typeof window !== 'undefined' ? window : globalThis);
