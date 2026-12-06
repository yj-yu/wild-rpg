// Like-a-Dragon Comedy Cutscene Director & Freeze-Frame Boss Splashes — F05.
// Photorealistic 1938 camera freeze-frame zoom + Dutch tilt + calligraphic ink splash cards.

export const CANONICAL_CUTSCENE_IDS = Object.freeze([
  'intro_jongno',
  'four_dollars_clash',
  'dramatic_shock',
  'boss_intro',
  'boss_ko',
]);

export const CANONICAL_CUTSCENES = Object.freeze({
  intro_jongno: Object.freeze({
    id: 'intro_jongno',
    kicker: 'GYEONGSEONG 1938 · 제1막',
    splashTitle: '종로의 바람, 우미관의 밤',
    splashSub: '낭만과 주먹이 교차하는 1938년 경성 종로',
    accentColor: '#d4a853',
    focusNpc: 'wild-npc-duhan',
    camera: Object.freeze({ dist: 3.8, height: 1.48, sideOffset: 0.72, fov: 40, dutchRad: -0.075 }),
    beats: Object.freeze([
      Object.freeze({
        speaker: '나레이터',
        role: '1938 경성 연대기',
        text: '1938년 늦가을, 전차 381호의 종소리가 울려 퍼지는 종로 대로. 우미관 앞 골목에는 낭만과 의리가 살아 숨 쉬고 있었다.',
        textEn: 'Autumn 1938. As Tram 381 rings down Jongno Boulevard, romance and grit collide outside Umigwan.',
        callout: '종로 1938!',
      }),
      Object.freeze({
        speaker: '김두한',
        role: '우미관의 젊은 주먹',
        text: '어이, 종로 바닥에 처음 왔나 보군? 국밥 한 그릇 든든히 먹고 우미관 앞을 지켜보게. 오늘 밤엔 심상치 않은 바람이 불 테니!',
        textEn: 'New to Jongno? Grab a hot gukbap and watch Umigwan plaza—tonight the wind smells like trouble.',
      }),
      Object.freeze({
        speaker: '나레이터',
        role: '1938 경성 연대기',
        text: '그렇게 종로의 새로운 전설이 첫 발걸음을 내디뎠다. 두 주먹과 배짱 하나로 경성을 뒤흔들 사나이의 이야기가 지금 시작된다!',
        textEn: 'Thus a new Jongno legend takes his first step—armed with two fists and boundless nerve.',
      }),
    ]),
  }),

  four_dollars_clash: Object.freeze({
    id: 'four_dollars_clash',
    kicker: 'NEGOTIATION CLIMAX · 협상 결전',
    splashTitle: '사딸라!',
    splashSub: '한 푼도 물러설 수 없는 종로 임금 협상',
    accentColor: '#e5a94c',
    focusNpc: 'wild-npc-duhan',
    camera: Object.freeze({ dist: 3.4, height: 1.5, sideOffset: -0.68, fov: 38, dutchRad: 0.088 }),
    beats: Object.freeze([
      Object.freeze({
        speaker: '협상 상대 간부',
        role: '경성 도급 책임자',
        text: '이보시오, 하루 품삯으로 일 달러면 충분하지 않소! 종로 바닥 시세라는 게 있는 법이오!',
        textEn: 'One dollar a day is plenty—that is the going rate on Jongno!',
      }),
      Object.freeze({
        speaker: '김두한',
        role: '종로 협상 대표',
        text: '(탁자를 쾅 내려치며) 어림없는 소리! 사딸라! 단 한 푼도 못 깎소. 사딸라 아니면 오늘 공사는 국물도 없소!',
        textEn: '(Slamming the desk) Nonsense! FOUR DOLLARS! Not a cent less—or nobody lifts a finger today!',
        callout: '사딸라!',
      }),
      Object.freeze({
        speaker: '협상 상대 간부',
        role: '경성 도급 책임자',
        text: '오… 오케이, 사딸라! 땡큐, 땡큐! 아니 저 눈빛에 어떻게 안 넘어가겠소…!',
        textEn: 'O-okay, four dollars! Deal! Nobody can argue with that glare…!',
      }),
    ]),
  }),

  dramatic_shock: Object.freeze({
    id: 'dramatic_shock',
    kicker: 'DRAMATIC FREEZE · 경악의 순간',
    splashTitle: '아니, 이럴 수가!',
    splashSub: '종로 거리를 뒤흔든 대충격 선언',
    accentColor: '#c0392b',
    focusNpc: 'wild-interior-npc-gukbap-jumo',
    camera: Object.freeze({ dist: 3.3, height: 1.52, sideOffset: 0.62, fov: 38, dutchRad: -0.095 }),
    beats: Object.freeze([
      Object.freeze({
        speaker: '종로 단골 손님',
        role: '국밥집 10년 단골',
        text: '잠깐… 지금 뭐라고 했소?! 방금 마지막 특대 국밥이 바로 내 앞에서 동이 났단 말이오?!',
        textEn: 'Hold on… what did you just say?! The very last jumbo gukbap sold out right in front of me?!',
        callout: '아니 이럴 수가!',
      }),
      Object.freeze({
        speaker: '국밥집 주모',
        role: '종로 원조 국밥집',
        text: '진정하쇼 양반! 가마솥에 새 국물 펄펄 끓이고 있으니까 오 분만 기다리면 고기 듬뿍 얹어 드릴게!',
        textEn: 'Calm down, sir! A fresh cauldron is bubbling right now—five minutes and I will pile the meat high!',
      }),
      Object.freeze({
        speaker: '나레이터',
        role: '1938 경성 연대기',
        text: '종로 사나이의 심장을 멈출 뻔했던 국밥 대란은, 다행히도 주모의 인심 덕에 평화롭게 막을 내렸다.',
        textEn: 'The Great Gukbap Crisis that nearly stopped a Jongno heart was peacefully resolved by a generous ladle.',
      }),
    ]),
  }),

  boss_intro: Object.freeze({
    id: 'boss_intro',
    kicker: 'JONGNO SHOWDOWN · 보스 등장',
    splashTitle: '우미관 골목의 호랑이',
    splashSub: '종로 패거리 우두머리 · 격돌 직전',
    accentColor: '#c0392b',
    focusNpc: 'wild-npc-gumajeok',
    camera: Object.freeze({ dist: 3.6, height: 1.46, sideOffset: -0.78, fov: 39, dutchRad: 0.085 }),
    beats: Object.freeze([
      Object.freeze({
        speaker: '종로 패거리 우두머리',
        role: '우미관 앞 도전자',
        text: '크하하! 네놈이 요즘 종로에서 이름 좀 날린다는 그 애송이냐? 이 우미관 앞을 지나가려면 내 주먹부터 버텨 보거라!',
        textEn: 'Hahaha! So you are the rookie making noise on Jongno? Try surviving my fists before crossing Umigwan!',
        callout: '결전 개시!',
      }),
      Object.freeze({
        speaker: '김두한',
        role: '종로의 주먹',
        text: '말이 길면 주먹이 식는 법이지. 덤벼라, 종로 한복판에서 누가 진짜인지 오늘 확실히 가려 보자!',
        textEn: 'Too much talk cools the fists. Step up—let us settle who owns Jongno right here!',
      }),
      Object.freeze({
        speaker: '나레이터',
        role: '1938 경성 연대기',
        text: '전차 불빛 아래 팽팽한 긴장감이 감돈다! 우미관 거리를 뒤흔들 일대 격돌의 막이 오른다!',
        textEn: 'Tension crackles beneath the tram sparks—the showdown for Umigwan begins!',
      }),
    ]),
  }),

  boss_ko: Object.freeze({
    id: 'boss_ko',
    kicker: 'LEGENDARY FINISH · 완승',
    splashTitle: '종로 일대 평정 · K.O.!',
    splashSub: '우미관 거리에 새겨진 전설의 주먹',
    accentColor: '#e8c067',
    focusNpc: 'wild-npc-duhan',
    camera: Object.freeze({ dist: 3.9, height: 1.54, sideOffset: 0.7, fov: 41, dutchRad: -0.068 }),
    beats: Object.freeze([
      Object.freeze({
        speaker: '쓰러진 우두머리',
        role: '종로 패거리',
        text: '으어억… 우미관 회오리 어퍼가 이렇게 매울 줄이야… 오늘 국밥값은 내가 낼 테니 한 번만 봐 주게…!',
        textEn: 'Urgh… I never knew the Umigwan Tornado Uppercut stung like this… gukbap is on me today, mercy!',
        callout: '완승 K.O.!',
      }),
      Object.freeze({
        speaker: '김두한',
        role: '종로의 전설',
        text: '약속은 꼭 지키시오. 종로 거리는 주먹이 아니라 의리로 지키는 곳이오!',
        textEn: 'Keep your word. Jongno is protected not by brute force, but by honor!',
      }),
    ]),
  }),
});

export function createCutsceneMachine() {
  let activeId = null;
  let beatIndex = 0;

  function start(id) {
    if (typeof id !== 'string' || !Object.hasOwn(CANONICAL_CUTSCENES, id)) {
      return false;
    }
    activeId = id;
    beatIndex = 0;
    return true;
  }

  function next() {
    if (!activeId) return { done: true, active: null, beatIndex: 0 };
    const spec = CANONICAL_CUTSCENES[activeId];
    if (beatIndex + 1 < spec.beats.length) {
      beatIndex += 1;
      return { done: false, active: activeId, beatIndex, beat: spec.beats[beatIndex] };
    }
    const endedId = activeId;
    activeId = null;
    beatIndex = 0;
    return { done: true, active: null, endedId, beatIndex: 0 };
  }

  function skip() {
    if (!activeId) return false;
    activeId = null;
    beatIndex = 0;
    return true;
  }

  function getState() {
    if (!activeId) {
      return { active: null, beatIndex: 0, beatCount: 0, beat: null, spec: null };
    }
    const spec = CANONICAL_CUTSCENES[activeId];
    return {
      active: activeId,
      beatIndex,
      beatCount: spec.beats.length,
      beat: spec.beats[beatIndex] || null,
      spec,
    };
  }

  return { start, next, skip, getState };
}

export function installWildCutscene(K) {
  const L = window.I18N?.L || ((ko) => ko);
  const P = K.player;
  const machine = createCutsceneMachine();

  const overlay = document.createElement('div');
  overlay.id = 'wild-cutscene-overlay';
  overlay.setAttribute('data-testid', 'cutscene-overlay');
  overlay.hidden = true;
  overlay.innerHTML = `
    <div class="wild-cs-bar is-top"></div>
    <div class="wild-cs-vignette"></div>
    <div class="wild-cs-splash" id="wild-cs-splash">
      <div class="wild-cs-brush-bg"></div>
      <div class="wild-cs-kicker" id="wild-cs-kicker"></div>
      <h2 class="wild-cs-title" id="wild-cs-title"></h2>
      <div class="wild-cs-subtitle" id="wild-cs-subtitle"></div>
    </div>
    <div class="wild-cs-dialogue">
      <div class="wild-cs-speaker-row">
        <span class="wild-cs-speaker" id="wild-cs-speaker"></span>
        <span class="wild-cs-role" id="wild-cs-role"></span>
        <span class="wild-cs-progress" id="wild-cs-progress"></span>
      </div>
      <p id="wild-cs-caption" data-testid="cutscene-caption"></p>
      <div class="wild-cs-actions">
        <button id="wild-btn-cutscene-next" type="button" data-testid="btn-cutscene-next">${L('다음 ▸', 'Next ▸')}</button>
        <button id="wild-btn-cutscene-skip" type="button" data-testid="btn-cutscene-skip">${L('건너뛰기', 'Skip')}</button>
      </div>
    </div>
    <div class="wild-cs-bar is-bottom"></div>
  `;
  document.body.append(overlay);

  const elSplash = document.getElementById('wild-cs-splash');
  const elKicker = document.getElementById('wild-cs-kicker');
  const elTitle = document.getElementById('wild-cs-title');
  const elSubtitle = document.getElementById('wild-cs-subtitle');
  const elSpeaker = document.getElementById('wild-cs-speaker');
  const elRole = document.getElementById('wild-cs-role');
  const elProgress = document.getElementById('wild-cs-progress');
  const elCaption = document.getElementById('wild-cs-caption');
  const btnNext = document.getElementById('wild-btn-cutscene-next');
  const btnSkip = document.getElementById('wild-btn-cutscene-skip');

  let savedCamera = null;
  let typeTimer = null;
  let elapsed = 0;

  function clearTypewriter() {
    if (typeTimer !== null) {
      clearInterval(typeTimer);
      typeTimer = null;
    }
  }

  function resolveFocusPosition(spec) {
    if (spec?.focusNpc) {
      const obj = K.scene?.getObjectByName?.(spec.focusNpc);
      if (obj && obj.visible) {
        const d = obj.position.distanceTo(P.pos);
        if (Number.isFinite(d) && d < 22) {
          return { pos: obj.position, yaw: obj.rotation.y || 0 };
        }
      }
    }
    return { pos: P.pos, yaw: P.yaw || 0 };
  }

  function applyCutsceneCamera() {
    const st = machine.getState();
    if (!st.active || !st.spec || !K.camera) return;
    const camCfg = st.spec.camera;
    const focus = resolveFocusPosition(st.spec);
    const fx = focus.pos.x;
    const fy = focus.pos.y;
    const fz = focus.pos.z;
    const pushIn = Math.min(0.42, elapsed * 0.12);
    const dist = Math.max(2.4, camCfg.dist - pushIn);
    const yaw = focus.yaw;
    const forwardX = Math.sin(yaw);
    const forwardZ = Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    let cx = fx + forwardX * dist + rightX * camCfg.sideOffset;
    let cy = fy + camCfg.height;
    let cz = fz + forwardZ * dist + rightZ * camCfg.sideOffset;

    // Keep camera inside active interior room walls if triggered indoors
    const room = K.wildInteriors?.activeRoom;
    if (room) {
      cx = Math.max(room.bounds.minX + 0.5, Math.min(room.bounds.maxX - 0.5, cx));
      cz = Math.max(room.bounds.minZ + 0.5, Math.min(room.bounds.maxZ - 0.5, cz));
      cy = Math.max(room.floorY + 1.15, Math.min(room.floorY + room.ceilingH - 0.5, cy));
    }

    K.camera.position.set(cx, cy, cz);
    K.camera.lookAt(fx, fy + 1.38, fz);
    K.camera.rotateZ(camCfg.dutchRad);
    if (K.camera.fov !== camCfg.fov) {
      K.camera.fov = camCfg.fov;
      K.camera.updateProjectionMatrix();
    }
  }

  function renderBeat() {
    clearTypewriter();
    const st = machine.getState();
    if (!st.active || !st.spec || !st.beat) return;

    elKicker.textContent = st.spec.kicker;
    elTitle.textContent = st.spec.splashTitle;
    elSubtitle.textContent = st.spec.splashSub;
    overlay.style.setProperty('--cs-accent', st.spec.accentColor || '#d4a853');
    elSplash.classList.toggle('is-settled', st.beatIndex > 0);

    elSpeaker.textContent = st.beat.speaker;
    elRole.textContent = st.beat.role;
    elProgress.textContent = `${st.beatIndex + 1} / ${st.beatCount}`;
    btnNext.textContent =
      st.beatIndex + 1 >= st.beatCount ? L('마치기 ▸', 'Finish ▸') : L('다음 ▸', 'Next ▸');

    const fullText = L(st.beat.text, st.beat.textEn || st.beat.text);
    // Guarantee immediate non-empty caption text on beat 0 / every advance
    const initialLen = Math.min(fullText.length, 10);
    let idx = initialLen;
    elCaption.textContent = fullText.slice(0, idx);

    if (idx < fullText.length) {
      let tickN = 0;
      typeTimer = setInterval(() => {
        idx = Math.min(fullText.length, idx + 2);
        elCaption.textContent = fullText.slice(0, idx);
        tickN += 1;
        if (tickN % 3 === 0) K.wildSfx?.play?.('typeTick');
        if (idx >= fullText.length) clearTypewriter();
      }, 24);
    }

    if (st.beat.callout) {
      K.wildSlapstick?.spawnImpactCallout?.(st.beat.callout, {
        tier: 'special',
        xPct: 50,
        yPct: 30,
        color: '#f5d280',
        duration: 900,
      });
    }
  }

  function finishCutscene(endedId) {
    clearTypewriter();
    overlay.hidden = true;
    document.body.classList.remove('wild-cutscene-active');
    if (savedCamera && K.camera) {
      K.camera.fov = savedCamera.fov;
      K.camera.updateProjectionMatrix();
      K.speedMul = savedCamera.speedMul;
      savedCamera = null;
    }
    P.clearInput?.();
    if (endedId) K.wildSave?.recordCutscene?.(endedId);
  }

  function trigger(id) {
    if (typeof id !== 'string' || !Object.hasOwn(CANONICAL_CUTSCENES, id)) {
      return false;
    }
    const wasActive = !!machine.getState().active;
    if (!wasActive) {
      K.wildSlapstick?.resetShake?.();
      savedCamera = {
        fov: K.camera?.fov || 60,
        speedMul: Number.isFinite(K.speedMul) ? K.speedMul : 1,
      };
    }
    if (K.wildHud?.titleVisible) {
      K.wildHud.dismissTitle();
    }
    if (K.wildHud?.menuOpen) {
      K.wildHud.setMenuOpen(false);
    }
    if (!machine.start(id)) return false;

    elapsed = 0;
    K.speedMul = 0;
    P.clearInput?.();
    document.body.classList.add('wild-cutscene-active');
    overlay.hidden = false;
    renderBeat();
    K.wildSfx?.play?.('splashBoom');
    applyCutsceneCamera();
    return true;
  }

  function next() {
    const st = machine.getState();
    if (!st.active) return false;
    const res = machine.next();
    if (res.done) {
      finishCutscene(res.endedId);
      return true;
    }
    renderBeat();
    return true;
  }

  function skip() {
    const st = machine.getState();
    if (!st.active) return false;
    const endedId = st.active;
    machine.skip();
    finishCutscene(endedId);
    return true;
  }

  btnNext.addEventListener('click', (e) => {
    e.stopPropagation();
    next();
  });
  btnSkip.addEventListener('click', (e) => {
    e.stopPropagation();
    skip();
  });

  // Capture-phase keyboard lock while cutscene is active (allow Space/Enter next, Esc skip, M audio)
  window.addEventListener(
    'keydown',
    (e) => {
      if (!machine.getState().active) return;
      if (e.code === 'KeyM') return; // Audio toggle stays responsive
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) next();
        return;
      }
      if (e.code === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!e.repeat) skip();
        return;
      }
      if (
        /^(Key[WASDEFJKP]|Arrow(Up|Down|Left|Right))$/.test(e.code)
      ) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    },
    true,
  );

  // All 5 canonical cutscenes are accessible from Tab 6 (Settings -> Cutscene Theater) of the 6-Tab System Menu.

  // Late camera freeze-frame hook (runs after player.js, wild-interiors.mjs, wild-slapstick.mjs)
  K.onFrame((dt) => {
    if (!machine.getState().active) return;
    elapsed += Number.isFinite(dt) ? Math.max(0, Math.min(0.05, dt)) : 0;
    K.speedMul = 0;
    applyCutsceneCamera();
  });

  K.wildCutscene = {
    ids: CANONICAL_CUTSCENE_IDS,
    get active() {
      return machine.getState().active;
    },
    getState: () => machine.getState(),
    trigger,
    next,
    skip,
  };
  return K.wildCutscene;
}
