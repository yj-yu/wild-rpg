import assert from "node:assert/strict";
import {surfacePixels,surfaceReliefPixels,applyPeriodSurface} from "../graphics/period-materials.mjs";
import {createRequire} from "node:module";
const T=createRequire(import.meta.url)("../vendor/three.min.js");
for(const kind of ["brick","plaster","stone","wood","roof","metal"]){
 const a=surfacePixels(kind);assert.equal(a.length,128*128*4);assert.deepEqual(a,surfacePixels(kind));
 let lo=255,hi=0;for(let i=0;i<a.length;i+=4){lo=Math.min(lo,a[i]);hi=Math.max(hi,a[i]);assert.equal(a[i+3],255);}
 assert(hi-lo>=5);
}
assert.throws(()=>surfacePixels("unknown"));
const m=new T.MeshStandardMaterial();assert(applyPeriodSurface(T,m,"period-brick"));
const shader={uniforms:{},vertexShader:"#include <project_vertex>",fragmentShader:"#include <map_fragment>\n#include <roughnessmap_fragment>\n#include <normal_fragment_maps>\n#include <aomap_fragment>"};
m.onBeforeCompile(shader);assert(shader.vertexShader.includes("instanceMatrix*wildPosition"));assert(shader.fragmentShader.includes("vWildWorld/wildScale"));assert(shader.uniforms.wildSurface.value.isDataTexture);assert(!applyPeriodSurface(T,m,"period-brick"));
console.log("period surface data and shader hook tests passed");

for(const kind of ["brick","plaster","stone","wood","roof","metal"]){const h=surfaceReliefPixels(kind,256);assert.equal(h.length,256*256);assert.deepEqual(h,surfaceReliefPixels(kind,256));assert(Math.max(...h)-Math.min(...h)>4);}
const h=surfaceReliefPixels("brick",256);assert(h[0]<h[9*256+30],"mortar should be recessed");
assert.equal(shader.uniforms.wildSurface.value.image.width,256);assert(shader.uniforms.wildRelief.value>0);assert(shader.fragmentShader.includes("dFdx(wildHeight)"));assert(shader.fragmentShader.includes("roughnessFactor=clamp"));assert(shader.vertexShader.includes("vWildWorld=wildPosition.xyz"));
console.log("period relief data and shader injection checks passed");

assert(shader.fragmentShader.includes("wildWeather"));assert(shader.fragmentShader.includes("reflectedLight.indirectDiffuse*=mix"));assert.equal(m.customProgramCacheKey(),"wild-period-triplanar-relief-v3");

const fabric=surfacePixels('cloth',256),fabricHeight=surfaceReliefPixels('cloth',256);
assert.equal(fabric.length,256*256*4);assert(Math.max(...fabricHeight)-Math.min(...fabricHeight)>50);
const fabricMaterial=new T.MeshStandardMaterial();assert(applyPeriodSurface(T,fabricMaterial,'woven-cloth'));assert.equal(fabricMaterial.userData.periodSurface.scale,.064);assert.equal(fabricMaterial.userData.periodSurface.relief,.00045);
console.log('original woven fabric relief and physical scale passed');
