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
// A stack of unbound sheets is deliberately flatter and paler than four bound notebooks.
export function paperParts(){
 const parts=[],add=(material,x,y,z,w,h,d)=>parts.push({material,center:[x,y,z],size:[w,h,d]});
 for(let i=0;i<12;i++)add("paper",(i%3-1)*.0015,.003+i*.003,((i%2)-.5)*.002,.27,.003,.35);
 for(const x of [-.075,.075]){
  add("cord",x,.039,0,.006,.004,.354);
  add("cord",x,-.001,0,.006,.004,.354);
  for(const z of [-.177,.177])add("cord",x,.019,z,.006,.042,.004);
 }
 return parts;
}
// Original illustrative proofs, not a reproduction of an archival poster.
export function posterParts(){
 const parts=[],add=(material,x,y,z,w,h,d)=>parts.push({material,center:[x,y,z],size:[w,h,d]});
 add("cover",0,.004,0,.31,.008,.40);
 for(let i=0;i<8;i++)add("paper",(i%3-1)*.0015,.009+i*.002,0,.295,.002,.382);
 add("ink",0,.024,-.122,.15,.0008,.013);
 add("ink",0,.024,-.086,.22,.0008,.006);
 add("ink",0,.024,.032,.18,.0008,.009);
 for(let i=0;i<3;i++)add("ink",0,.024,.078+i*.024,.20-i*.018,.0008,.003);
 for(const x of [-.103,.103]){
  add("cord",x,.027,0,.006,.004,.405);
  add("cord",x,-.002,0,.006,.004,.405);
  for(const z of [-.201,.201])add("cord",x,.012,z,.006,.028,.004);
 }
 return parts;
}
export function makeNotebookBundle(T,kind="notebooks"){
 const group=new T.Group();group.name="wild-book-cargo-"+kind;
 const geo=new T.BoxGeometry(1,1,1),mats={
 cover:new T.MeshStandardMaterial({color:0x927553,roughness:.94}),
 paper:new T.MeshStandardMaterial({color:0xe1d2ad,roughness:1}),
 cord:new T.MeshStandardMaterial({color:0x594737,roughness:.98}),
 ink:new T.MeshStandardMaterial({color:0x362e27,roughness:.97})
 };
 const all=kind==="paper"?paperParts():kind==="posters"?posterParts():notebookParts();
 for(const [key,mat] of Object.entries(mats)){
  const parts=all.filter(p=>p.material===key);if(!parts.length){mat.dispose();continue;}
  const mesh=new T.InstancedMesh(geo,mat,parts.length),dummy=new T.Object3D();
  parts.forEach((p,i)=>{dummy.position.set(...p.center);dummy.scale.set(...p.size);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);});
  mesh.instanceMatrix.needsUpdate=true;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
 }
 group.visible=false;return group;
}
