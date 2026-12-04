/* Local-only exploration UI. No school-specific gameplay or automatic network rooms. */
(() => {
  "use strict";
  const K=window.KRPG,L=I18N.L,$=id=>document.getElementById(id),S=window.SCHOOL;
  let destination=null, places=[];
  const txt=(id,s)=>{$(id).textContent=s;};
  const name=p=>L(p.name.ko,p.name.en);
  K.toast=s=>{const e=document.createElement("div");e.className="toast";e.textContent=s;$("toasts").append(e);setTimeout(()=>e.remove(),3500);};
  K.addButton=(id,icon,label,fn)=>{const b=document.createElement("button");b.type="button";b.textContent=icon;b.title=label;b.setAttribute("aria-label",label);b.onclick=fn;$("menu").append(b);return b;};
  function drawPlaces(){
    const q=$("place-search").value.toLocaleLowerCase(),list=$("place-list");list.replaceChildren();
    for(const p of places){if(![p.name.ko,p.name.en].join(" ").toLocaleLowerCase().includes(q))continue;
      const b=document.createElement("button"),t=document.createElement("span"),s=document.createElement("small");
      t.textContent=name(p);s.textContent=p.coordinates?L("목적지 표시","Mark destination"):L("위치 확인 중","Location unverified");b.disabled=!p.coordinates;b.append(t,s);
      b.onclick=()=>{destination=p;$("b-clear").hidden=false;$("places").close();K.player.clearInput();};list.append(b);
    }
  }
  function nearCard(){
    if(!$("card").hidden){$("card").hidden=true;return;}
    const P=K.player;
    const near=K.buildingsNear(P.pos.x,P.pos.z,12).filter(b=>b.b.n||b.b.en).map(b=>[K.distToBuilding(b,P.pos.x,P.pos.z),b]).sort((a,b)=>a[0]-b[0])[0];
    if(!near||near[0]>10){K.toast(L("가까운 건물 정보가 없어요.","No named building nearby."));return;}
    const b=near[1].b,card=$("card");card.replaceChildren();
    const h=document.createElement("strong");h.textContent=L(b.n||b.en,b.en||b.n);const p=document.createElement("p");
    p.textContent=L("표현 높이 ","Rendered height ")+b.h+"m ("+(b.hs==="default"?L("추정","estimated"):L("OSM 자료 기반","OSM-based"))+")";
    const close=document.createElement("button");close.textContent=L("닫기","Close");close.onclick=()=>card.hidden=true;card.append(h,p,close);card.hidden=false;
  }
  function mini(){
    const cv=$("mini"),g=cv.getContext("2d"),P=K.player,x=P.pos.x,z=P.pos.z,w=cv.width,h=cv.height,scale=.44;
    g.fillStyle="#f2f5ed";g.fillRect(0,0,w,h);const xy=p=>[(p[0]-x)*scale+w/2,(p[1]-z)*scale+h/2];
    for(const r of K.D.r){if(r.tu||r.p.length<2)continue;const a=r.p[0];if(Math.abs(a[0]-x)>500||Math.abs(a[1]-z)>500)continue;g.strokeStyle=r.t==="waterway"?"#8ab5cf":"#d0d1cb";g.lineWidth=/primary|secondary|tertiary/.test(r.t)?3:1;g.beginPath();r.p.forEach((p,i)=>{const [u,v]=xy(p);i?g.lineTo(u,v):g.moveTo(u,v)});g.stroke();}
    g.fillStyle="#9eaaa8";for(const B of K.buildingsNear(x,z,200)){g.beginPath();B.p.forEach((p,i)=>{const [u,v]=xy(p);i?g.lineTo(u,v):g.moveTo(u,v)});g.closePath();g.fill();}
    if(destination){const [u,v]=xy(destination.local);g.fillStyle="#e29c35";g.beginPath();g.arc(Math.max(6,Math.min(w-6,u)),Math.max(6,Math.min(h-6,v)),5,0,Math.PI*2);g.fill();}
    g.save();g.translate(w/2,h/2);g.rotate(-P.yaw+Math.PI);g.fillStyle="#235d70";g.beginPath();g.moveTo(0,-8);g.lineTo(-5,5);g.lineTo(5,5);g.fill();g.restore();
  }
  K.onBuilt(()=>{
    const P=K.player;
    document.title=L(S.full[0],S.full[1])+" RPG";txt("world-name",L(S.full[0],S.full[1]));
    txt("quality-note",L("실제 지도 및 고도 / 건물 높이 대부분 추정","Real map and terrain / mostly estimated building heights"));
    txt("b-places",L("장소","Places"));txt("b-clear",L("목적지 해제","Clear target"));$("b-clear").onclick=()=>{destination=null;$("b-clear").hidden=true;};txt("b-lang",I18N.lang==="en"?"한국어":"English");txt("b-hub",L("세계 허브","World hub"));txt("places-title",L("동네 탐험","Explore the neighborhood"));txt("places-close",L("닫기","Close"));txt("b-jump",L("점프","Jump"));
    $("place-search").placeholder=L("장소 검색","Search places");$("b-lang").onclick=()=>{const u=new URL(location.href);u.searchParams.set("lang",I18N.lang==="en"?"ko":"en");location.href=u.href;};
    $("b-places").onclick=()=>{P.clearInput();drawPlaces();$("places").showModal();};$("places-close").onclick=()=>$("places").close();$("place-search").oninput=drawPlaces;
    $("b-punch").hidden=true;const touch=K.mobile||matchMedia("(pointer:coarse)").matches;
    if(touch){$("b-jump").hidden=false;$("b-jump").onclick=()=>P.cityJump();$("stick").setAttribute("aria-label",L("이동 조이스틱","Movement joystick"));$("b-act").textContent=L("정보","Info");}
    $("places").addEventListener("close",()=>P.clearInput());
    K.on("act",nearCard);K.on("close",()=>{$("card").hidden=true;});
    fetch("places.json").then(r=>{if(!r.ok)throw Error("places "+r.status);return r.json()}).then(j=>{places=j.places;drawPlaces();K.cityPlacesReady=true;}).catch(e=>{console.error(e);});
    let t=0;K.onFrame(dt=>{K.humanGait?.(P.mesh,P.gaitPhase||0,P.run,P.jumping,P.gaitAmount||0);if((t+=dt)<.25)return;t=0;mini();txt("position",L("표고 ","Elevation ")+(P.pos.y+K.BASE).toFixed(1)+" m");txt("hint",destination?name(destination)+" / "+L("직선거리 ","Straight-line ")+Math.round(Math.hypot(destination.local[0]-P.pos.x,destination.local[1]-P.pos.z))+" m":touch?L("조이스틱 이동 / 화면 드래그 회전 / 점프","Joystick move / drag view / jump"):L("WASD 이동 / Shift 달리기 / Space 점프 / E 정보","WASD move / Shift run / Space jump / E info"));});
  });
})();
