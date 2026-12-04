// Original WILD approximation of the 1869–1950 Bosingak, not today's two-storey building.
// AKS E0023446: one storey, three front bays, two side bays, hip-and-gable roof.
// All dimensions, colors, joinery, bell profile and siting are illustrative.
import {buildPartMeshes} from './part-meshes.mjs';
export function bosingakParts(){
 const parts=[],add=(id,x,y,z,w,h,d,material)=>parts.push({id,center:[x,y,z],size:[w,h,d],material});
 add('stone-platform',0,.23,0,11.8,.46,8.8,'stone');
 add('step-low',0,.10,-4.35,3.6,.2,.8,'stone');add('step-high',0,.27,-4.05,3.6,.18,.5,'stone');
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){
   if(i!==0&&i!==3&&j===1)continue;
   const x=(i-1.5)*3,z=(j-1)*3;
   add('foot-'+i+'-'+j,x,.58,z,.64,.24,.64,'stone');
   parts.push({id:'post-'+i+'-'+j,center:[x,2.06,z],size:[.36,2.75,.36],shape:'cylinder',axis:'y',radius:.18,length:2.75,material:'wood'});
   add('capital-'+i+'-'+j,x,3.48,z,.66,.27,.66,'wood');
 }
 for(const z of [-3,3])add('beam-z'+z,0,3.65,z,10,.36,.42,'wood');
 for(const x of [-4.5,4.5])add('beam-x'+x,x,3.65,0,.42,.36,6.6,'wood');
 add('bell-crossbeam',0,3.42,0,9.4,.33,.32,'wood');
 return {id:'bosingak-1938',parts,verified:{storeys:1,frontBays:3,sideBays:2,roof:'hip-and-gable'},dimensionsStatus:'illustrative'};
}
export function buildBosingak(THREE){
 const g=buildPartMeshes(THREE,bosingakParts());
 const roofMat=new THREE.MeshStandardMaterial({color:0x3c4141,roughness:.94,side:THREE.DoubleSide});
 // Curved lower hip and upper gable; sampled rings, ridge along x.
 const rings=[[5.9,4.25,3.75],[5.25,3.62,3.94],[4.55,2.75,4.45],[3.75,1.85,4.91],[3.35,.035,5.65]];
 const v=[],idx=[];for(const [x,z,y] of rings)v.push(-x,y,-z,x,y,-z,x,y,z,-x,y,z);
 for(let i=0;i<rings.length-1;i++)for(let j=0;j<4;j++){const a=i*4+j,b=i*4+(j+1)%4,c=b+4,d=a+4;idx.push(a,d,b,b,d,c);}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();
 const roof=new THREE.Mesh(geo,roofMat);roof.castShadow=true;roof.receiveShadow=true;g.add(roof);
 // Gable panels and dark ridge (visual estimates).
 const gableMat=new THREE.MeshStandardMaterial({color:0x78604a,roughness:.93,side:THREE.DoubleSide});
 const tri=new THREE.BufferGeometry();tri.setAttribute('position',new THREE.Float32BufferAttribute([-3.75,4.91,-1.85,-3.75,4.91,1.85,-3.35,5.65,0,3.75,4.91,1.85,3.75,4.91,-1.85,3.35,5.65,0],3));tri.computeVertexNormals();g.add(new THREE.Mesh(tri,gableMat));
 const ridge=new THREE.Mesh(new THREE.BoxGeometry(6.85,.19,.22),roofMat);ridge.position.y=5.69;g.add(ridge);
 const profile=[[.05,0],[.63,0],[.69,.09],[.53,.19],[.46,.77],[.39,1.1],[.26,1.23],[.07,1.26]].map(([x,y])=>new THREE.Vector2(x,y));
 const bell=new THREE.Mesh(new THREE.LatheGeometry(profile,32),new THREE.MeshStandardMaterial({color:0x6e6651,roughness:.68,metalness:.45}));bell.position.y=1.12;bell.castShadow=true;g.add(bell);
 const hanger=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,1.02,8),new THREE.MeshStandardMaterial({color:0x323331}));hanger.position.y=2.87;g.add(hanger);
 g.userData={...g.userData,verified:bosingakParts().verified,dimensionsStatus:'illustrative'};return g;
}
