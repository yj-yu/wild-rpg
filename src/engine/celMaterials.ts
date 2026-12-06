import * as THREE from 'three';
import { COMIC_PALETTE } from '../config/constants';

export const TOON_BANDS = [58, 132, 208, 255] as const;

let sharedGradientMap: THREE.DataTexture | null = null;

/**
 * Shared 4-band NearestFilter DataTexture for MeshToonMaterial.
 * Uses RGBAFormat with identical RGB channels for full WebGL2 + SwiftShader portability.
 */
export function getToonGradientMap(): THREE.DataTexture {
  if (sharedGradientMap) return sharedGradientMap;
  const data = new Uint8Array(TOON_BANDS.length * 4);
  for (let i = 0; i < TOON_BANDS.length; i++) {
    const v = TOON_BANDS[i];
    data[i * 4 + 0] = v;
    data[i * 4 + 1] = v;
    data[i * 4 + 2] = v;
    data[i * 4 + 3] = 255;
  }
  const tex = new THREE.DataTexture(data, TOON_BANDS.length, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.NoColorSpace;
  tex.needsUpdate = true;
  sharedGradientMap = tex;
  return tex;
}

export interface ToonMaterialOptions {
  color?: THREE.ColorRepresentation;
  map?: THREE.Texture | null;
  emissive?: THREE.ColorRepresentation;
  emissiveIntensity?: number;
  side?: THREE.Side;
  transparent?: boolean;
  opacity?: number;
  rimColor?: THREE.ColorRepresentation;
  rimStrength?: number;
  halftoneStrength?: number;
}

/**
 * Creates a cel-shaded MeshToonMaterial enhanced via onBeforeCompile with:
 * 1) Warm golden-amber cartoon rim highlight so silhouettes pop crisply
 * 2) Subtle screen-space Ben-Day shadow halftone dots in deep shadows
 */
export function createToonMaterial(options: ToonMaterialOptions = {}): THREE.MeshToonMaterial {
  const rimColor = new THREE.Color(options.rimColor ?? COMIC_PALETTE.rimGold);
  const rimStrength = options.rimStrength ?? 0.38;
  const halftoneStrength = options.halftoneStrength ?? 0.16;

  const mat = new THREE.MeshToonMaterial({
    color: options.color ?? 0xffffff,
    map: options.map ?? null,
    gradientMap: getToonGradientMap(),
    emissive: options.emissive !== undefined ? new THREE.Color(options.emissive) : new THREE.Color(0x000000),
    emissiveIntensity: options.emissiveIntensity ?? 1.0,
    side: options.side ?? THREE.FrontSide,
    transparent: options.transparent ?? false,
    opacity: options.opacity ?? 1.0,
  });

  mat.userData.celShaded = true;
  mat.userData.rimStrength = rimStrength;
  mat.userData.halftoneStrength = halftoneStrength;

  const cacheKey = `wild_cel_toon_v1_${rimStrength.toFixed(2)}_${halftoneStrength.toFixed(2)}`;
  mat.customProgramCacheKey = () => cacheKey;

  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = { value: rimColor };
    shader.uniforms.uRimStrength = { value: rimStrength };
    shader.uniforms.uHalftoneStrength = { value: halftoneStrength };

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <common>',
      `#include <common>
      uniform vec3 uRimColor;
      uniform float uRimStrength;
      uniform float uHalftoneStrength;
      `,
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `
      // Cartoon Fresnel rim highlight
      vec3 comicN = normalize( vNormal );
      vec3 comicV = normalize( vViewPosition );
      float rimFactor = pow( 1.0 - clamp( abs( dot( comicN, comicV ) ), 0.0, 1.0 ), 3.0 );
      float rimStep = smoothstep( 0.35, 0.72, rimFactor );
      gl_FragColor.rgb += uRimColor * rimStep * uRimStrength;

      // Subtle screen-space Ben-Day shadow halftone dots in deep shadows
      float lum = dot( gl_FragColor.rgb, vec3( 0.299, 0.587, 0.114 ) );
      float shadowMask = 1.0 - smoothstep( 0.16, 0.38, lum );
      float dotDist = length( fract( gl_FragCoord.xy / 6.0 ) - 0.5 );
      float dotPattern = 1.0 - smoothstep( 0.18, 0.30, dotDist );
      gl_FragColor.rgb *= 1.0 - shadowMask * dotPattern * uHalftoneStrength;

      #include <dithering_fragment>
      `,
    );
  };

  return mat;
}

const outlineMaterialCache = new Map<string, THREE.ShaderMaterial>();

export interface ComicOutlineOptions {
  thickness?: number;
  color?: THREE.ColorRepresentation;
  instanced?: boolean;
}

/**
 * Distance-clamped inverted-hull bold comic ink outline ShaderMaterial.
 * Supports both standard Meshes and InstancedMeshes via USE_INSTANCING defines.
 */
export function createComicOutlineMaterial(options: ComicOutlineOptions = {}): THREE.ShaderMaterial {
  const thickness = options.thickness ?? 0.032;
  const colorObj = new THREE.Color(options.color ?? COMIC_PALETTE.ink);
  const instanced = Boolean(options.instanced);
  const key = `${thickness.toFixed(4)}_${colorObj.getHexString()}_${instanced ? 'i' : 's'}`;

  const cached = outlineMaterialCache.get(key);
  if (cached) return cached;

  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: true,
    uniforms: {
      uThickness: { value: thickness },
      uOutlineColor: { value: colorObj },
    },
    vertexShader: `
      uniform float uThickness;
      void main() {
        #ifdef USE_INSTANCING
          vec4 worldPos = modelMatrix * instanceMatrix * vec4(position, 1.0);
          vec4 mvPos = viewMatrix * worldPos;
        #else
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        #endif
        float dist = length(mvPos.xyz);
        float scaledThickness = uThickness * clamp(dist * 0.08, 0.7, 2.4);
        vec3 extruded = position + normalize(normal) * scaledThickness;
        #ifdef USE_INSTANCING
          gl_Position = projectionMatrix * viewMatrix * modelMatrix * instanceMatrix * vec4(extruded, 1.0);
        #else
          gl_Position = projectionMatrix * modelViewMatrix * vec4(extruded, 1.0);
        #endif
      }
    `,
    fragmentShader: `
      uniform vec3 uOutlineColor;
      void main() {
        gl_FragColor = vec4(uOutlineColor, 1.0);
      }
    `,
  });

  if (instanced) {
    mat.defines = { USE_INSTANCING: '' };
  }
  mat.userData.isComicOutlineMaterial = true;
  outlineMaterialCache.set(key, mat);
  return mat;
}

/**
 * Attaches an inverted-hull comic ink outline mesh as a child of the given Mesh or InstancedMesh.
 */
export function addComicOutline(
  mesh: THREE.Mesh | THREE.InstancedMesh,
  options: { thickness?: number; color?: THREE.ColorRepresentation } = {},
): THREE.Mesh | THREE.InstancedMesh {
  const thickness = options.thickness ?? 0.032;
  const color = options.color ?? COMIC_PALETTE.ink;

  if (mesh instanceof THREE.InstancedMesh) {
    const outlineMat = createComicOutlineMaterial({ thickness, color, instanced: true });
    const outline = new THREE.InstancedMesh(mesh.geometry, outlineMat, mesh.count);
    outline.instanceMatrix.copy(mesh.instanceMatrix);
    outline.instanceMatrix.needsUpdate = true;
    outline.count = mesh.count;
    outline.frustumCulled = mesh.frustumCulled;
    outline.castShadow = false;
    outline.receiveShadow = false;
    outline.userData.isComicOutline = true;
    outline.name = `${mesh.name || 'instanced'}_outline`;
    mesh.add(outline);
    return outline;
  }

  const outlineMat = createComicOutlineMaterial({ thickness, color, instanced: false });
  const outline = new THREE.Mesh(mesh.geometry, outlineMat);
  outline.castShadow = false;
  outline.receiveShadow = false;
  outline.userData.isComicOutline = true;
  outline.name = `${mesh.name || 'mesh'}_outline`;
  mesh.add(outline);
  return outline;
}

/**
 * Restyles a loaded GLB or procedural Three.js Object3D hierarchy with our cel-shaded
 * MeshToonMaterial + distance-clamped inverted-hull bold ink outlines.
 */
export function applyComicStyleToGroup(
  root: THREE.Object3D,
  options: {
    outlineThickness?: number;
    outlineColor?: THREE.ColorRepresentation;
    rimStrength?: number;
    addOutlines?: boolean;
  } = {},
): number {
  const outlineThickness = options.outlineThickness ?? 0.025;
  const outlineColor = options.outlineColor ?? COMIC_PALETTE.ink;
  const rimStrength = options.rimStrength ?? 0.42;
  const shouldOutline = options.addOutlines ?? true;

  const targets: THREE.Mesh[] = [];
  root.traverse((obj) => {
    if (obj.userData.isComicOutline || obj.userData.skipComicRestyle) return;
    if (obj instanceof THREE.Mesh) {
      targets.push(obj);
    }
  });

  let addedOutlines = 0;
  for (const mesh of targets) {
    const convertMat = (src: THREE.Material): THREE.Material => {
      if (src.userData?.celShaded) return src;
      const std = src as THREE.MeshStandardMaterial;
      return createToonMaterial({
        color: std.color ? std.color.clone() : 0xe0d0b8,
        map: std.map ?? null,
        emissive: std.emissive ? std.emissive.clone() : 0x000000,
        emissiveIntensity: std.emissiveIntensity ?? 1.0,
        side: std.side ?? THREE.FrontSide,
        transparent: std.transparent ?? false,
        opacity: std.opacity ?? 1.0,
        rimStrength,
      });
    };

    if (Array.isArray(mesh.material)) {
      mesh.material = mesh.material.map(convertMat);
    } else if (mesh.material) {
      mesh.material = convertMat(mesh.material);
    }

    mesh.castShadow = true;
    mesh.receiveShadow = true;

    const alreadyOutlined = mesh.children.some((c) => c.userData.isComicOutline);
    // Avoid attaching non-skinned ShaderMaterial outline directly to SkinnedMesh
    if (shouldOutline && !alreadyOutlined && !(mesh instanceof THREE.SkinnedMesh)) {
      addComicOutline(mesh, { thickness: outlineThickness, color: outlineColor });
      addedOutlines++;
    }
  }

  return addedOutlines;
}

/**
 * Accurately counts all active comic ink outline meshes in a scene graph.
 */
export function countOutlineMeshes(root: THREE.Object3D): number {
  let count = 0;
  root.traverse((obj) => {
    if (obj.userData.isComicOutline) count++;
  });
  return count;
}

/**
 * Accurately counts all live scene meshes (Mesh / InstancedMesh / SkinnedMesh)
 * rendered with a cel-shaded MeshToonMaterial using our shared 4-band gradientMap.
 */
export function countCelShadedMeshes(root: THREE.Object3D): number {
  const expectedGradient = getToonGradientMap();
  const isValidToon = (mat: THREE.Material | null | undefined): boolean =>
    mat instanceof THREE.MeshToonMaterial &&
    mat.gradientMap === expectedGradient &&
    mat.userData?.celShaded === true;

  let count = 0;
  root.traverse((obj) => {
    if (obj.userData.isComicOutline) return;
    if (obj instanceof THREE.Mesh) {
      const mat = obj.material;
      if (Array.isArray(mat)) {
        if (mat.some(isValidToon)) count++;
      } else if (isValidToon(mat)) {
        count++;
      }
    }
  });
  return count;
}

