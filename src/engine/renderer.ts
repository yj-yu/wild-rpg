import * as THREE from 'three';

export interface RendererContext {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  rendererLabel: string;
  isSwiftShader: boolean;
  updateSunFollow: (targetX: number, targetZ: number) => void;
  resize: (width: number, height: number) => void;
}

export function detectSwiftShader(gl: WebGLRenderingContext | WebGL2RenderingContext): {
  isSwiftShader: boolean;
  rendererLabel: string;
} {
  let rendererLabel = 'WebGL2';
  try {
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const raw = gl.getParameter(ext.UNMASKED_RENDERER_WEBGL);
      if (typeof raw === 'string' && raw.length > 0) {
        rendererLabel = raw;
      }
    }
  } catch {
    // Ignore restricted WebGL debug extension
  }
  const qaParam =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('qa') === '1';
  const isSwiftShader = qaParam || /swiftshader/i.test(rendererLabel);
  return { isSwiftShader, rendererLabel };
}

/**
 * Generates a vibrant 1930s golden-hour comic sky dome texture with bold retro clouds & sun glow.
 */
function createGoldenHourSkyTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Rich 1938 golden-hour anime/comic sky gradient
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0.0, '#2a5699');
  grad.addColorStop(0.28, '#4f85c4');
  grad.addColorStop(0.52, '#f0a663');
  grad.addColorStop(0.68, '#ffcf78');
  grad.addColorStop(0.8, '#ffe7a6');
  grad.addColorStop(1.0, '#c88c5d');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle retro comic halftone band near zenith
  ctx.fillStyle = 'rgba(20, 28, 56, 0.10)';
  for (let y = 14; y < 140; y += 14) {
    const r = Math.max(1, (140 - y) * 0.025);
    for (let x = (y % 28 === 0 ? 0 : 7); x < canvas.width; x += 14) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Stylized warm sun disc + concentric comic aura rings
  const sunX = 240;
  const sunY = 278;
  const aura = ctx.createRadialGradient(sunX, sunY, 18, sunX, sunY, 150);
  aura.addColorStop(0, 'rgba(255, 250, 220, 0.95)');
  aura.addColorStop(0.32, 'rgba(255, 224, 130, 0.55)');
  aura.addColorStop(1, 'rgba(255, 190, 90, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 150, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff9df';
  ctx.beginPath();
  ctx.arc(sunX, sunY, 34, 0, Math.PI * 2);
  ctx.fill();

  // Stylized graphic clouds with crisp dark ink bottom contour
  const drawComicCloud = (cx: number, cy: number, scale: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(scale, scale);

    // Shadow puff
    ctx.fillStyle = '#e8a272';
    ctx.beginPath();
    ctx.arc(-44, 8, 22, 0, Math.PI * 2);
    ctx.arc(0, 4, 30, 0, Math.PI * 2);
    ctx.arc(46, 9, 24, 0, Math.PI * 2);
    ctx.fill();

    // Bright cream puff
    ctx.fillStyle = '#fff5dd';
    ctx.beginPath();
    ctx.arc(-44, 0, 22, 0, Math.PI * 2);
    ctx.arc(-14, -12, 28, 0, Math.PI * 2);
    ctx.arc(20, -8, 26, 0, Math.PI * 2);
    ctx.arc(48, 2, 20, 0, Math.PI * 2);
    ctx.fill();

    // Crisp flat base line
    ctx.fillStyle = '#fff5dd';
    ctx.fillRect(-56, 2, 112, 12);
    ctx.restore();
  };

  drawComicCloud(120, 175, 1.0);
  drawComicCloud(420, 155, 1.25);
  drawComicCloud(690, 190, 1.1);
  drawComicCloud(910, 160, 0.95);
  drawComicCloud(555, 235, 0.72);
  drawComicCloud(830, 240, 0.68);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.mapping = THREE.EquirectangularReflectionMapping;
  tex.needsUpdate = true;
  return tex;
}

let sharedBlobShadowTexture: THREE.CanvasTexture | null = null;

export function createBlobShadow(radius = 0.72, opacity = 0.42): THREE.Mesh {
  if (!sharedBlobShadowTexture) {
    const c = document.createElement('canvas');
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    const g = ctx.createRadialGradient(64, 64, 8, 64, 64, 58);
    g.addColorStop(0, 'rgba(18, 16, 22, 0.9)');
    g.addColorStop(0.6, 'rgba(18, 16, 22, 0.48)');
    g.addColorStop(1, 'rgba(18, 16, 22, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 128, 128);
    sharedBlobShadowTexture = new THREE.CanvasTexture(c);
    sharedBlobShadowTexture.needsUpdate = true;
  }

  const geo = new THREE.PlaneGeometry(radius * 2, radius * 2);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshBasicMaterial({
    map: sharedBlobShadowTexture,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 0.03;
  mesh.renderOrder = 1;
  mesh.userData.skipComicRestyle = true;
  return mesh;
}

export function createGameRenderer(container: HTMLElement): RendererContext {
  const qaMode =
    typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('qa') === '1';

  const renderer = new THREE.WebGLRenderer({
    antialias: !qaMode,
    powerPreference: 'high-performance',
    preserveDrawingBuffer: false,
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const { isSwiftShader, rendererLabel } = detectSwiftShader(renderer.getContext());
  const maxDpr = isSwiftShader ? 1 : Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(maxDpr);
  renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
  if (isSwiftShader) {
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.needsUpdate = true;
  }

  renderer.domElement.dataset.testid = 'game-canvas';
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'none';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf4c283);
  scene.fog = new THREE.FogExp2(0xf2c994, 0.0028);

  // Comic Sky Dome
  const skyGeo = new THREE.SphereGeometry(290, 24, 16);
  const skyMat = new THREE.MeshBasicMaterial({
    map: createGoldenHourSkyTexture(),
    side: THREE.BackSide,
    fog: false,
    depthWrite: false,
  });
  const skyDome = new THREE.Mesh(skyGeo, skyMat);
  skyDome.name = 'jongno-comic-sky';
  skyDome.userData.skipComicRestyle = true;
  scene.add(skyDome);

  // Bright comic sky / warm terracotta bounce hemisphere light
  const hemiLight = new THREE.HemisphereLight(0xfff1d6, 0x8a6c5a, 1.18);
  scene.add(hemiLight);

  // Vibrant 1938 golden-hour directional key light
  const sunLight = new THREE.DirectionalLight(0xfff4da, 2.35);
  sunLight.position.set(-46, 62, 34);
  sunLight.castShadow = true;
  const shadowSize = isSwiftShader ? 512 : 1024;
  sunLight.shadow.mapSize.set(shadowSize, shadowSize);
  sunLight.shadow.camera.near = 10;
  sunLight.shadow.camera.far = 180;
  const extent = 46;
  sunLight.shadow.camera.left = -extent;
  sunLight.shadow.camera.right = extent;
  sunLight.shadow.camera.top = extent;
  sunLight.shadow.camera.bottom = -extent;
  sunLight.shadow.bias = -0.0006;
  scene.add(sunLight);
  scene.add(sunLight.target);

  // Warm accent fill light so shadowed comic faces stay vivid
  const fillLight = new THREE.DirectionalLight(0xffc082, 0.58);
  fillLight.position.set(42, 24, -30);
  scene.add(fillLight);

  const updateSunFollow = (targetX: number, targetZ: number) => {
    sunLight.target.position.set(targetX, 0, targetZ);
    sunLight.position.set(targetX - 42, 58, targetZ + 32);
    skyDome.position.set(targetX, 0, targetZ);
  };

  const resize = (width: number, height: number) => {
    const safeW = Math.max(1, width);
    const safeH = Math.max(1, height);
    const dpr = isSwiftShader ? 1 : Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(safeW, safeH, false);
  };

  return {
    renderer,
    scene,
    sunLight,
    hemiLight,
    rendererLabel,
    isSwiftShader,
    updateSunFollow,
    resize,
  };
}
