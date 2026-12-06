# 야인시대 RPG: 1938 경성 종로 — 개발 일지 (`DEVLOG.md`)

## Day 2 / M2 (2026-12-06) — 1938 핵심 실내 PBR 3종 · 용과 같이급 프리즈-프레임 컷신 · 슬랩스틱 물리 · 1대다 난투 · 버전 저장

### 신규 구현 모듈
- **F16 — 1938 경성 핵심 3대 실내 PBR (`runtime/wild-interiors.mjs`)**:
  - **우미관 로비/상영관 (`umigwan_interior`)**: 헤링본 오크 파케 바닥 + 금테 크림슨 벨벳 러너, 호두나무 웨인스코팅, 극장 4열 좌석, 1938 무성영화 은막(`"1938 우미관 대활극 · 경성의 밤"`) + 반투명 영사기 빔 콘 + 미세 플리커, 1938 영화 포스터 4점, 매표소, 리깅 Quaternius GLB NPC(`김두한`, `우미관 지배인`).
  - **종로 원조 국밥집 (`gukbap_interior`)**: 국밥 골목(`-60, 21.49, 137`) 실외 한옥 점포 신설 + 실내 소나무 마루/서까래/역광 창호지/차림표 붓글씨 + 아궁이 불빛·주철 **가마솥**·상승 김 파티클·뚝배기 상차림·청사초롱, 리깅 NPC(`국밥집 주모` 체력·기력 100% 회복 + `"크으~!"`, `종로 단골`).
  - **화신백화점 아르데코 로비 (`hwashin_interior`)**: 고반사 PMREM 체커보드 대리석 바닥(`MeshPhysicalMaterial` clearcoat), 황동 주두 대리석 기둥 8주, 크림슨 러너·황동 논슬립 중앙 대계단 & 메자닌, 경성 명물 황동 승강기 뱅크(반원형 층수 다이얼), 마호가니·유리 진열장, 대형 샹들리에, 리깅 NPC(`화신 지배인`, `경성 모던걸`).
  - 최초 진입 시 지연 생성(lazy build)으로 실외 부팅 GPU 부하 최소화, `[E]` 출입문 & `[data-testid="interior-banner"]` 클릭 나가기, `Object.hasOwn` 프로토타입 키 차단, `groundY + 42m` 배치로 실내 전 NPC Quaternius GLB 리깅 자동 적용.
- **F05 — 용과 같이급 코믹 프리즈-프레임 컷신 디렉터 (`runtime/wild-cutscene.mjs` + CSS)**:
  - 5대 정규 컷신(`intro_jongno`, `four_dollars_clash`, `dramatic_shock`, `boss_intro`, `boss_ko`, 각 2~3비트) + 동기식 프리즈-프레임 줌/더치틸트(`±0.085 rad`)/저시야각(`38–41°`), 레터박스 바, 붓글씨 타이틀 스플래시, Web Audio 타자기 SFX, `Space`/`Enter` 1클릭 진행 & `Esc` 건너뛰기, 컷신 중 HUD 깔끔히 숨김, `#wild-menu-drawer` 명장면 재감상 메뉴.
- **F06 — 과장된 슬랩스틱 물리 · 히트스톱 · 카메라 펀치 · 한국어 의성어 (`runtime/wild-slapstick.mjs`)**:
  - 포물선 넉백·회전 텀블·지면 바운스·벽 반사·볼링핀 도미노 연쇄 넉다운, 45–110ms 히트스톱, 이차 트라우마 카메라 펀치(종료 시 FOV 복원, `P.pos` 불변), `[data-testid="onomatopoeia-layer"]` 한국어 타격 의성어(`"퍽!"`, `"콰앙!"`, `"사딸라!"`, `"우미관 펀치!"`, `"어이쿠!"`, `"저스트 가드!"`) + 단조 증가 카운터, 음소거/일시중지 안전 프로시저럴 Web Audio SFX(`K.wildSfx`).
- **F17 — 우미관·종로 1대다 주먹 난투 (`gameplay/brawl-state.mjs`, `runtime/wild-brawl.mjs`)**:
  - `gameplay/fight-state.mjs` 100% 호환 확장, 우미관 광장 4인 리깅 건달 패거리(평화 시 대기, `J`/`K`/터치 공격 시 교전), 3연타 콤보(`KeyJ`), 어퍼컷/기백 100% `"우미관 회오리 어퍼!"` 360° 필살기(`KeyK`), 저스트 가드(`KeyG`), 점프 회피(`Space`), `D→C→B→A→S→전설` 콤보 HUD(`#wild-combo-hud`).
- **F08 & QA/HUD 하드닝 (`runtime/wild-save.mjs`, `runtime/wild-qa.mjs`, `runtime/wild-pbr.mjs`, `runtime/wild-aaa-hud.{mjs,css}`)**:
  - `localStorage['etaverse.wild-rpg.v4']` 버전 4 저장 + 손상 JSON 무오류 자동 복구, `window.__GAME_QA__` 9대 메서드 완비 + `Object.hasOwn`/`Number.isFinite` 가드, `tapgol`/`wongaksa` 최근접 구역 판정, 동기식 오디오 토글 레이스 제거, 모바일 `390×844` 실내 배너(`top: 158px`) 및 가로 `844×390` 반응형 레이아웃 완비.

- **Iteration 2 적대적 하드닝 (`chal1_m2_iter1` 6대 결함 + 감사자 참고사항 전수 해결)**:
  - 프로토타입 상속 속성 누수 차단(`Object.hasOwn`): `wild-qa.mjs`(`validateProgressDelta`), `wild-save.mjs`(`sanitizeSave`, `addProgress`), `wild-pbr.mjs`(`classifyScenePBR` `THREE[key]` 조회).
  - `wild-slapstick.mjs`: 코너 벽 반사 폭주 상한(`MAX_WALL_BOUNCES = 3`, `horizSpeed > 0.6`, `spinX/Z ∈ [-18, 18]`, 끼임 시 `vx=vz=0` 및 `vy` 부스트 차단으로 안전 착지), `launchBody` `null`/`NaN`/`Infinity`/오버플로 벡터 안전 폴백(`(0, 1)`), `resolveDominoCollisions` 비유한 속도/좌표 전염 차단, `onFrame` `Number.isFinite(dt)` 가드, `resetShake()` 노출.
  - `wild-save.mjs`: `window.localStorage` getter `SecurityError` `try/catch` 보호 및 `addProgress(null)`/`Array` 안전 거부.
  - `wild-interiors.mjs`: `isPointInsideWalkable` 비유한/역전 `bounds` 거부 및 잘못된 `colliders` 항목 안전 스킵, `resolveInteriorDoorway` 비정상 `defs`/`exteriorDoor`/`triggerRadius` 및 프로토타입 상속 차단.
  - `wild-cutscene.mjs`: 컷신 `trigger()`에서 `savedCamera` 스냅샷 직전 `K.wildSlapstick?.resetShake?.()` 호출로 슬랩스틱 쉐이크 중 컷신 진입 시 카메라 FOV 누수 제거(`60°` 완전 복원).
  - `wild-pbr.mjs` + `wild-qa.mjs`: `classifyScenePBR` 조상 `visible === false` 실가시성 체크 및 `K.scene?.traverse` 존재 시 `cls.riggedAvatarRoots` 직접 반영.
  - `tests/wild-m2-systems.test.mjs`에 6대 결함 및 조상 가시성 회귀 테스트 추가.

### Day 2 (M2) 검증 결과
- **오프라인 단위 테스트 (11/11 통과)**: `tests/geography.test.py` + `tests/{assets,guild,story,npc-life,shelter-terrain,fight,rickshaw,period-materials,wild-pbr-qa,wild-m2-systems}.test.mjs` 전부 통과.
- **빌드 & 구문 검사**: `python3 runtime/build_wild.py _site /tmp/wild-geography` → `18` SHA-1 고정 엔진 블롭 무결성 확인, `176` 건물; `_site/*.js`, `_site/*.mjs`, `_site/smoke_wild.cjs` `node --check` & `qa_browser.py` `py_compile` 0 errors.
- **실브라우저 Chromium SwiftShader QA (`scripts/qa_browser.py`)**: Desktop(`1280×720`) + Mobile(`390×844`) 11장 PNG 전부 통과 & `view_file` 육안 감사 완료 (`01-title` `33.55` ~ `08-interior-hwashin` `68.21`, `09-cutscene-freeze` `57.63`, `10-brawl-slapstick` `55.80`, `11-interior-mobile` `53.62`).
- **독립 Opaque-Box E2E Suite (`comedy-rpg-e2e/runner.py`)**: M2 범위 **25/25 PASS (100%)** — Tier 1 `14/14`, Tier 2 `9/9`, Tier 3 `2/2`.

---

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
