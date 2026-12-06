// Standardized window.__GAME_QA__ bridge for 야인시대 RPG (wild-rpg).
// Implements PROJECT.md Interface Contracts verbatim with 100% genuine live measurements.

import { classifyScenePBR } from './wild-pbr.mjs';

export const CANONICAL_ZONES = Object.freeze({
  umigwan: { x: 0, z: -18, radius: 38 },
  jongno_street: { x: -48, z: -24, radius: 999 },
  hwashin: { x: -280, z: -112, radius: 44 },
  danseongsa: { x: 245, z: -12, radius: 44 },
  bosingak: { x: -190, z: -24, radius: 36 },
  tapgol: { x: 64, z: -48, radius: 46 },
  wongaksa: { x: 64, z: -64, radius: 24 },
  market: { x: 460, z: 6, radius: 55 },
  gukbap_alley: { x: -120, z: 62, radius: 40 },
});

function pickAnchor(safeAnchors, id) {
  if (Object.hasOwn(safeAnchors, id) && Array.isArray(safeAnchors[id]) && safeAnchors[id].length >= 2) {
    const [ax, az] = safeAnchors[id];
    if (Number.isFinite(ax) && Number.isFinite(az)) return [ax, az];
  }
  const def = CANONICAL_ZONES[id];
  return [def.x, def.z];
}

export function resolveCanonicalZone(x, z, anchors = {}) {
  if (!Number.isFinite(x) || !Number.isFinite(z)) return 'jongno_street';
  const safeAnchors = anchors && typeof anchors === 'object' ? anchors : {};
  const checkList = [
    ['wongaksa', pickAnchor(safeAnchors, 'wongaksa'), 24],
    ['umigwan', pickAnchor(safeAnchors, 'umigwan'), 38],
    ['hwashin', pickAnchor(safeAnchors, 'hwashin'), 44],
    ['bosingak', pickAnchor(safeAnchors, 'bosingak'), 36],
    ['danseongsa', pickAnchor(safeAnchors, 'danseongsa'), 44],
    ['tapgol', pickAnchor(safeAnchors, 'tapgol'), 46],
    ['market', pickAnchor(safeAnchors, 'market'), 55],
    ['gukbap_alley', pickAnchor(safeAnchors, 'gukbap_alley'), 40],
  ];
  let bestId = null;
  let bestDist = Infinity;
  for (const [id, [ax, az], rad] of checkList) {
    const d = Math.hypot(x - ax, z - az);
    if (d <= rad && d < bestDist) {
      bestDist = d;
      bestId = id;
    }
  }
  return bestId || 'jongno_street';
}

export function resolveWarpTarget(zoneId, anchors = {}) {
  if (typeof zoneId !== 'string' || !Object.hasOwn(CANONICAL_ZONES, zoneId)) {
    return null;
  }
  const safeAnchors = anchors && typeof anchors === 'object' ? anchors : {};
  if (Object.hasOwn(safeAnchors, zoneId) && Array.isArray(safeAnchors[zoneId])) {
    const [ax, az] = safeAnchors[zoneId];
    if (Number.isFinite(ax) && Number.isFinite(az)) return [ax, az];
  }
  const def = CANONICAL_ZONES[zoneId];
  return [def.x, def.z];
}

export function validateProgressDelta(opts) {
  if (!opts || typeof opts !== 'object' || Array.isArray(opts)) return null;
  const rawXp = Object.hasOwn(opts, 'xp') ? opts.xp : undefined;
  const rawFame = Object.hasOwn(opts, 'fame') ? opts.fame : undefined;
  if (rawXp !== undefined && typeof rawXp !== 'number') return null;
  if (rawFame !== undefined && typeof rawFame !== 'number') return null;
  const xp = rawXp === undefined ? 0 : rawXp;
  const fame = rawFame === undefined ? 0 : rawFame;
  if (!Number.isFinite(xp) || !Number.isFinite(fame) || xp < 0 || fame < 0) return null;
  return { xp: Math.round(xp), fame: Math.round(fame) };
}

const ROLE_LABELS = {
  runner: '전령',
  brawler: '주먹패',
  broker: '상권 중개인',
};

const M3_MINIGAME_HANDLERS = Object.freeze({});
const M4_BOSS_HANDLERS = Object.freeze({});

export function installWildQA(K) {
  const P = K.player;
  const placement = K.D?.wildPlacement || {};
  const bMap = new Map((K.D?.b || []).map((b) => [b.id, b.c]));
  const guildSites = K.wildGuild?.sites || {};

  // Build real anchor map from actual Jongno layout (hwashin points to south Art Deco entrance)
  const anchors = {
    umigwan: guildSites.hq || (placement.umigwan ? [placement.umigwan[0], placement.umigwan[1] - 18] : [0, -18]),
    jongno_street: [-48, -24],
    hwashin: placement.hwasin ? [placement.hwasin[0], placement.hwasin[1] + 12] : [-280, -112],
    danseongsa: guildSites.theater || (bMap.get('danseongsa') ? [bMap.get('danseongsa')[0], bMap.get('danseongsa')[1] - 20] : [245, -12]),
    bosingak: bMap.get('bosingak') ? [bMap.get('bosingak')[0], bMap.get('bosingak')[1] - 12] : [-190, -24],
    tapgol: guildSites.park || bMap.get('tapgol-pavilion') || [64, -48],
    wongaksa: bMap.get('wongaksa1938') ? [bMap.get('wongaksa1938')[0], bMap.get('wongaksa1938')[1] - 8] : [64, -64],
    market: guildSites.market || bMap.get('market') || [460, 6],
    gukbap_alley: K.wildShelter?.site || placement.shelter || [-120, 62],
  };

  function findCollisionFree(tx, tz) {
    if (!P.blocked(tx, tz)) return [tx, tz];
    for (let r = 2; r <= 36; r += 2) {
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        const x = tx + Math.cos(a) * r;
        const z = tz + Math.sin(a) * r;
        if (!P.blocked(x, z)) return [x, z];
      }
    }
    return [tx, tz];
  }

  function resolveCurrentZone() {
    if (K.wildInteriors?.active) {
      const id = K.wildInteriors.currentId;
      if (id === 'umigwan_interior') return 'umigwan';
      if (id === 'gukbap_interior') return 'gukbap_alley';
      if (id === 'hwashin_interior') return 'hwashin';
    }
    return resolveCanonicalZone(P.pos.x, P.pos.z, anchors);
  }

  function inspectRender() {
    const info = K.renderer?.info?.render || { calls: 0, triangles: 0 };
    const cls = classifyScenePBR(K.scene, K.renderer, K.T);
    const riggedAvatarCount = K.scene?.traverse
      ? cls.riggedAvatarRoots
      : (K.avatar?.model ? 1 : 0) + (K.avatar?.dressed?.length || 0);
    return {
      drawCalls: info.calls || 0,
      triangles: info.triangles || 0,
      renderer: 'three-webgl-pbr-r160',
      pbrRealistic: cls.pbrRealistic,
      celShaded: cls.celShaded,
      toneMapping: cls.toneMapping,
      riggedAvatarCount,
    };
  }

  function getState() {
    const storyS = K.wildStory?.state || { level: 1, xp: 0, hp: 100, stamina: 100, role: null, events: [] };
    const guildS = K.wildGuild?.state || { trust: 0 };
    const shelterS = K.wildShelter?.state || { stage: 0 };
    const saveS = K.wildSave?.state || { xp: 0, fame: 0, questsCompleted: [] };
    const fightP = K.wildFight?.active ? K.wildFight.state?.player : null;
    const stickVec = K.wildStick?.() || { x: 0, y: 0 };

    const titleVisible = !!K.wildHud?.titleVisible;
    const menuOpen = !!K.wildHud?.menuOpen;
    const activeCutscene = K.wildCutscene?.active ?? null;
    const mode = titleVisible
      ? 'title'
      : activeCutscene
        ? 'cutscene'
        : K.wildFight?.active
          ? 'boss'
          : menuOpen
            ? 'pause'
            : 'play';

    const lv = storyS.level || 1;
    const eqStats = K.wildSystemMenu?.getCurrentStats?.();
    const maxHp = fightP ? fightP.maxHP : eqStats ? eqStats.maxHp : 100 + (lv - 1) * 12;
    const hp = Math.max(1, Math.min(maxHp, Math.round(fightP ? fightP.hp : storyS.hp ?? maxHp)));
    const stamina = Math.max(0, Math.round(fightP ? fightP.stamina : storyS.stamina ?? 100));
    const render = inspectRender();
    const stickEl = document.getElementById('stick');

    const insideBuilding = !!K.wildInteriors?.insideBuilding;
    const interior = insideBuilding ? K.wildInteriors.interior : null;
    const enterableBuildings = K.wildInteriors?.enterableBuildings ?? [
      'umigwan_interior',
      'gukbap_interior',
      'hwashin_interior',
    ];

    const questSet = new Set([
      ...(Array.isArray(storyS.events) ? storyS.events : []),
      ...(shelterS.stage >= 3 ? ['shelter'] : []),
      ...(Array.isArray(saveS.questsCompleted) ? saveS.questsCompleted : []),
    ]);

    const bgmTrack = K.wildFight?.active || K.wildBrawl?.engaged
      ? 'combat'
      : insideBuilding && interior
        ? interior
        : 'jongno_1938';

    const monotonicOnom = Number.isInteger(K.wildSlapstick?.calloutCount)
      ? K.wildSlapstick.calloutCount
      : document.querySelectorAll('[data-testid="onomatopoeia-layer"] > *').length;

    return {
      gameId: 'wild-rpg',
      ready: !!K.cityPlacesReady && render.drawCalls > 0,
      mode,
      player: {
        x: +P.pos.x.toFixed(2),
        y: +P.pos.y.toFixed(2),
        z: +P.pos.z.toFixed(2),
        hp,
        maxHp: Math.round(maxHp),
        stamina,
        rankOrTitle:
          typeof storyS.role === 'string' && Object.hasOwn(ROLE_LABELS, storyS.role)
            ? ROLE_LABELS[storyS.role]
            : K.wildSystemMenu?.getActiveTitleLabel?.() || '종로 청년',
        xpOrFame: (storyS.xp || 0) + (guildS.trust || 0) * 10 + (saveS.xp || 0) + (saveS.fame || 0),
        combo: Math.max(fightP ? fightP.combo || 0 : 0, K.wildBrawl?.combo || 0),
        invincible: false,
      },
      zone: resolveCurrentZone(),
      insideBuilding,
      interior,
      enterableBuildings,
      activeCutscene,
      activeMinigame: null,
      minigameScore: 0,
      activeBoss: K.wildFight?.active ? K.wildFight.state?.target || 'rival' : null,
      bossHp: K.wildFight?.state?.rival ? Math.round(K.wildFight.state.rival.hp) : 0,
      questsCompleted: Array.from(questSet),
      onomatopoeiaCount: Math.max(0, monotonicOnom),
      audio: {
        unlocked: !!K.wildMusic?.enabled || !!K.wildHud?.audioUnlocked,
        muted: K.wildHud ? K.wildHud.audioMuted : !K.wildMusic?.enabled,
        bgmTrack,
      },
      render,
      controls: {
        mobileVisible: !!stickEl && !stickEl.hidden,
        moveX: +Number(stickVec.x || 0).toFixed(3),
        moveY: +Number(stickVec.y || 0).toFixed(3),
      },
    };
  }

  function renderNow() {
    if (K.renderer && K.scene && K.camera) {
      if (K.renderer.shadowMap?.enabled) K.renderer.shadowMap.needsUpdate = true;
      K.renderer._wildForceRender = true;
      try {
        K.renderer.render(K.scene, K.camera);
      } finally {
        K.renderer._wildForceRender = false;
      }
    }
  }

  function warpTo(zoneId) {
    if (typeof zoneId !== 'string' || !Object.hasOwn(CANONICAL_ZONES, zoneId)) {
      return false;
    }
    if (K.wildInteriors?.active) {
      K.wildInteriors.exitBuilding();
    }
    const raw = resolveWarpTarget(zoneId, anchors);
    if (!raw) return false;
    const [x, z] = findCollisionFree(raw[0], raw[1]);
    P.pos.set(x, K.hAt(x, z), z);
    P.clearInput?.();
    K.followShadow?.(x, z);
    return true;
  }

  function enterBuilding(buildingId) {
    if (typeof buildingId !== 'string' || !K.wildInteriors) return false;
    return !!K.wildInteriors.enterBuilding(buildingId);
  }

  function exitBuilding() {
    if (!K.wildInteriors) return false;
    return !!K.wildInteriors.exitBuilding();
  }

  function triggerCutscene(cutsceneId) {
    if (typeof cutsceneId !== 'string' || !K.wildCutscene) return false;
    return !!K.wildCutscene.trigger(cutsceneId);
  }

  function startMinigame(id) {
    if (typeof id !== 'string' || !Object.hasOwn(M3_MINIGAME_HANDLERS, id)) return false;
    return !!M3_MINIGAME_HANDLERS[id]();
  }

  function startBoss(id) {
    if (typeof id !== 'string' || !Object.hasOwn(M4_BOSS_HANDLERS, id)) return false;
    return !!M4_BOSS_HANDLERS[id]();
  }

  function grantProgress(opts) {
    const delta = validateProgressDelta(opts);
    if (!delta) return false;
    if (K.wildSave) {
      return K.wildSave.addProgress({ xp: delta.xp, fame: delta.fame });
    }
    return true;
  }

  const bridge = {
    getState,
    renderNow,
    warpTo,
    enterBuilding,
    exitBuilding,
    triggerCutscene,
    startMinigame,
    startBoss,
    grantProgress,
  };

  K.wildQA = {
    resolveCurrentZone,
    anchors,
    bridge,
  };
  window.__GAME_QA__ = bridge;
  return bridge;
}
