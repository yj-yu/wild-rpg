import * as THREE from 'three';
import { createTramMotion, railSegments, type TramMotionController } from '../../graphics/tram-rails.mjs';
import {
  JONGNO_ZONES,
  WORLD_BOUNDS,
  type CanonicalZoneId,
} from '../config/constants';
import { addComicOutline, createToonMaterial } from '../engine/celMaterials';
import {
  createComicBosingak,
  createComicDanseongsa,
  createComicGukbapAlley,
  createComicHwashin,
  createComicMarketStalls,
  createComicShophouse,
  createComicTapgolPavilion,
  createComicTram381,
  createComicUmigwan,
  createInstancedComicTrees,
  createInstancedStreetlamps,
} from './landmarks';

export interface AABBCollider {
  id: string;
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface SmashableProp {
  id: string;
  kind: 'crate' | 'barrel';
  mesh: THREE.Mesh;
  position: THREE.Vector3;
  radius: number;
  smashed: boolean;
  respawnTimer: number;
}

export interface WorldBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

interface ShophouseSpec {
  id: string;
  x: number;
  z: number;
  rotY: number;
  w: number;
  h: number;
  d: number;
  wall: number;
  roof: number;
  sign?: string;
}

const SHOPHOUSE_SPECS: readonly ShophouseSpec[] = [
  { id: 'shop-w1', x: -46, z: -24, rotY: 0, w: 14, h: 7.4, d: 11, wall: 0xebd3ad, roof: 0x455361, sign: '종로 양복점' },
  { id: 'shop-w2', x: -96, z: -24, rotY: 0, w: 15, h: 7.8, d: 12, wall: 0xd46a52, roof: 0x3b4854, sign: '경성 사진관' },
  { id: 'shop-s1', x: -56, z: 24, rotY: Math.PI, w: 15, h: 7.2, d: 11, wall: 0xe6c89e, roof: 0x3f4c59, sign: '종로 서점' },
  { id: 'shop-s2', x: -84, z: 24, rotY: Math.PI, w: 16, h: 8.0, d: 12, wall: 0xc95a45, roof: 0x344656, sign: '인력거 차고' },
  { id: 'shop-n1', x: -46, z: -56, rotY: 0, w: 18, h: 8.6, d: 13, wall: 0xf2dfc0, roof: 0x404e5c },
  { id: 'shop-n-vista', x: 3, z: -60, rotY: 0, w: 18, h: 11.2, d: 13, wall: 0xd96348, roof: 0x354454, sign: '종로 상회' },
  { id: 'shop-n2', x: 56, z: -58, rotY: 0, w: 18, h: 8.2, d: 12, wall: 0xd97354, roof: 0x3a4856 },
  { id: 'shop-e1', x: 104, z: -24, rotY: 0, w: 13, h: 7.6, d: 12, wall: 0xecd7b5, roof: 0x3f4d5b, sign: '종로 다방' },
];

const TREE_SPOTS: ReadonlyArray<[number, number, number]> = [
  [-35, -13, 1.05],
  [6, -15, 1.15],
  [54, -15, 1.1],
  [-58, -14, 1.0],
  [-40, 15, 1.0],
  [62, 22, 1.2],
  [68, 56, 1.25],
  [96, 26, 1.15],
  [98, 54, 1.2],
  [76, 62, 1.1],
  [-88, -13, 1.05],
];

function makeBoxCollider(id: string, cx: number, cz: number, w: number, d: number): AABBCollider {
  return {
    id,
    minX: cx - w / 2,
    maxX: cx + w / 2,
    minZ: cz - d / 2,
    maxZ: cz + d / 2,
  };
}

/**
 * Authoritative static building, market, shophouse, and tree AABB colliders for 1938 Jongno.
 */
export function createJongnoStaticColliders(): AABBCollider[] {
  const list: AABBCollider[] = [
    makeBoxCollider('umigwan', -16, -25, 24.5, 28.5),
    makeBoxCollider('hwashin-main', 24, -32, 22.5, 13.5),
    makeBoxCollider('hwashin-wing', 24 + 17.68, -32 + 1, 13.5, 11.5),
    makeBoxCollider('danseongsa', 80, -30, 23.5, 30.5),
    makeBoxCollider('bosingak', -72, -24, 12.2, 9.2),
    makeBoxCollider('tapgol-pavilion', 82, 42, 10.5, 10.5),
    makeBoxCollider('gukbap-house', -22, 30.5, 14.5, 8.8),
    makeBoxCollider('market-row-1', 26, 23, 24, 2.2),
    makeBoxCollider('market-row-2', 26, 32.5, 18, 2.2),
  ];
  for (const s of SHOPHOUSE_SPECS) {
    list.push(makeBoxCollider(s.id, s.x, s.z, s.w + 0.5, s.d + 0.5));
  }
  for (const [tx, tz] of TREE_SPOTS) {
    list.push(makeBoxCollider(`tree-${tx}-${tz}`, tx, tz, 1.1, 1.1));
  }
  return list;
}

/**
 * Pure AABB collision resolution & world-bounds clamping for player and NPCs.
 */
export function resolveCollision(
  x: number,
  z: number,
  radius: number,
  colliders: readonly AABBCollider[],
  bounds: WorldBounds = WORLD_BOUNDS,
): { x: number; z: number; collided: boolean } {
  let nx = Math.max(bounds.minX + radius, Math.min(bounds.maxX - radius, x));
  let nz = Math.max(bounds.minZ + radius, Math.min(bounds.maxZ - radius, z));
  let collided = nx !== x || nz !== z;

  for (const box of colliders) {
    const closestX = Math.max(box.minX, Math.min(nx, box.maxX));
    const closestZ = Math.max(box.minZ, Math.min(nz, box.maxZ));
    const dx = nx - closestX;
    const dz = nz - closestZ;
    const distSq = dx * dx + dz * dz;

    if (distSq < radius * radius) {
      collided = true;
      if (distSq > 1e-6) {
        const dist = Math.sqrt(distSq);
        const push = radius - dist;
        nx += (dx / dist) * push;
        nz += (dz / dist) * push;
      } else {
        // Inside AABB: eject along shallowest axis
        const penLeft = Math.abs(nx - box.minX);
        const penRight = Math.abs(box.maxX - nx);
        const penTop = Math.abs(nz - box.minZ);
        const penBottom = Math.abs(box.maxZ - nz);
        const minPen = Math.min(penLeft, penRight, penTop, penBottom);
        if (minPen === penLeft) nx = box.minX - radius;
        else if (minPen === penRight) nx = box.maxX + radius;
        else if (minPen === penTop) nz = box.minZ - radius;
        else nz = box.maxZ + radius;
      }
    }
  }

  nx = Math.max(bounds.minX + radius, Math.min(bounds.maxX - radius, nx));
  nz = Math.max(bounds.minZ + radius, Math.min(bounds.maxZ - radius, nz));
  return { x: nx, z: nz, collided };
}

/**
 * Pure canonical zone detection for the 240x180m 1938 Jongno open zone.
 */
export function detectZone(x: number, z: number): CanonicalZoneId {
  for (const zone of JONGNO_ZONES) {
    if (zone.id === 'jongno_street') continue;
    const b = zone.bounds;
    if (x >= b.minX && x <= b.maxX && z >= b.minZ && z <= b.maxZ) {
      return zone.id;
    }
  }
  return 'jongno_street';
}

function createGroundTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 1024;
  const ctx = c.getContext('2d')!;

  // Warm comic earth/sandstone base
  ctx.fillStyle = '#d8c5a3';
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle tile grid ink lines across plazas
  ctx.strokeStyle = 'rgba(54, 42, 32, 0.12)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 1024; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 1024);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(1024, i);
    ctx.stroke();
  }

  // Helper converting world (x in [-120,120], z in [-90,90]) to canvas coords
  const wx = (x: number) => ((x + 120) / 240) * 1024;
  const wz = (z: number) => ((z + 90) / 180) * 1024;

  // Tapgol Park lush green courtyard (SE quadrant)
  ctx.fillStyle = '#79a85d';
  ctx.fillRect(wx(56), wz(16), wx(115) - wx(56), wz(78) - wz(16));
  ctx.strokeStyle = '#3d4f32';
  ctx.lineWidth = 4;
  ctx.strokeRect(wx(56), wz(16), wx(115) - wx(56), wz(78) - wz(16));

  // Gukbap alley warm brick paving (SW quadrant)
  ctx.fillStyle = '#b98967';
  ctx.fillRect(wx(-44), wz(11), wx(-6) - wx(-44), wz(46) - wz(11));

  // Market plaza warm ochre stone (South-center-east)
  ctx.fillStyle = '#ccb089';
  ctx.fillRect(wx(6), wz(11), wx(50) - wx(6), wz(48) - wz(11));

  // Jongno Boulevard sidewalks (Z in [-12, 12])
  ctx.fillStyle = '#e6d6b8';
  ctx.fillRect(0, wz(-12.5), 1024, wz(12.5) - wz(-12.5));

  // Main cobblestone avenue (Z in [-8.5, 8.5])
  ctx.fillStyle = '#756e67';
  ctx.fillRect(0, wz(-8.5), 1024, wz(8.5) - wz(-8.5));

  // Stylized cobblestone dashes along Jongno Boulevard
  ctx.fillStyle = 'rgba(255, 240, 215, 0.11)';
  for (let row = 0; row < 10; row++) {
    const py = wz(-7.8 + row * 1.6);
    for (let col = 0; col < 48; col++) {
      const px = col * 22 + (row % 2) * 11;
      ctx.fillRect(px, py, 14, 5);
    }
  }

  // North-south side street between Umigwan and Hwashin (X in [-2, 8])
  ctx.fillStyle = '#857d75';
  ctx.fillRect(wx(-2.5), wz(-86), wx(8.5) - wx(-2.5), wz(86) - wz(-86));

  // Crisp ink curbs along Jongno Boulevard
  ctx.strokeStyle = '#1e1b18';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, wz(-8.5));
  ctx.lineTo(1024, wz(-8.5));
  ctx.moveTo(0, wz(8.5));
  ctx.lineTo(1024, wz(8.5));
  ctx.stroke();

  // Retro crosswalk stripes near Umigwan/Hwashin intersection
  ctx.fillStyle = '#f8ecd4';
  for (const cx of [-12, 14, 56]) {
    for (let s = -7; s <= 7; s += 2.2) {
      ctx.fillRect(wx(cx), wz(s - 0.5), 16, 8);
    }
  }

  // Tram ballast strip along Z = -3.5
  ctx.fillStyle = '#5c5752';
  ctx.fillRect(0, wz(-5.1), 1024, wz(-1.9) - wz(-5.1));

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

export class JongnoWorld {
  readonly group = new THREE.Group();
  readonly colliders: AABBCollider[] = [];
  readonly smashables: SmashableProp[] = [];
  readonly tramGroup: THREE.Group;

  private readonly tramMotion: TramMotionController;
  private tramClock = 19.5; // Starts near X ~ +8 right inside the hero opening frame!
  private tramBellTimer = 6.0;
  private readonly steamPuffs: THREE.Mesh[];
  private readonly flutteringBanners: THREE.Mesh[];
  private readonly lanterns: THREE.Mesh[];

  constructor(scene: THREE.Scene) {
    this.group.name = 'jongno-1938-world';
    scene.add(this.group);

    // 1. Stylized Comic Ground Plane (240 x 180m)
    const groundGeo = new THREE.PlaneGeometry(240, 180);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = createToonMaterial({
      map: createGroundTexture(),
      rimStrength: 0.04,
      halftoneStrength: 0.08,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;
    ground.userData.skipComicRestyle = true;
    this.group.add(ground);

    // Subtle decorative low wooden/stone boundary walls at edges of the 240x180m district
    this.addBoundaryWalls();

    // 2. Hero Landmarks reusing pure geometry from graphics/*.mjs
    // 우미관 (Umigwan) — north-left of hero spawn, facing south (+Z)
    const umigwan = createComicUmigwan();
    umigwan.position.set(-16, 0, -25);
    umigwan.rotation.y = Math.PI;
    this.group.add(umigwan);

    // 화신백화점 (Hwashin Complex) — towering north-right of hero spawn, facing south (+Z)
    const hwashin = createComicHwashin();
    hwashin.position.set(24, 0, -32);
    this.group.add(hwashin);

    // 단성사 (Danseongsa) — grand east cinema facing south (+Z)
    const danseongsa = createComicDanseongsa();
    danseongsa.position.set(80, 0, -30);
    danseongsa.rotation.y = Math.PI;
    this.group.add(danseongsa);

    // 보신각 (Bosingak) — iconic western bell pavilion
    const bosingak = createComicBosingak();
    bosingak.position.set(-72, 0, -24);
    this.group.add(bosingak);

    // 탑골공원 팔각정 (Tapgol Pavilion) — scenic SE park pavilion
    const tapgol = createComicTapgolPavilion();
    tapgol.position.set(82, 0, 42);
    this.group.add(tapgol);

    // 3. Atmospheric 국밥 골목 (Gukbap Alley) — SW across Jongno Boulevard
    const gukbap = createComicGukbapAlley();
    gukbap.group.position.set(-22, 0, 25);
    this.group.add(gukbap.group);
    this.steamPuffs = gukbap.steamPuffs;
    this.lanterns = gukbap.lanterns;

    // 4. 종로 상권 시장 가판대 (Market Stalls) — SE across Jongno Boulevard
    const market = createComicMarketStalls();
    market.group.position.set(26, 0, 25);
    this.group.add(market.group);
    this.flutteringBanners = market.banners;

    // 5. Dense 1938 Jongno shophouses framing the boulevard & alleys
    for (const s of SHOPHOUSE_SPECS) {
      const mesh = createComicShophouse(s.w, s.h, s.d, s.wall, s.roof, s.sign);
      mesh.position.set(s.x, 0, s.z);
      mesh.rotation.y = s.rotY;
      this.group.add(mesh);
    }

    // 6. Tram Rails & Animated 종로 전차 381호 (reusing graphics/tram-rails.mjs & graphics/tram381.mjs)
    const tramPath: Array<[number, number]> = [
      [-110, -3.5],
      [110, -3.5],
    ];
    this.buildComicTramRails(tramPath);
    this.tramMotion = createTramMotion(tramPath, () => 0);
    this.tramGroup = createComicTram381();
    this.group.add(this.tramGroup);
    this.updateTramPose(0);

    // 7. Batched Instanced Streetlamps & Stylized Comic Trees
    const lampSpots: Array<{ x: number; z: number; rotY: number }> = [];
    for (const lx of [-86, -54, -28, -4, 16, 44, 70, 96]) {
      lampSpots.push({ x: lx, z: -9.8, rotY: 0 });
      lampSpots.push({ x: lx + 10, z: 9.8, rotY: Math.PI });
    }
    this.group.add(createInstancedStreetlamps(lampSpots));

    this.group.add(createInstancedComicTrees([...TREE_SPOTS]));

    // Register authoritative static building/market/shophouse/tree AABB colliders
    this.colliders.push(...createJongnoStaticColliders());

    // 8. Smashable Wooden Crates & Barrels (for juicy street-brawl destruction!)
    this.spawnSmashableProps();
  }

  private addBoundaryWalls(): void {
    const wallMat = createToonMaterial({ color: 0x8f7e6c });
    const configs: Array<[number, number, number, number]> = [
      [0, -88, 238, 2.2],
      [0, 88, 238, 2.2],
      [-118, 0, 2.2, 178],
      [118, 0, 2.2, 178],
    ];
    for (const [x, z, w, d] of configs) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 2.4, d), wallMat);
      m.position.set(x, 1.2, z);
      m.receiveShadow = true;
      addComicOutline(m, { thickness: 0.05 });
      this.group.add(m);
    }
  }

  private buildComicTramRails(path: Array<[number, number]>): void {
    const segs = railSegments(path, () => 0, 4);
    const railMat = createToonMaterial({ color: 0x3c434a, rimStrength: 0.2 });
    const mesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.11, 0.05, 1), railMat, segs.length);
    const obj = new THREE.Object3D();
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    const dir = new THREE.Vector3();
    const forward = new THREE.Vector3(0, 0, 1);

    segs.forEach((s, i) => {
      a.fromArray(s.a);
      b.fromArray(s.b);
      dir.subVectors(b, a);
      const len = dir.length();
      obj.position.addVectors(a, b).multiplyScalar(0.5);
      obj.quaternion.setFromUnitVectors(forward, dir.normalize());
      obj.scale.set(1, 1, len + 0.04);
      obj.updateMatrix();
      mesh.setMatrixAt(i, obj.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.receiveShadow = true;
    this.group.add(mesh);
  }

  private spawnSmashableProps(): void {
    const crateMat = createToonMaterial({ color: 0xc28044, rimStrength: 0.35 });
    const barrelMat = createToonMaterial({ color: 0x995330, rimStrength: 0.35 });
    const crateGeo = new THREE.BoxGeometry(1.05, 1.05, 1.05);
    const barrelGeo = new THREE.CylinderGeometry(0.48, 0.52, 1.15, 10);

    const spots: Array<[number, number, 'crate' | 'barrel']> = [
      [-6.5, -8.8, 'crate'],
      [-5.1, -8.9, 'crate'],
      [-23.5, -9.2, 'barrel'],
      [11.5, -10.2, 'crate'],
      [12.8, -10.2, 'barrel'],
      [-14.5, 14.5, 'barrel'],
      [-13.2, 15.2, 'crate'],
      [16.5, 14.2, 'crate'],
      [17.9, 14.4, 'crate'],
      [35.5, 15.0, 'barrel'],
      [64.0, -10.5, 'crate'],
      [-58.0, -10.0, 'barrel'],
    ];

    spots.forEach(([x, z, kind], i) => {
      const mesh = new THREE.Mesh(kind === 'crate' ? crateGeo : barrelGeo, kind === 'crate' ? crateMat : barrelMat);
      mesh.position.set(x, kind === 'crate' ? 0.525 : 0.575, z);
      mesh.rotation.y = (i * 0.7) % Math.PI;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      addComicOutline(mesh, { thickness: 0.032 });
      this.group.add(mesh);

      this.smashables.push({
        id: `prop-${kind}-${i}`,
        kind,
        mesh,
        position: new THREE.Vector3(x, 0, z),
        radius: 0.75,
        smashed: false,
        respawnTimer: 0,
      });
    });
  }

  private updateTramPose(dt: number): void {
    this.tramClock += dt;
    const pose = this.tramMotion.pose(this.tramClock, 6.2);
    this.tramGroup.position.set(pose.position[0], pose.position[1], pose.position[2]);
    this.tramGroup.rotation.set(pose.pitch, pose.yaw, 0);
  }

  update(
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    onTramBell?: () => void,
  ): void {
    this.updateTramPose(dt);

    // Periodic tram bell when Tram 381 passes near player
    this.tramBellTimer -= dt;
    if (this.tramBellTimer <= 0) {
      const dist = this.tramGroup.position.distanceTo(playerPos);
      if (dist < 32) {
        onTramBell?.();
        this.tramBellTimer = 9.5;
      } else {
        this.tramBellTimer = 2.0;
      }
    }

    // Animate gukbap cauldron comic steam puffs
    for (const puff of this.steamPuffs) {
      const phase = ((elapsed * 1.15 + (puff.userData.phase as number)) % 2.4) / 2.4;
      puff.position.y = 1.75 + phase * 2.5;
      puff.position.x = -3.4 + Math.sin(elapsed * 2.6 + (puff.userData.phase as number)) * 0.35;
      const scale = 0.45 + Math.sin(phase * Math.PI) * 0.85;
      puff.scale.setScalar(scale);
    }

    // Fluttering comic banners
    this.flutteringBanners.forEach((b, idx) => {
      b.rotation.z = Math.sin(elapsed * 3.1 + idx * 1.4) * 0.06;
    });

    // Subtle lantern sway
    this.lanterns.forEach((l, idx) => {
      l.rotation.z = Math.sin(elapsed * 2.4 + idx * 0.8) * 0.09;
    });

    // Respawn smashed crates/barrels after 12 seconds with comic pop-in
    for (const prop of this.smashables) {
      if (prop.smashed) {
        prop.respawnTimer -= dt;
        if (prop.respawnTimer <= 0) {
          prop.smashed = false;
          prop.mesh.visible = true;
          prop.mesh.scale.setScalar(1);
        }
      }
    }
  }

  /**
   * Checks punch / shockwave impacts against intact smashable props.
   */
  hitSmashables(origin: THREE.Vector3, radius: number): SmashableProp[] {
    const smashedNow: SmashableProp[] = [];
    for (const prop of this.smashables) {
      if (prop.smashed) continue;
      const dist = Math.hypot(prop.position.x - origin.x, prop.position.z - origin.z);
      if (dist <= radius + prop.radius) {
        prop.smashed = true;
        prop.respawnTimer = 12.0;
        prop.mesh.visible = false;
        smashedNow.push(prop);
      }
    }
    return smashedNow;
  }

  getZoneAt(x: number, z: number): CanonicalZoneId {
    return detectZone(x, z);
  }
}
