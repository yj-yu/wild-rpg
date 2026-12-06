import * as THREE from 'three';
import { buildUmigwan1938, type GeometryPart } from '../../graphics/umigwan1938.mjs';
import { buildHwashinComplex } from '../../graphics/hwashin.mjs';
import { buildDanseongsa1938 } from '../../graphics/danseongsa1938.mjs';
import { bosingakParts } from '../../graphics/bosingak.mjs';
import { buildTram381 } from '../../graphics/tram381.mjs';
import { buildTapgolPavilion } from '../../graphics/tapgol-pavilion.mjs';
import { COMIC_PALETTE } from '../config/constants';
import { addComicOutline, applyComicStyleToGroup, createToonMaterial } from '../engine/celMaterials';

const MATERIAL_STYLES: Record<
  string,
  { color: number; emissive?: number; emissiveIntensity?: number; outline?: boolean; thickness?: number }
> = {
  'period-brick': { color: COMIC_PALETTE.brick, outline: true, thickness: 0.055 },
  'cream-plaster': { color: COMIC_PALETTE.creamPlaster, outline: true, thickness: 0.055 },
  'cream-trim': { color: COMIC_PALETTE.creamTrim, outline: false },
  stone: { color: COMIC_PALETTE.stone, outline: true, thickness: 0.045 },
  roof: { color: COMIC_PALETTE.roof, outline: true, thickness: 0.055 },
  wood: { color: COMIC_PALETTE.wood, outline: true, thickness: 0.035 },
  'dark-glass': { color: COMIC_PALETTE.darkGlass, emissive: 0x3b6380, emissiveIntensity: 0.22, outline: false },
  glass: { color: 0x7bc6e6, emissive: 0x3f7fa3, emissiveIntensity: 0.25, outline: false },
  bronze: { color: COMIC_PALETTE.bronze, outline: false },
  iron: { color: COMIC_PALETTE.iron, outline: true, thickness: 0.03 },
  'tram-green': { color: COMIC_PALETTE.tramGreen, outline: true, thickness: 0.042 },
  cream: { color: COMIC_PALETTE.tramCream, outline: false },
  lamp: { color: COMIC_PALETTE.lampGlow, emissive: 0xffc84d, emissiveIntensity: 0.9, outline: false },
};

const sharedBoxGeo = new THREE.BoxGeometry(1, 1, 1);
const sharedCylGeo = new THREE.CylinderGeometry(1, 1, 1, 10);
const sharedToonCache = new Map<string, THREE.MeshToonMaterial>();

function getPartMaterial(key: string): THREE.MeshToonMaterial {
  const cached = sharedToonCache.get(key);
  if (cached) return cached;
  const spec = MATERIAL_STYLES[key] ?? { color: 0xd8cbb8 };
  const mat = createToonMaterial({
    color: spec.color,
    emissive: spec.emissive ?? 0x000000,
    emissiveIntensity: spec.emissiveIntensity ?? 1.0,
    rimStrength: key === 'tram-green' || key === 'period-brick' ? 0.42 : 0.28,
  });
  sharedToonCache.set(key, mat);
  return mat;
}

/**
 * Converts pure part descriptors (from graphics/*.mjs) into cel-shaded InstancedMeshes
 * with bold inverted-hull comic ink outlines on primary silhouette batches.
 */
export function buildComicPartGroup(
  id: string,
  parts: GeometryPart[],
  options: { outlineAllMajor?: boolean; outlineScale?: number } = {},
): THREE.Group {
  const group = new THREE.Group();
  group.name = id;

  const boxBuckets = new Map<string, GeometryPart[]>();
  const cylBuckets = new Map<string, GeometryPart[]>();

  for (const p of parts) {
    const bucketMap = p.shape === 'cylinder' ? cylBuckets : boxBuckets;
    const list = bucketMap.get(p.material) ?? [];
    list.push(p);
    bucketMap.set(p.material, list);
  }

  const dummy = new THREE.Object3D();
  const outlineScale = options.outlineScale ?? 1.0;

  for (const [matKey, list] of boxBuckets) {
    const mat = getPartMaterial(matKey);
    const mesh = new THREE.InstancedMesh(sharedBoxGeo, mat, list.length);
    mesh.name = `${id}_box_${matKey}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      dummy.position.set(p.center[0], p.center[1], p.center[2]);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(p.size[0], p.size[1], p.size[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();

    const style = MATERIAL_STYLES[matKey];
    if (style?.outline || options.outlineAllMajor) {
      addComicOutline(mesh, { thickness: (style?.thickness ?? 0.04) * outlineScale });
    }
    group.add(mesh);
  }

  for (const [matKey, list] of cylBuckets) {
    const mat = getPartMaterial(matKey);
    const mesh = new THREE.InstancedMesh(sharedCylGeo, mat, list.length);
    mesh.name = `${id}_cyl_${matKey}`;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      const r = p.radius ?? p.size[0] * 0.5;
      const len = p.length ?? p.size[1];
      dummy.position.set(p.center[0], p.center[1], p.center[2]);
      if (p.axis === 'x') dummy.rotation.set(0, 0, Math.PI / 2);
      else if (p.axis === 'z') dummy.rotation.set(Math.PI / 2, 0, 0);
      else dummy.rotation.set(0, 0, 0);
      dummy.scale.set(r, len, r);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingBox();
    mesh.computeBoundingSphere();

    const style = MATERIAL_STYLES[matKey];
    if (style?.outline) {
      addComicOutline(mesh, { thickness: (style.thickness ?? 0.032) * outlineScale });
    }
    group.add(mesh);
  }

  return group;
}

/**
 * Generates crisp retro 1938 Korean comic signboards & vertical banners via CanvasTexture.
 */
export function createComicSignboard(
  text: string,
  subtext: string,
  width: number,
  height: number,
  options: {
    bg?: string;
    border?: string;
    textColor?: string;
    subColor?: string;
    vertical?: boolean;
  } = {},
): THREE.Mesh {
  const vertical = options.vertical ?? false;
  const cw = vertical ? 192 : 512;
  const ch = vertical ? 512 : 160;
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d')!;

  const bg = options.bg ?? '#c92a2a';
  const border = options.border ?? '#141418';
  const textColor = options.textColor ?? '#ffe678';
  const subColor = options.subColor ?? '#fff8e1';

  // Background fill + subtle comic stripes
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, cw, ch);

  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  for (let i = -ch; i < cw + ch; i += 28) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 12, 0);
    ctx.lineTo(i - ch + 12, ch);
    ctx.lineTo(i - ch, ch);
    ctx.closePath();
    ctx.fill();
  }

  // Heavy double retro border
  ctx.strokeStyle = border;
  ctx.lineWidth = 14;
  ctx.strokeRect(7, 7, cw - 14, ch - 14);
  ctx.strokeStyle = textColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(18, 18, cw - 36, ch - 36);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  if (vertical) {
    const chars = Array.from(text);
    const step = (ch - 120) / Math.max(1, chars.length);
    ctx.font = '900 72px "Noto Sans CJK KR", "Malgun Gothic", sans-serif';
    chars.forEach((chStr, idx) => {
      const y = 76 + idx * step + step * 0.35;
      ctx.lineWidth = 10;
      ctx.strokeStyle = '#141418';
      ctx.strokeText(chStr, cw / 2, y);
      ctx.fillStyle = textColor;
      ctx.fillText(chStr, cw / 2, y);
    });
    if (subtext) {
      ctx.font = '800 24px "Noto Sans CJK KR", sans-serif';
      ctx.fillStyle = subColor;
      ctx.fillText(subtext, cw / 2, ch - 38);
    }
  } else {
    let mainFontSize = 70;
    ctx.font = `900 ${mainFontSize}px "Noto Sans CJK KR", "Malgun Gothic", sans-serif`;
    const maxW = cw - 68;
    const measured = ctx.measureText(text).width;
    if (measured > maxW && measured > 0) {
      mainFontSize = Math.max(30, Math.floor(mainFontSize * (maxW / measured)));
      ctx.font = `900 ${mainFontSize}px "Noto Sans CJK KR", "Malgun Gothic", sans-serif`;
    }
    const mainY = subtext ? ch * 0.44 : ch * 0.52;
    ctx.lineWidth = Math.max(6, Math.round(mainFontSize * 0.16));
    ctx.strokeStyle = '#141418';
    ctx.strokeText(text, cw / 2, mainY);
    ctx.fillStyle = textColor;
    ctx.fillText(text, cw / 2, mainY);

    if (subtext) {
      ctx.font = '800 26px "Noto Sans CJK KR", sans-serif';
      ctx.lineWidth = 5;
      ctx.strokeStyle = '#141418';
      ctx.strokeText(subtext, cw / 2, ch * 0.8);
      ctx.fillStyle = subColor;
      ctx.fillText(subtext, cw / 2, ch * 0.8);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, height, 0.24), mat);
  mesh.castShadow = true;
  mesh.userData.skipComicRestyle = true;
  addComicOutline(mesh, { thickness: 0.045 });
  return mesh;
}

/**
 * Generates a vibrant retro 1938 comic movie poster texture for Umigwan & Danseongsa frames.
 */
function createRetroPosterMesh(title: string, accent: string, w: number, h: number): THREE.Mesh {
  const c = document.createElement('canvas');
  c.width = 192;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#fff5dc';
  ctx.fillRect(0, 0, 192, 256);
  ctx.fillStyle = accent;
  ctx.fillRect(12, 12, 168, 160);
  // Stylized starburst silhouette
  ctx.fillStyle = '#ffe066';
  ctx.beginPath();
  ctx.arc(96, 92, 54, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#141418';
  ctx.beginPath();
  ctx.arc(96, 84, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(70, 108, 52, 48);

  ctx.strokeStyle = '#141418';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 184, 248);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#141418';
  ctx.font = '900 32px "Noto Sans CJK KR", sans-serif';
  ctx.fillText(title, 96, 212);
  ctx.font = '700 18px "Noto Sans CJK KR", sans-serif';
  ctx.fillStyle = '#c92a2a';
  ctx.fillText('절찬 상영중!', 96, 238);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.userData.skipComicRestyle = true;
  return mesh;
}

export function createComicUmigwan(): THREE.Group {
  const model = buildUmigwan1938();
  const group = buildComicPartGroup(model.id, model.parts);

  // Iconic bold marquee signboard on the front (-Z in model local space)
  const mainSign = createComicSignboard('우미관', '優美館 · 1938 종로 명소', 10.6, 2.35, {
    bg: '#b92424',
    textColor: '#ffe46b',
  });
  mainSign.position.set(0, 5.55, -15.35);
  mainSign.rotation.y = Math.PI;
  group.add(mainSign);

  // Rooftop bold crest banner
  const roofSign = createComicSignboard('종로 주먹의 성지 우미관', '대극장 특선 상영', 13.5, 2.1, {
    bg: '#1c2a3a',
    textColor: '#ffd447',
  });
  roofSign.position.set(0, 11.4, -14.1);
  roofSign.rotation.y = Math.PI;
  group.add(roofSign);

  // Colorful retro movie posters over Umigwan's poster boxes
  const posterL = createRetroPosterMesh('종로협객', '#d9483b', 1.56, 2.24);
  posterL.position.set(-8.8, 2.3, -14.42);
  posterL.rotation.y = Math.PI;
  group.add(posterL);

  const posterR = createRetroPosterMesh('사딸라!', '#2c7a5b', 1.56, 2.24);
  posterR.position.set(8.8, 2.3, -14.42);
  posterR.rotation.y = Math.PI;
  group.add(posterR);

  return group;
}

export function createComicHwashin(): THREE.Group {
  const model = buildHwashinComplex();
  const group = buildComicPartGroup(model.id, model.parts);

  // Grand Hwashin front signboard (+Z in model local space)
  const mainSign = createComicSignboard('화신백화점', 'HWASHIN · 종로 최고 6층', 11.5, 2.5, {
    bg: '#1f3b5c',
    textColor: '#ffe27a',
  });
  mainSign.position.set(0, 4.75, 6.95);
  group.add(mainSign);

  // Vertical festive parody banners flanking entrance
  const leftBanner = createComicSignboard('사딸라', '대특가', 1.8, 6.2, {
    bg: '#d92b2b',
    textColor: '#ffea75',
    vertical: true,
  });
  leftBanner.position.set(-8.2, 11.5, 6.95);
  group.add(leftBanner);

  const rightBanner = createComicSignboard('화신개점', '종로1번', 1.8, 6.2, {
    bg: '#e67e22',
    textColor: '#fff8dc',
    vertical: true,
  });
  rightBanner.position.set(8.2, 11.5, 6.95);
  group.add(rightBanner);

  return group;
}

export function createComicDanseongsa(): THREE.Group {
  const model = buildDanseongsa1938();
  const group = buildComicPartGroup(model.id, model.parts);

  const sign = createComicSignboard('단성사', '團成社 · 종로 대극장', 11.4, 2.4, {
    bg: '#2c4a3e',
    textColor: '#ffe066',
  });
  sign.position.set(0, 5.4, -16.4);
  sign.rotation.y = Math.PI;
  group.add(sign);

  return group;
}

export function createComicBosingak(): THREE.Group {
  const data = bosingakParts();
  const group = buildComicPartGroup(data.id, data.parts);

  // Curved hip-and-gable roof matching graphics/bosingak.mjs exact rings
  const roofMat = createToonMaterial({ color: COMIC_PALETTE.roofTile, side: THREE.DoubleSide });
  const rings: Array<[number, number, number]> = [
    [5.9, 4.25, 3.75],
    [5.25, 3.62, 3.94],
    [4.55, 2.75, 4.45],
    [3.75, 1.85, 4.91],
    [3.35, 0.035, 5.65],
  ];
  const v: number[] = [];
  const idx: number[] = [];
  for (const [x, z, y] of rings) {
    v.push(-x, y, -z, x, y, -z, x, y, z, -x, y, z);
  }
  for (let i = 0; i < rings.length - 1; i++) {
    for (let j = 0; j < 4; j++) {
      const a = i * 4 + j;
      const b = i * 4 + ((j + 1) % 4);
      const c = b + 4;
      const d = a + 4;
      idx.push(a, d, b, b, d, c);
    }
  }
  const roofGeo = new THREE.BufferGeometry();
  roofGeo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
  roofGeo.setIndex(idx);
  roofGeo.computeVertexNormals();
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.castShadow = true;
  roof.receiveShadow = true;
  addComicOutline(roof, { thickness: 0.05 });
  group.add(roof);

  // Ridge + bronze bell
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(6.85, 0.24, 0.28), roofMat);
  ridge.position.y = 5.72;
  addComicOutline(ridge, { thickness: 0.035 });
  group.add(ridge);

  const profile = [
    [0.05, 0],
    [0.63, 0],
    [0.69, 0.09],
    [0.53, 0.19],
    [0.46, 0.77],
    [0.39, 1.1],
    [0.26, 1.23],
    [0.07, 1.26],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  const bell = new THREE.Mesh(
    new THREE.LatheGeometry(profile, 24),
    createToonMaterial({ color: COMIC_PALETTE.bronze, rimStrength: 0.5 }),
  );
  bell.position.y = 1.12;
  bell.castShadow = true;
  addComicOutline(bell, { thickness: 0.035 });
  group.add(bell);

  const sign = createComicSignboard('보신각', '普信閣', 4.6, 1.4, {
    bg: '#2c3d52',
    textColor: '#ffe47a',
  });
  sign.position.set(0, 3.6, 3.35);
  group.add(sign);

  return group;
}

export function createComicTapgolPavilion(): THREE.Group {
  const group = buildTapgolPavilion(THREE);
  applyComicStyleToGroup(group, {
    outlineThickness: 0.032,
    rimStrength: 0.36,
    addOutlines: true,
  });
  return group;
}

export function createComicTram381(): THREE.Group {
  const model = buildTram381();
  const group = buildComicPartGroup(model.id, model.parts, { outlineScale: 0.9 });

  // Trolley pole on roof
  const pole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.05, 3.1, 8),
    createToonMaterial({ color: COMIC_PALETTE.iron }),
  );
  pole.position.set(0, 4.25, -0.5);
  pole.rotation.x = -0.52;
  addComicOutline(pole, { thickness: 0.025 });
  group.add(pole);

  // Crisp comic "381 종로" front & back sign plates
  const frontPlate = createComicSignboard('전차 381', '종로대로', 1.9, 0.55, {
    bg: '#1c3b2c',
    textColor: '#ffe46b',
  });
  frontPlate.position.set(0, 2.75, 6.9);
  group.add(frontPlate);

  const backPlate = createComicSignboard('전차 381', '종로대로', 1.9, 0.55, {
    bg: '#1c3b2c',
    textColor: '#ffe46b',
  });
  backPlate.position.set(0, 2.75, -6.9);
  backPlate.rotation.y = Math.PI;
  group.add(backPlate);

  return group;
}

export interface GukbapAlleyBundle {
  group: THREE.Group;
  steamPuffs: THREE.Mesh[];
  lanterns: THREE.Mesh[];
}

/**
 * Atmospheric 1938 종로 국밥 골목: warm timber tavern, steaming cauldron,
 * wooden tables/stools, glowing red paper lanterns, and bold signboard.
 */
export function createComicGukbapAlley(): GukbapAlleyBundle {
  const group = new THREE.Group();
  group.name = 'gukbap-alley';

  const woodMat = createToonMaterial({ color: COMIC_PALETTE.wood });
  const plasterMat = createToonMaterial({ color: 0xf0dfbe });
  const roofMat = createToonMaterial({ color: COMIC_PALETTE.roofTile });
  const ironMat = createToonMaterial({ color: 0x26292e });
  const soupMat = createToonMaterial({ color: 0xffd584, emissive: 0xff9d3b, emissiveIntensity: 0.4 });
  const lanternMat = createToonMaterial({
    color: COMIC_PALETTE.lanternRed,
    emissive: 0xff4b2b,
    emissiveIntensity: 0.72,
  });

  // Main tavern body
  const house = new THREE.Mesh(new THREE.BoxGeometry(14, 5.2, 8.5), plasterMat);
  house.position.set(0, 2.6, 5.5);
  house.castShadow = true;
  house.receiveShadow = true;
  addComicOutline(house, { thickness: 0.055 });
  group.add(house);

  // Sloped tile roof
  const roof = new THREE.Mesh(new THREE.ConeGeometry(10.8, 3.0, 4), roofMat);
  roof.rotation.y = Math.PI / 4;
  roof.scale.set(1.15, 1, 0.75);
  roof.position.set(0, 6.45, 5.5);
  roof.castShadow = true;
  addComicOutline(roof, { thickness: 0.055 });
  group.add(roof);

  // Open timber eaves canopy over outdoor gukbap counter
  const canopy = new THREE.Mesh(new THREE.BoxGeometry(13.8, 0.34, 4.6), woodMat);
  canopy.position.set(0, 3.7, -0.4);
  canopy.rotation.x = 0.14;
  canopy.castShadow = true;
  addComicOutline(canopy, { thickness: 0.04 });
  group.add(canopy);

  for (const x of [-6.2, -2.0, 2.0, 6.2]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 3.6, 8), woodMat);
    post.position.set(x, 1.8, -2.3);
    post.castShadow = true;
    addComicOutline(post, { thickness: 0.03 });
    group.add(post);
  }

  // Steaming iron gukbap cauldron on brick hearth
  const hearth = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.05, 2.1), createToonMaterial({ color: COMIC_PALETTE.brick }));
  hearth.position.set(-3.4, 0.52, -0.3);
  hearth.castShadow = true;
  addComicOutline(hearth, { thickness: 0.035 });
  group.add(hearth);

  const cauldron = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.72, 0.78, 12), ironMat);
  cauldron.position.set(-3.4, 1.25, -0.3);
  cauldron.castShadow = true;
  addComicOutline(cauldron, { thickness: 0.032 });
  group.add(cauldron);

  const broth = new THREE.Mesh(new THREE.CylinderGeometry(0.84, 0.84, 0.08, 12), soupMat);
  broth.position.set(-3.4, 1.63, -0.3);
  group.add(broth);

  // Rising comic steam puffs
  const steamPuffs: THREE.Mesh[] = [];
  const steamMat = createToonMaterial({ color: 0xffffff, transparent: true, opacity: 0.78 });
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.28 + (i % 2) * 0.08, 8, 6), steamMat);
    puff.position.set(-3.4 + (i % 3 - 1) * 0.25, 1.9 + i * 0.45, -0.3);
    puff.userData.phase = i * 0.9;
    puff.userData.skipComicRestyle = true;
    group.add(puff);
    steamPuffs.push(puff);
  }

  // Wooden outdoor tables & stools with gukbap bowls
  const bowlMat = createToonMaterial({ color: 0x3b2d26 });
  for (const tx of [1.2, 4.4]) {
    const tableTop = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 1.25), woodMat);
    tableTop.position.set(tx, 0.86, -0.5);
    tableTop.castShadow = true;
    addComicOutline(tableTop, { thickness: 0.025 });
    group.add(tableTop);

    for (const [lx, lz] of [
      [-0.8, -0.45],
      [0.8, -0.45],
      [-0.8, 0.45],
      [0.8, 0.45],
    ]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.84, 0.12), woodMat);
      leg.position.set(tx + lx, 0.42, -0.5 + lz);
      group.add(leg);
    }

    // Two stools per table
    for (const sz of [-1.25, 0.25]) {
      const stool = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.5, 8), woodMat);
      stool.position.set(tx, 0.25, sz);
      addComicOutline(stool, { thickness: 0.022 });
      group.add(stool);
    }

    // Ceramic gukbap bowl
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.14, 0.16, 10), bowlMat);
    bowl.position.set(tx - 0.3, 1.0, -0.5);
    addComicOutline(bowl, { thickness: 0.018 });
    group.add(bowl);
  }

  // Hanging red comic paper lanterns
  const lanterns: THREE.Mesh[] = [];
  for (const lx of [-5.2, -2.6, 0, 2.6, 5.2]) {
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 8), lanternMat);
    lantern.scale.set(1, 1.35, 1);
    lantern.position.set(lx, 3.05, -2.35);
    addComicOutline(lantern, { thickness: 0.026 });
    group.add(lantern);
    lanterns.push(lantern);
  }

  // Warm tavern point light (within budget)
  const warmLight = new THREE.PointLight(0xff8c42, 6.5, 18, 1.6);
  warmLight.position.set(0, 3.2, -1.8);
  group.add(warmLight);

  // Bold signboards
  const sign = createComicSignboard('종로 국밥집', '한 그릇 먹고 힘내시오!', 8.2, 2.0, {
    bg: '#b83227',
    textColor: '#ffea7a',
  });
  sign.position.set(0, 4.95, -2.15);
  sign.rotation.y = Math.PI;
  group.add(sign);

  return { group, steamPuffs, lanterns };
}

/**
 * Colorful 1938 종로 상권 시장 가판대 (striped comic awnings, cloth bolts, hanging banners).
 */
export function createComicMarketStalls(): { group: THREE.Group; banners: THREE.Mesh[] } {
  const group = new THREE.Group();
  group.name = 'jongno-market-stalls';
  const banners: THREE.Mesh[] = [];

  const woodMat = createToonMaterial({ color: COMIC_PALETTE.woodLight });
  const awningColors = [
    ['#d93829', '#fff4d6'],
    ['#2b5b84', '#fff4d6'],
    ['#e09124', '#fff4d6'],
    ['#2c7a5b', '#fff4d6'],
  ];

  const makeStripedAwning = (c1: string, c2: string): THREE.MeshToonMaterial => {
    const c = document.createElement('canvas');
    c.width = 256;
    c.height = 128;
    const ctx = c.getContext('2d')!;
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 === 0 ? c1 : c2;
      ctx.fillRect(i * 32, 0, 32, 128);
    }
    ctx.strokeStyle = '#141418';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 122);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return createToonMaterial({ map: tex, side: THREE.DoubleSide });
  };

  const stallPositions: Array<[number, number, number]> = [
    [-9.5, 0, -2],
    [-3.2, 0, -2],
    [3.2, 0, -2],
    [9.5, 0, -2],
    [-6.5, 0, 7.5],
    [0, 0, 7.5],
    [6.5, 0, 7.5],
  ];

  stallPositions.forEach(([sx, sy, sz], idx) => {
    const stall = new THREE.Group();
    stall.position.set(sx, sy, sz);
    if (sz > 2) stall.rotation.y = Math.PI;

    // Counter
    const counter = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.0, 1.9), woodMat);
    counter.position.set(0, 0.5, 0);
    counter.castShadow = true;
    counter.receiveShadow = true;
    addComicOutline(counter, { thickness: 0.032 });
    stall.add(counter);

    // 4 posts
    for (const [px, pz] of [
      [-2.05, -0.82],
      [2.05, -0.82],
      [-2.05, 0.82],
      [2.05, 0.82],
    ]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.8, 0.16), woodMat);
      post.position.set(px, 1.4, pz);
      stall.add(post);
    }

    // Striped comic awning
    const [c1, c2] = awningColors[idx % awningColors.length];
    const awning = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.14, 2.8), makeStripedAwning(c1, c2));
    awning.position.set(0, 2.88, -0.15);
    awning.rotation.x = 0.2;
    awning.castShadow = true;
    addComicOutline(awning, { thickness: 0.035 });
    stall.add(awning);

    // Stacked colorful cloth bolts / merchandise on counter
    const clothColors = [0xe84c3d, 0xf1c40f, 0x3498db, 0x2ecc71, 0x9b59b6];
    for (let k = 0; k < 3; k++) {
      const bolt = new THREE.Mesh(
        new THREE.CylinderGeometry(0.2, 0.2, 1.0, 8),
        createToonMaterial({ color: clothColors[(idx + k) % clothColors.length] }),
      );
      bolt.rotation.z = Math.PI / 2;
      bolt.position.set(-1.2 + k * 1.15, 1.22, 0);
      addComicOutline(bolt, { thickness: 0.02 });
      stall.add(bolt);
    }

    group.add(stall);
  });

  // Grand arched market entrance sign facing Jongno Boulevard
  const archLeft = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.4, 0.55), woodMat);
  archLeft.position.set(-5.8, 2.7, -5.8);
  addComicOutline(archLeft, { thickness: 0.04 });
  group.add(archLeft);

  const archRight = new THREE.Mesh(new THREE.BoxGeometry(0.55, 5.4, 0.55), woodMat);
  archRight.position.set(5.8, 2.7, -5.8);
  addComicOutline(archRight, { thickness: 0.04 });
  group.add(archRight);

  const archSign = createComicSignboard('종로 상권 시장', '포목 · 양곡 · 만물상', 12.2, 2.1, {
    bg: '#1c5c46',
    textColor: '#ffe76b',
  });
  archSign.position.set(0, 5.3, -5.8);
  archSign.rotation.y = Math.PI;
  group.add(archSign);

  // Fluttering pennant banners
  const banner1 = createComicSignboard('대박세일', '종로상권', 1.35, 3.6, {
    bg: '#e03131',
    textColor: '#ffe066',
    vertical: true,
  });
  banner1.position.set(-6.8, 3.4, -5.8);
  banner1.rotation.y = Math.PI;
  group.add(banner1);
  banners.push(banner1);

  const banner2 = createComicSignboard('사딸라!', '특선포목', 1.35, 3.6, {
    bg: '#f08c00',
    textColor: '#fff9db',
    vertical: true,
  });
  banner2.position.set(6.8, 3.4, -5.8);
  banner2.rotation.y = Math.PI;
  group.add(banner2);
  banners.push(banner2);

  return { group, banners };
}

/**
 * Stylized 1938 Jongno 2-storey shophouse framing the streets with crisp comic facade texture.
 */
function createShophouseWallTexture(wallHex: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = wallHex;
  ctx.fillRect(0, 0, 256, 256);

  // Horizontal cornice lines
  ctx.fillStyle = '#fff3d6';
  ctx.fillRect(0, 122, 256, 12);
  ctx.fillStyle = '#141418';
  ctx.fillRect(0, 134, 256, 4);

  // Upper 2nd-floor windows with warm glow
  for (const wx of [26, 98, 170]) {
    ctx.fillStyle = '#141418';
    ctx.fillRect(wx - 4, 28, 60, 72);
    ctx.fillStyle = '#ffe599';
    ctx.fillRect(wx, 32, 52, 64);
    ctx.fillStyle = '#335570';
    ctx.fillRect(wx + 4, 36, 44, 28);
    ctx.fillStyle = '#141418';
    ctx.fillRect(wx + 24, 32, 4, 64);
    ctx.fillRect(wx, 62, 52, 4);
  }

  // Ground shopfront timber doors
  for (const dx of [24, 140]) {
    ctx.fillStyle = '#5c3822';
    ctx.fillRect(dx, 152, 92, 100);
    ctx.strokeStyle = '#141418';
    ctx.lineWidth = 4;
    ctx.strokeRect(dx, 152, 92, 100);
    ctx.fillStyle = '#ffd573';
    ctx.fillRect(dx + 10, 164, 72, 44);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const shophouseWallTexCache = new Map<number, THREE.CanvasTexture>();

export function createComicShophouse(
  width: number,
  height: number,
  depth: number,
  wallColor: number,
  roofColor: number,
  signTitle?: string,
): THREE.Group {
  const g = new THREE.Group();
  let wallTex = shophouseWallTexCache.get(wallColor);
  if (!wallTex) {
    wallTex = createShophouseWallTexture(`#${wallColor.toString(16).padStart(6, '0')}`);
    shophouseWallTexCache.set(wallColor, wallTex);
  }
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    createToonMaterial({ map: wallTex, rimStrength: 0.25 }),
  );
  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  addComicOutline(body, { thickness: 0.055 });
  g.add(body);

  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.7, 0.75, depth + 0.7),
    createToonMaterial({ color: roofColor }),
  );
  roof.position.y = height + 0.35;
  roof.castShadow = false;
  addComicOutline(roof, { thickness: 0.045 });
  g.add(roof);

  if (signTitle) {
    const sign = createComicSignboard(signTitle, '1938 종로', Math.min(width * 0.74, 6.0), 1.35, {
      bg: '#2b3a4a',
      textColor: '#ffe066',
    });
    sign.position.set(0, 3.85, depth / 2 + 0.35);
    g.add(sign);
  }

  return g;
}

/**
 * Batched instanced cel-shaded comic trees (only 3 meshes + 2 outline batches total).
 */
export function createInstancedComicTrees(spots: ReadonlyArray<[number, number, number]>): THREE.Group {
  const g = new THREE.Group();
  g.name = 'instanced-comic-trees';
  const count = spots.length;

  const trunkMesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.24, 0.34, 2.6, 7),
    createToonMaterial({ color: 0x6e4326 }),
    count,
  );
  const crown1Mesh = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1.65, 1),
    createToonMaterial({ color: COMIC_PALETTE.foliage, rimStrength: 0.45 }),
    count,
  );
  const crown2Mesh = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1.15, 1),
    createToonMaterial({ color: COMIC_PALETTE.foliageBright, rimStrength: 0.45 }),
    count,
  );

  const dummy = new THREE.Object3D();
  spots.forEach(([x, z, sc], i) => {
    dummy.position.set(x, 1.3 * sc, z);
    dummy.rotation.set(0, i * 0.9, 0);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    trunkMesh.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 3.25 * sc, z);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    crown1Mesh.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x + 0.65 * sc, 4.15 * sc, z + 0.25 * sc);
    dummy.scale.setScalar(sc);
    dummy.updateMatrix();
    crown2Mesh.setMatrixAt(i, dummy.matrix);
  });

  trunkMesh.instanceMatrix.needsUpdate = true;
  crown1Mesh.instanceMatrix.needsUpdate = true;
  crown2Mesh.instanceMatrix.needsUpdate = true;
  crown1Mesh.castShadow = true;

  addComicOutline(trunkMesh, { thickness: 0.03 });
  addComicOutline(crown1Mesh, { thickness: 0.045 });
  g.add(trunkMesh, crown1Mesh, crown2Mesh);
  return g;
}

/**
 * Batched instanced vintage 1938 streetlamps (only 2 meshes + 1 outline batch total).
 */
export function createInstancedStreetlamps(
  spots: ReadonlyArray<{ x: number; z: number; rotY: number }>,
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'instanced-streetlamps';
  const count = spots.length;

  const poleMesh = new THREE.InstancedMesh(
    new THREE.CylinderGeometry(0.11, 0.18, 5.2, 7),
    createToonMaterial({ color: COMIC_PALETTE.iron }),
    count,
  );
  const globeMesh = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.32, 8, 6),
    createToonMaterial({
      color: COMIC_PALETTE.lampGlow,
      emissive: 0xffc64b,
      emissiveIntensity: 0.95,
    }),
    count,
  );

  const dummy = new THREE.Object3D();
  spots.forEach(({ x, z, rotY }, i) => {
    dummy.position.set(x, 2.6, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    poleMesh.setMatrixAt(i, dummy.matrix);

    const gx = x + Math.sin(rotY) * 0.5;
    const gz = z + Math.cos(rotY) * 0.5;
    dummy.position.set(gx, 5.15, gz);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    globeMesh.setMatrixAt(i, dummy.matrix);
  });

  poleMesh.instanceMatrix.needsUpdate = true;
  globeMesh.instanceMatrix.needsUpdate = true;
  addComicOutline(poleMesh, { thickness: 0.025 });
  addComicOutline(globeMesh, { thickness: 0.025 });
  g.add(poleMesh, globeMesh);
  return g;
}
