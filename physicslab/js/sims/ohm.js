/* PhysicsLab — Ohm's Law Circuit Simulation + 3 Interactive Game Modes (Neon Stage, Don't Blow the Fuse!, Sleepy Robot Charger) */
(function (root) {
  const FUN_TARGET_CURRENT = 0.60;
  const FUN_TOLERANCE = 0.03;

  const FUSE_LEVELS = [
    { name: 'Hostel Kettle', minI: 0.70, maxI: 1.00, brief: 'Boil Maggi water! Keep current between 0.70 A and 1.00 A — go above 1.00 A and you trip the hostel MCB!' },
    { name: 'Gaming PC Rig', minI: 1.10, maxI: 1.50, brief: 'Power the RGB rig! Hit 1.10 A–1.50 A without letting the magic blue smoke out above 1.50 A!' },
    { name: 'Diwali Lights', minI: 0.75, maxI: 0.85, brief: 'Precision mode! Keep the fairy lights glowing at 0.75 A–0.85 A. Above 0.85 A pops the fuse!' }
  ];

  const ROBOT_LEVELS = [
    { name: 'Morning Coffee', targetP: 12.0, tol: 1.5, brief: 'Wake up Robo-Chai! Dial power P = V·I to 12 W (±1.5 W) so he stops snoring.' },
    { name: 'Turbo Vacuum', targetP: 18.0, tol: 2.0, brief: 'Clean the hostel room! Feed Robo-Chai 18 W (±2 W) — not asleep, not disco-overheated!' },
    { name: 'Exam All-Nighter', targetP: 24.0, tol: 2.5, brief: 'Boss level! Deliver 24 W (±2.5 W) to unlock peak study mode without frying his circuits!' }
  ];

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

  function evaluateFuse(params, levelIdx) {
    const lvl = FUSE_LEVELS[Math.max(0, Math.min(FUSE_LEVELS.length - 1, safeNum(levelIdx, 0)))];
    const res = compute(params);
    if (!res.switchClosed) {
      return { status: 'off', win: false, blown: false, level: lvl, msg: 'Switch is OFF — flip it ON to power the appliance!' };
    }
    if (res.current > lvl.maxI) {
      return { status: 'blown', win: false, blown: true, level: lvl, msg: `BOOM! ${res.current.toFixed(2)} A blew the ${lvl.maxI.toFixed(2)} A fuse! Hostel lights out — raise R or lower V!` };
    }
    if (res.current >= lvl.minI) {
      return { status: 'win', win: true, blown: false, level: lvl, msg: `SAFE & POWERED! ${res.current.toFixed(2)} A is right inside ${lvl.minI.toFixed(2)}–${lvl.maxI.toFixed(2)} A. Fuse intact!` };
    }
    return { status: 'low', win: false, blown: false, level: lvl, msg: `Too weak (${res.current.toFixed(2)} A < ${lvl.minI.toFixed(2)} A) — lower resistance R or raise voltage V!` };
  }

  function evaluateRobot(params, levelIdx) {
    const lvl = ROBOT_LEVELS[Math.max(0, Math.min(ROBOT_LEVELS.length - 1, safeNum(levelIdx, 0)))];
    const res = compute(params);
    if (!res.switchClosed || res.power < lvl.targetP - lvl.tol) {
      return { status: 'sleepy', win: false, level: lvl, msg: `Zzz... Robo-Chai is asleep (${res.power.toFixed(1)} W < ${lvl.targetP} W). Give him more power!` };
    }
    if (res.power > lvl.targetP + lvl.tol) {
      return { status: 'overheat', win: false, level: lvl, msg: `BZZT! OVERCAFFEINATED (${res.power.toFixed(1)} W > ${lvl.targetP} W)! Raise R or lower V!` };
    }
    return { status: 'happy', win: true, level: lvl, msg: `BEEP BOOP! ⚡ ${res.power.toFixed(1)} W locked! Robo-Chai is wide awake and ready!` };
  }

  function getLayout(w, h, params) {
    const cx = w / 2;
    const cy = h / 2 + 16;
    const rw = Math.min(340, w - 104);
    const rh = 128;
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

  function getOhmMode(state) {
    if (state.ohmMode) return state.ohmMode;
    return state.funMode ? 'stage' : 'classic';
  }

  function drawFunStageBackdrop(ctx, w, h, state, phys) {
    const I = phys.current;
    const hit = isFunTargetHit(state.params.ohm);
    const overload = phys.switchClosed && I > FUN_TARGET_CURRENT + FUN_TOLERANCE;

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#0c1638');
    bg.addColorStop(0.6, '#091229');
    bg.addColorStop(1, '#020617');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    if (phys.switchClosed && I > 0) {
      const alpha = Math.min(0.24, 0.05 + I * 0.16);
      const beamColor = hit ? `rgba(52, 211, 153, ${alpha})` : (overload ? `rgba(244, 63, 94, ${alpha})` : `rgba(56, 189, 248, ${alpha})`);
      ctx.fillStyle = beamColor;
      ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(w * 0.42, h); ctx.lineTo(w * 0.16, h); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(w - 24, 0); ctx.lineTo(w * 0.84, h); ctx.lineTo(w * 0.58, h); ctx.closePath(); ctx.fill();
    }

    ctx.save();
    ctx.font = '800 12px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = hit ? '#6ee7b7' : (overload ? '#fda4af' : '#7dd3fc');
    ctx.fillText('⚡ NEON CONCERT STAGE', 14, 22);
    ctx.restore();

    const barW = Math.min(148, w * 0.34);
    const barX = w - barW - 14;
    const barY = 12;
    const barH = 10;
    const fillRatio = Math.min(1, I / 1.2);
    const targetX = barX + (FUN_TARGET_CURRENT / 1.2) * barW;

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(barX, barY, barW, barH);
    ctx.fillStyle = hit ? '#34d399' : (overload ? '#fb7185' : '#38bdf8');
    ctx.fillRect(barX, barY, barW * fillRatio, barH);
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(targetX, barY - 3); ctx.lineTo(targetX, barY + barH + 3); ctx.stroke();

    ctx.font = 'bold 10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'right';
    let statusMsg = 'Target: 0.60 A (Switch OFF)';
    let statusColor = '#94a3b8';
    if (phys.switchClosed) {
      if (!state.hasRun) { statusMsg = 'Target: 0.60 A · Predict & Run!'; statusColor = '#fde68a'; }
      else if (hit) { statusMsg = '★ STAGE LIT! 0.60 A LOCKED!'; statusColor = '#6ee7b7'; }
      else if (overload) { statusMsg = `OVERLOAD (${I.toFixed(2)} A) — raise R or lower V`; statusColor = '#fda4af'; }
      else { statusMsg = `TOO DIM (${I.toFixed(2)} A) — lower R or raise V`; statusColor = '#7dd3fc'; }
    }
    ctx.fillStyle = statusColor;
    ctx.fillText(statusMsg, w - 14, 36);
  }

  function drawFuseOverlay(ctx, w, h, state, layout) {
    const lvlIdx = state.ohmLevel || 0;
    const ev = evaluateFuse(state.params.ohm, lvlIdx);
    const blown = state.hasRun && ev.blown;

    // Header HUD
    ctx.fillStyle = blown ? '#fda4af' : (ev.win && state.hasRun ? '#6ee7b7' : '#7dd3fc');
    ctx.font = '800 12px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`💥 FUSE CHALLENGE: ${ev.level.name}`, 14, 22);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 10px Inter, system-ui, sans-serif';
    ctx.fillText(`Safe Zone: ${ev.level.minI.toFixed(2)}–${ev.level.maxI.toFixed(2)} A  |  Blows > ${ev.level.maxI.toFixed(2)} A`, w - 14, 22);

    // Glass Fuse Cartridge at top center (replaces plain bulb visual)
    const fx = layout.cx;
    const fy = layout.top;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = blown ? '#fb7185' : (ev.win && state.hasRun ? '#34d399' : '#38bdf8');
    ctx.lineWidth = 2.5;
    ctx.fillRect(fx - 26, fy - 11, 52, 22);
    ctx.strokeRect(fx - 26, fy - 11, 52, 22);

    // Metal end caps
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(fx - 30, fy - 12, 7, 24);
    ctx.fillRect(fx + 23, fy - 12, 7, 24);

    if (blown) {
      // Snapped fuse wire + comic sparks + smoke puffs!
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(fx - 22, fy); ctx.lineTo(fx - 6, fy - 5);
      ctx.moveTo(fx + 22, fy); ctx.lineTo(fx + 6, fy + 5);
      ctx.stroke();

      // Comic smoke clouds
      ctx.fillStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.beginPath(); ctx.arc(fx - 8, fy - 24, 11, 0, Math.PI * 2); ctx.arc(fx + 8, fy - 28, 13, 0, Math.PI * 2); ctx.fill();

      // Comic BOOM! badge
      ctx.fillStyle = '#f43f5e';
      ctx.font = '800 13px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('💥 POP! FUSE BLOWN!', fx, fy - 22);
    } else {
      // Intact glowing filament
      ctx.strokeStyle = ev.win && state.hasRun ? '#34d399' : '#fde68a';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(fx - 22, fy);
      ctx.quadraticCurveTo(fx, fy - 6, fx + 22, fy);
      ctx.stroke();
      if (state.hasRun && ev.win) {
        ctx.fillStyle = '#6ee7b7';
        ctx.font = '800 11px Inter, system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('★ SAFE! FUSE INTACT!', fx, fy - 20);
      }
    }

    // Bottom status bar
    ctx.textAlign = 'center';
    ctx.font = 'bold 11px Inter, system-ui, sans-serif';
    ctx.fillStyle = blown ? '#fda4af' : (ev.win && state.hasRun ? '#6ee7b7' : '#cbd5e1');
    ctx.fillText(state.hasRun ? ev.msg : `Predict & Run to power ${ev.level.name} without blowing the fuse!`, w / 2, h - 10);
  }

  function drawRobotOverlay(ctx, w, h, state, layout) {
    const lvlIdx = state.ohmLevel || 0;
    const ev = evaluateRobot(state.params.ohm, lvlIdx);
    const rx = layout.cx;
    const ry = layout.cy - 2;
    const wobble = (state.hasRun && ev.status === 'overheat' && !root.PhysicsLab.Helpers.prefersReducedMotion())
      ? Math.sin(state.animT * 28) * 4 : 0;

    ctx.fillStyle = ev.win && state.hasRun ? '#6ee7b7' : (ev.status === 'overheat' && state.hasRun ? '#fda4af' : '#7dd3fc');
    ctx.font = '800 12px Inter, system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`🤖 ROBO-CHAI: ${ev.level.name}`, 14, 22);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 10px Inter, system-ui, sans-serif';
    ctx.fillText(`Target Power: ${ev.level.targetP} W (±${ev.level.tol} W)`, w - 14, 22);

    // Cute cartoon robot head inside the circuit loop!
    ctx.save();
    ctx.translate(rx + wobble, ry);
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = ev.win && state.hasRun ? '#34d399' : (ev.status === 'overheat' && state.hasRun ? '#fb7185' : '#38bdf8');
    ctx.lineWidth = 2.5;
    ctx.fillRect(-26, -22, 52, 42);
    ctx.strokeRect(-26, -22, 52, 42);

    // Antenna
    ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, -32); ctx.stroke();
    ctx.fillStyle = ev.win && state.hasRun ? '#34d399' : (ev.status === 'overheat' && state.hasRun ? '#fb7185' : '#38bdf8');
    ctx.beginPath(); ctx.arc(0, -34, 4, 0, Math.PI * 2); ctx.fill();

    // Eyes & expression based on physics state!
    ctx.fillStyle = '#f8fafc';
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2;
    if (!state.hasRun || ev.status === 'sleepy') {
      // Closed sleepy eyes + Zzz
      ctx.beginPath(); ctx.moveTo(-14, -4); ctx.lineTo(-6, -4); ctx.moveTo(6, -4); ctx.lineTo(14, -4); ctx.stroke();
      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 11px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('Zzz...', 30, -16);
    } else if (ev.status === 'overheat') {
      // Dizzy X eyes + steam!
      ctx.strokeStyle = '#fda4af';
      ctx.beginPath();
      ctx.moveTo(-14, -8); ctx.lineTo(-6, 0); ctx.moveTo(-6, -8); ctx.lineTo(-14, 0);
      ctx.moveTo(6, -8); ctx.lineTo(14, 0); ctx.moveTo(14, -8); ctx.lineTo(6, 0);
      ctx.stroke();
      ctx.fillStyle = '#fda4af';
      ctx.font = 'bold 10px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('🔥 TOO MUCH!', 30, -14);
    } else {
      // Happy glowing eyes + big smile!
      ctx.fillStyle = '#6ee7b7';
      ctx.beginPath(); ctx.arc(-10, -5, 4, 0, Math.PI * 2); ctx.arc(10, -5, 4, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#6ee7b7';
      ctx.beginPath(); ctx.arc(0, 4, 8, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
      ctx.font = 'bold 10px Inter, system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('⚡ BEEP BOOP!', 30, -14);
    }
    ctx.restore();

    ctx.textAlign = 'center';
    ctx.font = 'bold 11px Inter, system-ui, sans-serif';
    ctx.fillStyle = ev.win && state.hasRun ? '#6ee7b7' : (ev.status === 'overheat' && state.hasRun ? '#fda4af' : '#cbd5e1');
    ctx.fillText(state.hasRun ? ev.msg : `Predict & Run to feed Robo-Chai ${ev.level.targetP} W!`, w / 2, h - 10);
  }

  function draw(ctx, w, h, state, chosen) {
    const p = state.params.ohm;
    const phys = compute(p);
    const I = phys.current;
    const mode = getOhmMode(state);
    const reduced = root.PhysicsLab.Helpers.prefersReducedMotion();
    const layout = getLayout(w, h, p);
    const { cx, cy, rw, rh, left, top, rheoLeft, rheoWidth, rheoY, wiperX, switchX, switchY } = layout;

    if (mode === 'stage') {
      drawFunStageBackdrop(ctx, w, h, state, phys);
    }

    const fuseBlown = mode === 'fuse' && state.hasRun && evaluateFuse(p, state.ohmLevel || 0).blown;
    const activeFlow = phys.switchClosed && !fuseBlown;
    const hit = mode === 'stage' && isFunTargetHit(p);

    // Circuit wire loop
    ctx.strokeStyle = activeFlow ? (hit ? '#34d399' : '#38bdf8') : '#334155';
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

    // Electrons along wire loop
    if (activeFlow) {
      const speed = state.hasRun ? Math.min(2.6, 0.35 + I * 0.7) : 0.25;
      const offset = reduced ? 0 : state.animT * 70 * speed;
      const perim = 2 * (rw + rh);
      const count = 14;
      ctx.fillStyle = hit ? '#6ee7b7' : '#38bdf8';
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
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.fillRect(left - 24, cy - 22, 48, 44);
    ctx.strokeRect(left - 24, cy - 22, 48, 44);
    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 11px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`${p.voltage}V`, left, cy + 4);

    // Interactive Rheostat on bottom
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = '#7dd3fc';
    ctx.lineWidth = 2;
    ctx.fillRect(rheoLeft, rheoY - 13, rheoWidth, 26);
    ctx.strokeRect(rheoLeft, rheoY - 13, rheoWidth, 26);

    ctx.strokeStyle = 'rgba(125, 211, 252, 0.35)';
    ctx.lineWidth = 1;
    for (let x = rheoLeft + 10; x < rheoLeft + rheoWidth - 6; x += 8) {
      ctx.beginPath();
      ctx.moveTo(x, rheoY - 11);
      ctx.lineTo(x, rheoY + 11);
      ctx.stroke();
    }

    // Rheostat wiper handle
    const isDragging = state.dragging === 'rheostat';
    ctx.fillStyle = isDragging ? '#fde68a' : '#38bdf8';
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2;
    ctx.fillRect(wiperX - 8, rheoY - 21, 16, 14);
    ctx.strokeRect(wiperX - 8, rheoY - 21, 16, 14);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 11px Inter, system-ui, sans-serif';
    ctx.fillText(`${p.resistance} Ω`, cx, rheoY + 26);

    // Top component: Fuse cartridge in fuse mode, or glowing bulb otherwise
    if (mode === 'fuse') {
      drawFuseOverlay(ctx, w, h, state, layout);
    } else {
      if (activeFlow && I > 0) {
        const glow = Math.min(54, 12 + (p.voltage * I) * 1.45);
        const grad = ctx.createRadialGradient(cx, top, 4, cx, top, glow);
        if (mode === 'stage') {
          grad.addColorStop(0, hit ? 'rgba(52, 211, 153, 0.95)' : 'rgba(56, 189, 248, 0.95)');
          grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        } else {
          grad.addColorStop(0, 'rgba(251, 191, 36, 0.95)');
          grad.addColorStop(1, 'rgba(251, 191, 36, 0)');
        }
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, top, glow, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = activeFlow ? (mode === 'stage' ? (hit ? '#6ee7b7' : '#7dd3fc') : '#fef08a') : '#475569';
      ctx.beginPath();
      ctx.arc(cx, top, 12, 0, Math.PI * 2);
      ctx.fill();
    }

    if (mode === 'robot') {
      drawRobotOverlay(ctx, w, h, state, layout);
    }

    // Ammeter on right
    const meterX = left + rw;
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = fuseBlown ? '#fb7185' : '#34d399';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(meterX, cy, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = fuseBlown ? '#fda4af' : '#6ee7b7';
    ctx.font = 'bold 11px Inter, system-ui, sans-serif';
    ctx.fillText(state.hasRun ? (fuseBlown ? 'BLOWN' : `${I.toFixed(2)}A`) : '?.??A', meterX, cy + 4);

    if (chosen && chosen.ghostI !== undefined && mode === 'classic') {
      ctx.fillStyle = '#fde68a';
      ctx.font = '600 11px Inter, system-ui, sans-serif';
      ctx.fillText(`⟶ ${chosen.ghostI} A`, cx + 44, top - 24);
    }
  }

  function describe(state) {
    const p = state.params.ohm;
    const res = compute(p);
    const mode = getOhmMode(state);
    const sw = res.switchClosed ? 'closed (ON)' : 'open (OFF)';
    if (mode === 'fuse') {
      const ev = evaluateFuse(p, state.ohmLevel || 0);
      return `Don't Blow the Fuse (${ev.level.name}, ${p.voltage} V, ${p.resistance} Ω): ${state.hasRun ? ev.msg : `keep current inside ${ev.level.minI}–${ev.level.maxI} A.`}`;
    }
    if (mode === 'robot') {
      const ev = evaluateRobot(p, state.ohmLevel || 0);
      return `Sleepy Robot Charger (${ev.level.name}, ${p.voltage} V, ${p.resistance} Ω): ${state.hasRun ? ev.msg : `target power is ${ev.level.targetP} W.`}`;
    }
    if (mode === 'stage') {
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
    const mode = getOhmMode(state);
    if (mode === 'fuse' && state.hasRun && evaluateFuse(state.params.ohm, state.ohmLevel || 0).blown) return false;
    return state.hasRun && state.params.ohm.switchClosed !== false && !root.PhysicsLab.Helpers.prefersReducedMotion();
  }

  const OhmSim = {
    FUN_TARGET_CURRENT,
    FUSE_LEVELS,
    ROBOT_LEVELS,
    compute,
    isFunTargetHit,
    evaluateFuse,
    evaluateRobot,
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
