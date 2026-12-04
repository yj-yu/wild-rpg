// WILD RPG original procedural staging model; historical facts in ../historical-map/evidence.json.
export function buildHwashin({width=22,depth=13,floorHeight=3.6,origin=[0,0,0]}={}){
 if(![width,depth,floorHeight,...origin].every(Number.isFinite)||width<12||depth<8||floorHeight<2.8||origin.length!==3)throw Error("invalid illustrative dimensions");
 const parts=[],[ox,oy,oz]=origin;const add=(id,x,y,z,w,h,d,material)=>parts.push({id,center:[ox+x,oy+y+h/2,oz+z],size:[w,h,d],material});
 const floors=6,H=floors*floorHeight, front=depth/2;
 add("shell",0,0,0,width,H,depth,"cream-plaster");add("base",0,0,0,width+.12,.35,depth+.12,"stone");
 for(let f=0;f<floors;f++){const y=f*floorHeight;add("belt-"+f,0,y+floorHeight-.25,0,width+.25,.18,depth+.25,"cream-trim");
 for(let b=0;b<7;b++){let x=(b-3)*width/8;let w=width/11;
 add(`frame-${f}-${b}`,x,y+.65,front+.055,w+.18,floorHeight-1.35,.13,"cream-trim");
 add(`glass-${f}-${b}`,x,y+.75,front+.14,w,floorHeight-1.55,.05,"dark-glass");
 add(`mullion-${f}-${b}`,x,y+.75,front+.18,.08,floorHeight-1.55,.06,"bronze");
 }
 for(let s of [-1,1])for(let b=0;b<4;b++){let z=(b-1.5)*depth/5;add(`side-${s}-${f}-${b}`,s*(width/2+.04),y+.75,z,.12,floorHeight-1.55,depth/9,"dark-glass");}}
 add("roof-cornice",0,H,0,width+.4,.35,depth+.4,"cream-trim");
 add("roof-parapet-front",0,H+.35,front-.12,width,.8,.24,"cream-plaster");
 add("roof-parapet-back",0,H+.35,-front+.12,width,.8,.24,"cream-plaster");
 for(let s of [-1,1])add(`roof-parapet-side-${s}`,s*(width/2-.12),H+.35,0,.24,.8,depth,"cream-plaster");
 add("entrance",0,.05,front+.23,2.5,2.8,.12,"dark-glass");add("canopy",0,2.9,front+1.0,5.5,.2,2.0,"bronze");add("sign-panel",0,3.15,front+.25,6,.42,.16,"bronze");
 return {id:"hwasin",year:1938,verifiedFloors:floors,dimensionsStatus:"illustrative",parts,sign:{ko:"화신백화점",en:"HWASHIN",status:"illustrative typography"},collision:{center:[ox,oy+H/2,oz],size:[width,H,depth]},notIncluded:["1941 rooftop display"],notes:"Facade bay count, dimensions and trim are illustrative, not observed. Six floors and cream facade are documented."};
}
