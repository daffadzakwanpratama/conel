# CONEL — Continue Evolution · Brand basics

## Palette
| Role | Hex | Source |
|---|---|---|
| Ink — dark background, wordmark on light | `#0E0E10` | Orbit gray-950 / --o-ink |
| Dark grey — reserve (dividers, dark surfaces) | `#26262C` | Orbit gray-800 |
| Grey — mark step 1 (dark) / step 2 (light); small text on light | `#63636C` | Orbit gray-550 |
| Mid grey — small text / tagline on dark | `#8A8A93` | Orbit gray-400 |
| Light grey — mark step 2 (dark) / step 1 (light) | `#A1A1AA` | Orbit gray-300 |
| Paper — light background | `#F8F8FA` | Orbit gray-50 |
| White — wordmark on dark; top square in the mono version | `#FFFFFF` | — |
| **Ember — the single accent** | `#F04E23` | CONEL |

Contrast: Ember on ink is 5.3:1 (OK for text). Ember on paper is 3.6:1 (large shapes only, never small text). The wordmark is about 19:1 on both backgrounds.

## Typography
- Inter Tight 600, uppercase "CONEL", tracking −0.02em. Use only this one family.
- Tagline / small caps: Inter Tight 500, uppercase, tracking 0.28em, grey (`#8A8A93` on dark, `#63636C` on light).

## Mark
Three rising squares, the steps of evolution, offset diagonally from bottom-left to top-right.
- Dark: `#63636C` → `#A1A1AA` → top square (`#FFFFFF` mono / `#F04E23` Ember).
- Light: `#A1A1AA` → `#63636C` → top square (`#0E0E10` mono / `#F04E23` Ember).

## Accent rules (Ember)
1. Ember goes only on the TOP square of the mark, plus at most tiny highlights (a dot or a short rule).
2. Keep Ember to about 5–10% of any layout at most.
3. Never use Ember for small text on light backgrounds. On dark it is fine.
4. Never use it for the wordmark, backgrounds, gradients, or large fills.
5. Backgrounds stay flat: ink or paper. No gradients, glow, or grain.

## Logo versions & files
- Official one-colour version: `final/` (black / grey / white). Use it for print and single-colour use.
- Ember accent version: `final_ember/` (re-render with `final_ember/gen.py`; `board.png` is the overview). It has two complete sets with the same file names and layouts:
  - `final_ember/dark/` — ink `#0E0E10` background, white wordmark, mark `#63636C` → `#A1A1AA` → Ember.
  - `final_ember/light/` — paper `#F8F8FA` background, ink wordmark, mark `#A1A1AA` → `#63636C` → Ember.
  - Each folder holds: `logo_conel_dark.png` / `logo_conel_light.png` (transparent, 2019×490), `logo_conel.svg` / `logo_conel_light.svg`, `mark_conel.svg` / `mark_conel_light.svg`, `wallpaper_desktop_3840x2160.png`, `wallpaper_phone_1170x2532.png`, `wa_profile_1080.png`, `wa_profile_preview_circle.png`.
- Clear space: at least the height of one square on every side. Minimum size: mark 24px, lockup 120px wide.
- SVGs embed Inter Tight for browsers. Outline the text before using them in print or design tools.
