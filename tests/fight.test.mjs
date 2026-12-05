import assert from "node:assert/strict";
import {fighter,start,tick,phase,strike,result,input,consumeBuffer,roundWinner,scoreRound,teamWinner,selectTarget,inAttackArc,setGuardIntent,AI_STYLES,aiStyle,aiDecision,aiAdvance} from "../gameplay/fight-state.mjs";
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

const team=[fighter(),fighter(),fighter()],foes=[fighter(),fighter(),fighter()];
assert.equal(teamWinner(team,foes,10),null);
team[0].hp=0;assert.equal(teamWinner(team,foes,10),null);
foes.forEach(f=>f.hp=0);assert.equal(teamWinner(team,foes,10),"won");
foes[0].hp=100;assert.equal(teamWinner(team,foes,0),"won");
team.forEach(f=>f.hp=0);assert.equal(teamWinner(team,foes,10),"lost");
const actors=[{id:"p",team:0,f:fighter(),x:0,z:0},{id:"friend",team:0,f:fighter(),x:.1,z:0},{id:"a",team:1,f:fighter(),x:1,z:0},{id:"b",team:1,f:fighter(),x:2,z:0}];
assert.equal(selectTarget(actors,actors[0]),"a");
assert.equal(selectTarget(actors,actors[0],"b"),"b");
assert.equal(selectTarget(actors,actors[0],"a",true),"b");
assert.equal(selectTarget(actors,actors[0],"b",true),"a");
actors[2].f.hp=0;assert.equal(selectTarget(actors,actors[0],"a"),"b");
actors[3].f.hp=0;assert.equal(selectTarget(actors,actors[0]),null);
console.log("shared team outcomes and live opposing target selection passed");

// No homing through a flank or behind the original attack heading.
assert(inAttackArc(0,0,1));assert(!inAttackArc(0,0,-1));
assert(inAttackArc(Math.PI/2,1,0));assert(!inAttackArc(Math.PI/2,-1,0));
assert(inAttackArc(0,Math.sqrt(3),1));assert(!inAttackArc(0,2,1));
assert(inAttackArc(2*Math.PI,0,1));assert(inAttackArc(0,0,0));
assert(!inAttackArc(NaN,0,1));assert(!inAttackArc(0,Infinity,1));assert(!inAttackArc(0,0,1,-1));
const flank=fighter(),runner=fighter();assert(start(flank,"heavy"));for(let i=0;i<4;i++)tick(flank,.09);
assert.equal(strike(flank,runner,1,inAttackArc(0,1,0)),"miss");assert.equal(runner.hp,100);assert(!flank.confirmed);
console.log("committed attack arc and footwork whiff passed");

// Holding guard through depletion, a guard break or a blocked input must not
// silently re-arm a fresh perfect guard. A release and new press restores it.
const held=fighter(100,20);
assert(setGuardIntent(held,true));tick(held,.1);tick(held,.1);
assert(setGuardIntent(held,true));assert(held.guardAge>=.2);
held.stamina=.1;tick(held,.1);assert(!held.guard);assert(held.guardHeld);
tick(held,.1);assert(held.stamina>0);assert(!setGuardIntent(held,true));
assert(!setGuardIntent(held,false));assert(setGuardIntent(held,true));assert.equal(held.guardAge,0);
const broken=fighter(100,5),breaker=fighter();
assert(setGuardIntent(broken,true));tick(broken,.1);tick(broken,.1);
assert(start(breaker,"jab"));tick(breaker,.1);tick(breaker,.03);
assert.equal(strike(breaker,broken,1),"break");assert(broken.guardHeld);
for(let i=0;i<7;i++){tick(broken,.1);assert(!setGuardIntent(broken,true));}
assert.equal(broken.stun,0);assert(broken.stamina>0);
setGuardIntent(broken,false);assert(setGuardIntent(broken,true));assert.equal(broken.guardAge,0);
const early=fighter();assert(start(early,"jab"));assert(!setGuardIntent(early,true));
for(let i=0;i<6;i++)tick(early,.1);
assert(!early.move);assert(!setGuardIntent(early,true));
setGuardIntent(early,false);assert(setGuardIntent(early,true));
console.log("held guard break, recovery and fresh input regression passed");

// Distinct fictional opponents and recruited crew use the same combat engine.
assert.equal(aiStyle("brawler"),"pressure");assert.equal(aiStyle("keeper"),"counter");assert.equal(aiStyle("scout"),"footwork");
assert.equal(new Set([0,1,2].map(slot=>aiStyle(null,1,slot))).size,3);
const brain=fighter(),threat=fighter();
assert.equal(aiDecision(brain,threat,1.4,"pressure",0),"jab");
assert.equal(aiDecision(brain,threat,1.4,"pressure",2),"heavy");
assert.equal(aiDecision(brain,threat,1.4,"counter",1),"heavy");
assert.equal(aiDecision(brain,threat,1.4,"footwork",2),"jab");
assert(start(threat,"heavy"));
assert.equal(aiDecision(brain,threat,1.4,"counter",0),"guard");
assert.equal(aiDecision(brain,threat,1.4,"footwork",0),"dodge");
assert.equal(aiDecision(brain,threat,4,"counter",0),"wait");
assert.equal(aiDecision(brain,threat,1.4,"pressure",0,true),"wait");
brain.stamina=3;assert.equal(aiDecision(brain,threat,1.4,"counter",0),"wait");
brain.stamina=100;brain.meter=100;assert.equal(aiDecision(brain,threat,1.4,"pressure",0),"special");
brain.stun=.2;assert.equal(aiDecision(brain,threat,1.4,"counter",0),"wait");
brain.stun=0;brain.hp=0;assert.equal(aiDecision(brain,threat,1.4,"pressure",0),"wait");
console.log("fictional rival styles, crew specialties, defensive decisions and stamina limits passed");

// Range-aware rival decisions and distinct movement personalities use the same action rules.
const spacing=fighter(),stationary=fighter();
assert.equal(aiAdvance(spacing,1.4,"pressure"),1);
assert.equal(aiAdvance(spacing,1.4,"counter"),0);
assert.equal(aiAdvance(spacing,1.4,"footwork"),0);
assert.equal(aiAdvance(spacing,.8,"footwork"),-.65);
assert.equal(aiAdvance(spacing,.8,"pressure"),0);
assert.equal(aiAdvance(spacing,0,"footwork"),0);
assert.equal(aiAdvance(spacing,NaN,"counter"),0);
assert.equal(aiDecision(spacing,stationary,1.7,"pressure",2),"heavy");
assert.equal(aiDecision(spacing,stationary,1.7,"pressure",0),"wait");
assert.equal(aiDecision(spacing,stationary,1.8,"pressure",2),"wait");
spacing.meter=100;assert.equal(aiDecision(spacing,stationary,2,"pressure",0),"special");
assert.equal(aiDecision(spacing,stationary,2.2,"pressure",0),"wait");
assert.equal(aiDecision(spacing,stationary,2,"pressure",0,true),"wait");
assert.equal(new Set(Object.values(AI_STYLES).map(x=>x.jacket)).size,3);
assert(start(spacing,"jab"));assert.equal(aiAdvance(spacing,3,"pressure"),0);
const guarding=fighter();setGuardIntent(guarding,true);assert.equal(aiAdvance(guarding,3,"counter"),0);
console.log("rival spacing, attack-specific ranges and original costume palette passed");
