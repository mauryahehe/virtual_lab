/* PhysicsLab — Shared Helpers (Math, Safe Numbers, Security/Sanitization, Canvas, Pointer, Motion, Toast) */
(function (root) {
  function safeNumber(val, fallback) {
    const n = Number(val);
    return Number.isFinite(n) ? n : fallback;
  }

  function clamp(val, min, max) {
    const n = safeNumber(val, min);
    return Math.min(max, Math.max(min, n));
  }

  function snapToStep(val, step, min, max) {
    const safeStep = Math.max(0.0001, safeNumber(step, 1));
    const snapped = Math.round(safeNumber(val, min) / safeStep) * safeStep;
    const decimals = (String(safeStep).split('.')[1] || '').length;
    return Number(clamp(snapped, min, max).toFixed(decimals));
  }

  function distance(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  }

  function escapeHTML(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function sanitizeText(str, maxLen) {
    const limit = safeNumber(maxLen, 180);
    return String(str == null ? '' : str)
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/[<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, limit);
  }

  function validateSimKey(key, allowedKeys) {
    const list = Array.isArray(allowedKeys) && allowedKeys.length
      ? allowedKeys
      : ['projectile', 'ohm', 'pendulum'];
    return list.includes(key) ? key : null;
  }

  function prefersReducedMotion() {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) {
      return false;
    }
  }

  function setupCanvas(canvas) {
    if (!canvas || !canvas.parentElement) return null;
    try {
      const rect = canvas.parentElement.getBoundingClientRect();
      const w = Math.max(260, Math.floor(rect.width));
      const h = Math.max(200, Math.floor(rect.height));
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      return { ctx, w, h };
    } catch (e) {
      return null;
    }
  }

  function drawLabGrid(ctx, w, h) {
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.08)';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 24; y < h; y += 28) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
  }

  function getCanvasPointer(canvas, evt) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: evt.clientX - rect.left,
      y: evt.clientY - rect.top
    };
  }

  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = sanitizeText(msg, 200);
    el.classList.remove('hidden');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.add('hidden'), 2800);
  }

  const Helpers = {
    safeNumber,
    clamp,
    snapToStep,
    distance,
    escapeHTML,
    sanitizeText,
    validateSimKey,
    prefersReducedMotion,
    setupCanvas,
    drawLabGrid,
    getCanvasPointer,
    showToast
  };
  root.PhysicsLab = root.PhysicsLab || {};
  root.PhysicsLab.Helpers = Helpers;
  if (typeof module !== 'undefined' && module.exports) module.exports = Helpers;
})(typeof window !== 'undefined' ? window : globalThis);
