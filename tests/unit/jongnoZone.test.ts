import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { buildUmigwan1938 } from '../../graphics/umigwan1938.mjs';
import { buildHwashinComplex } from '../../graphics/hwashin.mjs';
import { buildDanseongsa1938 } from '../../graphics/danseongsa1938.mjs';
import { bosingakParts } from '../../graphics/bosingak.mjs';
import { buildTram381 } from '../../graphics/tram381.mjs';
import { buildTapgolPavilion } from '../../graphics/tapgol-pavilion.mjs';
import { JONGNO_ZONES, WORLD_BOUNDS } from '../../src/config/constants';
import { countCelShadedMeshes, countOutlineMeshes } from '../../src/engine/celMaterials';
import {
  createJongnoStaticColliders,
  detectZone,
  resolveCollision,
  type AABBCollider,
} from '../../src/world/jongnoZone';
import { createComicTapgolPavilion } from '../../src/world/landmarks';

describe('jongnoZone collision, bounds, zones & landmark reuse', () => {
  it('clamps player coordinates strictly inside the 240x180m open zone', () => {
    const out = resolveCollision(999, -999, 0.6, [], WORLD_BOUNDS);
    expect(out.collided).toBe(true);
    expect(out.x).toBeCloseTo(WORLD_BOUNDS.maxX - 0.6, 5);
    expect(out.z).toBeCloseTo(WORLD_BOUNDS.minZ + 0.6, 5);
  });

  it('resolves AABB building collisions cleanly without trapping player inside', () => {
    const colliders: AABBCollider[] = [
      { id: 'umigwan', minX: -28, maxX: -4, minZ: -39, maxZ: -11 },
    ];
    // Approach south facade of Umigwan
    const hit = resolveCollision(-16, -10.8, 0.6, colliders, WORLD_BOUNDS);
    expect(hit.collided).toBe(true);
    expect(hit.z).toBeGreaterThanOrEqual(-10.4 - 1e-4);

    // Clear street position should not collide
    const clear = resolveCollision(0, 4, 0.6, colliders, WORLD_BOUNDS);
    expect(clear.collided).toBe(false);
    expect(clear.x).toBe(0);
    expect(clear.z).toBe(4);
  });

  it('detects all 7 canonical Jongno zones accurately', () => {
    expect(detectZone(-12, -10)).toBe('umigwan');
    expect(detectZone(25, -14)).toBe('hwashin');
    expect(detectZone(-22, 22)).toBe('gukbap_alley');
    expect(detectZone(24, 22)).toBe('market');
    expect(detectZone(78, -10)).toBe('danseongsa');
    expect(detectZone(80, 40)).toBe('tapgol');
    expect(detectZone(0, 0)).toBe('jongno_street');

    const ids = new Set(JONGNO_ZONES.map((z) => z.id));
    expect(ids.size).toBe(7);
  });

  it('places every zone warpPos strictly inside its own bounds, clear of buildings and Tram 381 rails', () => {
    const colliders = createJongnoStaticColliders();
    for (const z of JONGNO_ZONES) {
      const [x, , posZ] = z.warpPos;
      expect(detectZone(x, posZ), `warpPos for ${z.id} must resolve to ${z.id}`).toBe(z.id);

      // Must stay outside the Tram 381 rail envelope (z in [-4.7, -2.3])
      const onTramRails = posZ >= -4.7 && posZ <= -2.3;
      expect(onTramRails, `warpPos for ${z.id} must clear Tram 381 rails`).toBe(false);

      // Must not collide with any static building, market stall, shophouse, or tree collider
      const resolved = resolveCollision(x, posZ, 0.58, colliders, WORLD_BOUNDS);
      expect(resolved.collided, `warpPos for ${z.id} must not overlap any static collider`).toBe(false);
    }
  });

  it('genuinely imports pure 1938 Jongno landmark & tram geometry builders including Tapgol Pavilion', () => {
    expect(buildUmigwan1938().parts.length).toBeGreaterThan(50);
    expect(buildHwashinComplex().parts.length).toBeGreaterThan(200);
    expect(buildDanseongsa1938().parts.length).toBeGreaterThan(100);
    expect(bosingakParts().parts.length).toBeGreaterThan(20);
    expect(buildTram381().parts.length).toBeGreaterThan(60);

    const rawTapgol = buildTapgolPavilion(THREE);
    expect(rawTapgol.name).toBe('tapgol-pavilion-1938');
    expect(rawTapgol.userData.columnCount).toBe(16);
    expect(rawTapgol.userData.roofSides).toBe(8);
    expect(rawTapgol.userData.stoneCourses).toBe(5);
    const rawRibs = rawTapgol.children.find(
      (c): c is THREE.InstancedMesh => c instanceof THREE.InstancedMesh && c.count === 48,
    );
    expect(rawRibs).toBeDefined();

    const comicTapgol = createComicTapgolPavilion();
    expect(comicTapgol.name).toBe('tapgol-pavilion-1938');
    expect(comicTapgol.userData.columnCount).toBe(16);
    expect(comicTapgol.userData.roofSides).toBe(8);
    expect(comicTapgol.userData.stoneCourses).toBe(5);
    const comicRibs = comicTapgol.children.find(
      (c): c is THREE.InstancedMesh =>
        c instanceof THREE.InstancedMesh && !c.userData.isComicOutline && c.count === 48,
    );
    expect(comicRibs).toBeDefined();
    expect(countCelShadedMeshes(comicTapgol)).toBeGreaterThanOrEqual(12);
    expect(countOutlineMeshes(comicTapgol)).toBeGreaterThanOrEqual(12);
  });
});

