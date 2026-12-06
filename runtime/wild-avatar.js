/* WILD 1938 종로 캐릭터 옷차림: 템플릿 공용 캐릭터(campus-avatar.js, campus-style.js)에 그 시대 옷을 입힌다.
   - 공용: 부품식 몸, 얼굴, 머리 모양, 동작, 꾸미기 창, 소품 틀은 그대로 쓴다.
   - 여기서 바꾸는 것: 고를 수 있는 옷(바지저고리, 두루마기, 치마저고리, 양복, 교복, 일복), 갓, 중절모, 도리우찌, 학생모, 클로슈, 수건 머리띠,
     치마와 두루마기 자락(가슴 틀에 붙인 단순한 원뿔), 길에 다니는 사람과 이야기 인물의 모습.
   - 모양과 색은 시대 분위기를 낸 창작이며 특정 사진이나 드라마 의상을 본뜨지 않았다.
   - school.js 다음, campus-style.js 앞에 읽혀야 한다. */
(()=>{"use strict";
const S=window.SCHOOL;if(!S)return;
const IVORY="#eee9dc",WHITE="#f4f2ec",INK="#1c1b1d";
const P=(id,body,o,label,colors,style)=>({id,body,head:body+"-"+o.h+"-head",top:body+"-"+o.t+"-top",legs:body+"-"+o.l+"-legs",feet:body+"-"+o.f+"-feet",label,colors,style});
const HANBOK_M={h:"suit",t:"suit",l:"suit",f:"suit"},SUIT={h:"suit",t:"suit",l:"suit",f:"suit"},WORK={h:"farmer",t:"farmer",l:"farmer",f:"farmer"},PORTER={h:"adventurer",t:"adventurer",l:"adventurer",f:"adventurer"};
const HANBOK_F={h:"formal",t:"suit",l:"casual",f:"formal"},NEWWOMAN={h:"formal",t:"formal",l:"formal",f:"formal"}; // 저고리는 긴소매 윗도리, 치마 밑은 가는 바지
S.avatar={
 key:"etaverse.wild-rpg.v3.avatar",varsity:false,replacePresets:true,start:"wild-hanbok",
 outfits:["suit","farmer","adventurer","formal","medieval"],
 everyday:["suit","farmer","adventurer","formal"],
 presets:[
  P("wild-hanbok","m",HANBOK_M,["바지저고리와 두루마기","Hanbok and durumagi"],{top:IVORY,bottom:WHITE,shoes:WHITE},["durumagi","gat"]),
  P("wild-modern","m",SUIT,["양복과 중절모","Suit and fedora"],{top:"#2b2a2e",bottom:"#2b2a2e",shoes:"#1d1d1d"},["fedora"]),
  P("wild-student","m",SUIT,["학생복","Student uniform"],{top:"#17181c",bottom:"#17181c",shoes:"#1d1d1d"},["studentcap"]),
  P("wild-worker","m",PORTER,["일꾼 차림","Laborer"],{top:"#d9d1bd",bottom:"#6b6253",shoes:"#4a3b2c"},["headband"]),
  P("wild-hanbok-f","f",HANBOK_F,["치마저고리","Jeogori and chima"],{top:"#f3efe3",bottom:"#2e3a63",shoes:WHITE},["chima-indigo","goreum"]),
  P("wild-newwoman","f",NEWWOMAN,["신여성 차림","Modern girl"],{top:"#5b3a46",bottom:"#5b3a46",shoes:"#2a2222"},["cloche"])
 ],
 swatch:{top:[IVORY,WHITE,"#d9d1bd","#b9c4cc","#2b2a2e","#17181c","#5b3a46","#7a6a55"],bottom:[WHITE,"#d8d2c4","#6b6253","#2b2a2e","#3c4253","#5d5a52","#17181c","#7a6a55"],shoes:[WHITE,"#1d1d1d","#4a3b2c","#6b4426","#2a2222"]},
 crowd:{hats:[],back:[],outer:[],glassRate:14,faces:[1,1,2,2,3,4,9,10,11,12],hair:["#1d1b1a","#1d1b1a","#1d1b1a","#1d1b1a","#2b211c"],skin:["#f1c9a5","#e0b48d","#cead87","#e8bd98"]},
 // 1938년 종로 길: 한복이 가장 많고 양복, 교복, 일꾼, 신여성이 섞인다
 seed(raw,h){const r=k=>(h>>>k)&255,m=raw.body==="m";
  const set=(o,b,colors,style)=>{raw.head=b+"-"+o.h+"-head";raw.top=b+"-"+o.t+"-top";raw.legs=b+"-"+o.l+"-legs";raw.feet=b+"-"+o.f+"-feet";raw.colors={...raw.colors,...colors};raw.style=style;raw.hair=null;};
  if(m){const k=r(4)%20;
   if(k<9)set(HANBOK_M,"m",{top:[IVORY,WHITE,"#d8d2c4"][r(9)%3],bottom:WHITE,shoes:WHITE},[r(11)%3?"durumagi":"durumagi-gray",["gat","gat","none","headband"][r(13)%4]].filter(x=>x!=="none"));
   else if(k<14)set(SUIT,"m",{top:["#2b2a2e","#3c4253","#5d5a52","#4a3f35"][r(9)%4],bottom:["#2b2a2e","#3c4253","#5d5a52"][r(10)%3],shoes:"#1d1d1d"},[["fedora","fedora","newsboy"][r(12)%3]]);
   else if(k<17)set(WORK,"m",{top:"#d9d1bd",bottom:"#6b6253",shoes:"#4a3b2c"},["headband"]);
   else set(SUIT,"m",{top:"#17181c",bottom:"#17181c",shoes:"#1d1d1d"},["studentcap"]);
  }else{const k=r(4)%10;
   if(k<7){const j=r(11)%4;set(HANBOK_F,"f",{top:["#f3efe3","#f6e7a8","#e9d6e4","#d5e6e0"][r(9)%4],bottom:["#2e3a63","#b3383c","#8fbfb0","#f3efe3"][j],shoes:WHITE},[["chima-indigo","chima-red","chima-jade","chima-white"][j],"goreum"]);}
   else set(NEWWOMAN,"f",{top:["#5b3a46","#3c4253","#7a6a55"][r(9)%3],bottom:"#5b3a46",shoes:"#2a2222"},r(12)%2?["cloche"]:[]);
  }
  raw.tie=0;},
 // 이야기 인물과 주먹다짐 상대
 lookFor(rig){const id=rig?.userData?.wildNpc;
  // Original resident cast, reuse licensed modular avatar assets.
  if(id==="resident-tea")return {body:"f",head:"f-formal-head",top:"f-formal-top",legs:"f-formal-legs",feet:"f-formal-feet",face:10,brow:2,colors:{top:"#7d6b79",bottom:"#5b3a46",shoes:"#2a2222",hair:"#1d1b1a",skin:"#e8bd98"},style:["cloche"]};
  if(id==="resident-cloth")return {body:"f",head:"f-formal-head",top:"f-suit-top",legs:"f-casual-legs",feet:"f-formal-feet",face:12,brow:2,colors:{top:"#e9d6c6",bottom:"#2e3a63",shoes:WHITE,hair:"#1d1b1a",skin:"#e0b48d"},style:["chima-indigo","goreum"]};
  if(id==="resident-porter")return {body:"m",head:"m-farmer-head",top:"m-farmer-top",legs:"m-farmer-legs",feet:"m-farmer-feet",face:4,brow:3,colors:{top:"#9a866d",bottom:"#6b6253",shoes:"#4a3b2c",hair:"#1d1b1a",skin:"#cead87"},style:["headband"]};
  if(id==="resident-reader")return {body:"m",head:"m-suit-head",top:"m-suit-top",legs:"m-suit-legs",feet:"m-suit-feet",face:9,brow:1,colors:{top:"#525c61",bottom:"#353c41",shoes:"#1d1d1d",hair:"#1d1b1a",skin:"#e0b48d"},style:["studentcap"]};
  if(id==="resident-usher")return {body:"m",head:"m-suit-head",top:"m-suit-top",legs:"m-suit-legs",feet:"m-suit-feet",face:11,brow:2,colors:{top:"#414952",bottom:"#333a41",shoes:"#1d1d1d",hair:"#1d1b1a",skin:"#f1c9a5"},style:["newsboy"]};
  // Original fictional bookshop cast; existing CC0 modular parts and period wardrobe.
  if(id==="book-teacher")return {body:"f",head:"f-formal-head",top:"f-suit-top",legs:"f-casual-legs",feet:"f-formal-feet",face:9,brow:1,colors:{top:"#f3efe3",bottom:"#2e3a63",shoes:WHITE,hair:"#1d1b1a",skin:"#e0b48d"},style:["chima-indigo","goreum"]};
  if(id==="poster-apprentice")return {body:"m",head:"m-farmer-head",top:"m-farmer-top",legs:"m-farmer-legs",feet:"m-farmer-feet",face:4,brow:1,colors:{top:"#a49377",bottom:"#4b5050",shoes:"#463a30",hair:"#24201c",skin:"#e8bd98"},style:["headband"]};
  if(id==="poster-printer")return {body:"m",head:"m-farmer-head",top:"m-farmer-top",legs:"m-farmer-legs",feet:"m-farmer-feet",face:10,brow:2,colors:{top:"#77796b",bottom:"#45483f",shoes:"#352e25",hair:"#1d1b1a",skin:"#e0b48d"},style:["newsboy"]};
  if(id==="book-merchant")return {body:"m",head:"m-farmer-head",top:"m-farmer-top",legs:"m-farmer-legs",feet:"m-farmer-feet",face:12,brow:3,colors:{top:"#d9d1bd",bottom:"#6b6253",shoes:"#4a3b2c",hair:"#1d1b1a",skin:"#cead87"},style:["headband"]};
  if(id==="duhan")return {body:"m",head:"m-suit-head",top:"m-suit-top",legs:"m-suit-legs",feet:"m-suit-feet",face:3,brow:1,colors:{top:"#2f363c",bottom:"#2b2d31",shoes:"#1d1d1d",hair:"#1d1b1a",skin:"#e0b48d"},style:["fedora"]};
  if(id==="sirasoni")return {body:"m",head:"m-suit-head",top:"m-suit-top",legs:"m-suit-legs",feet:"m-suit-feet",face:12,brow:4,colors:{top:"#6e6049",bottom:"#393b37",shoes:"#3a3226",hair:"#1d1b1a",skin:"#cead87"},style:["newsboy"]};
  if(id==="gumajeok")return {body:"m",head:"m-suit-head",top:"m-suit-top",legs:"m-suit-legs",feet:"m-suit-feet",face:3,brow:3,mouth:7,colors:{top:IVORY,bottom:WHITE,shoes:WHITE,hair:"#1d1b1a",skin:"#b98d66"},style:["durumagi-dark","headband"]};
  if(id==="umigwan-manager")return {body:"m",head:"m-suit-head",top:"m-suit-top",legs:"m-suit-legs",feet:"m-suit-feet",face:11,brow:2,colors:{top:"#4b3a30",bottom:"#2e2926",shoes:"#1d1d1d",hair:"#1d1b1a",skin:"#e8bd98"},style:["newsboy"]};
  if(id==="gukbap-jumo")return {body:"f",head:"f-formal-head",top:"f-suit-top",legs:"f-casual-legs",feet:"f-formal-feet",face:12,brow:2,colors:{top:"#f3efe3",bottom:"#b3383c",shoes:WHITE,hair:"#1d1b1a",skin:"#e8bd98"},style:["chima-red","goreum"]};
  if(id==="gukbap-patron")return {body:"m",head:"m-suit-head",top:"m-suit-top",legs:"m-suit-legs",feet:"m-suit-feet",face:4,brow:2,colors:{top:IVORY,bottom:WHITE,shoes:WHITE,hair:"#1d1b1a",skin:"#e0b48d"},style:["durumagi","gat"]};
  if(id==="hwashin-merchant")return {body:"m",head:"m-suit-head",top:"m-suit-top",legs:"m-suit-legs",feet:"m-suit-feet",face:9,brow:1,colors:{top:"#2b313d",bottom:"#242730",shoes:"#1d1d1d",hair:"#1d1b1a",skin:"#f1c9a5"},style:["fedora"]};
  if(id==="hwashin-lady")return {body:"f",head:"f-formal-head",top:"f-formal-top",legs:"f-formal-legs",feet:"f-formal-feet",face:10,brow:1,colors:{top:"#663847",bottom:"#5b3a46",shoes:"#2a2222",hair:"#1d1b1a",skin:"#f1c9a5"},style:["cloche"]};
  if(typeof id==="string"&&id.startsWith("brawl-thug-")){const n=parseInt(id.slice(11),10)||0;const hats=["fedora","newsboy","headband","newsboy"];const tops=["#5e3d32","#3e5449","#3b4d63","#6a533a"];return {body:"m",head:"m-suit-head",top:"m-suit-top",legs:"m-suit-legs",feet:"m-suit-feet",face:[3,12,10,11][n%4],brow:1+(n%4),mouth:[0,7,1,0][n%4],colors:{top:tops[n%tops.length],bottom:"#2b2a2e",shoes:"#1d1d1d",hair:"#1d1b1a",skin:["#e0b48d","#cead87","#f1c9a5","#d9ad84"][n%4]},style:[hats[n%hats.length]]};}
  let a=rig;while(a&&a.name!=="wild-arena")a=a.parent;if(!a)return null;
  // 주먹다짐 자리의 가상 맞수와 우리 패: fight.mjs가 정한 저고리 색(행동 방식마다 다름)을 양복 윗도리 색으로 그대로 살린다
  const c=rig.userData?.body?.material?.color,hex=c?"#"+c.getHexString():"#2b2a2e",g=parseInt(hex.slice(1),16)%97;
  return {body:"m",head:"m-suit-head",top:"m-suit-top",legs:"m-suit-legs",feet:"m-suit-feet",face:[3,12,10,11][g%4],brow:1+g%5,mouth:[0,7,1][g%3],colors:{top:hex,bottom:g%2?"#2b2a2e":WHITE,shoes:"#1d1d1d",hair:"#1d1b1a",skin:["#e0b48d","#cead87","#f1c9a5"][g%3]},style:[["fedora","newsboy","headband"][g%3]]};}
};
// 치마: 가슴께에서 발목까지 퍼지는 원뿔(몸 틀이 앞뒤로 조금 더 늘어나므로 z를 줄여 둔다)
// 팔이 치마 밖으로 내려오게 위는 좁고 무릎 아래부터 넓게 퍼진다
let skirtGeo=null;
const skirt=c=>(add,T)=>{skirtGeo=skirtGeo||new T.LatheGeometry([[.33,.16],[.3,.4],[.255,.7],[.215,.95],[.17,1.16],[.138,1.3]].map(([r,y])=>new T.Vector2(r,y)),28);const m=add(skirtGeo,c,0,0,0,{side:T.DoubleSide,roughness:.8});m.scale.z=.8;const band=add(new T.CylinderGeometry(.137,.14,.05,28,1,true),"#f7f4ec",0,1.29,0,{side:T.DoubleSide});band.scale.z=.8;};
// 두루마기 아랫자락: 허리에서 무릎 아래까지(윗도리는 외투 껍질로 감싼다)
const coatTail=c=>(add,T)=>{const m=add(new T.CylinderGeometry(.2,.27,.66,24,1,true),c,0,.66,-.005,{side:T.DoubleSide,roughness:.85});m.scale.z=.74;};
S.style={hide:["cap","windbreaker","neon","pinkpad","padding","whitepad","phones","glowband","goggles","helmet","shades"],start:["durumagi","gat"],items:[
 {id:"gat",slot:"hat",icon:"🎩",t:["갓","Gat (horsehair hat)"],cover:true,build(add,T){add(new T.CylinderGeometry(.07,.08,.12,16),INK,0,1.83,-.004,{transparent:true,opacity:.88});add(new T.CylinderGeometry(.25,.25,.006,32),INK,0,1.765,-.004,{transparent:true,opacity:.6,depthWrite:false});add(new T.CylinderGeometry(.115,.12,.03,20),INK,0,1.75,-.004);for(const x of [-1,1]){const s=add(new T.BoxGeometry(.006,.16,.006),INK,x*.105,1.66,.03);s.rotation.z=x*.08;}}},
 {id:"fedora",slot:"hat",icon:"🎩",t:["중절모","Fedora"],cover:true,build(add,T){const cr=add(new T.CylinderGeometry(.1,.118,.12,20),"#3b352f",0,1.8,-.004);cr.scale.z=.95;add(new T.CylinderGeometry(.119,.121,.03,20),"#1c1a18",0,1.757,-.004);const b=add(new T.CylinderGeometry(.21,.21,.01,28),"#3b352f",0,1.745,-.004);b.scale.z=.92;const dent=add(new T.BoxGeometry(.03,.012,.15),"#2d2924",0,1.861,-.004);dent.scale.y=1;}},
 {id:"newsboy",slot:"hat",icon:"🧢",t:["도리우찌 모자","Newsboy cap"],cover:true,build(add,T){const c=add(new T.SphereGeometry(.15,18,10),"#5d5a52",0,1.765,-.01);c.scale.set(1,.42,1.08);const v=add(new T.CylinderGeometry(.1,.1,.012,16,1,false,-Math.PI/2,Math.PI),"#4b4842",0,1.742,.08);v.scale.set(1,1,.9);add(new T.SphereGeometry(.012,8,6),"#4b4842",0,1.83,-.01);}},
 {id:"studentcap",slot:"hat",icon:"🎓",t:["학생모","Student cap"],cover:true,build(add,T){add(new T.CylinderGeometry(.13,.12,.1,20),"#141518",0,1.78,-.004);add(new T.CylinderGeometry(.121,.121,.018,20),"#c9a64a",0,1.745,-.004);const v=add(new T.CylinderGeometry(.1,.1,.012,16,1,false,-Math.PI/2,Math.PI),"#0d0d0f",0,1.735,.088,{roughness:.3});v.scale.set(1,1,.9);v.rotation.x=.2;add(new T.CylinderGeometry(.02,.02,.006,10),"#c9a64a",0,1.79,.124).rotation.x=Math.PI/2;}},
 {id:"cloche",slot:"hat",icon:"👒",t:["클로슈 모자","Cloche hat"],cover:true,build(add,T){const d=add(new T.SphereGeometry(.142,18,12,0,Math.PI*2,0,Math.PI*.56),"#5b3a46",0,1.725,-.004);d.scale.set(1,.98,1.04);add(new T.CylinderGeometry(.15,.18,.03,24,1,true),"#5b3a46",0,1.7,-.004,{side:T.DoubleSide});add(new T.TorusGeometry(.143,.01,6,24),"#2a2222",0,1.735,-.004).rotation.x=Math.PI/2;}},
 {id:"headband",slot:"hat",icon:"🎗️",t:["수건 머리띠","Cloth headband"],build(add,T){add(new T.TorusGeometry(.13,.016,6,24),WHITE,0,1.72,-.004).rotation.x=Math.PI/2;const k=add(new T.SphereGeometry(.026,8,6),WHITE,0,1.72,-.14);k.scale.set(1.3,1,1);for(const x of [-1,1]){const e=add(new T.BoxGeometry(.03,.07,.008),WHITE,x*.022,1.67,-.15);e.rotation.z=x*.3;}}},
 {id:"goreum",slot:"neck",icon:"🎀",t:["옷고름","Goreum ribbon"],build(add,T){for(const [x,l,r] of [[-.01,.16,.18],[.02,.12,-.12]]){const s=add(new T.BoxGeometry(.03,l,.008),"#a5323b",.04+x,1.33-l/2+.05,.145);s.rotation.z=r;}add(new T.SphereGeometry(.018,8,6),"#a5323b",.04,1.375,.148).scale.set(1.4,1,.6);}},
 {id:"chima-indigo",slot:"outer",icon:"👗",t:["남색 치마","Indigo chima"],build:skirt("#2e3a63")},
 {id:"chima-red",slot:"outer",icon:"👗",t:["다홍치마","Crimson chima"],build:skirt("#b3383c")},
 {id:"chima-jade",slot:"outer",icon:"👗",t:["옥색 치마","Jade chima"],build:skirt("#8fbfb0")},
 {id:"chima-white",slot:"outer",icon:"👗",t:["흰 치마","White chima"],build:skirt("#f3efe3")},
 {id:"durumagi",slot:"outer",icon:"🧥",t:["흰 두루마기","White durumagi"],outer:{c:"#f1eee5",t:.012},build:coatTail("#f1eee5")},
 {id:"durumagi-gray",slot:"outer",icon:"🧥",t:["회색 두루마기","Gray durumagi"],outer:{c:"#9aa2a8",t:.012},build:coatTail("#9aa2a8")},
 {id:"durumagi-dark",slot:"outer",icon:"🧥",t:["검은 두루마기","Dark durumagi"],outer:{c:"#3b3a3f",t:.012},build:coatTail("#3b3a3f")}
]};
})();
