// Original fictional conversations, not historical quotations or drama dialogue.
export const RESIDENTS=[
 {id:"tea",site:"hq",name:["박순희","Park Sun-hui"],role:["다방 종업원","Tea room attendant"],color:"#7d6b79",schedule:["찻잔을 정리하는 중","손님을 기다리는 중","가게 문을 닫을 준비"],topics:[
 ["오늘 장사는 어때요?","How is business?",["아침엔 신문을 펼쳐 놓고 차 한 잔 하는 손님들이 많아요.","Morning customers like to read a newspaper over tea."],["오래 앉아 이야기하는 손님 덕분에 찻물이 모자랄 지경이에요.","Customers linger over conversation; we nearly run out of tea."],["오늘도 무사히 마무리하면 좋겠어요.","I hope the day ends peacefully."]],
 ["종로 소식은요?","Any neighborhood news?",["극장 앞에 새 전단이 붙었더군요. 사람들이 무슨 영화인지 궁금해하던데요.","New posters went up outside the cinema. People are curious."],["시장 쪽에서 천을 사러 온 손님이 많았대요.","I heard the market has been busy with cloth buyers."],["저녁에는 다들 서둘러 집으로 가요. 내일 또 봐요.","People hurry home in the evening. See you tomorrow."]]]},
 {id:"porter",site:"market",name:["이만복","Lee Man-bok"],role:["시장 짐꾼","Market porter"],color:"#9a866d",schedule:["일감을 살피는 중","물건을 나르는 중","장사를 마무리하는 중"],topics:[
 ["시장 일은 힘들어요?","Is market work hard?",["해가 뜨기 전부터 짐을 정리해야지요.","We sort the loads before sunrise."],["포목 한 필, 쌀 한 자루도 주인을 잘 찾아야 합니다.","Every bundle of cloth and sack of rice has an owner."],["오늘은 발이 좀 아프네요. 쉬어야 내일도 일하죠.","My feet ache today. Rest keeps me working tomorrow."]],
 ["도움이 필요해요?","Need a hand?",["손님과 한 약속을 지키는 게 제일 큰 도움이죠.","Keeping promises to customers is the greatest help."],["연락소 장부에 운송 의뢰가 있는지 알아보세요.","Check the office ledger for delivery contracts."],["내일 일감은 내일 장부를 보아야죠.","Tomorrow's ledger will tell us tomorrow's work."]]]},
 {id:"reader",site:"park",name:["서정민","Seo Jeong-min"],role:["책을 좋아하는 시민","Book-loving resident"],color:"#525c61",schedule:["아침 산책 중","책 이야기를 나누는 중","집으로 돌아갈 준비"],topics:[
 ["요즘 무엇을 읽어요?","What are you reading?",["글을 읽는 시간이 하루 중 가장 소중해요.","Reading is the most precious part of my day."],["좋은 글은 친구에게도 권하고 싶지요.","I like to share good writing with friends."],["책은 잘 간수해 두고 내일 다시 읽을 생각이에요.","I'll put my book away and return to it tomorrow."]],
 ["시대가 달라지고 있나요?","Are times changing?",["우리말로 배우고 이야기하는 일이 더 소중하게 느껴져요.","Learning and speaking in our language feels especially precious."],["모든 사람이 마음 놓고 공부할 수 있으면 좋겠어요.","I wish everyone could study freely."],["어려운 때에도 서로의 이야기를 들어주는 것이 중요하죠.","Listening to one another matters in difficult times."]]]},
 {id:"usher",site:"theater",name:["강태오","Kang Tae-o"],role:["극장 안내원","Cinema usher"],color:"#414952",schedule:["입구를 준비하는 중","관객을 안내하는 중","상영을 마칠 준비"],topics:[
 ["오늘 극장은 어때요?","How is the cinema today?",["아직 조용해요. 입구와 표를 정리하고 있지요.","It's quiet. I'm preparing the entrance and tickets."],["관객이 몰릴 때는 한 사람씩 안내해야 해요.","When the crowd arrives, we guide people one at a time."],["마지막 손님들이 나가면 내일을 준비합니다.","After the last visitors leave, we prepare for tomorrow."]],
 ["골목 연무 이야기를 들었어요?","Heard about the sparring?",["연무는 약속한 규칙을 지키는 게 중요하죠.","Sparring depends on agreed rules."],["극장 거리의 친선 대결에는 실력 있는 참가자가 많대요.","The theater district has some skilled friendly competitors."],["오늘은 구경도 좋지만 쉬는 것도 잊지 마세요.","Enjoy watching, but don't forget to rest."]]]}
,{id:"cloth",site:"market",name:["한복례","Han Bok-rye"],role:["포목상","Cloth merchant"],color:"#765c4c",schedule:["포목을 정리하는 중","운송 일감을 의논하는 중","장부를 마감하는 중"],topics:[
 ["어떤 물건을 파세요?","What do you sell?",["아침에는 천의 길이와 상태부터 살펴요.","In the morning I check the length and condition of each cloth."],["손님에게 맞는 천을 골라 드리지요.","I help customers find suitable cloth."],["남은 천은 접어서 보관해야 해요.","I fold and store the remaining cloth."]],
 ["운송은 어떻게 하세요?","How do you arrange deliveries?",["짐꾼과 먼저 약속을 잡아요.","First I make arrangements with a porter."],["장부와 물건이 서로 맞는지 확인하지요.","I check that the ledger and goods agree."],["오늘 맡은 물건이 다 도착했으면 좋겠네요.","I hope every load arrives safely today."]]]}
];
const named={
 duhan:{topics:[["조직을 키우려면?","How should I grow my group?",["작은 약속부터 지키게. 사람이 먼저일세.","Keep small promises. People come first."],["장부를 살피고 동료에게 맞는 일을 맡겨 보게.","Check the ledger and give each companion suitable work."],["하루 일을 돌아보고 내일 계획을 세우게.","Review the day and plan tomorrow."]],["요즘 종로는?","How is Jongno?",["아침이면 시장 길부터 분주해지지.","The market streets grow busy in the morning."],["극장과 시장을 돌아보면 사람들의 이야기가 들릴 걸세.","Listen to people near the theater and market."],["늦은 시각에는 동료들이 무사히 돌아왔는지 살피게.","At night, make sure your companions return safely."]]]},
 sirasoni:{topics:[["연무에 대해 묻기","Ask about sparring",["몸을 풀고 천천히 시작하시오.","Warm up and begin slowly."],["승패만큼 상대를 존중하는 것도 중요하오.","Respect matters as much as victory."],["지친 몸은 쉬게 두시오.","Let a tired body rest."]],["여행 이야기","Ask about travels",["아침 길은 한결 조용하오.","Morning streets are quieter."],["걸어 보면 같은 거리도 다르게 보이오.","The same street looks different on foot."],["해가 지면 낯선 골목은 천천히 살피시오.","After dusk, take unfamiliar alleys slowly."]]]},
 gumajeok:{topics:[["친선 대결 이야기","Talk about friendly matches",["제대로 준비하고 만나세.","Let's meet after preparing properly."],["약속한 규칙 아래에서 실력을 보여 주게.","Show your skill under the agreed rules."],["오늘의 결과는 오늘로 끝내고 내일 다시 만나세.","Leave today's result behind and meet tomorrow."]],["동료 이야기","Talk about companions",["동료가 없으면 큰일도 어렵지.","Big tasks are hard without companions."],["서로 다른 재주가 모여야 조직이 크는 법이야.","Different talents make a group grow."],["함께 일한 사람들에게 고맙다는 말을 잊지 말게.","Remember to thank the people who worked with you."]]]}
};
export const NPC_IDS=[...RESIDENTS.map(p=>p.id),...Object.keys(named)];
export function dayPhase(hour){return hour>=6&&hour<11?0:hour>=11&&hour<18?1:2;}
export function topics(id){return (RESIDENTS.find(p=>p.id===id)||named[id])?.topics||[];}
export function restoreSocial(raw){const out={};for(const id of NPC_IDS){const a=raw?.[id];out[id]={visits:Number.isInteger(a?.visits)?Math.max(0,Math.min(9999,a.visits)):0,bond:Number.isInteger(a?.bond)?Math.max(0,Math.min(100,a.bond)):0,day:Number.isInteger(a?.day)?Math.max(-1,a.day):-1,heard:Array.isArray(a?.heard)?[...new Set(a.heard.filter(i=>i===0||i===1))]:[],followDay:Number.isInteger(a?.followDay)?Math.max(-1,a.followDay):-1,choice:["ledger","later"].includes(a?.choice)?a.choice:null,tradeDay:Number.isInteger(a?.tradeDay)?Math.max(-1,a.tradeDay):-1,errandDay:Number.isInteger(a?.errandDay)?Math.max(-1,a.errandDay):-1,errandStage:Number.isInteger(a?.errandStage)&&a.errandStage>=0&&a.errandStage<=3?a.errandStage:0,errandLoad:[2,3,4].includes(a?.errandLoad)?a.errandLoad:(a?.errandStage===2||a?.errandStage===3?2:0),errandRecheck:a?.errandStage===2&&a?.errandRecheck===true};}return out;}
export function greet(s,id){const a=s[id];if(!a)return false;a.visits=Math.min(9999,a.visits+1);return true;}
export function converse(s,id,index,hour,day){const a=s[id],t=topics(id)[index];if(!a||!t)return null;const d=Number.isInteger(day)?Math.max(0,day):0;if(d!==a.day){a.day=d;a.heard=[];}if(!a.heard.includes(index)){a.heard.push(index);a.bond=Math.min(100,a.bond+1);}return t[2+dayPhase(hour)];}
export function routeStep(position,target,dt,speed,clear){const dx=target[0]-position[0],dz=target[1]-position[1],d=Math.hypot(dx,dz);if(d<.12)return {position:[...position],arrived:true,moved:0};const len=Math.min(d,Math.max(0,Math.min(.1,dt))*speed);const next=[position[0]+dx/d*len,position[1]+dz/d*len];return clear(...next)?{position:next,arrived:d-len<.12,moved:len}:{position:[...position],arrived:false,moved:0};}

// A player can continue a discussion into the actual local guild ledger, or defer.
export function followUp(s,id,choice,day){
 const a=s[id];if(!a||!["tea","porter","cloth"].includes(id)||!["ledger","later"].includes(choice)||!Number.isInteger(day)||day<0||a.day!==day||!a.heard.length)return false;
 if(a.followDay!==day){a.followDay=day;a.bond=Math.min(100,a.bond+1);}
 a.choice=choice;return true;
}
// A social encounter requires visible neighbors, actual proximity and a clear intervening segment.
export function canMeet(a,b,player,clear){const d=Math.hypot(a[0]-b[0],a[1]-b[1]);return d>=1.5&&d<=4&&Math.hypot(a[0]-player[0],a[1]-player[1])>3&&Math.hypot(b[0]-player[0],b[1]-player[1])>3&&clear(a,b);}

// Original simulated market routine; no transfer of player cash or historical claim.
export function residentPlan(hour,kind){
 const phase=dayPhase(hour),wet=kind==="rain"||kind==="snow";
 return {phase,wet,speed:wet?.65:phase===2?.85:1.1,homeOnly:wet||phase===2};
}
export function completeMarketTrade(s,day){
 if(!Number.isInteger(day)||day<0||!s.cloth||!s.porter||Math.max(s.cloth.tradeDay,s.porter.tradeDay)>=day)return false;
 s.cloth.tradeDay=s.porter.tradeDay=day;return true;
}

 // Fictional daily market errand, separate from automatic NPC trade and guild cash.
export function marketErrandStage(s,day){
 const a=s.cloth;if(!a||!Number.isInteger(day)||day<0||a.errandDay>day)return -1;
 return a.errandDay===day?a.errandStage:0;
}
export function advanceMarketErrand(s,id,day,reportedLoad){
 const a=s.cloth,p=s.porter,stage=marketErrandStage(s,day);
 if(!a||!p||stage<0||stage>=3||id!==["cloth","porter","cloth"][stage])return false;
 if(stage===2){
  if(a.errandRecheck||![2,3,4].includes(reportedLoad))return false;
  if(reportedLoad!==a.errandLoad){a.errandRecheck=true;return false;}
 }
 if(stage===0){a.errandLoad=0;a.errandRecheck=false;}
 if(stage===1)a.errandLoad=2+day%3;
 a.errandDay=day;a.errandStage=stage+1;
 if(a.errandStage===3){a.bond=Math.min(100,a.bond+2);p.bond=Math.min(100,p.bond+2);}
 return true;
}

// A mistaken report requires returning to the porter; old saves default to no recheck.
export function recheckMarketErrand(s,id,day){
 if(id!=="porter"||marketErrandStage(s,day)!==2||!s.cloth.errandRecheck)return false;
 s.cloth.errandRecheck=false;return true;
}
// A carried bundle follows its carrier independently of the merchant, including at dusk and in rain.
export function marketCargoMode(meeting,phase,wet,tradeDay,day,porterDistance,clothDistance){
 if(!Number.isFinite(porterDistance)||porterDistance>=45)return "hidden";
 if(meeting>0&&phase===1&&!wet&&clothDistance<45)return "meeting";
 return tradeDay===day&&day>=0?"carry":"hidden";
}

// Bounded local pedestrian detour: at most 12 candidates, no teleport or historical route claim.
// Only called after a blocked movement step; both candidate segments must be clear.
export function localDetour(from,to,clearSegment){
 const dx=to[0]-from[0],dz=to[1]-from[1],d=Math.hypot(dx,dz);
 if(!Number.isFinite(d)||d<.24||d>12)return null;
 if(clearSegment(from,to))return null;
 const nx=-dz/d,nz=dx/d;
 let best=null,cost=Infinity;
 for(const f of [.25,.5,.75])for(const offset of [1.5,-1.5,2.5,-2.5]){
  const p=[from[0]+dx*f+nx*offset,from[1]+dz*f+nz*offset];
  const len=Math.hypot(p[0]-from[0],p[1]-from[1])+Math.hypot(to[0]-p[0],to[1]-p[1]);
  if(len>=cost||!clearSegment(from,p)||!clearSegment(p,to))continue;
  best=p;cost=len;
 }
 return best;
}

// Hold only inside speaking range. Leaving and returning cannot farm a gesture or a bond.
export function residentGreeting(a,d,dt,visible,busy){
 a.nearPlayer=d<(a.nearPlayer?2.7:2.2);
 a.greetCooldown=Math.max(0,(a.greetCooldown||0)-dt);
 if(!a.nearPlayer){a.greeted=false;a.greetTime=0;return false}
 if(busy){a.greetTime=0;a.greeted=true;return false}
 if(!a.greeted&&d>.2&&!a.greetCooldown&&visible()){
  a.greeted=true;a.greetTime=1.6;a.greetCooldown=12;
 }
 a.greetTime=Math.max(0,(a.greetTime||0)-dt);
 return a.greetTime>0;
}
