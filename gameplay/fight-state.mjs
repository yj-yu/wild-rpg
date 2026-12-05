// WILD original arcade rules; fictional consensual bouts only.
// Deterministic action state can also be reused by an independent authoritative server.
export const ACTIONS=Object.freeze({
 jab:{windup:.12,active:.10,recovery:.24,cost:7,damage:9,range:1.65},
 heavy:{windup:.34,active:.12,recovery:.44,cost:16,damage:19,range:1.75},
 dodge:{windup:0,active:.24,recovery:.22,cost:12,damage:0,range:0},
 special:{windup:.23,active:.16,recovery:.58,cost:20,damage:30,range:2.1,meter:100}
});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function fighter(hp=100,stamina=100,power=1){
 return {hp,maxHP:hp,stamina,maxStamina:stamina,power:clamp(power,1,12),move:null,t:0,hit:false,guard:false,guardHeld:false,stun:0,combo:0,comboTime:0,last:"",meter:0,guardAge:0,confirmed:false,buffer:null,bufferTime:0};
}
export function start(f,action){
 const a=Object.hasOwn(ACTIONS,action)?ACTIONS[action]:null;
 if(!a||f.hp<=0||f.stun>0||f.stamina<a.cost||f.meter<(a.meter||0))return false;
 let cancel=false;
 if(f.move){
  const chain=(f.move==="jab"&&action==="heavy")||(f.move==="heavy"&&action==="special");
  if(!chain||!f.confirmed||phase(f)!=="recovery")return false;
  cancel=true;
 }
 f.stamina-=a.cost;f.meter-=a.meter||0;f.move=action;f.t=cancel?Math.max(0,a.windup-.075):0;f.hit=false;f.confirmed=false;f.guard=false;f.guardAge=0;f.buffer=null;f.bufferTime=0;return true;
}
// A held input cannot create a new perfect-guard window after a break, stun or action.
export function setGuardIntent(f,held){
 held=!!held;
 if(!held){f.guardHeld=false;f.guard=false;f.guardAge=0;return false;}
 const rising=!f.guardHeld;f.guardHeld=true;
 if(f.hp<=0||f.stun>0||f.move||f.stamina<=0){f.guard=false;f.guardAge=0;return false;}
 if(rising){f.guard=true;f.guardAge=0;}
 return f.guard;
}
export function tick(f,dt){
 dt=clamp(dt,0,.1);f.guardAge=f.guard?f.guardAge+dt:0;f.bufferTime=Math.max(0,f.bufferTime-dt);if(!f.bufferTime)f.buffer=null;
 f.stun=Math.max(0,f.stun-dt);f.comboTime=Math.max(0,f.comboTime-dt);if(!f.comboTime)f.combo=0;
 if(f.move){const a=ACTIONS[f.move];f.t+=dt;if(f.t>=a.windup+a.active+a.recovery){f.move=null;f.t=0;f.hit=false;f.confirmed=false;}}
 else if(!f.guard)f.stamina=Math.min(f.maxStamina,f.stamina+dt*13);
 else{f.stamina=Math.max(0,f.stamina-dt*5);if(f.stamina===0){f.guard=false;f.guardAge=0;}}
}
export function phase(f){
 if(!f.move)return f.stun>0?"stun":f.guard?"guard":"idle";
 const a=ACTIONS[f.move];return f.t<a.windup?"windup":f.t<a.windup+a.active?"active":"recovery";
}
function interrupt(f,stun){
 f.stun=Math.max(f.stun,stun);f.move=null;f.t=0;f.hit=false;f.confirmed=false;f.buffer=null;f.bufferTime=0;f.guard=false;f.guardAge=0;
}
export function strike(a,b,distance,facing=true){
 if(!a.move||a.move==="dodge"||a.hit||phase(a)!=="active"||a.hp<=0||b.hp<=0)return null;
 a.hit=true;const spec=ACTIONS[a.move];
 if(!facing||!Number.isFinite(distance)||distance>spec.range){a.last="miss";return "miss";}
 if(b.move==="dodge"&&phase(b)==="active"){a.last="evaded";b.meter=Math.min(100,b.meter+14);return "evaded";}
 let damage=Math.max(1,Math.round((spec.damage+Math.floor(a.power*.7))*(1-Math.min(.36,Math.max(0,a.combo-1)*.09)))+Math.min(3,a.combo)*2);
 if(b.guard&&!b.move&&b.stun===0&&b.guardAge<=.12){b.last="perfect";b.meter=Math.min(100,b.meter+24);interrupt(a,.30);a.last="perfect";return "perfect";}
 if(b.guard&&!b.move&&b.stun===0){const drain=a.move==="special"?28:a.move==="heavy"?19:9;
  b.stamina=Math.max(0,b.stamina-drain);damage=Math.ceil(damage*.2);
  if(b.stamina===0){b.guard=false;b.stun=.55;b.last="break";}else b.last="block";
 }else{interrupt(b,a.move==="special"?.42:a.move==="heavy"?.29:.13);b.last="hit";a.combo=Math.min(8,a.combo+1);a.comboTime=1.6;a.confirmed=true;}
 b.hp=Math.max(0,b.hp-damage);if(a.move!=="special")a.meter=Math.min(100,a.meter+(b.last==="hit"?18:7));
 b.meter=Math.min(100,b.meter+Math.ceil(damage*.45));a.last=b.last;return b.last;
}
export function result(p,e){if(p.hp===0&&e.hp===0)return "draw";return e.hp===0?"won":p.hp===0?"lost":null;}
export function input(f,action){
 if(start(f,action))return "started";
 if(!Object.hasOwn(ACTIONS,action)||f.hp<=0||f.stun>0||f.stamina<ACTIONS[action].cost||f.meter<(ACTIONS[action].meter||0))return null;
 f.buffer=action;f.bufferTime=.18;return "buffered";
}
export function consumeBuffer(f){if(!f.buffer||f.bufferTime<=0)return false;return start(f,f.buffer);}
export function roundWinner(p,e,seconds){
 const ko=result(p,e);if(ko)return ko;if(seconds>0)return null;
 const a=p.hp/p.maxHP,b=e.hp/e.maxHP;return Math.abs(a-b)<.0001?"draw":a>b?"won":"lost";
}
export function scoreRound(score,winner){
 if(!["won","lost","draw"].includes(winner))return {...score};
 const next={...score,round:score.round+1,player:score.player+(winner==="won"?1:0),rival:score.rival+(winner==="lost"?1:0)};
 next.outcome=next.player>=2?"won":next.rival>=2?"lost":next.round>=3?(next.player===next.rival?"draw":next.player>next.rival?"won":"lost"):null;return next;
}

// Every combatant uses the same action state, irrespective of team size.
export function teamWinner(allies,rivals,seconds){
 const alive=a=>a.some(f=>f.hp>0);
 const a=alive(allies),b=alive(rivals);
 if(!a&&!b)return "draw";if(!b)return "won";if(!a)return "lost";if(seconds>0)return null;
 const ratio=t=>t.reduce((n,f)=>n+Math.max(0,f.hp),0)/Math.max(1,t.reduce((n,f)=>n+f.maxHP,0));
 const delta=ratio(allies)-ratio(rivals);return Math.abs(delta)<.0001?"draw":delta>0?"won":"lost";
}
// Selection is stable for the duration of an action, and never includes allies or defeated actors.
export function selectTarget(actors,source,preferred=null,cycle=false){
 const pool=actors.filter(a=>a.id!==source.id&&a.team!==source.team&&a.f.hp>0)
   .sort((a,b)=>Math.hypot(a.x-source.x,a.z-source.z)-Math.hypot(b.x-source.x,b.z-source.z)||a.id.localeCompare(b.id));
 if(!pool.length)return null;
 const i=pool.findIndex(a=>a.id===preferred);
 return cycle?pool[(i+1)%pool.length].id:i>=0?pool[i].id:pool[0].id;
}

// Attacks commit to a heading at input time. WORLD yaw zero faces +Z.
// A target that steps outside the forward cone during windup can evade by footwork.
export function inAttackArc(yaw,dx,dz,halfAngle=Math.PI/3){
 if(![yaw,dx,dz,halfAngle].every(Number.isFinite)||halfAngle<0||halfAngle>Math.PI)return false;
 const d=Math.hypot(dx,dz);if(d<1e-6)return true;
 return (Math.sin(yaw)*dx+Math.cos(yaw)*dz)/d>=Math.cos(halfAngle)-1e-9;
}

// Original fictional sparring styles: the same actions, costs and hit rules for all actors.
// A decision is made on a bounded cadence, not by reading the player's raw input.
export const AI_STYLES=Object.freeze({
 pressure:Object.freeze({label:Object.freeze(["압박형","Pressure"]),pattern:Object.freeze(["jab","jab","heavy"]),pause:.48,speed:1.9,spacing:1.12,jacket:"#684b39"}),
 counter:Object.freeze({label:Object.freeze(["반격형","Counter"]),pattern:Object.freeze(["jab","heavy","jab"]),pause:.66,speed:1.6,spacing:1.48,jacket:"#42594c"}),
 footwork:Object.freeze({label:Object.freeze(["거리형","Footwork"]),pattern:Object.freeze(["jab","jab","jab","heavy"]),pause:.57,speed:1.8,spacing:1.55,jacket:"#40536b"})
});
export function aiStyle(role,rank=0,slot=0){
 if(role==="brawler")return "pressure";
 if(role==="keeper")return "counter";
 if(role==="scout")return "footwork";
 return ["pressure","counter","footwork"][(Math.max(0,Math.trunc(rank))+Math.max(0,Math.trunc(slot)))%3]||"pressure";
}
export function aiDecision(f,opponent,distance,style,turn,teammateAttacking=false){
 if(!Number.isFinite(distance)||distance<0||f.hp<=0||opponent.hp<=0||f.move||f.stun>0)return "wait";
 const p=AI_STYLES[style]||AI_STYLES.pressure;
 const threatening=opponent.move&&opponent.move!=="dodge"&&phase(opponent)==="windup"&&distance<=ACTIONS[opponent.move].range+.15;
 if(threatening&&style==="counter"&&f.stamina>=18)return "guard";
 if(threatening&&style==="footwork"&&f.stamina>=24)return "dodge";
 if(teammateAttacking||f.stamina<12)return "wait";
 if(f.meter>=100&&f.stamina>=32&&distance<=ACTIONS.special.range)return "special";
 const choice=p.pattern[Math.max(0,Math.trunc(turn))%p.pattern.length]||"jab";
 if(distance<=ACTIONS[choice].range&&f.stamina>=ACTIONS[choice].cost+5)return choice;
 return distance<=ACTIONS.jab.range?"jab":"wait";
}

// Desired spacing is independent of attack eligibility; retreat only while free to move.
export function aiAdvance(f,distance,style){
 if(!Number.isFinite(distance)||distance<0||f.hp<=0||f.move||f.guard||f.stun>0)return 0;
 const p=AI_STYLES[style]||AI_STYLES.pressure;
 if(distance>p.spacing+.08)return 1;
 if(style==="footwork"&&distance>.001&&distance<1.0)return -.65;
 return 0;
}
