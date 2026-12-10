# Security & Privacy Threat Model — PhysicsLab

PhysicsLab is designed as a **zero-backend, zero-login, offline-first static web application** for classrooms and self-study. Its architecture minimizes attack surface by design.

## Threat Model Summary

| Risk Area | Mitigation in PhysicsLab |
| :--- | :--- |
| **Account / Credential Exposure** | No authentication, no accounts, no passwords, and no server database. Zero personal data leaves the student's device. |
| **Third-Party Supply-Chain / CDN Tampering** | **Zero external CDNs, fonts, or scripts.** All CSS, JavaScript, and inline SVG icons are self-hosted local assets, eliminating external SRI dependency risks and guaranteeing 100% offline execution. |
| **Cross-Site Scripting (XSS) & Injection** | Enforces a **strict Content Security Policy (CSP)** (`default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; form-action 'none';`) with zero inline scripts, zero inline event handlers, and zero inline style attributes. |
| **Untrusted URL Parameters (`?sim=...&note=...`)** | `sim` is checked against a strict allowlist (`projectile`, `ohm`, `pendulum`) via `Helpers.validateSimKey()`. Teacher assignment `note` text is sanitized via `Helpers.sanitizeText()` (strips control chars and `< >`, caps at 180 chars) and rendered strictly via `.textContent`. |
| **Browser Storage (`localStorage`) Integrity & Privacy** | Stores **only** non-sensitive anonymous learning state: 4 boolean badges, lab completion booleans, best quiz scores (clamped `0..3`), and onboarding dismissal flag. `State.sanitizeStoredData()` strips any unexpected keys or PII on read and write. Users can wipe storage completely via **Reset Progress** or **Clear Local Data** (`localStorage.removeItem`). |
| **Transport Security** | Designed for static hosting over **HTTPS** (e.g., GitHub Pages or Vercel) or local offline `file://` use. |

## Verification

- **Node.js Automated Suite:** `node tests/physics.test.js`
- **Live Browser Self-Test Report:** Open `tests/report.html` (or click **Self-Test Report** in the app footer) to run all physics, sanitization, and privacy schema checks live under the active CSP.


## Theme preference

The Paper / Night toggle stores a single word (`paper` or `night`) under the localStorage key `physicslab_theme`. It holds no personal data and is read through an allowlist (anything other than `night` falls back to `paper`).
