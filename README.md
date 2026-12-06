# 야인시대 RPG: 종로의 전설 (`wild-rpg`)

1938년 종로를 무대로 한 **3D 카툰 오픈존 코믹 액션 RPG**입니다.  
셀셰이딩 3D + 볼드 잉크 외곽선, 우미관·화신백화점·단성사·보신각·탑골공원·전차 381호·국밥 골목·종로 상권 시장, 그리고 유쾌한 오리지널 패러디("사딸라!", 3연타 주먹 난투, 만화 의성어 폭발)를 데스크톱과 모바일 브라우저에서 바로 플레이할 수 있습니다.

> **English Summary**: *Yain Sidae RPG: Legend of Jongno* is a 3D cartoon open-zone comic action RPG set in stylized 1938 Jongno. Built with Vite 6, TypeScript 5, and Three.js ESM featuring 4-band cel-shading, cartoon rim light, Ben-Day shadow halftones, distance-clamped inverted-hull ink outlines, procedural Web Audio 1930s swing-trot BGM/SFX, and full desktop + mobile touch controls.

## 조작법 / Controls

- **이동 (Move)**: `WASD` / 방향키 (모바일: 좌측 가상 조이스틱)
- **달리기 / 점프 (Sprint / Jump)**: `Shift` / `Space` (모바일: `점프` 버튼)
- **주먹 3연타 콤보 (3-Hit Punch)**: `J` 또는 캔버스 좌클릭 (모바일: `주먹` 버튼)
- **사딸라! 필살 외침 (Special Shockwave)**: `K` 또는 우클릭 (모바일: `사딸라!` 버튼)
- **NPC 대화 (Interact)**: `E` (모바일: `대화` 버튼)
- **카메라 회전 (Orbit Camera)**: 마우스 드래그 또는 `Q` / `R`
- **음소거 전환 (Audio Mute)**: `M` 또는 우측 상단 `음향` 버튼
- **도움말 / 일시정지 (Menu)**: `Esc` 또는 우측 상단 `메뉴` 버튼

## 개발 · 빌드 · 테스트 · 브라우저 QA

```bash
npm ci                                            # 의존성 설치
npm run dev                                       # 로컬 개발 서버
npm run typecheck                                 # TypeScript 엄격 타입 검사
npm test                                          # Vitest 단위 테스트
npm run build                                     # _site/ 정적 프로덕션 빌드 (GitHub Pages 호환)
python3 scripts/qa_browser.py --out-dir .qa-screenshots  # 데스크톱(1280×720) + 모바일(390×844) Playwright WebGL2 QA
```

## 에셋 및 출처 / Assets & Licenses

- **1938 종로 랜드마크 및 전차 순수 기하학**: 본 저장소의 오리지널 프로시저럴 빌더(`graphics/umigwan1938.mjs`, `hwashin.mjs`, `danseongsa1938.mjs`, `bosingak.mjs`, `tapgol-pavilion.mjs`, `tram381.mjs`, `tram-rails.mjs`)를 셀셰이딩·외곽선 메시 빌더로 직접 재사용 (치수 및 외관은 코믹 게임용 오리지널 재해석).
- **모듈형 3D 아바타 (`public/avatar-assets/`)**: Quaternius *Ultimate Modular Characters / Women* (CC0-1.0, `public/avatar-assets/LICENSE-Quaternius.txt` 및 `manifest.json` 보존).
- **오디오 및 만화 효과**: 100% Web Audio API 프로시저럴 합성음 및 오리지널 패러디 대사(외부 저작권 음원/영상 미사용).

자세한 7일 개발 계획과 일별 검증 기록은 [`ROADMAP.md`](./ROADMAP.md), [`DEVLOG.md`](./DEVLOG.md), [`HANDOFF.md`](./HANDOFF.md)를 참고하세요.
