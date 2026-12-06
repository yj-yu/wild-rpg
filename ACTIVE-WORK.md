# ACTIVE-WORK — 야인시대 RPG (`wild-rpg`)
Updated: 2026-12-06

## Day 1 (M1) — Cel-Shaded 3D Cartoon Jongno Foundation (READY FOR VERIFICATION)
- Stack modernized to Vite 6 + TypeScript 5 + Three.js 0.175 ESM + Vitest (`base: './'`, `outDir: '_site'`), offline-deterministic `.github/workflows/pages.yml` updated.
- Implemented 4-band toon + rim + Ben-Day halftone shader & inverted-hull ink outlines (`src/engine/celMaterials.ts`, `renderer.ts`), dense 240×180m 1938 Jongno open-zone reusing `graphics/*.mjs` landmarks + Tram 381 + Gukbap Alley + Market + smashable crates (`src/world/`), 6-expression comic character rigs + CC0 Quaternius restyler (`src/entities/`), 3-hit punch + `"사딸라!"` shockwave + hitstop/shake/onomatopoeia (`src/fx/comicVfx.ts`), procedural 1930s Swing-Trot Web Audio (`src/engine/audio.ts`), desktop+mobile controls & HUD (`src/ui/`), and `window.__GAME_QA__` bridge.
- Verified: `npm run typecheck` (0 errors), `npm test` (4 files / 13 tests pass), `npm run build` (`_site/` clean), `python3 scripts/qa_browser.py --out-dir .qa-screenshots` (Desktop 1280×720 + Mobile 390×844 pass, 0 errors, 0.0000m drift, all 4 PNGs visually inspected).
- Next (Day 2 / M2): Slapstick parabolic knockback & tumble physics, upgraded `fight-state` street brawl system, freeze-frame manga panel `CutsceneDirector`, and versioned `etaverse.wild-rpg.v4` save/load.
