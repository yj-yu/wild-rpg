// Original seamless surface detail for period architecture; no external image assets.
// World-space texture sampling keeps brick scale constant across instanced parts.
const profiles={
 "period-brick":{kind:"brick",scale:1}, "cream-plaster":{kind:"plaster",scale:1.7},
 "cream-trim":{kind:"plaster",scale:1.4},stone:{kind:"stone",scale:.85},
 marble:{kind:"stone",scale:1.8},"marble-shadow":{kind:"stone",scale:1.8},
 wood:{kind:"wood",scale:1.2},roof:{kind:"roof",scale:.8},
 iron:{kind:"metal",scale:.7},bronze:{kind:"metal",scale:.6}
};
const cache=new WeakMap();
const noise=(x,y)=>{let n=Math.imul(x+173,374761393)+Math.imul(y+29,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function surfacePixels(kind,N=128){
 if(!["brick","plaster","stone","wood","roof","metal"].includes(kind)||!Number.isInteger(N)||N<32||N>256||N%16)throw Error("Invalid period surface");
 const data=new Uint8Array(N*N*4);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){
  const u=x/N,v=y/N,f=noise(x,y)-.5,coarse=noise(Math.floor(x/8),Math.floor(y/8))-.5;
  let r=1,g=1,b=1;
  if(kind==="brick"){
   const row=Math.floor(v*8),uu=u*4+(row%2)*.5,col=Math.floor(uu)%4;
   const a=uu-Math.floor(uu),c=v*8-row,joint=Math.min(a,1-a)<.035||Math.min(c,1-c)<.065;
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
  else{r=.94+.11*f+.12*coarse;g=r*.99;b=r*.97;}
  const i=(y*N+x)*4;data[i]=Math.round(clamp(r/1.5,0,1)*255);data[i+1]=Math.round(clamp(g/1.5,0,1)*255);data[i+2]=Math.round(clamp(b/1.5,0,1)*255);data[i+3]=255;
 }return data;
}
function texture(T,kind){
 let library=cache.get(T);if(!library){library=new Map();cache.set(T,library);}
 if(!library.has(kind)){const t=new T.DataTexture(surfacePixels(kind),128,128,T.RGBAFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;library.set(kind,t);}
 return library.get(kind);
}
export function applyPeriodSurface(T,material,name){
 const p=profiles[name];if(!p||material.userData.periodSurface)return false;
 const map=texture(T,p.kind);
 material.userData.periodSurface={kind:p.kind,scale:p.scale};
 const previous=material.onBeforeCompile;
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  shader.uniforms.wildSurface={value:map};shader.uniforms.wildScale={value:p.scale};
  shader.vertexShader="varying vec3 vWildWorld;\n"+shader.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
   vec4 wildPosition=vec4(transformed,1.0);
   #ifdef USE_INSTANCING
    wildPosition=instanceMatrix*wildPosition;
   #endif
   vWildWorld=(modelMatrix*wildPosition).xyz;`);
  shader.fragmentShader="varying vec3 vWildWorld; uniform sampler2D wildSurface; uniform float wildScale;\n"+shader.fragmentShader.replace("#include <map_fragment>",`#include <map_fragment>
   vec3 wildNormal=abs(normalize(cross(dFdx(vWildWorld),dFdy(vWildWorld))));
   vec3 wildWeight=pow(max(wildNormal,vec3(0.0001)),vec3(5.0));wildWeight/=dot(wildWeight,vec3(1.0));
   vec3 wildP=vWildWorld/wildScale;
   vec3 wildColor=texture2D(wildSurface,wildP.zy).rgb*wildWeight.x+
                  texture2D(wildSurface,wildP.xz).rgb*wildWeight.y+
                  texture2D(wildSurface,wildP.xy).rgb*wildWeight.z;
   diffuseColor.rgb*=wildColor*1.5;`);
 };
 material.customProgramCacheKey=()=> "wild-period-triplanar-v1";
 material.needsUpdate=true;return true;
}
export function installPeriodSurfaces(T,scene){
 let count=0;const mats=new Set();
 scene.traverse(o=>{if(!o.isMesh||!o.material||Array.isArray(o.material))return;const name=o.name.split(":").at(-1);
 if(applyPeriodSurface(T,o.material,name)){count++;mats.add(o.material);}});
 return {meshes:count,materials:mats.size};
}
