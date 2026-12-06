import {restoreShelter,shelterStep} from './gameplay/shelter-state.mjs';
export function installShelter(K,guild){
 const T=K.T,P=K.player,L=window.I18N.L,site=K.D.wildPlacement.shelter,key="etaverse.wild-rpg.shelter.v1";
 let state=restoreShelter(null);try{state=restoreShelter(JSON.parse(localStorage.getItem(key)))}catch{}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state))}catch{}};
 const root=new T.Group();root.name="wild-fictional-shelter";K.scene.add(root);
 const wood=new T.MeshStandardMaterial({color:0x72563d,roughness:1}),roof=new T.MeshStandardMaterial({color:0x544f48,roughness:.97}),earth=new T.MeshStandardMaterial({color:0x917c60,roughness:1});
 // Original illustrative props; persistent consequences of the player's choice.
 const patchMat=new T.MeshStandardMaterial({color:0x78634c,roughness:.96}),mealMat=new T.MeshStandardMaterial({color:0x9c815d,roughness:.94});
 const outcomes={repair:[],meal:[]};
 const boxGeo=new T.BoxGeometry(1,1,1),batches=new Map(),dummy=new T.Object3D();
 function box(parent,mat,x,y,z,w,h,d,rx=0){dummy.position.set(parent.position.x+x,parent.position.y+y,parent.position.z+z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,0,0);dummy.updateMatrix();if(!batches.has(mat))batches.set(mat,[]);batches.get(mat).push(dummy.matrix.clone());}
 for(const b of K.D.b.filter(b=>b.periodModel==="shelterHut")){
  const g=new T.Group();g.position.set(b.c[0],K.hAt(...b.c),b.c[1]);root.add(g);
  box(g,earth,0,.12,0,5.2,.24,4.2);
  for(let i=0;i<10;i++){const x=-2.34+i*.52;box(g,wood,x,1.05,-2.05,.50,1.9,.13);if(i!==4&&i!==5)box(g,wood,x,1.05,2.05,.50,1.9,.13);}
  for(const side of [-1,1]){box(g,wood,side*2.55,1.05,0,.12,1.9,4.1);box(g,roof,0,2.28,side*1.08,5.5,.11,2.5,side*.32);}
  box(g,wood,0,1.9,2.05,1.1,.2,.15);
  for(const side of [-1,1]){
   const shift=side<0?-.65:.85;
   box(g,patchMat,shift,2.365,side*1.08,1.35,.055,1.32,side*.32);
   box(g,patchMat,shift+.77,2.37,side*1.08,.15,.07,1.4,side*.32);
  }
  // Supplies within the existing hut footprint.
  box(g,mealMat,0,.34,1.72,.9,.30,.48);
  for(const x of [-.26,0,.26])box(g,mealMat,x,.54,1.72,.21,.12,.22);
 }
 for(const [mat,matrices] of batches){const mesh=new T.InstancedMesh(boxGeo,mat,matrices.length);matrices.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);if(mat===patchMat||mat===mealMat){const kind=mat===patchMat?"repair":"meal";mesh.name="wild-shelter-outcome-"+kind;outcomes[kind].push(mesh);}}
 function syncOutcome(){for(const [kind,meshes] of Object.entries(outcomes))for(const mesh of meshes)mesh.visible=state.stage>=3&&state.choice===kind;}
 syncOutcome();
 const chief=K.makeStudent("#655344");chief.name="wild-shelter-chief";chief.userData.wildNpc="shelter-chief";if(chief.userData.bag)chief.userData.bag.visible=false;chief.position.set(site[0],K.hAt(...site)+.04,site[1]);root.add(chief);
 const helper=K.makeStudent("#88786b");helper.name="wild-shelter-helper";helper.userData.wildNpc="shelter-helper";if(helper.userData.bag)helper.userData.bag.visible=false;
 let h=[site[0]+2,site[1]];if(P.blocked(...h))h=[site[0]-2,site[1]];if(P.blocked(...h))h=[...site];helper.position.set(h[0],K.hAt(...h)+.04,h[1]);root.add(helper);
 const market=guild.sites.market;const near=(p,r=5)=>Math.hypot(P.pos.x-p[0],P.pos.z-p[1])<=r;
 const currentSite=()=>near(site)?"shelter":near(market)?"market":null;
 const dialog=document.createElement("dialog");dialog.id="wild-shelter";dialog.style.cssText="width:min(440px,92vw);max-height:78dvh;overflow:auto;background:#241d18;color:#f5e6cd;border:1px solid #9d845e;border-radius:8px;padding:16px";document.body.append(dialog);
 function el(tag,txt){const e=document.createElement(tag);e.textContent=txt;dialog.append(e);return e;}
 function close(){P.clearInput();dialog.close();}
 dialog.addEventListener("cancel",e=>{e.preventDefault();close();});
 function button(id,label,fn){const b=el("button",label);b.id=id;b.type="button";b.style.cssText="display:block;margin:7px 0;padding:9px;background:#594332;color:#fff0da;border:1px solid #a38b64;border-radius:5px";b.onclick=fn;}
 const nearHelper=()=>near([helper.position.x,helper.position.z],1.4);
 function advance(action){const next=shelterStep(state,action,action==="check"?(nearHelper()?"helper":null):currentSite());if(!next)return;state=next;save();syncOutcome();render();}
 function render(){dialog.replaceChildren();el("h2",L("거지촌 · 왕초의 부탁","Shelter quarter · The chief's request"));el("small",L("창작 인물·장소 / 실제 토막민 주거는 역사적 배경","Fictional people and location; historical housing context"));
 const here=currentSite();
 if(state.stage===0){el("p",L("왕초: 여기 사는 사람들도 제각기 사정이 있지. 시장에서 남는 천을 받아 올 수 있겠나?","Chief: Everyone here has a story. Could you bring spare cloth from the market?"));if(here==="shelter")button("shelter-meet",L("도움을 약속한다","Offer help"),()=>advance("meet"));}
 else if(state.stage===1){el("p",L("시장으로 가서 기부 물품을 받으세요.","Visit the market for donated supplies."));if(here==="market")button("shelter-collect",L("기부 물품 받기","Collect donated supplies"),()=>advance("collect"));}
 else if(state.stage===2){el("p",L("왕초: 고맙네. 지붕을 손볼지, 공동 식사에 보탤지 자네가 정해 주게.","Chief: Thank you. Choose whether to mend roofs or help with the shared meal."));if(here==="shelter"){button("shelter-repair",L("지붕 수선","Repair roofs"),()=>advance("repair"));button("shelter-meal",L("공동 식사 준비","Prepare a shared meal"),()=>advance("meal"));}}
 else if(state.stage===3){
  el("p",state.choice==="repair"?L("왕초: 지붕을 손봤네. 함께 일한 주민에게 직접 이야기를 들어보게.","Chief: The roofs are patched. Speak directly with the resident who helped."):L("왕초: 식사 준비가 끝났네. 함께 일한 주민에게 직접 이야기를 들어보게.","Chief: The meal supplies are ready. Speak directly with the resident who helped."));
  if(nearHelper())button("shelter-check",L("주민에게 결과를 듣는다","Hear the resident's account"),()=>advance("check"));
  else el("p",L("옆 주민에게 가까이 다가가세요.","Approach the nearby resident."));
 }
 else el("p",state.choice==="repair"?L("왕초: 비를 피할 자리가 한결 나아졌네. 덕분일세.","Chief: We have better shelter from the rain. Thank you."):L("왕초: 모두 함께 식사했네. 자네의 도움을 잊지 않겠어.","Chief: Everyone shared a meal. We won't forget your help."));
 const target=state.stage===1?market:state.stage===3?[helper.position.x,helper.position.z]:site;el("p",L("목적지 ","Destination ")+Math.round(Math.hypot(P.pos.x-target[0],P.pos.z-target[1]))+"m");
 button("shelter-close",L("닫기","Close"),close);
 }
 function open(){if(K.wildFight?.active||K.wildRickshaw?.active||document.querySelector("dialog[open]"))return false;P.clearInput();render();dialog.showModal();return true;}
 K.addButton("b-shelter",L("왕초","Chief"),L("창작 토막촌 이야기","Fictional shelter story"),open);
 K.onFrame(dt=>{for(const a of [chief,helper]){const d=Math.hypot(P.pos.x-a.position.x,P.pos.z-a.position.z);a.visible=d<85;if(d<10){const y=Math.atan2(P.pos.x-a.position.x,P.pos.z-a.position.z),delta=Math.atan2(Math.sin(y-a.rotation.y),Math.cos(y-a.rotation.y));a.rotation.y+=delta*Math.min(1,dt*6);}}});
 K.wildShelter={get state(){return {...state}},get site(){return [...site]},get actors(){return [chief.name,helper.name]},get helperSite(){return [helper.position.x,helper.position.z]},get outcome(){return Object.entries(outcomes).filter(([,m])=>m.length&&m.every(x=>x.visible)).map(([k])=>k)[0]||null},interact(){return (near(site)||(state.stage===3&&nearHelper())||(state.stage===1&&near(market)))&&open();}};
 return K.wildShelter;
}
