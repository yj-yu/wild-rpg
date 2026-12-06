import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import {
  TOON_BANDS,
  addComicOutline,
  applyComicStyleToGroup,
  countCelShadedMeshes,
  countOutlineMeshes,
  createComicOutlineMaterial,
  createToonMaterial,
  getToonGradientMap,
} from '../../src/engine/celMaterials';

describe('celMaterials', () => {
  it('creates a 4-band NearestFilter toon gradient DataTexture without mipmaps', () => {
    const tex = getToonGradientMap();
    expect(tex).toBeInstanceOf(THREE.DataTexture);
    expect(tex.minFilter).toBe(THREE.NearestFilter);
    expect(tex.magFilter).toBe(THREE.NearestFilter);
    expect(tex.generateMipmaps).toBe(false);
    expect(tex.image.width).toBe(4);
    const data = tex.image.data as Uint8Array;
    expect(data[0]).toBe(TOON_BANDS[0]);
    expect(data[4]).toBe(TOON_BANDS[1]);
    expect(data[8]).toBe(TOON_BANDS[2]);
    expect(data[12]).toBe(TOON_BANDS[3]);
    // Shared singleton
    expect(getToonGradientMap()).toBe(tex);
  });

  it('creates MeshToonMaterial with stable cache key and onBeforeCompile rim + halftone injection', () => {
    const mat = createToonMaterial({ color: 0xc24936, rimStrength: 0.45, halftoneStrength: 0.2 });
    expect(mat).toBeInstanceOf(THREE.MeshToonMaterial);
    expect(mat.userData.celShaded).toBe(true);
    expect(mat.customProgramCacheKey()).toBe('wild_cel_toon_v1_0.45_0.20');

    const fakeShader = {
      uniforms: {} as Record<string, { value: unknown }>,
      fragmentShader: '#include <common>\nvoid main() {\n#include <dithering_fragment>\n}',
      vertexShader: '',
    };
    mat.onBeforeCompile(fakeShader as unknown as THREE.WebGLProgramParametersWithUniforms, {} as THREE.WebGLRenderer);
    expect(fakeShader.uniforms.uRimStrength.value).toBe(0.45);
    expect(fakeShader.uniforms.uHalftoneStrength.value).toBe(0.2);
    expect(fakeShader.fragmentShader).toContain('rimFactor');
    expect(fakeShader.fragmentShader).toContain('gl_FragCoord.xy / 6.0');
  });

  it('creates BackSide distance-clamped comic outline materials and attaches to Mesh & InstancedMesh', () => {
    const matStd = createComicOutlineMaterial({ thickness: 0.04, instanced: false });
    const matInst = createComicOutlineMaterial({ thickness: 0.04, instanced: true });
    expect(matStd.side).toBe(THREE.BackSide);
    expect(matInst.defines?.USE_INSTANCING).toBe('');
    expect(matStd.vertexShader).toContain('clamp(dist * 0.08, 0.7, 2.4)');

    const scene = new THREE.Scene();
    const box = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), createToonMaterial());
    addComicOutline(box, { thickness: 0.03 });
    scene.add(box);

    const inst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), createToonMaterial(), 3);
    addComicOutline(inst, { thickness: 0.03 });
    scene.add(inst);

    expect(countOutlineMeshes(scene)).toBe(2);
  });

  it('restlyes a standard mesh group into cel-shaded toon + bold outlines', () => {
    const grp = new THREE.Group();
    const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ color: 0x336699 }));
    grp.add(m);

    const added = applyComicStyleToGroup(grp, { outlineThickness: 0.025 });
    expect(added).toBe(1);
    expect(m.material).toBeInstanceOf(THREE.MeshToonMaterial);
    expect(countOutlineMeshes(grp)).toBe(1);
    expect(countCelShadedMeshes(grp)).toBe(1);
  });

  it('counts live cel-shaded meshes accurately while ignoring plain materials and outlines', () => {
    const plainScene = new THREE.Scene();
    const basicMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshBasicMaterial({ color: 0xffffff }),
    );
    const stdMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshStandardMaterial({ color: 0x888888 }),
    );
    const rawToonMesh = new THREE.Mesh(
      new THREE.BoxGeometry(1, 1, 1),
      new THREE.MeshToonMaterial({ color: 0xff0000 }),
    );
    addComicOutline(basicMesh, { thickness: 0.03 });
    plainScene.add(basicMesh, stdMesh, rawToonMesh);
    expect(countCelShadedMeshes(plainScene)).toBe(0);

    const celMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), createToonMaterial({ color: 0xc24936 }));
    addComicOutline(celMesh, { thickness: 0.03 });
    const celInst = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), createToonMaterial({ color: 0x2c7a5b }), 4);
    addComicOutline(celInst, { thickness: 0.03 });
    const multiMatMesh = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), [
      new THREE.MeshBasicMaterial({ color: 0x111111 }),
      createToonMaterial({ color: 0xffc636 }),
    ]);
    plainScene.add(celMesh, celInst, multiMatMesh);

    expect(countCelShadedMeshes(plainScene)).toBe(3);
    expect(countOutlineMeshes(plainScene)).toBe(3);
  });
});
