import assert from 'node:assert/strict';

import {
  SAVE_STORAGE_KEY,
  SAVE_VERSION,
  defaultSave,
  sanitizeSave,
  safeLoadSave,
  safeWriteSave,
  installWildSave,
} from '../runtime/wild-save.mjs';
import {
  INTERIOR_IDS,
  INTERIOR_DEFS,
  isPointInsideWalkable,
  resolveInteriorDoorway,
} from '../runtime/wild-interiors.mjs';
import {
  CANONICAL_CUTSCENE_IDS,
  CANONICAL_CUTSCENES,
  createCutsceneMachine,
  installWildCutscene,
} from '../runtime/wild-cutscene.mjs';
import {
  HITSTOP_MS,
  SLAPSTICK_CALLOUTS,
  createSlapstickBody,
  launchBody,
  stepSlapstickBody,
  resolveDominoCollisions,
  computeShakeOffset,
  installWildSlapstick,
} from '../runtime/wild-slapstick.mjs';
import {
  COMBO_RANKS,
  computeComboRank,
  resolveNextLightStep,
  BRAWL_THUG_TEMPLATES,
} from '../gameplay/brawl-state.mjs';
import { classifyScenePBR } from '../runtime/wild-pbr.mjs';
import { resolveCanonicalZone, validateProgressDelta } from '../runtime/wild-qa.mjs';
import {
  SYSTEM_MENU_TABS,
  COSTUME_CATALOG,
  TITLE_CATALOG,
  ITEM_CATALOG,
  QUEST_CATALOG,
  WORLDMAP_DISTRICTS,
  WORLDMAP_VENUES,
  computePlayerStats,
  computeBrawlMedal,
  applyQuickSlotAssignment,
  consumeInventoryItem,
  computeObjectiveDistance,
} from '../runtime/wild-system-menu.mjs';

function makeMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    _map: map,
  };
}

// 1. F08 — Versioned localStorage save/load + corrupt JSON recovery
assert.equal(SAVE_STORAGE_KEY, 'etaverse.wild-rpg.v4');
assert.equal(SAVE_VERSION, 4);
const emptyStore = makeMemoryStorage();
const fresh = safeLoadSave(emptyStore);
assert.equal(fresh.recovered, false);
assert.deepEqual(fresh.state, defaultSave());

const corruptStore = makeMemoryStorage({ [SAVE_STORAGE_KEY]: '{corrupted_json!!!' });
const recovered = safeLoadSave(corruptStore);
assert.equal(recovered.recovered, true);
assert.equal(recovered.state.version, 4);
assert.equal(recovered.state.fame, 0);
const rewritten = JSON.parse(corruptStore.getItem(SAVE_STORAGE_KEY));
assert.equal(rewritten.version, 4);

const badSchemaStore = makeMemoryStorage({ [SAVE_STORAGE_KEY]: '["not-an-object"]' });
const recoveredArr = safeLoadSave(badSchemaStore);
assert.equal(recoveredArr.recovered, true);

const validWrite = safeWriteSave(emptyStore, {
  version: 4,
  xp: 120,
  fame: 500,
  questsCompleted: ['umigwan_brawl_clear', '__proto__', 'constructor', 'umigwan_brawl_clear'],
  cutscenesSeen: ['intro_jongno'],
  brawlWins: 2,
  bestCombo: 15,
  lastInterior: 'umigwan_interior',
});
assert.equal(validWrite, true);
const reloaded = safeLoadSave(emptyStore);
assert.equal(reloaded.recovered, false);
assert.equal(reloaded.state.xp, 120);
assert.equal(reloaded.state.fame, 500);
assert.deepEqual(reloaded.state.questsCompleted, ['umigwan_brawl_clear']);
assert.equal(reloaded.state.lastInterior, 'umigwan_interior');
assert.equal(sanitizeSave({ version: 99, fame: 10 }), null);
assert.equal(safeWriteSave(null, defaultSave()), false);

// 2. F16 — Enterable 1938 Jongno interiors walkable AABB, doorways & prototype-key safety
assert.deepEqual([...INTERIOR_IDS], ['umigwan_interior', 'gukbap_interior', 'hwashin_interior']);
for (const id of INTERIOR_IDS) {
  assert.ok(Object.hasOwn(INTERIOR_DEFS, id));
  const def = INTERIOR_DEFS[id];
  const doorHit = resolveInteriorDoorway(def.exteriorDoor[0], def.exteriorDoor[1]);
  assert.equal(doorHit?.id, id, `Expected exterior doorway hit for ${id}`);
}
assert.equal(resolveInteriorDoorway(999, 999), null);
assert.equal(resolveInteriorDoorway(Number.NaN, 0), null);

const mockRoom = {
  bounds: { minX: -8, maxX: 8, minZ: -10, maxZ: 10 },
  colliders: [{ minX: 3, maxX: 6, minZ: 2, maxZ: 5 }],
};
assert.equal(isPointInsideWalkable(mockRoom, 0, 0), true);
assert.equal(isPointInsideWalkable(mockRoom, 4.5, 3.5), false); // inside furniture collider
assert.equal(isPointInsideWalkable(mockRoom, 9, 0), false); // outside wall
assert.equal(isPointInsideWalkable(mockRoom, Number.NaN, 0), false);

// 3. F05 — Like-a-Dragon Cutscene state machine + prototype-key rejection + re-trigger
assert.deepEqual([...CANONICAL_CUTSCENE_IDS], [
  'intro_jongno',
  'four_dollars_clash',
  'dramatic_shock',
  'boss_intro',
  'boss_ko',
]);
for (const id of CANONICAL_CUTSCENE_IDS) {
  assert.ok(CANONICAL_CUTSCENES[id].beats.length >= 2, `Cutscene ${id} must have >= 2 beats`);
}
const cs = createCutsceneMachine();
for (const bad of ['__proto__', 'constructor', 'toString', '', '   ', '__invalid__']) {
  assert.equal(cs.start(bad), false, `Cutscene start must reject ${bad}`);
  assert.equal(cs.getState().active, null);
}
assert.equal(cs.start('intro_jongno'), true);
assert.equal(cs.getState().active, 'intro_jongno');
assert.equal(cs.getState().beatIndex, 0);
const step1 = cs.next();
assert.equal(step1.done, false);
assert.equal(cs.getState().beatIndex, 1);
// Back-to-back re-trigger switches cleanly to beat 0
assert.equal(cs.start('four_dollars_clash'), true);
assert.equal(cs.getState().active, 'four_dollars_clash');
assert.equal(cs.getState().beatIndex, 0);
assert.equal(cs.skip(), true);
assert.equal(cs.getState().active, null);
assert.equal(cs.skip(), false);

// 4. F06 — Slapstick physics (parabolic launch, ground bounce, wall bounce, domino knockdown, shake)
assert.ok(HITSTOP_MS.light >= 45 && HITSTOP_MS.special <= 110);
assert.ok(SLAPSTICK_CALLOUTS.light.includes('퍽!'));
assert.ok(SLAPSTICK_CALLOUTS.heavy.includes('콰앙!'));
assert.ok(SLAPSTICK_CALLOUTS.special.includes('사딸라!'));

const b1 = createSlapstickBody('t0', 0, 0);
assert.equal(launchBody(b1, { dirX: 1, dirZ: 0, horizSpeed: 8.0, upSpeed: 6.0 }), true);
assert.equal(b1.state, 'airborne');
let sawBounce = false;
let sawLand = false;
for (let i = 0; i < 60; i++) {
  const evs = stepSlapstickBody(b1, 0.04, () => false, true);
  if (evs.some((e) => e.type === 'ground_bounce')) sawBounce = true;
  if (evs.some((e) => e.type === 'land_down')) sawLand = true;
}
assert.equal(sawBounce, true, 'Expected ground bounce on parabolic arc');
assert.equal(sawLand, true, 'Expected landing transition to down state');
// Recovery after knockdown timer elapses
let sawRecovered = false;
for (let i = 0; i < 60; i++) {
  const evs = stepSlapstickBody(b1, 0.04, () => false, true);
  if (evs.some((e) => e.type === 'recovered')) sawRecovered = true;
}
assert.equal(sawRecovered, true, 'Expected alive body to recover to standing');
assert.equal(b1.state, 'standing');

// Wall bounce reflection
const bw = createSlapstickBody('wall-test', 0, 0);
launchBody(bw, { dirX: 1, dirZ: 0, horizSpeed: 9, upSpeed: 4 });
const wallEvs = stepSlapstickBody(bw, 0.04, (x) => x > 0.2, true);
assert.ok(wallEvs.some((e) => e.type === 'wall_bounce'));
assert.ok(bw.vx < 0, 'Wall bounce must reflect horizontal velocity');

// Bowling-pin domino collision
const striker = createSlapstickBody('striker', 0, 0);
const victim = createSlapstickBody('victim', 0.6, 0);
launchBody(striker, { dirX: 1, dirZ: 0, horizSpeed: 8.5, upSpeed: 4.5 });
const doms = resolveDominoCollisions([striker, victim], 1.05);
assert.equal(doms.length, 1);
assert.equal(doms[0].targetId, 'victim');
assert.equal(victim.state, 'airborne');

// Trauma shake offset
assert.deepEqual(computeShakeOffset(0, 1.5), { dx: 0, dy: 0, roll: 0, fovKick: 0 });
const sh = computeShakeOffset(0.8, 1.25);
assert.ok(sh.fovKick > 0 && Number.isFinite(sh.dx) && Number.isFinite(sh.roll));

// 5. F17 — Open-zone brawl combo ranks & deterministic 3-hit chain
assert.equal(BRAWL_THUG_TEMPLATES.length, 4);
assert.equal(COMBO_RANKS.length, 6);
assert.equal(computeComboRank(0), null);
assert.equal(computeComboRank(Number.NaN), null);
assert.equal(computeComboRank(1).grade, 'D');
assert.equal(computeComboRank(4).grade, 'C');
assert.equal(computeComboRank(7).grade, 'B');
assert.equal(computeComboRank(11).grade, 'A');
assert.equal(computeComboRank(16).grade, 'S');
assert.equal(computeComboRank(25).grade, '전설');

assert.equal(resolveNextLightStep(0, 0), 1);
assert.equal(resolveNextLightStep(1, 0.5), 2);
assert.equal(resolveNextLightStep(2, 0.5), 3);
assert.equal(resolveNextLightStep(3, 0.5), 1);
assert.equal(resolveNextLightStep(2, 0), 1);

// 6. P0 Hardening Regressions (NaN toneMapping & malformed anchors in resolveCanonicalZone)
const pbrScene = {
  environment: { isTexture: true },
  traverse(fn) {
    fn({ isMesh: true, material: { isMeshStandardMaterial: true } });
  },
};
const nanThree = { ACESFilmicToneMapping: Number.NaN };
const nanRes = classifyScenePBR(pbrScene, { toneMapping: Number.NaN }, nanThree);
assert.equal(nanRes.toneMapping, 'Unknown');
assert.equal(nanRes.pbrRealistic, false);

// Malformed anchors and tapgol vs wongaksa nearest-anchor tie-breaking
assert.equal(resolveCanonicalZone(0, -18, { umigwan: 'bad', wongaksa: [Number.NaN, 0] }), 'umigwan');
assert.equal(resolveCanonicalZone(64, -48), 'tapgol');
assert.equal(resolveCanonicalZone(64, -64), 'wongaksa');

// 7. Iter 2 Adversarial Defect Regressions (Defects 1–6 + Ancestor Visibility Truthfulness)
// Defect 1: Prototype-inherited property leaks rejected across validateProgressDelta, sanitizeSave, classifyScenePBR
const protoDelta = Object.create({ xp: 77, fame: 100 });
assert.deepEqual(validateProgressDelta(protoDelta), { xp: 0, fame: 0 });
const protoSave = Object.create({
  version: 4,
  xp: 999,
  fame: 888,
  brawlWins: 5,
  bestCombo: 33,
  questsCompleted: ['leaked'],
  cutscenesSeen: ['intro_jongno'],
  lastInterior: 'umigwan_interior',
});
assert.deepEqual(sanitizeSave(protoSave), defaultSave());
const protoThree = Object.create({ ACESFilmicToneMapping: 4 });
const protoPbrRes = classifyScenePBR(pbrScene, { toneMapping: 4 }, protoThree);
assert.equal(protoPbrRes.toneMapping, 'Unknown');
assert.equal(protoPbrRes.pbrRealistic, false);

// Ancestor visibility check in classifyScenePBR (hidden parent group must not count child SkinnedMesh)
const hiddenGroup = { visible: false, parent: null };
const hiddenChildScene = {
  environment: { isTexture: true },
  traverse(fn) {
    hiddenGroup.parent = this;
    fn({ isMesh: true, material: { isMeshStandardMaterial: true } });
    fn({
      isSkinnedMesh: true,
      visible: true,
      name: 'wild-npc-hidden',
      parent: hiddenGroup,
      material: { isMeshStandardMaterial: true },
    });
  },
};
assert.equal(classifyScenePBR(hiddenChildScene, { toneMapping: 4 }, { ACESFilmicToneMapping: 4 }).riggedAvatarRoots, 0);

// Defect 2: Corner wall-bounce runaway capped & lands cleanly with finite spin/rot
const cornerBody = createSlapstickBody('corner', 0, 0);
launchBody(cornerBody, { dirX: 1, dirZ: 0, horizSpeed: 8, upSpeed: 4, spin: 8 });
let cornerWallEvents = 0;
let maxAirY = 0;
for (let i = 0; i < 400; i++) {
  const evs = stepSlapstickBody(cornerBody, 0.03, () => true, true);
  cornerWallEvents += evs.filter((e) => e.type === 'wall_bounce').length;
  if (cornerBody.airY > maxAirY) maxAirY = cornerBody.airY;
  assert.ok(Number.isFinite(cornerBody.airY), 'airY must stay finite');
  assert.ok(Number.isFinite(cornerBody.spinZ) && Math.abs(cornerBody.spinZ) <= 18, 'spinZ must stay clamped');
  assert.ok(Number.isFinite(cornerBody.rotZ), 'rotZ must stay finite');
}
assert.ok(cornerWallEvents <= 3, `Corner wall bounces must be capped <= 3, got ${cornerWallEvents}`);
assert.ok(maxAirY < 5, `Corner airY must stay bounded, got ${maxAirY}`);
assert.equal(cornerBody.state, 'standing');
assert.equal(cornerBody.airY, 0);

// Defect 3: NaN/Infinity/null poisoning in launchBody & domino NaN contagion
const nanBody = createSlapstickBody('nan', 0, 0);
assert.equal(launchBody(nanBody, { dirX: Number.NaN, dirZ: 1 }), true);
assert.ok(Number.isFinite(nanBody.vx) && Number.isFinite(nanBody.vz));
const infBody = createSlapstickBody('inf', 0, 0);
assert.equal(launchBody(infBody, { dirX: Number.POSITIVE_INFINITY, dirZ: 0 }), true);
assert.ok(Number.isFinite(infBody.vx) && Number.isFinite(infBody.vz));
const overflowBody = createSlapstickBody('overflow', 0, 0);
assert.equal(launchBody(overflowBody, { dirX: 1e308, dirZ: 1e308 }), true);
assert.ok(Number.isFinite(overflowBody.vx) && Number.isFinite(overflowBody.vz));
const nullOptsBody = Object.assign(createSlapstickBody('null-opts', 0, 0), { airY: Number.NaN });
assert.equal(launchBody(nullOptsBody, null), true);
assert.ok(Number.isFinite(nullOptsBody.airY) && nullOptsBody.airY >= 0.05);
assert.ok(Number.isFinite(nullOptsBody.vx) && Number.isFinite(nullOptsBody.vz));

const badA = Object.assign(createSlapstickBody('badA', 0, 0), { state: 'airborne', vx: Number.NaN, vz: Number.NaN });
const innocent = createSlapstickBody('innocent', 0, 0);
assert.deepEqual(resolveDominoCollisions([badA, innocent], 1.05), []);
assert.equal(innocent.state, 'standing');
assert.equal(innocent.vx, 0);
assert.equal(innocent.vz, 0);

// Defect 4: installWildSave SecurityError resilience + addProgress(null) & proto rejection
const prevWindow = globalThis.window;
try {
  globalThis.window = {
    get localStorage() {
      throw Object.assign(new Error('blocked'), { name: 'SecurityError' });
    },
    addEventListener() {},
  };
  const mockK = {};
  const saveApi = installWildSave(mockK);
  assert.equal(saveApi.state.fame, 0);
  assert.equal(saveApi.addProgress(null), false);
  assert.equal(saveApi.addProgress([]), false);
  assert.equal(saveApi.addProgress(Object.create({ fame: 500, xp: 300 })), true);
  assert.equal(saveApi.state.fame, 0);
  assert.equal(saveApi.state.xp, 0);
  assert.equal(saveApi.addProgress({ fame: 25, xp: 10 }), true);
  assert.equal(saveApi.state.fame, 25);
  assert.equal(saveApi.state.xp, 10);
} finally {
  if (prevWindow === undefined) delete globalThis.window;
  else globalThis.window = prevWindow;
}

// Defect 5: wild-interiors malformed defs & NaN/inverted bounds/colliders
assert.equal(
  resolveInteriorDoorway(0, 0, {
    umigwan_interior: null,
    gukbap_interior: { exteriorDoor: [Number.NaN, 0], triggerRadius: 4 },
    hwashin_interior: { exteriorDoor: [0, 0], triggerRadius: Number.NaN },
  }),
  null,
);
assert.equal(
  resolveInteriorDoorway(0, 0, {
    umigwan_interior: Object.create({ exteriorDoor: [0, 0], triggerRadius: 10 }),
  }),
  null,
);
assert.equal(isPointInsideWalkable({ bounds: { minX: Number.NaN, maxX: 10, minZ: -10, maxZ: 10 } }, 0, 0), false);
assert.equal(isPointInsideWalkable({ bounds: { minX: 10, maxX: -10, minZ: -10, maxZ: 10 } }, 0, 0), false);
const malformedColliderRoom = {
  bounds: { minX: -10, maxX: 10, minZ: -10, maxZ: 10 },
  colliders: [null, 'bad', { minX: Number.NaN, maxX: 5, minZ: 0, maxZ: 5 }, { minX: 2, maxX: 4, minZ: 2, maxZ: 4 }],
};
assert.equal(isPointInsideWalkable(malformedColliderRoom, 0, 0), true);
assert.equal(isPointInsideWalkable(malformedColliderRoom, 3, 3), false);

// Defect 6: Slapstick shake -> cutscene trigger must NOT leak boosted camera FOV (plus non-finite dt guard)
const prevDoc = globalThis.document;
const prevWin2 = globalThis.window;
try {
  const domById = new Map();
  const makeEl = (id = '') => {
    const classes = new Set();
    const el = {
      id,
      hidden: false,
      textContent: '',
      children: [],
      style: { setProperty() {} },
      classList: {
        add: (c) => classes.add(c),
        remove: (c) => classes.delete(c),
        toggle: (c, f) => (f ? classes.add(c) : classes.delete(c)),
        contains: (c) => classes.has(c),
      },
      setAttribute() {},
      addEventListener() {},
      append() {},
      insertBefore() {},
      querySelector() {
        return null;
      },
      set innerHTML(_) {},
    };
    if (id) domById.set(id, el);
    return el;
  };
  for (const id of [
    'wild-cs-splash',
    'wild-cs-kicker',
    'wild-cs-title',
    'wild-cs-subtitle',
    'wild-cs-speaker',
    'wild-cs-role',
    'wild-cs-progress',
    'wild-cs-caption',
    'wild-btn-cutscene-next',
    'wild-btn-cutscene-skip',
  ]) {
    makeEl(id);
  }
  const bodyEl = makeEl('body');
  globalThis.document = {
    body: bodyEl,
    createElement: () => makeEl(),
    getElementById: (id) => domById.get(id) || null,
    querySelector: () => null,
  };
  globalThis.window = { addEventListener() {} };

  class MockVec3 {
    constructor(x = 0, y = 0, z = 0) {
      this.x = x;
      this.y = y;
      this.z = z;
    }
    set(x, y, z) {
      this.x = x;
      this.y = y;
      this.z = z;
      return this;
    }
    setFromMatrixColumn() {
      return this.set(1, 0, 0);
    }
    normalize() {
      return this;
    }
    addScaledVector(v, s) {
      this.x += v.x * s;
      this.y += v.y * s;
      this.z += v.z * s;
      return this;
    }
    project() {
      return this;
    }
  }
  const frameHooks = [];
  const mockCamera = {
    fov: 60,
    position: new MockVec3(0, 2, 5),
    matrixWorld: {},
    updateMatrixWorld() {},
    rotateZ() {},
    lookAt() {},
    updateProjectionMatrix() {},
  };
  const mockK = {
    T: { Vector3: MockVec3 },
    camera: mockCamera,
    player: { pos: new MockVec3(0, 0, 0), yaw: 0, clearInput() {} },
    speedMul: 1,
    onFrame: (fn) => frameHooks.push(fn),
  };
  const slap = installWildSlapstick(mockK);
  const csApi = installWildCutscene(mockK);
  slap.addTrauma(1.0);
  // Non-finite dt must not poison trauma/shakeTime
  frameHooks.forEach((fn) => fn(Number.NaN));
  assert.ok(Number.isFinite(slap.trauma) && slap.trauma > 0);
  // Real shake frame boosts FOV above 60
  frameHooks.forEach((fn) => fn(0.016));
  assert.ok(mockCamera.fov > 60, `Expected boosted shake FOV > 60, got ${mockCamera.fov}`);
  // Triggering cutscene mid-shake must restore baseline FOV before snapshotting savedCamera
  assert.equal(csApi.trigger('four_dollars_clash'), true);
  assert.equal(mockCamera.fov, 38);
  frameHooks.forEach((fn) => fn(0.016));
  assert.equal(csApi.skip(), true);
  assert.equal(mockCamera.fov, 60, `Camera FOV leaked after shake->cutscene: ${mockCamera.fov}`);
  assert.equal(slap.trauma, 0);
  // chal1 #5: spawnImpactCallout(text, null) must not throw
  assert.doesNotThrow(() => slap.spawnImpactCallout('퍽!', null));
  assert.doesNotThrow(() => slap.spawnImpactCallout('콰앙!', undefined));
} finally {
  if (prevDoc === undefined) delete globalThis.document;
  else globalThis.document = prevDoc;
  if (prevWin2 === undefined) delete globalThis.window;
  else globalThis.window = prevWin2;
}

// --- 8. Iteration 3 Regression Tests (chal1 #3, #4, #5, #6) ---

// chal1 #3: classifyScenePBR cyclic parent chain, null child, non-string name, non-function traverse, scene.visible === false
{
  const a = { isSkinnedMesh: true, visible: true, name: 12345, userData: {}, material: { isMeshStandardMaterial: true } };
  const b = { visible: true, name: 99999, userData: {} };
  a.parent = b;
  b.parent = a; // cycle!
  const cyclicScene = {
    visible: true,
    environment: {},
    traverse(fn) {
      fn(null);
      fn(undefined);
      fn(a);
      fn(b);
    },
  };
  const clsCyclic = classifyScenePBR(cyclicScene, { toneMapping: 4 }, { ACESFilmicToneMapping: 4 });
  assert.equal(clsCyclic.riggedAvatarRoots, 1);
  assert.equal(clsCyclic.pbrRealistic, true);

  // scene.visible === false must report 0 riggedAvatarRoots
  const hiddenRootScene = {
    visible: false,
    environment: {},
    traverse(fn) {
      fn({ isSkinnedMesh: true, visible: true, parent: null, userData: {}, material: { isMeshStandardMaterial: true } });
    },
  };
  assert.equal(classifyScenePBR(hiddenRootScene, { toneMapping: 4 }, { ACESFilmicToneMapping: 4 }).riggedAvatarRoots, 0);

  // Non-function traverse must not throw
  assert.doesNotThrow(() => {
    const res = classifyScenePBR({ traverse: true, environment: {} }, { toneMapping: 4 }, { ACESFilmicToneMapping: 4 });
    assert.equal(res.riggedAvatarRoots, 0);
  });
}

// chal1 #4: wild-save recordQuest/recordCutscene 64-char & 64-entry parity + throwing storage getter
{
  const throwingStorage = {
    get getItem() {
      throw new Error('getter-boom');
    },
    get setItem() {
      throw new Error('setter-boom');
    },
  };
  assert.doesNotThrow(() => {
    const loaded = safeLoadSave(throwingStorage);
    assert.equal(loaded.state.version, SAVE_VERSION);
    assert.equal(safeWriteSave(throwingStorage, loaded.state), false);
  });

  const memSt = makeMemoryStorage();
  const prevW = globalThis.window;
  try {
    globalThis.window = { localStorage: memSt, addEventListener() {} };
    const kSave = {};
    const api = installWildSave(kSave);
    // Reject > 64 char IDs without mutating memory
    assert.equal(api.recordQuest('q'.repeat(65)), false);
    assert.equal(api.recordCutscene('c'.repeat(65)), false);
    assert.equal(api.state.questsCompleted.length, 0);
    assert.equal(api.state.cutscenesSeen.length, 0);
    // Fill to 64 entries, 65th must return false and keep memory === storage === 64
    for (let i = 0; i < 64; i++) {
      assert.equal(api.recordQuest(`quest_${i}`), true);
      assert.equal(api.recordCutscene(`cs_${i}`), true);
    }
    assert.equal(api.recordQuest('quest_overflow'), false);
    assert.equal(api.recordCutscene('cs_overflow'), false);
    assert.equal(api.state.questsCompleted.length, 64);
    assert.equal(api.state.cutscenesSeen.length, 64);
    const persisted = JSON.parse(memSt.getItem(SAVE_STORAGE_KEY));
    assert.equal(persisted.questsCompleted.length, 64);
    assert.equal(persisted.cutscenesSeen.length, 64);
  } finally {
    if (prevW === undefined) delete globalThis.window;
    else globalThis.window = prevW;
  }
}

// chal1 #5: stepSlapstickBody poisoned 'down' / 'recovering' timers must recover cleanly without NaN trap
{
  const poisonedDown = { ...createSlapstickBody('pd', 0, 0), state: 'down', knockedTimer: Number.NaN };
  for (let i = 0; i < 20; i++) stepSlapstickBody(poisonedDown, 0.05, null, true);
  assert.equal(poisonedDown.state, 'standing');
  assert.equal(Number.isFinite(poisonedDown.rotX) && Number.isFinite(poisonedDown.rotZ), true);

  const poisonedRec = { ...createSlapstickBody('pr', 0, 0), state: 'recovering', recoverTimer: Number.NaN, rotZ: Number.NaN };
  stepSlapstickBody(poisonedRec, 0.05, null, true);
  assert.equal(poisonedRec.state, 'standing');
  assert.equal(poisonedRec.rotZ, 0);
}

// chal1 #6: isPointInsideWalkable rejects prototype-inherited bounds
{
  const protoBoundsRoom = { bounds: Object.create({ minX: -10, maxX: 10, minZ: -10, maxZ: 10 }) };
  assert.equal(isPointInsideWalkable(protoBoundsRoom, 0, 0), false);
  const protoRoom = Object.create({ bounds: { minX: -10, maxX: 10, minZ: -10, maxZ: 10 } });
  assert.equal(isPointInsideWalkable(protoRoom, 0, 0), false);
}

// --- 9. V1 Online-Game 6-Tab System Menu Pure Logic & Extended Save Sanitization ---
assert.equal(SYSTEM_MENU_TABS.length, 6);
assert.equal(COSTUME_CATALOG.length, 4);
assert.equal(TITLE_CATALOG.length, 4);
assert.equal(ITEM_CATALOG.length, 6);
assert.equal(QUEST_CATALOG.length, 5);
assert.equal(WORLDMAP_DISTRICTS.length, 9);
assert.equal(WORLDMAP_VENUES.length, 3);

{
  const baseStats = computePlayerStats('durumagi_youth', 'jongno_rookie', 1, {});
  assert.equal(baseStats.maxHp, 100);
  assert.equal(baseStats.power, 3);
  assert.equal(baseStats.speedMul, 1);

  const coatStats = computePlayerStats('yain_muffler_coat', 'gyeongseong_legend', 2, { power: 5, speed: 0.25 });
  assert.equal(coatStats.maxHp, 100 + 12 + 25 + 25);
  assert.equal(coatStats.power, 3 + 1 + 4 + 4 + 5);
  assert.ok(coatStats.speedMul > 1.35);

  // Prototype-inherited buffs must be ignored
  const protoBuffStats = computePlayerStats('durumagi_youth', 'jongno_rookie', 1, Object.create({ power: 999, speed: 99 }));
  assert.equal(protoBuffStats.power, 3);
  assert.equal(protoBuffStats.speedMul, 1);

  assert.equal(computeBrawlMedal(0, 0).grade, '—');
  assert.equal(computeBrawlMedal(0, 4).grade, 'C');
  assert.equal(computeBrawlMedal(1, 5).grade, 'B');
  assert.equal(computeBrawlMedal(3, 9).grade, 'A');
  assert.equal(computeBrawlMedal(5, 16).grade, 'S');

  const slots = applyQuickSlotAssignment(['gukbap', 'bandage', null, null], 2, 'four_dollars');
  assert.deepEqual(slots, ['gukbap', 'bandage', 'four_dollars', null]);
  // Reject invalid item / out-of-range slot
  assert.deepEqual(applyQuickSlotAssignment(slots, 9, 'gukbap'), slots);
  assert.deepEqual(applyQuickSlotAssignment(slots, 0, '__proto__'), slots);

  const inv = { gukbap: 2 };
  assert.deepEqual(consumeInventoryItem(inv, 'gukbap'), { ok: true, remaining: 1 });
  assert.deepEqual(consumeInventoryItem(inv, 'gukbap'), { ok: true, remaining: 0 });
  assert.deepEqual(consumeInventoryItem(inv, 'gukbap'), { ok: false, remaining: 0 });
  assert.deepEqual(consumeInventoryItem(Object.create({ gukbap: 5 }), 'gukbap'), { ok: false, remaining: 0 });

  assert.equal(computeObjectiveDistance(0, 0, 3, 4), 5);
  assert.equal(computeObjectiveDistance(Number.NaN, 0, 3, 4), null);
}

// Extended wild-save sanitization for inventory, quickSlots, costume, title, trackedQuest, settings
{
  const dirty = {
    version: SAVE_VERSION,
    costume: '__proto__',
    title: 'constructor',
    trackedQuest: 'evil_quest',
    inventory: { gukbap: -5, seolleongtang: 9999, bandage: Number.NaN, __proto__: { four_dollars: 88 } },
    quickSlots: ['four_dollars', 'invalid_item', null, '__proto__'],
    settings: {
      quality: 'broken',
      exposure: 9.99,
      shadows: 'yes',
      bgmVolume: -1,
      sfxVolume: Number.NaN,
      camSensitivity: 5.5,
    },
  };
  const clean = sanitizeSave(dirty);
  assert.equal(clean.costume, 'durumagi_youth');
  assert.equal(clean.title, 'jongno_rookie');
  assert.equal(clean.trackedQuest, 'umigwan_brawl_clear');
  assert.equal(clean.inventory.gukbap, 3); // negative falls back to default 3
  assert.equal(clean.inventory.seolleongtang, 99); // clamped to 99
  assert.equal(clean.inventory.bandage, 4); // NaN falls back to default 4
  assert.deepEqual(clean.quickSlots, ['four_dollars', 'bandage', null, 'umigwan_ticket']);
  assert.equal(clean.settings.quality, 'high');
  assert.equal(clean.settings.exposure, 1.45);
  assert.equal(clean.settings.shadows, true);
  assert.equal(clean.settings.bgmVolume, 0);
  assert.equal(clean.settings.sfxVolume, 0.8);
  assert.equal(clean.settings.camSensitivity, 2.0);
  // Sparse array with prototype-inherited quickSlot index must not leak
  const sparseSlots = new Array(4);
  sparseSlots[0] = 'gukbap';
  const cleanSparse = sanitizeSave({ version: SAVE_VERSION, quickSlots: sparseSlots });
  assert.deepEqual(cleanSparse.quickSlots, ['gukbap', 'bandage', 'four_dollars', 'umigwan_ticket']);
}

// chal2 #2: installWildAAAHud must survive throwing window.localStorage getter (sandboxed iframe SecurityError)
{
  const { installWildAAAHud } = await import('../runtime/wild-aaa-hud.mjs');
  const prevWin = globalThis.window;
  const prevDoc = globalThis.document;
  const prevNav = globalThis.navigator;
  try {
    const byId = new Map();
    const makeNode = (id = '') => {
      const el = {
        id,
        hidden: false,
        textContent: '',
        dataset: {},
        style: {},
        children: [],
        classList: {
          add() {},
          remove() {},
          toggle() { return false; },
          contains() { return false; },
        },
        setAttribute() {},
        addEventListener() {},
        append(...items) {
          this.children.push(...items);
        },
        focus() {},
        querySelector() { return null; },
        set innerHTML(_) {},
      };
      if (id) byId.set(id, el);
      return el;
    };
    makeNode('hud');
    makeNode('view');
    for (const id of [
      'wild-btn-start', 'wild-quest-toggle', 'wild-quest-head',
      'wild-rank-lv', 'wild-rank-name', 'wild-rank-zone', 'wild-rank-fame',
      'wild-hp-val', 'wild-hp-fill', 'wild-hp-trail', 'wild-sta-val',
      'wild-sta-fill', 'wild-xp-fill', 'wild-quest-body',
    ]) {
      makeNode(id);
    }
    globalThis.document = {
      body: makeNode('body'),
      createElement: () => makeNode(),
      getElementById: (id) => byId.get(id) || null,
      querySelector: () => null,
    };
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      value: { maxTouchPoints: 0 },
    });
    globalThis.window = {
      innerWidth: 1280,
      innerHeight: 720,
      get localStorage() {
        throw Object.assign(new Error('sandboxed'), { name: 'SecurityError' });
      },
      addEventListener() {},
    };
    const mockK = {
      T: { Vector3: class { set() {} } },
      scene: { traverse() {}, getObjectByName() { return null; } },
      camera: { position: { distanceTo: () => 10 } },
      onFrame() {},
    };
    const hudApi = installWildAAAHud(mockK);
    assert.ok(hudApi && hudApi.audioMuted === true);
    assert.doesNotThrow(() => hudApi.toggleAudio());
    assert.equal(hudApi.audioMuted, false);
  } finally {
    if (prevWin === undefined) delete globalThis.window;
    else globalThis.window = prevWin;
    if (prevDoc === undefined) delete globalThis.document;
    else globalThis.document = prevDoc;
    if (prevNav === undefined) delete globalThis.navigator;
    else Object.defineProperty(globalThis, 'navigator', { configurable: true, value: prevNav });
  }
}


async function verifyAvatarLifecycle(source, assert) {
 const from=source.indexOf("  // A candidate may disappear");
 const start=from>=0?from:source.indexOf("  function dress(c){");
 const end=source.indexOf("  function undress(key){",start);
 assert(start>=0&&end>start,"dress function exists");
 let now=0,requests=0,releases=0,attached=0,complete=null,fail=null;
 const K={combat:{pedestrians:[]},net:{peers:new Map()},scene:{add(){attached++}}};
 const dressed=new Map(),loading=new Set(),wanted=new Set();
 const make=()=>{requests++;return new Promise((ok,no)=>{complete=ok;fail=no;});};
 const setup=new Function("K","T","performance","dressed","loading","wanted","make","lookOf","release","paint","play","wearProps","fit","setAnchor","shown","sameParts","low","console",source.slice(start,end)+"\nreturn dress;");
 const dress=setup(K,{Vector3:class{}},{now:()=>now},dressed,loading,wanted,make,()=>({style:[]}),()=>{releases++},()=>{},()=>{},()=>{},()=>{},()=>{},h=>!!h?.visible,()=>true,false,{warn(){}});
 const p={driver:false},c={kind:"crowd",key:p,obj:p,host:null};
 K.combat.pedestrians.push(p);wanted.add(p);
 const flush=async()=>{await Promise.resolve();await Promise.resolve();await Promise.resolve();};
 dress(c);dress(c);assert(requests===1,"one pending request");fail(Error("GLB missing"));await flush();
 for(let i=1;i<25;i++){now=i*400;dress(c);}
 assert(requests===1,"failed GLB must not retry during cooldown");
 now=10000;dress(c);assert(requests===2,"retry at 10 seconds");
 p.driver=true;complete({pieces:[],wrapper:{}});await flush();
 assert(attached===0&&releases===1&&!dressed.has(p)&&!p.avatarDressed,"driver cannot attach late");
 p.driver=false;dress(c);assert(requests===3,"valid candidate can retry immediately");
 K.combat.pedestrians=[];complete({pieces:[],wrapper:{}});await flush();
 assert(attached===0&&releases===2,"removed crowd cannot attach late");
 K.combat.pedestrians=[p];dress(c);complete({pieces:[],wrapper:{}});await flush();
 assert(attached===1&&dressed.has(p)&&p.avatarDressed,"normal crowd attaches");
 const frame=source.slice(source.indexOf("   for(const [key,r] of dressed){"),source.indexOf("   if(!farBaking&&status"));
 assert(frame.includes("if(!validCandidate(r)){undress(key);continue;}"),"per-frame invalid crowd guard");
}

await verifyAvatarLifecycle((await import('node:fs')).readFileSync(new URL('../runtime/avatar/campus-avatar.js', import.meta.url),'utf8'), assert);

console.log('wild-m2-systems.test.mjs: ALL PASSED');
