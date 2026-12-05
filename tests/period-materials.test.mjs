import assert from "node:assert/strict";
import {surfacePixels,applyPeriodSurface} from "../graphics/period-materials.mjs";
import {createRequire} from "node:module";
const T=createRequire(import.meta.url)("../vendor/three.min.js");
for(const kind of ["brick","plaster","stone","wood","roof","metal"]){
 const a=surfacePixels(kind);assert.equal(a.length,128*128*4);assert.deepEqual(a,surfacePixels(kind));
 let lo=255,hi=0;for(let i=0;i<a.length;i+=4){lo=Math.min(lo,a[i]);hi=Math.max(hi,a[i]);assert.equal(a[i+3],255);}
 assert(hi-lo>=5);
}
assert.throws(()=>surfacePixels("unknown"));
const m=new T.MeshStandardMaterial();assert(applyPeriodSurface(T,m,"period-brick"));
const shader={uniforms:{},vertexShader:"#include <project_vertex>",fragmentShader:"#include <map_fragment>"};
m.onBeforeCompile(shader);assert(shader.vertexShader.includes("instanceMatrix*wildPosition"));assert(shader.fragmentShader.includes("vWildWorld/wildScale"));assert(shader.uniforms.wildSurface.value.isDataTexture);assert(!applyPeriodSurface(T,m,"period-brick"));
console.log("period surface data and shader hook tests passed");
