# PhysicsLab — Predict, Run & Explain Simulator

An offline-first, zero-login interactive physics lab built for **PromptWars (Google for Developers × Hack2skill, hosted by 7Blocks)** that helps students move from memorizing formulas to understanding them through hands-on experimentation.

- **Live Demo:** https://virtuallab-physicslab.vercel.app/
- **Live Test Report:** https://virtuallab-physicslab.vercel.app/tests/report.html

## Screenshots

<!-- Replace the links below with your screenshot filenames or drag-and-drop images directly in GitHub -->
[assets/hero-exhibit.png]

## How It Works

Every lab follows a **5-step Predict → Run → Explain loop**:
1. **Goal** — A clear challenge to explore.
2. **Predict First** — Lock in a guess to draw an amber ghost overlay on the canvas.
3. **Run & Drag Live** — Drag apparatus directly on the canvas with a live scientific graph.
4. **Misconception Feedback** — Explains *why* your guess matched or missed reality, with 3 progressive hints.
5. **Quick Concept Check** — 3-question check that tracks mastery locally.

## Key Features

- **3 Interactive Labs + ✨ Fun Way:**
  - **Projectile Motion** — Drag-to-aim cannon, Earth/Mars/Moon gravity, live *Range vs. Angle* graph, and Fun Way Slingshot Fort.
  - **Ohm's Law Circuit** — Draggable rheostat, ON/OFF switch, live *Current vs. Resistance* graph, and Fun Way 0.60 A Neon Stage Power-Up.
  - **Simple Pendulum** — Classic Pendulum, **Giant Grandfather Clock**, and **Earth in Motion: Foucault Pendulum** (Equator, Kolkata, London, North Pole & 3-City Comparison).
- **3 Languages:** English, हिन्दी, and বাংলা.
- **Built for Classrooms:** 100% offline vanilla HTML/CSS/JS (zero backend, zero CDNs), filterable Concept Library, URL-encoded Teacher Links, WCAG AA accessibility, strict CSP security ([`SECURITY.md`](SECURITY.md)), and **24 automated tests**.

## Run Locally

Double-click `index.html` in any browser (works 100% offline), or run:

```bash
python3 -m http.server 8080
node tests/physics.test.js
