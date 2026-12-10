# PhysicsLab — Predict, Run & Explain Simulator

An offline-first, zero-backend interactive physics lab built for **PromptWars (Google for Developers × Hack2skill, hosted by 7Blocks)** that helps students move from memorizing formulas to genuine conceptual understanding through hands-on experimentation.

> **Live Demo & Self-Test Report**
> - **Hosted App:** `https://<your-username>.github.io/<repo-name>/` *(update after enabling GitHub Pages below)*
> - **In-Browser Automated Test Report:** Open `tests/report.html` (or click **Self-Test Report** in the footer) to run all physics + security tests live.

## Problem

Most students learn physics by memorizing equations ($R = \frac{v^2\sin 2\theta}{g}$, $V = IR$, $T = 2\pi\sqrt{L/g}$, $\omega = \Omega \sin\phi$) without ever testing their intuition. Traditional school labs require physical equipment, while many online simulators act as open sandboxes with no pedagogical guidance—leaving common misconceptions (like *"a heavier pendulum swings slower"* or *"60° goes farther than 45°"*) unchallenged.

## Solution

**PhysicsLab** guides every experiment through a **5-step scientific loop** plus a **30-second Quick Start onboarding strip**:

1. **Goal** — A concrete challenge to solve.
2. **Predict First (Ghost Overlay)** — Students lock in a prediction before seeing the answer; their guess renders as an amber dashed ghost directly on the canvas.
3. **Run & Interact** — Students test by dragging apparatus directly on the canvas (cannon barrel, rheostat wiper & circuit switch, pendulum bob) or using sliders/keyboard controls, while watching a **live relationship graph** update in real time.
4. **Misconception-Aware Explanation** — Targeted feedback explains *why* their specific guess matched or lost to reality.
5. **Quick Concept Check** — A 3-question localized check marks Step 5 complete (green checkmark) and updates the **Concepts Understood** screen offline.

## What's new in v2

**New look: "Lab Notebook".** Graph-paper background, ink outlines, sticker badges, chunky press-down buttons, hand-written annotations, and a **Paper / Night** theme toggle in the header. Fonts (Bricolage Grotesque, DM Sans, Caveat, JetBrains Mono) are bundled in `/fonts`, so the strict CSP and offline use are unchanged. The simulation canvases stay dark on purpose: they read like little screens in the notebook.

**Projectile Motion now has 5 modes** (tab bar above the goal strip):

| Mode | What it teaches |
| :--- | :--- |
| 🔬 Classic Lab | Range vs angle, now with a 0.5 s stroboscope: equal sideways gaps, uneven vertical gaps |
| 🐦 Angry Fort | Max range at 45° (original Fun Way) |
| 🏏 **Cricket Six** | Launch from bat height, clear a jumping fielder AND a boundary rope. Best angle is a bit under 45° because the bat is above the ground. 3 levels |
| 🍱 **Tiffin Drop** | Horizontal launch. A twin tiffin is dropped at the same instant; faint level lines prove both fall together. Aim by computing fall time first. 3 levels |
| 🗑️ **Bin Shot** | Why basketball players shoot with arc: flat throws have a zero-width landing window, steep lobs have a wide one. Level 3 adds Sir as an obstacle. 3 levels |

Every game mode has: predict-first ghost trajectory, drag-to-aim handle, keyboard control, level picker with ★ ratings (fewer attempts = more stars), and a live **x(t) / y(t)** graph that shows "straight line = constant speed, curve = gravity". Game text is currently English-only (like the pendulum exhibits).

Game logic lives in `js/sims/arcade.js` (pure physics is unit-tested in `tests/physics.test.js`).

## Key Features

- **100% Offline, Zero Backend & Strict Security:** Pure HTML, CSS, and modular vanilla JavaScript with inline SVG icons—no CDNs, no database, no login, no cookies, no tracking.
- **3 Interactive Labs + ✨ Fun Way Challenges + 2 Museum Exhibits:**
  - **Projectile Motion (+ ✨ Fun Way Slingshot Fort):** Drag the cannon aim handle to adjust angle & speed; live *Range vs. Angle* graph; Fun Way places an Angry-Bird-style target fort at exact max range $R_{\max} = v^2/g$.
  - **Ohm's Law Circuit (+ ✨ Fun Way Neon Stage Power-Up):** Drag the rheostat wiper handle, toggle the ON/OFF switch, watch electron flow & bulb glow, inspect the *Current vs. Resistance* curve, or switch to Fun Way to tune the circuit to **0.60 A** and light up a Neon Concert Stage.
  - **Simple Pendulum + 2 Museum Exhibits:**
    - **Classic Pendulum:** Grab and drag the bob; bust the mass myth with a live *Period vs. Length* graph.
    - **🕰️ Giant Grandfather Clock:** Oversized wooden clock with glass cabinet, Roman-numeral ticking hands, string-length ruler, drag-and-release brass bob, 7 live physics metrics (including KE/PE), and live *Angle vs. Time* wave.
    - **🌍 Earth in Motion — The Foucault Pendulum:** Museum glass dome, fixed inertial swing plane vs. rotating compass floor ($\omega = \Omega \sin\phi$), Equator/Kolkata/London/North Pole presets, Top-Down View, and 3-City Comparison Mode.
- **30-Second Quick Start Onboarding:** Dismissible 4-step guide at the top of the Concept Library (reopenable anytime via **Quick Tour**).
- **Concept Library with Filters:** Filterable by **Subject**, **Topic**, and **Difficulty** (`Beginner` / `Intermediate`).
- **3 Languages:** Full English (`EN`), Hindi (`हिन्दी`), and Bengali (`বাংলা`) support.
- **Teacher Assignment Links:** Generate URL-encoded assignments (`?sim=projectile&note=...`) with strict input sanitization and zero backend.
- **Accessible by Default:** Keyboard-operable canvas (`Arrow` keys + `Space`/`Enter`), skip link, WCAG AA dark-theme contrast, modal focus trap, live ARIA descriptions, and `prefers-reduced-motion` support.

## Security, Privacy & Threat Model

See [`SECURITY.md`](SECURITY.md) for the full threat model:
- **Strict Content Security Policy (CSP):** `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'none';` — zero inline scripts, zero inline event handlers, zero inline styles, zero third-party CDNs.
- **Sanitized URL & DOM Handling:** URL parameters (`sim`, `note`) are allowlist-validated and sanitized (`Helpers.validateSimKey`, `Helpers.sanitizeText`), and rendered via `.textContent`.
- **Privacy-First Local Storage:** Stores only anonymous lab completion booleans, badges, and `0..3` quiz scores via strict schema filtering (`State.sanitizeStoredData`), with one-click **Reset Progress** and footer **Clear Local Data** controls.

## Problem Statement Mapping

| Requirement | How PhysicsLab Delivers |
| :--- | :--- |
| Concept library by subject / topic / difficulty | Filterable Concept Library (`Physics`, `Mechanics` / `Electricity` / `Oscillations`, `Beginner` / `Intermediate`) with status pills |
| Interactive controls | Synchronized range sliders + direct canvas dragging (cannon, rheostat, switch, pendulum bob) + keyboard controls |
| Live results | Live KPI cards (masked until Run), real-time Canvas physics, and 1 live scientific graph per lab |
| Guided experiment (goal + steps + questions) | Goal strip, checkable 3-step numbered **Steps to Try**, and 3-question Concept Check per lab |
| Explanations & hints | Misconception-specific explanations + 3-level progressive hints |
| Laptop & phone browser, no special equipment | Responsive CSS layout verified on desktop & mobile; touch-friendly pointer events; 100% offline |
| Optional: Teacher activities | Sanitized URL-encoded Teacher Assignment Link modal & classroom banner |
| Optional: Progress tracking & privacy | Dedicated **Concepts Understood** screen + 4 badges + one-click local storage wipe |
| Optional: Accessibility | Full keyboard navigation, visible focus, WCAG AA contrast, ARIA live descriptions, reduced-motion mode |
| Optional: Predict-first challenge mode | Required prediction step with amber ghost overlay before Run unlocks |

## Project Structure

```text
physicslab/
├── index.html
├── README.md
├── SECURITY.md               # Security & privacy threat model
├── assets/
│   └── hero-exhibit.png      # Showcase exhibit artwork
├── css/
│   ├── base.css              # Theme tokens, WCAG AA contrast, focus, reduced-motion
│   ├── layout.css            # Responsive desktop & mobile grids
│   └── components.css        # Panels, onboarding, filters, privacy banner, footer
├── data/
│   ├── translations.js       # Complete EN / HI / BN dictionaries
│   └── quizzes.js            # Subject/topic/difficulty metadata, quizzes, control defaults
├── js/
│   ├── icons.js              # Offline inline SVG icons
│   ├── helpers.js            # Math, XSS escaping, URL sanitization, canvas DPR
│   ├── state.js              # Schema-validated localStorage persistence
│   ├── graph.js              # Live Canvas graph renderer (incl. Angle-Time & Foucault)
│   ├── ui.js                 # DOM rendering & ARIA canvas descriptions
│   ├── app.js                # Controller, animation loop, drag & keyboard events
│   └── sims/
│       ├── projectile.js     # Projectile physics + Fun Way slingshot fort
│       ├── ohm.js            # Ohm's Law physics + Fun Way Neon Concert Stage
│       ├── pendulum.js       # Classic Pendulum + Giant Grandfather Clock
│       └── foucault.js       # Earth in Motion — Foucault Pendulum
└── tests/
    ├── physics.test.js       # Automated Node.js physics & security test suite
    ├── report.html           # Live in-browser Self-Test & Security Report
    └── report.js             # Browser test runner
```

## How to Run & Test Locally

1. **Offline (no server needed):** Extract the folder and double-click `index.html` in any modern browser.
2. **With a local dev server (optional):**
   ```bash
   python3 -m http.server 8080
   ```
3. **Run automated tests:**
   - **CLI (Node.js 16+):** `node tests/physics.test.js`
   - **In Browser:** Open `tests/report.html` (or click **Self-Test Report** in the footer).

## Deploy to GitHub Pages (HTTPS)

1. Push the full contents of `physicslab/` to a public GitHub repository (with `index.html` at the repository root).
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch** (`main`, `/ (root)`), then click **Save**.
4. Your HTTPS-hosted PhysicsLab will be live at `https://<your-username>.github.io/<repo-name>/`.
