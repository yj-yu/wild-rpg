// Exaggerated Slapstick Physics, Hitstop, Camera Punch & Korean Impact Callouts — F06.
// Combines photorealistic 1938 PBR characters with Like-a-Dragon slapstick physics & SFX.

export const HITSTOP_MS = Object.freeze({
  light: 45,
  combo2: 55,
  combo3: 80,
  heavy: 90,
  special: 110,
  guard: 65,
});

export const SLAPSTICK_CALLOUTS = Object.freeze({
  light: Object.freeze(['퍽!', '빡!']),
  heavy: Object.freeze(['콰앙!', '우미관 펀치!']),
  special: Object.freeze(['우미관 펀치!', '사딸라!']),
  domino: Object.freeze(['어이쿠!', '도미노!']),
  wall: Object.freeze(['콰앙!', '어이쿠!']),
  guard: Object.freeze(['저스트 가드!']),
  evade: Object.freeze(['어이쿠!']),
  meal: Object.freeze(['크으~!']),
});

const GRAVITY = 19.5;
const MAX_WALL_BOUNCES = 3;
const MAX_SPIN = 18;

export function createSlapstickBody(id, x = 0, z = 0) {
  return {
    id: String(id || 'body'),
    x: Number.isFinite(x) ? x : 0,
    z: Number.isFinite(z) ? z : 0,
    airY: 0,
    vx: 0,
    vy: 0,
    vz: 0,
    spinX: 0,
    spinY: 0,
    spinZ: 0,
    rotX: 0,
    rotZ: 0,
    bounces: 0,
    wallBounces: 0,
    knockedTimer: 0,
    recoverTimer: 0,
    jitterTimer: 0,
    state: 'standing', // 'standing' | 'airborne' | 'down' | 'recovering'
  };
}

export function launchBody(body, opts = {}) {
  if (!body || typeof body !== 'object') return false;
  const o = opts && typeof opts === 'object' && !Array.isArray(opts) ? opts : {};
  const hasDirX = Object.hasOwn(o, 'dirX') && Number.isFinite(o.dirX);
  const hasDirZ = Object.hasOwn(o, 'dirZ') && Number.isFinite(o.dirZ);
  const dx = hasDirX ? o.dirX : 0;
  const dz = hasDirZ ? o.dirZ : (hasDirX ? 0 : 1);
  const len = Math.hypot(dx, dz);
  let nx = 0;
  let nz = 1;
  if (Number.isFinite(len) && len > 1e-8) {
    const cx = dx / len;
    const cz = dz / len;
    if (Number.isFinite(cx) && Number.isFinite(cz)) {
      nx = cx;
      nz = cz;
    }
  }
  const rawHoriz = Object.hasOwn(o, 'horizSpeed') ? o.horizSpeed : 7.5;
  const rawUp = Object.hasOwn(o, 'upSpeed') ? o.upSpeed : 5.0;
  const rawSpin = Object.hasOwn(o, 'spin') ? o.spin : 7.5;
  const rawKnock = Object.hasOwn(o, 'knockdownSec') ? o.knockdownSec : 1.25;

  const horiz = Math.max(0, Number.isFinite(rawHoriz) ? Math.min(40, rawHoriz) : 7.5);
  const up = Math.max(0.5, Number.isFinite(rawUp) ? Math.min(30, rawUp) : 5.0);
  const s = Number.isFinite(rawSpin) ? Math.max(-MAX_SPIN, Math.min(MAX_SPIN, rawSpin)) : 7.5;

  body.vx = nx * horiz;
  body.vz = nz * horiz;
  body.vy = up;
  body.airY = Number.isFinite(body.airY) ? Math.max(body.airY, 0.05) : 0.05;
  body.spinX = Math.max(-MAX_SPIN, Math.min(MAX_SPIN, -s * 0.9));
  body.spinY = Math.max(-MAX_SPIN, Math.min(MAX_SPIN, s * 0.45));
  body.spinZ = Math.max(-MAX_SPIN, Math.min(MAX_SPIN, (nx >= 0 ? 1 : -1) * s * 0.55));
  body.bounces = 0;
  body.wallBounces = 0;
  body.knockedTimer = Math.max(0.35, Number.isFinite(rawKnock) ? Math.min(10, rawKnock) : 1.25);
  body.recoverTimer = 0;
  body.state = 'airborne';
  return true;
}

export function stepSlapstickBody(body, dt, isBlockedFn = null, isAlive = true) {
  const events = [];
  if (!body || !Number.isFinite(dt) || dt <= 0) return events;
  if (!Number.isFinite(body.x) || !Number.isFinite(body.z)) return events;
  const stepDt = Math.min(0.05, dt);

  if (body.jitterTimer > 0) {
    body.jitterTimer = Math.max(0, body.jitterTimer - stepDt);
  }

  if (body.state === 'airborne') {
    if (!Number.isFinite(body.vx)) body.vx = 0;
    if (!Number.isFinite(body.vz)) body.vz = 0;
    if (!Number.isFinite(body.vy)) body.vy = 0;
    if (!Number.isFinite(body.airY)) body.airY = 0;
    if (!Number.isFinite(body.spinX)) body.spinX = 0;
    if (!Number.isFinite(body.spinZ)) body.spinZ = 0;
    if (!Number.isFinite(body.rotX)) body.rotX = 0;
    if (!Number.isFinite(body.rotZ)) body.rotZ = 0;

    const nextX = body.x + body.vx * stepDt;
    const nextZ = body.z + body.vz * stepDt;
    if (typeof isBlockedFn === 'function' && isBlockedFn(nextX, nextZ)) {
      const horizSpeed = Math.hypot(body.vx, body.vz);
      const wb = Number.isFinite(body.wallBounces) ? body.wallBounces : 0;
      if (Number.isFinite(horizSpeed) && horizSpeed > 0.6 && wb < MAX_WALL_BOUNCES) {
        body.wallBounces = wb + 1;
        body.vx = -body.vx * 0.55;
        body.vz = -body.vz * 0.55;
        body.vy = Math.max(body.vy, 1.8);
        body.spinZ = Math.max(-MAX_SPIN, Math.min(MAX_SPIN, -body.spinZ * 1.15));
        body.spinX = Math.max(-MAX_SPIN, Math.min(MAX_SPIN, body.spinX));
        events.push({ type: 'wall_bounce', id: body.id, x: body.x, z: body.z });
      } else {
        body.vx = 0;
        body.vz = 0;
        body.spinZ = Math.max(-MAX_SPIN, Math.min(MAX_SPIN, body.spinZ * 0.5));
        body.spinX = Math.max(-MAX_SPIN, Math.min(MAX_SPIN, body.spinX * 0.5));
      }
    } else {
      body.x = nextX;
      body.z = nextZ;
    }

    body.vy -= GRAVITY * stepDt;
    body.airY += body.vy * stepDt;
    body.rotX += body.spinX * stepDt;
    body.rotZ += body.spinZ * stepDt;

    if (body.airY <= 0) {
      body.airY = 0;
      if (Math.abs(body.vy) > 2.6 && body.bounces < 2) {
        body.vy = -body.vy * 0.42;
        body.vx *= 0.65;
        body.vz *= 0.65;
        body.spinX *= 0.65;
        body.spinZ *= 0.65;
        body.bounces += 1;
        events.push({ type: 'ground_bounce', id: body.id, x: body.x, z: body.z, bounces: body.bounces });
      } else {
        body.vy = 0;
        body.state = 'down';
        body.rotX = -1.48;
        body.rotZ = Math.max(-0.55, Math.min(0.55, body.rotZ));
        events.push({ type: 'land_down', id: body.id, x: body.x, z: body.z });
      }
    }
    return events;
  }

  if (body.state === 'down') {
    if (!Number.isFinite(body.vx)) body.vx = 0;
    if (!Number.isFinite(body.vz)) body.vz = 0;
    const drag = Math.exp(-9 * stepDt);
    const nextX = body.x + body.vx * stepDt;
    const nextZ = body.z + body.vz * stepDt;
    if (typeof isBlockedFn === 'function' && isBlockedFn(nextX, nextZ)) {
      const horizSpeed = Math.hypot(body.vx, body.vz);
      const wb = Number.isFinite(body.wallBounces) ? body.wallBounces : 0;
      if (Number.isFinite(horizSpeed) && horizSpeed > 0.6 && wb < MAX_WALL_BOUNCES) {
        body.wallBounces = wb + 1;
        body.vx = -body.vx * 0.35;
        body.vz = -body.vz * 0.35;
        events.push({ type: 'wall_bounce', id: body.id, x: body.x, z: body.z });
      } else {
        body.vx = 0;
        body.vz = 0;
      }
    } else {
      body.x = nextX;
      body.z = nextZ;
    }
    body.vx *= drag;
    body.vz *= drag;
    if (Math.hypot(body.vx, body.vz) < 0.05) {
      body.vx = 0;
      body.vz = 0;
    }
    if (!Number.isFinite(body.knockedTimer)) body.knockedTimer = 0;
    body.knockedTimer = Math.max(0, body.knockedTimer - stepDt);
    if (body.knockedTimer <= 0 && isAlive) {
      body.state = 'recovering';
      body.recoverTimer = 0.35;
    }
    return events;
  }

  if (body.state === 'recovering') {
    if (!Number.isFinite(body.recoverTimer)) body.recoverTimer = 0;
    if (!Number.isFinite(body.rotZ)) body.rotZ = 0;
    if (!Number.isFinite(body.rotX)) body.rotX = 0;
    body.recoverTimer = Math.max(0, body.recoverTimer - stepDt);
    const ratio = body.recoverTimer / 0.35;
    body.rotX = -1.48 * ratio;
    body.rotZ *= ratio;
    if (body.recoverTimer <= 0) {
      body.rotX = 0;
      body.rotZ = 0;
      body.spinX = 0;
      body.spinY = 0;
      body.spinZ = 0;
      body.state = 'standing';
      events.push({ type: 'recovered', id: body.id, x: body.x, z: body.z });
    }
  }

  return events;
}

export function resolveDominoCollisions(bodies, radius = 1.05) {
  const events = [];
  if (!Array.isArray(bodies) || bodies.length < 2) return events;
  const r = Number.isFinite(radius) && radius > 0 ? radius : 1.05;

  for (let i = 0; i < bodies.length; i++) {
    const a = bodies[i];
    if (!a || !Number.isFinite(a.x) || !Number.isFinite(a.z)) continue;
    if (!Number.isFinite(a.vx) || !Number.isFinite(a.vz)) continue;
    const speedA = Math.hypot(a.vx, a.vz);
    const isProjectile = a.state === 'airborne' || (a.state === 'down' && speedA > 2.2);
    if (!isProjectile || !Number.isFinite(speedA) || speedA < 1.2) continue;

    for (let j = 0; j < bodies.length; j++) {
      if (i === j) continue;
      const b = bodies[j];
      if (!b || b.state !== 'standing') continue;
      if (!Number.isFinite(b.x) || !Number.isFinite(b.z)) continue;
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const dist = Math.hypot(dx, dz);
      if (!Number.isFinite(dist) || dist >= r) continue;

      const dirX = dist > 1e-4 && Number.isFinite(dx) ? dx : a.vx;
      const dirZ = dist > 1e-4 && Number.isFinite(dz) ? dz : a.vz;
      if (!Number.isFinite(dirX) || !Number.isFinite(dirZ)) continue;
      launchBody(b, {
        dirX,
        dirZ,
        horizSpeed: Math.max(4.4, speedA * 0.68),
        upSpeed: 4.6,
        spin: 8.0,
        knockdownSec: 1.05,
      });
      a.vx *= 0.68;
      a.vz *= 0.68;
      events.push({
        type: 'domino',
        sourceId: a.id,
        targetId: b.id,
        x: b.x,
        z: b.z,
      });
    }
  }
  return events;
}

export function computeShakeOffset(trauma, timeSec = 0) {
  const t = Number.isFinite(trauma) ? Math.max(0, Math.min(1, trauma)) : 0;
  if (t <= 0.0001) {
    return { dx: 0, dy: 0, roll: 0, fovKick: 0 };
  }
  const time = Number.isFinite(timeSec) ? timeSec : 0;
  const mag = t * t;
  return {
    dx: Math.sin(time * 53.7) * 0.24 * mag,
    dy: Math.cos(time * 61.3 + 1.1) * 0.19 * mag,
    roll: Math.sin(time * 41.9 + 0.6) * 0.045 * mag,
    fovKick: 2.8 * mag,
  };
}

function createProceduralSfx(K) {
  let ctx = null;

  function isMuted() {
    if (K.wildHud) return !!K.wildHud.audioMuted;
    return !K.wildMusic?.enabled;
  }

  function ensureRunningCtx() {
    if (isMuted()) return null;
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      if (!ctx) ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume?.().catch(() => {});
      }
      if (ctx.state !== 'running') return null;
      return ctx;
    } catch (_) {
      return null;
    }
  }

  let volume = 0.8;

  function getVolume() {
    const saved = K.wildSave?.state?.settings?.sfxVolume;
    const v = typeof saved === 'number' && Number.isFinite(saved) ? saved : volume;
    return Math.max(0, Math.min(1, v));
  }

  function setVolume(v) {
    if (typeof v !== 'number' || !Number.isFinite(v)) return;
    volume = Math.max(0, Math.min(1, v));
  }

  function tone(c, { type = 'triangle', f0 = 220, f1 = 90, dur = 0.1, gain = 0.14, delay = 0 } = {}) {
    const vol = getVolume();
    if (vol <= 0.001) return;
    const scaled = Math.max(0.0002, gain * vol);
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(24, f0), now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(24, f1), now + Math.max(0.02, dur));
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(scaled, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function noiseBurst(c, { dur = 0.08, gain = 0.12, cutoff = 1200, delay = 0 } = {}) {
    const vol = getVolume();
    if (vol <= 0.001) return;
    const scaled = Math.max(0.0002, gain * vol);
    const now = c.currentTime + delay;
    const len = Math.max(128, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);
    const g = c.createGain();
    g.gain.setValueAtTime(scaled, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(c.destination);
    src.start(now);
  }

  function play(kind) {
    if (getVolume() <= 0.001) return false;
    const c = ensureRunningCtx();
    if (!c) return false;
    try {
      switch (kind) {
        case 'punchLight':
          tone(c, { type: 'triangle', f0: 210, f1: 72, dur: 0.09, gain: 0.15 });
          noiseBurst(c, { dur: 0.06, gain: 0.11, cutoff: 1450 });
          return true;
        case 'punchHeavy':
          tone(c, { type: 'sawtooth', f0: 175, f1: 42, dur: 0.17, gain: 0.2 });
          noiseBurst(c, { dur: 0.13, gain: 0.16, cutoff: 950 });
          return true;
        case 'launchBoing':
          tone(c, { type: 'sine', f0: 140, f1: 420, dur: 0.16, gain: 0.16 });
          tone(c, { type: 'triangle', f0: 360, f1: 165, dur: 0.14, gain: 0.1, delay: 0.08 });
          return true;
        case 'wallCrash':
          tone(c, { type: 'square', f0: 110, f1: 36, dur: 0.2, gain: 0.18 });
          noiseBurst(c, { dur: 0.18, gain: 0.17, cutoff: 760 });
          return true;
        case 'perfectGuard':
          tone(c, { type: 'sine', f0: 660, f1: 990, dur: 0.12, gain: 0.14 });
          tone(c, { type: 'triangle', f0: 1320, f1: 880, dur: 0.16, gain: 0.1, delay: 0.04 });
          return true;
        case 'specialRoar':
          tone(c, { type: 'sawtooth', f0: 115, f1: 46, dur: 0.3, gain: 0.22 });
          tone(c, { type: 'triangle', f0: 330, f1: 620, dur: 0.22, gain: 0.14, delay: 0.05 });
          noiseBurst(c, { dur: 0.22, gain: 0.16, cutoff: 1200 });
          return true;
        case 'typeTick':
          tone(c, { type: 'square', f0: 780, f1: 520, dur: 0.025, gain: 0.04 });
          return true;
        case 'splashBoom':
          tone(c, { type: 'sawtooth', f0: 96, f1: 34, dur: 0.34, gain: 0.22 });
          noiseBurst(c, { dur: 0.24, gain: 0.14, cutoff: 640 });
          return true;
        case 'mealSlurp':
          tone(c, { type: 'sine', f0: 320, f1: 520, dur: 0.16, gain: 0.12 });
          tone(c, { type: 'sine', f0: 520, f1: 680, dur: 0.16, gain: 0.1, delay: 0.12 });
          return true;
        case 'uiHover':
          tone(c, { type: 'sine', f0: 580, f1: 660, dur: 0.032, gain: 0.035 });
          return true;
        case 'uiClick':
          tone(c, { type: 'triangle', f0: 440, f1: 620, dur: 0.055, gain: 0.075 });
          return true;
        case 'uiTab':
          tone(c, { type: 'triangle', f0: 360, f1: 540, dur: 0.065, gain: 0.08 });
          return true;
        case 'itemUse':
          tone(c, { type: 'sine', f0: 420, f1: 740, dur: 0.14, gain: 0.11 });
          tone(c, { type: 'triangle', f0: 660, f1: 880, dur: 0.12, gain: 0.08, delay: 0.07 });
          return true;
        case 'equip':
          tone(c, { type: 'triangle', f0: 290, f1: 580, dur: 0.09, gain: 0.1 });
          tone(c, { type: 'sine', f0: 580, f1: 780, dur: 0.09, gain: 0.08, delay: 0.05 });
          return true;
        case 'fastTravel':
          tone(c, { type: 'sine', f0: 280, f1: 560, dur: 0.16, gain: 0.11 });
          tone(c, { type: 'triangle', f0: 560, f1: 840, dur: 0.18, gain: 0.09, delay: 0.08 });
          return true;
        default:
          return false;
      }
    } catch (_) {
      return false;
    }
  }

  return { play, isMuted, setVolume, getVolume };
}

export function installWildSlapstick(K) {
  const T = K.T;
  const sfx = createProceduralSfx(K);
  let hitstopSec = 0;
  let trauma = 0;
  let shakeTime = 0;
  let baselineFov = K.camera?.fov || 60;
  let fovBoosted = false;
  let calloutCount = 0;

  const projVec = new T.Vector3();
  const camRight = new T.Vector3();
  const camUp = new T.Vector3();

  function addHitstop(ms) {
    if (!Number.isFinite(ms) || ms <= 0) return;
    const clampedSec = Math.max(0.045, Math.min(0.11, ms / 1000));
    hitstopSec = Math.max(hitstopSec, clampedSec);
  }

  function consumeSimDt(dt) {
    const safeDt = Number.isFinite(dt) ? Math.max(0, Math.min(0.05, dt)) : 0;
    if (hitstopSec > 0) {
      hitstopSec = Math.max(0, hitstopSec - safeDt);
      return 0;
    }
    return safeDt;
  }

  function addTrauma(amount) {
    if (!Number.isFinite(amount) || amount <= 0) return;
    trauma = Math.min(1, trauma + amount);
  }

  function pickCallout(category) {
    const list = Object.hasOwn(SLAPSTICK_CALLOUTS, category)
      ? SLAPSTICK_CALLOUTS[category]
      : SLAPSTICK_CALLOUTS.light;
    return list[calloutCount % list.length];
  }

  function spawnImpactCallout(text, opts = {}) {
    const o = opts && typeof opts === 'object' ? opts : {};
    const label = String(text || pickCallout(o.category || 'light'));
    const layer = document.querySelector('[data-testid="onomatopoeia-layer"]');
    calloutCount += 1;
    if (!layer) return null;

    while (layer.children.length >= 10) {
      layer.firstElementChild?.remove();
    }

    let xPct = Number.isFinite(o.xPct) ? o.xPct : 50 + (Math.random() - 0.5) * 18;
    let yPct = Number.isFinite(o.yPct) ? o.yPct : 36 + (Math.random() - 0.5) * 12;

    if (o.worldPos && typeof o.worldPos === 'object' && K.camera) {
      projVec.set(o.worldPos.x ?? 0, (o.worldPos.y ?? 0) + 1.75, o.worldPos.z ?? 0);
      projVec.project(K.camera);
      if (Number.isFinite(projVec.x) && Number.isFinite(projVec.y) && projVec.z > -1 && projVec.z < 1) {
        xPct = Math.max(14, Math.min(86, (projVec.x * 0.5 + 0.5) * 100));
        yPct = Math.max(16, Math.min(76, (-projVec.y * 0.5 + 0.5) * 100));
      }
    }

    const tier = typeof o.tier === 'string' ? o.tier : 'light';
    const el = document.createElement('div');
    el.className = `wild-callout is-${tier}`;
    el.textContent = label;
    el.style.left = `${xPct.toFixed(1)}%`;
    el.style.top = `${yPct.toFixed(1)}%`;
    if (typeof o.color === 'string' && o.color) el.style.color = o.color;
    layer.append(el);

    const ms = Number.isFinite(o.duration) ? o.duration : 860;
    setTimeout(() => el.remove(), ms);
    return el;
  }

  // Upgrade K.spawnCallout so every callout anywhere in the game updates monotonic calloutCount
  K.spawnCallout = (text, opts = {}) => spawnImpactCallout(text, opts);

  function resetShake() {
    if (fovBoosted && K.camera) {
      K.camera.fov = baselineFov;
      K.camera.updateProjectionMatrix?.();
    }
    trauma = 0;
    fovBoosted = false;
  }

  // Late camera punch/shake hook (runs after player.js & wild-interiors.mjs; skips during cutscene)
  K.onFrame((dt) => {
    const safeDt = Number.isFinite(dt) ? Math.max(0, Math.min(0.05, dt)) : 0;
    shakeTime += safeDt;

    if (K.wildCutscene?.active) {
      if (fovBoosted && K.camera) {
        K.camera.fov = baselineFov;
        K.camera.updateProjectionMatrix?.();
      }
      trauma = 0;
      fovBoosted = false;
      return;
    }

    if (trauma > 0.001 && K.camera) {
      if (!fovBoosted) {
        baselineFov = K.camera.fov || 60;
        fovBoosted = true;
      }
      const off = computeShakeOffset(trauma, shakeTime);
      K.camera.matrixWorldNeedsUpdate = true;
      K.camera.updateMatrixWorld();
      camRight.setFromMatrixColumn(K.camera.matrixWorld, 0).normalize();
      camUp.setFromMatrixColumn(K.camera.matrixWorld, 1).normalize();
      K.camera.position.addScaledVector(camRight, off.dx);
      K.camera.position.addScaledVector(camUp, off.dy);
      K.camera.rotateZ(off.roll);
      K.camera.fov = baselineFov + off.fovKick;
      K.camera.updateProjectionMatrix();
      trauma = Math.max(0, trauma - safeDt * 2.4);
    } else if (fovBoosted && K.camera) {
      resetShake();
    }
  });

  K.wildSfx = sfx;
  K.wildSlapstick = {
    get hitstop() {
      return hitstopSec;
    },
    get trauma() {
      return trauma;
    },
    get calloutCount() {
      return calloutCount;
    },
    addHitstop,
    consumeSimDt,
    addTrauma,
    resetShake,
    pickCallout,
    spawnImpactCallout,
    sfx,
  };
  return K.wildSlapstick;
}
