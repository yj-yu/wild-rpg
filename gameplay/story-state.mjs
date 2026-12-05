// Original WILD progression, inspired by Gwanak's roles/XP/event-card patterns.
// All scenes, rivals, rewards and prices are fictional game mechanics.
export const ROLES={runner:{name:["심부름꾼","Courier"],bonus:"agility"},merchant:{name:["장사꾼","Merchant"],bonus:"insight"},fighter:{name:["연무 수련생","Sparring apprentice"],bonus:"strength"}};
export const CHAPTERS=[
 {id:"arrival",title:["1. 우미관의 첫 약속","1. The first promise"],site:"duhan",type:"choice",prompt:["우미관 앞에서 첫 일을 맡는다. 어떤 방식으로 신뢰를 얻을까?","At Umigwan, choose how to earn trust."],options:[["정직하게 약속한다","Keep an honest promise"],["일단 큰소리친다","Make a bold boast"]],xp:35},
 {id:"market",title:["2. 시장의 장부","2. The market ledger"],site:"market",type:"guild",prompt:["장부에서 의뢰를 하나 수락하고 실제로 완료하자.","Accept and finish a guild contract."],xp:55},
 {id:"park",title:["3. 탑골공원의 전갈","3. A message at Tapgol"],site:"park",type:"choice",prompt:["낯선 전갈이 도착했다. 내용을 확인하고 누구에게 전달할지 선택하자.","A mysterious message arrives. Decide how to handle it."],options:[["발신인을 확인하고 전달","Verify the sender first"],["친구에게 소문을 알린다","Share the rumor with a friend"]],xp:50},
 {id:"theater",title:["4. 극장 골목의 도전자","4. The theater challenger"],site:"theater",type:"spar",prompt:["창작 라이벌과 규칙 있는 연무 대결. 체력보다 판단이 중요하다.","A fictional rival challenges you to a friendly bout."],xp:80},
 {id:"cart",title:["5. 종로의 인력거 달인","5. Rickshaw master"],site:"hq",type:"ride",prompt:["인력거를 운행하여 누적 120m를 달려 보자.","Drive a rickshaw for a total of 120 meters."],xp:70},
 {id:"finale",title:["6. 종로의 새 얼굴","6. A new face in Jongno"],site:"gumajeok",type:"choice",prompt:["이제 연락소의 미래를 선택하자. 이웃의 신뢰와 조직의 명성을 쌓을 시간이다.","Choose the future of your office."],options:[["상인들과 협력한다","Cooperate with merchants"],["연무 대회를 연다","Organize a sparring tournament"]],xp:100}
];
// Small original neighborhood episodes, each offers a distinct choice and outcome.
// Book route: fictional people and scenes; background only: NIKH, Third Choson Education Ordinance (1938–1942).
// https://contents.history.go.kr/front/km/view.do?levelId=km_002_0060_0010_0030
export const BOOK_ROUTE=Object.freeze(["book-request","book-paper","book-return","reading-plan","reading-circle","reading-distribute","reading-receipt"]);
// Independent fictional cinema-printing route; historical context only: Seoul Museum of History, colonial Seoul.
export const POSTER_ROUTE=Object.freeze(["posters","poster-proof","poster-return","poster-inspect","poster-apprentice","poster-edition","poster-distribute"]);
export function posterSite(s){
 const done=new Set(s.events||[]);
 return (done.has("posters")&&!done.has("poster-proof"))||(done.has("poster-inspect")&&!done.has("poster-apprentice"))?"market":"theater";
}
// Fictional apprentice appears only for the active encounter, derived from the old save.
export function apprenticeSite(s){return s.role&&((s.events.includes("poster-inspect")&&!s.events.includes("poster-apprentice"))||(s.events.includes("poster-edition")&&!s.events.includes("poster-distribute")))?"market":null;}
export const EVENTS=[
 {id:"lost-ticket",site:"hq",title:["사라진 극장 표","The missing ticket"],scene:["극장 앞 어린 관객이 표를 잃었다. 상영이 곧 시작된다.","A young visitor lost their ticket just before the show."],choices:[{label:["매표소에 함께 문의한다","Ask at the ticket booth"],xp:25,trust:2},{label:["자리 양보를 부탁한다","Ask someone to give up a seat"],xp:15,trust:1}]},
 {id:"ledger",site:"market",title:["장부의 천재","The ledger genius"],scene:["포목 3필이 각 5전, 쌀 2되가 각 3전이다. 총액은?","Three cloth bundles cost 5 each; two rice measures cost 3 each. Total?"],choices:[{label:["21전","21 jeon"],xp:35,trust:2},{label:["25전","25 jeon"],xp:10,trust:0}]},
 {id:"soup-table",site:"market",title:["국밥 네 그릇의 비밀","The four bowls mystery"],scene:["네 그릇이 도착했는데 숟가락이 세 개뿐이다. 과장된 협상이 시작된다.","Four bowls arrive with only three spoons. A dramatic negotiation begins."],choices:[{label:["숟가락 하나 더 부탁한다","Ask for another spoon"],xp:25,trust:2},{label:["가위바위보로 정한다","Play rock-paper-scissors"],xp:20,trust:1}]},
 {id:"posters",site:"theater",title:["극장 간판 대작전","The poster mix-up"],scene:["허구의 공연 전단이 서로 바뀌었다. 관객이 길을 잘못 들고 있다.","Two fictional show posters have been swapped."],choices:[{label:["전단을 바르게 붙인다","Correct the posters"],xp:30,trust:2},{label:["입구에서 길을 안내한다","Guide visitors at the door"],xp:25,trust:2}]},
 {id:"poster-proof",site:"market",requires:"posters",title:["윤정호의 극장 전단 2 — 인쇄소","Yun Jeong-ho’s theater bills 2 — Proof"],scene:["[창작] 인쇄공 윤정호가 시장에서 교정쇄를 살핀다. 손님이 읽기 쉬운 전단을 골라 단성사로 가져가자. 식민지 경성의 극장 문화는 실제 배경이지만 이 인물과 의뢰는 가상이다.","[Fiction] Printer Yun checks a proof at the market. Choose an accessible bill and carry the proofs back to the theater. Colonial Seoul’s cinema culture is historical; this person and job are invented."],choices:[{label:["글자를 크게 정리한다","Set larger type"],xp:25,trust:2},{label:["상영 시각을 눈에 띄게 한다","Emphasize the show time"],xp:25,trust:2}]},
 {id:"poster-return",site:"theater",requires:"poster-proof",title:["윤정호의 극장 전단 3 — 개막","Yun Jeong-ho’s theater bills 3 — Opening"],scene:["[창작] 단성사 앞의 윤정호에게 돌아왔다. 전단을 나누는 방법을 골라 관객이 길을 잃지 않도록 돕자.","[Fiction] Return to Yun outside Danseongsa. Decide how to help visitors find the show."],choices:[{label:["입구 안내 맡기 (경험치 +45)","Guide at the entrance (+45 base XP)"],xp:45,trust:2},{label:["이웃 상인과 안내 협력 (신뢰 +4)","Coordinate with merchants (+4 trust)"],xp:25,trust:4}]},
 {id:"poster-inspect",site:"theater",requires:"poster-return",title:["윤정호의 극장 전단 4 — 마지막 교정","Yun Jeong-ho’s theater bills 4 — Final proof"],scene:["[창작] 윤정호와 세 장의 교정쇄를 비교한다. 관객에게 혼동을 주는 오류를 찾아 고쳐 보자.","[Fiction] Compare three proofs with Yun and correct mistakes that could confuse visitors."],choices:[{label:["교정 시작","Start proofreading"],xp:45,trust:3},{label:["나중에","Later"],xp:0,trust:0}]},
 {id:"poster-apprentice",site:"market",requires:"poster-inspect",title:["윤정호의 극장 전단 5 — 새 일손","Yun Jeong-ho’s theater bills 5 — A new apprentice"],scene:["[창작] 시장의 인쇄 견습생 오재민이 활자를 잘못 골랐다. 윤정호가 곁에서 지켜본다. 재민에게 직접 다가가 함께 배울 방법을 정하자.","[Fiction] At the market, apprentice Oh Jae-min has picked the wrong type. Yun watches nearby. Approach Jae-min and decide how to help him learn."],choices:[{label:["활자를 함께 분류한다 (경험치 +40)","Sort the type together (+40 base XP)"],xp:40,trust:2},{label:["천천히 읽고 서로 확인한다 (신뢰 +4)","Read slowly and check together (+4 trust)"],xp:25,trust:4}]},
 {id:"poster-edition",site:"theater",requires:"poster-apprentice",title:["윤정호의 극장 전단 6 — 새 판본","Yun Jeong-ho’s theater bills 6 — New edition"],scene:["[창작] 재민이 고친 전단을 윤정호에게 전달한다. 마지막 판본을 받은 윤정호가 관객을 위한 배치 방식을 묻는다.","[Fiction] Deliver Jae-min’s corrected bills to Yun. With the new edition in hand, Yun asks how to lay them out for visitors."],choices:[{label:["입구 안내대에 놓는다","Arrange at the entrance desk"],xp:45,trust:2},{label:["시장 상인과 함께 배포한다","Distribute with market merchants"],xp:25,trust:4}]},
 {id:"poster-distribute",site:"market",requires:"poster-edition",title:["윤정호의 극장 전단 7 — 시장 안내","Yun Jeong-ho’s theater bills 7 — Market distribution"],scene:["[창작] 윤정호가 남긴 전단 꾸러미를 시장의 재민에게 가져왔다. 재민과 함께 필요한 상인에게 안내하거나 배포 수량을 장부에 정리하자.","[Fiction] Bring Yun’s remaining bills to Jae-min at the market. Help merchants with directions or record the distribution together."],choices:[{label:["상인에게 길을 안내한다 (경험치 +45)","Guide merchants (+45 base XP)"],xp:45,trust:2},{label:["배포 장부를 함께 정리한다 (신뢰 +4)","Record the distribution (+4 trust)"],xp:25,trust:4}]},
 {id:"paper-bout",site:"park",title:["전설의 딱지 대결","The legendary paper game"],scene:["진지한 결투인 줄 알았더니 딱지치기 대회다.","A dramatic challenge turns out to be a paper-flipping contest."],choices:[{label:["규칙을 배우고 도전한다","Learn the rules and play"],xp:30,trust:2},{label:["관객으로 응원한다","Cheer from the crowd"],xp:15,trust:1}]},
 {id:"silent-walk",site:"sirasoni",title:["말 없는 동행","A quiet walk"],scene:["시라소니와 종로의 오래된 거리를 둘러보는 창작 장면이다.","A fictional scene about exploring the old streets with Sirasoni."],choices:[{label:["골목 이야기를 들어본다","Listen to stories of the alleys"],xp:30,trust:2},{label:["길을 먼저 살핀다","Look around the street"],xp:25,trust:1}]},
 {id:"rival-rules",site:"gumajeok",title:["라이벌의 약속","A rival's promise"],scene:["창작 라이벌 모임에서 다음 대회의 규칙을 의논한다.","A fictional group of rivals discusses the rules for the next contest."],choices:[{label:["공정한 규칙부터 정한다","Agree on fair rules first"],xp:35,trust:2},{label:["관객의 재미를 우선한다","Prioritize the audience"],xp:25,trust:1}]},
 {id:"office-night",site:"hq",title:["늦은 밤의 연락소","The late-night office"],scene:["하루 일을 마치고 장부와 내일 계획을 정리한다.","The day's work ends; prepare tomorrow's ledger and plans."],choices:[{label:["일을 정리하고 휴식한다","Finish the ledger and rest"],xp:20,trust:1,rest:true},{label:["새 의뢰를 준비한다","Prepare a new contract"],xp:25,trust:2}]},
 {id:"book-request",site:"theater",title:["한서윤의 작은 책방 1 — 부탁","Han Seo-yun’s little bookshop 1 — A request"],scene:["[창작] 가상의 교사 한서윤이 극장 골목에서 말을 건다. 1938년 조선어 교육이 크게 위축된 가운데 이웃 아이들과 읽을 낱말 공책을 만들고 싶다고 한다. 동대문시장의 종이 상인 최문식에게 가 보자.","[Fiction] A fictional teacher, Han Seo-yun, asks for help near the theater. As Korean-language education is being curtailed in 1938, she wants reading notebooks for neighborhood children. Visit paper merchant Choi Mun-sik at the market."],choices:[{label:["어떤 낱말을 담을지 묻고 출발","Ask about the words, then set out"],xp:20,trust:1},{label:["필요한 종이 수량을 확인한다","Confirm the paper quantity"],xp:20,trust:2}]},
 {id:"book-paper",site:"market",requires:"book-request",title:["한서윤의 작은 책방 2 — 종이","Han Seo-yun’s little bookshop 2 — Paper"],scene:["[창작] 최문식은 남은 종이를 내어 준다. 작은 공책에 어떤 내용을 넣을지 의견을 묻는다. 선택 후 연락소로 가져가자.","[Fiction] Choi offers spare paper and asks what the notebooks should contain. Decide, then take them to the office."],choices:[{label:["시장과 거리의 일상 낱말","Everyday words from the street and market"],xp:25,trust:2},{label:["아이들이 읽을 짧은 이야기","Short stories for children"],xp:25,trust:2}]},
 {id:"book-return",site:"hq",requires:"book-paper",title:["한서윤의 작은 책방 3 — 함께 읽기","Han Seo-yun’s little bookshop 3 — Reading together"],scene:["[창작] 연락소에서 한서윤과 최문식이 함께 공책을 정리한다. 아이들이 어렵지 않게 읽을 방법을 고른다. 이 사건과 인물은 역사 기록이 아닌 창작이다.","[Fiction] Han and Choi sort the notebooks at the office. Choose an accessible way for children to read. These characters and events are invented, not documented history."],choices:[{label:["낱말과 그림을 함께 넣는다","Pair words with pictures"],xp:45,trust:3},{label:["서로 읽어 주는 시간을 마련한다","Arrange time to read together"],xp:45,trust:3}]},
 {id:"reading-plan",site:"hq",requires:"book-return",title:["한서윤의 작은 책방 4 — 읽는 모임","Han Seo-yun’s little bookshop 4 — Reading circle"],scene:["[창작] 공책이 완성되었다. 한서윤과 탑골공원에서 작은 읽기 모임을 열기로 한다. 먼저 읽을 내용을 정하자.","[Fiction] The notebooks are ready. Han proposes a small reading circle in Tapgol Park. Decide what to read before heading there."],choices:[{label:["거리에서 만나는 낱말부터 연습","Practice words seen on the street"],xp:20,trust:2},{label:["짧은 이야기를 돌아가며 읽기","Take turns reading short stories"],xp:20,trust:2}]},
 {id:"reading-circle",site:"park",requires:"reading-plan",title:["한서윤의 작은 책방 5 — 공원에서","Han Seo-yun’s little bookshop 5 — In the park"],scene:["[창작] 공원에 먼저 와 있는 한서윤이 공책을 펼친다. 처음 배우는 이웃이 틀린 낱말을 읽었다. 어떻게 도울까?","[Fiction] Han opens a notebook in the park. A beginner misreads a word. How will you help?"],choices:[{label:["천천히 함께 읽고 다시 기회를 준다","Read together slowly and invite another try"],xp:40,trust:3},{label:["그림과 낱말을 연결해 설명한다","Explain by matching the word to a picture"],xp:40,trust:3}]},
 {id:"reading-distribute",site:"hq",requires:"reading-circle",title:["한서윤의 작은 책방 6 — 남은 공책","Han Seo-yun’s little bookshop 6 — Spare notebooks"],scene:["[창작] 한서윤이 남은 공책을 묶어 준다. 시장의 최문식에게 직접 전달해 다음 모임에 쓸지, 필요한 이웃에게 나눌지 의논하자.","[Fiction] Han bundles spare notebooks. Carry them to Choi at the market and decide whether to reserve them for the next circle or share them with neighbors."],choices:[{label:["공책 꾸러미를 맡는다","Take the notebook bundle"],xp:15,trust:1},{label:["공책 수량을 확인하고 맡는다","Count and take the bundle"],xp:15,trust:1}]},
 {id:"reading-receipt",site:"market",requires:"reading-distribute",title:["한서윤의 작은 책방 7 — 시장의 약속","Han Seo-yun’s little bookshop 7 — A market promise"],scene:["[창작] 최문식에게 공책을 전달했다. 상인은 다음 모임을 준비할지, 이웃들에게 나누어 줄지 묻는다. 직접 전달해야 일이 끝난다.","[Fiction] Deliver the notebooks to Choi. He asks whether to prepare the next gathering or give them to neighbors. The delivery completes the task."],choices:[{label:["다음 모임 준비 (경험치 +45)","Prepare the next circle (+45 base XP)"],xp:45,trust:2},{label:["이웃에게 나눔 (신뢰 +4)","Share with neighbors (+4 trust)"],xp:25,trust:4}]}
];
// Fictional scene blocking, not an asserted historical itinerary. Existing saves determine the cast.
export function bookCast(s){
 const done=new Set(s.events||[]);
 return {
  teacher:done.has("reading-circle")?"hq":done.has("reading-plan")?"park":done.has("book-paper")?"hq":done.has("book-request")?null:"theater",
  merchant:done.has("reading-distribute")?"market":done.has("book-paper")?"hq":"market"
 };
}
// Derive cargo from the existing ordered, version-1 event save; no parallel inventory.
export function bookCargo(s){
 const done=new Set(s.events||[]);
 if(!s.role)return null;
 if(done.has("reading-distribute")&&!done.has("reading-receipt"))return "notebooks";
 if(done.has("book-paper")&&!done.has("book-return"))return "paper";
 return null;
}
// One visible bundle at a time; pending print delivery resumes after book cargo.
export function activeCargo(s){
 const book=bookCargo(s);
 if(book)return {kind:book,site:book==="paper"?"hq":"market"};
 const done=new Set(s.events||[]);
 if(s.role&&done.has("posters")&&done.has("poster-proof")&&!done.has("poster-return"))return {kind:"posters",site:"theater"};
 if(s.role&&done.has("poster-apprentice")&&!done.has("poster-edition"))return {kind:"posters",site:"theater"};
 if(s.role&&done.has("poster-edition")&&!done.has("poster-distribute"))return {kind:"posters",site:"market"};
 return null;
}
export function eventAvailable(s,e){
 return !!s.role&&!!e&&!s.events.includes(e.id)&&(!e.requires||s.events.includes(e.requires));
}
// Explicitly tracked character routes follow the next eligible episode across saves.
export function nextRouteEvent(s,route){
 const ids=route==="book"?BOOK_ROUTE:route==="printer"?POSTER_ROUTE:null;
 return ids?.map(id=>EVENTS.find(e=>e.id===id)).find(e=>eventAvailable(s,e))||null;
}
export function trackRoute(s,route){
 if(!s.role||(route!==null&&!nextRouteEvent(s,route)))return false;
 s.trackedRoute=route;return true;
}
export function storyObjective(s,guildSite=null){
 if(!s.role)return null;
 const cargo=activeCargo(s);
 if(cargo)return {kind:"cargo",site:cargo.site};
 const tracked=nextRouteEvent(s,s.trackedRoute);
 if(tracked)return {kind:"side",site:tracked.site,eventId:tracked.id};
 const c=CHAPTERS[s.chapter];
 if(c)return {kind:"chapter",site:c.type==="guild"&&guildSite?guildSite:c.site};
 const side=nextRouteEvent(s,"book")||nextRouteEvent(s,"printer");
 return side?{kind:"side",site:side.site,eventId:side.id}:null;
}
export function resolveEvent(s,id,choice,site){
 const e=EVENTS.find(x=>x.id===id);if(!eventAvailable(s,e)||e.site!==site||!(choice===0||choice===1))return false;
 if(id==="poster-inspect")return false; // rewards require the completed proofreading activity
 if(["poster-return","poster-edition","poster-distribute"].includes(id)){const cargo=activeCargo(s);if(cargo?.kind!=="posters"||cargo.site!==site)return false;}
 if(id==="paper-bout"&&(choice===0||s.paper))return false; // play the actual game or spectate before entering
 const c=e.choices[choice];s.events.push(id);s.trust=Math.min(100,s.trust+c.trust);
 award(s,c.xp+Math.min(10,s.stats.insight-1)*2);if(s.trackedRoute&&!nextRouteEvent(s,s.trackedRoute))s.trackedRoute=null;if(c.rest){s.hp=maxHP(s);s.stamina=maxStamina(s);}return true;
}
export const STATS=["strength","agility","insight"];
export const xpNeed=level=>80+level*40;
export function initial(){return {version:1,role:null,level:1,xp:0,points:0,stats:{strength:1,agility:1,insight:1},hp:100,stamina:100,chapter:0,trust:0,ride:0,stamps:[],events:[],wins:0,choices:[],guildBase:0,paper:null,proof:null,trackedRoute:null};}
const num=(v,lo,hi,d)=>Number.isFinite(v)?Math.max(lo,Math.min(hi,v)):d;
const integer=(v,lo,hi,d)=>Number.isInteger(v)?num(v,lo,hi,d):d;
export function maxHP(s){return 100+8*(s.level-1)+5*(s.stats.strength-1);}
export function maxStamina(s){return 100+4*(s.level-1)+5*(s.stats.agility-1);}
export function restore(raw){
 const s=initial();if(raw?.version!==1)return s;
 s.role=Object.hasOwn(ROLES,raw.role)?raw.role:null;
 for(const [k,lo,hi] of [["level",1,50],["xp",0,100000],["points",0,100],["chapter",0,CHAPTERS.length],["trust",-100,100],["wins",0,100000],["guildBase",0,100000]])s[k]=integer(raw[k],lo,hi,s[k]);
 for(const k of STATS)s.stats[k]=integer(raw.stats?.[k],1,101,1);
 s.hp=num(raw.hp,1,maxHP(s),maxHP(s));s.stamina=num(raw.stamina,0,maxStamina(s),maxStamina(s));s.ride=num(raw.ride,0,1000000,0);
 s.stamps=Array.isArray(raw.stamps)?[...new Set(raw.stamps.filter(x=>["hq","market","park","theater","duhan","sirasoni","gumajeok"].includes(x)))]:[];
 s.events=Array.isArray(raw.events)?[...new Set(raw.events.filter(id=>EVENTS.some(e=>e.id===id)))]:[];
 // Keep a valid prefix of the optional route when restoring old or malformed saves.
 for(const route of [BOOK_ROUTE,POSTER_ROUTE])for(let i=1;i<route.length;i++)if(!s.events.includes(route[i-1]))s.events=s.events.filter(id=>id!==route[i]);
 if(s.role&&!s.events.includes("paper-bout")&&raw.paper&&Number.isInteger(raw.paper.round)&&raw.paper.round>=0&&raw.paper.round<3&&Number.isInteger(raw.paper.score)&&raw.paper.score>=0&&raw.paper.score<=raw.paper.round)s.paper={round:raw.paper.round,score:raw.paper.score};
 if(eventAvailable(s,EVENTS.find(e=>e.id==="poster-inspect"))&&raw.proof&&Number.isInteger(raw.proof.round)&&raw.proof.round>=0&&raw.proof.round<3&&Number.isInteger(raw.proof.score)&&raw.proof.score>=0&&raw.proof.score<=raw.proof.round)s.proof={round:raw.proof.round,score:raw.proof.score};
 s.trackedRoute=nextRouteEvent(s,raw.trackedRoute)?raw.trackedRoute:null;
 s.choices=Array.isArray(raw.choices)?raw.choices.filter(x=>Number.isInteger(x)&&x>=0&&x<=1).slice(0,6):[];return s;
}
// Save only arena resource losses, never award XP/wins or restore resources mid-match.
export function checkpointArena(s,hp,stamina){
 if(!s.role||!Number.isFinite(hp)||!Number.isFinite(stamina))return false;
 const nextHP=Math.min(s.hp,Math.max(1,hp)),nextSTA=Math.min(s.stamina,Math.max(0,stamina));
 if(nextHP===s.hp&&nextSTA===s.stamina)return false;
 s.hp=nextHP;s.stamina=nextSTA;return true;
}
export function award(s,amount){
 if(!Number.isFinite(amount)||amount<0)return s;
 s.xp+=Math.floor(amount);
 while(s.level<50&&s.xp>=xpNeed(s.level)){s.xp-=xpNeed(s.level);s.level++;s.points+=2;s.hp=maxHP(s);s.stamina=maxStamina(s);}
 if(s.level===50)s.xp=Math.min(s.xp,xpNeed(50)-1);return s;
}
export function chooseRole(s,id,guildCompleted=0){
 if(s.role||!Object.hasOwn(ROLES,id))return false;
 s.role=id;s.stats[ROLES[id].bonus]++;s.hp=maxHP(s);s.stamina=maxStamina(s);
 s.guildBase=integer(guildCompleted,0,100000,0);return true;
}
export function spend(s,stat){
 if(!STATS.includes(stat)||s.points<1||s.stats[stat]>=101)return false;
 s.points--;s.stats[stat]++;return true;
}
export function visit(s,site){
 if(!s.role||!["hq","market","park","theater","duhan","sirasoni","gumajeok"].includes(site)||s.stamps.includes(site))return false;
 s.stamps.push(site);award(s,15);return true;
}
export function finish(s,site,{choice=null,guildCompleted=0,won=false}={}){
 const c=CHAPTERS[s.chapter];if(!s.role||!c||site!==c.site)return false;
 if(c.type==="choice"&&(choice!==0&&choice!==1))return false;
 if(c.type==="guild"&&guildCompleted<=s.guildBase)return false;
 if(c.type==="ride"&&s.ride<120)return false;
 if(c.type==="spar"&&!won)return false;
 if(c.type==="choice"){s.choices.push(choice);s.trust=Math.min(100,s.trust+(choice===0?2:1));}
 s.chapter++;award(s,c.xp);return true;
}
// Starting a bout costs real stamina. Commit it before any modal interaction.
export const canStartBout=s=>!!s.role&&s.hp>=20&&s.stamina>=8;
export function startBout(s){if(!canStartBout(s))return null;s.stamina-=8;return newBout(s);}
export function playBoutTurn(s,b,move){
 const next=boutTurn(b,move,s.stats);
 if(next!==b)s.hp=Math.max(1,next.player);
 return next;
}
export function newBout(s){return {round:0,player:Math.max(1,Math.round(s.hp)),rival:48+Math.min(30,s.level*4),energy:4,status:"active",last:""};}
// Friendly turn-based sparring: guard beats strike, feint beats guard, strike beats feint.
// Deterministic visible rival intent allows tactical decisions, not a random damage lottery.
export const MOVES=["guard","feint","strike"];
export function intent(b){return ["strike","guard","feint"][(b.round+Math.floor(b.round/3))%3];}
export function boutTurn(b,move,stats){
 if(b.status!=="active"||!MOVES.includes(move))return b;
 const r={...b},other=intent(b),cost=move==="strike"?2:move==="feint"?1:0;
 if(r.energy<cost){r.last="tired";return r;}
 r.energy=Math.min(5,r.energy-cost+(move==="guard"?2:0));
 const wins=(move==="guard"&&other==="strike")||(move==="feint"&&other==="guard")||(move==="strike"&&other==="feint");
 if(wins){r.rival=Math.max(0,r.rival-(10+Math.min(15,stats.strength*2)+(move==="strike"?5:0)));r.last="win";}
 else if(move===other){r.rival=Math.max(0,r.rival-3);r.player=Math.max(0,r.player-3);r.last="draw";}
 else{r.player=Math.max(0,r.player-Math.max(4,14-Math.min(10,stats.agility)));r.last="loss";}
 r.round++;if(r.rival===0)r.status="won";else if(r.player===0||r.round>=14)r.status="lost";return r;
}

// Optional original three-round paper-flipping game.
export const PAPER_ROUNDS=[
 {hint:["가벼운 딱지가 평평하게 놓였다.","A light tile lies flat."],answer:"tap"},
 {hint:["두꺼운 딱지의 가장자리가 살짝 들렸다.","A thick tile has a raised edge."],answer:"edge"},
 {hint:["딱지가 거친 바닥에 단단히 붙었다.","The tile grips the rough ground."],answer:"power"}
];
export const PAPER_MOVES=["tap","edge","power"];
export function startPaper(s,site){
 if(!s.role||site!=="park"||s.events.includes("paper-bout")||s.paper||s.stamina<6)return false;
 s.stamina-=6;s.paper={round:0,score:0};return true;
}
export function paperTurn(s,site,move){
 if(!s.role||site!=="park"||!s.paper||s.events.includes("paper-bout")||!PAPER_MOVES.includes(move))return null;
 const hit=move===PAPER_ROUNDS[s.paper.round].answer;
 const score=s.paper.score+Number(hit),round=s.paper.round+1;
 if(round<3){s.paper={round,score};return {hit,score,round,status:"active"};}
 s.paper=null;
 const won=score>=2;
 if(won){s.events.push("paper-bout");s.trust=Math.min(100,s.trust+2);award(s,40+Math.min(10,s.stats.insight-1)*2);}
 return {hit,score,round,status:won?"won":"lost"};
}

// Original proofreading exercise; no archival poster or real screening schedule.
export const PROOF_ROUNDS=Object.freeze([
 {prompt:["원고: 오후 3시 / 교정쇄: 오후 5시","Manuscript: 3 PM / Proof: 5 PM"],choices:[["오후 3시로 정정","Correct to 3 PM"],["오후 5시 유지","Keep 5 PM"]],answer:0},
 {prompt:["원고: 정문 입장 / 교정쇄: 뒷문 입장","Manuscript: front entrance / Proof: rear entrance"],choices:[["뒷문 유지","Keep rear entrance"],["정문으로 정정","Correct to front entrance"]],answer:1},
 {prompt:["원고: 표 한 장 / 교정쇄: 표 두 장","Manuscript: one ticket / Proof: two tickets"],choices:[["한 장으로 정정","Correct to one ticket"],["두 장 유지","Keep two tickets"]],answer:0}
]);
export function startProof(s,site){
 if(site!=="theater"||s.proof||s.stamina<6||!eventAvailable(s,EVENTS.find(e=>e.id==="poster-inspect")))return false;
 s.stamina-=6;s.proof={round:0,score:0};return true;
}
export function proofTurn(s,site,choice){
 const e=EVENTS.find(e=>e.id==="poster-inspect");
 if(site!=="theater"||!s.proof||!eventAvailable(s,e)||!(choice===0||choice===1))return null;
 const {round,score}=s.proof,hit=choice===PROOF_ROUNDS[round].answer,nextScore=score+Number(hit);
 if(round+1<PROOF_ROUNDS.length){s.proof={round:round+1,score:nextScore};return {hit,status:"active",score:nextScore};}
 s.proof=null;const won=nextScore>=2;
 if(won){s.events.push(e.id);s.trust=Math.min(100,s.trust+e.choices[0].trust);award(s,e.choices[0].xp+Math.min(10,s.stats.insight-1)*2);}
 return {hit,status:won?"won":"lost",score:nextScore};
}
