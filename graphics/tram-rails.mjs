// Original period track visual adapter; modern comparison route, not surveyed 1938 geometry.
export function sampleTramPath(path,step=3){
 if(!Array.isArray(path)||path.length<2||!Number.isFinite(step)||step<=0||path.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)))throw Error('Invalid rail path');
 const points=[path[0]];
 for(let i=1;i<path.length;i++){
   const a=path[i-1],b=path[i],d=Math.hypot(b[0]-a[0],b[1]-a[1]);
   if(d<1e-6)continue;
   const n=Math.ceil(d/step);
   for(let j=1;j<=n;j++)points.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);
 }
 if(points.length<2)throw Error('Empty rail path');
 return points;
}
export function railSegments(path,height,step=3){
 const points=sampleTramPath(path,step);
 const segments=[];
 for(const side of [-.75,.75]){
   const line=points.map((p,i)=>{
     const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)];
     let dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);
     if(d<1e-6){const q=points[i+1]||points[i-1];dx=q[0]-p[0];dz=q[1]-p[1];d=Math.hypot(dx,dz);}
     const x=p[0]-dz/d*side,z=p[1]+dx/d*side,y=height(x,z)+.045;
     if(![x,y,z].every(Number.isFinite))throw Error('Invalid rail elevation');
     return [x,y,z];
   });
   for(let i=1;i<line.length;i++)if(Math.hypot(...line[i].map((v,j)=>v-line[i-1][j]))>1e-6)segments.push({a:line[i-1],b:line[i]});
 }
 return segments;
}
export function buildRailMeshes(THREE,path,height){
 const segments=railSegments(path,height),g=new THREE.Group();
 g.name='period-tram-rails-estimated';
 const mesh=new THREE.InstancedMesh(new THREE.BoxGeometry(.07,.035,1),new THREE.MeshStandardMaterial({color:0x565452,metalness:.7,roughness:.55}),segments.length);
 const obj=new THREE.Object3D(),a=new THREE.Vector3(),b=new THREE.Vector3(),dir=new THREE.Vector3(),forward=new THREE.Vector3(0,0,1);
 segments.forEach((s,i)=>{
   a.fromArray(s.a);b.fromArray(s.b);dir.subVectors(b,a);
   const len=dir.length();obj.position.addVectors(a,b).multiplyScalar(.5);
   obj.quaternion.setFromUnitVectors(forward,dir.normalize());obj.scale.set(1,1,len+.025);
   obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);
 });
 mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();mesh.receiveShadow=true;
 g.add(mesh);g.userData={segments:segments.length,batches:1,alignment:'illustrative modern reference'};return g;
}
