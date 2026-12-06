import assert from "node:assert/strict";
import {restoreShelter,shelterStep} from "../gameplay/shelter-state.mjs";
import {sampleRegional,buildHorizon} from "../graphics/terrain-horizon.mjs";
import {createRequire} from "node:module";
const T=createRequire(import.meta.url)("../vendor/three.min.js");
let s=restoreShelter(null);assert.equal(shelterStep(s,"collect","market"),null);assert.equal(shelterStep(s,"meet","market"),null);
s=shelterStep(s,"meet","shelter");s=shelterStep(s,"collect","market");assert.equal(shelterStep(s,"meal","market"),null);
s=shelterStep(s,"repair","shelter");assert.deepEqual(s,{stage:3,choice:"repair"});assert.equal(shelterStep(s,"meal","shelter"),null);assert.deepEqual(restoreShelter(s),s);
const d={n:2,bounds:[0,0,10,10],v:[20,30,40,50]};assert.equal(sampleRegional(d,5,5),35);
const horizon={n:81,bounds:[-3500,-3500,3510,3510],v:Array.from({length:6561},(_,i)=>50+Math.floor(i/81)*2+i%81)};
const K={T,D:{horizon},bounds:[0,0,10,10],BASE:20,hAt:(x,z)=>x+z,scene:new T.Scene()};
const result=buildHorizon(K),pos=result.mesh.geometry.getAttribute("position");
assert.equal(result.vertices,4*81*33);
for(let i=0;i<81;i++){assert(Math.abs(pos.getY(i)-pos.getX(i)-pos.getZ(i))<.0001);}
assert([...pos.array].every(Number.isFinite));
assert.equal(result.mesh.geometry.index.count,61440);
const normal=result.mesh.geometry.getAttribute("normal");
const close=(a,b)=>assert(Math.abs(a-b)<.001);
for(let side=0;side<4;side++){
 for(let j=0;j<=32;j++){
  const left=side*2673+j*81+80,right=((side+1)%4)*2673+j*81;
  for(const key of ["getX","getY","getZ"]){close(pos[key](left),pos[key](right));close(normal[key](left),normal[key](right));}
 }
 for(let i=0;i<=80;i++){
  const k=side*2673+i,outer=side*2673+32*81+i;
  close(pos.getY(k),K.hAt(pos.getX(k),pos.getZ(k)));
  close(pos.getY(outer),sampleRegional(horizon,pos.getX(outer),pos.getZ(outer))-K.BASE);
 }
}
console.log("shelter state, regional DEM interpolation and boundary stitching passed");
