# ACTIVE-WORK — WILD RPG
Updated: 2026-12-05

- ID: WILD-FIGHT-002 / QA-001 (P1), verify. RIG-004 (P0), blocked pending validated WORLD RIG-003.
- Scope: gameplay/fight-state.mjs, runtime/fight.mjs, runtime/build_wild.py, tests/fight.test.mjs. No changes to copied engine, map, historical evidence, other repos, hub, or KAIST protected areas.
- Baseline main: e689d711345d1fc7d2fdacfdefad2e27c72cfca6; open PRs none, push permission confirmed.
- Change SHA: commit containing this checkpoint (resolve via git log -- ACTIVE-WORK.md; a commit cannot embed its own hash). Perfect guard interruption and 300ms counter window, stale guard/input cleanup, arena controls visibility and guard release on tab hide.
- Last known good Pages: run 47478725561, SHA e689d711345d1fc7d2fdacfdefad2e27c72cfca6, job 145544284934; geography/build, native fight tests, actual desktop/mobile smoke and deploy steps all success. No full match or independent PvP verified.
- New verification: prior and new fight test assertion body passed in V8 with assert equivalents, runtime JS parsed. Native Node/browser/Pages for new change pending. Browser regression asserts controls hidden before/after and shown during arena.
- RIG evidence: WORLD upstream/player.js and WILD runtime/engine/player.js still identical blob 21472abe380ff9cd31e35fbc90d19d44f57a149a; no validated surface-connection patch found. Do not copy campus player wholesale or change pinned engine.
- Next single task: inspect new main CI step logs and Pages SHA; repair any arena regression first; if validated WORLD rig patch becomes available, prioritize actual PC/mobile walking/ride capture before compatible propagation.
- Blockers: no actual new browser run in this environment; independent PvP server not deployed; measured historical geometry still unverified. No session reset claimed.
