# PhysicsLab — Predict, Run & Explain Simulator

An offline-first, zero-backend interactive physics lab built for **PromptWars (Google for Developers × Hack2skill, hosted by 7Blocks)** that helps students move from memorizing formulas to understanding them through hands-on experimentation.

- **Live Demo:** [PASTE YOUR LIVE DEMO URL]
- **Live Test Report:** Open `tests/report.html` (or click **Self-Test Report** in the app footer) to run all 24 physics & security tests in your browser.

## Problem & Solution

Most students memorize physics formulas ($R = \frac{v^2\sin 2\theta}{g}$, $V = IR$, $T = 2\pi\sqrt{L/g}$, $\omega = \Omega \sin\phi$) without ever testing their intuition.

**PhysicsLab** guides every experiment through a **5-step Predict → Run → Explain loop**:
1. **Goal** — A clear challenge to investigate.
2. **Predict First (Ghost Overlay)** — Students lock in a prediction before running; their guess draws as an amber dashed ghost on the canvas.
3. **Run & Interact** — Drag apparatus directly on the canvas (cannon barrel, rheostat wiper & switch, pendulum bob) or use sliders/keyboard controls with a **live relationship graph**.
4. **Misconception-Aware Feedback** — Explains *why* their guess matched or lost to real physics, backed by 3 progressive hints.
5. **3-Question Concept Check** — Updates the **Concepts Understood** progress screen offline.

## Key Features

- **3 Interactive Labs + ✨ Fun Way + 2 Museum Exhibits:**
  - **Projectile Motion:** Drag-to-aim cannon, Earth/Mars/Moon gravity, *Range vs. Angle* graph, and **Fun Way** max-range Slingshot Fort.
  - **Ohm's Law Circuit:** Draggable rheostat, ON/OFF switch, *Current vs. Resistance* graph, and **Fun Way** 0.60 A Neon Stage Power-Up.
  - **Simple Pendulum:** Classic Pendulum, **🕰️ Giant Grandfather Clock** (ticking hands, KE/PE telemetry, live *Angle vs. Time* wave), and **🌍 Earth in Motion: Foucault Pendulum** (Equator, Kolkata, London, North Pole presets, Top-Down View, and 3-City Comparison).
- **Concept Library & Onboarding:** Filterable by Subject, Topic, and Difficulty, with a dismissible 30-second Quick Start guide.
- **3 Languages:** Full **English**, **हिन्दी**, and **বাংলা** support.
- **Teacher Assignment Links:** Shareable `?sim=...&note=...` classroom links with zero backend.
- **Accessible & Offline-First:** Pure vanilla HTML, CSS, and modular JS—zero CDNs, zero login, WCAG AA contrast, keyboard canvas controls, live ARIA descriptions, and `prefers-reduced-motion` support.

## Security, Privacy & Testing

- **Strict CSP & Zero Inline Scripts:** Enforces `default-src 'self'; script-src 'self'; style-src 'self';` with sanitized URL parameters and schema-validated local-only `localStorage` (one-click **Clear Local Data**). See [`SECURITY.md`](SECURITY.md).
- **24 Automated Tests:** Verify all physics formulas, Fun Way targets, XSS sanitization, and privacy rules via `node tests/physics.test.js` or `tests/report.html`.

## Run Locally

Double-click `index.html` in any modern browser (works 100% offline), or run:

```bash
python3 -m http.server 8080
node tests/physics.test.js
