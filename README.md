# Sunlight & Dawn: Eclipse of the Cul-de-Sac

A 16-bit retro-modern side-scrolling action-platformer built with HTML5 Canvas, vanilla JavaScript, CSS, and procedural Web Audio.

## How to Play Locally

- **Single-File Play:** Open `PLAY_SUNLIGHT_AND_DAWN.html` directly in any modern browser.
- **Serve Source / GitHub Pages:** Serve the repository root (with `index.html`) over HTTP, or enable **GitHub Pages** on the `main` branch (`/ (root)`).

## Controls

- **Move:** `A` / `D` or Left / Right Arrow keys
- **Jump:** `Space` / `W` (or Up Arrow)
- **Primary Attack:** `J` / `Z`
- **Special Skill:** `K` / `X`
- **Swap Hero:** `C`
- **Dash / Dodge:** `Shift`
- **Pause / Controls Menu:** `Esc`
- **Gamepad:** Plug-and-play controller support (`A` Jump, `X` Attack, `B` Special, `Y` Interact, `LB` Swap, `RB` Cycle, `RT` Dash)

## Rebuilding the Single-File Bundle

To regenerate `PLAY_SUNLIGHT_AND_DAWN.html` after editing `index.html`, `styles.css`, `src/`, or `assets/`:

```bash
node bundle.js
```
