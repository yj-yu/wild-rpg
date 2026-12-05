# ACTIVE-WORK — WILD RPG
Updated: 2026-12-05
- WILD-FIGHT-002 / QA-001 P1 verify: held guard previously re-armed automatically after stamina exhaustion or guard break. Shared guard intent now requires release and fresh press; actual keyboard/touch press and release added to existing browser gate.
- Baseline 7bd04ff876354d41b9e23e78a0dde33671b5d516, public writable main, no open PR. Last verified Pages 47497354832 at baseline: native tests and desktop/mobile combat, organization, envoy and steering logs passed.
- Change SHA: resolve via git log -1 -- ACTIVE-WORK.md. 126 existing/new fight assertion calls passed in V8 with strict equivalent bindings; runtime JS parsed. New native/browser/Pages pending.
- RIG-004 P0 blocked: WORLD and WILD player blob 21472abe380ff9cd31e35fbc90d19d44f57a149a; compatible visual rig not verified.
- Next: inspect native/browser/Pages for this exact change, fix any regression before content expansion. Preserve engine, map, other repositories, independent saves. Online PvP unimplemented.
