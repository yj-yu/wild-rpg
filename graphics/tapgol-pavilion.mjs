// Original interpretive WILD model, not a measured 1938 elevation.
import {buildPartMeshes} from './part-meshes.mjs';
export function buildTapgolPavilion(T){
 const parts=[],P=(id,x,y,z,r,h,material)=>parts.push({id,center:[x,y,z],size:[2*r,h,2*r],shape:'cylinder',axis:'y',radius:r,length:h,material});
 for(let i=0;i<8;i++){const a=i*Math.PI/4;for(const [ring,r,h] of [['outer',3.75,2.85],['inner',2.65,3.44]]){
  const x=r*Math.cos(a),z=r*Math.sin(a);
  P(ring+'-foot-'+i,x,1.105,z,.32,.21,'stone');P(ring+'-post-'+i,x,1.21+h/2,z,.17,h,'wood');
  parts.push({id:ring+'-capital-'+i,center:[x,1.21+h,z],size:[.49,.22,.49],material:'wood'});
 }}
 const g=buildPartMeshes(T,{id:'tapgol-pavilion-1938',parts});
 const stone=new T.MeshStandardMaterial({color:0x8c8273,roughness:.96}),roof=new T.MeshStandardMaterial({color:0x42494b,roughness:.92,side:T.DoubleSide}),trim=new T.MeshStandardMaterial({color:0x42564a,roughness:.91,side:T.DoubleSide});
 for(let i=0;i<5;i++){const m=new T.Mesh(new T.CylinderGeometry(5.55-.26*i,5.55-.26*i,.2,8),stone);m.position.y=.1+i*.2;m.castShadow=true;m.receiveShadow=true;g.add(m)}
 function surface(rings,mat){const v=[],indices=[];for(const [r,y] of rings)for(let i=0;i<8;i++){const a=i*Math.PI/4;v.push(r*Math.cos(a),y,r*Math.sin(a));}
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<8;i++){const a=j*8+i,b=j*8+(i+1)%8;indices.push(a,a+8,b,b,a+8,b+8);}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(indices);geo.computeVertexNormals();const m=new T.Mesh(geo,mat);m.castShadow=true;m.receiveShadow=true;g.add(m)}
 surface([[5.65,4.00],[5.0,4.12],[4.7,4.19]],trim);
 const rings=[[5.73,4.16],[5.08,4.20],[4.50,4.43],[3.55,4.94],[2.4,5.56],[1.0,6.05],[.10,6.23]];surface(rings,roof);
 const ridge=new T.Mesh(new T.SphereGeometry(.18,12,8),roof);ridge.position.y=6.35;g.add(ridge);
 const rib=new T.InstancedMesh(new T.CylinderGeometry(.045,.065,1,8),roof,48),obj=new T.Object3D(),up=new T.Vector3(0,1,0);let k=0;
 for(let i=0;i<8;i++){const a=i*Math.PI/4;for(let j=1;j<rings.length;j++){const [r0,y0]=rings[j-1],[r1,y1]=rings[j],p=new T.Vector3(r0*Math.cos(a),y0+.035,r0*Math.sin(a)),q=new T.Vector3(r1*Math.cos(a),y1+.035,r1*Math.sin(a)),d=q.clone().sub(p);obj.position.copy(p).add(q).multiplyScalar(.5);obj.quaternion.setFromUnitVectors(up,d.clone().normalize());obj.scale.set(1,d.length(),1);obj.updateMatrix();rib.setMatrixAt(k++,obj.matrix);}}
 rib.instanceMatrix.needsUpdate=true;rib.computeBoundingBox();rib.computeBoundingSphere();rib.castShadow=true;g.add(rib);
 g.userData={...g.userData,stoneCourses:5,roofSides:8,columnCount:16,dimensionsStatus:'illustrative',sourceIds:['tapgolPavilionAKS','tapgolPavilionKHS','tapgolPavilionKTO'],drawBatches:g.children.length};return g;
}
