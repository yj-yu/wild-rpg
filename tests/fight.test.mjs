import assert from "node:assert/strict";
import {fighter,start,tick,phase,strike,result,input,consumeBuffer,roundWinner,scoreRound} from "../gameplay/fight-state.mjs";
const p=fighter(),e=fighter();
assert(start(p,"jab"));assert.equal(p.stamina,93);assert(!start(p,"heavy"));assert.equal(phase(p),"windup");assert.equal(strike(p,e,1),null);
tick(p,.1);tick(p,.03);assert.equal(phase(p),"active");assert.equal(strike(p,e,1),"hit");assert.equal(e.hp,91);assert.equal(strike(p,e,1),null);assert.equal(p.combo,1);
for(let i=0;i<5;i++)tick(p,.1);assert.equal(p.move,null);assert(start(p,"heavy"));for(let i=0;i<4;i++)tick(p,.09);e.guard=true;e.guardAge=.3;e.stun=0;assert.equal(strike(p,e,1),"block");assert(e.hp<91&&e.hp>80);
const d=fighter(),a=fighter();assert(start(a,"jab"));tick(a,.1);tick(a,.03);assert(start(d,"dodge"));tick(d,.03);assert.equal(strike(a,d,1),"evaded");assert.equal(d.hp,100);
const m=fighter(),n=fighter();assert(start(m,"jab"));tick(m,.1);tick(m,.03);assert.equal(strike(m,n,4),"miss");assert.equal(n.hp,100);
const x=fighter(),y=fighter();y.hp=1;assert(start(x,"jab"));tick(x,.1);tick(x,.03);assert.equal(strike(x,y,1),"hit");assert.equal(result(x,y),"won");assert.equal(y.hp,0);assert(!start(y,"jab"));
console.log("real-time fight action, range, guard, dodge, cooldown and KO tests passed");

const chain=fighter(),rival=fighter();assert(start(chain,"jab"));tick(chain,.1);tick(chain,.03);assert.equal(strike(chain,rival,1),"hit");assert.equal(chain.meter,18);assert.equal(input(chain,"heavy"),"buffered");tick(chain,.1);assert(consumeBuffer(chain));assert.equal(chain.move,"heavy");assert.equal(chain.buffer,null);
const whiff=fighter(),target=fighter();assert(start(whiff,"jab"));tick(whiff,.1);tick(whiff,.03);assert.equal(strike(whiff,target,5),"miss");tick(whiff,.1);assert(!start(whiff,"heavy"));
const perfect=fighter(),attacker=fighter();perfect.guard=true;assert(start(attacker,"jab"));tick(attacker,.1);tick(attacker,.03);assert.equal(strike(attacker,perfect,1),"perfect");assert.equal(perfect.hp,100);assert.equal(perfect.meter,24);
const superF=fighter();assert(!start(superF,"special"));superF.meter=100;assert(start(superF,"special"));assert.equal(superF.meter,0);assert.equal(superF.stamina,80);
const timed=fighter(),other=fighter();other.hp=40;assert.equal(roundWinner(timed,other,1),null);assert.equal(roundWinner(timed,other,0),"won");
let score={round:0,player:0,rival:0,outcome:null};score=scoreRound(score,"won");assert.equal(score.outcome,null);score=scoreRound(score,"lost");score=scoreRound(score,"won");assert.equal(score.outcome,"won");assert.equal(score.round,3);
let draw={round:0,player:0,rival:0,outcome:null};for(let i=0;i<3;i++)draw=scoreRound(draw,"draw");assert.equal(draw.outcome,"draw");
console.log("arcade confirmed chain, buffer, perfect guard, super meter and round tests passed");

// A perfect guard interrupts the attacker and discards a queued follow-up.
const punish=fighter(), defender=fighter();assert(start(punish,"jab"));tick(punish,.1);tick(punish,.03);assert.equal(input(punish,"heavy"),"buffered");defender.guard=true;assert.equal(strike(punish,defender,1),"perfect");assert.equal(punish.move,null);assert.equal(punish.buffer,null);assert.equal(phase(punish),"stun");assert.equal(defender.hp,100);assert(!start(punish,"jab"));assert(!consumeBuffer(punish));for(let i=0;i<4;i++)tick(punish,.1);assert.equal(phase(punish),"idle");assert(start(punish,"jab"));
// Normal hit also interrupts an existing move and clears stale guard/queue state.
const first=fighter(), interrupted=fighter();assert(start(first,"jab"));assert(start(interrupted,"heavy"));assert.equal(input(interrupted,"jab"),"buffered");tick(first,.1);tick(first,.03);assert.equal(strike(first,interrupted,1),"hit");assert.equal(interrupted.move,null);assert.equal(interrupted.buffer,null);assert.equal(interrupted.guardAge,0);assert.equal(phase(interrupted),"stun");assert(!consumeBuffer(interrupted));console.log("interrupt, punish window and stale input regressions passed");
