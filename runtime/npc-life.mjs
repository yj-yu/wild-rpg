import {RESIDENTS,restoreSocial,greet,converse,topics,dayPhase,routeStep} from './gameplay/npc-life.mjs';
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
  for(const r of [4,6,8,10]){for(let j=0;j<16;j++){const a=(j+i*3)*Math.PI/8,q=[origin[0]+Math.cos(a)*r,origin[1]+Math.sin(a)*r];if(nearPoint(...q)&&people.every(n=>Math.hypot(q[0]-n.g.position.x,q[1]-n.g.position.z)>3)){home=q;break;}}if(home)break;}
  if(!home)home=[...origin];
  const points=[home];for(let j=0;j<16&&points.length<3;j++){const a=(j+i*2)*Math.PI/8,q=[home[0]+Math.cos(a)*5,home[1]+Math.sin(a)*5];if(points.every(v=>Math.hypot(v[0]-q[0],v[1]-q[1])>2&&segment(v,q)))points.push(q);}
  const mesh=K.makeStudent(p.color);mesh.name="wild-resident-"+p.id;mesh.userData.wildNpc="resident-"+p.id;if(mesh.userData.bag)mesh.userData.bag.visible=false;
  mesh.position.set(home[0],K.hAt(...home)+.04,home[1]);scene.add(mesh);
  residents.push({p,mesh,points,index:0,wait:i*.4,phase:-1,travel:0,moving:false});
 }
 const actors=[...residents,...people.map(n=>({p:{...n.p,name:n.p.name.split(" / "),role:n.p.role.split(" / ")},mesh:n.g,fixed:true}))];
 const dialog=document.createElement("dialog");dialog.id="wild-npc-chat";dialog.style.cssText="width:min(420px,92vw);max-height:75dvh;overflow:auto;background:#241c17;color:#f5e8d3;border:1px solid #a68b61;border-radius:9px;padding:18px";document.body.append(dialog);
 let current=null,reply=null;
 const d=a=>Math.hypot(P.pos.x-a.mesh.position.x,P.pos.z-a.mesh.position.z);
 const closest=(onlyResidents=false)=>{const list=(onlyResidents?residents:actors).filter(a=>a.mesh.visible&&d(a)<(onlyResidents?2.8:4));return list.sort((a,b)=>d(a)-d(b))[0]||null;};
 const hour=()=>K.clock?.hour??12,day=()=>K.clock?.day??0;
 const el=(tag,text)=>{const e=document.createElement(tag);e.textContent=text;dialog.append(e);return e};
 function close(){P.clearInput();dialog.close();current=null;reply=null;}
 dialog.addEventListener("cancel",e=>{e.preventDefault();close();});
 function btn(id,label,fn){const b=el("button",label);b.id=id;b.type="button";b.style.cssText="display:block;width:100%;margin:7px 0;text-align:left;background:#51402f;color:#f7e8cd;border:1px solid #8d7754;padding:10px;border-radius:5px";b.onclick=fn;return b;}
 function render(){if(!current)return;dialog.replaceChildren();const p=current.p,a=social[p.id];
  el("h2",L(...p.name));el("p",L(...p.role)+" · "+L("친밀도 ","Bond ")+a.bond);
  if(p.schedule)el("p",L("현재: ","Now: ")+L(p.schedule[dayPhase(hour())],["Morning routine","Daytime routine","Evening routine"][dayPhase(hour())]));
  const progress=K.wildStory?.state,g=guild.state;
  if(p.id==="duhan"&&g.crew>=3)el("p",L("동료들이 늘었군. 서로 잘 살피게.","Your group has grown. Look after one another."));
  if(p.id==="porter"&&g.completed>0)el("p",L("지난번 의뢰를 마쳤다는 소식을 들었어요.","I heard you finished a delivery."));
  if(p.id==="usher"&&progress?.wins>0)el("p",L("연무에서 승리했다면서요? 다음에도 응원할게요.","I heard you won a bout. Good luck next time."));
  const greetings=a.visits===1?["처음 보는 얼굴이군요. 무슨 일인가요?","A new face. What brings you here?"]:a.bond>=5?["오랜만이군요, 반갑습니다.","Good to see you again, friend."]:["또 뵙네요. 오늘은 어떤 이야기인가요?","We meet again. What's on your mind?"];
  el("p",reply?L(...reply):L(...greetings)).id="npc-reply";
  topics(p.id).forEach((t,i)=>btn("npc-topic-"+i,L(t[0],t[1]),()=>{if(!current||d(current)>4.5||occupied()){close();return;}reply=converse(social,p.id,i,hour(),day());save();render();}));
  btn("npc-close",L("다음에 봐요","See you later"),close);
 }
 function open(a=closest()){if(!a||occupied()||document.querySelector("dialog[open]"))return false;current=a;reply=null;greet(social,a.p.id);save();P.clearInput();render();dialog.showModal();return true;}
 K.addButton("b-npc-talk",L("대화","Talk"),L("가까운 인물과 대화","Talk to a nearby resident"),()=>{if(!open())K.toast(L("인물에게 가까이 다가가세요.","Approach a resident first."));});
 function update(dt){
  const ph=dayPhase(hour());
  for(const a of residents){
   const mesh=a.mesh,dist=d(a);mesh.visible=dist<85;
   if(dist>85){a.moving=false;continue;}
   const chatting=current===a&&dialog.open;
   if(chatting||dist<2.2){K.humanGait?.(mesh,a.travel*3,false,false,0);const yaw=Math.atan2(P.pos.x-mesh.position.x,P.pos.z-mesh.position.z),delta=Math.atan2(Math.sin(yaw-mesh.rotation.y),Math.cos(yaw-mesh.rotation.y));mesh.rotation.y+=delta*Math.min(1,dt*7);a.moving=false;continue;}
   if(a.phase!==ph){a.phase=ph;a.index=(ph+a.points.length-1)%a.points.length;a.wait=0;}
   if(a.wait>0){a.wait=Math.max(0,a.wait-dt);a.moving=false;K.humanGait?.(mesh,a.travel*3,false,false,0);continue;}
   const q=a.points[a.index],pos=[mesh.position.x,mesh.position.z];
   const next=routeStep(pos,q,dt,1.1,nearPoint);a.moving=next.moved>0;
   if(next.moved){const [x,z]=next.position,yaw=Math.atan2(x-pos[0],z-pos[1]),delta=Math.atan2(Math.sin(yaw-mesh.rotation.y),Math.cos(yaw-mesh.rotation.y));mesh.rotation.y+=delta*Math.min(1,dt*7);mesh.position.set(x,K.hAt(x,z)+.04,z);a.travel+=next.moved;K.humanGait?.(mesh,a.travel*3,false,false,.75);}
   if(!next.moved)K.humanGait?.(mesh,a.travel*3,false,false,0);
   if(next.arrived||!next.moved){a.index=(a.index+1)%a.points.length;a.wait=next.arrived?(ph===1?3:6):2;}
  }
 }
 K.onFrame(update);
 K.wildNpcLife={interactResidents:()=>open(closest(true)),interactNamed:()=>{const a=closest();return !!a?.fixed&&open(a);},get prompt(){const a=closest(true);return a?L(...a.p.name)+" — E "+L("대화","Talk"):null;},get actors(){return residents.map(a=>({id:a.p.id,name:a.p.name,position:a.mesh.position.toArray(),visible:a.mesh.visible,moving:a.moving,travel:a.travel,points:a.points.map(p=>[...p]),activity:a.p.schedule[dayPhase(hour())]}));},get social(){return restoreSocial(social)}};
 return K.wildNpcLife;
}
