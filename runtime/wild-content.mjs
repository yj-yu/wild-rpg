// WILD adapters only. Renderer, movement, collision, camera, UI and input are the copied WORLD engine.
import {buildHwashinComplex} from './graphics/hwashin.mjs';
import {buildTram381} from './graphics/tram381.mjs';
import {buildBosingak} from './graphics/bosingak.mjs';
import {buildWongaksa1938} from './graphics/wongaksa1938.mjs';
import {buildTapgolPavilion} from './graphics/tapgol-pavilion.mjs';
import {buildUmigwan1938} from './graphics/umigwan1938.mjs';
import {buildDanseongsa1938} from './graphics/danseongsa1938.mjs';
import {buildPartMeshes} from './graphics/part-meshes.mjs';
import {installRickshaws} from './rickshaw.mjs';
import {installGuild} from './guild.mjs';
import {installStory} from './story.mjs';
import {installFight} from './fight.mjs';
import {installPeriodSurfaces} from './graphics/period-materials.mjs';
import {installPeriodLights} from './graphics/period-lighting.mjs';
import {buildRailMeshes,createTramMotion} from './graphics/tram-rails.mjs';
import {buildOverheadWire} from './graphics/tram-overhead.mjs';
const K=window.KRPG;
const historicalMap=new Image();historicalMap.src='./historical-reference.png';try{await historicalMap.decode();}catch(e){document.getElementById('loadmsg').textContent='1936 지도 로딩 실패 / Historical map failed to load';throw e;}K.wildHistoricMap=historicalMap;K.wildHistoricEnabled=true;
K.onBuilt(()=>{
 const THREE=K.T,scene=K.scene,materials=new Map(),player={position:K.player.pos},placement=K.D.wildPlacement;
 const goal=document.createElement('div');goal.id='wild-dialogue';goal.setAttribute('aria-live','polite');
 goal.style.cssText='position:absolute;left:50%;transform:translateX(-50%);bottom:16%;max-width:min(80vw,420px);padding:10px 16px;border-radius:8px;background:#201b16de;color:#ffe4ae;white-space:pre-line;pointer-events:none;font-size:13px;z-index:5;text-align:center';
 document.getElementById('hud').append(goal);
 let time=0,coins=0;
 const profiles=[
 {id:'duhan',name:'김두한 / Kim Du-han',role:'종로의 젊은 인물 / Young Jongno figure',x:-24,z:8,scale:1.03,width:1.08,coat:0x333c43,shirt:0xe3d7be,pants:0x36393d,hat:'fedora',style:'leader',line:'골목의 소문을 먼저 들어 보시오. 말보다 약속을 지키는 게 중요하오. / Listen before you promise.',task:'시라소니를 찾아 인사하기 / Meet Sirasoni',next:'sirasoni'},
 {id:'sirasoni',name:'시라소니 / Sirasoni',role:'과묵한 여행자 / Reserved traveler',x:0,z:-8,scale:1.05,width:.85,coat:0x6e6049,shirt:0xc8c1a7,pants:0x393b37,hat:'cap',style:'traveler',line:'서두를 것 없소. 길을 익히고 사람을 살피시오. / Learn the streets and watch the people.',task:'구마적에게 인사하기 / Meet Guma-jeok',next:'gumajeok'},
 {id:'gumajeok',name:'구마적 / Guma-jeok',role:'골목의 강인한 인물 / Formidable neighborhood figure',x:24,z:8,scale:1.13,width:1.28,coat:0x513b32,shirt:0xcbb49a,pants:0x342c29,hat:'none',style:'rival',line:'자, 실력은 말이 아니라 약속으로 보여 주게. 국밥 네 그릇이면 어떻겠나? / Show your resolve by keeping a promise. Four bowls of soup?',task:'세 인물 인사 완료 / Introductions complete',next:null}
 ];
 const figureGeo={sphere:new THREE.SphereGeometry(1,16,12),cylinder:new THREE.CylinderGeometry(1,1,1,16),box:new THREE.BoxGeometry(1,1,1),torso:new THREE.CylinderGeometry(.35,.26,.62,12),hat:new THREE.CylinderGeometry(.85,1,.5,20)};
 function figurePart(parent,shape,color,pos,scale){let m=materials.get(color);if(!m){m=new THREE.MeshStandardMaterial({color,roughness:.88});materials.set(color,m)}const o=new THREE.Mesh(figureGeo[shape],m);o.position.set(...pos);o.scale.set(...scale);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
 // 공용 캐릭터(campus-avatar.js)가 있으면 이야기 인물도 같은 관절 리그로 세우고 wild-avatar.js가 시대 옷을 입힌다. ?avatar=classic이면 예전 원기둥 인물.
 function createRiggedFigure(p){const g=K.makeStudent('#'+p.coat.toString(16).padStart(6,'0'));g.name='wild-npc-'+p.id;g.userData.wildNpc=p.id;if(g.userData.bag)g.userData.bag.visible=false;g.position.set(p.x,K.hAt(p.x,p.z)+.05,p.z);g.scale.setScalar(p.scale);scene.add(g);const u=g.userData;return {p,g,head:u.torso||new THREE.Object3D(),arms:[u.armL,u.armR],legs:[u.legL,u.legR]};}
 function createPeriodFigure(p){if(K.makeStudent&&new URLSearchParams(location.search).get('avatar')!=='classic')return createRiggedFigure(p);const g=new THREE.Group();g.position.set(p.x,K.hAt(p.x,p.z)+.05,p.z);g.scale.setScalar(p.scale);scene.add(g);const W=p.width,skin=0xc19a76,shoe=0x292725;
 figurePart(g,'torso',p.coat,[0,1.16,0],[W,1,.8]);figurePart(g,'sphere',p.coat,[0,1.42,0],[.35*W,.15,.22]);figurePart(g,'box',p.shirt,[0,1.33,.235],[.16,.31,.025]);figurePart(g,'box',0x4a342b,[0,1.29,.254],[.045,.25,.015]);
 for(const side of [-1,1]){const lapel=figurePart(g,'box',p.coat,[side*.105,1.36,.245],[.105,.3,.035]);lapel.rotation.z=side*.24;}
 figurePart(g,'cylinder',skin,[0,1.52,0],[.095,.16,.095]);const head=figurePart(g,'sphere',skin,[0,1.73,.005],[.19,.245,.18]);figurePart(g,'sphere',0x292624,[0,1.85,-.015],[.195,.13,.178]);for(const side of [-1,1]){figurePart(g,'sphere',skin,[side*.188,1.73,0],[.037,.07,.042]);figurePart(g,'sphere',0x302b25,[side*.074,1.77,.163],[.024,.013,.012]);}figurePart(g,'sphere',skin,[0,1.72,.18],[.043,.062,.045]);
 if(p.hat==='fedora'){figurePart(g,'cylinder',0x39342d,[0,1.95,0],[.29,.033,.24]);figurePart(g,'hat',0x49423a,[0,2.005,0],[.21,.27,.19]);figurePart(g,'cylinder',0x272625,[0,1.955,0],[.21,.055,.195]);}if(p.hat==='cap'){figurePart(g,'sphere',p.coat,[0,1.91,-.015],[.23,.095,.19]);figurePart(g,'box',p.coat,[0,1.887,.155],[.29,.035,.20]);}
 const arms=[],legs=[];for(const side of [-1,1]){const arm=new THREE.Group();arm.position.set(side*.33*W,1.39,0);g.add(arm);figurePart(arm,'sphere',p.coat,[0,-.11,0],[.105,.18,.105]);figurePart(arm,'cylinder',p.coat,[0,-.26,0],[.085,.30,.09]);figurePart(arm,'sphere',skin,[0,-.43,0],[.075,.095,.065]);arm.rotation.z=side*.12;arms.push(arm);const leg=new THREE.Group();leg.position.set(side*.14*W,.89,0);g.add(leg);figurePart(leg,'cylinder',p.pants,[0,-.36,0],[.115,.75,.115]);figurePart(leg,'box',shoe,[0,-.81,.055],[.23,.12,.34]);legs.push(leg);}
 return {p,g,head,arms,legs};}
 for(const p of profiles){[p.x,p.z]=placement.npc[p.id];}
 const people=profiles.map(createPeriodFigure);let activeMeet='duhan';const met=new Set();let dialogueUntil=0;

 function closestPerson(){let nearest=null,d=Infinity;for(const person of people){const q=Math.hypot(player.position.x-person.g.position.x,player.position.z-person.g.position.z);if(q<d){d=q;nearest=person}}return {nearest,d}}
 function updatePeople(t){for(const [i,n] of people.entries()){const dx=player.position.x-n.g.position.x,dz=player.position.z-n.g.position.z,d=Math.hypot(dx,dz);if(d<12)n.g.rotation.y=Math.atan2(dx,dz);else n.g.rotation.y=i===1?0:Math.PI;const sway=Math.sin(t*1.65+i*1.9);n.head.rotation.z=sway*.025;n.arms[0].rotation.x=sway*.045;n.arms[1].rotation.x=-sway*.045;n.g.position.y=K.hAt(n.p.x,n.p.z)+.05+sway*.009;}
 if(K.wildRickshaw?.active){goal.textContent='인력거 운행 / Rickshaw — WASD / E 내리기 Exit';return;}
 if(K.wildRickshaw?.nearest?.distance<3.6){goal.textContent=K.wildRickshaw.nearest.id==='rival'?'E 라이벌 인력거 인수 / Take rival cart (fictional)':'E 인력거 운행 / Drive rickshaw';return;}
 if(t>dialogueUntil){const {nearest,d}=closestPerson(),target=profiles.find(p=>p.id===activeMeet);goal.textContent=d<4?nearest.p.name+' — E 대화 / Talk':target?'다음 인물 / Next: '+target.name+' ('+Math.round(Math.hypot(player.position.x-target.x,player.position.z-target.z))+'m)':'세 인물 인사 완료 / Explore Jongno';}}


 function talk(){const {nearest,d}=closestPerson();if(d>4)return false;const p=nearest.p;goal.textContent=p.name+'\n'+p.role+'\n'+p.line+'\n[창작 대사 / Fictional dialogue]';goal.style.whiteSpace='pre-line';if(activeMeet===p.id&&!met.has(p.id)){met.add(p.id);coins+=p.id==='gumajeok'?4:1;activeMeet=p.next;goal.textContent+='\n'+p.task;}dialogueUntil=time+9;return true;}
 const rickshaws=installRickshaws(K);
 const guild=installGuild(K);
 const story=installStory(K,guild,profiles);
 const fight=installFight(K,story);
 K.wildTalk=()=>fight.active||rickshaws.interact()||story.interact()||talk()||guild.interact();
 // Keep collision in the template's building footprints; add only facade details, not a second shell.
 const source=buildHwashinComplex(),facade=buildPartMeshes(THREE,{...source,parts:source.parts.filter(p=>!['shell','east-shell'].includes(p.id))});
 const [hx,hz]=placement.hwasin;facade.position.set(hx,K.hAt(hx,hz),hz);scene.add(facade);
 const bellSite=K.D.b.find(b=>b.id==='bosingak'),pavilion=buildBosingak(THREE);
 pavilion.position.set(bellSite.c[0],K.hAt(...bellSite.c),bellSite.c[1]);scene.add(pavilion);
 const pagodaSource=buildWongaksa1938(),pagoda=buildPartMeshes(THREE,pagodaSource),pagodaSite=K.D.b.find(b=>b.id==='wongaksa1938');
 pagoda.position.set(pagodaSite.c[0],K.hAt(...pagodaSite.c),pagodaSite.c[1]);scene.add(pagoda);
 const parkPavilionSite=K.D.b.find(b=>b.id==='tapgol-pavilion'),parkPavilion=buildTapgolPavilion(THREE);
 parkPavilion.position.set(parkPavilionSite.c[0],K.hAt(...parkPavilionSite.c),parkPavilionSite.c[1]);scene.add(parkPavilion);
 // Original interpretive Umigwan model; retain the WORLD collision footprint.
 const [ux,uz]=placement.umigwan,front=uz-14,umigwanSource=buildUmigwan1938(),umigwanModel=buildPartMeshes(THREE,umigwanSource);
 umigwanModel.position.set(ux,K.hAt(ux,uz),uz);scene.add(umigwanModel);
 const cv=document.createElement("canvas");cv.width=512;cv.height=128;const ctx=cv.getContext("2d");ctx.fillStyle="#34251d";ctx.fillRect(0,0,512,128);ctx.strokeStyle="#c5a16b";ctx.lineWidth=5;ctx.strokeRect(7,7,498,114);ctx.fillStyle="#f3dcb2";ctx.font="bold 62px serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(umigwanSource.periodName,256,64);const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;const sign=new THREE.Mesh(new THREE.PlaneGeometry(8,2),new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide}));sign.rotation.y=Math.PI;sign.position.set(ux,K.hAt(ux,uz)+5.9,front-.35);scene.add(sign);
 const ds=K.D.b.find(b=>b.id==='danseongsa'),dsSource=buildDanseongsa1938(),dsModel=buildPartMeshes(THREE,dsSource);
 dsModel.position.set(ds.c[0],K.hAt(...ds.c),ds.c[1]);scene.add(dsModel);
 const dcv=document.createElement('canvas');dcv.width=512;dcv.height=128;const dc=dcv.getContext('2d');dc.fillStyle='#392a24';dc.fillRect(0,0,512,128);dc.strokeStyle='#cfb48d';dc.lineWidth=5;dc.strokeRect(7,7,498,114);dc.fillStyle='#f3dcb2';dc.font='bold 62px serif';dc.textAlign='center';dc.textBaseline='middle';dc.fillText(dsSource.periodName,256,64);const dtex=new THREE.CanvasTexture(dcv);dtex.colorSpace=THREE.SRGBColorSpace;const dsign=new THREE.Mesh(new THREE.PlaneGeometry(6,1.5),new THREE.MeshBasicMaterial({map:dtex,side:THREE.DoubleSide}));dsign.rotation.y=Math.PI;dsign.position.set(ds.c[0],K.hAt(...ds.c)+4.95,ds.c[1]-15.58);scene.add(dsign);
 const tram=buildPartMeshes(THREE,buildTram381());tram.rotation.y=Math.PI/2;scene.add(tram);
 const path=placement.tramPath,rails=buildRailMeshes(THREE,path,(x,z)=>K.hAt(x,z));scene.add(rails);
 const roadWidths={primary:11,secondary:9,tertiary:8,residential:6,unclassified:6,service:4.5,living_street:5,pedestrian:5,footway:2.4,path:1.8,cycleway:2.2,steps:2.2,track:3,waterway:12};
 const clearPole=(x,z)=>{if(x<K.bounds[0]+2||x>K.bounds[2]-2||z<K.bounds[1]+2||z>K.bounds[3]-2)return false;
 if(K.D.b.some(b=>x>=Math.min(...b.p.map(p=>p[0]))-1&&x<=Math.max(...b.p.map(p=>p[0]))+1&&z>=Math.min(...b.p.map(p=>p[1]))-1&&z<=Math.max(...b.p.map(p=>p[1]))+1))return false;
 return !K.D.r.some(r=>r.p.slice(1).some((b,i)=>{const a=r.p[i],dx=b[0]-a[0],dz=b[1]-a[1],t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz||1)));return Math.hypot(x-a[0]-t*dx,z-a[1]-t*dz)<(roadWidths[r.t]||5)/2+1;}));};
 const overhead=buildOverheadWire(THREE,path,(x,z)=>K.hAt(x,z),clearPole);scene.add(overhead);
 const motion=createTramMotion(path,(x,z)=>K.hAt(x,z));
 function tramPose(t){const p=motion.pose(t);tram.position.set(...p.position);tram.rotation.set(p.pitch,p.yaw,0,'YXZ');}
 tramPose(0);
 const surfaces=installPeriodSurfaces(THREE,scene),lighting=installPeriodLights(K,[[ux,uz,front],[ds.c[0],ds.c[1],ds.c[1]-15.58]]);
 K.wildAtmosphere={surfaces,lighting};
 K.wildContent={characters:people.length,facadeParts:facade.userData.partCount,tramParts:tram.userData.partCount,bosingak:pavilion.userData.verified,pagoda:{standingTiers:pagodaSource.standingTiers,batches:pagoda.userData.batchCount},danseongsa:{parts:dsModel.userData.partCount,batches:dsModel.userData.batchCount,documentedEarlierStoreys:dsSource.documentedEarlierStoreys},umigwan:{parts:umigwanModel.userData.partCount,batches:umigwanModel.userData.batchCount,documentedEarlierStoreys:umigwanSource.documentedEarlierStoreys},tapgolPavilion:parkPavilion.userData,rails:rails.userData,overhead:overhead.userData,layout:'site-anchored historical preview'};
 K.onFrame(dt=>{time+=Math.min(dt,.1);updatePeople(time);tramPose(time);});
});
await import('./city-main.js');
