import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { addComicOutline, applyComicStyleToGroup, createToonMaterial } from '../engine/celMaterials';
import { createBlobShadow } from '../engine/renderer';

export type FaceExpression =
  | 'neutral'
  | 'fierce'
  | 'shocked_goja'
  | 'smug_4dollar'
  | 'sweat'
  | 'dizzy';

export const FACE_EXPRESSIONS: readonly FaceExpression[] = [
  'neutral',
  'fierce',
  'shocked_goja',
  'smug_4dollar',
  'sweat',
  'dizzy',
] as const;

export type HeadgearType = 'fedora' | 'cap' | 'headscarf' | 'bowler' | 'pompadour';

export interface CharacterStyleConfig {
  coatColor: number;
  shirtColor: number;
  pantsColor: number;
  scarfColor?: number;
  hatType: HeadgearType;
  hatColor: number;
  skinColor?: number;
  scale?: number;
}

const faceTextureCache = new Map<FaceExpression, THREE.CanvasTexture>();

/**
 * Draws a crisp 256x256 comic manga face texture for instant expression swapping.
 */
export function getFaceTexture(expression: FaceExpression): THREE.CanvasTexture {
  const cached = faceTextureCache.get(expression);
  if (cached) return cached;

  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Warm comic skin background
  ctx.fillStyle = '#ffd5b4';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle rosy comic cheek blush
  ctx.fillStyle = 'rgba(242, 118, 102, 0.25)';
  ctx.beginPath();
  ctx.ellipse(62, 152, 22, 12, 0, 0, Math.PI * 2);
  ctx.ellipse(194, 152, 22, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#141418';
  ctx.fillStyle = '#141418';

  switch (expression) {
    case 'neutral': {
      // Determined 1938 comic hero eyes
      ctx.lineWidth = 10;
      ctx.beginPath();
      ctx.moveTo(52, 92);
      ctx.lineTo(104, 96);
      ctx.moveTo(152, 96);
      ctx.lineTo(204, 92);
      ctx.stroke();

      for (const ex of [82, 174]) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ex, 122, 18, 20, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.fillStyle = '#141418';
        ctx.beginPath();
        ctx.arc(ex, 122, 9, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex - 4, 116, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      // Confident smirk
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(128, 170, 32, 0.15 * Math.PI, 0.82 * Math.PI);
      ctx.stroke();
      break;
    }

    case 'fierce': {
      // Thick angled manga brows
      ctx.lineWidth = 14;
      ctx.beginPath();
      ctx.moveTo(46, 82);
      ctx.lineTo(108, 104);
      ctx.moveTo(210, 82);
      ctx.lineTo(148, 104);
      ctx.stroke();

      // Sharp intense eyes
      for (const ex of [82, 174]) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ex, 124, 19, 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.fillStyle = '#141418';
        ctx.beginPath();
        ctx.arc(ex, 124, 7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Shouting battle mouth with grit teeth
      ctx.fillStyle = '#8b1e24';
      ctx.beginPath();
      ctx.roundRect(84, 162, 88, 46, 12);
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(92, 166, 72, 14);
      ctx.fillRect(92, 190, 72, 13);
      break;
    }

    case 'shocked_goja': {
      // Dramatic vertical manga dread lines on forehead
      ctx.strokeStyle = 'rgba(28, 42, 82, 0.65)';
      ctx.lineWidth = 5;
      for (let x = 44; x <= 212; x += 24) {
        ctx.beginPath();
        ctx.moveTo(x, 22);
        ctx.lineTo(x, 76);
        ctx.stroke();
      }
      ctx.strokeStyle = '#141418';

      // Giant wide-open white shock eyes with pinpoint pupils
      for (const ex of [80, 176]) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(ex, 118, 28, 32, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 7;
        ctx.stroke();
        ctx.fillStyle = '#141418';
        ctx.beginPath();
        ctx.arc(ex, 118, 5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Huge horrified open mouth ("내가 고자라니!" style meme shock)
      ctx.fillStyle = '#7a121b';
      ctx.beginPath();
      ctx.ellipse(128, 194, 42, 34, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 8;
      ctx.stroke();
      ctx.fillStyle = '#ff7b89';
      ctx.beginPath();
      ctx.ellipse(128, 212, 22, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'smug_4dollar': {
      // Cool raised brow + smug half-lidded eyes + golden glint
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(48, 86);
      ctx.quadraticCurveTo(80, 70, 108, 92);
      ctx.moveTo(148, 94);
      ctx.lineTo(208, 82);
      ctx.stroke();

      // Stylish dark retro shades / cool squint
      ctx.fillStyle = '#191d24';
      ctx.beginPath();
      ctx.roundRect(46, 102, 70, 34, 8);
      ctx.roundRect(140, 102, 70, 34, 8);
      ctx.fill();
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(116, 116);
      ctx.lineTo(140, 116);
      ctx.stroke();
      // White anime lens shine
      ctx.strokeStyle = '#ffe566';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(58, 128);
      ctx.lineTo(80, 108);
      ctx.moveTo(154, 128);
      ctx.lineTo(176, 108);
      ctx.stroke();

      // Big confident "사딸라!" grin
      ctx.strokeStyle = '#141418';
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(76, 174);
      ctx.quadraticCurveTo(132, 218, 188, 168);
      ctx.quadraticCurveTo(132, 186, 76, 174);
      ctx.fill();
      ctx.lineWidth = 7;
      ctx.stroke();
      break;
    }

    case 'sweat': {
      // Nervous brows
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(54, 102);
      ctx.lineTo(104, 88);
      ctx.moveTo(152, 88);
      ctx.lineTo(202, 102);
      ctx.stroke();

      for (const ex of [82, 174]) {
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(ex, 124, 17, 0, Math.PI * 2);
        ctx.fill();
        ctx.lineWidth = 6;
        ctx.stroke();
        ctx.fillStyle = '#141418';
        ctx.beginPath();
        ctx.arc(ex + 4, 124, 6, 0, Math.PI * 2);
        ctx.fill();
      }

      // Giant comic blue sweat drop
      ctx.fillStyle = '#56ccf2';
      ctx.beginPath();
      ctx.moveTo(212, 46);
      ctx.quadraticCurveTo(234, 88, 212, 106);
      ctx.quadraticCurveTo(190, 88, 212, 46);
      ctx.fill();
      ctx.lineWidth = 5;
      ctx.stroke();

      // Wavy nervous mouth
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(86, 184);
      ctx.quadraticCurveTo(106, 170, 128, 184);
      ctx.quadraticCurveTo(150, 198, 170, 182);
      ctx.stroke();
      break;
    }

    case 'dizzy': {
      // Spiral @_@ cartoon eyes
      ctx.lineWidth = 6;
      for (const ex of [82, 174]) {
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 4.5; a += 0.25) {
          const r = a * 2.1;
          const px = ex + Math.cos(a) * r;
          const py = 120 + Math.sin(a) * r;
          if (a === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }
      // Wobbly knockout mouth with tongue
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(86, 180);
      ctx.quadraticCurveTo(128, 166, 170, 182);
      ctx.stroke();
      ctx.fillStyle = '#ff6b7a';
      ctx.beginPath();
      ctx.ellipse(142, 196, 16, 18, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  faceTextureCache.set(expression, tex);
  return tex;
}

export interface ComicCharacterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  scarfTail: THREE.Mesh | null;
  faceMaterial: THREE.MeshBasicMaterial;
  setExpression: (expr: FaceExpression) => void;
  getExpression: () => FaceExpression;
  animate: (params: {
    dt: number;
    time: number;
    moveSpeed: number;
    grounded: boolean;
    vy: number;
    punchTimer: number;
    punchComboStep: number;
    specialTimer: number;
    staggerTimer: number;
  }) => void;
}

/**
 * Builds an expressive 1938 cel-shaded comic character rig with bold ink outlines,
 * 1938 fedora/cap/headscarf, flared durumagi coat, flowing scarf, and 6-expression face plate.
 */
export function createComicCharacterRig(config: CharacterStyleConfig): ComicCharacterRig {
  const root = new THREE.Group();
  const scale = config.scale ?? 1.0;

  const bodyPivot = new THREE.Group();
  bodyPivot.scale.setScalar(scale);
  root.add(bodyPivot);

  // Ground blob shadow
  root.add(createBlobShadow(0.75 * scale, 0.44));

  const coatMat = createToonMaterial({ color: config.coatColor, rimStrength: 0.45 });
  const shirtMat = createToonMaterial({ color: config.shirtColor });
  const pantsMat = createToonMaterial({ color: config.pantsColor });
  const skinMat = createToonMaterial({ color: config.skinColor ?? 0xffd5b4, rimStrength: 0.35 });
  const shoeMat = createToonMaterial({ color: 0x222024 });
  const hatMat = createToonMaterial({ color: config.hatColor, rimStrength: 0.42 });

  // Torso (chunky comic coat + inner vest/shirt)
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.86, 0.46), coatMat);
  torso.position.set(0, 1.18, 0);
  torso.castShadow = true;
  addComicOutline(torso, { thickness: 0.03 });
  bodyPivot.add(torso);

  // Inner shirt / tie detail on chest (+Z is forward)
  const shirt = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.52, 0.08), shirtMat);
  shirt.position.set(0, 1.24, 0.22);
  bodyPivot.add(shirt);

  // Flared 1938 durumagi / long-coat hem skirt
  const coatTail = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.52, 0.56, 8), coatMat);
  coatTail.position.set(0, 0.64, -0.02);
  coatTail.castShadow = true;
  addComicOutline(coatTail, { thickness: 0.028 });
  bodyPivot.add(coatTail);

  // Flowing comic scarf
  let scarfTail: THREE.Mesh | null = null;
  if (config.scarfColor !== undefined) {
    const scarfMat = createToonMaterial({ color: config.scarfColor, rimStrength: 0.5 });
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.1, 8, 14), scarfMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0, 1.62, 0);
    addComicOutline(collar, { thickness: 0.022 });
    bodyPivot.add(collar);

    scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.72), scarfMat);
    scarfTail.position.set(0.14, 1.54, -0.44);
    scarfTail.rotation.x = -0.35;
    scarfTail.castShadow = true;
    addComicOutline(scarfTail, { thickness: 0.022 });
    bodyPivot.add(scarfTail);
  }

  // Articulated Head with oversized comic proportions + dynamic CanvasTexture face
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.72, 0);
  bodyPivot.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.64, 0.62), skinMat);
  headMesh.position.y = 0.3;
  headMesh.castShadow = true;
  addComicOutline(headMesh, { thickness: 0.032 });
  headGroup.add(headMesh);

  let currentExpr: FaceExpression = 'neutral';
  const faceMaterial = new THREE.MeshBasicMaterial({
    map: getFaceTexture('neutral'),
  });
  const facePlane = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.56), faceMaterial);
  facePlane.position.set(0, 0.3, 0.316);
  facePlane.userData.skipComicRestyle = true;
  headGroup.add(facePlane);

  // Hair back cap
  const hairBack = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.42, 0.38),
    createToonMaterial({ color: 0x1c1c22 }),
  );
  hairBack.position.set(0, 0.38, -0.14);
  headGroup.add(hairBack);

  // Iconic 1938 Headgear
  switch (config.hatType) {
    case 'fedora': {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.6, 0.07, 16), hatMat);
      brim.position.set(0, 0.62, 0.02);
      brim.rotation.x = 0.08;
      brim.castShadow = true;
      addComicOutline(brim, { thickness: 0.028 });
      headGroup.add(brim);

      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.34, 14), hatMat);
      crown.position.set(0, 0.78, 0);
      crown.castShadow = true;
      addComicOutline(crown, { thickness: 0.028 });
      headGroup.add(crown);

      const ribbon = new THREE.Mesh(
        new THREE.CylinderGeometry(0.385, 0.39, 0.08, 14),
        createToonMaterial({ color: 0xc92a2a }),
      );
      ribbon.position.set(0, 0.68, 0);
      headGroup.add(ribbon);
      break;
    }
    case 'bowler': {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.52, 0.06, 14), hatMat);
      brim.position.set(0, 0.62, 0);
      addComicOutline(brim, { thickness: 0.025 });
      headGroup.add(brim);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), hatMat);
      dome.scale.set(1, 0.85, 1);
      dome.position.set(0, 0.78, 0);
      addComicOutline(dome, { thickness: 0.026 });
      headGroup.add(dome);
      break;
    }
    case 'cap': {
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.22, 12), hatMat);
      cap.position.set(0, 0.68, 0);
      addComicOutline(cap, { thickness: 0.025 });
      headGroup.add(cap);
      const visor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.06, 0.32), createToonMaterial({ color: 0x1a1c22 }));
      visor.position.set(0, 0.6, 0.32);
      visor.rotation.x = 0.16;
      addComicOutline(visor, { thickness: 0.02 });
      headGroup.add(visor);
      break;
    }
    case 'headscarf': {
      const wrap = new THREE.Mesh(new THREE.SphereGeometry(0.41, 12, 10), hatMat);
      wrap.scale.set(1.05, 0.7, 1.05);
      wrap.position.set(0, 0.58, -0.04);
      addComicOutline(wrap, { thickness: 0.025 });
      headGroup.add(wrap);
      const knot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.18), hatMat);
      knot.position.set(0, 0.68, 0.32);
      addComicOutline(knot, { thickness: 0.02 });
      headGroup.add(knot);
      break;
    }
    case 'pompadour': {
      const pomp = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.3, 0.62), hatMat);
      pomp.position.set(0, 0.72, 0.14);
      pomp.rotation.x = -0.18;
      addComicOutline(pomp, { thickness: 0.028 });
      headGroup.add(pomp);
      break;
    }
  }

  // Arms with chunky comic fists
  const makeArm = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.52, 1.48, 0);
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.58, 0.24), coatMat);
    sleeve.position.y = -0.26;
    sleeve.castShadow = true;
    addComicOutline(sleeve, { thickness: 0.024 });
    pivot.add(sleeve);

    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), skinMat);
    fist.position.set(0, -0.6, 0.04);
    pivot.add(fist);
    bodyPivot.add(pivot);
    return pivot;
  };

  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Legs with vintage shoes
  const makeLeg = (side: -1 | 1): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.2, 0.68, 0);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.56, 0.26), pantsMat);
    leg.position.y = -0.28;
    addComicOutline(leg, { thickness: 0.024 });
    pivot.add(leg);

    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.16, 0.4), shoeMat);
    shoe.position.set(0, -0.6, 0.08);
    pivot.add(shoe);
    bodyPivot.add(pivot);
    return pivot;
  };

  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);

  let squashY = 1;

  const setExpression = (expr: FaceExpression) => {
    if (currentExpr === expr) return;
    currentExpr = expr;
    faceMaterial.map = getFaceTexture(expr);
    faceMaterial.needsUpdate = true;
  };

  const animate: ComicCharacterRig['animate'] = ({
    dt,
    time,
    moveSpeed,
    grounded,
    vy,
    punchTimer,
    punchComboStep,
    specialTimer,
    staggerTimer,
  }) => {
    const moving = moveSpeed > 0.25;
    const walkFreq = moveSpeed > 8.5 ? 15 : 10.5;
    const walkAmp = moving && grounded ? Math.min(1, moveSpeed / 6.5) * 0.72 : 0;

    // Squash & stretch recovery
    let targetSquash = 1.0;
    if (!grounded) {
      targetSquash = vy > 0 ? 1.16 : 0.92;
    } else if (specialTimer > 0) {
      targetSquash = 1.12;
    } else if (staggerTimer > 0) {
      targetSquash = 0.88;
    }
    squashY += (targetSquash - squashY) * Math.min(1, dt * 14);
    const invXZ = 1 / Math.sqrt(Math.max(0.65, squashY));
    bodyPivot.scale.set(scale * invXZ, scale * squashY, scale * invXZ);

    // Base idle / walk cycle
    const stride = Math.sin(time * walkFreq);
    leftLeg.rotation.x = stride * walkAmp;
    rightLeg.rotation.x = -stride * walkAmp;
    bodyPivot.position.y = moving && grounded ? Math.abs(Math.cos(time * walkFreq)) * 0.11 : Math.sin(time * 2.8) * 0.025;
    bodyPivot.rotation.z = 0;
    bodyPivot.rotation.x = moving ? 0.08 : 0;

    // Default arm swing
    leftArm.rotation.set(-stride * walkAmp * 0.85, 0, 0.1);
    rightArm.rotation.set(stride * walkAmp * 0.85, 0, -0.1);
    headGroup.rotation.set(0, Math.sin(time * 1.4) * 0.05, 0);

    // Flowing scarf physics
    if (scarfTail) {
      scarfTail.rotation.x = -0.35 - Math.min(0.65, moveSpeed * 0.06) + Math.sin(time * 9) * 0.1;
      scarfTail.rotation.y = Math.cos(time * 6.5) * (moving ? 0.28 : 0.1);
    }

    // Combat punch combo poses (left hook -> right straight -> uppercut)
    if (punchTimer > 0) {
      const swing = Math.sin(Math.min(1, punchTimer / 0.26) * Math.PI);
      if (punchComboStep === 1) {
        leftArm.rotation.set(-1.75 * swing, 0.45 * swing, 0.2);
        rightArm.rotation.set(-0.5, 0, -0.35);
        bodyPivot.rotation.y = 0.42 * swing;
      } else if (punchComboStep === 2) {
        rightArm.rotation.set(-1.9 * swing, -0.35 * swing, -0.15);
        leftArm.rotation.set(-0.55, 0, 0.35);
        bodyPivot.rotation.y = -0.48 * swing;
      } else {
        // Dramatic uppercut!
        rightArm.rotation.set(-2.55 * swing, 0, -0.2);
        leftArm.rotation.set(0.45 * swing, 0, 0.4);
        bodyPivot.rotation.x = -0.18 * swing;
        bodyPivot.rotation.y = -0.35 * swing;
      }
    } else if (specialTimer > 0) {
      // Iconic "사딸라!" dramatic arms-wide power stance
      const pulse = Math.sin(Math.min(1, specialTimer / 0.48) * Math.PI);
      leftArm.rotation.set(-1.15 * pulse, 0, 1.15 * pulse);
      rightArm.rotation.set(-1.15 * pulse, 0, -1.15 * pulse);
      headGroup.rotation.x = -0.22 * pulse;
      bodyPivot.rotation.y = 0;
    } else if (staggerTimer > 0) {
      // Comic dizzy wobble & stumble
      const wob = Math.sin(time * 24) * 0.35;
      bodyPivot.rotation.x = -0.32;
      bodyPivot.rotation.z = wob;
      leftArm.rotation.set(-0.9, 0, 0.9);
      rightArm.rotation.set(-0.9, 0, -0.9);
      headGroup.rotation.z = -wob * 1.4;
      bodyPivot.rotation.y = 0;
    } else {
      bodyPivot.rotation.y = 0;
    }
  };

  return {
    root,
    bodyPivot,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    scarfTail,
    faceMaterial,
    setExpression,
    getExpression: () => currentExpr,
    animate,
  };
}

/**
 * Optionally loads and comic-restyles CC0 Quaternius modular avatar GLBs from
 * `./avatar-assets/manifest.json` as lively cel-shaded background Jongno citizens.
 * Fails silently with zero console errors if offline/unavailable.
 */
export async function loadComicQuaterniusPassersby(scene: THREE.Scene): Promise<number> {
  try {
    const resp = await fetch('./avatar-assets/manifest.json');
    if (!resp.ok) return 0;
    const manifest = (await resp.json()) as { parts?: Array<{ id: string; file: string }> };
    if (!Array.isArray(manifest.parts)) return 0;

    const loader = new GLTFLoader();
    const spots: Array<{ x: number; z: number; yaw: number; partIds: string[] }> = [
      {
        x: -28,
        z: -10.5,
        yaw: 0.4,
        partIds: ['m-suit-head', 'm-suit-top', 'm-suit-legs', 'm-suit-feet'],
      },
      {
        x: 34,
        z: -11.5,
        yaw: -0.6,
        partIds: ['m-worker-head', 'm-worker-top', 'm-worker-legs', 'm-worker-feet'],
      },
    ];

    let loadedCount = 0;
    for (const spot of spots) {
      const citizen = new THREE.Group();
      citizen.position.set(spot.x, 0, spot.z);
      citizen.rotation.y = spot.yaw;
      citizen.add(createBlobShadow(0.65, 0.38));

      let partsOk = 0;
      for (const pid of spot.partIds) {
        const entry = manifest.parts.find((p) => p.id === pid);
        if (!entry) continue;
        try {
          const gltf = await loader.loadAsync(`./avatar-assets/${entry.file}`);
          applyComicStyleToGroup(gltf.scene, { outlineThickness: 0.02, rimStrength: 0.4 });
          citizen.add(gltf.scene);
          partsOk++;
        } catch {
          // Skip failed part gracefully
        }
      }

      if (partsOk > 0) {
        // Add stylized 1938 fedora over CC0 Quaternius citizen so silhouette matches 1938 Jongno
        const hatMat = createToonMaterial({ color: 0x3b2f2a });
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.3, 0.04, 12), hatMat);
        brim.position.set(0, 1.82, 0);
        addComicOutline(brim, { thickness: 0.015 });
        citizen.add(brim);

        scene.add(citizen);
        loadedCount++;
      }
    }
    return loadedCount;
  } catch {
    return 0;
  }
}
