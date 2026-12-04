(() => {
  "use strict";
  const $=id=>document.getElementById(id),L=I18N.L;
  (async()=>{
    $("loadmsg").textContent=L("실제 지형을 불러오는 중","Loading real terrain");
    const response=await fetch("campus.json");if(!response.ok)throw Error("map "+response.status);
    const data=await response.json();
    if(data.worldType!=="neighborhood"&&data.worldType!=="city")throw Error("Invalid city map");
    const K=KRPG.buildWorld(data,$("view"));
    if(!K.player||K.player.blocked(K.player.pos.x,K.player.pos.z))throw Error("Invalid player spawn");
    $("loading").remove();$("hud").hidden=false;K.start();window.__g=K;
  })().catch(e=>{console.error(e);$("loadmsg").textContent=L("3D 화면을 열 수 없어요. WebGL 지원을 확인해 주세요.","Unable to open 3D. Check WebGL support.")+" ("+e.message+")";});
})();
