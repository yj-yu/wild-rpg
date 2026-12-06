// Original fictional shelter story, not an assertion about a real person or location.
export function restoreShelter(raw){
 let stage=Number.isInteger(raw?.stage)&&raw.stage>=0&&raw.stage<=4?raw.stage:0;
 const choice=["meal","repair"].includes(raw?.choice)?raw.choice:null;
 if(stage>=3&&!choice)stage=2;
 return {stage,choice:stage>=3?choice:null};
}
export function shelterStep(raw,action,site){
 const s=restoreShelter(raw);
 if(s.stage===0&&action==="meet"&&site==="shelter")return {...s,stage:1};
 if(s.stage===1&&action==="collect"&&site==="market")return {...s,stage:2};
 if(s.stage===2&&["meal","repair"].includes(action)&&site==="shelter")return {stage:3,choice:action};
 if(s.stage===3&&action==="check"&&site==="helper")return {...s,stage:4};
 return null;
}
