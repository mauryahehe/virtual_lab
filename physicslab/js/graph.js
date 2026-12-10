/* PhysicsLab — Live Scientific Graph Renderer (Offline Canvas, All Modes) */
(function (root) {
  function drawAxes(ctx, pad, plotW, plotH, xLabel, yLabel, xTicks, yTicks, xMin, xMax, yMin, yMax) {
    const x0 = pad.left;
    const y0 = pad.top + plotH;

    ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
    ctx.lineWidth = 1;
    ctx.fillStyle = '#a8b8cc';
    ctx.font = '10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'right';

    yTicks.forEach((yv) => {
      const py = y0 - ((yv - yMin) / Math.max(0.0001, yMax - yMin)) * plotH;
      ctx.beginPath();
      ctx.moveTo(x0, py);
      ctx.lineTo(x0 + plotW, py);
      ctx.stroke();
      ctx.fillText(Number.isInteger(yv) ? String(yv) : yv.toFixed(1), x0 - 6, py + 3);
    });

    ctx.textAlign = 'center';
    xTicks.forEach((xv) => {
      const px = x0 + ((xv - xMin) / Math.max(0.0001, xMax - xMin)) * plotW;
      ctx.beginPath();
      ctx.moveTo(px, pad.top);
      ctx.lineTo(px, y0);
      ctx.stroke();
      ctx.fillText(Number.isInteger(xv) ? String(xv) : xv.toFixed(1), px, y0 + 14);
    });

    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x0, pad.top);
    ctx.lineTo(x0, y0);
    ctx.lineTo(x0 + plotW, y0);
    ctx.stroke();

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '600 10px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(xLabel, x0 + plotW / 2, y0 + 28);

    ctx.save();
    ctx.translate(14, pad.top + plotH / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(yLabel, 0, 0);
    ctx.restore();
  }

  function drawPoint(ctx, px, py, color, label) {
    ctx.fillStyle = color;
    ctx.strokeStyle = '#020617';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(px, py, 5.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    if (label) {
      ctx.font = 'bold 10px Inter, system-ui, sans-serif';
      const textW = ctx.measureText(label).width;
      const bx = Math.min(ctx.canvas.clientWidth - textW - 14, Math.max(46, px + 8));
      const by = Math.max(18, py - 8);
      ctx.fillStyle = 'rgba(2, 6, 23, 0.88)';
      ctx.fillRect(bx - 4, by - 11, textW + 8, 15);
      ctx.fillStyle = color;
      ctx.textAlign = 'left';
      ctx.fillText(label, bx, by);
    }
  }

  function draw(canvas, state, dict) {
    const H = root.PhysicsLab.Helpers;
    const stage = H.setupCanvas(canvas);
    if (!stage) return;
    const { ctx, w, h } = stage;

    const pad = { top: 18, right: 20, bottom: 36, left: 48 };
    const plotW = Math.max(120, w - pad.left - pad.right);
    const plotH = Math.max(80, h - pad.top - pad.bottom);

    if (!state.hasRun) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#a8b8cc';
      ctx.font = '600 12px Inter, system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(dict.graphLocked, w / 2, h / 2 + 4);
      return;
    }

    const sim = state.sim;

    // Arcade game modes: x(t) and y(t) stacked
    if (sim === 'projectile' && root.PhysicsLab.Sims && root.PhysicsLab.Sims.arcade && root.PhysicsLab.Sims.arcade.isArcade(state.projectileMode)) {
      root.PhysicsLab.Sims.arcade.drawGraph(ctx, w, h, state);
      return;
    }

    // 1. Foucault Pendulum: Precession Rate omega (°/hr) vs Latitude (°)
    if (sim === 'pendulum' && state.pendulumMode === 'foucault') {
      const p = state.params.foucault;
      const xMin = -90;
      const xMax = 90;
      const yMin = -16;
      const yMax = 16;
      drawAxes(ctx, pad, plotW, plotH, 'Latitude (°)', 'ω (°/hr)', [-90, -45, 0, 45, 90], [-15, -7.5, 0, 7.5, 15], xMin, xMax, yMin, yMax);

      // Zero line
      const zeroY = pad.top + plotH * 0.5;
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
      ctx.beginPath();
      ctx.moveTo(pad.left, zeroY);
      ctx.lineTo(pad.left + plotW, zeroY);
      ctx.stroke();

      // Sine curve: omega = 15.041 * sin(lat)
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let lat = xMin; lat <= xMax; lat += 2) {
        const om = 15.04107 * Math.sin((lat * Math.PI) / 180);
        const px = pad.left + ((lat - xMin) / (xMax - xMin)) * plotW;
        const py = pad.top + plotH - ((om - yMin) / (yMax - yMin)) * plotH;
        if (lat === xMin) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      const curOm = 15.04107 * Math.sin((p.latitude * Math.PI) / 180);
      const cpx = pad.left + ((p.latitude - xMin) / (xMax - xMin)) * plotW;
      const cpy = pad.top + plotH - ((curOm - yMin) / (yMax - yMin)) * plotH;
      drawPoint(ctx, cpx, cpy, '#fbbf24', `${p.latitude}°, ${curOm.toFixed(1)}°/hr`);
      return;
    }

    // 2. Grandfather Clock: Live Angle (deg) vs Time (s) wave
    if (sim === 'pendulum' && state.pendulumMode === 'grandfather') {
      const p = state.params.pendulum;
      const g = Math.max(0.5, p.gravity);
      const T = 2 * Math.PI * Math.sqrt(p.length / g);
      const omega = (2 * Math.PI) / T;
      const ampDeg = Math.max(5, Math.abs(((p.releaseAngle || 0.55) * 180) / Math.PI));
      const yMax = Math.ceil(ampDeg / 10) * 10 + 5;
      const yMin = -yMax;
      const windowSec = 8;
      const tEnd = Math.max(windowSec, state.animT);
      const tStart = tEnd - windowSec;

      drawAxes(
        ctx, pad, plotW, plotH,
        'Time t (s)', 'Angle θ (°)',
        [tStart, tStart + 2, tStart + 4, tStart + 6, tEnd],
        [yMin, 0, yMax],
        tStart, tEnd, yMin, yMax
      );

      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      const samples = 90;
      for (let i = 0; i <= samples; i += 1) {
        const tt = tStart + (windowSec * i) / samples;
        const deg = (((p.releaseAngle || 0.55) * Math.cos(omega * tt)) * 180) / Math.PI;
        const px = pad.left + ((tt - tStart) / windowSec) * plotW;
        const py = pad.top + plotH - ((deg - yMin) / (yMax - yMin)) * plotH;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      const curDeg = (((p.releaseAngle || 0.55) * Math.cos(omega * state.animT)) * 180) / Math.PI;
      const cpx = pad.left + ((state.animT - tStart) / windowSec) * plotW;
      const cpy = pad.top + plotH - ((curDeg - yMin) / (yMax - yMin)) * plotH;
      drawPoint(ctx, cpx, cpy, '#38bdf8', `t=${state.animT.toFixed(1)}s, ${curDeg.toFixed(0)}°`);
      return;
    }

    const chosen = dict.sims[sim].options.find((o) => o.id === state.selectedPrediction);

    if (sim === 'projectile') {
      const p = state.params.projectile;
      const g = Math.max(0.5, p.gravity);
      const xMin = 15;
      const xMax = 80;
      const maxR = (p.speed * p.speed) / g;
      const yMax = Math.max(20, Math.ceil((maxR * 1.15) / 10) * 10);
      const yTicks = [0, yMax * 0.25, yMax * 0.5, yMax * 0.75, yMax];
      const xTicks = [15, 30, 45, 60, 75];

      drawAxes(ctx, pad, plotW, plotH, dict.graphs.projectile.xAxis, dict.graphs.projectile.yAxis, xTicks, yTicks, xMin, xMax, 0, yMax);

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let deg = xMin; deg <= xMax; deg += 1) {
        const r = (p.speed * p.speed * Math.sin((2 * deg * Math.PI) / 180)) / g;
        const px = pad.left + ((deg - xMin) / (xMax - xMin)) * plotW;
        const py = pad.top + plotH - (r / yMax) * plotH;
        if (deg === xMin) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      if (chosen && chosen.ghostAngle) {
        const gr = (p.speed * p.speed * Math.sin((2 * chosen.ghostAngle * Math.PI) / 180)) / g;
        const gpx = pad.left + ((chosen.ghostAngle - xMin) / (xMax - xMin)) * plotW;
        const gpy = pad.top + plotH - (gr / yMax) * plotH;
        drawPoint(ctx, gpx, gpy, '#fbbf24', `${chosen.ghostAngle}°`);
      }

      const curR = (p.speed * p.speed * Math.sin((2 * p.angle * Math.PI) / 180)) / g;
      const cpx = pad.left + ((p.angle - xMin) / (xMax - xMin)) * plotW;
      const cpy = pad.top + plotH - (curR / yMax) * plotH;
      drawPoint(ctx, cpx, cpy, '#38bdf8', `${p.angle}°, ${curR.toFixed(1)}m`);
      return;
    }

    if (sim === 'ohm') {
      const p = state.params.ohm;
      const xMin = 5;
      const xMax = 40;
      const maxI = p.voltage / xMin;
      const yMax = Math.max(1, Math.ceil(maxI * 1.15));
      const yTicks = [0, yMax * 0.25, yMax * 0.5, yMax * 0.75, yMax];
      const xTicks = [5, 10, 20, 30, 40];

      drawAxes(ctx, pad, plotW, plotH, dict.graphs.ohm.xAxis, dict.graphs.ohm.yAxis, xTicks, yTicks, xMin, xMax, 0, yMax);

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let r = xMin; r <= xMax; r += 0.5) {
        const curI = p.switchClosed === false ? 0 : p.voltage / r;
        const px = pad.left + ((r - xMin) / (xMax - xMin)) * plotW;
        const py = pad.top + plotH - (curI / yMax) * plotH;
        if (r === xMin) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      if (chosen && chosen.ghostI !== undefined && chosen.ghostI <= yMax) {
        const gpy = pad.top + plotH - (chosen.ghostI / yMax) * plotH;
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(pad.left, gpy);
        ctx.lineTo(pad.left + plotW, gpy);
        ctx.stroke();
        ctx.restore();
      }

      const curI = p.switchClosed === false ? 0 : p.voltage / p.resistance;
      const cpx = pad.left + ((p.resistance - xMin) / (xMax - xMin)) * plotW;
      const cpy = pad.top + plotH - (curI / yMax) * plotH;
      drawPoint(ctx, cpx, cpy, '#38bdf8', `${p.resistance}Ω, ${curI.toFixed(2)}A`);
      return;
    }

    // Classic Pendulum: Period T(L)
    const p = state.params.pendulum;
    const g = Math.max(0.5, p.gravity);
    const xMin = 0.5;
    const xMax = 3.0;
    const maxT = 2 * Math.PI * Math.sqrt(xMax / g);
    const yMax = Math.max(2, Math.ceil(maxT * 1.15));
    const yTicks = [0, yMax * 0.25, yMax * 0.5, yMax * 0.75, yMax];
    const xTicks = [0.5, 1.0, 1.5, 2.0, 2.5, 3.0];

    drawAxes(ctx, pad, plotW, plotH, dict.graphs.pendulum.xAxis, dict.graphs.pendulum.yAxis, xTicks, yTicks, xMin, xMax, 0, yMax);

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let l = xMin; l <= xMax + 0.001; l += 0.05) {
      const tVal = 2 * Math.PI * Math.sqrt(l / g);
      const px = pad.left + ((l - xMin) / (xMax - xMin)) * plotW;
      const py = pad.top + plotH - (tVal / yMax) * plotH;
      if (l === xMin) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    const curT = 2 * Math.PI * Math.sqrt(p.length / g);
    const cpx = pad.left + ((p.length - xMin) / (xMax - xMin)) * plotW;
    const cpy = pad.top + plotH - (curT / yMax) * plotH;
    drawPoint(ctx, cpx, cpy, '#38bdf8', `L=${p.length}m, T=${curT.toFixed(2)}s`);
  }

  root.PhysicsLab = root.PhysicsLab || {};
  root.PhysicsLab.Graph = { draw };
  if (typeof module !== 'undefined' && module.exports) module.exports = { draw };
})(typeof window !== 'undefined' ? window : globalThis);
