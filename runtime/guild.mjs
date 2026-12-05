import {GOODS,JOBS,initialState,restore,act,jobTarget,DISTRICTS,SPECIALTIES,roster,deployedCrew,factionRank,ENVOYS,envoyTarget} from './gameplay/guild-state.mjs';
// Integrate with WORLD's existing input, camera, menu, map and terrain.
export function installGuild(K){
 const T=K.T,P=K.player,L=window.I18N.L,key="etaverse.wild-rpg.guild.v1";
 let state=initialState();try{state=restore(JSON.parse(localStorage.getItem(key)))}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
 // Interrupted campaigns do not resume or pay rewards.
 if(state.campaign){state=act(state,{type:"campaign-end",id:state.campaign.id,outcome:"forfeit"},null).state;save();}
 const name={hq:["우미관 연락소","Umigwan office"],market:["동대문시장","Dongdaemun market"],theater:["단성사","Danseongsa"],park:["탑골공원","Tapgol Park"]};
 const gn={cloth:["포목","Cloth"],rice:["쌀","Rice"],paper:["전단용 종이","Poster paper"]},jn={delivery:["포목 운송","Cloth delivery"],posters:["극장 홍보","Theater posters"],soup:["국밥 네 그릇","Four bowls of soup"],orders:["시장 개축 주문서","Market renovation order forms"]};
 const sites={hq:K.D.wildPlacement.spawn};
 for(const [id,source] of [["market","market"],["theater","danseongsa"],["park","tapgol"]]){
  const b=K.D.b.find(b=>b.id===source||source==="tapgol"&&b.id==="tapgol-pavilion");
  if(!b)throw Error("Guild site missing "+id);
  const [x,z]=b.c;let spot=null;
  for(let r=18;r<=75&&!spot;r+=3)for(let a=0;a<16;a++){const px=x+r*Math.cos(a*Math.PI/8),pz=z+r*Math.sin(a*Math.PI/8);if(!P.blocked(px,pz)&&K.D.r.some(q=>q.t!=="waterway"&&q.p.some(p=>Math.hypot(px-p[0],pz-p[1])<22))){spot=[px,pz];break}}
  if(!spot)throw Error("No open guild approach "+id);sites[id]=spot;
 }
 const nearest=()=>Object.entries(sites).map(([id,p])=>({id,d:Math.hypot(P.pos.x-p[0],P.pos.z-p[1])})).sort((a,b)=>a.d-b.d)[0];
 const near=()=>{const q=nearest();return q.d<=9?q.id:null};
 const loc=id=>L(...name[id]),good=id=>L(...gn[id]),job=id=>L(...jn[id]);
 const dialog=document.createElement("dialog");dialog.id="wild-guild";dialog.style.cssText="width:min(520px,92vw);max-height:80dvh;padding:18px;background:#231c17;color:#f4e6cb;border:1px solid #947449;border-radius:10px;overflow:auto";
 document.body.append(dialog);dialog.addEventListener("cancel",()=>P.clearInput());
 const el=(tag,text,parent=dialog)=>{const e=document.createElement(tag);e.textContent=text;parent.append(e);return e};
 const btn=(parent,text,fn,disabled=false)=>{const e=el("button",text,parent);e.type="button";e.disabled=disabled;e.style.cssText="margin:4px;padding:10px;background:#4a3827;color:#f4e6cb;border:1px solid #977a54;border-radius:5px";e.onclick=fn;return e};
 let message="";
 function command(action){if(K.wildFight?.active)return false;const r=act(state,action,near());if(r.ok){state=r.state;save();message=L("장부에 기록했습니다.","Recorded in the ledger.");}else{const reason={location:["해당 장소로 이동하세요.","Visit the required location."],funds:["자금 또는 적재 공간 부족","Insufficient cash or capacity"],stock:["물품이 부족합니다.","Not enough goods."],job:["진행 중인 의뢰를 확인하세요.","Check your active job."],requirements:["자금·신뢰도·인원 조건 미충족","Cash, trust or crew requirements unmet"],invalid:["잘못된 요청","Invalid action"]};message=L(...(reason[r.reason]||reason.invalid));}render();return r.ok}
 function render(){
  dialog.replaceChildren();const here=near();
  el("h2",L("종로 상인 연락소","Jongno guild ledger"));el("p",L("창작 조직·가격·퀘스트 / 역사적 사실과 구분","Fictional organization, prices and missions"));
  el("p",L("자금","Cash")+" "+state.cash+"전  /  "+L("신뢰","Trust")+" "+state.trust+"  /  "+L("동료","Crew")+" "+state.crew+"  /  Lv."+state.level);
  el("p",Object.keys(GOODS).map(g=>good(g)+" "+state.stock[g]).join(" / "));
  el("p",here?L("현재 장소: ","Location: ")+loc(here):L("연락소·시장·극장에 방문하여 거래하세요.","Visit the office, market or theater to trade."));
  if(state.job){const j=JOBS[state.job],target=jobTarget(state),[tx,tz]=sites[target.site];el("p",job(state.job)+" → "+loc(j.to)+" / "+good(j.goods)+" ×"+j.qty+" / +"+j.reward+"전");
   el("p",(target.missing?L("물품 확보: ","Collect supplies: ")+good(j.goods)+" ×"+target.missing+" — ":L("다음 목적지: ","Next destination: "))+loc(target.site)+" · "+Math.round(Math.hypot(P.pos.x-tx,P.pos.z-tz))+"m");
   btn(dialog,L("의뢰 완료","Complete job"),()=>command({type:"complete"}),here!==j.to||state.stock[j.goods]<j.qty);
   btn(dialog,L("의뢰 포기 (보상 없음)","Abandon job (no reward)"),()=>command({type:"cancel"}));}
  else for(const [id,j] of Object.entries(JOBS))btn(dialog,L("수락: ","Accept: ")+job(id),()=>command({type:"accept",job:id}),here!==j.from);
  const trade=el("section","");for(const [id,g] of Object.entries(GOODS)){btn(trade,L("구매 ","Buy ")+good(id)+" "+g.buy+"전",()=>command({type:"buy",good:id}),here!=="market"||state.cash<g.buy||state.stock[id]>=30);btn(trade,L("판매 ","Sell ")+good(id)+" "+g.sell+"전",()=>command({type:"sell",good:id}),!["hq","theater"].includes(here)||!state.stock[id]);}
  btn(dialog,L("동료 영입 (15전)","Recruit (15)"),()=>command({type:"recruit"}),here!=="hq"||state.cash<15||state.trust<state.crew||state.crew>=8).id="guild-recruit";
  btn(dialog,L("연락소 확장","Expand office"),()=>command({type:"upgrade"}),here!=="hq"||state.level>=3||state.trust<state.level*3||state.cash<25*state.level);
  btn(dialog,L("장사 한 차례 운영","Run a trading shift"),()=>command({type:"shift"}),here!=="hq"||Object.keys(GOODS).some(g=>state.stock[g]<1));
  el("p",L("완료 의뢰 ","Jobs completed ")+state.completed+" / "+L("영업 횟수 ","Shifts ")+state.shift);
  const section=el("section","");section.style.cssText="border-top:1px solid #947449;margin-top:12px;padding-top:8px";
  el("h3",L("종로 조직 현황","Jongno faction"),section);
  const ranks=[L("신참","Newcomer"),L("골목 대표","Alley representative"),L("구역 대표","District representative"),L("종로 연합장","Jongno alliance leader")];
  el("p",ranks[factionRank(state)]+" · "+L("세력전","Campaigns")+" "+state.factionWins+"W / "+state.factionLosses+"L",section);
  for(const [id,d] of Object.entries(DISTRICTS)){
   const line=el("div","",section);el("strong",L(...d.name)+" "+state.influence[id]+"%",line);
   el("p",L("경쟁 세력: ","Rival: ")+L(...d.rival),line);
   const support=btn(line,L("물품 지원 ","Support ")+good(d.goods)+" ×1",()=>command({type:"support"}),here!==id||state.stock[d.goods]<1||state.influence[id]>=100);support.id="guild-support-"+id;
   const fight=btn(line,L("세력 대결 3:3","Faction match 3v3"),()=>{P.clearInput();dialog.close();K.wildFight?.begin("faction",id);},here!==id||deployedCrew(state).length!==2||state.influence[id]>=100||!K.wildStory?.state.role);fight.id="guild-campaign-"+id;
  }
  el("h3",L("지역 협약 의뢰","District accords"),section);
  el("p",L("지역에서 협상하고 연락소로 돌아오세요. 지역별 1회 보상.","Negotiate in the district and return to the office. One reward per district."),section);
  if(state.envoy){
   const e=state.envoy,target=envoyTarget(state),[x,z]=sites[target];
   el("p",L(...ENVOYS[e.site]),section);
   el("p",L("다음 목적지: ","Next destination: ")+loc(target)+" · "+Math.round(Math.hypot(P.pos.x-x,P.pos.z-z))+"m",section);
   if(e.stage==="outbound"){
    el("p",L(...DISTRICTS[e.site].rival)+": "+L("서로 방해하지 않는 약속부터 합시다.","Let us agree not to obstruct one another."),section);
    btn(section,L("상호 협력 약속 (+10 영향력)","Mutual pledge (+10 influence)"),()=>command({type:"envoy-negotiate",terms:"pledge"}),here!==e.site).id="guild-envoy-pledge";
    btn(section,L("물품 지원 협약 (+18 영향력)","Supply accord (+18 influence)")+" · "+good(DISTRICTS[e.site].goods)+" ×1",()=>command({type:"envoy-negotiate",terms:"supplies"}),here!==e.site||state.stock[DISTRICTS[e.site].goods]<1).id="guild-envoy-supplies";
   }else btn(section,L("협약 보고 및 보상 수령","Report accord and collect reward"),()=>command({type:"envoy-finish"}),here!=="hq").id="guild-envoy-finish";
  }else for(const id of Object.keys(ENVOYS)){
   const done=state.accords[id];
   btn(section,(done?L("협약 완료: ","Accord complete: "):L("연락 의뢰: ","Liaison mission: "))+loc(id),()=>command({type:"envoy-start",site:id}),here!=="hq"||done).id="guild-envoy-"+id;
  }
  el("h3",L("조직원 편성 · 최대 2명 출전","Roster · select up to two"),section);
  for(const m of roster(state)){
   const line=el("div","",section);el("strong",L(...m.name)+" / "+L(...SPECIALTIES[m.role].name)+" · Lv."+m.training,line);
   for(const [id,d] of Object.entries(SPECIALTIES))btn(line,L(...d.name),()=>command({type:"specialty",id:m.id,role:id}),here!=="hq"||m.role===id);
   const train=btn(line,L("훈련 ","Train ")+(8+m.training*4)+"전",()=>command({type:"train",id:m.id}),here!=="hq"||m.training>=3||state.cash<8+m.training*4);train.id="guild-train-"+m.id;
   const deploy=btn(line,state.squad.includes(m.id)?L("출전 해제","Remove from squad"):L("출전 편성","Deploy"),()=>command({type:"deploy",id:m.id}),here!=="hq"||(!state.squad.includes(m.id)&&state.squad.length>=2));deploy.id="guild-deploy-"+m.id;
  }
  if(state.crew<3)el("p",L("조직원 2명을 영입하고 편성하면 세력 대결에 도전할 수 있습니다.","Recruit and deploy two members to unlock faction matches."),section);
  const distances=Object.entries(sites).map(([id,p])=>loc(id)+" "+Math.round(Math.hypot(P.pos.x-p[0],P.pos.z-p[1]))+"m");el("p",distances.join(" / "));if(message)el("p",message).setAttribute("role","status");btn(dialog,L("닫기","Close"),()=>{P.clearInput();dialog.close();});
 }
 function open(){if(K.wildFight?.active)return;P.clearInput();message="";render();if(!dialog.open)dialog.showModal();}
 // Use one compact menu button rather than permanently expanding the HUD.
 K.addButton("b-guild",L("장부","Guild"),L("조직 운영 및 시장 거래","Organization and market trade"),open);
 K.wildGuild={reserveCampaign(site){if(near()!==site)return null;const r=act(state,{type:"campaign-start"},site);if(!r.ok)return null;state=r.state;save();return {...state.campaign};},settleCampaign(ticket,outcome){if(!ticket)return false;const r=act(state,{type:"campaign-end",id:ticket.id,outcome},null);if(!r.ok)return false;state=r.state;save();return true;},get squad(){return deployedCrew(state)},get state(){return restore(state)},get target(){return jobTarget(state)},get envoyTarget(){return envoyTarget(state)},get sites(){return structuredClone(sites)},open,near,interact(){if(!near())return false;open();return true;}};
 // Small original period-style stalls: cloth awnings, crates, tables and bales.
 const wood=new T.MeshStandardMaterial({color:0x75513a,roughness:.94}),canvas=new T.MeshStandardMaterial({color:0xbca176,roughness:.98}),cloth=new T.MeshStandardMaterial({color:0x574b6a,roughness:.9}),rice=new T.MeshStandardMaterial({color:0xd1b793,roughness:.98});
 const geometry=new T.BoxGeometry(1,1,1),matrices=new Map(),dummy=new T.Object3D();
 function part(mat,x,y,z,w,h,d,angle=0){dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,angle,0);dummy.updateMatrix();if(!matrices.has(mat))matrices.set(mat,[]);matrices.get(mat).push(dummy.matrix.clone());}
 const [mx,mz]=sites.market;let stalls=0;const occupied=[];
 const roadDistance=(x,z,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);};
 const roadWidths={primary:11,secondary:9,tertiary:8,residential:6,unclassified:6,service:4.5,footway:2.4,path:1.8,waterway:12};
 const clearRoad=(x,z)=>!K.D.r.some(q=>q.p.slice(1).some((b,i)=>roadDistance(x,z,q.p[i],b)<(roadWidths[q.t]||5)/2+2.2));
 for(let r=6;r<=45&&stalls<12;r+=4)for(let a=0;a<12&&stalls<12;a++){
  const angle=a*Math.PI/6,x=mx+r*Math.cos(angle),z=mz+r*Math.sin(angle);
  if(P.blocked(x,z)||P.blocked(x+1.6,z)||P.blocked(x-1.6,z)||P.blocked(x,z+1.5)||P.blocked(x,z-1.5)||!clearRoad(x,z)||occupied.some(p=>Math.hypot(x-p[0],z-p[1])<3.4))continue;
  occupied.push([x,z]);
  const y=K.hAt(x,z);for(const dx of [-1.15,1.15])for(const dz of [-.8,.8])part(wood,x+dx,y+1.12,z+dz,.085,2.24,.085);
  part(canvas,x,y+2.26,z,2.65,.13,2.0);part(wood,x,y+.84,z,2.15,.13,.95);part(wood,x-.7,y+.38,z,.12,.72,.12);part(wood,x+.7,y+.38,z,.12,.72,.12);
  for(let i=0;i<4;i++)part(stalls%2?cloth:rice,x-.75+i*.5,y+1.02,z,.40,.24,.62);
  part(wood,x+.75,y+.22,z-.64,.65,.44,.6);stalls++;
 }
 for(const [mat,ms] of matrices){const mesh=new T.InstancedMesh(geometry,mat,ms.length);ms.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=true;mesh.receiveShadow=true;K.scene.add(mesh);}
 K.wildGuild.visual={stalls,batches:matrices.size};
 // World-space labels: only the four actual approach points, visible within local range.
 for(const [id,[x,z]] of Object.entries(sites)){const cv=document.createElement("canvas");cv.width=512;cv.height=112;const c=cv.getContext("2d");c.fillStyle="#302319";c.fillRect(0,0,512,112);c.strokeStyle="#c8a671";c.lineWidth=4;c.strokeRect(5,5,502,102);c.fillStyle="#f0d8a4";c.font="bold 43px serif";c.textAlign="center";c.textBaseline="middle";c.fillText(loc(id),256,56);const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const sprite=new T.Sprite(new T.SpriteMaterial({map:tex,depthTest:true}));sprite.position.set(x,K.hAt(x,z)+3.3,z);sprite.scale.set(5.5,1.2,1);K.scene.add(sprite);K.onFrame(()=>{sprite.visible=Math.hypot(P.pos.x-x,P.pos.z-z)<65;});}
 return K.wildGuild;
}
