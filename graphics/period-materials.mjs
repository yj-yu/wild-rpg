// Original procedural PBR surface approximation; no external image assets.
// Model-space meters keep material scale consistent across instanced parts and moving vehicles.
const profiles={
 "period-brick":{kind:"brick",scale:1,relief:.0045}, "cream-plaster":{kind:"plaster",scale:1.7},
 "cream-trim":{kind:"plaster",scale:1.4},stone:{kind:"stone",scale:.85},
 marble:{kind:"stone",scale:1.8},"marble-shadow":{kind:"stone",scale:1.8},
 wood:{kind:"wood",scale:1.2},roof:{kind:"roof",scale:.8},
 iron:{kind:"metal",scale:.7},bronze:{kind:"metal",scale:.6}, "woven-cloth":{kind:"cloth",scale:.064,relief:.00045}
};
const cache=new WeakMap();
const reliefByKind={brick:.0045,plaster:.0015,stone:.003,wood:.0012,roof:.0028,metal:.00035,cloth:.00045};
const noise=(x,y)=>{let n=Math.imul(x+173,374761393)+Math.imul(y+29,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function surfacePixels(kind,N=128){
 if(!["brick","plaster","stone","wood","roof","metal","cloth"].includes(kind)||!Number.isInteger(N)||N<32||N>256||N%16)throw Error("Invalid period surface");
 const data=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N,v=y/N,f=noise(x,y)-.5,coarse=noise(Math.floor(x/8),Math.floor(y/8))-.5;
  let r=1,g=1,b=1;
  if(kind==="brick"){
   const row=Math.floor(v*14),uu=u*4+(row%2)*.5,col=Math.floor(uu)%4;
   const a=uu-Math.floor(uu),c=v*14-row,joint=Math.min(a,1-a)<.023||Math.min(c,1-c)<.068;
   const tone=noise(col,row)-.5;
   if(joint){r=1.24+f*.08;g=1.39+f*.08;b=1.47+f*.08;}
   else{r=.94+tone*.27+f*.13;g=.89+tone*.22+f*.12;b=.86+tone*.20+f*.11;}
  }else if(kind==="wood"){
   const grain=Math.sin(2*Math.PI*(u*14+.18*Math.sin(v*Math.PI*4)+.10*Math.sin(v*Math.PI*10)));
   r=.92+.13*grain+.13*f;g=.89+.11*grain+.10*f;b=.83+.12*grain+.09*f;
  }else if(kind==="roof"){
   const rib=.5+.5*Math.cos(u*Math.PI*16),joint=Math.min((v*4)%1,1-(v*4)%1);
   r=g=b=.79+.18*rib+.10*f-(joint<.055?.17:0);
  }else if(kind==="stone"){r=.94+.17*f+.13*coarse;g=r*.985;b=r*.96;}
  else if(kind==="metal"){r=g=b=.95+.08*f+.08*coarse;}
  else if(kind==="cloth"){const warp=Math.sin(u*Math.PI*64),weft=Math.sin(v*Math.PI*64);r=g=b=.91+.09*warp*weft+.05*f;}
  else{r=.94+.11*f+.12*coarse;g=r*.99;b=r*.97;}
  const i=(y*N+x)*4;data[i]=Math.round(clamp(r/1.5,0,1)*255);data[i+1]=Math.round(clamp(g/1.5,0,1)*255);data[i+2]=Math.round(clamp(b/1.5,0,1)*255);data[i+3]=255;
 }return data;
}
// Height is separate from albedo so dark pigment does not automatically become a dent.
export function surfaceReliefPixels(kind,N=128){
 const colors=surfacePixels(kind,N); // validate kind and resolution
 const out=new Uint8Array(N*N),smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N,v=y/N,f=noise(x,y)-.5;
  let h=.5;
  if(kind==="brick"){const row=Math.floor(v*14),a=(u*4+(row%2)*.5)%1,c=(v*14)%1;const face=smooth(.020,.050,Math.min(a,1-a))*smooth(.055,.115,Math.min(c,1-c));h=.22+.66*face+f*.07;}
  else if(kind==="wood"){h=.52+.12*Math.sin(2*Math.PI*(u*14+.18*Math.sin(v*Math.PI*4)+.10*Math.sin(v*Math.PI*10)))+f*.07;}
  else if(kind==="roof"){h=.25+.55*(.5+.5*Math.cos(u*Math.PI*16))+f*.04;}
  else if(kind==="stone"){h=.52+.16*Math.sin(u*Math.PI*12)*Math.sin(v*Math.PI*8)+f*.12;}
  else if(kind==="metal"){h=.5+f*.045;}
  else if(kind==="cloth"){const warp=Math.sin(u*Math.PI*64),weft=Math.sin(v*Math.PI*64);h=.50+.22*warp*weft+.06*f;}
  else{h=.5+.1*Math.sin(u*Math.PI*18)*Math.sin(v*Math.PI*12)+f*.10;}
  out[y*N+x]=Math.round(clamp(h,0,1)*255);
 }return out;
}
function texture(T,kind){
 let library=cache.get(T);if(!library){library=new Map();cache.set(T,library);}
 if(!library.has(kind)){const n=256,pixels=surfacePixels(kind,n),height=surfaceReliefPixels(kind,n);for(let i=0;i<height.length;i++)pixels[4*i+3]=height[i];const t=new T.DataTexture(pixels,n,n,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;library.set(kind,t);}
 return library.get(kind);
}
export function applyPeriodSurface(T,material,name){
 const p=profiles[name];if(!p||material.userData.periodSurface)return false;
 const map=texture(T,p.kind);
 material.userData.periodSurface={kind:p.kind,scale:p.scale,relief:p.relief??reliefByKind[p.kind]};
 const previous=material.onBeforeCompile;
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  shader.uniforms.wildSurface={value:map};shader.uniforms.wildScale={value:p.scale};shader.uniforms.wildRelief={value:p.relief??reliefByKind[p.kind]};
  shader.vertexShader="varying vec3 vWildWorld;\n"+shader.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
   vec4 wildPosition=vec4(transformed,1.0);
   #ifdef USE_INSTANCING
    wildPosition=instanceMatrix*wildPosition;
   #endif
   vWildWorld=wildPosition.xyz;`);
  shader.fragmentShader="varying vec3 vWildWorld; uniform sampler2D wildSurface; uniform float wildScale; uniform float wildRelief;\n"+shader.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
   vec3 wildNormal=abs(normalize(cross(dFdx(vWildWorld),dFdy(vWildWorld))));
   vec3 wildWeight=pow(max(wildNormal,vec3(0.0001)),vec3(5.0));wildWeight/=dot(wildWeight,vec3(1.0));
   vec3 wildP=vWildWorld/wildScale;
   vec4 wildSample=texture2D(wildSurface,wildP.zy)*wildWeight.x+
                  texture2D(wildSurface,wildP.xz)*wildWeight.y+
                  texture2D(wildSurface,wildP.xy)*wildWeight.z;
   // Low-frequency model-space weathering breaks the identical one-meter repeat without another texture.
   float wildWeather=0.97+0.035*sin(wildP.x*1.37+wildP.z*0.81)*sin(wildP.y*1.19+wildP.z*0.63);
   diffuseColor.rgb*=wildSample.rgb*1.5*wildWeather;
   float wildHeight=wildSample.a*wildRelief;`)
   .replace("#include <roughnessmap_fragment>",`#include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+(0.5-wildSample.a)*0.13,0.12,1.0);`)
   .replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
   vec3 wildDx=dFdx(-vViewPosition),wildDy=dFdy(-vViewPosition);
   vec3 wildR1=cross(wildDy,normal),wildR2=cross(normal,wildDx);
   float wildDet=dot(wildDx,wildR1)*faceDirection;
   vec3 wildGrad=sign(wildDet)*(dFdx(wildHeight)*wildR1+dFdy(wildHeight)*wildR2);
   vec3 wildPerturbed=abs(wildDet)*normal-wildGrad;
   if(dot(wildPerturbed,wildPerturbed)>1e-18)normal=normalize(wildPerturbed);`)
   .replace("#include <aomap_fragment>",`#include <aomap_fragment>
   // Relief-derived approximate micro-occlusion: ambient diffuse only, not direct light.
   reflectedLight.indirectDiffuse*=mix(0.86,1.0,smoothstep(0.15,0.80,wildSample.a));`);
 };
 material.customProgramCacheKey=()=> "wild-period-triplanar-relief-v3";
 material.needsUpdate=true;return true;
}
export function installPeriodSurfaces(T,scene){
 let count=0;const mats=new Set();
 scene.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material))return;const name=o.name.split(":").at(-1);
 if(applyPeriodSurface(T,o.material,name)){count++;mats.add(o.material);}});
 return {meshes:count,materials:mats.size};
}
