import {buildHwashinComplex} from "../graphics/hwashin.mjs";
import {buildTram381} from "../graphics/tram381.mjs";
import {buildPartMeshes} from "../graphics/part-meshes.mjs";
const T=globalThis.THREE,$=id=>document.getElementById(id);
let en=new URLSearchParams(location.search).get("lang")==="en";
const L=(ko,english)=>en?english:ko;
try{
 const canvas=$("view"),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;renderer.outputColorSpace=T.SRGBColorSpace;
 const scene=new T.Scene();scene.background=new T.Color(0xb6c5c8);scene.fog=new T.Fog(0xb6c5c8,90,300);
 const camera=new T.PerspectiveCamera(45,1,.08,400);
 scene.add(new T.HemisphereLight(0xe7f2f6,0x70614b,2.1));
 const sun=new T.DirectionalLight(0xffe5bc,3.1);sun.position.set(-28,48,38);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-32,right:32,top:32,bottom:-32,near:1,far:140});sun.shadow.bias=-.0003;scene.add(sun);
 const ground=new T.Mesh(new T.PlaneGeometry(220,220),new T.MeshStandardMaterial({color:0x8b877c,roughness:1}));ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
 const grid=new T.GridHelper(180,180,0x6f7068,0x99988c);grid.position.y=.015;scene.add(grid);
 let active=null,model=null,theta=.72,phi=.45,radius=55,focus=new T.Vector3(),defaultR=55,needsRender=true;
 function dispose(group){group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose();}});scene.remove(group);}
 function updateLabels(){document.documentElement.lang=en?"en":"ko";$("lang").textContent=en?"한국어":"EN";$("choose").textContent=L("모델","Asset");$("label").textContent=L("모델 검토실 — 게임 아님","Asset review — not a game");$("stats").textContent=model?L(model.parts.length+"개 부품 / "+active.userData.batchCount+"개 렌더 배치",model.parts.length+" parts / "+active.userData.batchCount+" draw batches"):"";$("note").textContent=$("asset").value==="tram"?L("현존 전차의 제원과 개조 전 출입문 수를 참고한 창작 외관입니다. 1938년 배치·색상·노선은 미확인.","Illustrative prewar vehicle using preserved specimen dimensions and earlier door count. 1938 route, livery and placement unverified."):L("본관 6층과 동관 5층은 문헌 근거가 있습니다. 외관 세부·폭·배치·높이는 추정이며 실제 지도에 등록되지 않았습니다.","Six main and five east-wing storeys are documented. Facade details, footprint, placement and heights are approximate; not georeferenced.");$("help").textContent=L("드래그 회전, 휠 확대. 방향키와 +/- 지원.","Drag to orbit, scroll to zoom. Arrow keys and +/- supported.");}
 function render(){if(!needsRender)return;const h=radius*Math.cos(phi);camera.position.set(focus.x+h*Math.sin(theta),focus.y+radius*Math.sin(phi),focus.z+h*Math.cos(theta));camera.lookAt(focus);renderer.render(scene,camera);needsRender=false;}
 function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();needsRender=true;render();}
 function reset(){theta=.72;phi=.45;radius=defaultR;needsRender=true;render();}
 function select(){if(active)dispose(active);model=$("asset").value==="tram"?buildTram381():buildHwashinComplex();active=buildPartMeshes(T,model);const box=new T.Box3().setFromObject(active),size=box.getSize(new T.Vector3()),mid=box.getCenter(new T.Vector3());active.position.set(-mid.x,-box.min.y,-mid.z);focus.set(0,size.y*.45,0);defaultR=Math.max(size.x,size.y,size.z)*1.65;scene.add(active);updateLabels();reset();}
 const orbit=(dx,dy)=>{theta-=dx*.009;phi=Math.max(.08,Math.min(1.3,phi+dy*.009));needsRender=true;render();};
 const zoom=delta=>{radius=Math.max(defaultR*.35,Math.min(defaultR*2.5,radius*Math.exp(delta)));needsRender=true;render();};
 let pointer=null;canvas.addEventListener("pointerdown",e=>{if(pointer)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId);});canvas.addEventListener("pointermove",e=>{if(pointer?.id!==e.pointerId)return;orbit(e.clientX-pointer.x,e.clientY-pointer.y);pointer.x=e.clientX;pointer.y=e.clientY;});for(const name of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(name,e=>{if(pointer?.id===e.pointerId)pointer=null;});
 canvas.addEventListener("wheel",e=>{e.preventDefault();zoom(e.deltaY*.001);},{passive:false});
 window.addEventListener("keydown",e=>{if(["SELECT","BUTTON","INPUT"].includes(document.activeElement?.tagName))return;const key=e.key;if(key==="ArrowLeft")orbit(-18,0);else if(key==="ArrowRight")orbit(18,0);else if(key==="ArrowUp")orbit(0,18);else if(key==="ArrowDown")orbit(0,-18);else if(key==="+"||key==="=")zoom(-.12);else if(key==="-")zoom(.12);else return;e.preventDefault();});
 $("asset").addEventListener("change",select);$("reset").addEventListener("click",reset);$("lang").addEventListener("click",()=>{en=!en;updateLabels();});window.addEventListener("resize",resize);
 canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();$("error").textContent=L("WebGL 연결이 끊겼습니다. 페이지를 다시 열어 주세요.","WebGL context lost. Reopen the page.");});
 resize();select();globalThis.__wildReview={get model(){return model?.id},get partCount(){return model?.parts.length},get batchCount(){return active?.userData.batchCount},get revision(){return T.REVISION}};
}catch(error){console.error(error);$("error").textContent=L("3D 검토실을 열지 못했습니다. WebGL을 확인해 주세요.","Unable to open the 3D review. Check WebGL support.")+" ("+error.message+")";}
