// Original fictional shelter story, not an assertion about a real person or location.
export function restoreShelter(raw){
 return {stage:Number.isInteger(raw?.stage)&&raw.stage>=0&&raw.stage<=3?raw.stage:0,choice:["meal","repair"].includes(raw?.choice)?raw.choice:null};
}
export function shelterStep(raw,action,site){
 const s=restoreShelter(raw);
 if(s.stage===0&&action==="meet"&&site==="shelter")return {...s,stage:1};
 if(s.stage===1&&action==="collect"&&site==="market")return {...s,stage:2};
 if(s.stage===2&&["meal","repair"].includes(action)&&site==="shelter")return {stage:3,choice:action};
 return null;
}
