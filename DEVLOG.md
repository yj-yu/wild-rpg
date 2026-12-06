# 야인시대 RPG: 종로의 전설 — 개발 일지 (`DEVLOG.md`)

## Day 1 (2026-12-06) — M1: 3D 카툰 셀셰이딩 엔진 & 1938 종로 오픈존 기반 구축

### 핵심 전환 및 아키텍처
- **모던 웹 게임 스택 전환**: `Vite 6 + TypeScript 5 + Three.js ESM (0.175) + Vitest + Playwright` 구성으로 전환 (`base: './'`, `build.outDir: '_site'`). 외부 네트워크(Overpass/MapWarper) 의존성을 완전히 제거하여 100% 오프라인 결정론적 빌드 및 GitHub Pages(`.github/workflows/pages.yml`) 배포 호환성 확보.
- **셀셰이딩 3D + 볼드 잉크 외곽선 (`src/engine/celMaterials.ts`, `src/engine/renderer.ts`)**:
  - 4밴드 `NearestFilter` `DataTexture` (`[58, 132, 208, 255]`, `generateMipmaps = false`) 기반 `MeshToonMaterial`.
  - `onBeforeCompile` + 고정 `customProgramCacheKey`로 따뜻한 골든아워 카툰 림 라이트 + 깊은 그림자 영역 Ben-Day 망점 셰이더 구현.
  - 거리 클램프 역방향 잉크 외곽선(`BackSide` vertex-normal extrusion, `#141418`, `uThickness * clamp(dist * 0.08, 0.7, 2.4)`)을 일반 메시와 `InstancedMesh` 모두 지원.
  - 황금빛 1938 종로 카툰 하늘 돔, 블롭 그림자, SwiftShader 자동 감지(`512×512` 섀도우 + `dpr=1`) 적용.
- **고밀도 1938 종로 오픈존 (`src/world/landmarks.ts`, `src/world/jongnoZone.ts`)**:
  - 기존 순수 기하학 모듈(`graphics/umigwan1938.mjs`, `hwashin.mjs`, `danseongsa1938.mjs`, `bosingak.mjs`, `tapgol-pavilion.mjs`, `tram381.mjs`, `tram-rails.mjs`)을 직접 재사용하여 셀셰이딩+볼드 잉크 외곽선으로 변환.
  - 240×180m 고밀도 오픈존에 **우미관·화신백화점·단성사·보신각·탑골공원·움직이는 전차 381호·김 나는 가마솥 국밥 골목·줄무늬 차양 시장 가판대·종로 상가·파괴 가능한 나무상자/통** 배치.
  - 7개 표준 구역(`umigwan`, `jongno_street`, `hwashin`, `gukbap_alley`, `market`, `danseongsa`, `tapgol`) 판별 및 AABB 충돌 해결 구현.
- **1938 카툰 캐릭터 리그 & 종로 캐스트 (`src/entities/characterRig.ts`, `player.ts`, `npcManager.ts`)**:
  - 중절모·두루마기·펄럭이는 붉은 스카프·스쿼시&스트레치 애니메이션과 256×256 `CanvasTexture` 6종 표정(`neutral`, `fierce`, `shocked_goja`, `smug_4dollar`, `sweat`, `dizzy`) 구현.
  - 검증된 CC0 Quaternius 모듈형 GLB(`public/avatar-assets/`, `LICENSE-Quaternius.txt` 보존) 비동기 카툰 리스타일 로더 연결.
  - 우미관 문지기·국밥집 주모·종로 상인·인력거꾼·임금 협상 담당관·시비 거는 건달 3인방(타격 리액션·넉백 비틀거림·`"으악!"` 의성어) 배치.
- **액션 주스, 오디오 & 반응형 데스크톱/모바일 UI (`src/fx/comicVfx.ts`, `src/engine/audio.ts`, `src/ui/*`)**:
  - 3연타 주먹 콤보(`J`/클릭), `"사딸라!"` 충격파 외침(`K`/우클릭), 히트스톱(`65~80ms`), 트라우마 카메라 쉐이크 & 줌펀치, 3D 투영 한글 만화 의성어(`"퍽!"`, `"콰앙!"`, `"사딸라!"`, `"으악!"`, `"짜잔!"`).
  - 자동재생 안전 Web Audio 프로시저럴 1930년대 스윙-트로트 BGM 시퀀서 + 코믹 SFX + `localStorage('wild-rpg:audio')` 음소거 저장.
  - Chromium 159 모바일 터치 감지(`maxTouchPoints > 0 || (pointer: coarse) || innerWidth <= 900`), `pointer-events: none` 조이스틱 노브, 릴리즈 후 드리프트 0.0000m 보장.

### Day 1 검증 결과 (실제 실행)
- `npm run typecheck`: 통과 (0 errors)
- `npm test` (`vitest run`): 4개 스위트, 17/17 통과 (`countCelShadedMeshes` 실측 검증, `graphics/tapgol-pavilion.mjs` 48개 지붕 추녀 재사용, 7개 구역 `warpPos` 경계·충돌·전차 궤도 안전성, `snapBehind` 전방 시선, `addFame(NaN/Infinity)` 가드 포함)
- `npm run build`: `_site/` 정적 번들 생성 완료 (`index.html` + CSS 10.23kB + JS 698.37kB)
- `python3 scripts/qa_browser.py --out-dir .qa-screenshots`:
  - **Desktop (`1280×720`)**: 0 console/page/network errors, `drawCalls=302`, `tris=28630`, `outlines=235` (비동기 Quaternius 리스타일 완료 후 `237`), 실측 `celShaded=true`, 키보드 이동 `0.74m` / 정지 드리프트 `0.0000m`, `J`/`K` 의성어 확인 (`"사딸라!"` 스케일 팝 반영), 오디오 음소거 전환·저장 확인.
  - **Mobile (`390×844`, touch, dpr=2)**: `mobileVisible=true`, 가로 오버플로 0, 조이스틱 `elementFromPoint === 'touch-joystick'`, CDP 터치 드래그 이동 `0.74m` / 정지 드리프트 `0.0000m`, 모바일 `사딸라!` 버튼 의성어 확인.
  - **스크린샷 육안 감사 완료**: `01-title-desktop.png`, `02-world-desktop.png`, `03-action-comic-desktop.png`, `04-world-mobile.png` 및 7개 구역 워프(`umigwan`, `gukbap_alley`, `market`, `tapgol` 포함) 전수 확인.
