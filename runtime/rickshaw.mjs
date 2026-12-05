// Original period cart adapter for WORLD's existing player/vehicle interface.
// Terrain alignment uses the verbatim Gwanak vehicle-pose.js module.
// WORLD input.x: A/left=-1, D/right=+1; yaw 0 faces +Z (south).
// The chase camera looks along +Z at yaw 0, so screen-right is -X.
// Positive yaw rotates toward +X (screen-left). Reverse steering mirrors forward.
export function rickshawYaw(yaw,steer,seconds,speed){
 const direction=Math.abs(speed)>.1?Math.sign(speed):.45;
 return yaw-Math.max(-1,Math.min(1,steer))*seconds*1.9*direction;
}
export function installRickshaws(K){
 const T=K.T,P=K.player,scene=K.scene,L=window.I18N.L;
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),spec={length:3.4,width:1.45,height:1.85};
 const wood=new T.MeshStandardMaterial({color:0x765135,roughness:.88}),iron=new T.MeshStandardMaterial({color:0x302f2c,roughness:.65,metalness:.35}),cloth=new T.MeshStandardMaterial({color:0x344841,roughness:1}),leather=new T.MeshStandardMaterial({color:0x6d3026,roughness:.9});
 const geometry=new T.BoxGeometry(1,1,1);
 const carts=[];let active=null,rep=0;
 function box(g,mat,x,y,z,w,h,d){const m=new T.Mesh(geometry,mat);m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
 function cylinderBetween(g,mat,a,b,r){const v=new T.Vector3(...a),w=new T.Vector3(...b),d=w.clone().sub(v);const m=new T.Mesh(new T.CylinderGeometry(r,r,d.length(),8),mat);m.position.copy(v.add(w).multiplyScalar(.5));m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());m.castShadow=true;g.add(m);return m}
 function makeCart(id,x,z,yaw,owned){
   const mesh=new T.Group();scene.add(mesh);
   box(mesh,wood,0,.69,-.38,1.12,.16,1.25);box(mesh,leather,0,.87,-.68,.94,.18,.55);
   box(mesh,wood,0,1.13,-1.00,1.02,.57,.10);box(mesh,leather,0,1.18,-.93,.91,.47,.12);
   for(const s of [-1,1]){box(mesh,wood,s*.56,.96,-.42,.08,.40,1.05);cylinderBetween(mesh,wood,[s*.55,.72,-.25],[s*.39,1.03,1.72],.043);}
   // Folded cloth canopy, arch frame and wheel spokes are actual geometry.
   for(const s of [-1,1]){cylinderBetween(mesh,iron,[s*.53,.92,-.96],[s*.53,1.67,-.83],.025);cylinderBetween(mesh,iron,[s*.53,1.67,-.83],[s*.53,1.77,-.26],.025);}
   box(mesh,cloth,0,1.77,-.59,1.18,.13,.86);
   const wheels=[];for(const s of [-1,1]){const wheel=new T.Group();wheel.position.set(s*.66,.57,-.42);mesh.add(wheel);
     const rim=new T.Mesh(new T.TorusGeometry(.52,.038,8,32),iron);rim.rotation.y=Math.PI/2;rim.castShadow=true;wheel.add(rim);
     for(let i=0;i<12;i++){const a=i*Math.PI/6;cylinderBetween(wheel,wood,[0,0,0],[0,.50*Math.cos(a),.50*Math.sin(a)],.014);}
     const hub=new T.Mesh(new T.CylinderGeometry(.07,.07,.13,12),iron);hub.rotation.z=Math.PI/2;wheel.add(hub);wheels.push(wheel);
   }
   const puller=P.mesh.clone(true);puller.position.set(0,0,1.58);puller.rotation.set(0,0,0);puller.visible=owned;mesh.add(puller);
   const cart={id,modelId:"rickshaw",spec,x,z,yaw,v:0,mesh,wheels,puller,owned,claimed:false,homeX:x,homeZ:z};
   carts.push(cart);return cart;
 }
 const positions=K.D.wildPlacement.rickshaw;const rival=makeCart("rival",...positions.rival,Math.PI/2,true),practice=makeCart("practice",...positions.practice,Math.PI/2,false);
 function pose(c,ds=0){window.VehPose.pose(c.mesh,c.x,c.z,c.yaw,{wb:1.35,tr:1.32,walk:true,y0:.015,rate:9});for(const w of c.wheels)w.rotation.x+=ds/.52;}
 function local(c,x,z,yaw,side,front){return [x+Math.cos(yaw)*side+Math.sin(yaw)*front,z-Math.sin(yaw)*side+Math.cos(yaw)*front]}
 function blocked(c,x,z,yaw){for(const a of [-.66,0,.66])for(const b of [-1.15,0,1.7]){const [px,pz]=local(c,x,z,yaw,a,b);if(P.blocked(px,pz)||carts.some(o=>o!==c&&Math.hypot(o.x-px,o.z-pz)<1.4))return true;}return false;}
 function near(){return carts.filter(c=>c!==active).map(c=>({c,d:Math.hypot(P.pos.x-c.x,P.pos.z-c.z)})).sort((a,b)=>a.d-b.d)[0];}
 function occupiedAt(x,z){return carts.some(c=>c!==active&&Math.hypot(c.x-x,c.z-z)<1.25);}
 function land(c){for(const s of [1.8,-1.8,2.5,-2.5]){const [x,z]=local(c,c.x,c.z,c.yaw,s,0);if(!P.blocked(x,z)&&!occupiedAt(x,z)&&Math.hypot(x-c.x,z-c.z)>1.3)return [x,z];}return null;}
 function mount(c){if(active||P.jumping||blocked(c,c.x,c.z,c.yaw))return false;active=c;c.v=0;P.clearInput();if(c.owned&&!c.claimed){c.claimed=true;rep--;K.toast(L("라이벌 인력거 인수! 평판 -1 (창작 이벤트)","Rival cart taken over! Reputation -1 (fictional event)"));}else K.toast(L("인력거 운행 시작","Rickshaw ready"));c.puller.visible=true;P.pos.set(c.x,K.hAt(c.x,c.z),c.z);P.yaw=c.yaw;P.cam.yaw=c.yaw+Math.PI;P.mesh.visible=false;return true;}
 function dismount(){if(!active)return false;const c=active,spot=land(c);if(!spot){K.toast(L("내릴 공간이 부족합니다.","No clear space to get out."));return true;}active=null;c.v=0;c.puller.visible=false;P.clearInput();P.pos.set(spot[0],K.walkHeightAt(spot[0],spot[1]),spot[1]);P.speed=0;P.mesh.visible=true;K.toast(L("인력거를 세웠습니다.","Rickshaw parked."));return true;}
 function interact(){if(active)return dismount();const n=near();if(!n||n.d>3.6)return false;return mount(n.c);}
 function drive(dt,steer,throttle,brake){if(!active)return;const c=active;dt=clamp(dt,0,.12);steer=clamp(steer,-1,1);throttle=clamp(throttle,-1,1);const target=brake?0:throttle*(throttle>=0?8:2.5)*window.VehPose.mul(c.mesh);
   c.v+=clamp(target-c.v,-(brake?16:8)*dt,8*dt);let n=Math.max(1,Math.ceil(dt/.02)),h=dt/n,travel=0;
   for(let i=0;i<n;i++){const yaw=rickshawYaw(c.yaw,steer,h,c.v),ds=c.v*h,x=c.x+Math.sin(yaw)*ds,z=c.z+Math.cos(yaw)*ds;if(blocked(c,x,z,yaw)){c.v=0;break;}c.x=x;c.z=z;c.yaw=yaw;travel+=ds;}
   pose(c,travel);P.pos.set(c.x,K.hAt(c.x,c.z),c.z);P.yaw=c.yaw;P.speed=Math.abs(c.v);c.puller.position.y=.025*Math.abs(Math.sin(performance.now()*.015))*Math.min(1,Math.abs(c.v));
 }
 function update(dt){for(const c of carts){if(c===active)continue; // rival cart slowly travels on the illustrative street until claimed
   if(c.owned&&!c.claimed){const x=c.x+Math.sin(c.yaw)*1.1*Math.min(dt,.1),z=c.z+Math.cos(c.yaw)*1.1*Math.min(dt,.1);if(Math.abs(x-c.homeX)>5||blocked(c,x,z,c.yaw)){c.yaw+=Math.PI;}else{c.x=x;c.z=z;pose(c,1.1*dt);}}
   pose(c);
 }}
 K.vehicles={get active(){return active;},transition:null,occupiedAt,update,drive,setSpecial:()=>{}};
 K.wildRickshaw={interact,get active(){return active?.id??null},get reputation(){return rep},get nearest(){const n=near();return n?{id:n.c.id,distance:n.d}:null},get carts(){return carts.map(c=>({id:c.id,x:c.x,z:c.z,yaw:c.yaw,claimed:c.claimed}));}};
 K.onFrame(()=>{const n=near();const button=document.getElementById("b-act");if(button&&!button.hidden)button.textContent=active?L("내리기","Exit"):n?.d<3.6?L("인력거","Rickshaw"):L("대화","Talk");});
 for(const c of carts)pose(c);
 return K.wildRickshaw;
}
