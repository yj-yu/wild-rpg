# ACTIVE-WORK — WILD RPG
Updated: 2026-12-05
- WILD-VEH-001 done: actual PC keyboard and mobile touch forward-left/right, native tests and Pages 47494285417 passed at 966279c5f2d6342d184ba9dd0d834dd8349d97c1.
- WILD-FIGHT-002 / QA-001 P1 verify. RIG-004 P0 blocked pending validated compatible WORLD rig (upstream player blob still 21472abe380ff9cd31e35fbc90d19d44f57a149a).
- Baseline 966279c5f2d6342d184ba9dd0d834dd8349d97c1; public writable main, no open PR. Last verified Pages 47494285417.
- Change SHA: resolve via git log -1 -- ACTIVE-WORK.md. Shared duel/team/faction attack heading committed when action starts; 60-degree half-angle, no homing during strike, whiff cue. 96 fight assertion calls passed in V8 with equivalent strict bindings, runtime syntax parsed. Native/browser/Pages for new change pending; existing browser gate extended to check attack input commitment.
- Next: inspect actual native/browser/Pages for this commit and repair any regression before further combat/organization work. Preserve map, other repositories, verified engine and independent saves. Online PvP unimplemented.
