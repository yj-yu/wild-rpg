// Wave 1 Sleek 1938 Cinematic Noir / Mafia AAA HUD for 야인시대 RPG (wild-rpg).
// Preserves all smoke_wild.cjs DOM IDs & clickability, eliminates white prototype pills,
// clamps giant world sprites & NPC nameplates so zero labels ever clip off-screen.

export const AUDIO_STORAGE_KEY = 'wild-rpg:audio';

export function safeReadAudioPref(storage) {
  try {
    const raw = storage?.getItem?.(AUDIO_STORAGE_KEY);
    if (!raw) return { muted: true, recovered: false };
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed.muted === 'boolean') {
      return { muted: parsed.muted, recovered: false };
    }
    storage?.removeItem?.(AUDIO_STORAGE_KEY);
    return { muted: true, recovered: true };
  } catch (_) {
    try {
      storage?.removeItem?.(AUDIO_STORAGE_KEY);
    } catch (__) {}
    return { muted: true, recovered: true };
  }
}

export function safeWriteAudioPref(storage, muted) {
  if (typeof storage?.setItem !== 'function') return false;
  try {
    storage.setItem(AUDIO_STORAGE_KEY, JSON.stringify({ muted: !!muted }));
    return true;
  } catch (_) {
    return false;
  }
}

export function clampWorldSprite(dist) {
  if (!Number.isFinite(dist) || dist < 7.0 || dist > 55) {
    return { visible: false, width: 1.8, height: 0.39, opacity: 0 };
  }
  const fadeIn = Math.max(0, Math.min(1, (dist - 7.0) / 4.0));
  const fadeOut = Math.max(0, Math.min(1, (55 - dist) / 11.0));
  const opacity = +(Math.min(fadeIn, fadeOut) * 0.92).toFixed(3);
  const width = +Math.max(1.8, Math.min(2.8, 1.45 + dist * 0.036)).toFixed(3);
  const height = +(width * (1.2 / 5.5)).toFixed(3);
  return { visible: opacity > 0.02, width, height, opacity };
}

export function clampScreenLabel(sx, sy, vw, vh, marginX = 76, marginTop = 64, marginBottom = 112) {
  if (
    !Number.isFinite(sx) ||
    !Number.isFinite(sy) ||
    !Number.isFinite(vw) ||
    !Number.isFinite(vh) ||
    !Number.isFinite(marginX) ||
    !Number.isFinite(marginTop) ||
    !Number.isFinite(marginBottom) ||
    vw <= 0 ||
    vh <= 0
  ) {
    return { visible: false, x: 0, y: 0 };
  }
  if (sx < 24 || sx > vw - 24 || sy < 24 || sy > vh - 24) {
    return { visible: false, x: 0, y: 0 };
  }
  const minX = Math.min(marginX, vw * 0.45);
  const maxX = Math.max(minX, vw - minX);
  const minY = Math.min(marginTop, vh * 0.35);
  const maxY = Math.max(minY, vh - marginBottom);
  return {
    visible: true,
    x: Math.round(Math.max(minX, Math.min(maxX, sx))),
    y: Math.round(Math.max(minY, Math.min(maxY, sy))),
  };
}

const ROLE_LABELS = {
  runner: ['전령', 'Runner'],
  brawler: ['주먹패', 'Brawler'],
  broker: ['상권 중개인', 'Broker'],
};

const ZONE_LABELS = {
  umigwan: ['우미관 거리', 'Umigwan St.'],
  jongno_street: ['종로 대로', 'Jongno Blvd.'],
  hwashin: ['화신백화점 앞', 'Hwashin Plaza'],
  danseongsa: ['단성사 앞', 'Danseongsa'],
  bosingak: ['보신각 사거리', 'Bosingak'],
  tapgol: ['탑골공원', 'Tapgol Park'],
  wongaksa: ['원각사지 탑', 'Wongaksa Pagoda'],
  market: ['동대문·광장시장', 'Jongno Market'],
  gukbap_alley: ['국밥 골목', 'Gukbap Alley'],
};

const NAMED_NPC_LABELS = {
  'wild-npc-duhan': ['김두한', 'Kim Du-han'],
  'wild-npc-sirasoni': ['시라소니', 'Sirasoni'],
  'wild-npc-gumajeok': ['구마적', 'Guma-jeok'],
  'wild-shelter-chief': ['왕초', 'Wangcho'],
  'wild-book-teacher': ['서점 선생', 'Teacher'],
  'wild-poster-printer': ['인쇄소 장인', 'Printer'],
  'wild-interior-npc-umigwan-duhan': ['김두한', 'Kim Du-han'],
  'wild-interior-npc-umigwan-manager': ['우미관 지배인', 'Umigwan Manager'],
  'wild-interior-npc-gukbap-jumo': ['국밥집 주모', 'Gukbap Innkeeper'],
  'wild-interior-npc-gukbap-patron': ['종로 단골', 'Jongno Regular'],
  'wild-interior-npc-hwashin-merchant': ['화신 지배인', 'Hwashin Manager'],
  'wild-interior-npc-hwashin-lady': ['경성 모던걸', 'Modern Girl'],
  'brawl-thug-0': ['종로 건달 두목', 'Boss Ruffian'],
  'brawl-thug-1': ['우미관 골목꾼', 'Alley Tough'],
  'brawl-thug-2': ['종로 날쌘돌이', 'Quickstep'],
  'brawl-thug-3': ['시장 힘꾼', 'Market Bruiser'],
};

function getSafeStorage() {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch (_) {
    return null;
  }
}

export function installWildAAAHud(K) {
  const L = window.I18N?.L || ((ko) => ko);
  const hud = document.getElementById('hud');
  const canvas = document.getElementById('view');
  if (!hud || !canvas) return null;

  canvas.setAttribute('data-testid', 'game-canvas');
  hud.setAttribute('data-testid', 'hud-root');

  const isTouch =
    (navigator.maxTouchPoints || 0) > 0 ||
    window.matchMedia?.('(pointer:coarse)')?.matches ||
    !!K.mobile;

  // Recover corrupt audio storage without breaking autoplay policy or sandboxed iframes (wildMusic stays off at boot!)
  const initialPref = safeReadAudioPref(getSafeStorage());
  let audioMuted = true; // Always starts off until user gesture (respects autoplay + smoke_wild.cjs:397)
  let audioUnlocked = false;
  let savedPrefMuted = initialPref.muted;
  let titleVisible = true;
  let menuOpen = false;
  let lastHpPct = 100;

  // 1. Sleek Translucent 1938 Noir Title Screen Overlay (over live 3D Jongno)
  const titleScreen = document.createElement('div');
  titleScreen.id = 'wild-title-screen';
  titleScreen.setAttribute('data-testid', 'title-screen');
  titleScreen.innerHTML = `
    <div class="wild-title-card">
      <div class="wild-title-era">GYEONGSEONG 1938 · PHOTOREALISTIC PBR</div>
      <h1 class="wild-title-main">${L('야인시대 RPG', 'YAIN SIDAE RPG')}</h1>
      <p class="wild-title-sub">${L('1938 경성 종로 · 낭만과 의리의 거리', '1938 Jongno Noir · Streets of Romance & Grit')}</p>
      <div class="wild-title-landmarks">
        <span>${L('우미관', 'Umigwan')}</span>
        <span>${L('화신백화점', 'Hwashin')}</span>
        <span>${L('보신각', 'Bosingak')}</span>
        <span>${L('단성사', 'Danseongsa')}</span>
        <span>${L('전차 381호', 'Tram 381')}</span>
      </div>
      <button id="wild-btn-start" type="button" data-testid="btn-start">${L('종로 거리로 나서기 · ENTER JONGNO', 'ENTER 1938 JONGNO')}</button>
      <div class="wild-title-hint">${L('WASD 이동 · E 대화 · F/R/G/Q/T 연무 · M 음향 · Esc 메뉴', 'WASD Move · E Interact · F/R/G/Q/T Spar · M Audio · Esc Menu')}</div>
    </div>
  `;
  document.body.append(titleScreen);

  const btnStart = document.getElementById('wild-btn-start');
  function dismissTitle() {
    if (!titleVisible) return;
    titleVisible = false;
    titleScreen.classList.add('is-leaving');
    titleScreen.hidden = true;
    canvas.focus?.();
  }
  btnStart.addEventListener('click', dismissTitle);

  // Guard #avatar-wardrobe auto-open while title screen is visible
  function guardWardrobe() {
    if (!titleVisible) return;
    const wb = document.getElementById('avatar-wardrobe');
    if (wb?.open) {
      wb.close('cancel');
    }
  }

  // 2 & 3. Top-Left Flex Stack: Dossier Plate (hud-rank + hud-hp) + Collapsible Quest Tracker (hud-quest)
  const leftStack = document.createElement('div');
  leftStack.id = 'wild-left-stack';

  const dossier = document.createElement('section');
  dossier.id = 'wild-dossier';
  dossier.innerHTML = `
    <div id="wild-hud-rank" data-testid="hud-rank">
      <div class="wild-rank-left">
        <div class="wild-crest" id="wild-rank-lv">1</div>
        <div class="wild-rank-meta">
          <div class="wild-rank-title" id="wild-rank-name">${L('종로 청년', 'Jongno Youth')}</div>
          <div class="wild-rank-district" id="wild-rank-zone">${L('우미관 거리', 'Umigwan St.')}</div>
        </div>
      </div>
      <div class="wild-rank-fame" id="wild-rank-fame">${L('명성', 'Fame')} 0</div>
    </div>
    <div id="wild-hud-hp" data-testid="hud-hp">
      <div class="wild-bar-row">
        <div class="wild-bar-head"><span>${L('체력 HP', 'HP')}</span><strong id="wild-hp-val">100/100</strong></div>
        <div class="wild-bar-track"><div class="wild-bar-trail" id="wild-hp-trail"></div><div class="wild-bar-fill is-hp" id="wild-hp-fill"></div></div>
      </div>
      <div class="wild-bar-row">
        <div class="wild-bar-head"><span>${L('기력 STA', 'STA')}</span><strong id="wild-sta-val">100/100</strong></div>
        <div class="wild-bar-track is-sta"><div class="wild-bar-fill is-sta" id="wild-sta-fill"></div></div>
      </div>
      <div class="wild-bar-row">
        <div class="wild-bar-track is-xp"><div class="wild-bar-fill is-xp" id="wild-xp-fill" style="width:0%"></div></div>
      </div>
    </div>
  `;

  const questBox = document.createElement('section');
  questBox.id = 'wild-hud-quest';
  questBox.setAttribute('data-testid', 'hud-quest');
  const startCollapsed = window.innerWidth < 640;
  if (startCollapsed) questBox.classList.add('collapsed');
  questBox.innerHTML = `
    <div class="wild-quest-head" id="wild-quest-head">
      <span class="wild-quest-label">${L('현재 목표 · OBJECTIVE', 'OBJECTIVE')}</span>
      <button type="button" class="wild-quest-toggle" id="wild-quest-toggle" aria-label="${L('목표 접기/펼치기', 'Toggle objective')}">${startCollapsed ? '+' : '−'}</button>
    </div>
    <div class="wild-quest-body" id="wild-quest-body">${L('종로 거리 탐색 및 인물 인사', 'Explore Jongno & meet local figures')}</div>
  `;
  leftStack.append(dossier, questBox);
  hud.append(leftStack);

  const questToggleBtn = document.getElementById('wild-quest-toggle');
  document.getElementById('wild-quest-head').addEventListener('click', () => {
    const collapsed = questBox.classList.toggle('collapsed');
    questToggleBtn.textContent = collapsed ? '+' : '−';
  });

  // 4. Top-Right 1938 Jongno Street Radar & Ultra-Compact Utility Controls
  // Single authoritative canvas writer: #mini is owned 100% by city-runtime.js (zero competing writers, zero flicker!)
  const radarCluster = document.createElement('aside');
  radarCluster.id = 'wild-radar-cluster';

  const minimapFrame = document.createElement('div');
  minimapFrame.id = 'wild-hud-minimap';
  minimapFrame.setAttribute('data-testid', 'hud-minimap');
  const existingMini = document.getElementById('mini');
  if (existingMini) minimapFrame.append(existingMini);

  const northTag = document.createElement('div');
  northTag.className = 'wild-radar-north';
  northTag.textContent = 'N';
  minimapFrame.append(northTag);

  const clockTag = document.createElement('div');
  clockTag.className = 'wild-radar-caption';
  clockTag.id = 'wild-radar-clock';
  clockTag.textContent = `${L('우미관 거리', 'Umigwan St.')} · 16:15`;

  const utilRow = document.createElement('div');
  utilRow.className = 'wild-utility-row';

  const btnAudio = document.createElement('button');
  btnAudio.id = 'wild-btn-audio';
  btnAudio.type = 'button';
  btnAudio.className = 'wild-util-btn';
  btnAudio.setAttribute('data-testid', 'btn-audio-toggle');
  btnAudio.setAttribute('aria-pressed', 'false');
  btnAudio.title = L('배경음 켜기/끄기 (M)', 'Toggle audio (M)');
  btnAudio.textContent = L('🔇 OFF', '🔇 OFF');

  const btnMenu = document.createElement('button');
  btnMenu.id = 'wild-btn-menu';
  btnMenu.type = 'button';
  btnMenu.className = 'wild-util-btn';
  btnMenu.setAttribute('data-testid', 'btn-menu');
  btnMenu.setAttribute('aria-expanded', 'false');
  btnMenu.title = L('시스템 메뉴 열기/닫기 (Esc)', 'Toggle system menu (Esc)');
  btnMenu.textContent = L('☰ 메뉴', '☰ Menu');

  utilRow.append(btnAudio, btnMenu);
  radarCluster.append(minimapFrame, clockTag, utilRow);
  hud.append(radarCluster);

  let syncingMusicBtn = false;
  let audioIntentSeq = 0;

  function syncAudioUI() {
    const active = !audioMuted;
    btnAudio.textContent = active ? L('🔊 ON', '🔊 ON') : L('🔇 OFF', '🔇 OFF');
    btnAudio.classList.toggle('is-active', active);
    btnAudio.setAttribute('aria-pressed', String(active));
  }

  function bindMusicDrawerSync() {
    const musicBtn = document.getElementById('b-wild-music');
    if (!musicBtn || musicBtn.dataset.wildHudSynced) return;
    musicBtn.dataset.wildHudSynced = '1';
    musicBtn.addEventListener('click', () => {
      if (syncingMusicBtn) return;
      audioIntentSeq += 1;
      const mySeq = audioIntentSeq;
      audioUnlocked = true;
      // Direct click on #b-wild-music toggles wildMusic from its pre-click state
      audioMuted = !!K.wildMusic?.enabled;
      savedPrefMuted = audioMuted;
      safeWriteAudioPref(getSafeStorage(), audioMuted);
      syncAudioUI();
      setTimeout(() => {
        if (mySeq !== audioIntentSeq) return;
        const musicOn = !!K.wildMusic?.enabled;
        audioMuted = !musicOn;
        savedPrefMuted = audioMuted;
        safeWriteAudioPref(getSafeStorage(), audioMuted);
        syncAudioUI();
      }, 60);
    });
  }

  function toggleAudio() {
    audioIntentSeq += 1;
    audioUnlocked = true;
    audioMuted = !audioMuted;
    savedPrefMuted = audioMuted;
    safeWriteAudioPref(getSafeStorage(), audioMuted);
    syncAudioUI();
    const musicBtn = document.getElementById('b-wild-music');
    if (musicBtn && !titleVisible) {
      const musicOn = !!K.wildMusic?.enabled;
      if ((!audioMuted && !musicOn) || (audioMuted && musicOn)) {
        syncingMusicBtn = true;
        try {
          musicBtn.click();
        } catch (_) {
          // Ignore suspended AudioContext errors cleanly
        } finally {
          syncingMusicBtn = false;
        }
      }
    }
  }
  btnAudio.addEventListener('click', toggleAudio);

  function setMenuOpen(open) {
    menuOpen = !!open;
    btnMenu.classList.toggle('is-active', menuOpen);
    btnMenu.setAttribute('aria-expanded', String(menuOpen));
    K.wildSystemMenu?.setOpen?.(menuOpen);
  }
  btnMenu.addEventListener('click', () => {
    K.wildSfx?.play?.('uiClick');
    setMenuOpen(!menuOpen);
  });

  bindMusicDrawerSync();

  // 6. Interior Banner (hidden outdoors, ready for M2) & Impact Typography Layer
  const interiorBanner = document.createElement('div');
  interiorBanner.id = 'wild-interior-banner';
  interiorBanner.setAttribute('data-testid', 'interior-banner');
  interiorBanner.hidden = true;
  hud.append(interiorBanner);

  const onoLayer = document.createElement('div');
  onoLayer.id = 'wild-onomatopoeia-layer';
  onoLayer.setAttribute('data-testid', 'onomatopoeia-layer');
  hud.append(onoLayer);

  K.spawnCallout = (text, opts = {}) => {
    const o = opts && typeof opts === 'object' ? opts : {};
    const el = document.createElement('div');
    el.className = 'wild-callout';
    el.textContent = String(text || '');
    const xPct = Number.isFinite(o.xPct) ? o.xPct : 50 + (Math.random() - 0.5) * 14;
    const yPct = Number.isFinite(o.yPct) ? o.yPct : 38 + (Math.random() - 0.5) * 10;
    el.style.left = `${xPct}%`;
    el.style.top = `${yPct}%`;
    if (typeof o.color === 'string' && o.color) el.style.color = o.color;
    onoLayer.append(el);
    const ms = Number.isFinite(o.duration) ? o.duration : 720;
    setTimeout(() => el.remove(), ms);
    return el;
  };

  // 7. Mobile Touch Controls Container (touch-controls, touch-joystick, 4 ergonomic buttons)
  const touchControls = document.createElement('div');
  touchControls.id = 'wild-touch-controls';
  touchControls.setAttribute('data-testid', 'touch-controls');
  touchControls.hidden = !isTouch;

  const stick = document.getElementById('stick');
  const bAct = document.getElementById('b-act');
  const bJump = document.getElementById('b-jump');

  if (stick) {
    stick.setAttribute('data-testid', 'touch-joystick');
    stick.hidden = !isTouch;
    touchControls.append(stick);
  }

  const touchPad = document.createElement('div');
  touchPad.className = 'wild-touch-pad';

  const btnAttack = document.createElement('button');
  btnAttack.id = 'wild-touch-attack';
  btnAttack.type = 'button';
  btnAttack.setAttribute('data-testid', 'touch-btn-attack');
  btnAttack.textContent = L('주먹', 'Jab');
  btnAttack.addEventListener('click', () => {
    if (K.wildFight?.active) K.wildFight.action('jab');
    else if (K.wildBrawl) K.wildBrawl.attack('light');
    else {
      K.combat?.punch?.();
      K.spawnCallout(L('퍽!', 'POW!'));
    }
  });

  const btnSpecial = document.createElement('button');
  btnSpecial.id = 'wild-touch-special';
  btnSpecial.type = 'button';
  btnSpecial.setAttribute('data-testid', 'touch-btn-special');
  btnSpecial.textContent = L('필살', 'Spec');
  btnSpecial.addEventListener('click', () => {
    if (K.wildFight?.active) K.wildFight.action('special');
    else if (K.wildBrawl) K.wildBrawl.attack('special');
    else K.spawnCallout(L('사딸라!', '4 DOLLARS!'), { color: '#f3d080' });
  });

  if (bAct) {
    bAct.setAttribute('data-testid', 'touch-btn-interact');
    bAct.hidden = !isTouch;
    touchPad.append(bAct);
  }
  if (bJump) {
    bJump.setAttribute('data-testid', 'touch-btn-jump');
    bJump.hidden = !isTouch;
    touchPad.append(bJump);
  }
  touchPad.append(btnAttack, btnSpecial);
  touchControls.append(touchPad);
  hud.append(touchControls);

  // 8. Distance-Clamped World Sprites (fixes guild.mjs 5.5m giant billboards!) + Clamped HTML NPC Nameplates
  const worldSprites = [];
  K.scene.traverse((obj) => {
    if (obj.isSprite && obj.scale && obj.scale.x >= 4.5) {
      obj.material.transparent = true;
      worldSprites.push(obj);
    }
  });

  const nameplateLayer = document.createElement('div');
  nameplateLayer.id = 'wild-nameplates';
  hud.append(nameplateLayer);

  const npcTags = new Map();
  const projVec = new K.T.Vector3();

  function isEffectivelyVisible(obj) {
    let cur = obj;
    while (cur) {
      if (!cur.visible) return false;
      cur = cur.parent;
    }
    return true;
  }

  function updateLabels() {
    const camPos = K.camera.position;
    if (K.inside) {
      for (const sp of worldSprites) sp.visible = false;
    } else {
      for (const sp of worldSprites) {
        const dist = camPos.distanceTo(sp.position);
        const c = clampWorldSprite(dist);
        sp.visible = c.visible;
        if (c.visible) {
          sp.scale.set(c.width, c.height, 1);
          sp.material.opacity = c.opacity;
        }
      }
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const activeIds = new Set();

    if (!titleVisible && !K.wildCutscene?.active) {
      for (const [objName, labelPair] of Object.entries(NAMED_NPC_LABELS)) {
        if (objName.startsWith('brawl-thug-') && !K.wildBrawl?.engaged) continue;
        const obj = K.scene.getObjectByName(objName);
        if (!obj || !isEffectivelyVisible(obj)) continue;
        obj.getWorldPosition(projVec);
        const dist = camPos.distanceTo(projVec);
        if (dist < 3.0 || dist > 22) continue;

        projVec.y += 2.15;
        projVec.project(K.camera);
        if (!Number.isFinite(projVec.z) || projVec.z >= 1 || projVec.z <= -1) continue;

        const sx = (projVec.x * 0.5 + 0.5) * vw;
        const sy = (-projVec.y * 0.5 + 0.5) * vh;
        const clamped = clampScreenLabel(sx, sy, vw, vh);
        if (!clamped.visible) continue;

        activeIds.add(objName);
        let tag = npcTags.get(objName);
        if (!tag) {
          tag = document.createElement('div');
          tag.className = 'wild-npc-tag';
          tag.textContent = L(labelPair[0], labelPair[1]);
          nameplateLayer.append(tag);
          npcTags.set(objName, tag);
        }
        tag.hidden = false;
        tag.style.left = `${clamped.x}px`;
        tag.style.top = `${clamped.y}px`;
        tag.style.opacity = String(Math.max(0.35, Math.min(0.95, 1 - (dist - 12) / 14)));
      }
    }

    for (const [id, tag] of npcTags) {
      if (!activeIds.has(id)) tag.hidden = true;
    }
  }

  // Keyboard shortcuts: M for audio toggle, Esc for 6-Tab System Menu (when not in cutscene/title/dialog), Enter/Space on title screen
  window.addEventListener('keydown', (e) => {
    if (e.target?.matches?.('input, textarea, select, [contenteditable=true]')) return;
    if (titleVisible && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      dismissTitle();
      return;
    }
    if (e.code === 'KeyM' && !e.repeat && !document.querySelector('dialog[open]')) {
      toggleAudio();
    } else if (
      e.code === 'Escape' &&
      !e.repeat &&
      !titleVisible &&
      !K.wildCutscene?.active &&
      !document.querySelector('dialog[open]')
    ) {
      e.preventDefault();
      K.wildSfx?.play?.('uiClick');
      setMenuOpen(!menuOpen);
    }
  });

  // Live HUD sync loop
  const elLv = document.getElementById('wild-rank-lv');
  const elName = document.getElementById('wild-rank-name');
  const elZone = document.getElementById('wild-rank-zone');
  const elFame = document.getElementById('wild-rank-fame');
  const elHpVal = document.getElementById('wild-hp-val');
  const elHpFill = document.getElementById('wild-hp-fill');
  const elHpTrail = document.getElementById('wild-hp-trail');
  const elStaVal = document.getElementById('wild-sta-val');
  const elStaFill = document.getElementById('wild-sta-fill');
  const elXpFill = document.getElementById('wild-xp-fill');
  const elQuestBody = document.getElementById('wild-quest-body');

  let syncAccum = 0.25;
  K.onFrame((dt) => {
    guardWardrobe();
    updateLabels();
    syncAccum += dt;
    if (syncAccum < 0.2) return;
    syncAccum = 0;

    bindMusicDrawerSync();

    const storyS = K.wildStory?.state || { level: 1, xp: 0, hp: 100, stamina: 100, role: null };
    const guildS = K.wildGuild?.state || { trust: 0 };
    const fightP = K.wildFight?.active ? K.wildFight.state?.player : null;
    const eqStats = K.wildSystemMenu?.getCurrentStats?.();

    const lv = storyS.level || 1;
    const maxHp = fightP ? fightP.maxHP : eqStats ? eqStats.maxHp : 100 + (lv - 1) * 12;
    const hp = Math.max(0, Math.min(maxHp, Math.round(fightP ? fightP.hp : storyS.hp ?? maxHp)));
    const maxSta = fightP ? fightP.maxStamina : 100 + (lv - 1) * 8;
    const sta = Math.max(0, Math.min(maxSta, Math.round(fightP ? fightP.stamina : storyS.stamina ?? maxSta)));
    const xpNeed = 60 + (lv - 1) * 45;
    const xpPct = Math.max(0, Math.min(100, ((storyS.xp || 0) % xpNeed) / xpNeed * 100));
    const hpPct = Math.max(0, Math.min(100, (hp / Math.max(1, maxHp)) * 100));
    const staPct = Math.max(0, Math.min(100, (sta / Math.max(1, maxSta)) * 100));

    elLv.textContent = String(lv);
    const activeTitle = K.wildSystemMenu?.getActiveTitleLabel?.();
    const rolePair =
      typeof storyS.role === 'string' && Object.hasOwn(ROLE_LABELS, storyS.role)
        ? ROLE_LABELS[storyS.role]
        : null;
    elName.textContent = `${rolePair ? L(rolePair[0], rolePair[1]) : activeTitle || L('종로 청년', 'Jongno Youth')} · Lv.${lv}`;

    let zoneDisplay = L('우미관 거리', 'Umigwan St.');
    if (K.inside && K.wildInteriors?.activeTitle) {
      zoneDisplay = K.wildInteriors.activeTitle;
    } else {
      const zoneId = K.wildQA?.resolveCurrentZone?.() || 'umigwan';
      const zonePair =
        typeof zoneId === 'string' && Object.hasOwn(ZONE_LABELS, zoneId)
          ? ZONE_LABELS[zoneId]
          : ZONE_LABELS.jongno_street;
      zoneDisplay = L(zonePair[0], zonePair[1]);
    }
    elZone.textContent = zoneDisplay;

    const saveS = K.wildSave?.state || { xp: 0, fame: 0 };
    const fame = (storyS.xp || 0) + (guildS.trust || 0) * 10 + (saveS.xp || 0) + (saveS.fame || 0);
    elFame.textContent = `${L('명성', 'Fame')} ${fame}`;

    elHpVal.textContent = `${hp}/${Math.round(maxHp)}`;
    elHpFill.style.width = `${hpPct}%`;
    if (hpPct >= lastHpPct) {
      elHpTrail.style.transition = 'none';
      elHpTrail.style.width = `${hpPct}%`;
    } else {
      elHpTrail.style.transition = 'width 0.55s ease-out 0.18s';
      elHpTrail.style.width = `${hpPct}%`;
    }
    lastHpPct = hpPct;

    elStaVal.textContent = `${sta}/${Math.round(maxSta)}`;
    elStaFill.style.width = `${staPct}%`;
    elXpFill.style.width = `${xpPct}%`;

    // Sync live objective text (tracked 3D waypoint distance first, else story objective)
    const tracked = K.wildSystemMenu?.getTrackedObjectiveInfo?.();
    if (tracked) {
      const distStr = tracked.distance !== null ? ` · ${tracked.distance}m` : '';
      elQuestBody.textContent = `◆ ${L(tracked.titleKo, tracked.titleEn)}${distStr}`;
    } else if (!storyS.role) {
      elQuestBody.textContent = L('메뉴(ESC)에서 임무 및 역할 확인', 'Press ESC for quests & role');
    } else {
      const legacyObj = document.querySelector('#wild-rpg-hud > div:last-child')?.textContent?.trim();
      if (legacyObj) elQuestBody.textContent = legacyObj;
    }

    // Sync compact single-line Location · Time caption under minimap
    const clk = K.clock?.label || '16:15';
    clockTag.textContent = `${zoneDisplay} · ${clk}`;

    syncAudioUI();
  });

  K.wildHud = {
    get titleVisible() {
      return titleVisible;
    },
    get menuOpen() {
      return menuOpen;
    },
    get audioMuted() {
      return audioMuted;
    },
    get audioUnlocked() {
      return audioUnlocked;
    },
    get savedPrefMuted() {
      return savedPrefMuted;
    },
    dismissTitle,
    setMenuOpen,
    toggleAudio,
  };

  return K.wildHud;
}
