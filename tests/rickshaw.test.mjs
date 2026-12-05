import assert from "node:assert/strict";
import {rickshawYaw} from "../runtime/rickshaw.mjs";
const right=(heading,next)=>Math.sin(heading)*Math.cos(next)-Math.cos(heading)*Math.sin(next);
for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2,.72]){
 const l=rickshawYaw(yaw,-1,.15,4),r=rickshawYaw(yaw,1,.15,4);
 assert(right(yaw,l)<0,"A must turn toward camera-left");
 assert(right(yaw,r)>0,"D must turn toward camera-right");
 assert.equal(rickshawYaw(yaw,0,.15,4),yaw);
 assert(right(yaw,rickshawYaw(yaw,1,.15,-2))<0,"Reverse mirrors forward yaw");
 assert(right(yaw,rickshawYaw(yaw,-1,.15,-2))>0);
 assert(right(yaw,rickshawYaw(yaw,1,.15,0))>0,"Stationary pivot matches forward steering");
 assert.equal(rickshawYaw(yaw,2,.15,4),r);
}
console.log("rickshaw steering: forward, reverse, neutral, pivot and heading invariance passed");
