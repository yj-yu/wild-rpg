import assert from "node:assert/strict";
import {RESIDENTS,NPC_IDS,dayPhase,topics,restoreSocial,greet,converse,routeStep} from "../gameplay/npc-life.mjs";
assert.equal(RESIDENTS.length,4);assert.equal(NPC_IDS.length,7);
for(const id of NPC_IDS){assert.equal(topics(id).length,2);for(const t of topics(id)){assert.equal(t.length,5);assert.equal(new Set(t.slice(2).map(x=>x[0])).size,3);}}
assert.equal(dayPhase(8),0);assert.equal(dayPhase(13),1);assert.equal(dayPhase(22),2);
const s=restoreSocial(null);assert(greet(s,"tea"));assert.equal(s.tea.visits,1);
const morning=converse(s,"tea",0,8,0);assert.equal(s.tea.bond,1);const evening=converse(s,"tea",0,20,0);assert.notDeepEqual(morning,evening);assert.equal(s.tea.bond,1);
converse(s,"tea",1,20,0);assert.equal(s.tea.bond,2);converse(s,"tea",0,8,1);assert.equal(s.tea.bond,3);assert.deepEqual(restoreSocial(JSON.parse(JSON.stringify(s))),s);
assert.equal(converse(s,"missing",0,12,0),null);
const walk=routeStep([0,0],[3,0],.1,1,()=>true);assert(walk.moved>0&&walk.position[0]>0);assert.equal(routeStep([0,0],[3,0],.1,1,()=>false).moved,0);assert(routeStep([0,0],[.05,0],.1,1,()=>true).arrived);
console.log("NPC daily dialogue, relationship persistence and collision-aware walking passed");
