/* Nonviolent city adapter for the copied player and geography engine. */
(() => {
  "use strict";
  const K=window.KRPG, noop=()=>{};
  K.combat=Object.freeze({down:false,recovering:false,punch:noop});
  K.vehicles=Object.freeze({active:null,transition:null,occupiedAt:()=>false,update:noop,drive:noop,setSpecial:noop});
  const inside=(x,z,p)=>{let v=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const [a,b]=p[i],[c,d]=p[j];if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)v=!v;}return v;};
  K.onBuilt(()=>{
    const base=K.waterAt, water=K.D.a.filter(a=>/^(water|basin|reservoir|swimming_pool)$/.test(a.t)&&a.p.length>=3);
    K.waterAt=(x,z)=>{const v=base(x,z);return v!=null?v:water.some(a=>inside(x,z,a.p))?K.hAt(x,z):null;};
  });
})();
