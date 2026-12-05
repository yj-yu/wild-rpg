// Original WILD simulation. All prices, rivalries and jobs are fictional balancing values.
export const GOODS=Object.freeze({cloth:{buy:5,sell:8},rice:{buy:3,sell:5},paper:{buy:2,sell:4}});
export const JOBS=Object.freeze({
 delivery:{from:"market",to:"hq",goods:"cloth",qty:2,reward:20,trust:2},
 posters:{from:"hq",to:"theater",goods:"paper",qty:1,reward:12,trust:1},
 soup:{from:"market",to:"park",goods:"rice",qty:2,reward:16,trust:2},
 orders:{from:"hq",to:"market",goods:"paper",qty:2,reward:14,trust:1}
});
// Fictional district competition; influence is earned by contracts, support and consensual matches.
export const DISTRICTS=Object.freeze({
 hq:{name:["우미관 본거지","Umigwan headquarters"],rival:["서쪽 골목회","West Alley Club"],goods:"paper"},
 market:{name:["동대문시장","Dongdaemun market"],rival:["포목 상인회","Cloth Merchants"],goods:"cloth"},
 park:{name:["탑골공원","Tapgol Park"],rival:["팔각정 연무회","Pavilion Sparring Club"],goods:"rice"},
 theater:{name:["극장 거리","Theater district"],rival:["동쪽 극장회","East Theater Club"],goods:"paper"}
});
// Optional fictional peaceful negotiations.
export const ENVOYS=Object.freeze({market:["포목 운송 순서를 의논한다.","Agree on cloth delivery order."],park:["공원 연무 시간을 의논한다.","Agree on park practice hours."],theater:["전단 배포 구역을 의논한다.","Agree on poster distribution areas."]});
export function envoyTarget(s){return s.envoy?(s.envoy.stage==="outbound"?s.envoy.site:"hq"):null;}
export const SPECIALTIES=Object.freeze({
 brawler:{name:["연무 담당","Sparring specialist"],hp:82,sta:85,power:4},
 scout:{name:["연락 담당","Liaison"],hp:66,sta:108,power:2},
 keeper:{name:["살림 담당","Quartermaster"],hp:74,sta:95,power:2}
});
const memberNames=[["만수","Mansu"],["복례","Bongnye"],["칠성","Chilseong"],["영숙","Yeongsuk"],["덕수","Deoksu"],["순이","Suni"],["태식","Taesik"]];
export function roster(s){return Array.from({length:s.crew-1},(_,i)=>{const m=s.members?.[i]||{},role=Object.hasOwn(SPECIALTIES,m.role)?m.role:Object.keys(SPECIALTIES)[i%3];return {id:i,name:memberNames[i],role,training:Number.isInteger(m.training)?Math.max(0,Math.min(3,m.training)):0};});}
export function deployedCrew(s){const members=roster(s),ids=Array.isArray(s.squad)?s.squad:[];return ids.map(id=>members.find(m=>m.id===id)).filter(Boolean).slice(0,2).map(m=>({...m,hp:SPECIALTIES[m.role].hp+m.training*8,sta:SPECIALTIES[m.role].sta+m.training*5,power:SPECIALTIES[m.role].power+m.training}));}
export function factionRank(s){const total=Object.values(s.influence).reduce((n,v)=>n+v,0);return total>=240&&s.level>=3?3:total>=120&&s.level>=2?2:total>=40?1:0;}
export function initialState(){return {version:1,cash:30,trust:0,crew:1,level:1,stock:{cloth:0,rice:0,paper:0},job:null,completed:0,shift:0,members:[],squad:[],influence:{hq:0,market:0,park:0,theater:0},factionWins:0,factionLosses:0,sequence:0,campaign:null,envoy:null,accords:{market:false,park:false,theater:false}};}
const int=(v,lo,hi,d)=>Number.isInteger(v)&&v>=lo&&v<=hi?v:d;
export function restore(raw){
 const d=initialState();if(!raw||raw.version!==1)return d;
 for(const k of ["cash","trust","crew","level","completed","shift"]){const range={cash:[0,1000000],trust:[-100,100],crew:[1,8],level:[1,3],completed:[0,100000],shift:[0,100000]}[k];d[k]=int(raw[k],...range,d[k]);}
 for(const k of Object.keys(GOODS))d.stock[k]=int(raw.stock?.[k],0,30,0);
 if(typeof raw.job==="string"&&Object.hasOwn(JOBS,raw.job))d.job=raw.job;
 d.members=roster({...d,members:Array.isArray(raw.members)?raw.members:[]}).map(m=>({role:m.role,training:m.training}));
 d.squad=Array.isArray(raw.squad)?[...new Set(raw.squad.filter(i=>Number.isInteger(i)&&i>=0&&i<d.members.length))].slice(0,2):d.members.map((_,i)=>i).slice(0,2);
 for(const id of Object.keys(DISTRICTS))d.influence[id]=int(raw.influence?.[id],0,100,0);
 for(const k of ["factionWins","factionLosses","sequence"])d[k]=int(raw[k],0,1000000,0);
 if(raw.campaign&&Object.hasOwn(DISTRICTS,raw.campaign.site)&&raw.campaign.id===d.sequence&&d.sequence>0)d.campaign={site:raw.campaign.site,id:d.sequence};

 for(const id of Object.keys(ENVOYS))d.accords[id]=raw.accords?.[id]===true;
 const e=raw.envoy;
 if(e&&Object.hasOwn(ENVOYS,e.site)&&!d.accords[e.site]){
  if(e.stage==="outbound")d.envoy={site:e.site,stage:"outbound",terms:null};
  else if(e.stage==="return"&&["pledge","supplies"].includes(e.terms))d.envoy={site:e.site,stage:"return",terms:e.terms};
 }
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
   s.stock[j.goods]-=j.qty;cash(j.reward);trust(j.trust);s.completed=Math.min(100000,s.completed+1);s.influence[site]=Math.min(100,s.influence[site]+5);s.job=null;return ok();
 }
 if(action.type==="recruit"){if(site!=="hq")return fail("location");if(s.crew>=8||s.trust<s.crew||s.cash<15)return fail("requirements");s.cash-=15;s.crew++;s.members=roster(s).map(m=>({role:m.role,training:m.training}));if(s.squad.length<2)s.squad.push(s.crew-2);return ok();}
 if(action.type==="upgrade"){if(site!=="hq")return fail("location");if(s.level>=3||s.trust<s.level*3||s.cash<25*s.level)return fail("requirements");s.cash-=25*s.level;s.level++;return ok();}
 if(action.type==="specialty"||action.type==="train"||action.type==="deploy"){
   if(site!=="hq"||s.campaign)return fail("location");const id=action.id,m=s.members[id];if(!Number.isInteger(id)||!m)return fail("invalid");
   if(action.type==="specialty"){if(!Object.hasOwn(SPECIALTIES,action.role))return fail("invalid");m.role=action.role;return ok();}
   if(action.type==="train"){const cost=8+m.training*4;if(m.training>=3||s.cash<cost)return fail("requirements");s.cash-=cost;m.training++;return ok();}
   if(s.squad.includes(id))s.squad=s.squad.filter(x=>x!==id);else if(s.squad.length<2)s.squad.push(id);else return fail("requirements");return ok();
 }
 if(action.type==="envoy-start"){
  if(site!=="hq"||s.campaign||s.envoy||!Object.hasOwn(ENVOYS,action.site)||s.accords[action.site])return fail("requirements");
  s.envoy={site:action.site,stage:"outbound",terms:null};return ok();
 }
 if(action.type==="envoy-negotiate"){
  const e=s.envoy;if(!e||e.stage!=="outbound"||site!==e.site||s.campaign)return fail("location");
  if(!["pledge","supplies"].includes(action.terms))return fail("invalid");
  if(action.terms==="supplies"){const g=DISTRICTS[site].goods;if(s.stock[g]<1)return fail("stock");s.stock[g]--;}
  e.stage="return";e.terms=action.terms;return ok();
 }
 if(action.type==="envoy-finish"){
  const e=s.envoy;if(!e||e.stage!=="return"||site!=="hq"||s.campaign||s.accords[e.site])return fail("location");
  const material=e.terms==="supplies";
  s.influence[e.site]=Math.min(100,s.influence[e.site]+(material?18:10));
  cash(material?10:6);trust(material?2:1);s.accords[e.site]=true;s.envoy=null;return ok();
 }
 if(action.type==="support"){
   if(!Object.hasOwn(DISTRICTS,site)||s.campaign)return fail("location");const g=DISTRICTS[site].goods;
   if(s.stock[g]<1||s.influence[site]>=100)return fail("requirements");s.stock[g]--;s.influence[site]=Math.min(100,s.influence[site]+8);trust(1);return ok();
 }
 if(action.type==="campaign-start"){
   if(!Object.hasOwn(DISTRICTS,site)||s.campaign||deployedCrew(s).length!==2||s.influence[site]>=100||s.sequence>=1000000)return fail("requirements");
   s.sequence++;s.campaign={id:s.sequence,site};return ok();
 }
 if(action.type==="campaign-end"){
   if(!s.campaign||action.id!==s.campaign.id||!["won","lost","draw","forfeit"].includes(action.outcome))return fail("invalid");
   const id=s.campaign.site;s.campaign=null;
   if(action.outcome==="won"){const gain=Math.min(20,100-s.influence[id]);s.influence[id]+=gain;s.factionWins=Math.min(1000000,s.factionWins+1);cash(gain);trust(2);}
   else if(action.outcome==="lost"){s.factionLosses=Math.min(1000000,s.factionLosses+1);s.influence[id]=Math.max(0,s.influence[id]-5);}
   return ok();
 }
 if(action.type==="shift"){
   if(site!=="hq")return fail("location");
   // A shift consumes inventory; no unattended infinite cash or real-time payout.
   if(s.stock.cloth<1||s.stock.rice<1||s.stock.paper<1)return fail("stock");
   for(const k of Object.keys(GOODS))s.stock[k]--;cash(12+s.crew*2+s.level*3);trust(1);s.shift=Math.min(100000,s.shift+1);return ok();
 }
 return fail("invalid");
}
