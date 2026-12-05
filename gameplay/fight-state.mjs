// Original WILD game balance for fictional, consensual arena bouts.
// Abstract real-time action rules, shared deterministic step for future server validation.
export const ACTIONS=Object.freeze({
 jab:{windup:.12,active:.10,recovery:.24,cost:7,damage:9,range:1.65},
 heavy:{windup:.34,active:.12,recovery:.44,cost:16,damage:19,range:1.75},
 dodge:{windup:0,active:.24,recovery:.22,cost:12,damage:0,range:0}
});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function fighter(hp=100,stamina=100,power=1){
 return {hp,maxHP:hp,stamina,maxStamina:stamina,power:clamp(power,1,12),move:null,t:0,hit:false,guard:false,stun:0,combo:0,comboTime:0,last:""};
}
export function start(f,action){
 const a=ACTIONS[action];if(!a||f.hp<=0||f.move||f.stun>0||f.stamina<a.cost)return false;
 f.stamina-=a.cost;f.move=action;f.t=0;f.hit=false;f.guard=false;return true;
}
export function tick(f,dt){
 dt=clamp(dt,0,.1);f.stun=Math.max(0,f.stun-dt);f.comboTime=Math.max(0,f.comboTime-dt);if(!f.comboTime)f.combo=0;
 if(f.move){const a=ACTIONS[f.move];f.t+=dt;if(f.t>=a.windup+a.active+a.recovery){f.move=null;f.t=0;f.hit=false;}}
 else if(!f.guard)f.stamina=Math.min(f.maxStamina,f.stamina+dt*13);
 else{f.stamina=Math.max(0,f.stamina-dt*5);if(f.stamina===0)f.guard=false;}
}
export function phase(f){
 if(!f.move)return f.guard?"guard":f.stun>0?"stun":"idle";
 const a=ACTIONS[f.move];return f.t<a.windup?"windup":f.t<a.windup+a.active?"active":"recovery";
}
export function strike(a,b,distance,facing=true){
 if(!a.move||a.move==="dodge"||a.hit||phase(a)!=="active"||a.hp<=0||b.hp<=0)return null;
 a.hit=true;const spec=ACTIONS[a.move];
 if(!facing||!Number.isFinite(distance)||distance>spec.range)return "miss";
 if(b.move==="dodge"&&phase(b)==="active"){a.last="evaded";return "evaded";}
 let damage=spec.damage+Math.floor(a.power*.7)+Math.min(3,a.combo)*2;
 if(b.guard&&!b.move&&b.stun===0){const drain=a.move==="heavy"?19:9;
   b.stamina=Math.max(0,b.stamina-drain);damage=Math.ceil(damage*.2);
   if(b.stamina===0){b.guard=false;b.stun=.55;b.last="break";}else b.last="block";
 }else{b.stun=a.move==="heavy"?.29:.13;b.move=null;b.t=0;b.last="hit";a.combo=Math.min(8,a.combo+1);a.comboTime=1.6;}
 b.hp=Math.max(0,b.hp-damage);a.last=b.last;return b.last;
}
export function result(p,e){if(p.hp===0&&e.hp===0)return "draw";return e.hp===0?"won":p.hp===0?"lost":null;}
