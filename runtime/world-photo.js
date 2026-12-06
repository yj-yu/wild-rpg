/* WORLD compatibility: explicit P / photo button only; existing renderer and gallery protocol. */
(()=>{"use strict";const K=window.KRPG;if(!K)return;
K.onBuilt(()=>{const L=I18N.L,btn=K.addButton("etav-photo","📷",L("사진 찍기 (P)","Take photo (P)"),()=>{});btn.id="etav-photo-btn";
 window.EtaversePhoto.install({school:"wild-rpg",place:L("종로 1938","Jongno 1938"),ready:()=>!!K.renderer&&!!K.camera&&!!K.player&&!window.ArmyRollcall?.active,world:()=>{K.player.clearInput?.();return K}});
});})();
