import {applyPeriodSurface} from "./period-materials.mjs";
// Original illustrative fabric bundle, not a replica of an archival object. Metres.
// Folded cloth layers, irregular edges and two woven ties. Four material batches.
export function clothParts(){
 const parts=[],add=(material,x,y,z,w,h,d)=>parts.push({material,center:[x,y,z],size:[w,h,d]});
 for(let i=0;i<6;i++){
  const y=.012+i*.022,shade=["linen","indigo","linen","brown","indigo","linen"][i];
  add(shade,(i%3-1)*.004,y,(i%2)*.003,.32-(i%2)*.009,.022,.42-(i%3)*.006);
  add(shade,(i%3-1)*.004,y+.009,.205-(i%3)*.003,.30,.004,.016);
 }
 for(const x of [-.105,.105]){
  add("tie",x,.133,0,.013,.005,.431);add("tie",x,-.003,0,.013,.005,.431);
  for(const z of [-.213,.213])add("tie",x,.065,z,.013,.14,.005);
 }
 return parts;
}
// Bevel the folded edges with shared geometry; ties retain their flatter box profile.
export function clothFoldGeometry(T){
 const s=new T.Shape();s.moveTo(-.46,-.46);s.lineTo(.46,-.46);s.lineTo(.46,.46);s.lineTo(-.46,.46);s.closePath();
 const geometry=new T.ExtrudeGeometry(s,{depth:.92,steps:1,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:2,curveSegments:1});
 geometry.translate(0,0,-.46);return geometry;
}
export function makeClothBundle(T){
 const group=new T.Group();group.name="wild-market-cloth-bundle";
 const fold=clothFoldGeometry(T),tie=new T.BoxGeometry(1,1,1);
 for(const [key,color] of Object.entries({linen:0xc5b69b,indigo:0x37495a,brown:0x78604b,tie:0x847252})){
  const parts=clothParts().filter(p=>p.material===key),mat=new T.MeshStandardMaterial({color,roughness:.96});
  applyPeriodSurface(T,mat,"woven-cloth");
  const mesh=new T.InstancedMesh(key==="tie"?tie:fold,mat,parts.length),d=new T.Object3D();
  parts.forEach((p,i)=>{d.position.set(...p.center);d.scale.set(...p.size);d.updateMatrix();mesh.setMatrixAt(i,d.matrix);});
  mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
 }
 group.visible=false;return group;
}

 // Original illustrative lift along a smooth arc; no claim of hand contact or IK.
export function clothTransferPose(ground,back,remaining){
 const t=Math.max(0,Math.min(1,1-remaining/1.2)),u=t*t*(3-2*t);
 return ground.map((v,i)=>v+(back[i]-v)*u+(i===1?.16*Math.sin(Math.PI*u):0));
}

// Smooth shortest-arc turn during the same lift; no sudden rotation or hand-contact claim.
export function clothTransferYaw(start,end,remaining){
 const t=Math.max(0,Math.min(1,1-remaining/1.2)),u=t*t*(3-2*t);
 const delta=Math.atan2(Math.sin(end-start),Math.cos(end-start));
 return start+delta*u;
}

// Small gait-linked motion of an illustrative strapped load, not anatomical attachment or IK.
export function clothCarryPose(position,yaw,travel,moving){
 const step=moving?Math.sin(travel*Math.PI*2/.65):0;
 return {position:[position[0]-Math.sin(yaw)*.27,position[1]+.83+.012*Math.abs(step),position[2]-Math.cos(yaw)*.27],roll:.025*step};
}
