// WILD-specific period street lighting using the original WORLD clock and renderer.
export function installPeriodLights(K,sites){
 const T=K.T,scene=K.scene,fixtures=[],bulbMaterial=new T.MeshStandardMaterial({color:0xe8ce91,emissive:0xffac50,emissiveIntensity:.1,roughness:.55});
 const brass=new T.MeshStandardMaterial({color:0x564432,metalness:.5,roughness:.48}),glass=new T.MeshStandardMaterial({color:0xc2a978,roughness:.38,transparent:true,opacity:.48});
 const mountGeometry=new T.BoxGeometry(.12,.18,.36),shadeGeometry=new T.CylinderGeometry(.17,.28,.13,24),bulbGeometry=new T.SphereGeometry(.10,16,12),caseGeometry=new T.CylinderGeometry(.135,.135,.29,20);
 function lamp(x,y,z){
  const g=new T.Group();g.position.set(x,y,z);scene.add(g);
  const m=new T.Mesh(mountGeometry,brass);m.position.z=.17;g.add(m);
  const shade=new T.Mesh(shadeGeometry,brass);shade.position.y=.1;g.add(shade);
  const bulb=new T.Mesh(bulbGeometry,bulbMaterial);bulb.position.y=-.05;g.add(bulb);
  const casing=new T.Mesh(caseGeometry,glass);casing.position.y=-.06;g.add(casing);
  fixtures.push(g.position.clone().add(new T.Vector3(0,-.2,-.15)));
 }
 for(const [x,z,front] of sites){const y=K.hAt(x,z);for(const side of [-1,1])lamp(x+side*4.8,y+3.35,front-.52);}
 const lights=Array.from({length:2},()=>{const p=new T.PointLight(0xffbb72,0,14,1.8);scene.add(p);return p;});
 let elapsed=1;K.onFrame(dt=>{elapsed+=dt;if(elapsed<.25)return;elapsed=0;
  const h=K.clock?.hour??12,night=K.clock?.night;
  const amount=night?1:Math.max(0,Math.min(1,(h-17)/2.5,(20-h)/.4));
  bulbMaterial.emissiveIntensity=.12+amount*2.0;
  const p=K.player.pos,near=fixtures.map(v=>({v,d:Math.hypot(p.x-v.x,p.z-v.z)})).sort((a,b)=>a.d-b.d);
  lights.forEach((l,i)=>{const f=near[i];l.intensity=f&&f.d<45?amount*18:0;if(f)l.position.copy(f.v);});
 });
 return {fixtures:fixtures.length,activeLightBudget:lights.length};
}
