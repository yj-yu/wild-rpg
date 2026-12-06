// A nonplayable, DEM-sampled regional ring, stitched to the actual world edge.
export function sampleRegional(d,x,z){
 const [a,b,c,e]=d.bounds,n=d.n,u=Math.max(0,Math.min(n-1,(x-a)/(c-a)*(n-1))),v=Math.max(0,Math.min(n-1,(z-b)/(e-b)*(n-1)));
 const i=Math.min(n-2,Math.floor(u)),j=Math.min(n-2,Math.floor(v)),f=u-i,g=v-j,k=j*n+i;
 return d.v[k]*(1-f)*(1-g)+d.v[k+1]*f*(1-g)+d.v[k+n]*(1-f)*g+d.v[k+n+1]*f*g;
}
export function buildHorizon(K){
 const T=K.T,d=K.D.horizon;
 if(!d||d.n!==81||d.v.length!==6561||!d.v.every(Number.isFinite))throw Error("Regional DEM missing");
 const [x0,z0,x1,z1]=K.bounds,[a,b,c,e]=d.bounds,pad=x0-a;
 const positions=[],indices=[],N=80,R=32;
 for(let side=0;side<4;side++){
  const base=positions.length/3;
  for(let j=0;j<=R;j++)for(let i=0;i<=N;i++){
   const t=i/N,rad=j/R,delta=rad*pad;
   const x=side===0?x0+t*(x1-x0):side===1?x1:side===2?x1-t*(x1-x0):x0;
   const z=side===0?z0:side===1?z0+t*(z1-z0):side===2?z1:z1-t*(z1-z0);
   const X=side===0?x-delta+2*delta*t:side===1?x+delta:side===2?x+delta-2*delta*t:x-delta;
   const Z=side===0?z-delta:side===1?z-delta+2*delta*t:side===2?z+delta:z+delta-2*delta*t;
   const edge=K.hAt(x,z),actual=sampleRegional(d,X,Z)-K.BASE,w=Math.min(1,delta/220);
   positions.push(X,edge+(actual-edge)*w,Z);
  }
  for(let j=0;j<R;j++)for(let i=0;i<N;i++){const k=base+j*(N+1)+i;indices.push(k,k+1,k+N+1,k+1,k+N+2,k+N+1);}
 }
 const geo=new T.BufferGeometry();geo.setAttribute("position",new T.Float32BufferAttribute(positions,3));geo.setIndex(indices);geo.computeVertexNormals();
 const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:0x8b8675,roughness:1,side:T.DoubleSide}));mesh.name="wild-regional-dem";mesh.receiveShadow=false;K.scene.add(mesh);
 return {mesh,vertices:positions.length/3,range:[Math.min(...d.v),Math.max(...d.v)],source:"modern regional DEM"};
}
