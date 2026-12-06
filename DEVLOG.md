# 야인시대 RPG: 1938 경성 종로 — 개발 일지 (`DEVLOG.md`)

## Priority #0 (2026-12-06) — 기존 1938 종로 WORLD 복원 + Photorealistic PBR Wave 1 + 1938 누아르 AAA HUD + Green CI

### 아키텍처 전환 및 복원
- **Day 1 카툰/셀셰이딩 Vite 프로토타입 폐기 및 `981419a`/`ce7c34b` 100% 복원**:
  - `src/`, `public/`, `tests/unit/`, `package*.json`, `vite/vitest/tsconfig` 제거 및 `index.html`을 `ce7c34b` 기준으로 복원.
  - SHA-1 고정 `runtime/engine/*` (18개) 및 `vendor/three.min.js` (Three.js r160) 무결성 100% 유지 — 모든 엔진 어댑터 패치는 `runtime/build_wild.py`의 `_site/` 산출물에만 적용.
  - 기존 1938 종로 DEM 지형(`terrain-horizon.mjs`, `jongno_layout.py`), 7대 랜드마크(`hwashin`, `umigwan1938`, `danseongsa1938`, `bosingak`, `tapgol-pavilion`, `wongaksa1938`, `tram381`), 시대 PBR(`period-materials.mjs`, `period-lighting.mjs`), Quaternius GLB 관절 인간 아바타(`runtime/avatar/avatar-assets/`), 상권·스토리·연무·인력거·왕초 쉼터·창작 음악 100% 보존.

### Wave 1 신규 구현
- **Photorealistic 1938 Cinematic PBR (`runtime/wild-pbr.mjs`)**:
  - `THREE.ACESFilmicToneMapping` + `THREE.SRGBColorSpace` + `campus-clock.js` 이후 프레임 훅 노출 보정(골든아워 `~1.12`, 낮 `1.08`, 야간 `0.94`).
  - `PCFSoftShadowMap` (`2048×2048` 데스크톱, `1024×1024` + `dpr=1` QA/SwiftShader/모바일), 플레이어 추적 텍셀 스냅 프러스텀(`±58m`/`±48m`), `bias = -0.00035`, `normalBias = 0.045`(기존 `0.6` 피터패닝 해결), `radius = 2.2`.
  - 1938 서울 골든아워 프로시저럴 `PMREMGenerator` 환경 반사맵(`scene.environment`) + 바닥 코블스톤/흙 bump+roughness, 건물 벽 회반죽 bump, 원경 DEM(`wild-regional-dem`) 고도 정점 컬러 및 따뜻한 거리 안개, Quaternius `SkinnedMesh` PBR/그림자 패스, 텅스텐 가로등 `PointLight`(`K.wildPBR.corridorLights`, `K.wildAtmosphere.lighting` 불변 유지).
  - `MeshToonMaterial` 0개 및 역방향 잉크 외곽선 0개 보장.
- **1938 시네마틱 누아르 / Mafia AAA HUD (`runtime/wild-aaa-hud.mjs`, `runtime/wild-aaa-hud.css`)**:
  - 다크 차콜 반투명 글래스(`rgba(14,12,11,0.82)`), 엔티크 브래스 `#d4a853` 헤어라인, 크림슨 `#c0392b` 체력/전투 강조, 지연 데미지 트레일 바, 좌상단 플렉스 스택(계급·체력·접이식 목표 추적기, 겹침 0), 우상단 1936 역사 지도 레이더 + 1938 시계 + 음향(`M`, `wild-rpg:audio` 손상 JSON 복구 포함, 부팅 시 `K.wildMusic.enabled === false` 유지) + 메뉴 드로어(`Esc`).
  - `guild.mjs`의 대형 `5.5m` 월드 스프라이트를 거리(`7m~55m`)·폭(`1.8~2.8m`)·투명도로 클램프하고, 근거리 NPC HTML 명찰을 뷰포트 여백 내부로 클램프하여 **잘림(clipping) 0건** 달성.
  - 모든 `smoke_wild.cjs` 핵심 버튼(`#b-places`, `#b-clear`, `#b-story`, `#b-guild`, `#b-npc-talk`, `#b-shelter`, `#b-fight`, `#b-brawl`, `#b-team`, `#etav-photo-btn`, `#b-act`, `#stick`)을 누아르 액션 도크에 직접 클릭 가능하도록 통합. Chromium 159 터치 감지(`maxTouchPoints > 0 || pointer:coarse || K.mobile`), 모바일 카메라 풀백(`dist=16.5`, `pitch=0.34`), 블러 드리프트 0 패치 적용.
- **표준 QA 브리지 & CI 하드닝 (`runtime/wild-qa.mjs`, `scripts/qa_browser.py`, `.github/workflows/pages.yml`, `tests/wild-pbr-qa.test.mjs`)**:
  - `window.__GAME_QA__` (`getState`, `renderNow`, `warpTo` 9대 종로 구역 + 프로토타입 키 차단, `grantProgress` 숫자 검증) 실측 구현.
  - `.github/workflows/pages.yml`에 `scripts/**` 트리거, `actions/cache@v4` 지리 캐시, `wild-pbr-qa.test.mjs`, Node `smoke_wild.cjs` + 유효한 Python Playwright `scripts/qa_browser.py` 이중 브라우저 게이트 반영.

### Priority #0 검증 결과 (실제 실행)
- **오프라인 단위 테스트 (10/10 통과)**: `tests/geography.test.py` (7건 OK) + `assets`, `guild`, `story`, `npc-life`, `shelter-terrain`, `fight`, `rickshaw`, `period-materials`, `wild-pbr-qa` 전부 통과.
- **빌드 & 구문 검사**: `python3 runtime/build_wild.py _site /tmp/wild-geography` → `WORLD template source blobs verified: 18 ; WILD illustrative buildings: 176`; `_site/*.js`, `_site/*.mjs`, `_site/smoke_wild.cjs` `node --check` 0 errors.
- **실브라우저 Chromium SwiftShader QA (`python3 scripts/qa_browser.py --site-dir _site --out-dir .qa-screenshots`)**:
  - **Desktop (`1280×720`)**: 0 console/page/request errors, `drawCalls=182`, `triangles=168944`, `pbrRealistic=true`, `celShaded=false`, `toneMapping="ACESFilmic"`, `riggedAvatarCount=3`, WASD 이동 `0.98m` / 정지 드리프트 `0.0000m`, 오디오 토글·저장 통과, 9개 표준 구역 워프 & 프로토타입 키 차단 통과.
  - **Mobile (`390×844`, touch, dpr=2)**: 0 console/page/request errors, `mobileVisible=true`, `camDist=16.5`, 가로 오버플로 `0px`, CDP 터치 조이스틱 이동 `0.69m` / 정지 드리프트 `0.0000m`, 목표 패널 자동 접힘 및 전 버튼 뷰포트 내부 확인.
  - **스크린샷 5종 육안 감사 완료 (`view_file`)**: `01-title-desktop.png` (stddev `33.52`), `02-world-desktop.png` (stddev `53.45`), `03-closeup-npc-desktop.png` (stddev `50.76`), `04-night-lamps-desktop.png` (stddev `44.07`), `05-world-mobile.png` (stddev `53.03`).

---

## Day 1 (2026-12-06, 폐기/전환됨) — M1 카툰 셀셰이딩 프로토타입
- 초기 Day 1 Vite + TypeScript + `MeshToonMaterial` 카툰 프로토타입이 구축되었으나, 사용자 실사화("실사화로 해야지" + 기존 1938 종로 세계 보존) 지시에 따라 Priority #0에서 공식 폐기되고 위 실사화 PBR WORLD 아키텍처로 전환됨.
