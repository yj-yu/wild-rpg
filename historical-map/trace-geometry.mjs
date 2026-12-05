// Local x/east, z/south metre frame of cropped historical reference, not WGS84.
export function pixelToLocal(u,v,width,height,bounds){
 if(!Array.isArray(bounds)||bounds.length!==4||![u,v,width,height,...bounds].every(Number.isFinite)||width<=0||height<=0||u<0||v<0||u>width||v>height||bounds[0]>=bounds[2]||bounds[1]>=bounds[3])throw Error('Invalid trace coordinates');
 return [bounds[0]+u/width*(bounds[2]-bounds[0]),bounds[1]+v/height*(bounds[3]-bounds[1])].map(n=>Math.round(n*100)/100);
}
// Draft parcels must be simple rings, not self-intersecting or repeated boundaries.
function validateRing(points){
 const n=points.length, cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
 const on=(a,b,c)=>Math.abs(cross(a,b,c))<1e-8&&c[0]>=Math.min(a[0],b[0])-1e-8&&c[0]<=Math.max(a[0],b[0])+1e-8&&c[1]>=Math.min(a[1],b[1])-1e-8&&c[1]<=Math.max(a[1],b[1])+1e-8;
 if(new Set(points.map(p=>p.join(','))).size!==n)throw Error('Repeated parcel vertex / 필지 꼭짓점 중복');
 for(let i=0;i<n;i++){
  const a=points[(i+n-1)%n],b=points[i],c=points[(i+1)%n];
  if(Math.abs(cross(a,b,c))<1e-8&&((a[0]-b[0])*(c[0]-b[0])+(a[1]-b[1])*(c[1]-b[1]))>0)throw Error('Parcel edge doubles back / 필지 경계 역행');
  for(let j=i+2;j<n;j++){
   if(i===0&&j===n-1)continue;
   const d=points[j],e=points[(j+1)%n],x=cross(b,c,d),y=cross(b,c,e),z=cross(d,e,b),w=cross(d,e,c);
   if(((x>0&&y<0||x<0&&y>0)&&(z>0&&w<0||z<0&&w>0))||on(b,c,d)||on(b,c,e)||on(d,e,b)||on(d,e,c))throw Error('Crossing parcel edges / 필지 경계 교차');
  }
 }
}
export function draftFeature(kind,pixels,width,height,bounds){
 if(!['road','alley','tram','parcel','waterway'].includes(kind)||!Array.isArray(pixels))throw Error('Invalid trace type');
 if(pixels.length>5000||pixels.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)))throw Error('Invalid trace pixels');
 const polygon=kind==='parcel',points=pixels.map(p=>pixelToLocal(p[0],p[1],width,height,bounds));
 if(new Set(points.map(p=>p.join(','))).size<(polygon?3:2))throw Error('Not enough distinct points');
 if(polygon&&points[0].join(',')===points.at(-1).join(',')){points.pop();pixels=pixels.slice(0,-1);}
 if(polygon){validateRing(points);const area=points.reduce((s,p,i)=>{const q=points[(i+1)%points.length];return s+p[0]*q[1]-q[0]*p[1]},0);if(Math.abs(area)<.01)throw Error('Empty parcel');}
 return {kind,geometry:polygon?{type:'Polygon',coordinates:[[...points,points[0]]]}:{type:'LineString',coordinates:points},pixelPoints:pixels.map(p=>p.slice()),status:'draft-trace-of-1936-raster-not-independently-registered',sourceId:'parcel1936Warper'};
}

// Draft recovery is tied to source pixels, not imported metre geometry or approval claims.
export function restoreDraft(data,sha,width,height,bounds){
 const equal=(a,b)=>Array.isArray(a)&&a.length===b.length&&a.every((n,i)=>n===b[i]);
 if(!data||data.schema!=='wild-historical-trace-draft-v1'||data.sourceId!=='parcel1936Warper'||!(/^[0-9a-f]{64}$/i.test(sha))||data.sourceRasterSha256!==sha||!equal(data.dimensions,[width,height])||!equal(data.bounds,bounds)||data.historicalRegistrationIndependentlyVerified!==false)throw Error('Draft source or coordinate frame mismatch');
 if(!Array.isArray(data.features)||data.features.length>500||data.features.reduce((n,f)=>n+(Array.isArray(f?.pixelPoints)?f.pixelPoints.length:0),0)>50000)throw Error('Invalid or oversized draft');
 return data.features.map(f=>draftFeature(f?.kind,f?.pixelPoints,width,height,bounds));
}
// Reports error against independent measured checkpoints; never fits or approves registration.
export function registrationResiduals(checks,width,height,bounds){
 if(!Array.isArray(checks)||checks.length<3||checks.length>100)throw Error('At least three independent check points required');
 const ids=new Set();const rows=checks.map(c=>{
 if(!c||typeof c.id!=='string'||!c.id.trim()||ids.has(c.id)||typeof c.source!=='string'||!c.source.trim()||!Array.isArray(c.pixel)||c.pixel.length!==2||!Array.isArray(c.referenceLocal)||c.referenceLocal.length!==2||!c.referenceLocal.every(Number.isFinite))throw Error('Invalid independent check point');
 ids.add(c.id);const local=pixelToLocal(c.pixel[0],c.pixel[1],width,height,bounds),dx=local[0]-c.referenceLocal[0],dz=local[1]-c.referenceLocal[1];return {id:c.id,source:c.source,dx,dz,errorMetres:Math.hypot(dx,dz)};
 });
 const [a,...rest]=checks.map(c=>c.referenceLocal);if(!rest.some((b,i)=>rest.slice(i+1).some(c=>Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]))>1)))throw Error('Check points must span a two-dimensional area');
 return {count:rows.length,rmseMetres:Math.sqrt(rows.reduce((s,p)=>s+p.errorMetres**2,0)/rows.length),maxErrorMetres:Math.max(...rows.map(p=>p.errorMetres)),rows,status:'diagnostic-only; no registration approval'};
}
