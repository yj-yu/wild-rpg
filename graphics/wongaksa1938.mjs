// Original 1938-period approximation. Upper three tiers were restored in 1946.
export function buildWongaksa1938(){
 const parts=[];
 const box=(id,x,y,z,w,h,d,material="marble")=>parts.push({id,center:[x,y+h/2,z],size:[w,h,d],material});
 // Three abutting rectangles form the documented cross-shaped plan.
 const slab=(id,w,y,h,cross,mat="marble")=>{
  if(!cross){box(id,0,y,0,w,h,w,mat);return;}
  const k=w*.60,e=(w-k)/2;
  box(id+"-center",0,y,0,k,h,w,mat);
  for(const s of [-1,1])box(id+"-wing-"+s,s*(k+e)/2,y,0,e,h,k,mat);
 };
 let y=0;
 for(let i=0;i<3;i++){
  const w=4.7-i*.33;slab("base-"+i,w,y,.18,true,"marble-shadow");y+=.18;
  slab("base-body-"+i,w-.24,y,.42,true);y+=.42;
  slab("base-cap-"+i,w,y,.15,true);y+=.15;
 }
 for(let i=1;i<=7;i++){
  const w=i<=3?3.55-(i-1)*.22:2.65-(i-4)*.24,cross=i<=3,h=i<=3?.84:.61;
  slab("tier-"+i+"-body",w*.76,y,h,cross);
  // Shallow pilaster reliefs; original ornament, not a scan or carved iconography.
  for(const s of [-1,1])for(const a of [-.20,.20]){
   box("tier-"+i+"-relief-x-"+s+"-"+a,s*w*.384,y+.10,a*w,.075,h-.20,.075,"marble-shadow");
   box("tier-"+i+"-relief-z-"+s+"-"+a,a*w,y+.10,s*w*.384,.075,h-.20,.075,"marble-shadow");
  }
  y+=h;slab("tier-"+i+"-eave",w,y,.17,cross,"marble-shadow");y+=.17;
  slab("tier-"+i+"-roof",w*.88,y,.11,cross);y+=.11;
 }
 return {id:"wongaksa-1938",parts,standingTiers:7,restoredTiersIn1946:3,baseTiers:3,height:y,dimensionsStatus:"illustrative",sourceIds:["tapgolChronology","wongaksaForm"],excluded:["modern glass enclosure","upper three tiers installed in 1946","unverified detached fragments placement"]};
}
