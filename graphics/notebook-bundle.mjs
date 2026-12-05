// Original illustrative paper/notebook bundle, metre scale; no external art or archival claim.
export function notebookParts(){
 const parts=[];
 const add=(material,x,y,z,w,h,d)=>parts.push({material,center:[x,y,z],size:[w,h,d]});
 for(let i=0;i<4;i++){
  const y=.014+i*.032,x=(i%2)*.008-.004;
  add("cover",x,y-.012,0,.24,.005,.32);
  add("paper",x,y,0,.232,.024,.308);
  add("cover",x,y+.012,0,.24,.005,.32);
 }
 for(const x of [-.065,.065]){
  add("cord",x,.127,0,.008,.008,.333);
  add("cord",x,-.004,0,.008,.008,.333);
  for(const z of [-.164,.164])add("cord",x,.062,z,.008,.131,.008);
 }
 return parts;
}
export function makeNotebookBundle(T){
 const group=new T.Group();group.name="wild-book-cargo";
 const geo=new T.BoxGeometry(1,1,1),mats={
 cover:new T.MeshStandardMaterial({color:0x927553,roughness:.94}),
 paper:new T.MeshStandardMaterial({color:0xe1d2ad,roughness:1}),
 cord:new T.MeshStandardMaterial({color:0x594737,roughness:.98})
 };
 for(const [key,mat] of Object.entries(mats)){
  const parts=notebookParts().filter(p=>p.material===key),mesh=new T.InstancedMesh(geo,mat,parts.length),dummy=new T.Object3D();
  parts.forEach((p,i)=>{dummy.position.set(...p.center);dummy.scale.set(...p.size);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
  mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
 }
 group.visible=false;return group;
}
