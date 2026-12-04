# WILD RPG — 종로 1938 / staging handoff

2026-12-05 KST: Target repository `yj-yu/wild-rpg` returned 404; the connected GitHub tool does not provide repository creation. Use this isolated directory until the target can be created. Never publish this as a playable world or add it to the live village catalog prematurely. Preserve all existing city and campus runtimes.

## Actual commits
- `d0fdbb7fb53538f6559c24a909372eaeb70ee0fb`: historical-map/evidence.json records five official museum references and distinguishes documented features from missing geometry. No image reuse or actual georeferencing claimed.
- `a66fdc3680c709cd3006ae48f6b844973295052c`: graphics/hwashin.mjs exports a pure geometry builder with 190 parts, six storeys, cream facade, windows and parapets, original approximate details. The function was executed in JS before committing: unique IDs, positive finite sizes, invalid width rejection, no 1941 billboard. Not yet rendered, integrated or deployed; dimensions, facade bays and ornament are illustrative. Five-storey east wing not modeled yet.

## Next run / 다음 회차
Read template AGENTS, HANDOFF and reconstruction skill. Verify main and target availability first. Preserve isolated scopes: historical-map/, graphics/, gameplay/, runtime/. Use `buildHwashin()` in the approved Three.js runtime (meters, east +x/south +z; front currently +z; rotate only once historical orientation established), map materials, batch meshes, test approach and collision. Obtain a permitted historical map and register control points, building outlines, road widths and tram route; no contemporary OSM as 1938 truth. Build original quests and optional meme events, unique save ID, bilingual UI. Existing local yain-rpg prototype is a schematic Canvas renderer, not a WORLD engine port; reuse compatible ideas, not its unverified coordinates. Verify desktop/mobile rendering before Pages and hub village registration. No external images or models imported yet. No workflow triggered explicitly or Pages result checked.

## Migration
Target repository created by owner and writable on 2026-12-05. This source is now being transferred to independent main. Historical reconstruction and live Pages remain unverified.
