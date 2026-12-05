// Original interpretive streetcar overhead infrastructure, not measured 1938 geometry.
import {sampleTramPath} from './tram-rails.mjs';
export function wireLayout(path,height,clear=()=>true){
 if(!Array.isArray(path)||path.length<2||path.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)))throw Error('Invalid overhead route');
 const points=sampleTramPath(path,3);
 const top=points.map(([x,z])=>{const y=height(x,z)+5.3;if(!Number.isFinite(y))throw Error('Invalid contact height');return [x,y,z]});
 const cable=[],steel=[];let poles=0,walk=0,next=0;const supportStations=[];
 for(let i=1;i<top.length;i++)cable.push([top[i-1],top[i]]);
 for(let i=0;i<points.length;i++){
   if(i)walk+=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);
   if(walk+1e-6<next)continue;
   const p=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz);
   if(d<1e-6)continue;
   let support=null;
   for(const side of [1,-1])for(const offset of [7.5,9,11]){
     if(support)continue;
     const x=p[0]-dz/d*side*offset,z=p[1]+dx/d*side*offset;
     if(!clear(x,z))continue;
     const ground=height(x,z),y=top[i][1]+.55;
     if(!Number.isFinite(ground)||y-ground<4||y-ground>8)continue;
     support={x,z,ground,y};
   }
   if(!support)continue;
   const {x,z,ground,y}=support,head=[p[0],y,p[1]];
   steel.push([[x,ground,z],[x,y,z]],[[x,y,z],head],[[x,y-1.05,z],[x+(p[0]-x)*.32,y,z+(p[1]-z)*.32]]);
   cable.push([head,top[i]]);poles++;supportStations.push(walk);next=walk+27;
 }
 return {cable,steel,poles,routePoints:points.length,supportStations};
}
export function buildOverheadWire(T,path,height,clear){
 const layout=wireLayout(path,height,clear),group=new T.Group();
 group.name='estimated-period-tram-overhead';
 function batch(lines,radius,color){
   if(!lines.length)return;
   const mesh=new T.InstancedMesh(new T.CylinderGeometry(radius,radius,1,6),new T.MeshStandardMaterial({color,roughness:.86}),lines.length);
   const obj=new T.Object3D(),up=new T.Vector3(0,1,0),a=new T.Vector3(),b=new T.Vector3(),v=new T.Vector3();
   lines.forEach(([p,q],i)=>{a.fromArray(p);b.fromArray(q);v.subVectors(b,a);const len=v.length();obj.position.addVectors(a,b).multiplyScalar(.5);obj.quaternion.setFromUnitVectors(up,v.normalize());obj.scale.set(1,len,1);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);});
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingBox();mesh.computeBoundingSphere();group.add(mesh);
 }
 batch(layout.cable,.025,0x37332e);batch(layout.steel,.10,0x5b5144);
 group.userData={poles:layout.poles,segments:layout.cable.length,batches:group.children.length,alignment:'illustrative; modern reference route'};
 return group;
}
