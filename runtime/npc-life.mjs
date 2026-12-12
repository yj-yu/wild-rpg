import {residentGreeting,RESIDENTS,restoreSocial,greet,converse,topics,dayPhase,routeStep,followUp,canMeet,residentPlan,completeMarketTrade,marketErrandStage,advanceMarketErrand,recheckMarketErrand,marketCargoMode,localDetour} from './gameplay/npc-life.mjs';
import {makeClothBundle,clothTransferPose,clothTransferYaw,clothCarryPose} from './graphics/cloth-bundle.mjs';
// Resident routes are small local pedestrian loops, not invented historical home addresses.
export function installNpcLife(K,guild,people){
 const P=K.player,L=window.I18N.L,scene=K.scene,key="etaverse.wild-rpg.social.v1";
 let social=restoreSocial(null);try{social=restoreSocial(JSON.parse(localStorage.getItem(key)))}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(social))}catch{}};
 const occupied=()=>K.wildFight?.active||K.wildRickshaw?.active;
 const nearPoint=(x,z)=>!P.blocked(x,z)&&!K.vehicles?.occupiedAt?.(x,z);
 const segment=(a,b)=>{const n=Math.max(1,Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/.5));for(let i=0;i<=n;i++)if(!nearPoint(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n))return false;return true;};
 const residents=[];
 for(const [i,p] of RESIDENTS.entries()){
  const origin=guild.sites[p.site];let home=null;
  const porter=p.id==="cloth"?residents.find(a=>a.p.id==="porter"):null;
  if(porter){const q=porter.points[0];for(let j=0;j<16;j++){const a=j*Math.PI/8,c=[q[0]+Math.cos(a)*2.8,q[1]+Math.sin(a)*2.8];if(segment(q,c)&&people.every(n=>Math.hypot(c[0]-n.g.position.x,c[1]-n.g.position.z)>3)){home=c;break;}}}
  if(p.id==="cloth"&&!home)continue; // Do not spawn the extra resident on an unverified footprint.
  if(!home)for(const r of [4,6,8,10]){for(let j=0;j<16;j++){const a=(j+i*3)*Math.PI/8,q=[origin[0]+Math.cos(a)*r,origin[1]+Math.sin(a)*r];if(nearPoint(...q)&&people.every(n=>Math.hypot(q[0]-n.g.position.x,q[1]-n.g.position.z)>3)&&residents.every(n=>Math.hypot(q[0]-n.mesh.position.x,q[1]-n.mesh.position.z)>2)){home=q;break;}}if(home)break;}
  if(!home)home=[...origin];
  const points=[home];for(let j=0;j<16&&points.length<3;j++){const a=(j+i*2)*Math.PI/8,q=[home[0]+Math.cos(a)*5,home[1]+Math.sin(a)*5];if(points.every(v=>Math.hypot(v[0]-q[0],v[1]-q[1])>2&&segment(v,q)))points.push(q);}
  const mesh=K.makeStudent(p.color);mesh.name="wild-resident-"+p.id;mesh.userData.wildNpc="resident-"+p.id;if(mesh.userData.bag)mesh.userData.bag.visible=false;
  mesh.position.set(home[0],K.hAt(...home)+.04,home[1]);scene.add(mesh);
  residents.push({p,mesh,points,index:0,wait:i*.4,phase:-1,travel:0,moving:false,detour:null,blockedAttempts:0});
 }
 const actors=[...residents,...people.map(n=>({p:{...n.p,name:n.p.name.split(" / "),role:n.p.role.split(" / ")},mesh:n.g,fixed:true}))];
 const dialog=document.createElement("dialog");dialog.id="wild-npc-chat";dialog.style.cssText="width:min(420px,92vw);max-height:75dvh;overflow:auto;background:#241c17;color:#f5e8d3;border:1px solid #a68b61;border-radius:9px;padding:18px";document.body.append(dialog);
 let current=null,reply=null,topicSelected=false;
 const d=a=>Math.hypot(P.pos.x-a.mesh.position.x,P.pos.z-a.mesh.position.z);
 const closest=(onlyResidents=false)=>{const list=(onlyResidents?residents:actors).filter(a=>a.mesh.visible&&d(a)<(onlyResidents?2.8:4));return list.sort((a,b)=>d(a)-d(b))[0]||null;};
 const hour=()=>K.clock?.hour??12,day=()=>K.clock?.day??0;
 const plan=()=>residentPlan(hour(),K.weather?.kind);
 const bundle=makeClothBundle(K.T);scene.add(bundle);
 const activity=a=>plan().wet?["비·눈이 내려 가까운 자리에서 쉬는 중","Pausing nearby in wet weather"]:a.p.schedule?[a.p.schedule[dayPhase(hour())],["Morning routine","Daytime routine","Evening routine"][dayPhase(hour())]]:null;
 const el=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;dialog.append(e);return e};
 function close(){P.clearInput();dialog.close();current=null;reply=null;topicSelected=false;}
 dialog.addEventListener("cancel",e=>{e.preventDefault();close();});
 function btn(id,label,fn){const b=el("button",label);b.id=id;b.type="button";b.style.cssText="display:block;width:100%;margin:7px 0;text-align:left;background:#51402f;color:#f7e8cd;border:1px solid #8d7754;padding:10px;border-radius:5px";b.onclick=fn;return b;}
 function render(){if(!current)return;dialog.replaceChildren();const p=current.p,a=social[p.id];
  el("h2",L(...p.name));el("p",L(...p.role)+" · "+L("친밀도 ","Bond ")+a.bond);
  if(p.schedule)el("p",L("현재: ","Now: ")+L(...activity(current)));
  if(["cloth","porter"].includes(p.id)&&a.tradeDay===day())el("p",L("오늘 포목 운송 약속을 마쳤어요.","Today’s cloth delivery arrangement is settled."));
  const progress=K.wildStory?.state,g=guild.state;
  if(p.id==="duhan"&&g.crew>=3)el("p",L("동료들이 늘었군. 서로 잘 살피게.","Your group has grown. Look after one another."));
  if(p.id==="porter"&&g.completed>0)el("p",L("지난번 의뢰를 마쳤다는 소식을 들었어요.","I heard you finished a delivery."));
  if(p.id==="usher"&&progress?.wins>0)el("p",L("연무에서 승리했다면서요? 다음에도 응원할게요.","I heard you won a bout. Good luck next time."));
  const greetings=a.visits===1?["처음 보는 얼굴이군요. 무슨 일인가요?","A new face. What brings you here?"]:a.bond>=5?["오랜만이군요, 반갑습니다.","Good to see you again, friend."]:["또 뵙네요. 오늘은 어떤 이야기인가요?","We meet again. What's on your mind?"];
  el("p",reply?L(...reply):L(...greetings)).id="npc-reply";
  topics(p.id).forEach((t,i)=>btn("npc-topic-"+i,L(t[0],t[1]),()=>{if(!current||d(current)>4.5||occupied()){close();return;}reply=converse(social,p.id,i,hour(),day());topicSelected=true;save();render();}));
  if(["tea","porter","cloth"].includes(p.id)){
   if(a.choice)el("p",a.choice==="ledger"?L("지난번 장부 이야기를 나눴지요.","Last time we discussed the ledger."):L("지난번엔 다음에 의논하기로 했지요.","Last time we agreed to talk later."));
   if(topicSelected){
    const decide=choice=>{if(!current||d(current)>4.5||occupied())return close();if(choice==="ledger"&&!guild.near())return;if(!followUp(social,p.id,choice,day()))return;save();if(choice==="ledger"){close();guild.open();}else{reply=["좋아요. 다음에 다시 이야기하지요.","All right. Let's talk again later."];topicSelected=false;render();}};
    const ledger=btn("npc-follow-ledger",L("가까운 거래 장부 확인","Check the local ledger"),()=>decide("ledger"));ledger.disabled=!guild.near();
    btn("npc-follow-later",L("다음에 다시 의논하기","Discuss it next time"),()=>decide("later"));
   }
  }
  if(["cloth","porter"].includes(p.id)){
   const stage=marketErrandStage(social,day());
   if(stage===1)el("p",L("포목상 부탁: 이만복에게 다음 짐의 수량을 확인하세요.","Cloth merchant’s request: ask Lee Man-bok to confirm the next load."));
   if(stage===2)el("p",social.cloth.errandRecheck?L("장부 수량을 이만복에게 다시 확인해야 합니다.","Recheck the ledger quantity with Lee Man-bok."):L("짐꾼의 확인을 한복례에게 전하세요.","Report the porter’s confirmation to Han Bok-rye."));
   if(stage===3)el("p",L("오늘의 시장 심부름 완료 · 두 주민의 친밀도 +2","Today's market errand complete · +2 bond with each resident"));
   const labels=[["다음 짐 수량 확인 맡기","Offer to confirm the next load"],["다음 짐 수량을 확인하기","Confirm the next load"],["포목상에게 확인 내용 전하기","Report the confirmation"]];
   if(stage>=0&&stage<3&&p.id===["cloth","porter","cloth"][stage]){
    const advance=load=>{
     if(!current||d(current)>4||occupied()||marketErrandStage(social,day())!==stage)return;
     if(!advanceMarketErrand(social,p.id,day(),load)){
      if(stage===2){save();reply=["장부의 수량과 맞지 않네요. 짐꾼에게 다시 확인해 주세요.","That does not match the ledger. Please check with the porter again."];render();}
      return;
     }
     save();const n=social.cloth.errandLoad;
     reply=[["고마워요. 이만복 씨에게 확인해 주세요.","Thank you. Please check with Lee Man-bok."],["다음 짐은 천 "+n+"묶음입니다. 포목상에게 전해 주세요.","The next load is "+n+" bundles of cloth. Please tell the merchant."],["확인해 줘서 고마워요. 덕분에 준비를 마쳤어요.","Thank you for checking. We can finish preparing."]][stage];topicSelected=false;render();
    };
    if(stage===2){
     el("p",L("이만복이 알려 준 수량은 몇 묶음인가요?","How many bundles did Lee Man-bok confirm?"));
     if(!social.cloth.errandRecheck)for(const n of [2,3,4])btn("npc-market-report-"+n,L(n+"묶음",n+" bundles"),()=>advance(n));
    }else btn("npc-market-errand",L(...labels[stage]),()=>advance());
   }
   if(stage===2&&p.id==="porter")btn("npc-market-remind",L("수량 다시 확인하기","Check the quantity again"),()=>{
    if(!current||d(current)>4||occupied()||marketErrandStage(social,day())!==2)return;
    if(recheckMarketErrand(social,p.id,day()))save();
    const n=social.cloth.errandLoad;reply=["천 "+n+"묶음입니다. 잊지 마세요.","It is "+n+" bundles of cloth."];render();
   });
  }
  btn("npc-close",L("다음에 봐요","See you later"),close);
 }
 function open(a=closest()){if(!a||occupied()||document.querySelector("dialog[open]"))return false;current=a;reply=null;topicSelected=false;greet(social,a.p.id);save();P.clearInput();render();dialog.showModal();return true;}
 K.addButton("b-npc-talk",L("대화","Talk"),L("가까운 인물과 대화","Talk to a nearby resident"),()=>{if(!open())K.toast(L("인물에게 가까이 다가가세요.","Approach a resident first."));});
 const marketPair=[residents.find(a=>a.p.id==="porter"),residents.find(a=>a.p.id==="cloth")];
 let meeting=0,cooldown=0,meetings=0;
 const coords=a=>[a.mesh.position.x,a.mesh.position.z];
 const face=(a,x,z,dt)=>{const m=a.mesh;if(Math.hypot(x-m.position.x,z-m.position.z)<.2)return;const yaw=Math.atan2(x-m.position.x,z-m.position.z),delta=Math.atan2(Math.sin(yaw-m.rotation.y),Math.cos(yaw-m.rotation.y));m.rotation.y+=delta*(1-Math.exp(-7*dt));};
 function update(dt){
  dt=Math.max(0,Math.min(.1,dt));
  const {phase:ph,wet,speed,homeOnly}=plan();
  const [porter,cloth]=marketPair;
  cooldown=Math.max(0,cooldown-dt);
  const eligible=ph===1&&!wet&&porter&&cloth&&social.cloth.tradeDay<day()&&!occupied()&&d(porter)<85&&d(cloth)<85&&canMeet(coords(porter),coords(cloth),[P.pos.x,P.pos.z],segment)&&!(dialog.open&&(current===porter||current===cloth));
  if(meeting>0){const previous=meeting;meeting=eligible?Math.max(0,meeting-dt):0;if(!meeting){cooldown=12;if(eligible&&previous<=dt&&completeMarketTrade(social,day()))save();}}
  else if(eligible&&!cooldown){meeting=4;meetings++;}

  for(const a of residents){
   const mesh=a.mesh,dist=d(a);mesh.visible=dist<85;
   const chatting=current===a&&dialog.open,paired=meeting>0&&marketPair.includes(a);
   mesh.userData.npcHello=residentGreeting(a,dist,dt,()=>segment(coords(a),[P.pos.x,P.pos.z]),paired||dialog.open||occupied());
   if(!mesh.visible){a.moving=false;continue;}
   if(paired){const other=a===porter?cloth:porter;face(a,other.mesh.position.x,other.mesh.position.z,dt);K.humanGait?.(mesh,a.travel*3,false,false,0);a.moving=false;continue;}
   if(chatting||a.nearPlayer){K.humanGait?.(mesh,a.travel*3,false,false,0);face(a,P.pos.x,P.pos.z,dt);a.moving=false;continue;}
   const mode=ph+(wet?3:0);
   if(a.phase!==mode){a.phase=mode;a.index=homeOnly?0:(ph+a.points.length-1)%a.points.length;a.wait=0;a.detour=null;a.blockedAttempts=0;}
   if(a.wait>0){a.wait=Math.max(0,a.wait-dt);a.moving=false;K.humanGait?.(mesh,a.travel*3,false,false,0);continue;}
   const q=a.points[a.index],pos=[mesh.position.x,mesh.position.z],target=a.detour||q;
   const clear=(x,z)=>nearPoint(x,z)&&residents.every(other=>other===a||Math.hypot(x-other.mesh.position.x,z-other.mesh.position.z)>1.2);
   const next=routeStep(pos,target,dt,speed,clear);a.moving=next.moved>0;
   if(next.moved){const [x,z]=next.position,yaw=Math.atan2(x-pos[0],z-pos[1]),delta=Math.atan2(Math.sin(yaw-mesh.rotation.y),Math.cos(yaw-mesh.rotation.y));mesh.rotation.y+=delta*Math.min(1,dt*7);mesh.position.set(x,K.hAt(x,z)+.04,z);a.travel+=next.moved;K.humanGait?.(mesh,a.travel*3,false,false,.75);}
   if(!next.moved)K.humanGait?.(mesh,a.travel*3,false,false,0);
   if(next.arrived){
    if(a.detour){a.detour=null;a.blockedAttempts=0;}
    else{a.index=homeOnly?0:(a.index+1)%a.points.length;a.wait=homeOnly?10:ph===1?3:6;a.blockedAttempts=0;}
   }else if(!next.moved&&dt>0){
    const clearPath=(u,v)=>{const n=Math.max(1,Math.ceil(Math.hypot(u[0]-v[0],u[1]-v[1])/.25));for(let i=1;i<=n;i++)if(!clear(u[0]+(v[0]-u[0])*i/n,u[1]+(v[1]-u[1])*i/n))return false;return true;};
    a.detour=localDetour(pos,q,clearPath);
    a.wait=a.detour?.25:1.5;
    if(a.detour)a.blockedAttempts=0;
    else if(++a.blockedAttempts>=3&&!homeOnly){a.index=(a.index+1)%a.points.length;a.blockedAttempts=0;}
   }
  }
  bundle.visible=false;bundle.rotation.set(0,0,0);
  if(porter&&cloth){
   const mode=marketCargoMode(meeting,ph,wet,social.cloth.tradeDay,day(),d(porter),d(cloth));
   if(mode==="meeting"){const x=(porter.mesh.position.x+cloth.mesh.position.x)/2,z=(porter.mesh.position.z+cloth.mesh.position.z)/2,m=porter.mesh;
    const ground=[x,K.hAt(x,z)+.02,z],back=[m.position.x-Math.sin(m.rotation.y)*.27,m.position.y+.83,m.position.z-Math.cos(m.rotation.y)*.27];
    bundle.position.set(...clothTransferPose(ground,back,meeting));bundle.rotation.y=clothTransferYaw(cloth.mesh.rotation.y,m.rotation.y,meeting);bundle.visible=true;}
   else if(mode==="carry"){const m=porter.mesh,pose=clothCarryPose(m.position.toArray(),m.rotation.y,porter.travel,porter.moving);bundle.position.set(...pose.position);bundle.rotation.set(0,m.rotation.y,pose.roll);bundle.visible=true;}
  }
 }
 K.onFrame(update);
 K.wildNpcLife={interactResidents:()=>open(closest(true)),interactNamed:()=>{const a=closest();return !!a?.fixed&&open(a);},get prompt(){const a=closest(true);return a?L(...a.p.name)+" — E "+L("대화","Talk"):null;},get actors(){return residents.map(a=>({id:a.p.id,name:a.p.name,position:a.mesh.position.toArray(),visible:a.mesh.visible,moving:a.moving,travel:a.travel,points:a.points.map(p=>[...p]),activity:meeting>0&&marketPair.includes(a)?"운송 약속을 의논하는 중":activity(a)[0]}));},get encounter(){return {active:meeting>0,count:meetings,tradeDay:social.cloth.tradeDay,bundleVisible:bundle.visible}},get weatherPlan(){return plan()},get social(){return restoreSocial(social)}};
 return K.wildNpcLife;
}
