// THREE r160 adapter: batch meshes by material and shape. Original WILD code.
export function buildPartMeshes(THREE,model){
 const palette={"period-brick":[0x895c4b,.94,0],"marble":[0xc9c5b7,.87,0],"marble-shadow":[0xa39d90,.92,0],"cream-plaster":[0xe6d5b8,.9,0],"cream-trim":[0xf4e5cd,.73,0],"stone":[0x8c8273,.92,0],"dark-glass":[0x34434a,.25,.35],"bronze":[0x77634b,.46,.55],"iron":[0x34383a,.65,.55],"wood":[0x664636,.85,0],"tram-green":[0x49604f,.58,.08],"glass":[0x55717b,.25,.2],"lamp":[0xfce1ae,.25,.05],"cream":[0xe7d6b7,.7,0],"roof":[0x575d5e,.9,0]};
 const group=new THREE.Group();group.name=model.id;const sets=new Map(),ids=new Set();
 for(const p of model.parts){
   if(ids.has(p.id)||!p.center.every(Number.isFinite)||!p.size.every(v=>Number.isFinite(v)&&v>0)||!palette[p.material])throw Error("Invalid part "+p.id);ids.add(p.id);
   if(p.shape==="cylinder"&&(!["x","y","z"].includes(p.axis)||!(p.radius>0&&p.length>0)))throw Error("Invalid cylinder "+p.id);
   const key=(p.shape||"box")+":"+p.material;if(!sets.has(key))sets.set(key,[]);sets.get(key).push(p);
 }
 const transform=new THREE.Object3D();
 for(const [key,parts] of sets){
   const [shape,mat]=key.split(":"),[color,roughness,metalness]=palette[mat];
   const geo=shape==="cylinder"?new THREE.CylinderGeometry(.5,.5,1,20):new THREE.BoxGeometry(1,1,1);
   const material=new THREE.MeshStandardMaterial({color,roughness,metalness});
   if(mat==="lamp"){material.emissive.set(0xe8ae63);material.emissiveIntensity=.5;}
   const mesh=new THREE.InstancedMesh(geo,material,parts.length);mesh.name=key;
   for(let i=0;i<parts.length;i++){const p=parts[i];transform.position.set(...p.center);transform.rotation.set(0,0,0);
     if(shape==="cylinder"){transform.scale.set(2*p.radius,p.length,2*p.radius);if(p.axis==="x")transform.rotation.z=Math.PI/2;else if(p.axis==="z")transform.rotation.x=Math.PI/2;}
     else transform.scale.set(...p.size);
     transform.updateMatrix();mesh.setMatrixAt(i,transform.matrix);}
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
 }
 group.userData={partCount:model.parts.length,batchCount:sets.size};return group;
}
