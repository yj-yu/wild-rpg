import assert from "node:assert/strict";
import {residentGreeting,RESIDENTS,NPC_IDS,dayPhase,topics,restoreSocial,greet,converse,routeStep,followUp,canMeet,residentPlan,completeMarketTrade,marketErrandStage,advanceMarketErrand,recheckMarketErrand,marketCargoMode,localDetour} from "../gameplay/npc-life.mjs";
assert.equal(RESIDENTS.length,5);assert.equal(NPC_IDS.length,8);
for(const id of NPC_IDS){assert.equal(topics(id).length,2);for(const t of topics(id)){assert.equal(t.length,5);assert.equal(new Set(t.slice(2).map(x=>x[0])).size,3);}}
assert.equal(dayPhase(8),0);assert.equal(dayPhase(13),1);assert.equal(dayPhase(22),2);
const s=restoreSocial(null);assert(greet(s,"tea"));assert.equal(s.tea.visits,1);
const morning=converse(s,"tea",0,8,0);assert.equal(s.tea.bond,1);const evening=converse(s,"tea",0,20,0);assert.notDeepEqual(morning,evening);assert.equal(s.tea.bond,1);
converse(s,"tea",1,20,0);assert.equal(s.tea.bond,2);converse(s,"tea",0,8,1);assert.equal(s.tea.bond,3);assert.deepEqual(restoreSocial(JSON.parse(JSON.stringify(s))),s);
assert.equal(converse(s,"missing",0,12,0),null);
const walk=routeStep([0,0],[3,0],.1,1,()=>true);assert(walk.moved>0&&walk.position[0]>0);assert.equal(routeStep([0,0],[3,0],.1,1,()=>false).moved,0);assert(routeStep([0,0],[.05,0],.1,1,()=>true).arrived);
console.log("NPC daily dialogue, relationship persistence and collision-aware walking passed");

assert.equal(followUp(s,"tea","ledger",2),false);
assert(followUp(s,"tea","later",1));assert.equal(s.tea.bond,4);assert.equal(s.tea.choice,"later");
assert(followUp(s,"tea","ledger",1));assert.equal(s.tea.bond,4);assert.equal(s.tea.choice,"ledger");
assert.equal(followUp(s,"duhan","ledger",1),false);assert.deepEqual(restoreSocial(JSON.parse(JSON.stringify(s))),s);
assert(canMeet([0,0],[2.8,0],[6,6],()=>true));
assert(!canMeet([0,0],[2.8,0],[1,1],()=>true));
assert(!canMeet([0,0],[2.8,0],[6,6],()=>false));
assert(!canMeet([0,0],[.5,0],[6,6],()=>true));
assert(!canMeet([0,0],[5,0],[6,6],()=>true));
console.log("NPC follow-up memory and encounter proximity passed");

assert.equal(restoreSocial({cloth:{tradeDay:"bad"}}).cloth.tradeDay,-1);
assert(completeMarketTrade(s,2));assert.equal(s.cloth.tradeDay,2);assert.equal(s.porter.tradeDay,2);
assert(!completeMarketTrade(s,2));assert(!completeMarketTrade(s,1));assert(!completeMarketTrade(s,-1));
assert.deepEqual(restoreSocial(JSON.parse(JSON.stringify(s))),s);
assert.deepEqual(residentPlan(12,"rain"),{phase:1,wet:true,speed:.65,homeOnly:true});
assert.equal(residentPlan(8,"snow").homeOnly,true);assert.equal(residentPlan(22,"clear").speed,.85);
assert.equal(residentPlan(12,"none").homeOnly,false);
console.log("NPC weather plan and once-per-day market trade persistence passed");

import {clothTransferPose,clothTransferYaw,clothCarryPose} from "../graphics/cloth-bundle.mjs";
const e=restoreSocial(null);
assert.equal(marketErrandStage(e,0),0);assert(!advanceMarketErrand(e,"porter",0));
assert(advanceMarketErrand(e,"cloth",0));assert.equal(marketErrandStage(e,0),1);assert(!advanceMarketErrand(e,"cloth",0));
const resumed=restoreSocial(JSON.parse(JSON.stringify(e)));
assert(advanceMarketErrand(resumed,"porter",0));assert.equal(marketErrandStage(resumed,0),2);
assert.equal(resumed.cloth.errandLoad,2);
assert(!advanceMarketErrand(resumed,"cloth",0));assert(!advanceMarketErrand(resumed,"cloth",0,3));assert.equal(resumed.cloth.bond,0);
assert.equal(resumed.cloth.errandRecheck,true);assert(!advanceMarketErrand(resumed,"cloth",0,2));assert(!recheckMarketErrand(resumed,"cloth",0));assert(!recheckMarketErrand(resumed,"porter",1));assert(recheckMarketErrand(resumed,"porter",0));
assert(advanceMarketErrand(resumed,"cloth",0,2));assert.equal(resumed.cloth.bond,2);assert.equal(resumed.porter.bond,2);
assert(!advanceMarketErrand(resumed,"cloth",0));assert.equal(resumed.cloth.bond,2);
assert.equal(marketErrandStage(resumed,1),0);assert(advanceMarketErrand(resumed,"cloth",1));assert.equal(marketErrandStage(resumed,0),-1);
assert(!advanceMarketErrand(resumed,"porter",0));assert.deepEqual(restoreSocial(JSON.parse(JSON.stringify(resumed))),resumed);
assert.equal(restoreSocial({cloth:{errandStage:9}}).cloth.errandStage,0);
const ground=[0,0,0],back=[2,.83,1];
assert.deepEqual(clothTransferPose(ground,back,4),ground);
const middle=clothTransferPose(ground,back,.6);assert(middle[0]>0&&middle[0]<2&&middle[1]>.4);
assert(Math.abs(clothTransferPose(ground,back,0)[1]-.83)<1e-9);
console.log("NPC daily two-resident errand, order, resume, reward and cloth transfer interpolation passed");

const clearPoint=(x,z)=>Math.hypot(x-3,z)>.8;
const clearSegment=(a,b)=>{const n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.05)||1;for(let i=0;i<=n;i++)if(!clearPoint(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true;};
const detour=localDetour([0,0],[6,0],clearSegment);
assert(detour&&Math.abs(detour[1])>=1.5);assert(clearSegment([0,0],detour));assert(clearSegment(detour,[6,0]));
let position=[0,0],travel=0;
for(const target of [detour,[6,0]]){let reached=false;for(let i=0;i<200;i++){const step=routeStep(position,target,.1,1.1,clearPoint);assert(step.moved<=.11000001);position=step.position;travel+=step.moved;if(step.arrived){reached=true;break;}}assert(reached);}
assert(Math.hypot(position[0]-6,position[1])<.12);assert(travel>6);
assert.equal(localDetour([0,0],[6,0],()=>true),null);assert.equal(localDetour([0,0],[6,0],()=>false),null);assert.equal(localDetour([0,0],[20,0],()=>false),null);
console.log("bounded collision-aware local detour and continuous traversal passed");

for(const d of [1,2,3,100]){
 const v=restoreSocial(null);assert(advanceMarketErrand(v,"cloth",d));assert(advanceMarketErrand(v,"porter",d));
 const n=2+d%3;assert.equal(v.cloth.errandLoad,n);
 const saved=restoreSocial(JSON.parse(JSON.stringify(v)));assert.equal(saved.cloth.errandLoad,n);
 assert(!advanceMarketErrand(saved,"cloth",d,n===2?3:2));assert.equal(saved.cloth.errandStage,2);assert.equal(saved.cloth.bond,0);
 const again=restoreSocial(JSON.parse(JSON.stringify(saved)));assert(again.cloth.errandRecheck);assert(!advanceMarketErrand(again,"cloth",d,n));assert(recheckMarketErrand(again,"porter",d));assert(!recheckMarketErrand(again,"porter",d));assert(advanceMarketErrand(again,"cloth",d,n));assert.equal(again.cloth.bond,2);
 assert(recheckMarketErrand(saved,"porter",d));assert(advanceMarketErrand(saved,"cloth",d,n));assert.equal(saved.cloth.bond,2);assert(!advanceMarketErrand(saved,"cloth",d,n));
}
const legacy=restoreSocial({cloth:{errandDay:9,errandStage:2}});assert.equal(legacy.cloth.errandLoad,2);assert(advanceMarketErrand(legacy,"cloth",9,2));
assert.equal(clothTransferYaw(0,1,4),0);assert(Math.abs(clothTransferYaw(0,1,0)-1)<1e-9);
assert(Math.abs(clothTransferYaw(Math.PI-.1,-Math.PI+.1,.6)-Math.PI)<1e-9);
console.log("saved market quantity choices, legacy migration and smooth cloth rotation passed");

assert(residentPlan(22,"clear").homeOnly);assert(!residentPlan(8,"clear").homeOnly);
assert.equal(marketCargoMode(3,1,false,-1,2,12,14),"meeting");
assert.equal(marketCargoMode(3,1,true,-1,2,12,14),"hidden");
assert.equal(marketCargoMode(0,2,true,2,2,12,60),"carry");
assert.equal(marketCargoMode(0,1,false,2,3,12,14),"hidden");
assert.equal(marketCargoMode(0,1,false,2,2,45,14),"hidden");
const resting=clothCarryPose([2,1,3],0,9,false);assert.deepEqual(resting,{position:[2,1.83,2.73],roll:0});
const carrying=clothCarryPose([2,1,3],Math.PI/2,.1625,true);assert(Math.abs(carrying.position[0]-1.73)<1e-9);assert(carrying.position[1]>1.83&&carrying.position[1]<1.85);assert(Math.abs(carrying.roll-.025)<1e-9);
console.log("persisted recheck, evening rest and carrier-relative cargo pose passed");

{
 const a={};
 const wave=(d,busy=false,visible=true)=>residentGreeting(a,d,.1,()=>visible,busy);
 assert(!wave(2.4));assert(!a.nearPlayer);
 assert(!wave(2,false,false));assert(a.nearPlayer);
 assert(wave(2));assert(wave(2.5));assert(a.nearPlayer);
 assert(!wave(1.8,true));assert(!wave(3));assert(!a.nearPlayer);
 assert(!wave(2),"no immediate replay after re-entry");
 for(let i=0;i<130;i++)wave(3);
 assert(wave(2));for(let i=0;i<180;i++)wave(2);
 assert(!wave(2),"one greeting per approach");
 assert(!wave(90));assert(!a.nearPlayer);
}
