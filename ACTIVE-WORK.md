# ACTIVE-WORK — WILD RPG
Updated: 2026-12-05

- ID: WILD-FIGHT-003 / QA-001 (P1), verify. RIG-004 (P0), blocked pending validated WORLD RIG-003.
- Scope: unified battle actors for duel, 1v2 and 3v3; gameplay/fight-state.mjs, runtime/fight.mjs, runtime/story.mjs, runtime/build_wild.py and tests/fight.test.mjs. Copied engine unchanged.
- Baseline main: 1fa90594ff7780fcf448f82e294a192f6be52c18 (includes resource checkpoint); prior Pages 47481409813 success. No open PR at start.
- Change SHA: resolve using git log -- ACTIVE-WORK.md. Same controls and rules for every mode, shared team outcome and target selection, no attacks on nonparticipants. Group encounters at existing story sites. Tab/touch target cycle; team reward and safe cleanup.
- Verification: pure combat test body and actual runtime mock passed in V8; simulated six-actor battle produced damage. Desktop/mobile smoke expanded; new native CI and Pages unverified.
- Next: inspect CI and Pages SHA, repair any regression before expansion. Tune target switching and AI fairness using real play captures. Preserve existing historical and RPG systems; no copied engine edits without validated upstream changes.
- Blockers: independent online PvP server not deployed, new visual playtest and rig verification pending. No other repository or hub changes.

- Reconciled concurrent resource-persistence changes; preserve story-state and story tests from latest main.
