// V1 Online-Game-Grade 6-Tab System Menu, [1][2][3][4] Quick-Slot Hotbar &
// 3D Photorealistic PBR Objective Waypoint Beacon for 야인시대 RPG (wild-rpg).
// Zero MeshToonMaterial, zero ink outlines, zero facade/placeholder actions.

export const SYSTEM_MENU_TABS = Object.freeze([
  { id: 'character', key: '1', ko: '캐릭터', en: 'Character' },
  { id: 'inventory', key: '2', ko: '가방', en: 'Inventory' },
  { id: 'quests', key: '3', ko: '퀘스트', en: 'Quests' },
  { id: 'worldmap', key: '4', ko: '월드맵', en: 'World Map' },
  { id: 'controls', key: '5', ko: '조작법', en: 'Controls' },
  { id: 'settings', key: '6', ko: '설정', en: 'Settings' },
]);

export const COSTUME_CATALOG = Object.freeze([
  Object.freeze({
    id: 'durumagi_youth',
    ko: '종로 청년 두루마기',
    en: 'Jongno Youth Durumagi',
    rarity: 'common',
    descKo: '1938년 종로 거리의 단정한 흰 두루마기와 갓 차림.',
    descEn: 'Crisp 1938 Jongno white durumagi overcoat and traditional gat.',
    preset: 'wild-hanbok',
    colors: Object.freeze({ top: '#eee9dc', bottom: '#f4f2ec', shoes: '#f4f2ec' }),
    style: Object.freeze(['durumagi', 'gat']),
    stats: Object.freeze({ maxHp: 0, power: 0, speed: 1.0, staRegen: 1.0 }),
  }),
  Object.freeze({
    id: 'umigwan_fedora',
    ko: '우미관 중절모 정장',
    en: 'Umigwan Fedora Suit',
    rarity: 'rare',
    descKo: '우미관 앞 주먹계의 상징. 탄탄한 모직 정장과 중절모.',
    descEn: 'Iconic Umigwan tailored wool suit and dark fedora.',
    preset: 'wild-modern',
    colors: Object.freeze({ top: '#2b2a2e', bottom: '#232226', shoes: '#1b1b1d' }),
    style: Object.freeze(['fedora']),
    stats: Object.freeze({ maxHp: 15, power: 2, speed: 1.04, staRegen: 1.05 }),
  }),
  Object.freeze({
    id: 'yain_muffler_coat',
    ko: '야인 붉은 머플러 코트',
    en: 'Yain Crimson Coat',
    rarity: 'epic',
    descKo: '짙은 흑갈색 외투와 붉은 옷고름 포인트. 싸움꾼의 기백이 깃든다.',
    descEn: 'Dark espresso coat with crimson lapel accent. Boosts brawling grit.',
    preset: 'wild-modern',
    colors: Object.freeze({ top: '#3a2220', bottom: '#221f22', shoes: '#181515' }),
    style: Object.freeze(['durumagi-dark', 'fedora', 'goreum']),
    stats: Object.freeze({ maxHp: 25, power: 4, speed: 1.06, staRegen: 1.1 }),
  }),
  Object.freeze({
    id: 'hwashin_modern_suit',
    ko: '화신 모던 신사복',
    en: 'Hwashin Modern Suit',
    rarity: 'rare',
    descKo: '화신백화점 맞춤 신사복과 도리우찌 모자. 발걸음이 한결 가볍다.',
    descEn: 'Tailored Hwashin department store suit and newsboy cap. Agile stride.',
    preset: 'wild-student',
    colors: Object.freeze({ top: '#2b3648', bottom: '#222834', shoes: '#1b1b1d' }),
    style: Object.freeze(['newsboy', 'glasses']),
    stats: Object.freeze({ maxHp: 10, power: 2, speed: 1.12, staRegen: 1.25 }),
  }),
]);

export const TITLE_CATALOG = Object.freeze([
  Object.freeze({
    id: 'jongno_rookie',
    ko: '종로 새내기',
    en: 'Jongno Newcomer',
    fameNeed: 0,
    stats: Object.freeze({ maxHp: 0, power: 0, speed: 1.0 }),
    perkKo: '기본 균형 능력치',
    perkEn: 'Balanced baseline stats',
  }),
  Object.freeze({
    id: 'umigwan_fist',
    ko: '우미관 주먹',
    en: 'Umigwan Fist',
    fameNeed: 0,
    stats: Object.freeze({ maxHp: 10, power: 2, speed: 1.02 }),
    perkKo: '최대 체력 +10 · 공격력 +2',
    perkEn: 'Max HP +10 · Power +2',
  }),
  Object.freeze({
    id: 'four_dollar_negotiator',
    ko: '사딸라 협상가',
    en: '4-Dollar Negotiator',
    fameNeed: 0,
    stats: Object.freeze({ maxHp: 5, power: 1, speed: 1.05 }),
    perkKo: '이동속도 +5% · 체력 +5 · 공격력 +1',
    perkEn: 'Speed +5% · HP +5 · Power +1',
  }),
  Object.freeze({
    id: 'gyeongseong_legend',
    ko: '경성 전설',
    en: 'Gyeongseong Legend',
    fameNeed: 100,
    stats: Object.freeze({ maxHp: 25, power: 4, speed: 1.08 }),
    perkKo: '명성 100 해금 · 체력 +25 · 공격력 +4 · 속도 +8%',
    perkEn: 'Unlocks at 100 Fame · HP +25 · PWR +4 · SPD +8%',
  }),
]);

export const ITEM_CATALOG = Object.freeze([
  Object.freeze({
    id: 'gukbap',
    ko: '종로 국밥',
    en: 'Jongno Gukbap',
    shortKo: '국밥',
    shortEn: 'Soup',
    icon: '🍲',
    rarity: 'rare',
    cooldown: 3.0,
    hp: 40,
    stamina: 30,
    spirit: 0,
    fame: 0,
    buff: null,
    callout: '크으~!',
    sfx: 'mealSlurp',
    descKo: '김이 모락모락 나는 종로 원조 국밥. 체력 +40, 기력 +30 즉시 회복.',
    descEn: 'Steaming 1938 Jongno gukbap. Restores +40 HP & +30 Stamina.',
  }),
  Object.freeze({
    id: 'seolleongtang',
    ko: '특선 설렁탕',
    en: 'Special Seolleongtang',
    shortKo: '설렁탕',
    shortEn: 'Broth',
    icon: '🥣',
    rarity: 'epic',
    cooldown: 5.0,
    hp: 999,
    stamina: 50,
    spirit: 15,
    fame: 0,
    buff: Object.freeze({ kind: 'power', amount: 5, duration: 20 }),
    callout: '진국이다!',
    sfx: 'mealSlurp',
    descKo: '사골을 푹 고아낸 특선 설렁탕. 체력 전회복 + 20초간 공격력 +5 버프.',
    descEn: 'Rich bone broth. Full HP heal + +5 Power buff for 20s.',
  }),
  Object.freeze({
    id: 'bandage',
    ko: '쌍칼 붕대',
    en: 'Ssangkal Bandage',
    shortKo: '붕대',
    shortEn: 'Wrap',
    icon: '🩹',
    rarity: 'common',
    cooldown: 2.0,
    hp: 25,
    stamina: 10,
    spirit: 0,
    fame: 0,
    buff: null,
    callout: '지혈 완료!',
    sfx: 'itemUse',
    descKo: '종로 뒷골목 비상용 무명 붕대. 체력 +25, 기력 +10 신속 회복.',
    descEn: 'Emergency alley cotton wrap. Restores +25 HP & +10 Stamina.',
  }),
  Object.freeze({
    id: 'four_dollars',
    ko: '4달러 지폐',
    en: 'Four-Dollar Bill',
    shortKo: '4달러',
    shortEn: '$4',
    icon: '💵',
    rarity: 'legendary',
    cooldown: 6.0,
    hp: 0,
    stamina: 25,
    spirit: 100,
    fame: 5,
    buff: null,
    callout: '사딸라!',
    sfx: 'specialRoar',
    descKo: '전설의 협상 부적. 기백(SPIRIT) 100% 즉시 충전 + 명성 +5!',
    descEn: 'Legendary negotiation talisman. Fills Spirit to 100% + +5 Fame!',
  }),
  Object.freeze({
    id: 'umigwan_ticket',
    ko: '우미관 특석 표',
    en: 'Umigwan VIP Ticket',
    shortKo: '특석표',
    shortEn: 'Ticket',
    icon: '🎟️',
    rarity: 'rare',
    cooldown: 4.0,
    hp: 0,
    stamina: 25,
    spirit: 10,
    fame: 0,
    buff: Object.freeze({ kind: 'speed', amount: 0.25, duration: 20 }),
    callout: '우미관 입장!',
    sfx: 'equip',
    descKo: '활극 영화 특석 초대권. 20초간 이동속도 +25% 버프 및 기력 +25.',
    descEn: 'Action matinee VIP pass. +25% Move Speed for 20s & +25 Stamina.',
  }),
  Object.freeze({
    id: 'hwashin_button',
    ko: '화신 양복 단추',
    en: 'Hwashin Suit Button',
    shortKo: '단추',
    shortEn: 'Button',
    icon: '🪡',
    rarity: 'common',
    cooldown: 2.0,
    hp: 0,
    stamina: 40,
    spirit: 0,
    fame: 0,
    buff: null,
    callout: '단정하게!',
    sfx: 'itemUse',
    descKo: '옷매무새를 다잡아주는 화신백화점 고급 단추. 기력 +40 회복.',
    descEn: 'Fine Hwashin brass button. Restores +40 Stamina immediately.',
  }),
]);

export const QUEST_CATALOG = Object.freeze([
  Object.freeze({
    id: 'umigwan_brawl_clear',
    ko: '우미관 거리 평정',
    en: 'Clear Umigwan Street Brawl',
    categoryKo: '주먹 활극',
    categoryEn: 'Brawl Arc',
    zone: 'umigwan',
    interior: null,
    rewardKo: '+50 명성 · +35 XP',
    rewardEn: '+50 Fame · +35 XP',
    descKo: '우미관 앞 거리 건달 4인방을 콤보와 도미노 넉백으로 평정하라.',
    descEn: 'Defeat the 4 street ruffians outside Umigwan Theater.',
  }),
  Object.freeze({
    id: 'gukbap_visit',
    ko: '종로 국밥 한 그릇',
    en: 'Jongno Gukbap Visit',
    categoryKo: '일일 작전',
    categoryEn: 'Daily Op',
    zone: 'gukbap_alley',
    interior: 'gukbap_interior',
    rewardKo: '+25 명성 · 체력 회복',
    rewardEn: '+25 Fame · Full Rest',
    descKo: '종로 원조 국밥집에 들어가 주모와 인사하고 국밥 한 그릇을 맛보라.',
    descEn: 'Enter Jongno Original Gukbap House and greet the innkeeper.',
  }),
  Object.freeze({
    id: 'hwashin_patrol',
    ko: '화신백화점 순찰',
    en: 'Hwashin Art Deco Patrol',
    categoryKo: '상권 순찰',
    categoryEn: 'District Patrol',
    zone: 'hwashin',
    interior: 'hwashin_interior',
    rewardKo: '+30 명성 · +20 XP',
    rewardEn: '+30 Fame · +20 XP',
    descKo: '종로 사거리 화신백화점 아르데코 로비를 시찰하고 지배인을 만나라.',
    descEn: 'Inspect Hwashin Dept. Store Art Deco Lobby and meet the manager.',
  }),
  Object.freeze({
    id: 'duhan_meeting',
    ko: '김두한 면담',
    en: 'Meet Kim Du-han',
    categoryKo: '본편 스토리',
    categoryEn: 'Main Story',
    zone: 'umigwan',
    interior: 'umigwan_interior',
    rewardKo: '+40 명성 · 우미관 신뢰',
    rewardEn: '+40 Fame · Umigwan Trust',
    descKo: '우미관 로비 또는 거리에서 김두한을 만나 종로의 사정을 들어라.',
    descEn: 'Meet Kim Du-han in Umigwan lobby or Jongno street.',
  }),
  Object.freeze({
    id: 'jongno_market_tour',
    ko: '종로 상권 순회',
    en: 'Jongno Market Circuit',
    categoryKo: '상권 의뢰',
    categoryEn: 'Commerce',
    zone: 'market',
    interior: null,
    rewardKo: '+30 명성 · 상권 신뢰',
    rewardEn: '+30 Fame · Market Trust',
    descKo: '동대문·광장시장 상권을 순회하며 상인들의 의뢰를 확인하라.',
    descEn: 'Tour Dongdaemun/Gwangjang Market and check merchant errands.',
  }),
]);

export const WORLDMAP_DISTRICTS = Object.freeze([
  Object.freeze({ id: 'hwashin', ko: '화신백화점', en: 'Hwashin' }),
  Object.freeze({ id: 'bosingak', ko: '보신각', en: 'Bosingak' }),
  Object.freeze({ id: 'gukbap_alley', ko: '국밥 골목', en: 'Gukbap Alley' }),
  Object.freeze({ id: 'jongno_street', ko: '종로 대로', en: 'Jongno Blvd' }),
  Object.freeze({ id: 'umigwan', ko: '우미관 거리', en: 'Umigwan St' }),
  Object.freeze({ id: 'tapgol', ko: '탑골공원', en: 'Tapgol Park' }),
  Object.freeze({ id: 'wongaksa', ko: '원각사지 탑', en: 'Wongaksa' }),
  Object.freeze({ id: 'danseongsa', ko: '단성사', en: 'Danseongsa' }),
  Object.freeze({ id: 'market', ko: '광장·동대문시장', en: 'Jongno Market' }),
]);

export const WORLDMAP_VENUES = Object.freeze([
  Object.freeze({ id: 'umigwan_interior', zone: 'umigwan', ko: '우미관 로비·극장', en: 'Umigwan Lobby' }),
  Object.freeze({ id: 'gukbap_interior', zone: 'gukbap_alley', ko: '종로 원조 국밥집', en: 'Gukbap House' }),
  Object.freeze({ id: 'hwashin_interior', zone: 'hwashin', ko: '화신백화점 로비', en: 'Hwashin Lobby' }),
]);

const COSTUME_BY_ID = new Map(COSTUME_CATALOG.map((c) => [c.id, c]));
const TITLE_BY_ID = new Map(TITLE_CATALOG.map((t) => [t.id, t]));
const ITEM_BY_ID = new Map(ITEM_CATALOG.map((i) => [i.id, i]));
const QUEST_BY_ID = new Map(QUEST_CATALOG.map((q) => [q.id, q]));

export function computePlayerStats(costumeId, titleId, level = 1, buffs = {}) {
  const lv = Number.isFinite(level) && level >= 1 ? Math.floor(level) : 1;
  const costume = COSTUME_BY_ID.get(costumeId) || COSTUME_CATALOG[0];
  const title = TITLE_BY_ID.get(titleId) || TITLE_CATALOG[0];
  const safeBuffs = buffs && typeof buffs === 'object' ? buffs : {};
  const powerBuff = Object.hasOwn(safeBuffs, 'power') && Number.isFinite(safeBuffs.power) ? Math.max(0, safeBuffs.power) : 0;
  const speedBuff = Object.hasOwn(safeBuffs, 'speed') && Number.isFinite(safeBuffs.speed) ? Math.max(0, safeBuffs.speed) : 0;

  const maxHpBonus = costume.stats.maxHp + title.stats.maxHp;
  const powerBonus = costume.stats.power + title.stats.power + powerBuff;
  const speedMul = +(costume.stats.speed * title.stats.speed * (1 + speedBuff)).toFixed(3);
  const maxHp = 100 + (lv - 1) * 12 + maxHpBonus;
  const power = 3 + (lv - 1) + powerBonus;
  return {
    maxHp,
    maxHpBonus,
    power,
    powerBonus,
    speedMul,
    staRegen: costume.stats.staRegen,
  };
}

export function computeBrawlMedal(brawlWins, bestCombo) {
  const wins = Number.isFinite(brawlWins) && brawlWins > 0 ? Math.floor(brawlWins) : 0;
  const combo = Number.isFinite(bestCombo) && bestCombo > 0 ? Math.floor(bestCombo) : 0;
  if (wins === 0 && combo < 3) return { grade: '—', color: '#a99982' };
  if (combo >= 15 || wins >= 5) return { grade: 'S', color: '#ffd97a' };
  if (combo >= 9 || wins >= 3) return { grade: 'A', color: '#e6b85c' };
  if (combo >= 5 || wins >= 1) return { grade: 'B', color: '#8fd4a4' };
  return { grade: 'C', color: '#9ab6cf' };
}

export function applyQuickSlotAssignment(slots, slotIdx, itemId) {
  const base = Array.isArray(slots) ? slots.slice(0, 4) : [null, null, null, null];
  while (base.length < 4) base.push(null);
  if (!Number.isInteger(slotIdx) || slotIdx < 0 || slotIdx > 3) return base;
  if (itemId !== null && !ITEM_BY_ID.has(itemId)) return base;
  base[slotIdx] = itemId;
  return base;
}

export function consumeInventoryItem(inventory, itemId) {
  if (!inventory || typeof inventory !== 'object' || Array.isArray(inventory)) {
    return { ok: false, remaining: 0 };
  }
  if (typeof itemId !== 'string' || !ITEM_BY_ID.has(itemId)) {
    return { ok: false, remaining: 0 };
  }
  const cur = Object.hasOwn(inventory, itemId) && Number.isFinite(inventory[itemId]) ? Math.floor(inventory[itemId]) : 0;
  if (cur <= 0) return { ok: false, remaining: 0 };
  inventory[itemId] = cur - 1;
  return { ok: true, remaining: cur - 1 };
}

export function computeObjectiveDistance(px, pz, tx, tz) {
  if (!Number.isFinite(px) || !Number.isFinite(pz) || !Number.isFinite(tx) || !Number.isFinite(tz)) {
    return null;
  }
  return Math.round(Math.hypot(tx - px, tz - pz));
}

export function installWildSystemMenu(K) {
  const T = K.T;
  const P = K.player;
  const L = window.I18N?.L || ((ko) => ko);
  const hud = document.getElementById('hud');
  if (!hud) return null;

  let activeTab = 'character';
  let selectedItemId = 'gukbap';
  const cooldowns = new Map(); // itemId -> remaining seconds
  const activeBuffs = {
    power: 0,
    powerTimer: 0,
    speed: 0,
    speedTimer: 0,
  };

  function getSaveState() {
    return K.wildSave?.state || {
      xp: 0,
      fame: 0,
      questsCompleted: [],
      cutscenesSeen: [],
      brawlWins: 0,
      bestCombo: 0,
      costume: 'durumagi_youth',
      title: 'jongno_rookie',
      inventory: { gukbap: 3, seolleongtang: 1, bandage: 4, four_dollars: 2, umigwan_ticket: 2, hwashin_button: 3 },
      quickSlots: ['gukbap', 'bandage', 'four_dollars', 'umigwan_ticket'],
      trackedQuest: 'umigwan_brawl_clear',
      settings: { quality: 'high', exposure: 1.08, shadows: true, bgmVolume: 0.7, sfxVolume: 0.8, camSensitivity: 1.0 },
    };
  }

  function getTotalFame() {
    const storyS = K.wildStory?.state || { xp: 0 };
    const guildS = K.wildGuild?.state || { trust: 0 };
    const saveS = getSaveState();
    return (storyS.xp || 0) + (guildS.trust || 0) * 10 + (saveS.xp || 0) + (saveS.fame || 0);
  }

  function getCurrentStats() {
    const saveS = getSaveState();
    const lv = K.wildStory?.state?.level || 1;
    return computePlayerStats(saveS.costume, saveS.title, lv, {
      power: activeBuffs.powerTimer > 0 ? activeBuffs.power : 0,
      speed: activeBuffs.speedTimer > 0 ? activeBuffs.speed : 0,
    });
  }

  function syncCombatAndSpeedStats() {
    const st = getCurrentStats();
    K.wildBrawl?.setStatBonus?.({ maxHpBonus: st.maxHpBonus, powerBonus: st.powerBonus });
    if (!K.wildCutscene?.active) {
      K.speedMul = st.speedMul;
    }
    return st;
  }

  function applyCostumeVisuals(costumeId) {
    const cfg = COSTUME_BY_ID.get(costumeId);
    if (!cfg) return false;
    // Update rigged 3D Quaternius avatar via K.avatar & K.style (genuinely visible!)
    try {
      if (K.avatar?.apply) {
        const cur = K.avatar.profile || {};
        K.avatar.apply({
          ...cur,
          body: 'm',
          preset: cfg.preset,
          colors: { ...(cur.colors || {}), ...cfg.colors },
        });
      }
      if (K.style?.state && K.style?.wear && K.style?.item) {
        const slots = ['hat', 'face', 'neck', 'back', 'outer'];
        const wantBySlot = new Map();
        for (const sid of cfg.style) {
          const it = K.style.item(sid);
          if (it) wantBySlot.set(it.slot, sid);
        }
        for (const sl of slots) {
          const want = wantBySlot.get(sl) || '';
          const cur = K.style.state[sl] || '';
          if (cur !== want) {
            if (want) K.style.wear(want);
            else if (cur) K.style.wear(cur);
          }
        }
      }
      K.wildPBR?.markShadowDirty?.();
    } catch (_) {
      // Safe if avatar manifest still loading
    }
    return true;
  }

  function equipCostume(costumeId) {
    const cfg = COSTUME_BY_ID.get(costumeId);
    if (!cfg) return false;
    K.wildSave?.setCostume?.(costumeId);
    applyCostumeVisuals(costumeId);
    syncCombatAndSpeedStats();
    K.wildSfx?.play?.('equip');
    K.toast?.(`${L('복장 변경', 'Outfit equipped')}: ${L(cfg.ko, cfg.en)}`);
    renderActiveTab();
    return true;
  }

  function equipTitle(titleId) {
    const cfg = TITLE_BY_ID.get(titleId);
    if (!cfg) return false;
    if (getTotalFame() < cfg.fameNeed) {
      K.toast?.(L(`명성 ${cfg.fameNeed} 이상에서 해금됩니다.`, `Requires ${cfg.fameNeed} Fame.`));
      return false;
    }
    K.wildSave?.setTitle?.(titleId);
    syncCombatAndSpeedStats();
    K.wildSfx?.play?.('equip');
    K.toast?.(`${L('칭호 장착', 'Title equipped')}: ${L(cfg.ko, cfg.en)}`);
    renderActiveTab();
    return true;
  }

  function useItem(itemId) {
    const item = ITEM_BY_ID.get(itemId);
    if (!item) return false;
    const cd = cooldowns.get(itemId) || 0;
    if (cd > 0.05) {
      K.toast?.(L(`${item.ko} 재사용 대기 중 (${cd.toFixed(1)}초)`, `${item.en} cooling down (${cd.toFixed(1)}s)`));
      return false;
    }
    const consumed = K.wildSave ? K.wildSave.useItem(itemId) : false;
    if (!consumed) {
      K.toast?.(L(`${item.ko} 수량이 부족합니다.`, `Out of ${item.en}.`));
      return false;
    }

    cooldowns.set(itemId, item.cooldown);
    const st = getCurrentStats();
    const storyS = K.wildStory?.state;
    if (item.hp > 0) {
      if (storyS) storyS.hp = Math.min(st.maxHp, (storyS.hp ?? 100) + item.hp);
      K.wildBrawl?.heal?.(item.hp, 0);
    }
    if (item.stamina > 0) {
      const maxSta = 100 + ((storyS?.level || 1) - 1) * 8;
      if (storyS) storyS.stamina = Math.min(maxSta, (storyS.stamina ?? 100) + item.stamina);
      K.wildBrawl?.heal?.(0, item.stamina);
    }
    if (item.spirit > 0) {
      K.wildBrawl?.addSpirit?.(item.spirit);
    }
    if (item.fame > 0) {
      K.wildSave?.addProgress?.({ fame: item.fame });
    }
    if (item.buff) {
      if (item.buff.kind === 'power') {
        activeBuffs.power = item.buff.amount;
        activeBuffs.powerTimer = item.buff.duration;
      } else if (item.buff.kind === 'speed') {
        activeBuffs.speed = item.buff.amount;
        activeBuffs.speedTimer = item.buff.duration;
      }
      syncCombatAndSpeedStats();
    }

    K.wildSfx?.play?.(item.sfx || 'itemUse');
    K.spawnCallout?.(item.callout, {
      tier: item.rarity === 'legendary' ? 'special' : 'heavy',
      color: item.rarity === 'legendary' ? '#ffd97a' : '#f3d080',
      xPct: 50,
      yPct: 32,
    });
    K.toast?.(`${item.icon} ${L(item.ko, item.en)} ${L('사용!', 'used!')}`);
    renderQuickbar();
    if (K.wildHud?.menuOpen) renderActiveTab();
    return true;
  }

  function useQuickSlot(slotIdx) {
    if (!Number.isInteger(slotIdx) || slotIdx < 0 || slotIdx > 3) return false;
    const slots = getSaveState().quickSlots || [];
    const itemId = slots[slotIdx];
    if (!itemId) return false;
    return useItem(itemId);
  }

  function assignQuickSlot(slotIdx, itemId) {
    const ok = K.wildSave?.setQuickSlot?.(slotIdx, itemId);
    if (ok) {
      K.wildSfx?.play?.('uiClick');
      renderQuickbar();
      if (K.wildHud?.menuOpen) renderActiveTab();
    }
    return !!ok;
  }

  // --- 3D Photorealistic PBR Objective Waypoint Beacon (ZERO toon/inkOutline!) ---
  const beaconGroup = new T.Group();
  beaconGroup.name = 'wild-objective-beacon';
  beaconGroup.visible = false;

  const beamMat = new T.MeshStandardMaterial({
    color: 0xf0c96e,
    emissive: 0xd4a853,
    emissiveIntensity: 1.15,
    roughness: 0.28,
    metalness: 0.35,
    transparent: true,
    opacity: 0.16,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const beamMesh = new T.Mesh(new T.CylinderGeometry(0.07, 0.19, 10, 20, 1, true), beamMat);
  beamMesh.position.y = 5.0;
  beaconGroup.add(beamMesh);

  const ringMat = new T.MeshStandardMaterial({
    color: 0xf7dca0,
    emissive: 0xd4a853,
    emissiveIntensity: 1.35,
    roughness: 0.24,
    metalness: 0.6,
    transparent: true,
    opacity: 0.68,
    side: T.DoubleSide,
    depthWrite: false,
  });
  const ringMesh = new T.Mesh(new T.RingGeometry(0.72, 1.02, 32), ringMat);
  ringMesh.rotation.x = -Math.PI / 2;
  ringMesh.position.y = 0.14;
  beaconGroup.add(ringMesh);

  const diamondMat = new T.MeshStandardMaterial({
    color: 0xffebc0,
    emissive: 0xd4a853,
    emissiveIntensity: 1.15,
    roughness: 0.2,
    metalness: 0.78,
  });
  const diamondMesh = new T.Mesh(new T.OctahedronGeometry(0.32, 0), diamondMat);
  diamondMesh.position.y = 2.85;
  beaconGroup.add(diamondMesh);

  K.scene.add(beaconGroup);

  function resolveQuestCoords(questId) {
    const q = QUEST_BY_ID.get(questId);
    if (!q) return null;
    if (questId === 'umigwan_brawl_clear') {
      const umigwan = K.D?.wildPlacement?.umigwan;
      return umigwan ? [umigwan[0] + 5.8, umigwan[1] - 17.4] : [5.8, -17.4];
    }
    const anchors = K.wildQA?.anchors || {};
    if (Object.hasOwn(anchors, q.zone) && Array.isArray(anchors[q.zone])) {
      return anchors[q.zone];
    }
    return [0, -18];
  }

  function getTrackedObjectiveInfo() {
    const qid = getSaveState().trackedQuest;
    if (!qid) return null;
    const q = QUEST_BY_ID.get(qid);
    if (!q) return null;
    const coords = resolveQuestCoords(qid);
    const dist = coords ? computeObjectiveDistance(P.pos.x, P.pos.z, coords[0], coords[1]) : null;
    return {
      id: q.id,
      titleKo: q.ko,
      titleEn: q.en,
      zone: q.zone,
      coords,
      distance: dist,
    };
  }

  function setTrackedQuest(questId) {
    if (questId !== null && (typeof questId !== 'string' || !QUEST_BY_ID.has(questId))) {
      return false;
    }
    const next = questId === null || getSaveState().trackedQuest === questId ? null : questId;
    K.wildSave?.setTrackedQuest?.(next);
    K.wildSfx?.play?.('uiClick');
    updateBeacon(0);
    renderActiveTab();
    if (next) {
      const q = QUEST_BY_ID.get(next);
      K.toast?.(`${L('목표 추적 시작', 'Tracking')}: ${q ? L(q.ko, q.en) : next}`);
    } else {
      K.toast?.(L('목표 추적 해제', 'Quest tracking cleared'));
    }
    return true;
  }

  let beaconClock = 0;
  function updateBeacon(dt) {
    beaconClock += Number.isFinite(dt) ? Math.min(0.1, Math.max(0, dt)) : 0;
    const qid = getSaveState().trackedQuest;
    if (!qid || K.inside || K.wildInteriors?.active || K.wildCutscene?.active) {
      beaconGroup.visible = false;
      return;
    }
    const coords = resolveQuestCoords(qid);
    if (!coords) {
      beaconGroup.visible = false;
      return;
    }
    const [tx, tz] = coords;
    const ty = K.hAt ? K.hAt(tx, tz) : 20;
    const distToPlayer = Math.hypot(tx - P.pos.x, tz - P.pos.z);
    const proximityFade = Math.max(0.15, Math.min(1, (distToPlayer - 1.5) / 3.5));
    beaconGroup.visible = true;
    beaconGroup.position.set(tx, ty, tz);
    const pulse = 1 + Math.sin(beaconClock * 3.2) * 0.12;
    ringMesh.scale.set(pulse, pulse, 1);
    ringMat.opacity = 0.64 * proximityFade;
    beamMat.opacity = (0.14 + 0.06 * (0.5 + 0.5 * Math.sin(beaconClock * 2.4))) * proximityFade;
    diamondMesh.position.y = 2.75 + Math.sin(beaconClock * 2.8) * 0.28;
    diamondMesh.rotation.y = beaconClock * 1.6;
  }

  // --- Bottom-Center [1][2][3][4] Quick-Slot Hotbar ---
  const quickbar = document.createElement('section');
  quickbar.id = 'wild-quickbar';
  quickbar.setAttribute('aria-label', L('퀵슬롯', 'Quick Slots'));
  const slotEls = [];
  for (let i = 0; i < 4; i++) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'wild-qslot';
    btn.dataset.slotIdx = String(i);
    btn.innerHTML = `
      <span class="wild-qslot-key">${i + 1}</span>
      <span class="wild-qslot-icon"></span>
      <span class="wild-qslot-name"></span>
      <span class="wild-qslot-qty"></span>
      <span class="wild-qslot-cd"></span>
    `;
    btn.addEventListener('click', () => useQuickSlot(i));
    quickbar.append(btn);
    slotEls.push(btn);
  }
  hud.append(quickbar);

  const lastSlotSig = ['', '', '', ''];
  function renderQuickbar() {
    const saveS = getSaveState();
    const slots = saveS.quickSlots || [];
    const inv = saveS.inventory || {};
    for (let i = 0; i < 4; i++) {
      const btn = slotEls[i];
      const itemId = slots[i];
      const item = itemId ? ITEM_BY_ID.get(itemId) : null;
      const qty = item && Object.hasOwn(inv, item.id) ? inv[item.id] : 0;
      const cd = item ? cooldowns.get(item.id) || 0 : 0;
      const cdPct = item && item.cooldown > 0 ? Math.max(0, Math.min(100, (cd / item.cooldown) * 100)) : 0;
      const cdStr = `${cdPct.toFixed(0)}%`;
      const sig = `${item ? item.id : ''}|${qty}|${cdStr}`;
      if (sig === lastSlotSig[i]) continue;
      lastSlotSig[i] = sig;

      btn.className = `wild-qslot${item ? ` rarity-${item.rarity}` : ' is-empty'}${qty <= 0 ? ' is-depleted' : ''}`;
      btn.title = item ? `${L(item.ko, item.en)} (${qty}) — [${i + 1}]` : `[${i + 1}] ${L('비어 있음', 'Empty')}`;
      btn.querySelector('.wild-qslot-icon').textContent = item ? item.icon : '·';
      btn.querySelector('.wild-qslot-name').textContent = item ? L(item.shortKo, item.shortEn) : '';
      btn.querySelector('.wild-qslot-qty').textContent = item ? `×${qty}` : '';
      btn.querySelector('.wild-qslot-cd').style.height = cdStr;
    }
  }

  // --- Full 6-Tab Online-Game System Menu Overlay ---
  const backdrop = document.createElement('div');
  backdrop.id = 'wild-sysmenu-backdrop';
  backdrop.hidden = true;

  const modal = document.createElement('section');
  modal.id = 'wild-sysmenu';
  modal.setAttribute('role', 'dialog');
  modal.setAttribute('aria-modal', 'true');
  modal.setAttribute('aria-label', L('야인시대 시스템 메뉴', 'Yain Sidae System Menu'));

  modal.innerHTML = `
    <div class="wild-sm-header">
      <div class="wild-sm-brand">
        <span class="wild-sm-era">1938 GYEONGSEONG</span>
        <h2 class="wild-sm-title">${L('야인시대 시스템 메뉴', 'YAIN SIDAE SYSTEM MENU')}</h2>
      </div>
      <nav class="wild-sm-tabs" id="wild-sm-tabs" role="tablist">
        ${SYSTEM_MENU_TABS.map(
          (t) =>
            `<button type="button" class="wild-sm-tab" role="tab" data-sys-tab="${t.id}" aria-selected="false"><kbd>${t.key}</kbd><span>${L(t.ko, t.en)}</span></button>`,
        ).join('')}
      </nav>
      <button type="button" class="wild-sm-close" id="wild-sm-close" aria-label="${L('메뉴 닫기', 'Close menu')}">✕ ESC</button>
    </div>
    <div class="wild-sm-body" id="wild-sm-body">
      <div class="wild-sm-pane" data-sys-pane="character" hidden></div>
      <div class="wild-sm-pane" data-sys-pane="inventory" hidden></div>
      <div class="wild-sm-pane" data-sys-pane="quests" hidden></div>
      <div class="wild-sm-pane" data-sys-pane="worldmap" hidden></div>
      <div class="wild-sm-pane" data-sys-pane="controls" hidden></div>
      <div class="wild-sm-pane" data-sys-pane="settings" hidden></div>
    </div>
    <div class="wild-sm-footer">
      <span><a href="map-provenance.json" target="_blank" rel="noopener">서울역사박물관 1936 / OSM (ODbL) / Mapzen DEM</a> · Quaternius CC0</span>
      <span class="wild-sm-footer-keys">${L('[1~6] 탭 전환 · [←/→] 이동 · [ESC] 닫기', '[1–6] Tabs · [←/→] Switch · [ESC] Close')}</span>
    </div>
  `;
  backdrop.append(modal);
  hud.append(backdrop);

  const panes = new Map();
  for (const t of SYSTEM_MENU_TABS) {
    panes.set(t.id, modal.querySelector(`[data-sys-pane="${t.id}"]`));
  }

  // Legacy engine tool button parking containers (moved cleanly OUT of live gameplay HUD!)
  const questToolsHost = document.createElement('div');
  questToolsHost.className = 'wild-sm-tool-row';
  const mapToolsHost = document.createElement('div');
  mapToolsHost.className = 'wild-sm-tool-row';
  const settingsToolsHost = document.createElement('div');
  settingsToolsHost.className = 'wild-sm-tool-row';
  const avatarToolsHost = document.createElement('div');
  avatarToolsHost.className = 'wild-sm-tool-row';

  const AUTO_CLOSE_TOOL_IDS = new Set([
    'b-places',
    'b-story',
    'b-guild',
    'b-npc-talk',
    'b-shelter',
    'etav-photo-btn',
    'b-fight',
    'b-brawl',
    'b-team',
    'dk-avatar',
    'style',
  ]);

  function attachToolButton(id, host) {
    const el = document.getElementById(id);
    if (!el) return;
    if (!el.dataset.wildMenuBound) {
      el.dataset.wildMenuBound = '1';
      el.classList.add('wild-sm-legacy-btn');
      if (AUTO_CLOSE_TOOL_IDS.has(id)) {
        el.addEventListener('click', () => {
          if (K.wildHud?.menuOpen) K.wildHud.setMenuOpen(false);
        });
      }
    }
    if (el.parentElement !== host) host.append(el);
  }

  function adoptLegacyTools() {
    for (const id of ['dk-avatar', 'style']) attachToolButton(id, avatarToolsHost);
    for (const id of ['b-story', 'b-guild', 'b-npc-talk', 'b-shelter']) attachToolButton(id, questToolsHost);
    for (const id of ['b-places', 'b-clear', 'b-history']) attachToolButton(id, mapToolsHost);
    for (const id of ['etav-photo-btn', 'b-fight', 'b-brawl', 'b-team', 'b-wild-music', 'b-lang', 'b-hub']) {
      attachToolButton(id, settingsToolsHost);
    }
  }

  // Close on backdrop click or close button
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) K.wildHud?.setMenuOpen?.(false);
  });
  modal.querySelector('#wild-sm-close').addEventListener('click', () => {
    K.wildSfx?.play?.('uiClick');
    K.wildHud?.setMenuOpen?.(false);
  });

  // Tab buttons & subtle hover SFX
  modal.querySelectorAll('.wild-sm-tab').forEach((btn) => {
    btn.addEventListener('mouseenter', () => K.wildSfx?.play?.('uiHover'));
    btn.addEventListener('click', () => {
      setActiveTab(btn.dataset.sysTab);
    });
  });

  function setActiveTab(tabId) {
    if (!panes.has(tabId)) return false;
    activeTab = tabId;
    modal.querySelectorAll('.wild-sm-tab').forEach((btn) => {
      const isAct = btn.dataset.sysTab === tabId;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-selected', String(isAct));
    });
    for (const [id, pane] of panes.entries()) {
      pane.hidden = id !== tabId;
    }
    K.wildSfx?.play?.('uiTab');
    renderActiveTab();
    return true;
  }

  // --- Tab 1: Character / Profile & Equipment Switcher ---
  function renderCharacterTab(pane) {
    adoptLegacyTools();
    const saveS = getSaveState();
    const storyS = K.wildStory?.state || { level: 1, xp: 0, hp: 100, stamina: 100 };
    const lv = storyS.level || 1;
    const stats = getCurrentStats();
    const hp = Math.max(0, Math.min(stats.maxHp, Math.round(K.wildBrawl?.engaged ? K.wildBrawl.hp : storyS.hp ?? stats.maxHp)));
    const maxSta = 100 + (lv - 1) * 8;
    const sta = Math.max(0, Math.min(maxSta, Math.round(storyS.stamina ?? maxSta)));
    const spirit = Math.round(K.wildBrawl?.meter || 0);
    const fame = getTotalFame();
    const xpNeed = 60 + (lv - 1) * 45;
    const xpPct = Math.max(0, Math.min(100, ((storyS.xp || 0) % xpNeed) / xpNeed * 100));
    const curTitle = TITLE_BY_ID.get(saveS.title) || TITLE_CATALOG[0];
    const curCostume = COSTUME_BY_ID.get(saveS.costume) || COSTUME_CATALOG[0];

    const buffTags = [];
    if (activeBuffs.powerTimer > 0) buffTags.push(`공격력 +${activeBuffs.power} (${Math.ceil(activeBuffs.powerTimer)}s)`);
    if (activeBuffs.speedTimer > 0) buffTags.push(`이동속도 +${Math.round(activeBuffs.speed * 100)}% (${Math.ceil(activeBuffs.speedTimer)}s)`);

    pane.innerHTML = `
      <div class="wild-sm-grid-2">
        <div class="wild-sm-card">
          <div class="wild-sm-profile-head">
            <div class="wild-sm-crest">Lv.${lv}</div>
            <div>
              <div class="wild-sm-profile-name">${L(curTitle.ko, curTitle.en)}</div>
              <div class="wild-sm-profile-sub">${L(curCostume.ko, curCostume.en)} · ${L('명성', 'Fame')} ${fame}</div>
            </div>
          </div>
          <div class="wild-sm-exp-bar">
            <div class="wild-sm-exp-fill" style="width:${xpPct.toFixed(0)}%"></div>
          </div>
          <div class="wild-sm-stat-grid">
            <div class="wild-sm-stat"><span>${L('체력 HP', 'HP')}</span><strong>${hp} / ${stats.maxHp}</strong></div>
            <div class="wild-sm-stat"><span>${L('기력 STA', 'STA')}</span><strong>${sta} / ${maxSta}</strong></div>
            <div class="wild-sm-stat"><span>${L('기백 SPIRIT', 'SPIRIT')}</span><strong>${spirit}%</strong></div>
            <div class="wild-sm-stat"><span>${L('명성 FAME', 'FAME')}</span><strong>${fame}</strong></div>
            <div class="wild-sm-stat"><span>${L('공격력 PWR', 'PWR')}</span><strong>${stats.power}</strong></div>
            <div class="wild-sm-stat"><span>${L('이동속도 SPD', 'SPD')}</span><strong>${Math.round(stats.speedMul * 100)}%</strong></div>
          </div>
          ${buffTags.length ? `<div class="wild-sm-buffs">${buffTags.map((b) => `<span>★ ${b}</span>`).join('')}</div>` : ''}
          <div class="wild-sm-section-label">${L('세부 외형 · WARDROBE', 'DETAILED WARDROBE')}</div>
          <div id="wild-sm-avatar-tools-slot"></div>
        </div>

        <div class="wild-sm-card">
          <div class="wild-sm-section-label">${L('1938 종로 의상 교체 · COSTUMES (실시간 3D 반영)', '1938 JONGNO OUTFITS (LIVE 3D)')}</div>
          <div class="wild-sm-choice-list">
            ${COSTUME_CATALOG.map((c) => {
              const eq = saveS.costume === c.id;
              return `<button type="button" class="wild-sm-choice rarity-${c.rarity}${eq ? ' is-equipped' : ''}" data-equip-costume="${c.id}">
                <div class="wild-sm-choice-top"><strong>${L(c.ko, c.en)}</strong><span>${eq ? L('착용 중', 'Equipped') : L('착용', 'Equip')}</span></div>
                <small>${L(c.descKo, c.descEn)} · HP +${c.stats.maxHp} / PWR +${c.stats.power} / SPD ${Math.round(c.stats.speed * 100)}%</small>
              </button>`;
            }).join('')}
          </div>

          <div class="wild-sm-section-label" style="margin-top:12px">${L('종로 칭호 · TITLES', 'JONGNO TITLES')}</div>
          <div class="wild-sm-title-grid">
            ${TITLE_CATALOG.map((t) => {
              const eq = saveS.title === t.id;
              const locked = fame < t.fameNeed;
              return `<button type="button" class="wild-sm-title-btn${eq ? ' is-equipped' : ''}" data-equip-title="${t.id}" ${locked ? 'disabled' : ''}>
                <strong>${locked ? '🔒 ' : ''}${L(t.ko, t.en)}</strong>
                <small>${L(t.perkKo, t.perkEn)}</small>
              </button>`;
            }).join('')}
          </div>
        </div>
      </div>
    `;
    pane.querySelector('#wild-sm-avatar-tools-slot')?.append(avatarToolsHost);
    pane.querySelectorAll('[data-equip-costume]').forEach((b) => {
      b.addEventListener('click', () => equipCostume(b.dataset.equipCostume));
    });
    pane.querySelectorAll('[data-equip-title]').forEach((b) => {
      b.addEventListener('click', () => equipTitle(b.dataset.equipTitle));
    });
  }

  // --- Tab 2: Inventory & Quick-Slot Assignment ---
  function renderInventoryTab(pane) {
    const saveS = getSaveState();
    const inv = saveS.inventory || {};
    const slots = saveS.quickSlots || [];
    const sel = ITEM_BY_ID.get(selectedItemId) || ITEM_CATALOG[0];
    const selQty = Object.hasOwn(inv, sel.id) ? inv[sel.id] : 0;
    const rarityKo = { common: '일반', rare: '희귀', epic: '영웅', legendary: '전설' };

    pane.innerHTML = `
      <div class="wild-sm-grid-inv">
        <div class="wild-sm-card">
          <div class="wild-sm-section-label">${L('1938 종로 소지품 · INVENTORY', '1938 JONGNO INVENTORY')}</div>
          <div class="wild-sm-inv-grid">
            ${ITEM_CATALOG.map((it) => {
              const qty = Object.hasOwn(inv, it.id) ? inv[it.id] : 0;
              const isSel = it.id === sel.id;
              return `<button type="button" class="wild-sm-inv-cell rarity-${it.rarity}${isSel ? ' is-selected' : ''}${qty <= 0 ? ' is-zero' : ''}" data-select-item="${it.id}">
                <span class="wild-sm-inv-icon">${it.icon}</span>
                <span class="wild-sm-inv-name">${L(it.ko, it.en)}</span>
                <span class="wild-sm-inv-qty">×${qty}</span>
              </button>`;
            }).join('')}
          </div>
          <div class="wild-sm-section-label" style="margin-top:12px">${L('현재 퀵슬롯 구성 · [1][2][3][4]', 'ACTIVE QUICK SLOTS')}</div>
          <div class="wild-sm-qpreview">
            ${[0, 1, 2, 3]
              .map((idx) => {
                const sid = slots[idx];
                const it = sid ? ITEM_BY_ID.get(sid) : null;
                return `<div class="wild-sm-qpreview-cell"><kbd>${idx + 1}</kbd> ${it ? `${it.icon} ${L(it.shortKo, it.shortEn)}` : L('비어 있음', 'Empty')}</div>`;
              })
              .join('')}
          </div>
        </div>

        <div class="wild-sm-card wild-sm-item-detail rarity-${sel.rarity}">
          <div class="wild-sm-detail-head">
            <div class="wild-sm-detail-icon">${sel.icon}</div>
            <div>
              <div class="wild-sm-detail-name">${L(sel.ko, sel.en)}</div>
              <div class="wild-sm-detail-rarity rarity-${sel.rarity}">${rarityKo[sel.rarity] || sel.rarity} · ${L('보유', 'Owned')} ×${selQty}</div>
            </div>
          </div>
          <p class="wild-sm-detail-desc">${L(sel.descKo, sel.descEn)}</p>
          <div class="wild-sm-detail-meta">
            <span>${L('재사용 대기', 'Cooldown')}: ${sel.cooldown}s</span>
            <span>${L('연출', 'Callout')}: "${sel.callout}"</span>
          </div>
          <button type="button" class="wild-sm-primary-btn" id="wild-sm-use-item" ${selQty <= 0 ? 'disabled' : ''}>${L('지금 사용하기 · USE ITEM', 'USE ITEM NOW')}</button>
          <div class="wild-sm-section-label" style="margin-top:12px">${L('퀵슬롯 배정 · ASSIGN TO HOTBAR', 'ASSIGN TO QUICK SLOT')}</div>
          <div class="wild-sm-assign-row">
            ${[0, 1, 2, 3]
              .map(
                (idx) =>
                  `<button type="button" class="wild-sm-btn${slots[idx] === sel.id ? ' is-equipped' : ''}" data-assign-slot="${idx}">[${idx + 1}] ${L('슬롯', 'Slot')}</button>`,
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    pane.querySelectorAll('[data-select-item]').forEach((b) => {
      b.addEventListener('click', () => {
        selectedItemId = b.dataset.selectItem;
        K.wildSfx?.play?.('uiClick');
        renderInventoryTab(pane);
      });
    });
    pane.querySelector('#wild-sm-use-item')?.addEventListener('click', () => useItem(sel.id));
    pane.querySelectorAll('[data-assign-slot]').forEach((b) => {
      b.addEventListener('click', () => assignQuickSlot(Number(b.dataset.assignSlot), sel.id));
    });
  }

  // --- Tab 3: Quests, Daily Ops, Medals & 3D Beacon Tracking ---
  function renderQuestsTab(pane) {
    adoptLegacyTools();
    const saveS = getSaveState();
    const completed = new Set(saveS.questsCompleted || []);
    const medal = computeBrawlMedal(saveS.brawlWins, saveS.bestCombo);

    pane.innerHTML = `
      <div class="wild-sm-quest-top">
        <div class="wild-sm-medal-card">
          <div class="wild-sm-medal-badge" style="color:${medal.color};border-color:${medal.color}">${medal.grade}</div>
          <div>
            <strong>${L('우미관 난투 기록 · BRAWL MEDAL', 'UMIGWAN BRAWL RECORD')}</strong>
            <small>${L('평정', 'Wins')}: ${saveS.brawlWins || 0} · ${L('최고 콤보', 'Best Combo')}: ${saveS.bestCombo || 0} HIT · ${L('완료 임무', 'Quests')}: ${completed.size}</small>
          </div>
        </div>
        <div class="wild-sm-activities-box">
          <div class="wild-sm-section-label">${L('종로 활동 · STORY & GUILD', 'JONGNO ACTIVITIES')}</div>
          <div id="wild-sm-quest-tools-slot"></div>
        </div>
      </div>

      <div class="wild-sm-quest-list">
        ${QUEST_CATALOG.map((q) => {
          const done = completed.has(q.id);
          const tracked = saveS.trackedQuest === q.id;
          const coords = resolveQuestCoords(q.id);
          const dist = coords ? computeObjectiveDistance(P.pos.x, P.pos.z, coords[0], coords[1]) : null;
          return `<div class="wild-sm-quest-item${tracked ? ' is-tracked' : ''}${done ? ' is-done' : ''}">
            <div class="wild-sm-quest-main">
              <div class="wild-sm-quest-head">
                <span class="wild-sm-quest-cat">${L(q.categoryKo, q.categoryEn)}</span>
                <strong>${L(q.ko, q.en)}</strong>
                ${done ? `<span class="wild-sm-badge-done">${L('완료', 'DONE')}</span>` : ''}
                ${tracked ? `<span class="wild-sm-badge-track">${L('3D 비콘 추적 중', 'TRACKING')}</span>` : ''}
              </div>
              <p>${L(q.descKo, q.descEn)}</p>
              <small>${L('보상', 'Reward')}: ${L(q.rewardKo, q.rewardEn)}${dist !== null ? ` · ${L('거리', 'Dist')} ${dist}m` : ''}</small>
            </div>
            <div class="wild-sm-quest-actions">
              <button type="button" class="wild-sm-btn${tracked ? ' is-equipped' : ''}" data-track-quest="${q.id}">
                ${tracked ? L('추적 해제', 'Untrack') : L('추적 (3D 비콘)', 'Track Beacon')}
              </button>
            </div>
          </div>`;
        }).join('')}
      </div>
    `;
    pane.querySelector('#wild-sm-quest-tools-slot')?.append(questToolsHost);
    pane.querySelectorAll('[data-track-quest]').forEach((b) => {
      b.addEventListener('click', () => setTrackedQuest(b.dataset.trackQuest));
    });
  }

  // --- Tab 4: Interactive 1938 Jongno World Map & 1-Click Fast Travel ---
  function renderWorldMapTab(pane) {
    adoptLegacyTools();
    const anchors = K.wildQA?.anchors || {};
    const curZone = K.wildQA?.resolveCurrentZone?.() || 'umigwan';
    const tracked = getTrackedObjectiveInfo();

    // Project real Jongno coordinates (x: -360..540, z: -180..180) onto 0..100% map canvas
    const toPct = (x, z) => {
      const u = Math.max(6, Math.min(94, ((x + 360) / 900) * 100));
      const v = Math.max(10, Math.min(90, ((z + 170) / 360) * 100));
      return [u, v];
    };
    const [pu, pv] = toPct(P.pos.x, P.pos.z);

    const npcPins = [
      { id: 'duhan', label: L('김두한', 'Du-han'), obj: K.scene.getObjectByName('wild-npc-duhan') },
      { id: 'sirasoni', label: L('시라소니', 'Sirasoni'), obj: K.scene.getObjectByName('wild-npc-sirasoni') },
      { id: 'gumajeok', label: L('구마적', 'Guma-jeok'), obj: K.scene.getObjectByName('wild-npc-gumajeok') },
    ].filter((n) => n.obj);

    pane.innerHTML = `
      <div class="wild-sm-map-layout">
        <div class="wild-sm-map-canvas" id="wild-sm-map-canvas">
          <div class="wild-sm-map-road"></div>
          <div class="wild-sm-map-title">1938 GYEONGSEONG · JONGNO TACTICAL MAP</div>
          ${WORLDMAP_DISTRICTS.map((d) => {
            const pt = Object.hasOwn(anchors, d.id) ? anchors[d.id] : [0, -18];
            const [u, v] = toPct(pt[0], pt[1]);
            const isHere = curZone === d.id && !K.inside;
            const isTracked = tracked?.zone === d.id;
            return `<button type="button" class="wild-sm-map-pin${isHere ? ' is-here' : ''}${isTracked ? ' is-tracked' : ''}" style="left:${u.toFixed(1)}%;top:${v.toFixed(1)}%" data-fast-travel="${d.id}" title="${L(d.ko, d.en)} — ${L('클릭하여 빠른 이동', 'Click to Fast Travel')}">
              <span class="wild-sm-pin-dot"></span>
              <span class="wild-sm-pin-label">${L(d.ko, d.en)}</span>
            </button>`;
          }).join('')}
          ${npcPins
            .map((n) => {
              const [u, v] = toPct(n.obj.position.x, n.obj.position.z);
              return `<div class="wild-sm-npc-pin" style="left:${u.toFixed(1)}%;top:${v.toFixed(1)}%" title="${n.label}">★ ${n.label}</div>`;
            })
            .join('')}
          <div class="wild-sm-player-pin" style="left:${pu.toFixed(1)}%;top:${pv.toFixed(1)}%" title="${L('현재 위치', 'Player')}"></div>
        </div>

        <div class="wild-sm-map-side">
          <div class="wild-sm-section-label">${L('실내 진입 (3대 실사 명소) · ENTER VENUE', 'ENTERABLE 1938 VENUES')}</div>
          <div class="wild-sm-venue-list">
            ${WORLDMAP_VENUES.map(
              (v) =>
                `<button type="button" class="wild-sm-btn wild-sm-venue-btn${K.wildInteriors?.currentId === v.id ? ' is-equipped' : ''}" data-enter-venue="${v.id}">🚪 ${L(v.ko, v.en)}</button>`,
            ).join('')}
          </div>

          <div class="wild-sm-section-label" style="margin-top:10px">${L('9대 구역 빠른 이동 · FAST TRAVEL', '9 JONGNO DISTRICTS')}</div>
          <div class="wild-sm-district-grid">
            ${WORLDMAP_DISTRICTS.map(
              (d) =>
                `<button type="button" class="wild-sm-btn${curZone === d.id && !K.inside ? ' is-equipped' : ''}" data-fast-travel="${d.id}">${L(d.ko, d.en)}</button>`,
            ).join('')}
          </div>

          <div class="wild-sm-section-label" style="margin-top:10px">${L('지도 도구 · MAP TOOLS', 'MAP TOOLS')}</div>
          <div id="wild-sm-map-tools-slot"></div>
        </div>
      </div>
    `;
    pane.querySelector('#wild-sm-map-tools-slot')?.append(mapToolsHost);

    pane.querySelectorAll('[data-fast-travel]').forEach((b) => {
      b.addEventListener('click', () => {
        const z = b.dataset.fastTravel;
        if (K.wildQA?.bridge?.warpTo?.(z)) {
          K.wildSfx?.play?.('fastTravel');
          K.wildHud?.setMenuOpen?.(false);
          const d = WORLDMAP_DISTRICTS.find((x) => x.id === z);
          K.toast?.(`${L('빠른 이동 완료', 'Fast Travel')}: ${d ? L(d.ko, d.en) : z}`);
        }
      });
    });
    pane.querySelectorAll('[data-enter-venue]').forEach((b) => {
      b.addEventListener('click', () => {
        const vid = b.dataset.enterVenue;
        if (K.wildInteriors?.enterBuilding?.(vid)) {
          K.wildSfx?.play?.('fastTravel');
          K.wildHud?.setMenuOpen?.(false);
        }
      });
    });
  }

  // --- Tab 5: Controls & Brawl Combo Guide (Cleanly Replaces Hidden #hint!) ---
  function renderControlsTab(pane) {
    pane.innerHTML = `
      <div class="wild-sm-grid-2">
        <div class="wild-sm-card">
          <div class="wild-sm-section-label">${L('키보드 & 마우스 조작 · DESKTOP CONTROLS', 'DESKTOP CONTROLS')}</div>
          <div class="wild-sm-key-list">
            <div><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd><span>${L('이동 / 인력거 조향', 'Move / Steer Rickshaw')}</span></div>
            <div><kbd>Shift</kbd><span>${L('전력 질주', 'Sprint')}</span></div>
            <div><kbd>Space</kbd><span>${L('점프 / 난투 회피', 'Jump / Brawl Evade')}</span></div>
            <div><kbd>E</kbd><span>${L('실내 출입 · 인물 대화 · 인력거 탑승', 'Enter Venue / Talk / Rickshaw')}</span></div>
            <div><kbd>J</kbd><span>${L('주먹 연타 (3연타 콤보)', 'Light Punch (3-Hit Combo)')}</span></div>
            <div><kbd>K</kbd><span>${L('어퍼컷 / 기백 100% 회오리 필살', 'Uppercut / 100% Spirit Special')}</span></div>
            <div><kbd>G</kbd><span>${L('저스트 가드 (방어 유지)', 'Hold Guard / Just Guard')}</span></div>
            <div><kbd>1</kbd><kbd>2</kbd><kbd>3</kbd><kbd>4</kbd><span>${L('퀵슬롯 아이템 즉시 사용', 'Use Quick-Slot Item')}</span></div>
            <div><kbd>M</kbd> / <kbd>P</kbd> / <kbd>ESC</kbd><span>${L('음향 음소거 / 사진 촬영 / 시스템 메뉴', 'Mute Audio / Photo / System Menu')}</span></div>
          </div>
        </div>

        <div class="wild-sm-card">
          <div class="wild-sm-section-label">${L('우미관 1대다 난투 콤보 가이드 · COMBO CHART', '1vMANY BRAWL COMBOS')}</div>
          <div class="wild-sm-combo-cards">
            <div class="wild-sm-combo-row"><strong>J → J → J</strong><span>${L('종로 3연타 넉백 → 도미노 충돌 연쇄 유발!', '3-Hit Knockback → Domino chain bowling!')}</span></div>
            <div class="wild-sm-combo-row"><strong>K (어퍼컷)</strong><span>${L('적을 공중으로 띄워 벽 튕김 추가 충격', 'High launcher into wall-bounce slapstick')}</span></div>
            <div class="wild-sm-combo-row"><strong>기백 100% + K</strong><span>${L('우미관 회오리 어퍼! 주변 전원 광역 넉백 + "사딸라!"', 'Tornado Uppercut AoE + "4 Dollars!" roar')}</span></div>
            <div class="wild-sm-combo-row"><strong>타이밍 G / Space</strong><span>${L('저스트 가드 히트스톱 & 기백 급속 충전', 'Just Guard hitstop & rapid Spirit gain')}</span></div>
          </div>

          <div class="wild-sm-section-label" style="margin-top:12px">${L('모바일 터치 조작 · MOBILE GUIDE', 'MOBILE TOUCH GUIDE')}</div>
          <p class="wild-sm-detail-desc" style="margin:6px 0 0">
            ${L('좌측 조이스틱으로 이동, 화면 드래그로 카메라 회전, 우측 패드로 주먹/필살/점프/상호작용, 하단 [1~4] 터치로 국밥·붕대 즉시 사용.', 'Left stick to move, drag screen to orbit camera, right pad for Jab/Special/Jump/Interact, tap [1–4] for instant items.')}
          </p>
        </div>
      </div>
    `;
  }

  // --- Tab 6: System Settings, Audio, Graphics, Save/Load, Photo & Cutscene Theater ---
  function renderSettingsTab(pane) {
    adoptLegacyTools();
    const saveS = getSaveState();
    const set = saveS.settings || {};
    const muted = !!K.wildHud?.audioMuted;
    const csLabels = {
      intro_jongno: L('제1막 종로', 'Act 1 Jongno'),
      four_dollars_clash: L('사딸라!', '4 Dollars!'),
      dramatic_shock: L('경악의 순간', 'Shock!'),
      boss_intro: L('보스 등장', 'Boss Intro'),
      boss_ko: L('보스 격파', 'Boss KO'),
    };

    pane.innerHTML = `
      <div class="wild-sm-grid-2">
        <div class="wild-sm-card">
          <div class="wild-sm-section-label">${L('그래픽 설정 · GRAPHICS PBR', 'GRAPHICS PBR SETTINGS')}</div>
          <div class="wild-sm-setting-row">
            <span>${L('품질 프리셋', 'Quality Preset')}</span>
            <div class="wild-sm-seg">
              ${[
                ['ultra', L('울트라', 'Ultra')],
                ['high', L('높음', 'High')],
                ['balanced', L('균형', 'Balanced')],
              ]
                .map(
                  ([q, lbl]) =>
                    `<button type="button" class="wild-sm-seg-btn${set.quality === q ? ' is-active' : ''}" data-set-quality="${q}">${lbl}</button>`,
                )
                .join('')}
            </div>
          </div>
          <div class="wild-sm-setting-row">
            <label for="wild-set-exp">${L('노출 (Exposure)', 'Exposure')} <strong id="wild-set-exp-val">${(set.exposure ?? 1.08).toFixed(2)}</strong></label>
            <input id="wild-set-exp" type="range" min="0.80" max="1.45" step="0.02" value="${(set.exposure ?? 1.08).toFixed(2)}" />
          </div>
          <div class="wild-sm-setting-row">
            <span>${L('실시간 그림자 (Shadows)', 'Dynamic Shadows')}</span>
            <button type="button" class="wild-sm-btn${set.shadows !== false ? ' is-equipped' : ''}" id="wild-set-shadows">${set.shadows !== false ? 'ON' : 'OFF'}</button>
          </div>

          <div class="wild-sm-section-label" style="margin-top:12px">${L('음향 & 카메라 · AUDIO & CAMERA', 'AUDIO & CAMERA')}</div>
          <div class="wild-sm-setting-row">
            <label for="wild-set-bgm">${L('배경음악 BGM', 'BGM Volume')} <strong id="wild-set-bgm-val">${Math.round((set.bgmVolume ?? 0.7) * 100)}%</strong></label>
            <input id="wild-set-bgm" type="range" min="0" max="1" step="0.05" value="${(set.bgmVolume ?? 0.7).toFixed(2)}" />
          </div>
          <div class="wild-sm-setting-row">
            <label for="wild-set-sfx">${L('효과음 SFX', 'SFX Volume')} <strong id="wild-set-sfx-val">${Math.round((set.sfxVolume ?? 0.8) * 100)}%</strong></label>
            <input id="wild-set-sfx" type="range" min="0" max="1" step="0.05" value="${(set.sfxVolume ?? 0.8).toFixed(2)}" />
          </div>
          <div class="wild-sm-setting-row">
            <span>${L('전체 음소거', 'Master Mute')}</span>
            <button type="button" class="wild-sm-btn${!muted ? ' is-equipped' : ''}" id="wild-set-mute">${muted ? L('음소거 중 (OFF)', 'Muted (OFF)') : L('재생 중 (ON)', 'Active (ON)')}</button>
          </div>
          <div class="wild-sm-setting-row">
            <label for="wild-set-cam">${L('카메라 감도', 'Camera Sensitivity')} <strong id="wild-set-cam-val">${(set.camSensitivity ?? 1.0).toFixed(1)}×</strong></label>
            <input id="wild-set-cam" type="range" min="0.5" max="2.0" step="0.1" value="${(set.camSensitivity ?? 1.0).toFixed(1)}" />
          </div>
        </div>

        <div class="wild-sm-card">
          <div class="wild-sm-section-label">${L('저장 관리 · SAVE DATA', 'SAVE & PROGRESS')}</div>
          <div class="wild-sm-tool-row">
            <button type="button" class="wild-sm-btn" id="wild-set-save">💾 ${L('수동 저장', 'Save')}</button>
            <button type="button" class="wild-sm-btn" id="wild-set-load">📂 ${L('불러오기', 'Reload')}</button>
            <button type="button" class="wild-sm-btn is-danger" id="wild-set-reset">↺ ${L('초기화', 'Reset')}</button>
          </div>

          <div class="wild-sm-section-label" style="margin-top:12px">${L('명장면 극장 · 5 CUTSCENES', 'CUTSCENE THEATER')}</div>
          <div class="wild-sm-tool-row">
            ${Object.entries(csLabels)
              .map(([cid, lbl]) => `<button type="button" class="wild-sm-btn" data-play-cutscene="${cid}">🎬 ${lbl}</button>`)
              .join('')}
          </div>

          <div class="wild-sm-section-label" style="margin-top:12px">${L('촬영 · 대결장 · 기타 도구', 'PHOTO · ARENA · TOOLS')}</div>
          <div id="wild-sm-settings-tools-slot"></div>
        </div>
      </div>
    `;
    pane.querySelector('#wild-sm-settings-tools-slot')?.append(settingsToolsHost);

    pane.querySelectorAll('[data-set-quality]').forEach((b) => {
      b.addEventListener('click', () => {
        const q = b.dataset.setQuality;
        K.wildSave?.updateSettings?.({ quality: q });
        K.wildPBR?.applyGraphicsSettings?.({ quality: q });
        K.wildSfx?.play?.('uiClick');
        renderSettingsTab(pane);
      });
    });

    const expInput = pane.querySelector('#wild-set-exp');
    expInput?.addEventListener('input', () => {
      const val = parseFloat(expInput.value);
      pane.querySelector('#wild-set-exp-val').textContent = val.toFixed(2);
      K.wildSave?.updateSettings?.({ exposure: val });
      K.wildPBR?.applyGraphicsSettings?.({ exposure: val });
    });

    pane.querySelector('#wild-set-shadows')?.addEventListener('click', () => {
      const next = !(getSaveState().settings?.shadows !== false);
      K.wildSave?.updateSettings?.({ shadows: next });
      K.wildPBR?.applyGraphicsSettings?.({ shadows: next });
      K.wildSfx?.play?.('uiClick');
      renderSettingsTab(pane);
    });

    const bgmInput = pane.querySelector('#wild-set-bgm');
    bgmInput?.addEventListener('input', () => {
      const val = parseFloat(bgmInput.value);
      pane.querySelector('#wild-set-bgm-val').textContent = `${Math.round(val * 100)}%`;
      K.wildSave?.updateSettings?.({ bgmVolume: val });
      K.wildMusic?.setVolume?.(val);
    });

    const sfxInput = pane.querySelector('#wild-set-sfx');
    sfxInput?.addEventListener('input', () => {
      const val = parseFloat(sfxInput.value);
      pane.querySelector('#wild-set-sfx-val').textContent = `${Math.round(val * 100)}%`;
      K.wildSave?.updateSettings?.({ sfxVolume: val });
      K.wildSfx?.setVolume?.(val);
    });

    pane.querySelector('#wild-set-mute')?.addEventListener('click', () => {
      K.wildHud?.toggleAudio?.();
      renderSettingsTab(pane);
    });

    const camInput = pane.querySelector('#wild-set-cam');
    camInput?.addEventListener('input', () => {
      const val = parseFloat(camInput.value);
      pane.querySelector('#wild-set-cam-val').textContent = `${val.toFixed(1)}×`;
      K.wildSave?.updateSettings?.({ camSensitivity: val });
      K.camSensitivity = val;
    });

    pane.querySelector('#wild-set-save')?.addEventListener('click', () => {
      K.wildSave?.save?.();
      K.wildSfx?.play?.('uiClick');
      K.toast?.(L('진행 상황을 저장했습니다.', 'Progress saved.'));
    });
    pane.querySelector('#wild-set-load')?.addEventListener('click', () => {
      K.wildSave?.reloadFromStorage?.();
      applySavedSettings();
      syncCombatAndSpeedStats();
      renderQuickbar();
      renderSettingsTab(pane);
      K.wildSfx?.play?.('uiClick');
      K.toast?.(L('저장 데이터를 불러왔습니다.', 'Save reloaded.'));
    });
    pane.querySelector('#wild-set-reset')?.addEventListener('click', () => {
      K.wildSave?.resetProgress?.();
      applySavedSettings();
      syncCombatAndSpeedStats();
      renderQuickbar();
      renderSettingsTab(pane);
      K.wildSfx?.play?.('uiClick');
      K.toast?.(L('진행 데이터가 초기화되었습니다.', 'Progress reset.'));
    });

    pane.querySelectorAll('[data-play-cutscene]').forEach((b) => {
      b.addEventListener('click', () => {
        K.wildHud?.setMenuOpen?.(false);
        K.wildCutscene?.trigger?.(b.dataset.playCutscene);
      });
    });
  }

  function renderActiveTab() {
    const pane = panes.get(activeTab);
    if (!pane) return;
    if (activeTab === 'character') renderCharacterTab(pane);
    else if (activeTab === 'inventory') renderInventoryTab(pane);
    else if (activeTab === 'quests') renderQuestsTab(pane);
    else if (activeTab === 'worldmap') renderWorldMapTab(pane);
    else if (activeTab === 'controls') renderControlsTab(pane);
    else if (activeTab === 'settings') renderSettingsTab(pane);
  }

  function applySavedSettings() {
    const set = getSaveState().settings || {};
    K.camSensitivity = typeof set.camSensitivity === 'number' && Number.isFinite(set.camSensitivity) ? set.camSensitivity : 1.0;
    K.wildMusic?.setVolume?.(set.bgmVolume ?? 0.7);
    K.wildSfx?.setVolume?.(set.sfxVolume ?? 0.8);
    K.wildPBR?.applyGraphicsSettings?.(set);
  }

  function setOpen(open) {
    const isOpen = !!open;
    backdrop.hidden = !isOpen;
    if (isOpen) {
      P.clearInput?.();
      adoptLegacyTools();
      setActiveTab(activeTab);
    }
  }

  // Keyboard: Digit1..4 quick-slots during gameplay; Tab/Arrows/Digit1..6 inside open menu
  window.addEventListener('keydown', (e) => {
    if (e.target?.matches?.('input, textarea, select, [contenteditable=true]')) return;
    if (K.wildHud?.titleVisible || K.wildCutscene?.active || document.querySelector('dialog[open]')) return;

    if (K.wildHud?.menuOpen) {
      if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') {
        e.preventDefault();
        const idx = SYSTEM_MENU_TABS.findIndex((t) => t.id === activeTab);
        const dir = e.code === 'ArrowRight' ? 1 : -1;
        const next = SYSTEM_MENU_TABS[(idx + dir + SYSTEM_MENU_TABS.length) % SYSTEM_MENU_TABS.length];
        setActiveTab(next.id);
        return;
      }
      const m = /^Digit([1-6])$/.exec(e.code);
      if (m && !e.repeat) {
        e.preventDefault();
        const t = SYSTEM_MENU_TABS[Number(m[1]) - 1];
        if (t) setActiveTab(t.id);
        return;
      }
      return;
    }

    // Gameplay quick-slot hotbar [1][2][3][4]
    const qm = /^Digit([1-4])$/.exec(e.code);
    if (qm && !e.repeat) {
      useQuickSlot(Number(qm[1]) - 1);
    }
  });

  // Frame update for cooldowns, buffs, 3D objective beacon, and late tool adoption
  let quickUiAccum = 0;
  K.onFrame((dt) => {
    const safeDt = Number.isFinite(dt) ? Math.max(0, Math.min(0.1, dt)) : 0;
    const pausedTimers = !!K.wildHud?.titleVisible || !!K.wildHud?.menuOpen || !!K.wildCutscene?.active;
    let cdDirty = false;
    if (!pausedTimers) {
      for (const [id, rem] of cooldowns.entries()) {
        const next = Math.max(0, rem - safeDt);
        if (next <= 0) cooldowns.delete(id);
        else cooldowns.set(id, next);
        cdDirty = true;
      }
      let buffExpired = false;
      if (activeBuffs.powerTimer > 0) {
        activeBuffs.powerTimer = Math.max(0, activeBuffs.powerTimer - safeDt);
        if (activeBuffs.powerTimer <= 0) {
          activeBuffs.power = 0;
          buffExpired = true;
        }
      }
      if (activeBuffs.speedTimer > 0) {
        activeBuffs.speedTimer = Math.max(0, activeBuffs.speedTimer - safeDt);
        if (activeBuffs.speedTimer <= 0) {
          activeBuffs.speed = 0;
          buffExpired = true;
        }
      }
      if (buffExpired) syncCombatAndSpeedStats();
    }

    updateBeacon(safeDt);

    // Hide quickbar during title screen or cutscenes
    const hideBar = !!K.wildHud?.titleVisible || !!K.wildCutscene?.active;
    quickbar.hidden = hideBar;

    quickUiAccum += safeDt;
    if (cdDirty || quickUiAccum >= 0.4) {
      quickUiAccum = 0;
      renderQuickbar();
      if (document.getElementById('menu')?.children?.length > 0) adoptLegacyTools();
    }
  });

  // Hook into wildHud menu open/close cleanly
  applySavedSettings();
  syncCombatAndSpeedStats();
  adoptLegacyTools();
  renderQuickbar();
  updateBeacon(0);

  // Sync saved costume onto avatar once avatar finishes initial load if non-default
  if (getSaveState().costume && getSaveState().costume !== 'durumagi_youth') {
    K.avatar?.pending?.then?.(() => applyCostumeVisuals(getSaveState().costume));
  }

  // Record interior visits cleanly for Gukbap & Hwashin quests
  const origEnter = K.wildInteriors?.enterBuilding;
  if (typeof origEnter === 'function') {
    K.wildInteriors.enterBuilding = function wrappedEnter(id) {
      const ok = origEnter.call(this, id);
      if (ok) {
        if (id === 'gukbap_interior') K.wildSave?.recordQuest?.('gukbap_visit');
        else if (id === 'hwashin_interior') K.wildSave?.recordQuest?.('hwashin_patrol');
        else if (id === 'umigwan_interior') K.wildSave?.recordQuest?.('duhan_meeting');
      }
      return ok;
    };
  }

  K.wildSystemMenu = {
    get activeTab() {
      return activeTab;
    },
    get beaconVisible() {
      return beaconGroup.visible;
    },
    get beaconObject() {
      return beaconGroup;
    },
    setOpen,
    setActiveTab,
    equipCostume,
    equipTitle,
    useItem,
    useQuickSlot,
    assignQuickSlot,
    setTrackedQuest,
    getTrackedObjectiveInfo,
    getCurrentStats,
    getActiveTitleLabel() {
      const t = TITLE_BY_ID.get(getSaveState().title) || TITLE_CATALOG[0];
      return L(t.ko, t.en);
    },
    renderQuickbar,
  };

  return K.wildSystemMenu;
}
