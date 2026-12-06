import assert from 'node:assert/strict';
import { computeExposure, computeShadowConfig, classifyScenePBR } from '../runtime/wild-pbr.mjs';
import {
  AUDIO_STORAGE_KEY,
  safeReadAudioPref,
  safeWriteAudioPref,
  clampWorldSprite,
  clampScreenLabel,
} from '../runtime/wild-aaa-hud.mjs';
import {
  CANONICAL_ZONES,
  resolveCanonicalZone,
  resolveWarpTarget,
  validateProgressDelta,
} from '../runtime/wild-qa.mjs';

// 1. PBR exposure & shadow config helpers
assert.equal(computeExposure(21, true), 0.94);
assert.equal(computeExposure(Number.NaN, false), 0.94);
assert.ok(computeExposure(16.25, false) >= 1.1 && computeExposure(16.25, false) <= 1.13);
assert.equal(computeExposure(12, false), 1.08);

const desktopShadow = computeShadowConfig(false, false);
assert.equal(desktopShadow.mapSize, 2048);
assert.equal(desktopShadow.frustumHalf, 58);
assert.equal(desktopShadow.normalBias, 0.045);

const qaShadow = computeShadowConfig(true, false);
assert.equal(qaShadow.mapSize, 1024);
assert.equal(qaShadow.frustumHalf, 48);

const mobileShadow = computeShadowConfig(false, true);
assert.equal(mobileShadow.mapSize, 1024);

const swiftLowShadow = computeShadowConfig(true, false, true);
assert.equal(swiftLowShadow.mapSize, 512);
assert.equal(swiftLowShadow.frustumHalf, 42);

// 2. Live PBR scene classification (strictly rejects toon/outline or missing PMREM)
const fakeTHREE = { NoToneMapping: 0, LinearToneMapping: 1, ReinhardToneMapping: 2, CineonToneMapping: 3, ACESFilmicToneMapping: 4 };
const pbrScene = {
  environment: { isTexture: true },
  traverse(fn) {
    fn({ isMesh: true, material: { isMeshStandardMaterial: true } });
    fn({ isSkinnedMesh: true, visible: true, name: 'wild-npc-duhan', parent: this, material: { isMeshStandardMaterial: true } });
  },
};
const pbrRes = classifyScenePBR(pbrScene, { toneMapping: 4 }, fakeTHREE);
assert.equal(pbrRes.pbrRealistic, true);
assert.equal(pbrRes.celShaded, false);
assert.equal(pbrRes.toneMapping, 'ACESFilmic');
assert.equal(pbrRes.riggedAvatarRoots, 1);

const toonScene = {
  environment: { isTexture: true },
  traverse(fn) {
    fn({ isMesh: true, material: { isMeshToonMaterial: true } });
  },
};
const toonRes = classifyScenePBR(toonScene, { toneMapping: 4 }, fakeTHREE);
assert.equal(toonRes.pbrRealistic, false);
assert.equal(toonRes.celShaded, true);

const outlineScene = {
  environment: { isTexture: true },
  traverse(fn) {
    fn({ isMesh: true, userData: { inkOutline: true }, material: { isMeshStandardMaterial: true } });
  },
};
const outlineRes = classifyScenePBR(outlineScene, { toneMapping: 4 }, fakeTHREE);
assert.equal(outlineRes.pbrRealistic, false);
assert.equal(outlineRes.celShaded, true);

const noEnvScene = {
  environment: null,
  traverse(fn) {
    fn({ isMesh: true, material: { isMeshStandardMaterial: true } });
  },
};
assert.equal(classifyScenePBR(noEnvScene, { toneMapping: 4 }, fakeTHREE).pbrRealistic, false);

// Regression: empty THREE={} must never false-positive ACESFilmic, and proto keys must never leak
const emptyThreeRes = classifyScenePBR(pbrScene, {}, {});
assert.equal(emptyThreeRes.toneMapping, 'Unknown');
assert.equal(emptyThreeRes.pbrRealistic, false);
for (const badTm of ['toString', '__proto__', 'constructor', '4', null, undefined, {}]) {
  const r = classifyScenePBR(pbrScene, { toneMapping: badTm }, fakeTHREE);
  assert.equal(r.toneMapping, 'Unknown', `toneMapping leaked for ${String(badTm)}`);
  assert.equal(r.pbrRealistic, false);
}

// 3. Corrupt audio storage recovery
function makeMemoryStorage(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    _map: map,
  };
}
const corruptStore = makeMemoryStorage({ [AUDIO_STORAGE_KEY]: '{not-valid-json' });
const recovered = safeReadAudioPref(corruptStore);
assert.equal(recovered.muted, true);
assert.equal(recovered.recovered, true);
assert.equal(corruptStore.getItem(AUDIO_STORAGE_KEY), null);

const badSchemaStore = makeMemoryStorage({ [AUDIO_STORAGE_KEY]: '{"muted":"yes"}' });
const recovered2 = safeReadAudioPref(badSchemaStore);
assert.equal(recovered2.muted, true);
assert.equal(recovered2.recovered, true);

assert.equal(safeWriteAudioPref(badSchemaStore, false), true);
const goodPref = safeReadAudioPref(badSchemaStore);
assert.equal(goodPref.muted, false);
assert.equal(goodPref.recovered, false);
// Regression: missing storage or setItem must return false
assert.equal(safeWriteAudioPref(null, false), false);
assert.equal(safeWriteAudioPref(undefined, false), false);
assert.equal(safeWriteAudioPref({}, false), false);
assert.equal(safeWriteAudioPref({ setItem: 'not-a-fn' }, false), false);

// 4. World sprite & screen label clamping (zero viewport clipping)
assert.equal(clampWorldSprite(5.0).visible, false);
assert.equal(clampWorldSprite(60.0).visible, false);
assert.equal(clampWorldSprite(Number.NaN).visible, false);
const midSprite = clampWorldSprite(18);
assert.equal(midSprite.visible, true);
assert.ok(midSprite.width >= 1.8 && midSprite.width <= 2.8);
assert.ok(midSprite.opacity > 0.5 && midSprite.opacity <= 1);

assert.equal(clampScreenLabel(-10, 200, 1280, 720).visible, false);
assert.equal(clampScreenLabel(1270, 200, 1280, 720).visible, false);
const edgeLabel = clampScreenLabel(32, 32, 1280, 720);
assert.equal(edgeLabel.visible, true);
assert.ok(edgeLabel.x >= 76 && edgeLabel.x <= 1280 - 76);
assert.ok(edgeLabel.y >= 64 && edgeLabel.y <= 720 - 112);
// Regression: non-finite / non-number vw, vh, or margins must return visible: false
assert.deepEqual(clampScreenLabel(100, 100, Number.NaN, 720), { visible: false, x: 0, y: 0 });
assert.deepEqual(clampScreenLabel(100, 100, 1280, Number.NaN), { visible: false, x: 0, y: 0 });
assert.deepEqual(clampScreenLabel(100, 100, Number.POSITIVE_INFINITY, 720), { visible: false, x: 0, y: 0 });
assert.deepEqual(clampScreenLabel(50, 50, {}, 720), { visible: false, x: 0, y: 0 });
assert.deepEqual(clampScreenLabel(50, 50, '100', 720), { visible: false, x: 0, y: 0 });
assert.deepEqual(clampScreenLabel(100, 100, 1280, 720, Number.NaN, 64, 112), { visible: false, x: 0, y: 0 });
assert.deepEqual(clampScreenLabel(100, 100, 1280, 720, 76, Number.POSITIVE_INFINITY, 112), { visible: false, x: 0, y: 0 });
assert.deepEqual(clampScreenLabel(100, 100, 1280, 720, 76, 64, Number.NaN), { visible: false, x: 0, y: 0 });

// 5. Canonical zones & prototype-key rejection
const expectedZones = [
  'umigwan',
  'jongno_street',
  'hwashin',
  'danseongsa',
  'bosingak',
  'tapgol',
  'wongaksa',
  'market',
  'gukbap_alley',
];
assert.deepEqual(Object.keys(CANONICAL_ZONES), expectedZones);
for (const z of expectedZones) {
  const target = resolveWarpTarget(z);
  assert.ok(Array.isArray(target) && target.length === 2, `Missing warp target for ${z}`);
}
for (const bad of ['__proto__', 'constructor', 'toString', 'valueOf', 'hasOwnProperty', '', 'nonexistent']) {
  assert.equal(resolveWarpTarget(bad), null, `Prototype/invalid key must be rejected: ${bad}`);
}
assert.equal(resolveCanonicalZone(0, -18), 'umigwan');
assert.equal(resolveCanonicalZone(-280, -112), 'hwashin');
assert.equal(resolveCanonicalZone(999, 999), 'jongno_street');
// Regression: jongno_street anchor must resolve to jongno_street (outside umigwan 38m radius)
const jongnoTarget = resolveWarpTarget('jongno_street');
assert.equal(resolveCanonicalZone(jongnoTarget[0], jongnoTarget[1]), 'jongno_street');
// Regression: null/undefined/primitive anchors must not crash
assert.deepEqual(resolveWarpTarget('umigwan', null), [0, -18]);
assert.equal(resolveCanonicalZone(0, -18, null), 'umigwan');
assert.equal(resolveCanonicalZone(-48, -24, null), 'jongno_street');

// 6. Progress delta validation (strict number check; never coerces or throws)
assert.deepEqual(validateProgressDelta({ xp: 25, fame: 10 }), { xp: 25, fame: 10 });
assert.deepEqual(validateProgressDelta({ xp: 10 }), { xp: 10, fame: 0 });
assert.deepEqual(validateProgressDelta({}), { xp: 0, fame: 0 });
assert.equal(validateProgressDelta({ xp: Number.NaN }), null);
assert.equal(validateProgressDelta({ fame: Number.POSITIVE_INFINITY }), null);
assert.equal(validateProgressDelta({ xp: -5 }), null);
assert.equal(validateProgressDelta(null), null);
assert.equal(validateProgressDelta([]), null);
assert.equal(validateProgressDelta({ xp: '100' }), null);
assert.equal(validateProgressDelta({ xp: '' }), null);
assert.equal(validateProgressDelta({ xp: null }), null);
assert.equal(validateProgressDelta({ xp: true }), null);
assert.equal(validateProgressDelta({ xp: [] }), null);
assert.equal(validateProgressDelta({ fame: '50' }), null);
assert.equal(validateProgressDelta({ xp: Symbol('x') }), null);
assert.equal(validateProgressDelta({ xp: { valueOf() { throw new Error('boom'); } } }), null);

console.log('wild-pbr-qa.test.mjs: ALL PASSED');
