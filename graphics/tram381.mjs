// Original illustrative prewar streetcar geometry; source facts: historical-map/evidence.json.
export function buildTram381(){
  const parts=[];const box=(id,x,y,z,w,h,d,material)=>parts.push({id,center:[x,y,z],size:[w,h,d],material});
  const cylinder=(id,x,y,z,r,len,material,axis="x")=>parts.push({id,shape:"cylinder",center:[x,y,z],size:[r*2,r*2,len],radius:r,length:len,axis,material});
  // The preserved specimen is 13.7 × 2.4 × 3.2 m. Early door count documented, arrangement illustrative.
  const L=13.7,W=2.4;
  box("chassis",0,.62,0,W-.18,.28,L-.4,"iron");
  box("floor",0,.84,0,W-.12,.15,L-.22,"wood");
  box("lower-body",0,1.17,0,W-.08,.56,L-.3,"tram-green");
  for(const side of [-1,1]){
    const x=side*(W/2-.035);
    for(let i=0;i<3;i++){
      const z=(i-1)*4.2;
      box(`door-${side}-${i}`,x,1.82,z,.07,2.03,.94,"tram-green");
      box(`door-glass-${side}-${i}`,x+side*.039,2.10,z,.026,.8,.65,"glass");
      box(`door-split-${side}-${i}`,x+side*.055,2.1,z,.025,.82,.04,"iron");
      box(`step-${side}-${i}`,side*(W/2-.08),.58,z,.24,.13,.83,"iron");
    }
    const bays=[-5.65,-3.15,-2.1,-1.05,1.05,2.1,3.15,5.65];
    for(let i=0;i<bays.length;i++){
      box(`window-frame-${side}-${i}`,x,2.09,bays[i],.075,1.0,.88,"wood");
      box(`window-glass-${side}-${i}`,x+side*.042,2.09,bays[i],.025,.81,.73,"glass");
    }
    box(`sill-${side}`,x,1.52,0,.12,.11,L-.4,"wood");
    box(`roof-rail-${side}`,x,2.72,0,.13,.12,L-.25,"cream");
  }
  for(const end of [-1,1]){
    const z=end*(L/2-.06);
    box(`end-wall-${end}`,0,1.81,z,W-.18,1.79,.12,"tram-green");
    for(const x of [-.66,0,.66])box(`cab-glass-${end}-${x}`,x,2.13,z+end*.073,.53,.84,.027,"glass");
    box(`buffer-${end}`,0,.64,end*(L/2-.06),1.55,.17,.12,"iron");
    cylinder(`headlamp-${end}`,0,1.26,end*(L/2-.07),.18,.14,"lamp","z");
    box(`destination-board-${end}`,0,2.66,z,.88,.23,.13,"cream");
  }
  // Layered roof approximates a rounded profile without reproducing postwar details.
  for(let i=0;i<5;i++)box(`roof-${i}`,0,2.83+i*.075,0,W-i*.28,.10,L-i*.14,"roof");
  for(const z of [-4.35,-3.15,3.15,4.35])for(const side of [-1,1])cylinder(`wheel-${side}-${z}`,side*.77,.34,z,.34,.16,"iron");
  for(const z of [-3.75,3.75])box(`bogie-${z}`,0,.49,z,1.7,.25,1.85,"iron");
  return {id:"tram381-inspired",parts,referenceDimensions:[W,3.2,L],sideDoors:6,verifiedRoute:null,notes:"1930-era inspiration; original illustrative body, roof, wheel spacing, livery and door placement. Preserved dimensions used as envelope; no 1938 route claim."};
}
