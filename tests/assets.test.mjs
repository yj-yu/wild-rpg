import assert from "node:assert/strict";
import fs from "node:fs";
import {createRequire} from "node:module";
import {buildHwashin,buildHwashinComplex} from "../graphics/hwashin.mjs";
import {buildTram381} from "../graphics/tram381.mjs";
import {buildPartMeshes} from "../graphics/part-meshes.mjs";
const T=createRequire(import.meta.url)("../vendor/three.min.js");
assert.equal(T.REVISION,"160");
const evidence=JSON.parse(fs.readFileSync(new URL("../historical-map/evidence.json",import.meta.url),"utf8"));
assert.equal(evidence.era,1938);
const ids=new Set(evidence.sources.map(s=>s.id));
assert.equal(ids.size,evidence.sources.length);
for(const obj of [...evidence.landmarks,...evidence.routes,...evidence.vehicles])for(const id of obj.sourceIds)assert(ids.has(id));
assert.equal(evidence.landmarks.find(o=>o.id==="hwasin").verified.eastWingFloors,5);
const basic=buildHwashin(),complex=buildHwashinComplex(),tram=buildTram381();
assert.equal(basic.parts.length,190);assert.equal(complex.parts.length,261);assert.equal(complex.wingFloors,5);assert.equal(complex.verifiedFloors,6);assert.equal(complex.collisionBoxes.length,2);
assert.throws(()=>buildHwashinComplex({wingWidth:1}));
assert.equal(tram.parts.filter(p=>/^door-[-1]+-\d$/.test(p.id)).length,6);assert.equal(tram.verifiedRoute,null);
for(const model of [complex,tram]){
 assert.equal(model.parts.length,new Set(model.parts.map(p=>p.id)).size);
 const group=buildPartMeshes(T,model);assert.equal(group.children.reduce((n,o)=>n+o.count,0),model.parts.length);
 const bounds=new T.Box3().setFromObject(group);assert(!bounds.isEmpty());assert([...bounds.min.toArray(),...bounds.max.toArray()].every(Number.isFinite));assert(Math.abs(bounds.min.y)<1e-5);
 assert(group.children.length<=10);
 console.log(model.id,model.parts.length+" parts",group.children.length+" batches");
}
assert.throws(()=>buildPartMeshes(T,{id:"invalid",parts:[{id:"x",center:[0,0,0],size:[1,0,1],material:"stone"}]}));
console.log("WILD asset/data tests passed");
