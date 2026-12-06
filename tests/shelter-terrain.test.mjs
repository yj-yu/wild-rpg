import assert from "node:assert/strict";
import {restoreShelter,shelterStep} from "../gameplay/shelter-state.mjs";
import {sampleRegional,buildHorizon} from "../graphics/terrain-horizon.mjs";
import {createRequire} from "node:module";
const T=createRequire(import.meta.url)("../vendor/three.min.js");
let s=restoreShelter(null);assert.equal(shelterStep(s,"collect","market"),null);assert.equal(shelterStep(s,"meet","market"),null);
s=shelterStep(s,"meet","shelter");s=shelterStep(s,"collect","market");assert.equal(shelterStep(s,"meal","market"),null);
s=shelterStep(s,"repair","shelter");assert.deepEqual(s,{stage:3,choice:"repair"});assert.equal(shelterStep(s,"meal","shelter"),null);assert.deepEqual(restoreShelter(s),s);
assert.equal(shelterStep(s,"check","shelter"),null);
const done=shelterStep(s,"check","helper");assert.deepEqual(done,{stage:4,choice:"repair"});
assert.deepEqual(restoreShelter(done),done);assert.equal(shelterStep(done,"check","helper"),null);
const meal=shelterStep({stage:2,choice:null},"meal","shelter");
assert.deepEqual(shelterStep(meal,"check","helper"),{stage:4,choice:"meal"});
assert.deepEqual(restoreShelter({stage:4,choice:"invalid"}),{stage:2,choice:null});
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
const ground=new T.PlaneGeometry(10,10,80,80);ground.rotateX(-Math.PI/2);
const gp=ground.getAttribute("position");
for(let i=0;i<gp.count;i++){const x=gp.getX(i)+5,z=gp.getZ(i)+5;gp.setXYZ(i,x,K.hAt(x,z),z);}
ground.computeVertexNormals();K.ground=new T.Mesh(ground);
const joined=buildHorizon(K).mesh.geometry.getAttribute("normal"),gn=ground.getAttribute("normal");
for(let side=0;side<4;side++)for(let i=0;i<=80;i++){
 const k=side*2673+i,g=side===0?i:side===1?i*81+80:side===2?80*81+80-i:(80-i)*81;
 for(const key of ["getX","getY","getZ"])close(joined[key](k),gn[key](g));
}
console.log("shelter state, regional DEM interpolation and boundary stitching passed");
