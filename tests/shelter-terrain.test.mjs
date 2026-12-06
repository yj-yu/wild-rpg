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
assert(result.mesh.geometry.index.count>0);
console.log("shelter state, regional DEM interpolation and boundary stitching passed");
