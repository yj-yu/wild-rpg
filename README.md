# 야인시대 RPG: 1938 경성 종로 (`wild-rpg`)

1938년 종로를 무대로 한 **실사화 시네마틱 PBR 3D 오픈월드 액션 RPG**입니다.  
실제 종로 DEM 지형과 1936년 경성 지적도(참고용) 위에 우미관·화신백화점·단성사·보신각·탑골공원·원각사지 탑·움직이는 전차 381호, Quaternius CC0 관절 인간 아바타(두루마기·갓·중절모·클로슈 등 1938 복식), 상권 장부·인물 연대기·실시간 연무(1:1 / 1:2 / 3:3)·인력거 운행·왕초 쉼터 이야기·창작 시대극 배경음악을 담고 있습니다.

> **English Summary**: *Yain Sidae RPG: Jongno 1938* is a photorealistic PBR 3D open-world action RPG built on the verified WORLD engine baseline (`runtime/engine/*` SHA-1 pinned) with Wave 1 `ACESFilmic` PBR lighting, soft shadows, golden-hour PMREM reflections, 7 historical 1938 Jongno landmarks, animated Tram 381, rigged Quaternius CC0 human avatars, a sleek 1938 Noir AAA HUD, and full desktop + mobile touch controls.

## 조작법 / Controls

- **이동 (Move)**: `WASD` / 방향키 (모바일: 좌측 가상 조이스틱)
- **달리기 / 점프·회피 (Sprint / Jump & Evade)**: `Shift` / `Space` (모바일: `점프` 버튼)
- **대화 / 실내 진입·퇴장 / 인력거 (Interact & Enter Venues)**: `E` (우미관 로비·종로 국밥집·화신백화점 로비 출입, 모바일: `대화` 버튼)
- **종로 1대다 거리 난투 (Open-Zone Brawl)**: `J` 3연타 콤보 · `K` 어퍼컷 / 기백 100% `"우미관 회오리 어퍼!"` · `G` 저스트 가드 · `Space` 회피 (모바일: `주먹` / `필살` 버튼)
- **실시간 연무 (Sparring Arena)**: `F` 주먹 · `R` 강타 · `G` 가드 · `Q` 회피 · `T` 필살기 · `Tab` 대상 전환 (하단 누아르 도크 `1:1` / `1:2` / `3:3` 버튼)
- **명장면 컷신 (Cutscene Theater)**: `Space`/`Enter` 다음 대사 · `Esc` 건너뛰기 (우측 상단 `메뉴` 드로어에서 5대 명장면 재감상)
- **카메라 회전 (Orbit Camera)**: 마우스 드래그 / 휠 확대·축소 (모바일: 화면 드래그 / 핀치 줌)
- **배경음악 전환 (Audio Toggle)**: `M` 또는 우측 상단 `음향` 버튼 (사용자 클릭 후 재생)
- **메뉴 / 지도 전환 / 옷장 / 사진 (Menu & Tools)**: `Esc` 또는 우측 상단 `메뉴` 버튼 · `P` 사진 촬영

## 로컬 빌드 · 단위 테스트 · 실브라우저 QA / Build, Test & QA

```bash
# 1. 오프라인 단위 테스트 (11개 스위트)
python3 tests/geography.test.py
for t in assets guild story npc-life shelter-terrain fight rickshaw period-materials wild-pbr-qa wild-m2-systems; do
  node "tests/$t.test.mjs"
done

# 2. 실제 종로 지리 데이터 획득 (또는 CI wild-geography-evidence 아티팩트 사용)
python3 runtime/acquire_geography.py /tmp/wild-geography

# 3. _site/ 정적 사이트 조립 (18개 엔진 + Three.js SHA-1 무결성 검증 포함)
rm -rf _site
python3 runtime/build_wild.py _site /tmp/wild-geography
for f in _site/*.js _site/*.mjs; do node --check "$f"; done
node --check _site/smoke_wild.cjs

# 4. 실브라우저 데스크톱(1280×720) + 모바일(390×844) PBR QA
python3 scripts/qa_browser.py --site-dir _site --out-dir .qa-screenshots
```

## 출처 및 라이선스 / Provenance & Licenses

- **지도·지형 참고 자료**: 서울역사박물관 1936 경성 지적도(Map Warper 3898, KOGL Type 1, 보정 오차 미검증 참고용), © OpenStreetMap contributors (ODbL, 현대 도로 참고), Mapzen / AWS Terrarium DEM (현대 표고 프록시). 상세 출처는 `historical-map/evidence.json` 및 빌드 산출물 `map-provenance.json`에 보존됩니다.
- **3D 엔진 및 아바타**: Three.js r160 (`vendor/three.min.js`, MIT, `LICENSE-THREE.txt`), WORLD 고정 엔진(`runtime/engine/*`), Quaternius *Ultimate Modular Characters / Women* (`runtime/avatar/avatar-assets/`, CC0-1.0, `LICENSE-Quaternius.txt` 및 `manifest.json` 보존).
- **오디오 및 이야기**: 100% Web Audio API 창작 합성 배경음악(`runtime/wild-music.mjs`, 외부 드라마 OST 미사용) 및 오리지널 창작 시나리오.

자세한 로드맵과 검증 이력은 [`ROADMAP.md`](./ROADMAP.md), [`DEVLOG.md`](./DEVLOG.md), [`ACTIVE-WORK.md`](./ACTIVE-WORK.md), [`HANDOFF.md`](./HANDOFF.md)를 참고하세요.
