// Original WILD simulation. All prices, rivalries and jobs are fictional balancing values.
export const GOODS=Object.freeze({cloth:{buy:5,sell:8},rice:{buy:3,sell:5},paper:{buy:2,sell:4}});
export const JOBS=Object.freeze({
 delivery:{from:"market",to:"hq",goods:"cloth",qty:2,reward:20,trust:2},
 posters:{from:"hq",to:"theater",goods:"paper",qty:1,reward:12,trust:1},
 soup:{from:"market",to:"park",goods:"rice",qty:2,reward:16,trust:2},
 orders:{from:"hq",to:"market",goods:"paper",qty:2,reward:14,trust:1}
});
export function initialState(){return {version:1,cash:30,trust:0,crew:1,level:1,stock:{cloth:0,rice:0,paper:0},job:null,completed:0,shift:0};}
const int=(v,lo,hi,d)=>Number.isInteger(v)&&v>=lo&&v<=hi?v:d;
export function restore(raw){
 const d=initialState();if(!raw||raw.version!==1)return d;
 for(const k of ["cash","trust","crew","level","completed","shift"]){const range={cash:[0,1000000],trust:[-100,100],crew:[1,8],level:[1,3],completed:[0,100000],shift:[0,100000]}[k];d[k]=int(raw[k],...range,d[k]);}
 for(const k of Object.keys(GOODS))d.stock[k]=int(raw.stock?.[k],0,30,0);
 if(typeof raw.job==="string"&&Object.hasOwn(JOBS,raw.job))d.job=raw.job;
 return d;
}
// Missing supplies direct the player to the market before the delivery destination.
export function jobTarget(state){
 const s=restore(state),j=s.job&&JOBS[s.job];
 if(!j)return null;
 const missing=Math.max(0,j.qty-s.stock[j.goods]);
 return {site:missing?"market":j.to,missing,goods:j.goods,destination:j.to};
}
export function act(state,action,site){
 const s=restore(state),fail=reason=>({ok:false,reason,state:s}),ok=()=>({ok:true,state:s});
 const cash=n=>s.cash=Math.min(1000000,s.cash+n);
 const trust=n=>s.trust=Math.min(100,s.trust+n);
 if(action.type==="buy"||action.type==="sell"){
   const g=Object.hasOwn(GOODS,action.good)?GOODS[action.good]:null;
   if(!g)return fail("invalid");
   if(action.type==="buy"){if(site!=="market")return fail("location");if(s.cash<g.buy||s.stock[action.good]>=30)return fail("funds");s.cash-=g.buy;s.stock[action.good]++;}
   else{if(site!=="hq"&&site!=="theater")return fail("location");if(s.stock[action.good]<=0)return fail("stock");s.stock[action.good]--;cash(g.sell);}
   return ok();
 }
 if(action.type==="accept"){
   const j=Object.hasOwn(JOBS,action.job)?JOBS[action.job]:null;
   if(!j||s.job)return fail("job");if(site!==j.from)return fail("location");
   s.job=action.job;return ok();
 }
 if(action.type==="cancel"){if(!s.job)return fail("job");s.job=null;return ok();}
 if(action.type==="complete"){
   const j=s.job&&JOBS[s.job];if(!j)return fail("job");if(site!==j.to)return fail("location");if(s.stock[j.goods]<j.qty)return fail("stock");
   s.stock[j.goods]-=j.qty;cash(j.reward);trust(j.trust);s.completed=Math.min(100000,s.completed+1);s.job=null;return ok();
 }
 if(action.type==="recruit"){if(site!=="hq")return fail("location");if(s.crew>=8||s.trust<s.crew||s.cash<15)return fail("requirements");s.cash-=15;s.crew++;return ok();}
 if(action.type==="upgrade"){if(site!=="hq")return fail("location");if(s.level>=3||s.trust<s.level*3||s.cash<25*s.level)return fail("requirements");s.cash-=25*s.level;s.level++;return ok();}
 if(action.type==="shift"){
   if(site!=="hq")return fail("location");
   // A shift consumes inventory; no unattended infinite cash or real-time payout.
   if(s.stock.cloth<1||s.stock.rice<1||s.stock.paper<1)return fail("stock");
   for(const k of Object.keys(GOODS))s.stock[k]--;cash(12+s.crew*2+s.level*3);trust(1);s.shift=Math.min(100000,s.shift+1);return ok();
 }
 return fail("invalid");
}
