# Road to Australian PR: journey tracker

An animated, iPhone-friendly tracker for the 189/190 skilled migration journey (physiotherapist main applicant, software engineer partner), from the APC Interim Certificate to landing in Australia.

- `index.html` is the page: hero with flight arc and countdown, the APEP-style pathway flow, up-next cards, every task by phase, a sideways timeline, a points meter and a budget donut.
- `data.js` holds every phase, task, date, owner and cost. Edit it to add or change tasks; keep each `id` stable so saved ticks still match.

Live copy: published as a claude.ai artifact, where ticks sync across devices through the artifact's database. Opened anywhere else (GitHub Pages at https://yashaggarwal85d.github.io/relocation/, or a local file) the ticks are saved in that browser only.

Fees were checked on 11 Dec 2026 at A$1 ≈ ₹65. Anything marked "est." is an estimate; confirm on the official page before paying.

## The 3D world

The background and the Play button use the oil-paint demo by Patch (https://patch.gg/blendi/oil-paint; code MIT, art CC0, Rapier Apache-2.0; see world/LICENCE-NOTES.md). `world/` is its built copy; `world-src/` is the source with small additions for this page (`src/tracker.js`: background mode, play/stop messages; touch stick and jump button in `src/figure/input.js`). To rebuild: copy `public/figure/*.glb` from `world/figure/` into `world-src/public/figure/`, then `npm install && npm run build` in `world-src/` and copy `dist/` over `world/`.

Day (6 am to 6 pm local time) shows the autumn wood, night shows the aurora. Add `?world=aurora` or `?world=autumn` to the address to pick one.
