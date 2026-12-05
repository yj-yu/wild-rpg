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

// Grade-aware visual pose on the existing provisional rails; no new historic alignment.
export function createTramMotion(path,height){
 const points=sampleTramPath(path,3),stations=[0];
 for(let i=1;i<points.length;i++)stations.push(stations[i-1]+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
 const total=stations.at(-1);
 function at(d){
  d=Math.max(0,Math.min(total,d));let lo=1,hi=stations.length-1;
  while(lo<hi){const mid=(lo+hi)>>1;if(stations[mid]<d)lo=mid+1;else hi=mid;}
  const a=points[lo-1],b=points[lo],t=(d-stations[lo-1])/(stations[lo]-stations[lo-1]),x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t,y=height(x,z);
  if(![x,y,z].every(Number.isFinite))throw Error('Invalid tram elevation');return [x,y,z];
 }
 const inset=Math.min(3.75,total/4),span=total-2*inset;
 return {total,inset,pose(seconds,speed=5){
  if(!Number.isFinite(seconds)||!Number.isFinite(speed)||seconds<0||speed<0||!Number.isFinite(seconds*speed))throw Error('Invalid tram motion');
  const phase=(seconds*speed)%(2*span),reverse=phase>span,d=inset+(reverse?2*span-phase:phase);
  const p=at(d),a=at(d-inset),b=at(d+inset);
  const useChord=Math.hypot(b[0]-a[0],b[2]-a[2])>=1e-6,v=useChord?a:p,q=useChord?b:at(d+Math.min(.1,inset));
  const yaw=Math.atan2(q[0]-v[0],q[2]-v[2])+(reverse?Math.PI:0),pitch=-Math.atan2(q[1]-v[1],Math.hypot(q[0]-v[0],q[2]-v[2]))*(reverse?-1:1);
  return {position:[p[0],p[1]+.035,p[2]],yaw,pitch,distance:d,reverse};
 }};
}
