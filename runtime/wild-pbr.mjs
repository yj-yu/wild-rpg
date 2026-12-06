// Wave 1 Photorealistic 1938 Cinematic PBR upgrade for 야인시대 RPG (wild-rpg).
// Runs after WORLD engine build, period-materials, and period-lighting.
// Never uses MeshToonMaterial or inverted-hull ink outlines; never mutates K.wildAtmosphere.lighting.

export function computeExposure(hour, isNight) {
  if (isNight || !Number.isFinite(hour)) return 0.94;
  // Warm subtle golden-hour lift around 15:30–18:00 and 06:00–08:00
  const duskWarm = Math.max(0, 1 - Math.abs(hour - 16.5) / 1.8);
  const dawnWarm = Math.max(0, 1 - Math.abs(hour - 7.0) / 1.5);
  return +(1.08 + 0.04 * Math.max(duskWarm, dawnWarm)).toFixed(3);
}

export function computeShadowConfig(qaMode, mobile, swiftLow = false) {
  const compact = !!(qaMode || mobile);
  return {
    mapSize: swiftLow ? 512 : compact ? 1024 : 2048,
    frustumHalf: swiftLow ? 42 : compact ? 48 : 58,
    near: 15,
    far: 520,
    bias: -0.00035,
    normalBias: 0.045,
    radius: 2.2,
  };
}

export function classifyScenePBR(scene, renderer, THREE) {
  let standardCount = 0;
  let toonCount = 0;
  let outlineCount = 0;
  const skinnedRoots = new Set();

  if (typeof scene?.traverse === 'function') {
    const sceneVisible = scene.visible !== false;
    scene.traverse((obj) => {
      if (!obj || typeof obj !== 'object') return;
      if (obj.userData?.inkOutline === true) outlineCount++;
      if (sceneVisible && obj.isSkinnedMesh && obj.visible) {
        let effectivelyVisible = true;
        const visitedVis = new Set([obj]);
        let cur = obj.parent;
        while (cur && cur !== scene) {
          if (visitedVis.has(cur)) break;
          visitedVis.add(cur);
          if (cur.visible === false) {
            effectivelyVisible = false;
            break;
          }
          cur = cur.parent;
        }
        if (effectivelyVisible) {
          let root = obj;
          const visitedRoot = new Set([obj]);
          while (root.parent && root.parent !== scene) {
            if (visitedRoot.has(root.parent)) break;
            if ((typeof root.name === 'string' && root.name.startsWith('wild-')) || root.userData?.wildAvatarRoot) {
              break;
            }
            root = root.parent;
            visitedRoot.add(root);
          }
          skinnedRoots.add(root);
        }
      }
      const mats = Array.isArray(obj.material) ? obj.material : obj.material ? [obj.material] : [];
      for (const m of mats) {
        if (!m || typeof m !== 'object') continue;
        if (m.isMeshToonMaterial) toonCount++;
        else if (m.isMeshStandardMaterial || m.isMeshPhysicalMaterial) standardCount++;
      }
    });
  }

  const tmMap = new Map();
  if (THREE && typeof THREE === 'object') {
    const entries = [
      ['NoToneMapping', 'None'],
      ['LinearToneMapping', 'Linear'],
      ['ReinhardToneMapping', 'Reinhard'],
      ['CineonToneMapping', 'Cineon'],
      ['ACESFilmicToneMapping', 'ACESFilmic'],
    ];
    for (const [key, label] of entries) {
      if (Object.hasOwn(THREE, key) && Number.isFinite(THREE[key])) {
        tmMap.set(THREE[key], label);
      }
    }
  }
  const tmVal = renderer?.toneMapping;
  const toneMapping = Number.isFinite(tmVal) && tmMap.has(tmVal) ? tmMap.get(tmVal) : 'Unknown';
  const hasEnv = !!scene?.environment;

  return {
    standardCount,
    toonCount,
    outlineCount,
    riggedAvatarRoots: skinnedRoots.size,
    toneMapping,
    pbrRealistic: standardCount > 0 && toonCount === 0 && outlineCount === 0 && toneMapping === 'ACESFilmic' && hasEnv,
    celShaded: toonCount > 0 || outlineCount > 0,
  };
}

function makeSeededRand(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(1664525, s) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function createCobbleMaps(T) {
  const size = 256;
  const bumpCv = document.createElement('canvas');
  bumpCv.width = bumpCv.height = size;
  const bCtx = bumpCv.getContext('2d');
  const roughCv = document.createElement('canvas');
  roughCv.width = roughCv.height = size;
  const rCtx = roughCv.getContext('2d');
  const rnd = makeSeededRand(193805);

  bCtx.fillStyle = '#787878';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#e0e0e0';
  rCtx.fillRect(0, 0, size, size);

  // Subtle packed earth + worn granite street paving tiles
  const rows = 16;
  const rowH = size / rows;
  for (let row = 0; row < rows; row++) {
    const cols = 8;
    const colW = size / cols;
    const offset = (row % 2) * (colW * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * colW + offset;
      const y = row * rowH;
      const shade = 128 + Math.round((rnd() - 0.5) * 44);
      const rough = 212 + Math.round((rnd() - 0.5) * 32);
      bCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
      bCtx.fillRect(x + 1.5, y + 1.5, colW - 3, rowH - 3);
      rCtx.fillStyle = `rgb(${rough},${rough},${rough})`;
      rCtx.fillRect(x + 1.5, y + 1.5, colW - 3, rowH - 3);
    }
  }
  // Fine mineral grain
  for (let i = 0; i < 1800; i++) {
    const x = Math.floor(rnd() * size);
    const y = Math.floor(rnd() * size);
    const v = 90 + Math.floor(rnd() * 90);
    bCtx.fillStyle = `rgba(${v},${v},${v},0.35)`;
    bCtx.fillRect(x, y, 2, 2);
  }

  const bumpMap = new T.CanvasTexture(bumpCv);
  bumpMap.wrapS = bumpMap.wrapT = T.RepeatWrapping;
  bumpMap.repeat.set(95, 38);
  const roughnessMap = new T.CanvasTexture(roughCv);
  roughnessMap.wrapS = roughnessMap.wrapT = T.RepeatWrapping;
  roughnessMap.repeat.set(95, 38);
  return { bumpMap, roughnessMap };
}

function createPlasterBumpMap(T) {
  const size = 256;
  const cv = document.createElement('canvas');
  cv.width = cv.height = size;
  const ctx = cv.getContext('2d');
  const rnd = makeSeededRand(193811);
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 16) {
    ctx.fillStyle = 'rgba(55,55,55,0.28)';
    ctx.fillRect(0, y, size, 1);
  }
  for (let i = 0; i < 2400; i++) {
    const x = Math.floor(rnd() * size);
    const y = Math.floor(rnd() * size);
    const v = 100 + Math.floor(rnd() * 68);
    ctx.fillStyle = `rgba(${v},${v},${v},0.38)`;
    ctx.fillRect(x, y, 2, 2);
  }
  const tex = new T.CanvasTexture(cv);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createGoldenHourPMREM(T, renderer) {
  const w = 512;
  const h = 256;
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const ctx = cv.getContext('2d');

  // Vertical sky-to-horizon-to-ground gradient (1938 Seoul warm golden afternoon)
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0.0, '#365884');
  grad.addColorStop(0.24, '#648ab3');
  grad.addColorStop(0.43, '#d7b07e');
  grad.addColorStop(0.495, '#f6dbab');
  grad.addColorStop(0.515, '#7c6248');
  grad.addColorStop(0.72, '#534131');
  grad.addColorStop(1.0, '#2e241b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Soft golden sun glow disc on western horizon for specular reflections
  const sunX = w * 0.22;
  const sunY = h * 0.44;
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 2, sunX, sunY, 72);
  sunGrad.addColorStop(0.0, 'rgba(255, 248, 224, 0.95)');
  sunGrad.addColorStop(0.28, 'rgba(255, 214, 146, 0.55)');
  sunGrad.addColorStop(1.0, 'rgba(255, 190, 120, 0.0)');
  ctx.fillStyle = sunGrad;
  ctx.fillRect(0, 0, w, h);

  // Opposite sky bounce fill
  const fillGrad = ctx.createRadialGradient(w * 0.76, h * 0.36, 4, w * 0.76, h * 0.36, 95);
  fillGrad.addColorStop(0.0, 'rgba(182, 210, 238, 0.35)');
  fillGrad.addColorStop(1.0, 'rgba(182, 210, 238, 0.0)');
  ctx.fillStyle = fillGrad;
  ctx.fillRect(0, 0, w, h);

  const envTex = new T.CanvasTexture(cv);
  envTex.colorSpace = T.SRGBColorSpace;
  envTex.mapping = T.EquirectangularReflectionMapping;

  const pmrem = new T.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const envRT = pmrem.fromEquirectangular(envTex);
  envTex.dispose();
  pmrem.dispose();
  return envRT;
}

function colorizeRegionalHorizon(T, scene) {
  const dem = scene.getObjectByName('wild-regional-dem');
  if (!dem?.geometry?.attributes?.position) return false;
  const pos = dem.geometry.attributes.position;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
  const span = Math.max(1, maxY - minY);
  const colors = new Float32Array(pos.count * 3);
  const cLow = new T.Color('#7a735e');
  const cMid = new T.Color('#56654c');
  const cPeak = new T.Color('#8f897e');
  const tmp = new T.Color();

  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    const t = Math.max(0, Math.min(1, (y - minY) / span));
    if (t < 0.55) {
      tmp.copy(cLow).lerp(cMid, t / 0.55);
    } else {
      tmp.copy(cMid).lerp(cPeak, (t - 0.55) / 0.45);
    }
    colors[i * 3] = tmp.r;
    colors[i * 3 + 1] = tmp.g;
    colors[i * 3 + 2] = tmp.b;
  }
  dem.geometry.setAttribute('color', new T.BufferAttribute(colors, 3));
  if (dem.material) {
    dem.material.vertexColors = true;
    dem.material.color.setHex(0xffffff);
    dem.material.roughness = 0.97;
    dem.material.metalness = 0.0;
    dem.material.envMapIntensity = 0.25;
    dem.material.needsUpdate = true;
  }
  return true;
}

export function installWildPBR(K) {
  const T = K.T;
  const renderer = K.renderer;
  const scene = K.scene;
  const qs = new URLSearchParams(location.search);

  let glRenderer = '';
  try {
    const gl = renderer.getContext();
    const dbg = gl?.getExtension?.('WEBGL_debug_renderer_info');
    glRenderer = String(gl?.getParameter?.(dbg ? dbg.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
  } catch (_) {}

  const isSwiftShader = /SwiftShader/i.test(glRenderer);
  const qaMode = qs.get('qa') === '1' || isSwiftShader;
  const lowTier = K.tier === 'low' || qs.get('gfx') === 'low';
  const swiftLow = isSwiftShader && lowTier;
  const deferShadowAuto = qaMode || lowTier;
  const shadowsDisabled = qs.get('shadows') === 'off';

  // 1. Filmic tone mapping + sRGB color space + calibrated pixel ratio
  renderer.outputColorSpace = T.SRGBColorSpace;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setPixelRatio(swiftLow ? 0.75 : qaMode ? 1 : Math.min(devicePixelRatio || 1, K.mobile ? 1.5 : 2));

  // 2. Crisp PCFSoftShadowMap with tight texel-snapped player-following frustum
  const shadowCfg = computeShadowConfig(qaMode, K.mobile, swiftLow);
  if (!shadowsDisabled && K.sun) {
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    K.sun.castShadow = true;
    if (K.sun.shadow.map) {
      K.sun.shadow.map.dispose();
      K.sun.shadow.map = null;
    }
    K.sun.shadow.mapSize.set(shadowCfg.mapSize, shadowCfg.mapSize);
    const cam = K.sun.shadow.camera;
    cam.left = -shadowCfg.frustumHalf;
    cam.right = shadowCfg.frustumHalf;
    cam.top = shadowCfg.frustumHalf;
    cam.bottom = -shadowCfg.frustumHalf;
    cam.near = shadowCfg.near;
    cam.far = shadowCfg.far;
    cam.updateProjectionMatrix();
    K.sun.shadow.bias = shadowCfg.bias;
    K.sun.shadow.normalBias = shadowCfg.normalBias;
    K.sun.shadow.radius = shadowCfg.radius;

    const texelSize = (shadowCfg.frustumHalf * 2) / shadowCfg.mapSize;
    K.followShadow = (x, z) => {
      const sx = Math.round(x / texelSize) * texelSize;
      const sz = Math.round(z / texelSize) * texelSize;
      const sy = K.hAt ? K.hAt(sx, sz) : 0;
      K.sun.position.set(
        sx + K.sunDir.x * 240,
        sy + K.sunDir.y * 240,
        sz + K.sunDir.z * 240
      );
      K.sun.target.position.set(sx, sy, sz);
      K.sun.target.updateMatrixWorld();
    };
    if (K.player?.pos) K.followShadow(K.player.pos.x, K.player.pos.z);
  }

  // 3. Procedural warm 1938 golden-hour PMREM environment reflections
  let envRT = null;
  try {
    envRT = createGoldenHourPMREM(T, renderer);
    scene.environment = envRT.texture;
  } catch (e) {
    console.warn('PMREM init fallback:', e);
  }

  // 4. Default starting hour to warm 1938 golden hour (16:15) only if no saved clock & no ?time=
  if (K.clock) {
    const timeParam = qs.get('time');
    if (timeParam) {
      const m = /^(\d{1,2})(?::(\d{2}))?$/.exec(timeParam.trim());
      if (m) K.clock.setTime(Number(m[1]), Number(m[2] || 0));
    } else {
      let hasSavedClock = false;
      try {
        hasSavedClock = !!localStorage.getItem(window.SCHOOL.id + '.worldclock.v1');
      } catch (_) {}
      if (!hasSavedClock) {
        K.clock.setTime(16, 15);
      }
    }
  }

  // 5. Procedural PBR relief maps on ground, infill buildings & regional DEM horizon
  const cobble = createCobbleMaps(T);
  if (K.ground?.material) {
    const gm = K.ground.material;
    gm.bumpMap = cobble.bumpMap;
    gm.bumpScale = 0.14;
    gm.roughnessMap = cobble.roughnessMap;
    gm.roughness = 0.92;
    gm.metalness = 0.02;
    gm.envMapIntensity = 0.35;
    gm.needsUpdate = true;
    K.ground.receiveShadow = true;
  }

  if (qaMode && typeof document !== 'undefined') {
    document.documentElement.classList.add('wild-qa-mode');
  }

  const plasterBump = createPlasterBumpMap(T);
  const bMeshes = Array.isArray(K.buildingMeshes)
    ? K.buildingMeshes
    : K.buildingMeshes
      ? [K.buildingMeshes.walls, K.buildingMeshes.roofs]
      : [];
  for (const mesh of bMeshes) {
    if (!mesh) continue;
    mesh.castShadow = !shadowsDisabled;
    mesh.receiveShadow = !shadowsDisabled;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      if (m?.isMeshStandardMaterial && !m.bumpMap) {
        m.bumpMap = plasterBump;
        m.bumpScale = 0.08;
        m.envMapIntensity = 0.65;
        m.needsUpdate = true;
      }
    }
  }

  colorizeRegionalHorizon(T, scene);

  // 6. Scene-wide PBR calibration + strict zero-toon / zero-outline guarantee
  function tuneMaterial(mat) {
    if (!mat) return mat;
    if (mat.isMeshToonMaterial) {
      return new T.MeshStandardMaterial({
        color: mat.color ? mat.color.clone() : new T.Color(0xcccccc),
        map: mat.map || null,
        roughness: 0.78,
        metalness: 0.05,
        envMapIntensity: 0.7,
      });
    }
    if (mat.isMeshStandardMaterial || mat.isMeshPhysicalMaterial) {
      if (mat.roughness <= 0.25) {
        // Glass / dark-glass specular reflections
        mat.roughness = Math.min(mat.roughness, 0.16);
        mat.metalness = Math.max(mat.metalness, 0.32);
        mat.envMapIntensity = 1.45;
      } else if (mat.metalness >= 0.45) {
        // Bronze mullions, Bosingak bell, iron rails & tram trims
        mat.envMapIntensity = 1.3;
      } else if (mat.envMapIntensity === undefined || mat.envMapIntensity === 1) {
        mat.envMapIntensity = 0.72;
      }
    }
    return mat;
  }

  scene.traverse((obj) => {
    if (obj.userData?.inkOutline === true) {
      obj.visible = false;
      return;
    }
    if (Array.isArray(obj.material)) {
      obj.material = obj.material.map(tuneMaterial);
    } else if (obj.material) {
      obj.material = tuneMaterial(obj.material);
    }
  });

  // 7. Up to 4 warm tungsten corridor PointLights stored on K.wildPBR.corridorLights
  // (Never mutates K.wildAtmosphere.lighting.fixtures or activeLightBudget!)
  const corridorLights = [];
  const placement = K.D?.wildPlacement || {};
  const bMap = new Map((K.D?.b || []).map((b) => [b.id, b.c]));
  const lampSites = [
    placement.umigwan ? [placement.umigwan[0], placement.umigwan[1] - 15.5, 4.6] : null,
    placement.hwasin ? [placement.hwasin[0], placement.hwasin[1] - 20, 5.2] : null,
    bMap.get('bosingak') ? [bMap.get('bosingak')[0], bMap.get('bosingak')[1] - 9, 4.4] : null,
    bMap.get('danseongsa') ? [bMap.get('danseongsa')[0], bMap.get('danseongsa')[1] - 17, 4.8] : null,
  ].filter(Boolean);

  const activeLampBudget = swiftLow
    ? 0
    : qaMode || K.mobile
      ? Math.min(2, lampSites.length)
      : Math.min(4, lampSites.length);
  for (let i = 0; i < activeLampBudget; i++) {
    const [lx, lz, ly] = lampSites[i];
    const pt = new T.PointLight(0xffb562, 0, 24, 1.65);
    pt.position.set(lx, (K.hAt ? K.hAt(lx, lz) : 0) + ly, lz);
    pt.name = 'wild-pbr-corridor-lamp';
    scene.add(pt);
    corridorLights.push(pt);
  }

  // Under qaMode or lowTier (?gfx=low / SwiftShader), avoid re-rendering the entire shadow map
  // on idle frames while keeping 100% genuine PCFSoftShadowMap updates on boot, >2.5m movement,
  // time-of-day changes, avatar changes, and window.__GAME_QA__.renderNow().
  let lastShadowX = Infinity;
  let lastShadowZ = Infinity;
  let lastShadowHour = -1;
  if (deferShadowAuto && !shadowsDisabled && K.sun) {
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
  }

  // 8. Periodic SkinnedMesh PBR + castShadow pass for Quaternius avatars + post-clock exposure & haze
  let avatarScanTimer = 0.6;
  const goldenFogColor = new T.Color('#d8be9a');
  const tunedAvatarMats = new WeakSet();

  function tuneAvatars() {
    const pPos = K.player?.pos;
    const wp = new T.Vector3();
    let anyChanged = false;
    scene.traverse((obj) => {
      if (!obj.isSkinnedMesh) return;
      obj.getWorldPosition(wp);
      const nearPlayer = pPos ? wp.distanceTo(pPos) < 34 : true;
      const shouldCast = !shadowsDisabled && nearPlayer;
      if (obj.castShadow !== shouldCast) {
        obj.castShadow = shouldCast;
        anyChanged = true;
      }
      obj.receiveShadow = true;
      const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const m of mats) {
        if (!m || !m.isMeshStandardMaterial || tunedAvatarMats.has(m)) continue;
        m.roughness = Math.max(m.roughness ?? 0.72, 0.62);
        m.metalness = Math.min(m.metalness ?? 0.0, 0.14);
        m.envMapIntensity = 0.65;
        m.needsUpdate = true;
        tunedAvatarMats.add(m);
      }
    });
    if (anyChanged && deferShadowAuto && !shadowsDisabled) renderer.shadowMap.needsUpdate = true;
  }

  let userExposureScale = 1.0;
  let userQuality = 'high';
  let userShadows = true;

  function applyGraphicsSettings(cfg = {}) {
    if (!cfg || typeof cfg !== 'object') return false;
    if (typeof cfg.quality === 'string' && (cfg.quality === 'ultra' || cfg.quality === 'high' || cfg.quality === 'balanced')) {
      userQuality = cfg.quality;
      const maxDpr = swiftLow ? 0.75 : isSwiftShader || qaMode ? 1 : userQuality === 'ultra' ? 2 : userQuality === 'high' ? 1.5 : 1;
      const dpr = typeof window !== 'undefined' && Number.isFinite(window.devicePixelRatio) ? window.devicePixelRatio : 1;
      const targetDpr = Math.min(dpr, maxDpr);
      renderer.setPixelRatio?.(targetDpr);
    }
    if (typeof cfg.exposure === 'number' && Number.isFinite(cfg.exposure)) {
      const clamped = Math.max(0.8, Math.min(1.45, cfg.exposure));
      userExposureScale = clamped / 1.08;
      renderer.toneMappingExposure = clamped;
    }
    if (typeof cfg.shadows === 'boolean') {
      userShadows = cfg.shadows;
      const enableShadows = userShadows && !shadowsDisabled;
      if (K.sun) K.sun.castShadow = enableShadows;
      if (renderer.shadowMap) {
        renderer.shadowMap.enabled = enableShadows;
        if (enableShadows) renderer.shadowMap.needsUpdate = true;
      }
    }
    markShadowDirty();
    return true;
  }

  // Apply persisted settings if wildSave already loaded them
  if (K.wildSave?.state?.settings) {
    applyGraphicsSettings(K.wildSave.state.settings);
  }

  let wasInside = false;
  const savedAmbientIntensity = scene.children.find((c) => c.isAmbientLight)?.intensity ?? 0.35;

  K.onFrame((dt) => {
    const h = K.clock?.hour ?? 16.25;
    const isNight = !!K.clock?.night;
    const px = K.player?.pos?.x || 0;
    const pz = K.player?.pos?.z || 0;

    if (K.inside) {
      wasInside = true;
      renderer.toneMappingExposure = +((K.wildInteriors?.activeExposure ?? 1.08) * userExposureScale).toFixed(3);
      if (scene.background?.setHex) {
        scene.background.setHex(K.wildInteriors?.activeBgColor ?? 0x18110c);
      }
      if (scene.fog) {
        scene.fog.near = 28;
        scene.fog.far = 96;
        if (scene.fog.color?.setHex) {
          scene.fog.color.setHex(K.wildInteriors?.activeFogColor ?? 0x241912);
        }
      }
      if (K.sun) K.sun.intensity = 0.32;
      if (K.hemi) K.hemi.intensity = 0.72;
      for (const child of scene.children) {
        if (child.isAmbientLight) child.intensity = 0.42;
      }
      for (const pt of corridorLights) pt.intensity = 0;

      avatarScanTimer += dt;
      if (avatarScanTimer >= 0.4) {
        avatarScanTimer = 0;
        tuneAvatars();
      }
      return;
    }

    if (wasInside) {
      wasInside = false;
      for (const child of scene.children) {
        if (child.isAmbientLight) child.intensity = savedAmbientIntensity;
      }
      if (K.clock?.setTime) {
        const hh = Math.floor(h);
        const mm = Math.floor((h - hh) * 60);
        K.clock.setTime(hh, mm);
      }
    }

    // Override campus-clock exposure with calibrated filmic exposure scaled by user slider
    renderer.toneMappingExposure = +(computeExposure(h, isNight) * userExposureScale).toFixed(3);

    // Calibrated warm atmospheric distance haze
    if (scene.fog) {
      const qualMul = userQuality === 'ultra' ? 1.15 : userQuality === 'balanced' ? 0.82 : 1.0;
      scene.fog.near = 175 * qualMul;
      scene.fog.far = (K.mobile ? 950 : 1450) * qualMul;
      if (!isNight && h >= 15.2 && h <= 18.2 && scene.fog.color) {
        const w = Math.max(0, 1 - Math.abs(h - 16.5) / 1.6);
        scene.fog.color.lerp(goldenFogColor, Math.min(0.18, dt * 0.75 * w));
      }
    }

    // Reposition pooled corridor lights to nearest landmarks when budget < total sites
    if (corridorLights.length < lampSites.length) {
      const sorted = lampSites
        .map((s) => ({ s, d: Math.hypot(s[0] - px, s[1] - pz) }))
        .sort((a, b) => a.d - b.d);
      for (let i = 0; i < corridorLights.length; i++) {
        const [lx, lz, ly] = sorted[i].s;
        corridorLights[i].position.set(lx, (K.hAt ? K.hAt(lx, lz) : 0) + ly, lz);
      }
    }

    // Modulate warm tungsten corridor lanterns (soft amber at golden hour, rich noir glow at night;
    // keep daytime intensity 0 on lowTier to eliminate daytime fragment shader cost under SwiftShader)
    const lampIntensity = swiftLow
      ? 0.0
      : isNight
        ? 24.0
        : h >= 17.2 || h < 6.5
          ? 18.0
          : !lowTier && h >= 15.5
            ? 7.5
            : 0.0;
    for (const pt of corridorLights) pt.intensity = lampIntensity;

    // Smart shadow refresh under qaMode / lowTier (boot, >2.5m movement, time change, avatar dress, or renderNow)
    if (deferShadowAuto && !shadowsDisabled && userShadows && K.sun) {
      if (
        Math.hypot(px - lastShadowX, pz - lastShadowZ) > 2.5 ||
        Math.abs(h - lastShadowHour) > 0.05
      ) {
        lastShadowX = px;
        lastShadowZ = pz;
        lastShadowHour = h;
        renderer.shadowMap.needsUpdate = true;
      }
    }

    avatarScanTimer += dt;
    if (avatarScanTimer >= 0.6) {
      avatarScanTimer = 0;
      tuneAvatars();
    }
  });

  // 9. Under software SwiftShader only, enforce Max-1-Frame-In-Flight via WebGL2 gl.fenceSync.
  // Hardware GPUs remain 100% untouched. Under SwiftShader, K.frameHooks (player.js input, physics,
  // HUD) keep stepping on every rAF (zero post-release drift) while GPU queue backlog stays <= 1 frame.
  if (isSwiftShader) {
    const gl = renderer.getContext();
    if (typeof gl?.fenceSync === 'function' && typeof gl?.getSyncParameter === 'function') {
      const origRender = renderer.render.bind(renderer);
      let inFlightFence = null;
      let fenceSince = 0;
      let cooldownUntil = 0;
      renderer.render = function swiftShaderFencedRender(s, c) {
        const force = !!renderer._wildForceRender;
        const isMainPass = s === scene && c === K.camera;
        const now = performance.now();
        if (isMainPass && !force) {
          if (inFlightFence) {
            gl.flush();
            const status = gl.getSyncParameter(inFlightFence, gl.SYNC_STATUS);
            if (status === gl.UNSIGNALED && now - fenceSince < 12000) {
              return;
            }
            gl.deleteSync(inFlightFence);
            inFlightFence = null;
            cooldownUntil = now + (swiftLow ? 250 : 120);
            return;
          }
          if (now < cooldownUntil) {
            return;
          }
        }
        if (isMainPass && force && inFlightFence) {
          gl.deleteSync(inFlightFence);
          inFlightFence = null;
        }
        origRender(s, c);
        if (isMainPass) {
          inFlightFence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
          fenceSince = performance.now();
          gl.flush();
        }
      };
    }
  }

  function markShadowDirty() {
    lastShadowX = Infinity;
    lastShadowZ = Infinity;
    if (renderer.shadowMap?.enabled) renderer.shadowMap.needsUpdate = true;
    tuneAvatars();
  }

  K.wildPBR = {
    active: true,
    toneMapping: 'ACESFilmic',
    shadowMapSize: shadowCfg.mapSize,
    pmremActive: !!scene.environment,
    corridorLights,
    qaMode,
    markShadowDirty,
    applyGraphicsSettings,
    get quality() {
      return userQuality;
    },
    get shadowsEnabled() {
      return userShadows && !shadowsDisabled;
    },
    _envRT: envRT,
  };
  return K.wildPBR;
}
