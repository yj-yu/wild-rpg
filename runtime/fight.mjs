import {ACTIONS,fighter,start,tick,phase,strike,input,consumeBuffer,roundWinner,scoreRound} from './gameplay/fight-state.mjs';
// Uses WORLD player rig, camera, input and collision. A voluntary match only.
export function installFight(K,story){
 const T=K.T,P=K.player,L=window.I18N.L;
 const hud=document.getElementById("hud"),root=new T.Group();root.name="wild-arena";K.scene.add(root);
 let match=null,enemy=null,ring=null,aiWait=0,guard=false,flash=0,lastResult=null,elapsed=0,hitstop=0;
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
 button("fight-exit",L("기권","Forfeit"),()=>finishMatch("forfeit"));hud.append(controls);
 const setGuard=v=>{guard=!!v;if(match&&!v){match.p.guard=false;match.p.guardAge=0;}};
 const showControls=v=>{panel.hidden=controls.hidden=!v;controls.style.display=v?"grid":"none";};
 gb.onpointerdown=e=>{e.preventDefault();gb.setPointerCapture(e.pointerId);setGuard(true);};
 for(const ev of ["pointerup","pointercancel","lostpointercapture"])gb.addEventListener(ev,()=>setGuard(false));
 const occupied=()=>K.wildRickshaw?.active||document.querySelector("dialog[open]");
 function safe(x,z){return !P.blocked(x,z)&&!K.vehicles?.occupiedAt?.(x,z);}
 function location(){
  const a=story.sites.theater;return Math.hypot(P.pos.x-a[0],P.pos.z-a[1])<15;
 }
 function begin(){
  if(match||occupied()||!location()||!story.state.role){K.toast(L("단성사 근처에서 역할 선택 후 도전하세요.","Choose a role and visit Danseongsa to challenge."));return false;}
  const x=P.pos.x,z=P.pos.z;let target=null;
  for(const r of [2.4,2.1,1.8]){for(let i=0;i<16;i++){const a=P.yaw+i*Math.PI/8,px=x+Math.sin(a)*r,pz=z+Math.cos(a)*r;if(safe(px,pz)&&safe((px+x)/2,(pz+z)/2)){target=[px,pz];break;}}if(target)break;}
  if(!target){K.toast(L("넓은 길에서 다시 도전하세요.","Find a clear space and try again."));return false;}
  const s=story.state;if(s.hp<20||s.stamina<8){K.toast(L("연락소에서 먼저 휴식하세요.","Rest at the office first."));return false;}
  P.clearInput();guard=false;elapsed=0;aiWait=.7;lastResult=null;flash=0;hitstop=0;
  const rank=Math.min(2,Math.floor((s.wins||0)/3)),opponent=["골목 수련생","극장 도전자","종로 연무 고수"][rank],opponentEN=["Alley apprentice","Theater challenger","Jongno sparring master"][rank];
  match={p:fighter(s.hp,s.stamina,s.stats.strength),e:fighter(65+rank*22,85+rank*10,1+rank*2),center:[x,z],rank,name:L(opponent,opponentEN),dodgeX:0,dodgeZ:0,hitCount:0,score:{round:0,player:0,rival:0,outcome:null},ready:.8,initialHP:s.hp,initialSTA:s.stamina,spawn:target,priorSpeed:K.speedMul||1,roundNotice:'',lowestHP:s.hp,lowestSTA:s.stamina,savedHP:s.hp,savedSTA:s.stamina};
  enemy=K.makeStudent(["#57433b","#4f555b","#39312c"][rank]);enemy.userData.bag.visible=false;root.add(enemy);enemy.position.set(target[0],K.hAt(...target),target[1]);
  const geo=new T.RingGeometry(7.85,8,72),mat=new T.MeshBasicMaterial({color:0xbc9c5e,side:T.DoubleSide,transparent:true,opacity:.4,depthWrite:false});ring=new T.Mesh(geo,mat);ring.rotation.x=-Math.PI/2;ring.position.set(x,K.hAt(x,z)+.05,z);root.add(ring);ring.visible=false; // uneven terrain: use distance limit, no misleading flat ring
  showControls(true);superButton.disabled=true;title.textContent=match.name;K.toast(L("친선 주먹 대결 시작! F/R/G/Q/T · 8m 이탈 시 종료","Friendly bout! F/R/G/Q/T · leave 8m to end"));
  return true;
 }
 function resetPose(m){if(!m)return;const r=m.userData;if(r?.armL){r.armL.rotation.set(0,0,.055);r.armR.rotation.set(0,0,-.055);r.elbowL.rotation.x=r.elbowR.rotation.x=0;r.torso.rotation.set(0,0,0);r.torso.position.y=0;}}
 function finishMatch(outcome){
  if(!match)return;trackResources(true);const m=match;match=null;guard=false;K.speedMul=m.priorSpeed;hitstop=0;resetPose(P.mesh);if(enemy){root.remove(enemy);enemy=null;}if(ring){root.remove(ring);ring.geometry.dispose();ring.material.dispose();ring=null;}
  showControls(false);lastResult=outcome;story.recordArena?.(outcome,outcome==='forfeit'?Math.min(m.p.hp,m.lowestHP):m.p.hp,outcome==='forfeit'?Math.min(m.p.stamina,m.lowestSTA):m.p.stamina,m.rank);
  K.toast(outcome==="won"?L("승리! 연무 경험치 획득","Victory! Sparring XP earned"):outcome==="lost"?L("패배. 연락소에서 휴식하세요.","Defeat. Rest at the office."):L("대결 종료","Bout ended"));
 }
 // The in-memory match may be lost on reload. Preserve its resource low-water
 // marks immediately on discrete actions/hits, and at most once per whole
 // stamina point during continuous guard drain. Do not settle rewards here.
 function trackResources(force=false){
  if(!match)return;const m=match;
  m.lowestHP=Math.min(m.lowestHP,m.p.hp);m.lowestSTA=Math.min(m.lowestSTA,m.p.stamina);
  const hpLoss=m.savedHP-m.lowestHP,staLoss=m.savedSTA-m.lowestSTA;
  if(hpLoss>0||staLoss>=1||(force&&staLoss>0)){
   story.checkpointArena(m.lowestHP,m.lowestSTA);m.savedHP=m.lowestHP;m.savedSTA=m.lowestSTA;
  }
 }
 function prepareDodge(){const dx=P.pos.x-enemy.position.x,dz=P.pos.z-enemy.position.z,n=Math.hypot(dx,dz)||1;match.dodgeX=dx/n;match.dodgeZ=dz/n;}
 function face(){if(!enemy)return;P.yaw=Math.atan2(enemy.position.x-P.pos.x,enemy.position.z-P.pos.z);P.mesh.rotation.y=P.yaw;}
 function action(id){
  if(!match||occupied()||match.ready>0)return false;
  const accepted=input(match.p,id);if(!accepted)return false;guard=false;if(accepted==='buffered')return true;
  trackResources(true);if(id==="dodge")prepareDodge();
  else face();return true;
 }
 // F is already connected by the copied engine's punch hook.
 K.combat={down:false,recovering:false,punch:()=>{if(match)action("jab");}};
 K.addButton("b-fight",L("연무","Fight"),L("단성사 친선 실시간 대결","Danseongsa real-time sparring"),()=>match?finishMatch("forfeit"):begin());
 addEventListener("keydown",e=>{if(!match||occupied()||e.repeat||e.target.matches?.("input,textarea,select"))return;
   if(e.code==="KeyG"){e.preventDefault();setGuard(true);}else if(e.code==="KeyR"){e.preventDefault();action("heavy");}else if(e.code==="KeyQ"){e.preventDefault();action("dodge");}else if(e.code==="KeyT"){e.preventDefault();action("special");}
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
 function step(dt){
  if(!match||!enemy)return;dt=Math.max(0,Math.min(.05,dt));if(occupied()){finishMatch('forfeit');return;}
  const m=match,p=m.p,e=m.e;
  if(Math.hypot(P.pos.x-m.center[0],P.pos.z-m.center[1])>8){finishMatch('forfeit');return;}
  if(m.ready>0){m.ready=Math.max(0,m.ready-dt);K.speedMul=.25;title.textContent='ROUND '+(m.score.round+1)+' · '+m.score.player+' : '+m.score.rival;cue.textContent=m.roundNotice||L('준비','READY');info.textContent=L('시작까지 ','Start in ')+Math.ceil(m.ready);bar('player',p.hp/p.maxHP);bar('rival',e.hp/e.maxHP);bar('meter',p.meter/100);superButton.disabled=true;return;}
  if(hitstop>0){hitstop=Math.max(0,hitstop-dt);K.speedMul=.05;return;}
  elapsed+=dt;K.speedMul=p.move||p.guard||p.stun>0?.42:.76;
  
  p.guard=guard&&!p.move&&p.stun<=0&&p.stamina>0;
  if(p.move==="dodge"&&phase(p)==="active"){
   const x=P.pos.x+m.dodgeX*dt*4.5,z=P.pos.z+m.dodgeZ*dt*4.5;if(safe(x,z)){P.pos.set(x,K.hAt(x,z),z);P.mesh.position.copy(P.pos);}
  }
  let dx=P.pos.x-enemy.position.x,dz=P.pos.z-enemy.position.z,d=Math.hypot(dx,dz);
  enemy.rotation.y=Math.atan2(dx,dz);
  let walking=false;
  if(d>1.3&&!e.move&&!e.guard&&e.stun<=0){const speed=1.75+m.rank*.25,x=enemy.position.x+dx/d*dt*speed,z=enemy.position.z+dz/d*dt*speed;if(safe(x,z)){enemy.position.set(x,K.hAt(x,z),z);walking=true;}}
  aiWait-=dt;
  if(aiWait<=0&&!e.move&&e.stun<=0){e.guard=false;if(d<1.65){const index=Math.floor(elapsed*2.7)%5;if(index===2){e.guard=true;aiWait=.7;}else{start(e,e.meter>=100&&m.rank>0?"special":index===4?"heavy":"jab");aiWait=.60-m.rank*.08;}}else aiWait=.18;}
  tick(p,dt);tick(e,dt);if(consumeBuffer(p)){trackResources(true);if(p.move==='dodge')prepareDodge();else face();}d=Math.hypot(P.pos.x-enemy.position.x,P.pos.z-enemy.position.z);
  if(p.move&&p.move!=="dodge")face();
  const clear=safe((P.pos.x+enemy.position.x)/2,(P.pos.z+enemy.position.z)/2);
  const hit=strike(p,e,d,clear);if(hit&&hit!=="miss"&&hit!=="evaded"){if(hit==="hit")m.hitCount++;flash=.18;hitstop=p.move==="special"?.11:p.move==="heavy"?.075:.045;}
  const got=strike(e,p,d,clear);if(got&&got!=="miss"&&got!=="evaded"){flash=.18;hitstop=Math.max(hitstop,.045);}
  pose(P.mesh,p,P.speed>.4&&!p.move&&!p.guard);pose(enemy,e,walking);
  flash=Math.max(0,flash-dt);panel.style.borderColor=flash>0?"#ffdda2":"#ab8050";
  title.textContent="R"+(m.score.round+1)+" · "+m.score.player+" : "+m.score.rival+" · "+m.name+" · "+Math.max(0,Math.ceil(60-elapsed))+"s";
  info.textContent="HP "+Math.ceil(p.hp)+"/"+Math.ceil(p.maxHP)+" · "+L("상대","Rival")+" "+Math.ceil(e.hp)+"/"+e.maxHP+" | STA "+Math.floor(p.stamina)+" | "+L("기","Meter")+" "+p.meter+"%";bar("player",p.hp/p.maxHP);bar("rival",e.hp/e.maxHP);bar("meter",p.meter/100);superButton.disabled=p.meter<100;
  cue.textContent=(e.move&&phase(e)==="windup"?L("상대 공격 예고!","Rival winding up!"):e.guard?L("상대 가드","Rival guarding"):L("거리","Distance")+" "+d.toFixed(1)+"m")+(p.combo>1?" · "+p.combo+" COMBO":"");
  if(got==="perfect")cue.textContent=L("저스트 가드! 반격 기회","PERFECT GUARD! Counter now");else if(hit==="perfect")cue.textContent=L("상대의 저스트 가드!","Rival perfect guard!");else if(hit==="hit")cue.textContent=p.move==="special"?L("필살기 적중!","SPECIAL HIT!"):p.combo+" HIT";
  trackResources(!!hit||!!got);
  const out=roundWinner(p,e,60-elapsed);if(out){m.score=scoreRound(m.score,out);if(m.score.outcome){finishMatch(m.score.outcome);return;}
   const pm=p.meter,em=e.meter;m.p=fighter(m.initialHP,m.initialSTA,p.power);m.e=fighter(e.maxHP,e.maxStamina,e.power);m.p.meter=pm;m.e.meter=em;
   if(safe(...m.center))P.pos.set(m.center[0],K.hAt(...m.center),m.center[1]);if(safe(...m.spawn))enemy.position.set(m.spawn[0],K.hAt(...m.spawn),m.spawn[1]);
   P.mesh.position.copy(P.pos);P.clearInput();guard=false;elapsed=0;aiWait=.7;hitstop=0;m.ready=1.2;m.roundNotice=out==="won"?L("라운드 승리","ROUND WON"):out==="lost"?L("라운드 패배","ROUND LOST"):"DRAW";
  }
 }
 K.onFrame(step);
 K.wildFight={begin,action,forfeit:()=>finishMatch("forfeit"),get active(){return !!match;},get state(){return match?{player:{...match.p},rival:{...match.e},distance:Math.hypot(P.pos.x-enemy.position.x,P.pos.z-enemy.position.z),hitCount:match.hitCount,score:{...match.score},ready:match.ready}:null},get lastResult(){return lastResult;}};
 return K.wildFight;
}
