import {DISTRICTS} from './gameplay/guild-state.mjs';
import {ACTIONS,fighter,start,tick,phase,strike,input,consumeBuffer,teamWinner,scoreRound,selectTarget,inAttackArc,setGuardIntent,AI_STYLES,aiStyle,aiDecision,aiAdvance} from './gameplay/fight-state.mjs';
// Uses WORLD player rig, camera, input and collision. A voluntary match only.
export function installFight(K,story){
 const T=K.T,P=K.player,L=window.I18N.L;
 const hud=document.getElementById("hud"),root=new T.Group();root.name="wild-arena";K.scene.add(root);
 const targetMarker=new T.Mesh(new T.RingGeometry(.43,.54,32),new T.MeshBasicMaterial({color:0xffd47a,side:T.DoubleSide,transparent:true,opacity:.85,depthWrite:false}));targetMarker.rotation.x=-Math.PI/2;targetMarker.visible=false;root.add(targetMarker);
 let match=null,guard=false,flash=0,lastResult=null,elapsed=0,hitstop=0;
 const panel=document.createElement("div");panel.id="wild-fight-hud";panel.hidden=true;panel.style.cssText="position:absolute;top:12px;left:50%;transform:translateX(-50%);width:min(300px,53vw);background:#211914ee;color:#f6e5c9;padding:9px;border:1px solid #ab8050;border-radius:8px;font:12px system-ui;pointer-events:none;text-align:center";
 const title=document.createElement("strong"),info=document.createElement("div"),cue=document.createElement("div");panel.append(title,info,cue);hud.append(panel);
 const bars={};for(const [id,color] of [['player','#d6ae58'],['rival','#b66e57'],['meter','#6fb0bc']]){const outer=document.createElement('div'),fill=document.createElement('div');outer.style.cssText='height:6px;margin-top:4px;background:#49382e;border-radius:3px;overflow:hidden';fill.style.cssText='height:100%;background:'+color;outer.append(fill);panel.append(outer);bars[id]=fill;}
 const bar=(id,v)=>bars[id].style.width=(Math.max(0,Math.min(1,v))*100)+'%';
 const controls=document.createElement("div");controls.id="wild-fight-controls";controls.hidden=true;controls.style.cssText="position:absolute;right:12px;bottom:185px;display:none;grid-template-columns:repeat(2,minmax(48px,auto));gap:5px;pointer-events:auto";
 const button=(id,label,fn)=>{const b=document.createElement("button");b.id=id;b.type="button";b.textContent=label;b.style.cssText="padding:9px 10px;background:#493325ee;color:#fff0d0;border:1px solid #aa8d61;touch-action:none";b.onclick=fn;controls.append(b);return b;};
 button("fight-jab",L("주먹 F","Jab F"),()=>action("jab"));
 button("fight-heavy",L("강타 R","Heavy R"),()=>action("heavy"));
 const gb=button("fight-guard",L("가드 G","Guard G"),()=>{});
 button("fight-dodge",L("회피 Q","Dodge Q"),()=>action("dodge"));
 const superButton=button("fight-special",L("필살기 T","Special T"),()=>action("special"));
 const targetButton=button("fight-target",L("대상 Tab","Target Tab"),()=>switchTarget());
 button("fight-exit",L("기권","Forfeit"),()=>finishMatch("forfeit"));hud.append(controls);
 const setGuard=v=>{guard=!!v;if(match&&(!guard||match.ready===0))setGuardIntent(match.p,guard);};
 const showControls=v=>{panel.hidden=controls.hidden=!v;controls.style.display=v?"grid":"none";};
 gb.onpointerdown=e=>{e.preventDefault();gb.setPointerCapture(e.pointerId);setGuard(true);};
 for(const ev of ["pointerup","pointercancel","lostpointercapture"])gb.addEventListener(ev,()=>setGuard(false));
 const occupied=()=>K.wildRickshaw?.active||document.querySelector("dialog[open]");
 function safe(x,z){return !P.blocked(x,z)&&!K.vehicles?.occupiedAt?.(x,z);}
 function location(mode){
  const keys=mode==="duel"?["theater"]:["hq","market","park","theater"];
  return keys.find(id=>{const a=story.sites[id];return a&&Math.hypot(P.pos.x-a[0],P.pos.z-a[1])<15;})||null;
 }
 function position(a){return a.id==="player"?P.pos:a.mesh.position;}
 function snapshots(){return match.actors.map(a=>({id:a.id,team:a.team,f:a.f,x:position(a).x,z:position(a).z}));}
 function byId(id){return match?.actors.find(a=>a.id===id);}
 function target(a,cycle=false){const snap=snapshots(),source=snap.find(v=>v.id===a.id);a.target=selectTarget(snap,source,a.target,cycle);return byId(a.target);}
 function markTarget(a){targetMarker.visible=!!a&&a.f.hp>0;if(targetMarker.visible){const p=position(a);targetMarker.position.set(p.x,K.hAt(p.x,p.z)+.08,p.z);}}
 function switchTarget(){if(!match||match.p.hp<=0)return false;const a=match.actors[0];const t=target(a,true);markTarget(t);return !!t;}
 function begin(mode="duel",requestedSite=null){
  if(!["duel","brawl","team","faction"].includes(mode))return false;
  const site=mode==="faction"?requestedSite:location(mode);
  const guild=K.wildGuild,teamMode=mode==="team"||mode==="faction";
  if(mode==="faction"&&(!Object.hasOwn(DISTRICTS,site)||guild?.near()!==site||guild.squad.length!==2))return false;
  if(match||occupied()||!site||!story.state.role){K.toast(L("역할 선택 후 연무 장소에서 도전하세요.","Choose a role and visit a sparring location."));return false;}
  const s=story.state;if(s.hp<20||s.stamina<8){K.toast(L("연락소에서 먼저 휴식하세요.","Rest at the office first."));return false;}
  const x=P.pos.x,z=P.pos.z,spots=[[x,z]],count=teamMode?6:mode==="brawl"?3:2;
  for(let i=1;i<count;i++){
   let found=null;
   for(const r of [2.4,3.4,4.6,5.4]){for(let k=0;k<24;k++){const a=P.yaw+(k+i*4)*Math.PI/12,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r;if(safe(px,pz)&&safe((px+x)/2,(pz+z)/2)&&spots.every(p=>Math.hypot(px-p[0],pz-p[1])>=1.5)){found=[px,pz];break;}}if(found)break;}
   if(!found){K.toast(L("넓은 길에서 다시 도전하세요.","Find a clear space and try again."));return false;}spots.push(found);
  }
  const ticket=mode==="faction"?guild.reserveCampaign(site):null;if(mode==="faction"&&!ticket)return false;
  const squad=teamMode?(guild?.squad||[]):[];
  P.clearInput();guard=false;elapsed=0;lastResult=null;flash=0;hitstop=0;
  const rank=Math.min(2,Math.max(Math.floor((s.wins||0)/3),mode==="faction"?Math.floor((guild.state.influence[site]||0)/35):0)),opponent=["골목 수련생","극장 도전자","종로 연무 고수"][rank],opponentEN=["Alley apprentice","Theater challenger","Jongno sparring master"][rank];
  const p=fighter(s.hp,s.stamina,s.stats.strength);
  const actors=[{id:"player",team:0,f:p,mesh:P.mesh,spawn:spots[0],target:null,locked:null,wait:0}];
  for(let i=1;i<count;i++){
   const team=teamMode&&i<=2?0:1,member=team===0?squad[i-1]:null;
   const style=aiStyle(member?.role,rank,team===1?i-(teamMode?3:1):i-1);
   const mesh=K.makeStudent(team===0?(member?{brawler:"#495f58",scout:"#45647a",keeper:"#786749"}[member.role]:"#596c69"):AI_STYLES[style].jacket);
   mesh.userData.bag.visible=false;root.add(mesh);mesh.position.set(spots[i][0],K.hAt(...spots[i]),spots[i][1]);
   const f=member?fighter(member.hp,member.sta,member.power):fighter(mode!=="duel"?(team===0?70:mode==="brawl"?48+rank*10:60+rank*12):65+rank*22,85+rank*10,1+rank*2);
   const alias={pressure:["장도현","Jang Do-hyeon"],counter:["백선우","Baek Seon-u"],footwork:["윤태림","Yun Tae-rim"]}[style];
   actors.push({id:(team===0?"ally-":"rival-")+i,name:member?L(...member.name):team===0?L("동료 ","Ally ")+i:L(...alias),style,turn:0,member:member?.id??null,team,f,mesh,spawn:spots[i],target:null,locked:null,wait:.65+i*.15});
  }
  match={p,actors,mode,site,ticket,center:[x,z],rank,name:mode==="faction"?L(...DISTRICTS[site].rival)+" · "+L("세력 대결","Faction match"):mode==="team"?L("종로 3대3 연무","Jongno 3v3 sparring"):mode==="brawl"?L("골목 1대2 연무","Alley 1v2 sparring"):L(opponent,opponentEN),dodgeX:0,dodgeZ:0,hitCount:0,score:{round:0,player:0,rival:0,outcome:null},ready:.8,initialHP:s.hp,initialSTA:s.stamina,priorSpeed:K.speedMul||1,roundNotice:'',lowestHP:s.hp,lowestSTA:s.stamina,savedHP:s.hp,savedSTA:s.stamina};
  markTarget(target(actors[0]));showControls(true);targetButton.hidden=mode==="duel";superButton.disabled=true;title.textContent=match.name;K.toast(L("F/R/G/Q/T 동일 조작 · Tab 대상 전환","Same F/R/G/Q/T controls · Tab switches target"));
  return true;
 }
 function resetPose(m){if(!m)return;const r=m.userData;if(r?.armL){r.armL.rotation.set(0,0,.055);r.armR.rotation.set(0,0,-.055);r.elbowL.rotation.x=r.elbowR.rotation.x=0;r.torso.rotation.set(0,0,0);r.torso.position.y=0;}}
 function finishMatch(outcome){
  if(!match)return;trackResources(true);const m=match;match=null;guard=false;K.speedMul=m.priorSpeed;hitstop=0;resetPose(P.mesh);P.mesh.rotation.z=0;for(const a of m.actors)if(a.id!=="player")root.remove(a.mesh);
  showControls(false);targetMarker.visible=false;lastResult=outcome;if(m.ticket)K.wildGuild?.settleCampaign(m.ticket,outcome);story.recordArena?.(outcome,outcome==='forfeit'?Math.min(m.p.hp,m.lowestHP):m.p.hp,outcome==='forfeit'?Math.min(m.p.stamina,m.lowestSTA):m.p.stamina,m.rank,m.site==="theater",m.mode!=="duel");
  K.toast(outcome==="won"?L("승리! 연무 경험치 획득","Victory! Sparring XP earned"):outcome==="lost"?L("패배. 연락소에서 휴식하세요.","Defeat. Rest at the office."):L("대결 종료","Bout ended"));
 }
 // Persist resource loss even when the player reloads during a match.
 function trackResources(force=false){
  if(!match)return;const m=match;
  m.lowestHP=Math.min(m.lowestHP,m.p.hp);m.lowestSTA=Math.min(m.lowestSTA,m.p.stamina);
  const hpLoss=m.savedHP-m.lowestHP,staLoss=m.savedSTA-m.lowestSTA;
  if(hpLoss>0||staLoss>=1||(force&&staLoss>0)){
   story.checkpointArena(m.lowestHP,m.lowestSTA);m.savedHP=m.lowestHP;m.savedSTA=m.lowestSTA;
  }
 }
 function prepareDodge(a,t){if(!t)return;const q=position(a),r=position(t),dx=q.x-r.x,dz=q.z-r.z,n=Math.hypot(dx,dz)||1;a.dodgeX=dx/n;a.dodgeZ=dz/n;}
 function face(a,t){if(!t)return;const q=position(a),r=position(t),yaw=Math.atan2(r.x-q.x,r.z-q.z);a.mesh.rotation.y=yaw;if(a.id==="player")P.yaw=yaw;}
 function started(a){
  const t=target(a);a.locked=t?.id??null;if(a.f.move==="dodge")prepareDodge(a,t);else face(a,t);
  a.attackYaw=a.id==="player"?P.yaw:a.mesh.rotation.y;
 }
 function action(id){
  if(!match||occupied()||match.ready>0||match.p.hp<=0)return false;
  const a=match.actors[0],accepted=input(a.f,id);if(!accepted)return false;setGuard(false);if(accepted==="started"){trackResources(true);started(a);}return true;
 }
 // F is already connected by the copied engine's punch hook.
 K.combat={get down(){return !!match&&match.p.hp<=0;},recovering:false,punch:()=>{if(match)action("jab");}};
 K.addButton("b-fight",L("1:1","Duel"),L("단성사 친선 실시간 대결","Danseongsa real-time sparring"),()=>match?finishMatch("forfeit"):begin("duel"));
 K.addButton("b-brawl",L("1:2","1v2"),L("골목 다수 상대 연무","Alley multi-opponent sparring"),()=>match?finishMatch("forfeit"):begin("brawl"));
 K.addButton("b-team",L("3:3","3v3"),L("연락소·시장·공원·극장 팀 연무","Team sparring at office, market, park or theater"),()=>match?finishMatch("forfeit"):begin("team"));
 addEventListener("keydown",e=>{if(!match||occupied()||e.repeat||e.target.matches?.("input,textarea,select"))return;
   if(e.code==="Tab"){e.preventDefault();switchTarget();}else if(e.code==="KeyG"){e.preventDefault();setGuard(true);}else if(e.code==="KeyR"){e.preventDefault();action("heavy");}else if(e.code==="KeyQ"){e.preventDefault();action("dodge");}else if(e.code==="KeyT"){e.preventDefault();action("special");}
 });
 addEventListener("keyup",e=>{if(e.code==="KeyG")setGuard(false);});addEventListener("blur",()=>setGuard(false));document.addEventListener("visibilitychange",()=>{if(document.hidden){setGuard(false);trackResources(true);}});addEventListener("pagehide",()=>trackResources(true));
 function pose(mesh,f,walk){
  const r=mesh.userData;if(!r?.armL)return;
  if(walk)K.humanGait(mesh,elapsed*9,false,false,.65);
  else K.humanGait(mesh,elapsed*2,false,false,0);
  const v=f.move&&ACTIONS[f.move],pulse=v?Math.sin(Math.PI*Math.min(1,f.t/(v.windup+v.active+v.recovery))):0;
  if(f.guard){r.armL.rotation.x=-.75;r.armR.rotation.x=-.75;r.elbowL.rotation.x=-1.5;r.elbowR.rotation.x=-1.5;r.torso.rotation.x=.08;}
  if(f.move==="jab"||f.move==="heavy"||f.move==="special"){const arm=f.move==="jab"?r.armL:r.armR,elbow=f.move==="jab"?r.elbowL:r.elbowR;arm.rotation.x=-.35-(f.move==='special'?1.55:1.25)*pulse;elbow.rotation.x=-.9+.75*pulse;r.torso.rotation.y=(f.move==="jab"?.22:f.move==='special'?-.65:-.38)*pulse;r.torso.rotation.x=.08*pulse;}
  if(f.move==="dodge"){r.torso.rotation.z=.23*pulse;r.torso.rotation.x=-.15*pulse;}
  else r.torso.rotation.z=f.stun>0?.16:0;
 }
 function moveActor(a,x,z){
  if(!safe(x,z)||Math.hypot(x-match.center[0],z-match.center[1])>7.8)return false;
  if(match.actors.some(b=>b!==a&&b.f.hp>0&&Math.hypot(position(b).x-x,position(b).z-z)<.68))return false;
  position(a).set(x,K.hAt(x,z),z);a.mesh.position.copy(position(a));return true;
 }
 function ai(a,dt){
  const f=a.f;if(f.hp<=0)return false;const t=f.move?byId(a.locked):target(a);if(!t||t.f.hp<=0)return false;
  const q=position(a),r=position(t),dx=r.x-q.x,dz=r.z-q.z,d=Math.hypot(dx,dz),p=AI_STYLES[a.style]||AI_STYLES.pressure;
  if(!f.move)face(a,t);let walking=false;
  const advance=aiAdvance(f,d,a.style);
  if(advance!==0&&d>.001){const speed=(p.speed+match.rank*.14)*advance;walking=moveActor(a,q.x+dx/d*dt*speed,q.z+dz/d*dt*speed);}
  a.wait-=dt;
  if(a.wait<=0&&!f.move&&f.stun<=0){
   setGuardIntent(f,false);
   const busy=match.actors.some(b=>b!==a&&b.team===a.team&&b.f.move&&b.locked===t.id&&b.f.move!=="dodge");
   const decision=aiDecision(f,t.f,d,a.style,a.turn,busy);
   if(decision==="guard"){setGuardIntent(f,true);a.wait=p.pause;}
   else if(decision!=="wait"&&start(f,decision)){a.turn++;started(a);a.wait=p.pause;}
   else a.wait=.18;
  }
  return walking;
 }
 function resetRound(m,out){
  for(const a of m.actors){const old=a.f, meter=old.meter;a.f=fighter(old.maxHP,old.maxStamina,old.power);a.f.meter=meter;a.locked=null;a.attackYaw=null;a.target=null;a.wait=.65;a.turn=0;
   if(a.id==="player")m.p=a.f;
   if(safe(...a.spawn))position(a).set(a.spawn[0],K.hAt(...a.spawn),a.spawn[1]);a.mesh.position.copy(position(a));resetPose(a.mesh);a.mesh.rotation.z=0;
  }
  target(m.actors[0]);P.clearInput();guard=false;elapsed=0;hitstop=0;m.ready=1.2;m.roundNotice=out==="won"?L("라운드 승리","ROUND WON"):out==="lost"?L("라운드 패배","ROUND LOST"):"DRAW";
 }
 function step(dt){
  if(!match)return;dt=Math.max(0,Math.min(.05,dt));if(occupied()){finishMatch("forfeit");return;}
  const m=match,a=m.actors[0],p=a.f;const rivals=m.actors.filter(v=>v.team===1),allies=m.actors.filter(v=>v.team===0);
  markTarget(target(a));const total=team=>team.reduce((v,b)=>v+b.f.hp,0),max=team=>team.reduce((v,b)=>v+b.f.maxHP,0);
  if(Math.hypot(P.pos.x-m.center[0],P.pos.z-m.center[1])>8){finishMatch("forfeit");return;}
  if(m.ready>0){m.ready=Math.max(0,m.ready-dt);K.speedMul=.25;title.textContent="ROUND "+(m.score.round+1)+" · "+m.score.player+" : "+m.score.rival;cue.textContent=m.roundNotice||L("준비","READY");info.textContent=L("시작까지 ","Start in ")+Math.ceil(m.ready);bar("player",total(allies)/max(allies));bar("rival",total(rivals)/max(rivals));bar("meter",p.meter/100);superButton.disabled=true;return;}
  if(hitstop>0){hitstop=Math.max(0,hitstop-dt);K.speedMul=.05;return;}
  elapsed+=dt;K.speedMul=p.hp<=0?.05:p.move||p.guard||p.stun>0?.42:.76;
  setGuardIntent(p,guard);
  const walking=new Map();
  for(const b of m.actors){
   if(b.f.hp<=0)continue;
   if(b!==a)walking.set(b.id,ai(b,dt));
   if(b.f.move==="dodge"&&phase(b.f)==="active"){const q=position(b);moveActor(b,q.x+(b.dodgeX||0)*dt*4.5,q.z+(b.dodgeZ||0)*dt*4.5);}
   tick(b.f,dt);
   if(consumeBuffer(b.f)){if(b===a)trackResources(true);started(b);}
  }
  let feedback="";
  for(const b of m.actors){
   const f=b.f;if(f.hp<=0||!f.move||f.move==="dodge")continue;
   const t=byId(b.locked);if(!t||t.f.hp<=0)continue;
   const q=position(b),r=position(t),dx=r.x-q.x,dz=r.z-q.z,d=Math.hypot(dx,dz);
   const clear=safe((q.x+r.x)/2,(q.z+r.z)/2),move=f.move,hit=strike(f,t.f,d,clear&&inAttackArc(b.attackYaw,dx,dz));
   if(b===a&&hit==="miss")feedback=L("빗나감 · 거리와 방향을 조절하세요","Whiff · adjust range and direction");
   if(hit&&hit!=="miss"&&hit!=="evaded"&&(b===a||t===a)){
    flash=.18;hitstop=Math.max(hitstop,move==="special"?.11:move==="heavy"?.075:.045);
    if(b===a&&hit==="hit"){m.hitCount++;feedback=move==="special"?L("필살기 적중!","SPECIAL HIT!"):f.combo+" HIT";}
    if(hit==="perfect")feedback=t===a?L("저스트 가드! 반격 기회","PERFECT GUARD! Counter now"):L("상대의 저스트 가드!","Rival perfect guard!");
   }
  }
  for(const b of m.actors){if(b.f.hp<=0){resetPose(b.mesh);b.mesh.rotation.z=.9;continue;}b.mesh.rotation.z=0;if(b.f.move&&b.f.move!=="dodge"&&Number.isFinite(b.attackYaw))b.mesh.rotation.y=b.attackYaw;
   pose(b.mesh,b.f,b===a?P.speed>.4&&!p.move&&!p.guard:walking.get(b.id));}
  flash=Math.max(0,flash-dt);panel.style.borderColor=flash>0?"#ffdda2":"#ab8050";
  const liveTarget=target(a);markTarget(liveTarget);const d=liveTarget?Math.hypot(P.pos.x-position(liveTarget).x,P.pos.z-position(liveTarget).z):0;
  title.textContent="R"+(m.score.round+1)+" · "+m.score.player+" : "+m.score.rival+" · "+m.name+" · "+Math.max(0,Math.ceil(60-elapsed))+"s";
  info.textContent="HP "+Math.ceil(p.hp)+"/"+Math.ceil(p.maxHP)+" | "+L("아군","Allies")+" "+allies.filter(v=>v.f.hp>0).length+" : "+rivals.filter(v=>v.f.hp>0).length+" "+L("상대","Rivals")+" | STA "+Math.floor(p.stamina)+" | "+L("기","Meter")+" "+p.meter+"%";
  bar("player",total(allies)/max(allies));bar("rival",total(rivals)/max(rivals));bar("meter",p.meter/100);superButton.disabled=p.meter<100||p.hp<=0;
  cue.textContent=feedback||(p.hp<=0?L("아군 대결 관전 중","Watching your team"):liveTarget?L("대상 ","Target ")+(liveTarget.name||liveTarget.id)+(liveTarget.style?" · "+L(...AI_STYLES[liveTarget.style].label):"")+" · "+Math.ceil(liveTarget.f.hp)+" HP · "+d.toFixed(1)+"m"+(phase(liveTarget.f)==="windup"?" !":""):L("상대 없음","No rival"))+(p.combo>1?" · "+p.combo+" COMBO":"");
  trackResources(!!feedback);
  const out=teamWinner(allies.map(v=>v.f),rivals.map(v=>v.f),60-elapsed);if(out){
   m.score=scoreRound(m.score,out);
   if(m.mode!=="duel"||m.score.outcome){finishMatch(m.mode!=="duel"?out:m.score.outcome);return;}resetRound(m,out);
  }
 }
 K.onFrame(step);
 K.wildFight={begin,action,switchTarget,forfeit:()=>finishMatch("forfeit"),get active(){return !!match;},get state(){if(!match)return null;const t=byId(match.actors[0].target);return {mode:match.mode,player:{...match.p},rival:t?{...t.f}:null,target:match.actors[0].target,committedTarget:match.actors[0].locked,attackYaw:match.actors[0].attackYaw??null,actors:match.actors.map(a=>({id:a.id,name:a.name,member:a.member??null,style:a.style??null,jacket:a.mesh.userData.body?.material?.color?.getHexString?.()??null,team:a.team,hp:a.f.hp,maxHP:a.f.maxHP,power:a.f.power})),distance:t?Math.hypot(P.pos.x-position(t).x,P.pos.z-position(t).z):null,hitCount:match.hitCount,score:{...match.score},ready:match.ready};},get lastResult(){return lastResult;}};
 return K.wildFight;
}
