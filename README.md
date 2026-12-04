# WILD RPG — 종로 1938

에타버스 마을(village) 프로젝트. 일제강점기 종로를 역사 자료에 근거하여 재현하고 독창적인 시대극 RPG를 개발합니다.

**개발 중 / In development:** 역사 자료와 모델의 초기 staging을 이관하고 있습니다. 실제 1938년 지도 지오리퍼런싱, WORLD RPG 엔진 이식, 브라우저 QA 및 Pages 배포는 아직 확인되지 않았습니다. 미검증 형상을 실측으로 표시하지 않습니다.

Source: [WORLD RPG staging](https://github.com/yj-yu/world-rpg-template/tree/main/examples/wild). See HANDOFF.md for scope and verification.

Target: cinematic Mafia-style original stories, GTA-style exploration, historical streets and optional comedic events. No unauthorized drama clips, music or likenesses.

## 모델 검토실 / Asset review

Run `python3 -m http.server 8080` from a checkout, then open `http://localhost:8080/review/`. Select Hwashin or the streetcar and drag to orbit. This is a 3D asset inspector, not a game or historical map. The six-storey main building and five-storey east wing, plus a six-door prewar streetcar variant, are original approximate models. The real WORLD template's MIT Three.js r160 renderer is vendored with attribution; full WORLD player/runtime integration is pending.

Run `node tests/assets.test.mjs` for reproducible geometry/data tests. The assertion body has passed with actual Three.js in a JS isolate; browser rendering and Pages remain unverified. Source and limitations: historical-map/evidence.json and HANDOFF.md.
