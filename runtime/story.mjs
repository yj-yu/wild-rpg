import {ROLES,CHAPTERS,EVENTS,BOOK_ROUTE,POSTER_ROUTE,posterSite,apprenticeSite,bookCast,activeCargo,eventAvailable,resolveEvent,STATS,MOVES,xpNeed,initial,restore,maxHP,maxStamina,chooseRole,spend,visit,finish,award,canStartBout,startBout,intent,playBoutTurn,PAPER_ROUNDS,PAPER_MOVES,startPaper,paperTurn,checkpointArena,PROOF_ROUNDS,startProof,proofTurn,nextRouteEvent,trackRoute,storyObjective} from './gameplay/story-state.mjs';
import {makeNotebookBundle} from './graphics/notebook-bundle.mjs';
export function installStory(K,guild,profiles){
 const T=K.T,P=K.player,L=window.I18N.L,key="etaverse.wild-rpg.story.v1",sites={...guild.sites};
 for(const p of profiles)sites[p.id]=[p.x,p.z];
 const names={hq:["우미관 연락소","Umigwan office"],market:["동대문시장","Dongdaemun market"],park:["탑골공원","Tapgol Park"],theater:["단성사","Danseongsa"],duhan:["김두한","Kim Du-han"],sirasoni:["시라소니","Sirasoni"],gumajeok:["구마적","Guma-jeok"]},statNames={strength:["힘","Strength"],agility:["민첩","Agility"],insight:["통찰","Insight"]},moveNames={guard:["방어","Guard"],feint:["속임 동작","Feint"],strike:["연습 타격","Practice strike"]};
 let state=initial(),bout=null,boutChapter=false,message="",dirty=0,uiTime=1,last=[P.pos.x,P.pos.z],lastRide=null;
 try{state=restore(JSON.parse(localStorage.getItem(key)));}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{}dirty=0;};
 const current=()=>CHAPTERS[state.chapter]||null;
 const loc=id=>L(...names[id]);
 const distance=id=>Math.hypot(P.pos.x-sites[id][0],P.pos.z-sites[id][1]);
 const nearby=id=>distance(id)<=((["duhan","sirasoni","gumajeok"].includes(id))?6:11);
 // Use the existing WORLD rig and shared avatar costume hook, not a second character engine.
 const bookActors={teacher:{name:["한서윤","Han Seo-yun"],color:"#584756",offset:0},merchant:{name:["최문식","Choi Mun-sik"],color:"#71604a",offset:2}};
 for(const [id,a] of Object.entries(bookActors)){
  a.mesh=K.makeStudent(a.color);a.mesh.name="wild-book-"+id;a.mesh.userData.wildNpc="book-"+id;
  if(a.mesh.userData.bag)a.mesh.userData.bag.visible=false;
  K.scene.add(a.mesh);
 }
 function syncBookActors(){
  const cast=bookCast(state);
  for(const [id,a] of Object.entries(bookActors)){
   const site=cast[id];a.mesh.visible=!!site;
   if(!site||a.site===site)continue;
   const [x,z]=sites[site];a.mesh.position.set(x+a.offset,K.hAt(x+a.offset,z)+.05,z);a.site=site;
  }
 }
 const printer={name:["윤정호","Yun Jeong-ho"],mesh:K.makeStudent("#52554c"),site:null};
 printer.mesh.name="wild-poster-printer";printer.mesh.userData.wildNpc="poster-printer";
 if(printer.mesh.userData.bag)printer.mesh.userData.bag.visible=false;
 K.scene.add(printer.mesh);
 function syncPrinter(){
  const site=posterSite(state);
  if(printer.site===site)return;
  const [x,z]=sites[site];printer.mesh.position.set(x-2,K.hAt(x-2,z)+.05,z);printer.site=site;
 }
 // Independent fictional NPC, using the same approved avatar hook and save-derived visibility.
 const apprentice={name:["오재민","Oh Jae-min"],mesh:K.makeStudent("#8c765c"),site:null};
 apprentice.mesh.name="wild-poster-apprentice";apprentice.mesh.userData.wildNpc="poster-apprentice";
 if(apprentice.mesh.userData.bag)apprentice.mesh.userData.bag.visible=false;
 K.scene.add(apprentice.mesh);
 function syncApprentice(){
  const site=apprenticeSite(state);apprentice.mesh.visible=!!site;
  if(!site){apprentice.site=null;return;}
  if(apprentice.site===site)return;
  const [x,z]=sites[site];apprentice.mesh.position.set(x,K.hAt(x,z+3)+.05,z+3);apprentice.site=site;
 }
 syncBookActors();syncPrinter();syncApprentice();
 const cargo=new T.Group();cargo.name="wild-book-cargo";
 const bundles={paper:makeNotebookBundle(T,"paper"),notebooks:makeNotebookBundle(T,"notebooks"),posters:makeNotebookBundle(T,"posters")};
 for(const bundle of Object.values(bundles))cargo.add(bundle);
 K.scene.add(cargo);
 // Follow the authoritative WORLD position, not a limb/bone that the avatar kit may replace.
 // During a rickshaw ride, use its actual tilted body transform and seat.
 function syncCargo(){
  const kind=activeCargo(state)?.kind||null,cart=K.vehicles?.active?.mesh;
  const parent=cart||K.scene;
  if(cargo.parent!==parent)parent.add(cargo);
  cargo.visible=!!kind&&!K.wildFight?.active;
  cargo.userData.kind=kind;
  for(const [id,bundle] of Object.entries(bundles))bundle.visible=kind===id;
  if(cart){cargo.position.set(0,.97,-.52);cargo.rotation.set(0,0,0);}
  else{
   const yaw=P.yaw,side=.30,back=-.19;
   cargo.position.set(P.pos.x+Math.cos(yaw)*side+Math.sin(yaw)*back,P.pos.y+.83,P.pos.z-Math.sin(yaw)*side+Math.cos(yaw)*back);
   cargo.rotation.set(0,yaw,0);
  }
 }
 syncCargo();
 const bookActorFor=e=>["book-paper","reading-receipt"].includes(e.id)?bookActors.merchant:bookActors.teacher;
 const actorDistance=a=>Math.hypot(P.pos.x-a.mesh.position.x,P.pos.z-a.mesh.position.z);
 const eventActor=e=>["poster-apprentice","poster-distribute"].includes(e.id)?apprentice:POSTER_ROUTE.includes(e.id)?printer:BOOK_ROUTE.includes(e.id)?bookActorFor(e):null;
 const eventNear=e=>{const a=eventActor(e);return nearby(e.site)&&(!a||(a.site===e.site&&a.mesh.visible&&actorDistance(a)<=4));};
 const isActorEvent=e=>!!eventActor(e);
 const objectiveNow=()=>storyObjective(state,guild.target?.site);
 function objectivePosition(o){
  if(!o)return null;
  if(o.kind==="side"){
   const e=EVENTS.find(e=>e.id===o.eventId),a=e&&eventActor(e);
   if(a?.mesh.visible&&a.site===o.site)return [a.mesh.position.x,a.mesh.position.z];
  }
  return sites[o.site]||null;
 }
 const announce=(text)=>K.toast(text);
 const change=(fn)=>{const old=state.level;const ok=fn();if(ok){syncBookActors();syncPrinter();syncApprentice();syncCargo();save();if(state.level>old)announce(L("레벨 업! Lv.","Level up! Lv.")+state.level);}return ok;};
 const dialog=document.createElement("dialog");dialog.id="wild-story";dialog.style.cssText="width:min(480px,94vw);max-height:80dvh;overflow:auto;background:#211c18;color:#f4e8d3;border:1px solid #a78a58;border-radius:10px;padding:18px";
 document.body.append(dialog);
 // The browser queues a close event; never clear new movement input from that event.
 function closeStory(){P.clearInput();if(bout?.status==="active"){bout=null;message=L("연무를 종료했습니다. 체력과 기력은 기록됩니다.","Bout ended. Health and stamina are saved.");}save();dialog.close();}
 dialog.addEventListener("cancel",e=>{e.preventDefault();closeStory();});
 dialog.addEventListener("close",()=>save());
 const el=(tag,text,parent=dialog)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e;};
 const button=(text,fn,disabled=false,id)=>{const e=el("button",text);e.type="button";e.disabled=disabled;if(id)e.id=id;e.style.cssText="margin:4px;padding:10px;background:#57402c;color:#f9ead0;border:1px solid #a88d64;border-radius:5px";e.onclick=fn;return e;};
 function complete(site,opts={}){if(!nearby(site))return false;const c=current();if(!c)return false;
  const ok=change(()=>finish(state,site,{guildCompleted:guild.state.completed,...opts}));
  if(ok){message=L("챕터 완료! 경험치 +","Chapter complete! XP +")+c.xp;announce(message);}return ok;
 }
 function begin(chapter){if(bout?.status==="active"||!nearby("theater")||K.wildRickshaw?.active)return;const next=startBout(state);if(!next)return;bout=next;boutChapter=chapter;save();render();}
 function turn(move){if(!bout||bout.status!=="active"||!nearby("theater"))return;const before=bout.status;bout=playBoutTurn(state,bout,move);save();
  if(bout.status!==before){state.hp=Math.max(1,bout.player);if(bout.status==="won"){state.wins++;if(boutChapter)complete("theater",{won:true});else{change(()=>{award(state,25);return true;});message=L("연무 승리! 경험치 +25","Sparring win! XP +25");}}else message=L("연무 종료. 연락소에서 휴식할 수 있습니다.","Bout ended. Rest at the office.");save();}render();}
 function playPaper(move){
  if(!nearby("park")||K.wildRickshaw?.active)return;
  let result;
  change(()=>{result=paperTurn(state,"park",move);return !!result;});
  if(!result)return;
  message=result.status==="won"?L("딱지 대결 승리! 경험치와 신뢰 획득.","Paper game won! XP and trust earned."):result.status==="lost"?L("아쉽다! 두 번 뒤집으면 승리. 다시 도전할 수 있어요.","Two flips needed to win. Try again."):result.hit?L("뒤집기 성공!","Tile flipped!"):L("뒤집지 못했다.","The tile did not flip.");
  render();
 }
 function render(){
  dialog.replaceChildren();el("h2",L("종로 1938 · 인물 기록","Jongno 1938 · Chronicle"));
  if(!state.role){el("p",L("첫 역할을 선택하세요. 모든 이야기는 창작입니다.","Choose your role. All story scenes are fictional."));for(const [id,r] of Object.entries(ROLES))button(L(...r.name)+" · "+L(...statNames[r.bonus])+" +1",()=>{change(()=>chooseRole(state,id,guild.state.completed));render();},false,"role-"+id);}
  else{
   el("p",L(...ROLES[state.role].name)+"  Lv."+state.level+" · XP "+state.xp+"/"+xpNeed(state.level)+" · "+L("신뢰","Trust")+" "+state.trust);
   el("p","HP "+Math.ceil(state.hp)+"/"+maxHP(state)+" · "+L("기력","Stamina")+" "+Math.ceil(state.stamina)+"/"+maxStamina(state));
   for(const k of STATS)button(L(...statNames[k])+" "+state.stats[k]+" +",()=>{change(()=>spend(state,k));render();},state.points===0||state.stats[k]>=101,"stat-"+k);
   el("p",L("남은 능력치 포인트: ","Unspent stat points: ")+state.points);
   if(bout?.status==="active"){
    el("h3",L("친선 연무","Friendly sparring"));el("p","HP "+bout.player+" / "+L("상대","Rival")+" "+bout.rival+" · "+L("기력","Energy")+" "+bout.energy);
    el("p",L("상대의 다음 자세: ","Rival's next stance: ")+L(...moveNames[intent(bout)]));
    el("p",L("방어는 타격, 속임 동작은 방어, 타격은 속임 동작에 유리.","Guard beats strike; feint beats guard; strike beats feint."));
    for(const move of MOVES)button(L(...moveNames[move]),()=>turn(move),bout.energy<(move==="strike"?2:move==="feint"?1:0),"move-"+move);
    button(L("연무 포기","End bout"),()=>{state.hp=Math.max(1,bout.player);bout=null;save();render();});
   }else{
    const c=current();
    if(c){el("h3",L(...c.title));el("p",L(...c.prompt));el("p",loc(c.site)+" · "+Math.round(distance(c.site))+"m");
     if(c.type==="choice")c.options.forEach((o,i)=>button(L(...o),()=>{complete(c.site,{choice:i});render();},!nearby(c.site),"story-choice-"+i));
     if(c.type==="guild"){el("p",L("신규 의뢰 완료: ","New contracts: ")+Math.max(0,guild.state.completed-state.guildBase)+"/1");button(L("장부 열기","Open ledger"),()=>{closeStory();guild.open();});button(L("챕터 완료","Finish chapter"),()=>{complete(c.site);render();},!nearby(c.site)||guild.state.completed<=state.guildBase,"story-finish");}
     if(c.type==="ride"){el("p",Math.floor(state.ride)+" / 120 m");button(L("운행 기록 제출","Submit ride record"),()=>{complete(c.site);render();},!nearby(c.site)||state.ride<120,"story-finish");}
     if(c.type==="spar")button(L("친선 연무 시작","Start friendly bout"),()=>begin(true),!nearby("theater")||!canStartBout(state)||!!K.wildRickshaw?.active,"story-bout");
    }else el("h3",L("종로의 새 얼굴 — 본편 완료","A new face in Jongno — Story complete"));
    const available=EVENTS.filter(e=>eventAvailable(state,e)&&eventNear(e));
    for(const e of available){
     el("h3",L(...e.title));el("p",L(...e.scene));
     if(e.id==="poster-inspect"){
      const riding=!!K.wildRickshaw?.active;
      el("p",L("세 장 중 두 장 이상 정정하면 성공. 시작 기력 6.","Correct at least two of three proofs. Costs 6 stamina."));
      if(state.proof){
       const round=PROOF_ROUNDS[state.proof.round];
       el("p",L("교정 ","Proof ")+(state.proof.round+1)+"/3 · "+L("정답 ","Correct ")+state.proof.score);
       el("p",L(...round.prompt));
       round.choices.forEach((label,i)=>button(L(...label),()=>{
        if(eventNear(e)&&!K.wildRickshaw?.active){
         let result;change(()=>{result=proofTurn(state,"theater",i);return !!result;});
         if(result)message=result.status==="won"?L("교정 완료! 경험치와 신뢰 획득.","Proofreading complete! XP and trust earned."):result.status==="lost"?L("두 장 이상 정정해야 합니다. 다시 도전하세요.","Correct at least two proofs. Try again."):result.hit?L("정정 성공.","Corrected."):L("원고와 다시 비교하세요.","Compare with the manuscript again.");
        }
        render();
       },riding,"proof-choice-"+i));
      }else button(L("교정 시작","Start proofreading"),()=>{if(eventNear(e)&&!K.wildRickshaw?.active&&change(()=>startProof(state,"theater")))message="";render();},riding||state.stamina<6,"proof-start");
      continue;
     }
     if(["poster-return","poster-edition","poster-distribute"].includes(e.id)&&(activeCargo(state)?.kind!=="posters"||activeCargo(state)?.site!==e.site)){el("p",L("먼저 현재 운반 중인 꾸러미를 전달하세요.","Deliver the currently carried bundle first."));continue;}
     if(e.id==="paper-bout"){
      el("p",L("선택형 코미디 · 3회 중 2회 뒤집으면 승리. 시작 기력 6.","Optional comedy · Flip two of three tiles to win. Costs 6 stamina."));
      el("p",L("가벼운 딱지는 가볍게, 들린 모서리는 모서리치기, 거친 바닥은 힘차게.","Light tile: tap; raised edge: edge hit; rough ground: strong hit."));
      if(state.paper){
       el("p",L("라운드 ","Round ")+(state.paper.round+1)+"/3 · "+L("성공 ","Flips ")+state.paper.score);
       el("p",L(...PAPER_ROUNDS[state.paper.round].hint));
       const labels={tap:["가볍게 치기","Light tap"],edge:["모서리 치기","Edge hit"],power:["힘차게 치기","Strong hit"]};
       for(const m of PAPER_MOVES)button(L(...labels[m]),()=>playPaper(m),!!K.wildRickshaw?.active,"paper-"+m);
      }else{
       button(L("딱지 대결 시작","Start paper game"),()=>{if(nearby("park")&&!K.wildRickshaw?.active&&change(()=>startPaper(state,"park")))message="";render();},state.stamina<6||!!K.wildRickshaw?.active,"event-paper-bout-0");
       button(L(...e.choices[1].label),()=>{if(nearby(e.site)&&change(()=>resolveEvent(state,e.id,1,e.site)))message=L("사건 해결!","Episode resolved!");render();},false,"event-paper-bout-1");
      }
      continue;
     }
     e.choices.forEach((c,i)=>button(L(...c.label),()=>{if(eventNear(e)&&(!isActorEvent(e)||!K.wildRickshaw?.active)&&change(()=>resolveEvent(state,e.id,i,e.site))){message=L("사건 해결!","Episode resolved!");announce(message);}render();},isActorEvent(e)&&!!K.wildRickshaw?.active,"event-"+e.id+"-"+i));
    }
    el("p",L("골목 사건 ","Neighborhood episodes ")+state.events.length+"/"+EVENTS.length);
    const carrying=activeCargo(state);
    if(carrying){
     const label={paper:["종이 꾸러미","Paper bundle"],notebooks:["공책 꾸러미","Notebook bundle"],posters:["극장 교정쇄","Cinema print proofs"]}[carrying.kind];
     const line=el("p",L("운반 중: ","Carrying: ")+L(...label)+" · "+loc(carrying.site));line.id="story-cargo";line.dataset.kind=carrying.kind;
    }
    const bookNext=nextRouteEvent(state,"book");
    if(bookNext){
     el("p",L("작은 책방 · 다음: ","Little bookshop · Next: ")+loc(bookNext.site)+" · "+Math.round(distance(bookNext.site))+"m");
     button(state.trackedRoute==="book"?L("작은 책방 추적 중","Tracking little bookshop"):L("작은 책방 추적","Track little bookshop"),()=>{change(()=>trackRoute(state,"book"));render();},state.trackedRoute==="book","track-book");
    }
    else if(BOOK_ROUTE.every(id=>state.events.includes(id)))el("p",L("작은 책방 · 완료","Little bookshop · Complete"));
    const posterNext=nextRouteEvent(state,"printer");
    if(posterNext){
     el("p",L("극장 전단 · 다음: ","Theater bills · Next: ")+loc(posterNext.site)+" · "+Math.round(distance(posterNext.site))+"m");
     button(state.trackedRoute==="printer"?L("극장 전단 추적 중","Tracking theater bills"):L("극장 전단 추적","Track theater bills"),()=>{change(()=>trackRoute(state,"printer"));render();},state.trackedRoute==="printer","track-printer");
    }
    else if(POSTER_ROUTE.every(id=>state.events.includes(id)))el("p",L("극장 전단 · 완료","Theater bills · Complete"));
    if(state.trackedRoute)button(L("본편 추적으로 돌아가기","Return to main story tracking"),()=>{change(()=>trackRoute(state,null));render();},false,"track-main");
    if(carrying&&state.trackedRoute)el("p",L("운반 완료 후 선택한 인물 추적을 재개합니다.","Selected character tracking resumes after delivery."));
    const pending=EVENTS.filter(e=>eventAvailable(state,e)&&!eventNear(e));if(pending.length)el("p",L("다른 장소의 사건: ","Episodes elsewhere: ")+[...new Set(pending.map(e=>loc(e.site)))].join(" / "));
    el("p",L("명소 기록 ","Landmark stamps ")+state.stamps.length+"/7 · "+L("연무 승리 ","Sparring wins ")+state.wins);
    button(L("친선 연무","Friendly sparring"),()=>begin(false),!nearby("theater")||!canStartBout(state)||!!K.wildRickshaw?.active,"repeat-bout");
    button(L("연락소에서 휴식","Rest at office"),()=>{state.hp=maxHP(state);state.stamina=maxStamina(state);save();render();},!nearby("hq"),"story-rest");
    const unvisited=Object.keys(sites).filter(id=>!state.stamps.includes(id));if(unvisited.length)el("p",L("미방문: ","Unvisited: ")+unvisited.map(loc).join(" / "));
   }
  }
  if(message)el("p",message).setAttribute("role","status");button(L("닫기","Close"),closeStory,false,"story-close");
 }
 function open(){if(K.wildFight?.active)return;P.clearInput();render();if(!dialog.open)dialog.showModal();}
 K.addButton("b-story",L("인물","Story"),L("인물 성장·챕터","Character progression and chapters"),open);
 const panel=document.createElement("div");panel.id="wild-rpg-hud";panel.style.cssText="position:absolute;top:12px;left:12px;margin-top:100px;max-width:min(200px,49vw);padding:8px 10px;background:#211c18df;color:#f4e8d3;border:1px solid #9c8051;border-radius:7px;font-size:12px;pointer-events:none";
 const heading=el("strong","",panel),bars={};for(const [id,color] of [["hp","#b75c51"],["stamina","#789c68"],["xp","#c5a35c"]]){const line=el("div","",panel),label=el("span","",line),bar=el("div","",line);bar.style.cssText="height:4px;background:#41382f;border-radius:2px;margin:3px 0 5px;overflow:hidden";const fill=el("div","",bar);fill.style.cssText="height:100%;background:"+color+";width:0%";bars[id]={label,fill};}
 const objective=el("div","",panel);document.getElementById("hud").append(panel);
 const updateBar=(id,label,value,max)=>{bars[id].label.textContent=label+" "+Math.floor(value)+"/"+max;bars[id].fill.style.width=Math.max(0,Math.min(100,value/max*100))+"%";};
 const badge=document.createElement('canvas');badge.width=badge.height=96;const ctx=badge.getContext('2d');ctx.fillStyle='#291f16';ctx.strokeStyle='#e9be65';ctx.lineWidth=6;ctx.beginPath();ctx.arc(48,48,38,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.fillStyle='#f4d78e';ctx.font='bold 56px serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('!',48,49);const badgeTexture=new T.CanvasTexture(badge);badgeTexture.colorSpace=T.SRGBColorSpace;
 const marker=new T.Sprite(new T.SpriteMaterial({map:badgeTexture,transparent:true,depthTest:true,depthWrite:false}));marker.scale.set(.85,.85,1);marker.visible=false;K.scene.add(marker);
 K.onFrame(dt=>{
  let c=current();const p=P.pos,ride=K.wildRickshaw?.active;
  syncCargo();
  // Smooth shortest-arc turning of the existing root; never edit the unverified rig.
  for(const a of [...Object.values(bookActors),printer,apprentice])if(a.mesh.visible&&actorDistance(a)<12){
   const target=Math.atan2(p.x-a.mesh.position.x,p.z-a.mesh.position.z),yaw=a.mesh.rotation.y;
   const delta=Math.atan2(Math.sin(target-yaw),Math.cos(target-yaw));
   a.mesh.rotation.y=yaw+delta*(1-Math.exp(-8*Math.max(0,Math.min(.1,dt))));
  }
  if(c?.type==='guild'&&state.role&&guild.state.completed>state.guildBase){const done=c;change(()=>finish(state,done.site,{guildCompleted:guild.state.completed}));announce(L('시장 챕터 완료! XP +','Market chapter complete! XP +')+done.xp);c=current();}
  if(bout?.status==='active'&&!nearby('theater')){state.hp=Math.max(1,bout.player);bout=null;save();}
  if(state.role&&!K.wildFight?.active&&!dialog.open&&!document.querySelector("dialog[open]")){
   if(ride&&ride===lastRide){const d=Math.hypot(p.x-last[0],p.z-last[1]);if(d<4)state.ride=Math.min(1000000,state.ride+d);}
   if(!ride&&P.run&&P.speed>1)state.stamina=Math.max(0,state.stamina-dt*2.7);else state.stamina=Math.min(maxStamina(state),state.stamina+dt*1.7);
   K.speedMul=(state.stamina<10?.72:1)*(1+Math.min(10,state.stats.agility-1)*.018);
   for(const id of Object.keys(sites))if(nearby(id)&&!state.stamps.includes(id)){if(change(()=>visit(state,id)))announce(L("명소 기록 +15 XP: ","Landmark +15 XP: ")+loc(id));}
  }
  last=[p.x,p.z];lastRide=ride;dirty+=dt;uiTime+=dt;if(dirty>5)save();if(uiTime<.25)return;uiTime=0;
  heading.textContent=state.role?L(...ROLES[state.role].name)+" · Lv."+state.level:L("역할 선택: 인물 메뉴","Choose a role: Story menu");
  updateBar("hp","HP",state.hp,maxHP(state));updateBar("stamina",L("기력","STA"),state.stamina,maxStamina(state));updateBar("xp","XP",state.xp,xpNeed(state.level));
  const o=objectiveNow(),target=objectivePosition(o);
  const metres=target?Math.hypot(p.x-target[0],p.z-target[1]):0;
  const sideEvent=o?.kind==="side"?EVENTS.find(e=>e.id===o.eventId):null;
  objective.textContent=o?.kind==="cargo"?L("꾸러미 전달 · ","Deliver bundle · ")+loc(o.site)+" · "+Math.round(metres)+"m":sideEvent?L(...sideEvent.title)+" · "+Math.round(metres)+"m":o?.kind==="chapter"&&c?L(...c.title)+" · "+Math.round(metres)+"m":L("본편 완료 / 자유 활동","Story complete / Free activities");
  marker.visible=!!target&&metres<110;if(marker.visible){const [x,z]=target;marker.position.set(x,K.hAt(x,z)+3.1,z);}
 });
 K.wildStory={checkpointArena(hp,stamina){if(checkpointArena(state,hp,stamina))save();},recordArena(outcome,hp,stamina,rank,chapterEligible=true,team=false){state.hp=Math.max(1,Math.min(maxHP(state),hp));state.stamina=Math.max(0,Math.min(maxStamina(state),stamina));if(outcome==="won"){state.wins++;const c=current();if(chapterEligible&&c?.type==="spar"){change(()=>finish(state,"theater",{won:true}));announce(L("실시간 연무 챕터 완료!","Real-time sparring chapter complete!"));}else change(()=>{award(state,(team?55:35)+rank*15);return true;});}save();},get state(){return restore(state)},get cargo(){return {kind:activeCargo(state)?.kind||null,visible:cargo.visible,mode:cargo.parent===K.scene?"foot":"cart",variant:Object.keys(bundles).find(id=>bundles[id].visible)||null}},get sites(){return structuredClone(sites)},get bookActors(){return Object.fromEntries(Object.entries(bookActors).map(([id,a])=>[id,{site:a.site,visible:a.mesh.visible,position:a.mesh.position.toArray()}]));},get printer(){return {site:printer.site,visible:printer.mesh.visible,position:printer.mesh.position.toArray()};},get apprentice(){return {site:apprentice.site,visible:apprentice.mesh.visible,position:apprentice.mesh.position.toArray()};},bookPrompt(){const e=EVENTS.find(e=>isActorEvent(e)&&eventAvailable(state,e)&&eventNear(e));return e?L(...eventActor(e).name)+" — E "+L("대화 (창작 인물)","Talk (fictional character)"):null;},open,interact(){const c=current();if(!state.role&&nearby("hq")){open();return true;}if(c&&nearby(c.site)&&c.type!=="guild"){open();return true;}if(state.role&&EVENTS.some(e=>eventNear(e)&&eventAvailable(state,e))){open();return true;}return false;}};
 // The marker is also drawn on the existing minimap (via build adapter).
 K.wildQuestTarget=()=>objectivePosition(objectiveNow());
 return K.wildStory;
}
