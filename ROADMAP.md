# 야인시대 RPG: 1938 경성 종로 — 7일 개발 로드맵 (`ROADMAP.md`)

> **확정 아키텍처 (Photorealistic 1938 PBR 3D — "실사화")**:
> 셀셰이딩/만화 외곽선/복셀 블록 프로토타입을 폐기하고, 기존 `ce7c34b`/`981419a`의 **1938 종로 실측 DEM 지형 · 7대 역사 랜드마크(우미관·화신백화점·단성사·보신각·탑골공원·원각사지 탑·전차 381호) · Quaternius GLB 관절 인간 아바타 · 상권·연무·인력거·왕초 쉼터·창작 음악**을 100% 보존한 위에 **시네마틱 PBR 3D("용과 같이 / Mafia" 스타일 실사화) + 1938 누아르 AAA HUD + 풀악셀 코믹 연출/미니게임**을 7일간 축적합니다.

| 단계 | 마일스톤 | 핵심 구현 내용 | 검증 게이트 |
|---|---|---|---|
| **P0 (완료)** | **기존 1938 종로 복원 + Photorealistic PBR Wave 1 + 1938 누아르 AAA HUD + Green CI** | 18+1 SHA-1 고정 WORLD 엔진 & 7대 랜드마크/Quaternius GLB 아바타 100% 보존(Day 1 카툰 Vite/src 제거), `runtime/wild-pbr.mjs` (`ACESFilmicToneMapping`, `PCFSoftShadowMap` 2048px/1024px 텍셀 스냅, 골든아워 PMREM IBL, 바닥/벽/원경 DEM PBR, 텅스텐 가로등, 0 Toon/0 외곽선), `runtime/wild-aaa-hud.{mjs,css}` (다크 차콜·황동·크림슨 1938 누아르 HUD, 1936 지도 레이더, 거리 클램프 비클리핑 NPC 명찰, 모바일 풀백 카메라/조이스틱), `runtime/wild-qa.mjs` (`window.__GAME_QA__`), `.github/workflows/pages.yml` 지리 캐시 & `smoke_wild.cjs` + `qa_browser.py` 이중 검증 | 10/10 오프라인 단위 테스트 + `_site` SHA-1 빌드 + Desktop(`1280×720`) & Mobile(`390×844`) Playwright WebGL PBR QA + 5장 스크린샷 육안 감사 |
| **M2 (완료 · Day 2)** | **핵심 실내 진입 + 용과 같이급 컷신 · 슬랩스틱 물리 · 1대다 난투 업그레이드** | `runtime/wild-interiors.mjs` (우미관 로비/극장 `umigwan_interior` · 종로 원조 국밥집 `gukbap_interior` · 화신백화점 아르데코 로비 `hwashin_interior` 실사 PBR 실내 + Quaternius GLB NPC + `[E]` 출입), `runtime/wild-cutscene.mjs` (5대 명장면 프리즈-프레임 줌/더치틸트 컷신 & 붓글씨 스플래시), `runtime/wild-slapstick.mjs` (포물선 넉백·바운스·도미노·히트스톱·카메라 펀치·한국어 타격 의성어 & Web Audio SFX), `gameplay/brawl-state.mjs` + `runtime/wild-brawl.mjs` (`fight-state.mjs` 기반 1대다 거리 난투·3연타·어퍼·회오리 필살기·`D→전설` 콤보 HUD), `runtime/wild-save.mjs` (`etaverse.wild-rpg.v4` 버전 저장 & 손상 복구), `window.__GAME_QA__` 9대 메서드 완비 | 11/11 오프라인 단위 테스트 + `_site` SHA-1 빌드 + `qa_browser.py` 11장 스크린샷 육안 감사 + 독립 E2E 25/25 (T1 14/14, T2 9/9, T3 2/2) 통과 |
| **M3 (Day 3)** | **시그니처 미니게임 #1 "사딸라!" 임금 협상 심리전** | 다중 라운드 협상 심리전(역제안·포커페이스·책상 쾅!·배짱 올인·상대 식은땀 클로즈업), 오리지널 패러디 컷신 연출 | 협상 미니게임 승/패 루프 + 브라우저 검증 |
| **M4 (Day 4)** | **종로 5대 코믹 패러디 보스전** | 쌍칼·구마적·신마적·시라소니·김두한 스타일 5대 리깅 보스(야쿠자/마피아 스타일 붓글씨 스플래시, 고유 패턴, 2페이즈 분노, 슬랩스틱 KO) | 5대 보스 인트로·전투·KO 브라우저 검증 |
| **M5 (Day 5)** | **시그니처 미니게임 #2 인력거 폭주 추격전 & 종로 상권·국밥집 코믹 퀘스트** | `rickshaw.mjs` 확장 부스트·드리프트 스파크·전차 381호 회피 추격전 + 종로 상권·국밥집 코믹 퀘스트 | 인력거 추격전 + 퀘스트 저장 브라우저 검증 |
| **M6 (Day 6)** | **풀 프로시저럴 4트랙 Web Audio BGM/SFX, 시네마틱 분위기 & 모바일 폴리시** | 탐색/협상/난투/보스 4트랙 BGM + 타격/슬랩스틱 SFX, 석양/야간 등불·날씨 폴리시, 모바일 UX & 드로우콜 최적화 | 전 구역 조명·오디오·모바일 육안 감사 |
| **M7 (Day 7)** | **독립 E2E 4-Tier 100% 통과 & Tier 5 적대적 하드닝/릴리스 인증** | 독립 E2E Suite(Tier 1~4) 전수 통과 + 적대적 버그 사냥(Tier 5) + 포렌식 감사 & 최종 배포 | 전체 E2E + 포렌식 감사 + Green Pages |
