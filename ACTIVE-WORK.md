# ACTIVE-WORK — WILD RPG
Updated: 2026-12-05

- ID: WILD-FIGHT-003 / QA-001 (P1), verify. RIG-004 (P0), blocked.
- Baseline main: 814c95b4e3a5c5fc10093b0e3800efa69495139b; public push permission verified, no open PR.
- Scope: story-state, story runtime, fight runtime, story tests and existing browser gate. No change to pinned WORLD engine, map, assets, other repos or hub.
- Change SHA: commit containing this checkpoint (git log -- ACTIVE-WORK.md). Persist arena HP/stamina low-water marks on action, hits, guard drain and pagehide; never reward an interrupted match.
- Last known good Pages: run 47481409813, SHA 814c95b4e3a5c5fc10093b0e3800efa69495139b, job 145553008048. Native Node model/story/guild/fight/material, actual desktop/mobile chronicle and arena input/visibility smoke, Pages deploy all passed in logs.
- RIG-004: KAIST candidate run 47483988363 failed the Avatar syntax and actual browser smoke step; deploy skipped. WORLD upstream/player.js and WILD runtime/engine/player.js remain blob 21472abe380ff9cd31e35fbc90d19d44f57a149a. No unverified propagation.
- New verification: 153 story/fight assertion calls passed in V8 with equivalent assert bindings; both runtime JS modules parsed. Added real input browser persistence assertion; native Node and actual browser/Pages new run pending.
- Next single task: inspect new run step logs and Pages SHA; address arena regressions first, then inspect validated upstream rig candidate if available.
- Blockers: no new actual browser/rig screenshot verification in this environment; no independent PvP deployment, full match playthrough or measured historical geometry. No session reset claimed.
