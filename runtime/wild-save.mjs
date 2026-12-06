// Versioned localStorage save/load for 야인시대 RPG (wild-rpg) — F08.
// Persists progression, equipment, inventory, quick-slots, quest tracking & settings
// in localStorage['etaverse.wild-rpg.v4'] with silent corrupt-JSON recovery.

export const SAVE_STORAGE_KEY = 'etaverse.wild-rpg.v4';
export const SAVE_VERSION = 4;

const ALLOWED_INTERIORS = new Set([
  'umigwan_interior',
  'gukbap_interior',
  'hwashin_interior',
]);

export const ALLOWED_COSTUMES = Object.freeze([
  'durumagi_youth',
  'umigwan_fedora',
  'yain_muffler_coat',
  'hwashin_modern_suit',
]);

export const ALLOWED_TITLES = Object.freeze([
  'jongno_rookie',
  'umigwan_fist',
  'four_dollar_negotiator',
  'gyeongseong_legend',
]);

export const ALLOWED_ITEMS = Object.freeze([
  'gukbap',
  'seolleongtang',
  'bandage',
  'four_dollars',
  'umigwan_ticket',
  'hwashin_button',
]);

export const ALLOWED_QUESTS = Object.freeze([
  'umigwan_brawl_clear',
  'gukbap_visit',
  'hwashin_patrol',
  'duhan_meeting',
  'jongno_market_tour',
]);

const ALLOWED_QUALITY = new Set(['ultra', 'high', 'balanced']);

const FORBIDDEN_KEYS = new Set([
  '__proto__',
  'constructor',
  'prototype',
  'toString',
  'valueOf',
  'hasOwnProperty',
]);

export function defaultInventory() {
  return {
    gukbap: 3,
    seolleongtang: 1,
    bandage: 4,
    four_dollars: 2,
    umigwan_ticket: 2,
    hwashin_button: 3,
  };
}

export function defaultSettings() {
  return {
    quality: 'high',
    exposure: 1.08,
    shadows: true,
    bgmVolume: 0.7,
    sfxVolume: 0.8,
    camSensitivity: 1.0,
  };
}

export function defaultSave() {
  return {
    version: SAVE_VERSION,
    xp: 0,
    fame: 0,
    questsCompleted: [],
    cutscenesSeen: [],
    brawlWins: 0,
    bestCombo: 0,
    lastInterior: null,
    costume: 'durumagi_youth',
    title: 'jongno_rookie',
    inventory: defaultInventory(),
    quickSlots: ['gukbap', 'bandage', 'four_dollars', 'umigwan_ticket'],
    trackedQuest: 'umigwan_brawl_clear',
    settings: defaultSettings(),
  };
}

function sanitizeStringList(list, maxLen = 64) {
  if (!Array.isArray(list)) return [];
  const out = [];
  const seen = new Set();
  for (const item of list) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed || trimmed.length > 64 || FORBIDDEN_KEYS.has(trimmed) || seen.has(trimmed)) continue;
    seen.add(trimmed);
    out.push(trimmed);
    if (out.length >= maxLen) break;
  }
  return out;
}

function safeNonNegInt(val, fallback = 0, maxVal = Number.MAX_SAFE_INTEGER) {
  if (typeof val !== 'number' || !Number.isFinite(val) || val < 0) return fallback;
  return Math.min(maxVal, Math.round(val));
}

function safeClampedFloat(val, min, max, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return +Math.max(min, Math.min(max, val)).toFixed(3);
}

function sanitizeInventory(raw) {
  const base = defaultInventory();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const out = {};
  for (const id of ALLOWED_ITEMS) {
    if (Object.hasOwn(raw, id)) {
      out[id] = safeNonNegInt(raw[id], base[id], 99);
    } else {
      out[id] = base[id];
    }
  }
  return out;
}

function sanitizeQuickSlots(raw) {
  const fallback = ['gukbap', 'bandage', 'four_dollars', 'umigwan_ticket'];
  if (!Array.isArray(raw)) return fallback.slice();
  const out = [];
  for (let i = 0; i < 4; i++) {
    const val = Object.hasOwn(raw, i) ? raw[i] : undefined;
    if (val === null) {
      out.push(null);
    } else if (typeof val === 'string' && ALLOWED_ITEMS.includes(val)) {
      out.push(val);
    } else {
      out.push(fallback[i]);
    }
  }
  return out;
}

function sanitizeSettings(raw) {
  const base = defaultSettings();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;
  const q = Object.hasOwn(raw, 'quality') ? raw.quality : undefined;
  const exp = Object.hasOwn(raw, 'exposure') ? raw.exposure : undefined;
  const sh = Object.hasOwn(raw, 'shadows') ? raw.shadows : undefined;
  const bgm = Object.hasOwn(raw, 'bgmVolume') ? raw.bgmVolume : undefined;
  const sfx = Object.hasOwn(raw, 'sfxVolume') ? raw.sfxVolume : undefined;
  const cam = Object.hasOwn(raw, 'camSensitivity') ? raw.camSensitivity : undefined;
  return {
    quality: typeof q === 'string' && ALLOWED_QUALITY.has(q) ? q : base.quality,
    exposure: safeClampedFloat(exp, 0.8, 1.45, base.exposure),
    shadows: typeof sh === 'boolean' ? sh : base.shadows,
    bgmVolume: safeClampedFloat(bgm, 0, 1, base.bgmVolume),
    sfxVolume: safeClampedFloat(sfx, 0, 1, base.sfxVolume),
    camSensitivity: safeClampedFloat(cam, 0.5, 2.0, base.camSensitivity),
  };
}

export function sanitizeSave(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return null;
  }
  const rawVersion = Object.hasOwn(parsed, 'version') ? parsed.version : undefined;
  if (rawVersion !== undefined && rawVersion !== SAVE_VERSION) {
    return null;
  }
  const base = defaultSave();
  base.xp = safeNonNegInt(Object.hasOwn(parsed, 'xp') ? parsed.xp : undefined, 0);
  base.fame = safeNonNegInt(Object.hasOwn(parsed, 'fame') ? parsed.fame : undefined, 0);
  base.brawlWins = safeNonNegInt(Object.hasOwn(parsed, 'brawlWins') ? parsed.brawlWins : undefined, 0);
  base.bestCombo = safeNonNegInt(Object.hasOwn(parsed, 'bestCombo') ? parsed.bestCombo : undefined, 0);
  base.questsCompleted = sanitizeStringList(Object.hasOwn(parsed, 'questsCompleted') ? parsed.questsCompleted : undefined);
  base.cutscenesSeen = sanitizeStringList(Object.hasOwn(parsed, 'cutscenesSeen') ? parsed.cutscenesSeen : undefined);
  const rawInterior = Object.hasOwn(parsed, 'lastInterior') ? parsed.lastInterior : undefined;
  base.lastInterior =
    typeof rawInterior === 'string' && ALLOWED_INTERIORS.has(rawInterior)
      ? rawInterior
      : null;

  const rawCostume = Object.hasOwn(parsed, 'costume') ? parsed.costume : undefined;
  base.costume =
    typeof rawCostume === 'string' && ALLOWED_COSTUMES.includes(rawCostume)
      ? rawCostume
      : base.costume;

  const rawTitle = Object.hasOwn(parsed, 'title') ? parsed.title : undefined;
  base.title =
    typeof rawTitle === 'string' && ALLOWED_TITLES.includes(rawTitle)
      ? rawTitle
      : base.title;

  base.inventory = sanitizeInventory(Object.hasOwn(parsed, 'inventory') ? parsed.inventory : undefined);
  base.quickSlots = sanitizeQuickSlots(Object.hasOwn(parsed, 'quickSlots') ? parsed.quickSlots : undefined);

  const rawTracked = Object.hasOwn(parsed, 'trackedQuest') ? parsed.trackedQuest : undefined;
  if (rawTracked === null) {
    base.trackedQuest = null;
  } else if (typeof rawTracked === 'string' && ALLOWED_QUESTS.includes(rawTracked)) {
    base.trackedQuest = rawTracked;
  }

  base.settings = sanitizeSettings(Object.hasOwn(parsed, 'settings') ? parsed.settings : undefined);
  return base;
}

export function safeWriteSave(storage, state) {
  try {
    if (typeof storage?.setItem !== 'function') return false;
    const clean = sanitizeSave(state) || defaultSave();
    storage.setItem(SAVE_STORAGE_KEY, JSON.stringify(clean));
    return true;
  } catch (_) {
    return false;
  }
}

export function safeLoadSave(storage) {
  try {
    if (typeof storage?.getItem !== 'function') {
      return { state: defaultSave(), recovered: false };
    }
    const raw = storage.getItem(SAVE_STORAGE_KEY);
    if (!raw) {
      return { state: defaultSave(), recovered: false };
    }
    const parsed = JSON.parse(raw);
    const clean = sanitizeSave(parsed);
    if (!clean) {
      const fresh = defaultSave();
      safeWriteSave(storage, fresh);
      return { state: fresh, recovered: true };
    }
    return { state: clean, recovered: false };
  } catch (_) {
    const fresh = defaultSave();
    try {
      storage?.removeItem?.(SAVE_STORAGE_KEY);
    } catch (__) {}
    safeWriteSave(storage, fresh);
    return { state: fresh, recovered: true };
  }
}

export function installWildSave(K) {
  let storage = null;
  try {
    storage = typeof window !== 'undefined' ? window.localStorage : null;
  } catch (_) {
    storage = null;
  }
  const loaded = safeLoadSave(storage);
  const state = loaded.state;

  function save() {
    return safeWriteSave(storage, state);
  }

  function addProgress(opts = {}) {
    if (!opts || typeof opts !== 'object' || Array.isArray(opts)) return false;
    const rawXp = Object.hasOwn(opts, 'xp') ? opts.xp : 0;
    const rawFame = Object.hasOwn(opts, 'fame') ? opts.fame : 0;
    const xp = rawXp === undefined ? 0 : rawXp;
    const fame = rawFame === undefined ? 0 : rawFame;
    if (typeof xp !== 'number' || typeof fame !== 'number') return false;
    if (!Number.isFinite(xp) || !Number.isFinite(fame) || xp < 0 || fame < 0) return false;
    state.xp = safeNonNegInt(state.xp + Math.round(xp), state.xp);
    state.fame = safeNonNegInt(state.fame + Math.round(fame), state.fame);
    save();
    return true;
  }

  function recordQuest(id) {
    if (typeof id !== 'string') return false;
    const trimmed = id.trim();
    if (!trimmed || trimmed.length > 64 || FORBIDDEN_KEYS.has(trimmed)) return false;
    if (state.questsCompleted.includes(trimmed)) return true;
    if (state.questsCompleted.length >= 64) return false;
    state.questsCompleted.push(trimmed);
    save();
    return true;
  }

  function recordCutscene(id) {
    if (typeof id !== 'string') return false;
    const trimmed = id.trim();
    if (!trimmed || trimmed.length > 64 || FORBIDDEN_KEYS.has(trimmed)) return false;
    if (state.cutscenesSeen.includes(trimmed)) return true;
    if (state.cutscenesSeen.length >= 64) return false;
    state.cutscenesSeen.push(trimmed);
    save();
    return true;
  }

  function recordBrawlWin(combo = 0) {
    state.brawlWins += 1;
    if (typeof combo === 'number' && Number.isFinite(combo) && combo > state.bestCombo) {
      state.bestCombo = Math.round(combo);
    }
    save();
    return true;
  }

  function setLastInterior(id) {
    state.lastInterior =
      typeof id === 'string' && ALLOWED_INTERIORS.has(id) ? id : null;
    save();
    return true;
  }

  function setCostume(id) {
    if (typeof id !== 'string' || !ALLOWED_COSTUMES.includes(id)) return false;
    state.costume = id;
    save();
    return true;
  }

  function setTitle(id) {
    if (typeof id !== 'string' || !ALLOWED_TITLES.includes(id)) return false;
    state.title = id;
    save();
    return true;
  }

  function useItem(id) {
    if (typeof id !== 'string' || !ALLOWED_ITEMS.includes(id)) return false;
    const cur = safeNonNegInt(state.inventory[id], 0, 99);
    if (cur <= 0) return false;
    state.inventory[id] = cur - 1;
    save();
    return true;
  }

  function grantItem(id, qty = 1) {
    if (typeof id !== 'string' || !ALLOWED_ITEMS.includes(id)) return false;
    if (typeof qty !== 'number' || !Number.isFinite(qty) || qty <= 0) return false;
    const cur = safeNonNegInt(state.inventory[id], 0, 99);
    state.inventory[id] = Math.min(99, cur + Math.round(qty));
    save();
    return true;
  }

  function setQuickSlot(idx, itemId) {
    if (!Number.isInteger(idx) || idx < 0 || idx > 3) return false;
    if (itemId !== null && (typeof itemId !== 'string' || !ALLOWED_ITEMS.includes(itemId))) {
      return false;
    }
    state.quickSlots[idx] = itemId;
    save();
    return true;
  }

  function setTrackedQuest(questId) {
    if (questId === null) {
      state.trackedQuest = null;
      save();
      return true;
    }
    if (typeof questId !== 'string' || !ALLOWED_QUESTS.includes(questId)) return false;
    state.trackedQuest = questId;
    save();
    return true;
  }

  function updateSettings(patch) {
    if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return false;
    const merged = { ...state.settings };
    for (const k of ['quality', 'exposure', 'shadows', 'bgmVolume', 'sfxVolume', 'camSensitivity']) {
      if (Object.hasOwn(patch, k)) merged[k] = patch[k];
    }
    state.settings = sanitizeSettings(merged);
    save();
    return true;
  }

  function reloadFromStorage() {
    const fresh = safeLoadSave(storage).state;
    Object.assign(state, fresh);
    return true;
  }

  function resetProgress() {
    const fresh = defaultSave();
    Object.assign(state, fresh);
    save();
    return true;
  }

  if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
    const flush = () => save();
    window.addEventListener('beforeunload', flush);
    window.addEventListener('pagehide', flush);
  }

  const api = {
    key: SAVE_STORAGE_KEY,
    version: SAVE_VERSION,
    recovered: loaded.recovered,
    state,
    save,
    addProgress,
    recordQuest,
    recordCutscene,
    recordBrawlWin,
    setLastInterior,
    setCostume,
    setTitle,
    useItem,
    grantItem,
    setQuickSlot,
    setTrackedQuest,
    updateSettings,
    reloadFromStorage,
    resetProgress,
  };

  K.wildSave = api;
  return api;
}
