"""Copy the pinned WORLD RPG runtime and adapt only the WILD scene.
The blockout is explicitly illustrative, not a georeferenced 1938 map.
"""
import json, hashlib, shutil, sys
from pathlib import Path

ROOT=Path(__file__).resolve().parents[1]
ENGINE=ROOT/"runtime/engine"
PIN="52d08e2b0ff61098bf0bdf4f798d74fed91339fb"
FILES={
"i18n.js":"630270e981e0ab0ae3c70f2412ec53022d081411",
"world.js":"92870d0d8a9141bd150b2c115f3717005cbd7c8a",
"player.js":"21472abe380ff9cd31e35fbc90d19d44f57a149a",
"school-routes.js":"4bbd8a5004c7ca91a72f42489a5711ccca240a6e",
"campus-perf.js":"b6d7b69a05e6c38be0da594e7162865af6fa68cc",
"campus-clock.js":"1db1ba7d2b4781fef0ac0f2b29e4a712b1e15fd2",
"campus-weather.js":"7a0a4a346de729e7ba1f28a2fe65b07bb9556cb0",
"campus-sky.js":"2169f5aa19800ae67401bcab1c56857bc3d6a4fc",
"campus-nature.js":"512b4d3ba0fc122280fcce41f5dc499d62a6fbb4",
"campus-wind.js":"4bbe431adf100413a00bdc46d31e11122bf6460f",
"campus-lamps.js":"c3d8157328a06008e9b219a769a960c3168ef3ce",
"vehicle-pose.js":"0741aa7470ec1513f5ae5356ba19095ef6b72170",
"index.html":"b4079ccfe4769dee2337881e2a5582d9aa694f6d",
"city.css":"d3953c3406b4d5967febbe7d0397af881944c9d0",
"city-runtime.js":"82c87a14dd6c673fce6ab7b382ce018e1c531cd3",
"city-compat.js":"bcce943b7822ffdc4ae9a66c2ea1f4ce08a068dd",
"city-main.js":"b272d7d4252339e0a643db5f7e4c20c5cfa9fef2",
"smoke_city.cjs":"67a0e94cc41f59a551c0aa0f50f58fb012bf4dfc",
}
def blob(p):
    b=p.read_bytes()
    return hashlib.sha1(("blob "+str(len(b))+"\0").encode()+b).hexdigest()
def patch(path,old,new):
    s=path.read_text(encoding="utf-8")
    if s.count(old)!=1: raise ValueError("Template adapter anchor changed: "+path.name+" "+old[:90])
    path.write_text(s.replace(old,new),encoding="utf-8")
def dump(p,obj):
    p.write_text(json.dumps(obj,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def rect(x,z,w,d):
    return [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
def build(out,geo):
    geo=Path(geo)
    geography=json.loads((geo/"geography.json").read_text(encoding="utf-8"))
    p=geography["provenance"]
    if hashlib.sha256((geo/"historical-reference.png").read_bytes()).hexdigest()!=p["historic"]["sha256"]:raise ValueError("Historic map hash mismatch")
    out=Path(out)
    if out.exists():raise FileExistsError(out)
    for name,sha in FILES.items():
        if blob(ENGINE/name)!=sha:raise ValueError("Pinned source blob mismatch: "+name)
    if blob(ROOT/"vendor/three.min.js")!="0c2f4ba351000d47f413873d8bb9c1a2f18cb37a":raise ValueError("Three.js mismatch")
    out.mkdir(parents=True)
    for name in FILES:
        if name!="smoke_city.cjs":shutil.copy2(ENGINE/name,out/name)
    shutil.copy2(ROOT/"vendor/three.min.js",out/"three.min.js")
    shutil.copy2(ROOT/"runtime/wild-content.mjs",out/"wild-content.mjs")
    for name in ("etaverse-photo.js","world-photo.js"):shutil.copy2(ROOT/"runtime"/name,out/name)
    shutil.copy2(ROOT/"runtime/rickshaw.mjs",out/"rickshaw.mjs")
    shutil.copy2(ROOT/"runtime/guild.mjs",out/"guild.mjs")
    shutil.copy2(ROOT/"runtime/story.mjs",out/"story.mjs")
    shutil.copy2(ROOT/"runtime/fight.mjs",out/"fight.mjs")
    shutil.copy2(ROOT/"runtime/npc-life.mjs",out/"npc-life.mjs")
    for name in ("shelter.mjs","wild-music.mjs","wild-pbr.mjs","wild-aaa-hud.mjs","wild-aaa-hud.css","wild-system-menu.mjs","wild-system-menu.css","wild-qa.mjs","wild-save.mjs","wild-interiors.mjs","wild-slapstick.mjs","wild-brawl.mjs","wild-cutscene.mjs"):shutil.copy2(ROOT/"runtime"/name,out/name)
    shutil.copytree(ROOT/"gameplay",out/"gameplay")
    shutil.copy2(geo/"historical-reference.png",out/"historical-reference.png")
    for folder in ("graphics","review","vendor","historical-map"):
        shutil.copytree(ROOT/folder,out/folder)
    legacy=out/"legacy";legacy.mkdir()
    shutil.copy2(ROOT/"runtime/legacy-index.html",legacy/"index.html")
    shutil.copytree(ROOT/"graphics",legacy/"graphics")
    # Original WORLD jump adapter, Chromium 159 touch detection, mobile camera pullback, joystick telemetry, and camera sensitivity.
    patch(out/"player.js","const resetJump = () => { jumpHeight = 0; jumpVelocity = 0; };","const resetJump = () => { jumpHeight = 0; jumpVelocity = 0; };\n    P.cityJump=()=>{if(!P.jumping)jumpVelocity=5.2;};")
    patch(out/"player.js","cam: { yaw: START_YAW + Math.PI, pitch: .3, dist: 14 }","cam: { yaw: START_YAW + Math.PI, pitch: (K.mobile || innerWidth < 760) ? .34 : .3, dist: (K.mobile || innerWidth < 760) ? 16.5 : 14 }")
    patch(out/"player.js",'const touchy = matchMedia("(pointer:coarse)").matches || K.mobile;','const touchy = (navigator.maxTouchPoints > 0) || matchMedia("(pointer:coarse)").matches || K.mobile;')
    patch(out/"player.js",'function resetStick() { sid = null; sv = { x: 0, y: 0 }; knob.style.transform = ""; }','function resetStick() { sid = null; sv = { x: 0, y: 0 }; knob.style.transform = ""; }\n    K.wildStick = () => ({ x: sv.x, y: sv.y });')
    patch(out/"player.js","P.cam.yaw -= dx * .005; P.cam.pitch = Math.max(.05, Math.min(1.35, P.cam.pitch + dy * .004));","const cs = Number.isFinite(K.camSensitivity) ? K.camSensitivity : 1; P.cam.yaw -= dx * .005 * cs; P.cam.pitch = Math.max(.05, Math.min(1.35, P.cam.pitch + dy * .004 * cs));")
    patch(out/"player.js","P.cam.yaw -= (t.clientX - o.x) * .006; P.cam.pitch = Math.max(.05, Math.min(1.35, P.cam.pitch + (t.clientY - o.y) * .004));","const cs = Number.isFinite(K.camSensitivity) ? K.camSensitivity : 1; P.cam.yaw -= (t.clientX - o.x) * .006 * cs; P.cam.pitch = Math.max(.05, Math.min(1.35, P.cam.pitch + (t.clientY - o.y) * .004 * cs));")
    patch(out/"world.js","(top - y0) / 3.8 * ws","(b.fl > 0 ? b.fl : (top - y0) / 3.8) * ws")
    patch(out/"world.js", "      let run = 0;\n", "      if (!b.periodModel) {\n      let run = 0;\n")
    patch(out/"world.js", "      let cx = 0, cz = 0;", "      } // custom visual only; retain collision registry\n      let cx = 0, cz = 0;")
    # Match WORLD's terrain triangle interpolation; omit unsupported synthetic ridges.
    patch(out/"world.js","HV[k] * (1 - fu) * (1 - fv) + HV[k + 1] * fu * (1 - fv) + HV[k + GN] * (1 - fu) * fv + HV[k + GN + 1] * fu * fv - BASE","(fu+fv<=1?HV[k]+(HV[k+1]-HV[k])*fu+(HV[k+GN]-HV[k])*fv:HV[k+GN+1]+(HV[k+GN]-HV[k+GN+1])*(1-fu)+(HV[k+1]-HV[k+GN+1])*(1-fv))-BASE")
    patch(out/"campus-nature.js","let mtn = null;\\n    {".replace("\\n","\n"),"let mtn = null;\\n    if (!K.D.realTerrain) {".replace("\\n","\n"))
    # Nonplayable regional mesh replaces the flat plane; core collision and source scale retained.
    patch(out/"world.js","scene.add(far);","if (!D.horizon) scene.add(far);")
    # WILD-only illustrative urban vegetation: no generic campus planting outside the park.
    patch(out/"world.js","let n = Math.round(N * zA[zi] / tot);","let n = D.historicalPreview ? Math.min(45, Math.floor(zA[zi]/24)) : Math.round(N * zA[zi] / tot);")
    patch(out/"world.js","if (pip(x, z, a.p) && !K.buildingAt(x, z)) { pts.push","if (pip(x, z, a.p) && !K.buildingAt(x, z) && (!D.historicalPreview || pts.every(p => Math.hypot(x-p[0],z-p[1])>=5.5))) { pts.push")
    patch(out/"world.js","d[k] = 160 - 40 * t + sh * 26; d[k + 1] = 174 - 28 * t + sh * 24; d[k + 2] = 128 - 40 * t + sh * 18;","d[k] = (D.historicalPreview ? 161 : 160) - 40 * t + sh * 26; d[k + 1] = (D.historicalPreview ? 148 : 174) - 28 * t + sh * 24; d[k + 2] = (D.historicalPreview ? 127 : 128) - 40 * t + sh * 18;")
    patch(out/"campus-nature.js","const MAXS = LOW ? 450 : HIGH ? 2200 : 1300;","const MAXS = D.historicalPreview ? 0 : LOW ? 450 : HIGH ? 2200 : 1300;")
    patch(out/"campus-nature.js","const nLawn = LOW ? 150 : HIGH ? 700 : 400;","const nLawn = D.historicalPreview ? 0 : LOW ? 150 : HIGH ? 700 : 400;")
    patch(out/"campus-nature.js","const MAXSH = LOW ? 900 : HIGH ? 4200 : 2400;","const MAXSH = D.historicalPreview ? 48 : LOW ? 900 : HIGH ? 4200 : 2400;")
    patch(out/"campus-nature.js","for (const B of K.buildings) {","for (const B of (D.historicalPreview ? [] : K.buildings)) {")
    patch(out/"campus-nature.js","const MAXF = LOW ? 500 : HIGH ? 3200 : 1700;","const MAXF = D.historicalPreview ? 48 : LOW ? 500 : HIGH ? 3200 : 1700;")
    patch(out/"campus-nature.js","(lz === 0 && rnd() < .25 && inCampus(x, z))","(!D.historicalPreview && lz === 0 && rnd() < .25 && inCampus(x, z))")
    patch(out/"campus-nature.js","const lz = landAt(cx, cz); if (lz === 3) continue;","const lz = landAt(cx, cz); if (lz === 3 || (D.historicalPreview && lz === 0)) continue;")
    patch(out/"campus-nature.js","if (landAt(x, z) === 3 || (K.seaAt && sea(x, z))) continue;","if (landAt(x, z) === 3 || (D.historicalPreview && landAt(x,z) === 0) || (K.seaAt && sea(x, z))) continue;")
    # Suppress the modern road centerline pass for the historical blockout.
    patch(out/"world.js","for (const r of D.r) if (/primary|secondary|tertiary/.test(r.t) && !r.tu)","for (const r of D.r) if (!D.historicalPreview && /primary|secondary|tertiary/.test(r.t) && !r.tu)")
    patch(out/"index.html","<strong>WORLD RPG</strong>","<strong>WILD RPG — 종로 1938</strong>")
    patch(out/"index.html","<title>WORLD RPG</title>","<title>WILD RPG — 종로 1938</title>")
    # Shared character kit copied verbatim from yj-yu/univ-rpg-template (runtime/avatar/SOURCE.md); 1938 outfits in runtime/wild-avatar.js.
    for name in ("campus-style.js","campus-avatar.js","avatar-gltf-loader.js"):shutil.copy2(ROOT/"runtime/avatar"/name,out/name)
    # Resident greetings are a generated adapter only. Existing seat and action clips take priority.
    walk='else if(r.speed>.35){clip="walk";rate=Math.min(1.5,Math.max(.7,r.speed/4));}'
    patch(out/"campus-avatar.js",walk,walk+'\n   else if(r.kind==="other"&&host.userData.npcHello)clip="wave";')
    animate='play(r.inst,clip,rate);tick(r.inst,dt);sit(r.inst,seat);'
    patch(out/"campus-avatar.js",animate,'r.inst.walkPace=r.speed;'+animate)
    shutil.copytree(ROOT/"runtime/avatar/avatar-assets",out/"avatar-assets")
    shutil.copy2(ROOT/"runtime/wild-avatar.js",out/"wild-avatar.js")
    patch(out/"index.html",'<link rel="stylesheet" href="city.css">','<link rel="stylesheet" href="city.css"><link rel="stylesheet" href="wild-aaa-hud.css"><link rel="stylesheet" href="wild-system-menu.css">')
    patch(out/"index.html",'<script src="city-main.js"></script>','<script src="wild-avatar.js"></script><script src="campus-style.js"></script><script src="avatar-gltf-loader.js"></script><script src="campus-avatar.js?v='+blob(out/"campus-avatar.js")[:12]+'"></script><script src="vehicle-pose.js"></script><script src="etaverse-photo.js"></script><script src="world-photo.js"></script><script type="module" src="wild-content.mjs"></script>')
    patch(out/"index.html",'<a id="attr" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors (ODbL)</a>','<a id="attr" href="map-provenance.json">서울역사박물관 소장 / Map Warper / © OpenStreetMap contributors (ODbL) / Mapzen DEM</a>')
    patch(out/"city-main.js",'L("실제 지형을 불러오는 중","Loading real terrain")','L("실제 고도와 종로 지도 불러오는 중","Loading Jongno map and real DEM")')
    patch(out/"city-runtime.js",'L("실제 지도 및 고도 / 건물 높이 대부분 추정","Real map and terrain / mostly estimated building heights")','L("1936 지도 / 현대 DEM·도로 참고 / 건물 추정","1936 map / modern DEM and roads / estimated buildings")')
    patch(out/"city-runtime.js",'L("표고 ","Elevation ")','L("현대 DEM 고도 ","Modern DEM elevation ")')
    patch(out/"city-runtime.js",'L("OSM 자료 기반","OSM-based")','L("표현값","illustrative")')
    patch(out/"city-runtime.js",'const touch=K.mobile||matchMedia("(pointer:coarse)").matches;','const touch=K.mobile||(navigator.maxTouchPoints>0)||matchMedia("(pointer:coarse)").matches;')
    # Copied helper accepted an id but never assigned it to the DOM element.
    patch(out/"city-runtime.js",'const b=document.createElement("button");b.type="button";b.textContent=icon;','const b=document.createElement("button");b.id=id;b.type="button";b.textContent=icon;')
    patch(out/"city-runtime.js",'K.on("act",nearCard);','K.on("act",()=>{if(!K.wildTalk?.())nearCard();});')
    patch(out/"city-runtime.js",'p.coordinates?L("목적지 표시","Mark destination"):L("위치 확인 중","Location unverified");b.disabled=!p.coordinates;','p.local?L("참고 위치","Reference location"):L("위치 확인 중","Location unverified");b.disabled=!p.local;')
    from jongno_layout import build_layout
    from terrain_quality import clean_dem
    raw_hm=geography["hm"]
    geography["hm"],quality=clean_dem(raw_hm,p["bounds"])
    data,places,source=build_layout(ROOT,geography)
    data["horizon"]=geography["horizon"]
    dump(out/"raw-dem.json",raw_hm)
    buildings=data["b"]
    dump(out/"campus.json",data)
    dump(out/"places.json",places)
    dump(out/"map-provenance.json",{**p,"historicalRegistrationIndependentlyVerified":False,"landmarks":len(source["landmarks"]),"illustrativeBuildings":len(buildings),"roads":len(data["r"]),"terrainSource":"modern DEM proxy","terrainQuality":quality,"rawDEM":"raw-dem.json","historicalRoadGeometryVerified":False})
    name=["종로 1938","Jongno 1938"]
    school={"id":"etaverse.wild-rpg.v3","short":name,"full":name,"campus":name,"start":data["wildPlacement"]["spawn"],"yaw":1.57,"colors":{"main":"#624f3d"},"worldType":"neighborhood"}
    (out/"school.js").write_text("window.SCHOOL="+json.dumps(school,ensure_ascii=False)+";\n",encoding="utf-8")
    dump(out/"city-build.json",{"source":"yj-yu/world-rpg-template","revision":PIN,"status":"actual-source-historical-preview-unverified","historicalMapRegistered":False,"terrainMeasured":False,"realDem":True,"historicalRaster":True,"modernReferenceRoads":True,"templateBlobs":FILES,"features":{"vehicles":True,"rickshaw":True,"multiplayer":False,"combat":True,"combatScope":"voluntary local arena"}})
    # Actual historical raster on the existing minimap, not a new renderer.
    patch(out/"city-runtime.js",'    for(const r of K.D.r){','    const map=K.wildHistoricMap;if(map?.complete&&K.wildHistoricEnabled!==false){const [a,b,c,d]=K.bounds;g.drawImage(map,(a-x)*scale+w/2,(b-z)*scale+h/2,(c-a)*scale,(d-b)*scale);}else{\\n    for(const r of K.D.r){'.replace("\\n","\n"))
    patch(out/"city-runtime.js",'    if(destination){const [u,v]=xy(destination.local);','    }\\n    if(destination){const [u,v]=xy(destination.local);'.replace("\\n","\n"))
    patch(out/"city-runtime.js",'    const P=K.player;\\n    document.title='.replace("\\n","\n"),'    const P=K.player;\\n    K.addButton("b-history","1936",L("1936년 지도 / 현대 도로 미니맵 전환","Switch 1936 map / modern road minimap"),()=>{K.wildHistoricEnabled=K.wildHistoricEnabled===false;K.toast(K.wildHistoricEnabled?L("1936 지도 (보정 오차 미검증)","1936 map (registration unverified)"):L("현대 도로 참고","Modern road reference"));});\\n    document.title='.replace("\\n","\n"))
    # Active chapter waypoint on existing historical/modern minimap.
    patch(out/"city-runtime.js",'    if(destination){const [u,v]=xy(destination.local);','    const quest=K.wildQuestTarget?.();if(quest){const [u,v]=xy(quest);g.fillStyle="#bd792d";g.beginPath();g.arc(Math.max(6,Math.min(w-6,u)),Math.max(6,Math.min(h-6,v)),5,0,Math.PI*2);g.fill();}\\n    if(destination){const [u,v]=xy(destination.local);'.replace("\\n","\n"))
    # Retain source-level smoke test; adapt only WILD-specific search, decluttered 6-Tab System Menu navigation, and MIME type.
    test=out/"smoke_wild.cjs";shutil.copy2(ENGINE/"smoke_city.cjs",test)
    patch(test,'await page.waitForFunction(()=>window.__g?.cityPlacesReady&&window.__g?.renderer.info.render.calls>0,{},{timeout:90000});','page.setDefaultTimeout(60000);\n await page.waitForFunction(()=>window.__g?.cityPlacesReady&&window.__g?.renderer.info.render.calls>0,{},{timeout:90000});\n if(await page.locator(\'[data-testid="btn-start"]\').isVisible()){await page.locator(\'[data-testid="btn-start"]\').click();await page.locator(\'[data-testid="title-screen"]\').waitFor({state:"hidden",timeout:15000});}\n const clickMenuTool=async(sel,tab)=>{if(!await page.locator(sel).isVisible()){if(!await page.locator("#wild-sysmenu").isVisible()){await page.locator(\'[data-testid="btn-menu"]\').click();await page.locator("#wild-sysmenu").waitFor({state:"visible",timeout:10000});}if(tab)await page.locator(\'[data-sys-tab="\'+tab+\'"]\').click();}await page.locator(sel).click();};\n await page.waitForFunction(()=>window.__GAME_QA__?.getState()?.render?.riggedAvatarCount>0,{},{timeout:30000});\n const qaPbr=await page.evaluate(()=>window.__GAME_QA__?.getState()?.render);assert(qaPbr&&qaPbr.pbrRealistic===true&&qaPbr.celShaded===false&&qaPbr.toneMapping==="ACESFilmic"&&qaPbr.riggedAvatarCount>0,JSON.stringify(qaPbr));')
    patch(test,'await page.locator("#b-places").click();','await clickMenuTool("#b-places","worldmap");')
    patch(test,'await page.locator("#b-clear").click();assert(await page.locator("#b-clear").isHidden());','await clickMenuTool("#b-clear","worldmap");assert(await page.locator("#b-clear").isHidden());if(await page.locator("#wild-sysmenu").isVisible()){await page.locator("#wild-sm-close").click();}')
    patch(test,'".html":"text/html",".js":"text/javascript"','".html":"text/html",".mjs":"text/javascript",".js":"text/javascript"')
    patch(test,'name==="mobile"?"Manggol":"망골"','name==="mobile"?"Umigwan":"우미관"')
    patch(test,'before.b>0&&before.h>100','before.b>=6&&before.h===6561')
    patch(test,'const after=await page.evaluate(()=>window.__g.player.pos.toArray());','const content=await page.evaluate(()=>window.__g.wildContent);assert(content?.characters===3&&content.facadeParts===369&&content.tramParts===92&&content.bosingak?.frontBays===3&&content.bosingak?.sideBays===2&&content.pagoda?.standingTiers===7&&content.pagoda?.batches<=3&&content.danseongsa?.documentedEarlierStoreys===3&&content.danseongsa?.batches<=8&&content.umigwan?.documentedEarlierStoreys===2&&content.umigwan?.batches<=9&&content.tapgolPavilion?.roofSides===8&&content.tapgolPavilion?.stoneCourses===5&&content.tapgolPavilion?.drawBatches<=14&&content.overhead?.segments>0&&content.overhead?.batches<=2,JSON.stringify(content));\n const after=await page.evaluate(()=>window.__g.player.pos.toArray());')
    patch(test,'".json":"application/json"','".json":"application/json",".png":"image/png"')
    patch(test,'const after=await page.evaluate(()=>window.__g.player.pos.toArray());','const geo=await page.evaluate(()=>{const k=window.__g;return {real:k.D.realTerrain,roads:k.D.r.length,range:Math.max(...k.D.hm.v)-Math.min(...k.D.hm.v),history:k.wildHistoricMap?.naturalWidth||0};});assert(geo.real&&geo.roads>=30&&geo.range>.5&&geo.history>0,JSON.stringify(geo));\n const after=await page.evaluate(()=>window.__g.player.pos.toArray());')
    guild_check="""await page.evaluate(()=>{const k=window.__g,p=k.wildGuild.sites.market;k.player.pos.set(p[0],k.hAt(...p),p[1]);k.player.clearInput();});
 await clickMenuTool("#b-guild","quests");
 const ledger=page.locator("#wild-guild");await ledger.waitFor({state:"visible"});
 const buy=ledger.getByRole("button",{name:name==="mobile"?"Buy Cloth 5전":"구매 포목 5전",exact:true});
 await buy.click();await buy.click();
 await ledger.getByRole("button",{name:name==="mobile"?"Accept: Cloth delivery":"수락: 포목 운송",exact:true}).click();
 await ledger.getByRole("button",{name:name==="mobile"?"Close":"닫기",exact:true}).click();
 await page.evaluate(()=>{const k=window.__g,p=k.wildGuild.sites.hq;k.player.pos.set(p[0],k.hAt(...p),p[1]);k.player.clearInput();});
 await clickMenuTool("#b-guild","quests");
 await ledger.getByRole("button",{name:name==="mobile"?"Complete job":"의뢰 완료",exact:true}).click();
 assert(await page.evaluate(()=>{const k=window.__g,s=k.wildGuild.state;return s.completed===1&&s.cash===40&&s.trust===2&&s.stock.cloth===0&&JSON.parse(localStorage.getItem("etaverse.wild-rpg.guild.v1")).completed===1&&k.wildGuild.visual.stalls>0&&k.wildGuild.visual.batches<=4;}));
 await ledger.getByRole("button",{name:name==="mobile"?"Close":"닫기",exact:true}).click();
 """
    patch(test,'await page.screenshot({path:path.join(out,name+".png")});',guild_check+'await page.screenshot({path:path.join(out,name+".png")});')
    atmosphere_check="""const art=await page.evaluate(()=>window.__g.wildAtmosphere);assert(art?.surfaces.meshes>0&&art.lighting.fixtures===4&&art.lighting.activeLightBudget===2,JSON.stringify(art));
 await page.evaluate(()=>{window.__g.clock.setTime(20,0);});
 await page.waitForFunction(()=>window.__g.clock.night);
 await page.screenshot({path:path.join(out,name+"-night.png")});
 await page.evaluate(()=>{window.__g.clock.setTime(12,0);});
 """
    patch(test,'await page.screenshot({path:path.join(out,name+".png")});',atmosphere_check+'await page.screenshot({path:path.join(out,name+".png")});')
    story_check="""await page.evaluate(()=>{const k=window.__g,p=k.wildStory.sites.duhan;k.player.pos.set(p[0],k.hAt(...p),p[1]);k.player.clearInput();});
 await clickMenuTool("#b-story","quests");
 const chronicle=page.locator("#wild-story");
 await chronicle.locator("#role-runner").click();
 assert(await chronicle.locator("#story-close").count()===1,"Chronicle render incomplete after role selection");
 await chronicle.locator("#story-choice-0").click();
 assert(await page.evaluate(()=>{const k=window.__g,s=k.wildStory.state;return s.role==="runner"&&s.chapter===1&&s.xp>=35&&s.stats.agility===2&&JSON.parse(localStorage.getItem("etaverse.wild-rpg.story.v1")).chapter===1;}));
 await chronicle.locator("#story-close").click();
 await page.evaluate(()=>{const k=window.__g,p=k.wildStory.sites.theater;k.player.pos.set(p[0],k.hAt(...p),p[1]);k.player.clearInput();});
 await clickMenuTool("#b-story","quests");
 const staminaBefore=await page.evaluate(()=>window.__g.wildStory.state.stamina);
 await chronicle.locator("#repeat-bout").click();
 assert(await page.evaluate(before=>{const s=window.__g.wildStory.state,stored=JSON.parse(localStorage.getItem("etaverse.wild-rpg.story.v1"));return s.stamina===before-8&&stored.stamina===s.stamina;},staminaBefore),"Bout cost not committed immediately");
 await chronicle.locator("#move-guard").click();await chronicle.locator("#move-feint").click();await chronicle.locator("#move-strike").click();
 assert(await chronicle.locator("#move-guard").isVisible()||await chronicle.locator("#repeat-bout").isVisible());
 await chronicle.locator("#story-close").click();
 assert(!await chronicle.isVisible(),"Chronicle did not close");
 await clickMenuTool("#b-story","quests");
 assert(await chronicle.locator("#repeat-bout").isVisible(),"Abandoned bout remained active");
 await chronicle.locator("#story-close").click();
 await page.evaluate(()=>{const k=window.__g,p=k.wildStory.sites.park;k.player.pos.set(p[0],k.hAt(...p),p[1]);k.player.clearInput();});
 await clickMenuTool("#b-story","quests");
 await chronicle.locator("#event-paper-bout-0").click();
 await chronicle.locator("#paper-tap").click();
 await chronicle.locator("#story-close").click();
 await clickMenuTool("#b-story","quests");
 assert(await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem("etaverse.wild-rpg.story.v1"));return s.paper.round===1&&s.paper.score===1;}),"Paper round not persisted");
 await chronicle.locator("#paper-edge").click();
 await chronicle.locator("#paper-power").click();
 assert(await page.evaluate(()=>{const s=window.__g.wildStory.state;return s.events.includes("paper-bout")&&s.paper===null;}),"Paper reward not recorded");
 await chronicle.locator("#story-close").click();
 console.log(name,"chronicle role, choice, sparring cost, cancellation and paper game passed");
 // Actual dialog controls, with QA staging at the three existing world locations.
 const goBook=async site=>{await page.evaluate(site=>{const k=window.__g,p=k.wildStory.sites[site];k.player.pos.set(p[0],k.hAt(...p),p[1]);k.player.clearInput();},site);await clickMenuTool("#b-story","quests");};
 await goBook("market");assert(await chronicle.locator("#event-book-paper-0").count()===0,"Book route unlocked out of order");await chronicle.locator("#story-close").click();
 await goBook("theater");assert(await page.evaluate(()=>{const k=window.__g,a=k.wildStory.bookActors.teacher,m=k.scene.getObjectByName("wild-book-teacher");return a.site==="theater"&&a.visible&&m?.visible&&m.userData.wildNpc==="book-teacher"&&Math.hypot(k.player.pos.x-a.position[0],k.player.pos.z-a.position[2])<=4;}),"Teacher rig not present at theater");await chronicle.locator("#event-book-request-1").click();await chronicle.locator("#story-close").click();
 await goBook("market");assert(await page.evaluate(()=>{const a=window.__g.wildStory.bookActors;return !a.teacher.visible&&a.merchant.visible&&a.merchant.site==="market";}),"Book cast stage after request incorrect");await chronicle.locator("#event-book-paper-0").click();assert(await chronicle.locator('#story-cargo[data-kind="paper"]').isVisible(),"Paper cargo dialog label missing");await chronicle.locator("#story-close").click();
 await page.waitForFunction(()=>{const c=window.__g.wildStory.cargo;return c.kind==="paper"&&c.variant==="paper"&&c.visible;});
 await goBook("hq");assert(await page.evaluate(()=>{const k=window.__g,a=k.wildStory.bookActors;return Object.values(a).every(x=>x.visible&&x.site==="hq"&&Math.hypot(k.player.pos.x-x.position[0],k.player.pos.z-x.position[2])<=4);}),"Book cast not assembled at office");await chronicle.locator("#event-book-return-1").click();
 assert(await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem("etaverse.wild-rpg.story.v1"));return ["book-request","book-paper","book-return"].every(id=>s.events.includes(id));}),"Book route save missing");
 assert(await chronicle.locator("#event-book-return-1").count()===0,"Book route reward repeated");await chronicle.locator("#story-close").click();
 console.log(name,"bookshop route UI, prerequisites and save passed");
 await goBook("park");assert(await chronicle.locator("#event-reading-circle-0").count()===0,"Reading circle unlocked early");await chronicle.locator("#story-close").click();
 await goBook("hq");await chronicle.locator("#event-reading-plan-0").click();await chronicle.locator("#story-close").click();
 await goBook("park");assert(await page.evaluate(()=>{const k=window.__g,a=k.wildStory.bookActors.teacher;return a.visible&&a.site==="park"&&Math.hypot(k.player.pos.x-a.position[0],k.player.pos.z-a.position[2])<=4;}),"Reading circle actor missing");
 await chronicle.locator("#event-reading-circle-0").click();
 assert(await page.evaluate(()=>{const k=window.__g,s=JSON.parse(localStorage.getItem("etaverse.wild-rpg.story.v1"));return s.events.includes("reading-plan")&&s.events.includes("reading-circle")&&k.wildStory.bookActors.teacher.site==="hq";}),"Reading circle completion not saved");
 assert(await chronicle.locator("#event-reading-circle-0").count()===0,"Reading circle reward repeated");await chronicle.locator("#story-close").click();
 console.log(name,"reading circle actor, location, choices and save passed");
 await goBook("market");assert(await chronicle.locator("#event-reading-receipt-0").count()===0,"Notebook delivery unlocked early");await chronicle.locator("#story-close").click();
 await goBook("hq");await chronicle.locator("#event-reading-distribute-0").click();assert(await chronicle.locator('#story-cargo[data-kind="notebooks"]').isVisible(),"Notebook cargo dialog label missing");await chronicle.locator("#story-close").click();
 await page.waitForFunction(()=>{const k=window.__g,c=k.wildStory.cargo;return c.kind==="notebooks"&&c.variant==="notebooks"&&c.visible&&c.mode==="foot"&&k.wildQuestTarget().every((v,i)=>v===k.wildStory.sites.market[i]);});
 await page.screenshot({path:path.join(out,name+"-notebook-cargo.png")});
 await goBook("market");assert(await page.evaluate(()=>{const k=window.__g,a=k.wildStory.bookActors.merchant;return a.visible&&a.site==="market"&&Math.hypot(k.player.pos.x-a.position[0],k.player.pos.z-a.position[2])<=4;}),"Notebook recipient missing");
 const deliveryTrust=await page.evaluate(()=>window.__g.wildStory.state.trust);
 await chronicle.locator("#event-reading-receipt-1").click();
 assert(await page.evaluate(()=>{const k=window.__g;return k.wildStory.cargo.kind===null&&!k.wildStory.cargo.visible;}),"Delivered cargo remained visible");
 assert(await page.evaluate(before=>{const k=window.__g,s=JSON.parse(localStorage.getItem("etaverse.wild-rpg.story.v1"));return s.events.includes("reading-distribute")&&s.events.includes("reading-receipt")&&s.trust===Math.min(100,before+4);},deliveryTrust),"Notebook delivery reward not saved");
 assert(await chronicle.locator("#event-reading-receipt-0").count()===0,"Notebook reward repeated");await chronicle.locator("#story-close").click();
 console.log(name,"notebook delivery actor, visible cargo, delivery waypoint, cleanup and save passed");
 await goBook("market");assert(await chronicle.locator("#event-poster-proof-0").count()===0,"Printer proof unlocked early");await chronicle.locator("#story-close").click();
 await goBook("theater");assert(await page.evaluate(()=>{const k=window.__g,a=k.wildStory.printer;return a.visible&&a.site==="theater"&&k.scene.getObjectByName("wild-poster-printer")?.userData.wildNpc==="poster-printer";}),"Printer actor missing");
 await chronicle.locator("#track-printer").click();
 assert(await page.evaluate(()=>{const k=window.__g,a=k.wildStory.printer;const p=k.wildQuestTarget();return k.wildStory.state.trackedRoute==="printer"&&p[0]===a.position[0]&&p[1]===a.position[2];}),"Tracked printer actor target missing");
 await chronicle.locator("#event-posters-0").click();await chronicle.locator("#story-close").click();
 await goBook("market");assert(await page.evaluate(()=>{const k=window.__g,a=k.wildStory.printer;return a.site==="market"&&Math.hypot(k.player.pos.x-a.position[0],k.player.pos.z-a.position[2])<=4;}),"Printer did not relocate");
 await chronicle.locator("#event-poster-proof-0").click();assert(await chronicle.locator('#story-cargo[data-kind="posters"]').isVisible(),"Print proof cargo dialog label missing");await chronicle.locator("#story-close").click();
 await page.waitForFunction(()=>{const k=window.__g,c=k.wildStory.cargo;return c.kind==="posters"&&c.variant==="posters"&&c.visible&&c.mode==="foot"&&k.wildQuestTarget().every((v,i)=>v===k.wildStory.sites.theater[i]);});
 await page.screenshot({path:path.join(out,name+"-poster-cargo.png")});
 await goBook("theater");const printerTrust=await page.evaluate(()=>window.__g.wildStory.state.trust);
 await chronicle.locator("#event-poster-return-1").click();
 assert(await chronicle.locator("#story-cargo").count()===0,"Delivered print proof dialog label remained");
 assert(await page.evaluate(()=>{const c=window.__g.wildStory.cargo;return c.kind===null&&!c.visible;}),"Delivered print proofs remained visible");
 assert(await page.evaluate(before=>{const s=JSON.parse(localStorage.getItem("etaverse.wild-rpg.story.v1"));return s.events.includes("poster-return")&&s.trust===Math.min(100,before+4);},printerTrust),"Printer reward not saved");
 assert(await chronicle.locator("#event-poster-return-1").count()===0,"Printer reward repeated");
 await chronicle.locator("#proof-start").click();await chronicle.locator("#proof-choice-0").click();
 assert(await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem("etaverse.wild-rpg.story.v1"));return s.proof.round===1&&s.proof.score===1;}),"Proof progress not saved");
 await chronicle.locator("#story-close").click();await goBook("theater");
 await chronicle.locator("#proof-choice-1").click();await chronicle.locator("#proof-choice-0").click();
 assert(await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem("etaverse.wild-rpg.story.v1"));return s.events.includes("poster-inspect")&&s.proof===null;}),"Proof reward not saved");
 assert(await chronicle.locator("#proof-start").count()===0,"Proof reward repeated");await chronicle.locator("#story-close").click();
 await goBook("market");
 assert(await page.evaluate(()=>{const k=window.__g,a=k.wildStory.apprentice,p=k.wildQuestTarget();return a.visible&&a.site==="market"&&k.wildStory.printer.site==="market"&&k.scene.getObjectByName("wild-poster-apprentice")?.userData.wildNpc==="poster-apprentice"&&k.wildStory.state.trackedRoute==="printer"&&p[0]===a.position[0]&&p[1]===a.position[2];}),"Apprentice actor or tracked waypoint missing");
 await chronicle.locator("#story-close").click();
 await page.evaluate(()=>{const k=window.__g,p=k.wildStory.sites.market;k.player.pos.set(p[0],k.hAt(p[0],p[1]-4),p[1]-4);k.player.clearInput();});
 await clickMenuTool("#b-story","quests");
 assert(await chronicle.locator("#event-poster-apprentice-1").count()===0,"Apprentice contact allowed from too far");
 await chronicle.locator("#story-close").click();
 await goBook("market");
 await chronicle.locator("#story-close").click();
 await page.screenshot({path:path.join(out,name+"-apprentice-render.png")});
 await clickMenuTool("#b-story","quests");
 await chronicle.locator("#event-poster-apprentice-1").click();
 assert(await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem("etaverse.wild-rpg.story.v1"));return s.events.includes("poster-apprentice")&&s.trackedRoute==="printer"&&!window.__g.wildStory.apprentice.visible&&window.__g.wildStory.cargo.kind==="posters";}),"Apprentice completion not saved");
 assert(await chronicle.locator("#event-poster-apprentice-1").count()===0,"Apprentice reward repeated");
 await chronicle.locator("#story-close").click();
 await page.waitForFunction(()=>{const k=window.__g;return k.wildStory.cargo.visible&&k.wildStory.cargo.variant==="posters";});
 await page.screenshot({path:path.join(out,name+"-edition-cargo.png")});
 await goBook("theater");await chronicle.locator("#event-poster-edition-1").click();
 assert(await page.evaluate(()=>{const k=window.__g,s=JSON.parse(localStorage.getItem("etaverse.wild-rpg.story.v1"));return s.events.includes("poster-edition")&&s.trackedRoute==="printer"&&k.wildStory.cargo.kind==="posters"&&k.wildStory.apprentice.site==="market";}),"New edition delivery not saved or cargo remained");
 assert(await chronicle.locator("#event-poster-edition-1").count()===0,"New edition reward repeated");await chronicle.locator("#story-close").click();
 await goBook("market");assert(await page.evaluate(()=>{const k=window.__g,a=k.wildStory.apprentice;return a.visible&&a.site==="market"&&Math.hypot(k.player.pos.x-a.position[0],k.player.pos.z-a.position[2])<=4&&k.wildStory.cargo.kind==="posters";}),"Distribution recipient or cargo missing");await chronicle.locator("#story-close").click();await page.screenshot({path:path.join(out,name+"-distribution-cargo.png")});await clickMenuTool("#b-story","quests");await chronicle.locator("#event-poster-distribute-1").click();
 assert(await page.evaluate(()=>{const k=window.__g,s=JSON.parse(localStorage.getItem("etaverse.wild-rpg.story.v1"));return s.events.includes("poster-distribute")&&s.trackedRoute===null&&k.wildStory.cargo.kind===null&&!k.wildStory.cargo.visible&&!k.wildStory.apprentice.visible;}),"Market distribution not saved or cargo remained");
 assert(await chronicle.locator("#event-poster-distribute-1").count()===0,"Distribution reward repeated");await chronicle.locator("#story-close").click();
 await page.screenshot({path:path.join(out,name+"-printer-render.png")});
 console.log(name,"cinema printer actor, proof route, tracked apprentice and one-time reward passed");
 const urban=await page.evaluate(()=>window.__g.nature?.counts);
 assert(urban&&urban.street===0&&urban.trees<=45,JSON.stringify(urban));
 console.log(name,"WILD urban vegetation budget",JSON.stringify(urban));
 await goBook("hq");await chronicle.locator("#story-close").click();
 const perf=await page.evaluate(async()=>{const k=window.__g;const ts=[];for(let i=0;i<10;i++)ts.push(await new Promise(requestAnimationFrame));const intervals=ts.slice(1).map((v,i)=>v-ts[i]).sort((a,b)=>a-b);return {medianFrameMs:intervals[4],drawCalls:k.renderer.info.render.calls,triangles:k.renderer.info.render.triangles,geometries:k.renderer.info.memory.geometries,textures:k.renderer.info.memory.textures,position:k.player.pos.toArray(),camera:k.camera.position.toArray()};});
 console.log(name,"office scene render sample",JSON.stringify(perf));
 await page.screenshot({path:path.join(out,name+"-office-render.png")});
 
 """
    patch(test,'await page.screenshot({path:path.join(out,name+".png")});',story_check+'await page.screenshot({path:path.join(out,name+".png")});')
    fight_check="""await page.evaluate(()=>{const k=window.__g,p=k.wildStory.sites.theater;k.player.pos.set(p[0],k.hAt(...p),p[1]);k.player.clearInput();});
 assert(!await page.locator("#wild-fight-controls").isVisible(),"Arena controls leaked into free roam");
 await clickMenuTool("#b-fight","settings");await page.waitForFunction(()=>window.__g.wildFight.active);
 assert(await page.locator("#wild-fight-controls").isVisible(),"Arena controls missing");
 assert(await page.locator("#wild-fight-hud").isVisible());
 await page.waitForFunction(()=>window.__g.wildFight.state?.ready===0);
 assert(await page.locator("#fight-special").isDisabled());
 assert(await page.evaluate(()=>window.__g.wildFight.state.score.round===0));
 const guardOn=()=>page.waitForFunction(()=>window.__g.wildFight.state?.player.guardHeld===true);
 if(name==="desktop"){await page.keyboard.down("g");try{await guardOn();}finally{await page.keyboard.up("g");}}
 else{const b=await page.locator("#fight-guard").boundingBox(),cdp=await page.context().newCDPSession(page);assert(b,"Guard button missing");await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height/2),id:3}]});try{await guardOn();}finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}}
 await page.waitForFunction(()=>{const p=window.__g.wildFight.state?.player;return p&&!p.guardHeld&&!p.guard;});
 if(name==="desktop")await page.keyboard.press("f");else await page.locator("#fight-jab").click();
 await page.waitForFunction(()=>window.__g.wildFight.state.player.stamina<window.__g.wildFight.state.player.maxStamina);
 assert(await page.evaluate(()=>{const f=window.__g.wildFight.state,s=JSON.parse(localStorage.getItem("etaverse.wild-rpg.story.v1"));return s&&s.stamina<f.player.maxStamina&&s.stamina<=f.player.stamina+0.001;}),"Arena action cost not persisted before forfeit");
 assert(await page.evaluate(()=>{const f=window.__g.wildFight.state;return Number.isFinite(f.attackYaw)&&f.actors.some(a=>a.id===f.committedTarget&&a.team===1);}),"Actual attack input did not commit an opposing target and heading");
 await page.locator("#fight-exit").click();assert(await page.evaluate(()=>!window.__g.wildFight.active&&window.__g.wildFight.lastResult==="forfeit"));
 assert(!await page.locator("#wild-fight-controls").isVisible(),"Arena controls remained after forfeit");
 await clickMenuTool("#b-brawl","settings");await page.waitForFunction(()=>window.__g.wildFight.state?.mode==="brawl");
 assert(await page.evaluate(()=>{const a=window.__g.wildFight.state.actors;return a.filter(x=>x.team===0).length===1&&a.filter(x=>x.team===1).length===2;}));
 await page.locator("#fight-exit").click();
 await clickMenuTool("#b-team","settings");await page.waitForFunction(()=>window.__g.wildFight.state?.mode==="team");
 assert(await page.evaluate(()=>{const a=window.__g.wildFight.state.actors;return a.filter(x=>x.team===0).length===3&&a.filter(x=>x.team===1).length===3&&new Set(a.filter(x=>x.team===1).map(x=>x.style)).size===3&&new Set(a.filter(x=>x.team===1).map(x=>x.name)).size===3&&new Set(a.filter(x=>x.team===1).map(x=>x.jacket)).size===3&&a.filter(x=>x.team===1).every(x=>/^[0-9a-f]{6}$/.test(x.jacket));}),"Team rivals must have three distinct original identities, combat styles and rendered body-material colors");
 await page.waitForFunction(()=>window.__g.wildFight.state?.ready===0);
 const prevTarget=await page.evaluate(()=>window.__g.wildFight.state.target);
 if(name==="desktop")await page.keyboard.press("Tab");else await page.locator("#fight-target").click();
 assert(await page.evaluate(old=>{const s=window.__g.wildFight.state;return s.target!==old&&s.actors.some(a=>a.id===s.target&&a.team===1&&a.hp>0);},prevTarget),"Target cycling did not select an opposing actor");
 if(name==="desktop")await page.keyboard.press("f");else await page.locator("#fight-jab").click();
 await page.waitForFunction(()=>window.__g.wildFight.state?.player.stamina<window.__g.wildFight.state?.player.maxStamina);
 await page.locator("#fight-exit").click();
 assert(await page.evaluate(()=>!window.__g.wildFight.active&&!window.__g.combat.down));
 assert(!await page.locator("#wild-fight-controls").isVisible());
 console.log(name,"shared duel, 1v2 and 3v3 controls, target switching and cleanup passed");
 await page.evaluate(()=>{const k=window.__g,p=k.wildGuild.sites.hq;k.player.pos.set(p[0],k.hAt(...p),p[1]);k.player.clearInput();});
 await clickMenuTool("#b-story","quests");await page.locator("#story-rest").click();await page.locator("#story-close").click();
 await clickMenuTool("#b-guild","quests");
 const factionLedger=page.locator("#wild-guild");
 await factionLedger.locator("#guild-recruit").click();await factionLedger.locator("#guild-recruit").click();
 await factionLedger.locator("#guild-train-0").click();
 assert(await page.evaluate(()=>{const g=window.__g.wildGuild;return g.state.crew===3&&g.squad.length===2&&g.squad[0].training===1&&g.state.cash===2;}),"Named crew training or cost not persisted");
 await factionLedger.locator("#guild-campaign-hq").click();
 await page.waitForFunction(()=>window.__g.wildFight.state?.mode==="faction");
 assert(await page.evaluate(()=>{const k=window.__g,a=k.wildFight.state.actors;return k.wildGuild.state.campaign?.site==="hq"&&a.filter(x=>x.team===0&&x.member!==null).length===2&&a.some(x=>x.member===0&&x.maxHP===90);}),"Faction roster did not enter shared combat");
 await page.locator("#fight-exit").click();
 assert(await page.evaluate(()=>{const g=window.__g.wildGuild;return !window.__g.wildFight.active&&g.state.campaign===null&&g.state.cash===2&&g.state.factionWins===0;}),"Faction forfeit granted reward or left active ticket");
 console.log(name,"organization recruitment, training, real squad deployment and campaign cleanup passed");
 await page.evaluate(()=>{const k=window.__g,p=k.wildGuild.sites.hq;k.player.pos.set(p[0],k.hAt(...p),p[1]);k.player.clearInput();});
 await clickMenuTool("#b-guild","quests");
 await factionLedger.locator("#guild-envoy-market").click();
 assert(await page.evaluate(()=>window.__g.wildGuild.envoyTarget==="market"));
 assert(await factionLedger.locator("#guild-envoy-pledge").isDisabled());
 await factionLedger.getByRole("button",{name:/닫기|Close/}).click();
 await page.evaluate(()=>{const k=window.__g,p=k.wildGuild.sites.market;k.player.pos.set(p[0],k.hAt(...p),p[1]);k.player.clearInput();});
 await clickMenuTool("#b-guild","quests");
 await factionLedger.locator("#guild-envoy-pledge").click();
 assert(await page.evaluate(()=>window.__g.wildGuild.envoyTarget==="hq"&&JSON.parse(localStorage.getItem("etaverse.wild-rpg.guild.v1")).envoy.stage==="return"));
 assert(await factionLedger.locator("#guild-envoy-finish").isDisabled());
 await factionLedger.getByRole("button",{name:/닫기|Close/}).click();
 await page.evaluate(()=>{const k=window.__g,p=k.wildGuild.sites.hq;k.player.pos.set(p[0],k.hAt(...p),p[1]);k.player.clearInput();});
 await clickMenuTool("#b-guild","quests");
 await factionLedger.locator("#guild-envoy-finish").click();
 assert(await page.evaluate(()=>{const s=window.__g.wildGuild.state;return s.accords.market&&s.envoy===null&&s.cash===8&&s.influence.market===10;}));
 assert(await factionLedger.locator("#guild-envoy-market").isDisabled());
 await factionLedger.getByRole("button",{name:/닫기|Close/}).click();
 console.log(name,"district envoy visit, negotiation, return and one-time reward passed");
 """
    patch(test,'await page.screenshot({path:path.join(out,name+".png")});',fight_check+'await page.screenshot({path:path.join(out,name+".png")});')
    npc_check="""const npc=await page.evaluate(()=>window.__g.wildNpcLife.actors.find(a=>a.id==="tea"));assert(npc&&npc.points.length>0);
 await page.evaluate(()=>{const k=window.__g,a=k.wildNpcLife.actors.find(a=>a.id==="tea");k.player.pos.set(a.position[0],k.hAt(a.position[0],a.position[2]),a.position[2]);k.player.clearInput();k.clock.setTime(8,0);});
 await page.waitForFunction(()=>window.__g.wildNpcLife.actors.find(a=>a.id==="tea").visible);
 await clickMenuTool("#b-npc-talk","quests");const npcDialog=page.locator("#wild-npc-chat");await npcDialog.waitFor({state:"visible"});
 await npcDialog.locator("#npc-topic-0").click();const morning=await npcDialog.locator("#npc-reply").textContent();
 await page.evaluate(()=>window.__g.clock.setTime(20,0));await npcDialog.locator("#npc-topic-0").click();
 assert(morning!==await npcDialog.locator("#npc-reply").textContent(),"Time-dependent NPC reply did not change");
 assert(await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem("etaverse.wild-rpg.social.v1"));return s.tea.bond===1&&s.tea.visits===1;}),"NPC relationship did not persist or duplicated reward");
 await npcDialog.locator("#npc-follow-later").click();
 assert(await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem("etaverse.wild-rpg.social.v1"));return s.tea.bond===2&&s.tea.choice==="later";}),"NPC follow-up choice was not saved");
 await page.screenshot({path:path.join(out,name+"-resident-followup.png")});
 await npcDialog.locator("#npc-close").click();assert(!await npcDialog.isVisible());
 await page.evaluate(()=>{const k=window.__g;k.clock.setTime(12,0);if(!k.weather)throw Error("weather API unavailable");window.__wildOldWeather=k.weather.kind;k.weather.kind="rain";});
 await page.waitForFunction(()=>window.__g.wildNpcLife.weatherPlan.homeOnly&&window.__g.wildNpcLife.actors.find(a=>a.id==="tea").activity.includes("쉬는"));
 await page.waitForFunction(()=>!window.__g.wildNpcLife.encounter.active&&!window.__g.wildNpcLife.encounter.bundleVisible);
 await page.screenshot({path:path.join(out,name+"-resident-wet-routine.png")});
 await page.evaluate(()=>{const k=window.__g;k.weather.kind=window.__wildOldWeather;});
 await page.waitForFunction(()=>!window.__g.wildNpcLife.weatherPlan.homeOnly);
 console.log(name,"resident wet weather routine passed");
 const visitMarketResident=async id=>{
  await page.evaluate(id=>{const k=window.__g,a=k.wildNpcLife.actors.find(a=>a.id===id);if(!a)throw Error("Missing market resident "+id);k.player.pos.set(a.position[0],k.hAt(a.position[0],a.position[2]),a.position[2]);k.player.clearInput();},id);
  await page.waitForFunction(id=>{const k=window.__g,a=k.wildNpcLife.actors.find(a=>a.id===id);return a.visible&&Math.hypot(k.player.pos.x-a.position[0],k.player.pos.z-a.position[2])<2;},id);
  await clickMenuTool("#b-npc-talk","quests");await npcDialog.waitFor({state:"visible"});
  assert((await npcDialog.locator("h2").textContent()).includes(id==="cloth"?"한복례":"이만복")||(await npcDialog.locator("h2").textContent()).includes(id==="cloth"?"Han Bok-rye":"Lee Man-bok"));
 };
 await visitMarketResident("cloth");await npcDialog.locator("#npc-market-errand").click();await npcDialog.locator("#npc-close").click();
 await visitMarketResident("porter");await npcDialog.locator("#npc-market-errand").click();await npcDialog.locator("#npc-close").click();
 const quantity=await page.evaluate(()=>JSON.parse(localStorage.getItem("etaverse.wild-rpg.social.v1")).cloth.errandLoad);assert([2,3,4].includes(quantity));
 await visitMarketResident("cloth");await npcDialog.locator("#npc-market-report-"+(quantity===2?3:2)).click();
 assert(await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem("etaverse.wild-rpg.social.v1"));return s.cloth.errandStage===2&&s.cloth.bond===0&&s.porter.bond===0;}),"Wrong quantity unexpectedly rewarded");
 assert(await page.evaluate(()=>JSON.parse(localStorage.getItem("etaverse.wild-rpg.social.v1")).cloth.errandRecheck===true),"Wrong answer did not persist recheck");
 assert.equal(await npcDialog.locator("[id^=npc-market-report-]").count(),0);
 await page.screenshot({path:path.join(out,name+"-market-quantity-choice.png")});await npcDialog.locator("#npc-close").click();
 await visitMarketResident("porter");await npcDialog.locator("#npc-market-remind").click();
 assert(await page.evaluate(()=>JSON.parse(localStorage.getItem("etaverse.wild-rpg.social.v1")).cloth.errandRecheck===false),"Porter did not clear recheck");
 await npcDialog.locator("#npc-close").click();await visitMarketResident("cloth");
 await npcDialog.locator("#npc-market-report-"+quantity).click();
 assert(await page.evaluate(()=>{const s=JSON.parse(localStorage.getItem("etaverse.wild-rpg.social.v1"));return s.cloth.errandStage===3&&s.cloth.bond===2&&s.porter.bond===2;}),"Market errand or bond reward not persisted");
 assert.equal(await npcDialog.locator("#npc-market-errand").count(),0);assert.equal(await npcDialog.locator("[id^=npc-market-report-]").count(),0);
 await page.screenshot({path:path.join(out,name+"-market-errand.png")});await npcDialog.locator("#npc-close").click();
 assert(await page.evaluate(()=>{const b=window.__g.scene.getObjectByName("wild-market-cloth-bundle");return b?.children.length===4&&b.children.filter(m=>m.geometry.type==="ExtrudeGeometry").length===3&&b.children.every(m=>m.material.userData.periodSurface?.kind==="cloth"&&m.material.userData.periodSurface.scale===.064);}),"Cloth woven material missing");
 console.log(name,"market two-resident errand and saved once-only bond passed");
 console.log(name,"resident proximity, contextual conversation and relationship persistence passed");
 """
    patch(test,'await page.screenshot({path:path.join(out,name+".png")});',npc_check+'await page.screenshot({path:path.join(out,name+".png")});')
    shelter_check="""assert(await page.evaluate(()=>{const k=window.__g;return k.wildTerrain.vertices>10000&&k.D.horizon.v.length===6561&&!k.scene.getObjectByName("nature-mountains")&&k.wildShelter.actors.length===2;}),"Regional terrain or shelter absent");
 await page.evaluate(()=>{const k=window.__g,p=k.wildShelter.site;k.player.pos.set(p[0],k.hAt(...p),p[1]);k.player.clearInput();});
 await clickMenuTool("#b-shelter","quests");const sh=page.locator("#wild-shelter");await sh.locator("#shelter-meet").click();await sh.locator("#shelter-close").click();
 await page.evaluate(()=>{const k=window.__g,p=k.wildGuild.sites.market;k.player.pos.set(p[0],k.hAt(...p),p[1]);k.player.clearInput();});
 await clickMenuTool("#b-shelter","quests");await sh.locator("#shelter-collect").click();await sh.locator("#shelter-close").click();
 await page.evaluate(()=>{const k=window.__g,p=k.wildShelter.site;k.player.pos.set(p[0],k.hAt(...p),p[1]);k.player.clearInput();});
 await clickMenuTool("#b-shelter","quests");await sh.locator("#shelter-repair").click();
 assert(await page.evaluate(()=>JSON.parse(localStorage.getItem("etaverse.wild-rpg.shelter.v1")).stage===3));
 assert(await page.evaluate(()=>window.__g.wildShelter.outcome==="repair"),"Shelter repair not visible");
 await sh.locator("#shelter-close").click();
 await page.evaluate(()=>{const k=window.__g,p=k.wildShelter.helperSite;k.player.pos.set(p[0],k.hAt(...p),p[1]);k.player.clearInput();});
 await clickMenuTool("#b-shelter","quests");await sh.locator("#shelter-check").click();
 assert(await page.evaluate(()=>{const k=window.__g,s=JSON.parse(localStorage.getItem("etaverse.wild-rpg.shelter.v1"));return s.stage===4&&s.choice==="repair"&&k.wildShelter.outcome==="repair";}),"Shelter follow-up not saved");
 await sh.locator("#shelter-close").click();await page.screenshot({path:path.join(out,name+"-shelter.png")});
 assert(await page.evaluate(()=>window.__g.wildMusic.source.includes("Original")&&!window.__g.wildMusic.enabled));
 console.log(name,"regional DEM, shelter route and opt-in score UI passed");
 """
    patch(test,'await page.screenshot({path:path.join(out,name+".png")});',shelter_check+'await page.screenshot({path:path.join(out,name+".png")});')
    # Exercise actual input and rival cart state via the copied WORLD smoke harness.
    check = """   // SwiftShader throttles main-scene renders independently of the rAF loop.
   // Observe an actual player mesh draw, then wait for its GPU fence. Do not
   // force a render or change the camera: this also tests the ordinary loop.
   const captureNaturalPlayer=async(target,label)=>{
    const receipt=await target.evaluate(async()=>{
     const k=window.__g,p=k.player,a=k.avatar,renderer=k.renderer,gl=renderer.getContext();
     const root=a.status==="ready"?a.model:p.mesh.userData.figure;
     if(!root)throw new Error("player render root unavailable");
     const hooks=[];let drawn=false,drawCalls=0,drawnAt=0;
     const start=performance.now();
     root.traverse(o=>{
      if(!o.isMesh)return;
      const previous=o.onAfterRender;
      const hook=function(...args){
       previous?.apply(this,args);
       if(args[0]===renderer&&args[1]===k.scene&&args[2]===k.camera){
        drawn=true;drawnAt=performance.now();drawCalls=renderer.info.render.calls;
       }
      };
      hooks.push([o,previous,hook]);o.onAfterRender=hook;
     });
     if(!hooks.length)throw new Error("player has no drawable meshes");
     let fence=null;
     try{
      while(!drawn&&performance.now()-start<30000)await new Promise(requestAnimationFrame);
      if(!drawn)throw new Error("player mesh never drawn by natural main pass");
      if(typeof gl.fenceSync==="function"&&typeof gl.getSyncParameter==="function"){
       fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
       if(!fence)throw new Error("GPU fence unavailable");
       gl.flush();
       const deadline=performance.now()+15000;
       while(gl.getSyncParameter(fence,gl.SYNC_STATUS)===gl.UNSIGNALED&&performance.now()<deadline)
        await new Promise(r=>setTimeout(r,25));
       if(gl.getSyncParameter(fence,gl.SYNC_STATUS)!==gl.SIGNALED)throw new Error("player frame GPU fence did not signal");
      }else{gl.finish();}
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
      return {drawCalls,drawWaitMs:Math.round(drawnAt-start),gpuWaitMs:Math.round(performance.now()-drawnAt),meshCount:hooks.length};
     }finally{
      if(fence)gl.deleteSync(fence);
      for(const [o,previous,hook] of hooks)if(o.onAfterRender===hook)o.onAfterRender=previous;
     }
    });
    assert(receipt.drawCalls>0&&receipt.meshCount>0,JSON.stringify(receipt));
    const cdp=await target.context().newCDPSession(target);
    try{
     const shot=await cdp.send("Page.captureScreenshot",{format:"png",fromSurface:true});
     assert(shot.data,"missing compositor screenshot");
     require("node:fs").writeFileSync(path.join(out,name+"-"+label+".png"),Buffer.from(shot.data,"base64"));
    }finally{await cdp.detach();}
    console.log(name,label,"natural player draw + GPU completion",JSON.stringify(receipt));
   };
const rick=await page.evaluate(()=>window.__g.wildRickshaw.carts);assert.equal(rick.length,2);
 const interact=async()=>{if(name==="desktop")await page.keyboard.press("e");else await page.locator("#b-act").tap();};
 const approach=async(id)=>page.evaluate(id=>{const k=window.__g,c=k.wildRickshaw.carts.find(c=>c.id===id);k.player.pos.set(c.x,k.hAt(c.x,c.z+2.6),c.z+2.6);k.player.clearInput();},id);
 await approach("rival");await interact();await page.waitForFunction(()=>window.__g.wildRickshaw.active==="rival");
 assert.equal(await page.evaluate(()=>window.__g.wildRickshaw.reputation),-1);
 await interact();await page.waitForFunction(()=>window.__g.wildRickshaw.active===null);
 await approach("practice");await interact();await page.waitForFunction(()=>window.__g.wildRickshaw.active==="practice");
 const cartStart=await page.evaluate(()=>window.__g.wildRickshaw.carts.find(c=>c.id==="practice"));
 await page.evaluate(()=>{const k=window.__g,v=k.vehicles,drive=v.drive;window.__wildCartQA={frames:0,driving:0,last:null,keys:[]};const q=window.__wildCartQA;
  v.drive=function(dt,steer,throttle,brake){q.frames++;if(Math.abs(throttle)>.05)q.driving++;const result=drive.call(this,dt,steer,throttle,brake);q.last={dt,steer,throttle,brake:!!brake,speed:k.player.speed};return result;};
  for(const t of ["keydown","keyup"])window.addEventListener(t,e=>{if(q.keys.length<20)q.keys.push({t,code:e.code,target:e.target?.tagName});},true);
 });
 const cartMoved=async()=>{try{await page.waitForFunction(p=>{const c=window.__g.wildRickshaw.carts.find(c=>c.id==="practice");return Math.hypot(c.x-p.x,c.z-p.z)>.3;},cartStart,{timeout:45000});}
  catch(e){console.error(name,"rickshaw input diagnostic",JSON.stringify(await page.evaluate(()=>({trace:window.__wildCartQA,active:window.__g.wildRickshaw.active,carts:window.__g.wildRickshaw.carts,focus:document.activeElement?.id,dialogs:[...document.querySelectorAll("dialog[open]")].map(d=>d.id)}))));throw e;}};

 if(name==="desktop"){await page.keyboard.down("w");try{await cartMoved();}finally{await page.keyboard.up("w");}}
 else {const b=await page.locator("#stick").boundingBox(),cdp=await page.context().newCDPSession(page);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height*.17),id:1}]});try{await cartMoved();}finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}}
 // Stage a collision-free test location, but use real keyboard/touch input for every turn.
 const steeringSpot=await page.evaluate(()=>{const k=window.__g,c=k.vehicles.active,p=k.player;const safe=(x,z)=>!p.blocked(x,z)&&!k.vehicles.occupiedAt(x,z);
  for(let radius=0;radius<=100;radius+=4){for(let i=0;i<24;i++){const a=i*Math.PI/12,x=c.x+Math.cos(a)*radius,z=c.z+Math.sin(a)*radius;
   if(!safe(x,z))continue;let clear=true;for(let j=0;j<16;j++){const b=j*Math.PI/8;for(const r of [1.8,3.5])if(!safe(x+Math.cos(b)*r,z+Math.sin(b)*r)){clear=false;break;}if(!clear)break;}
   if(clear)return [x,z];}}
  return null;
 });
 assert(steeringSpot,"No open steering QA fixture near practice cart");
 const resetCart=()=>page.evaluate(([x,z])=>{const k=window.__g,c=k.vehicles.active;c.x=x;c.z=z;c.yaw=0;c.v=0;k.player.pos.set(x,k.hAt(x,z),z);k.player.yaw=0;k.player.cam.yaw=Math.PI;k.player.clearInput();},steeringSpot);
 const turn=async(side)=>{
  await resetCart();
  const sign=side==="left"?1:-1;
  const turned=()=>page.waitForFunction(sign=>{const k=window.__g,c=k.wildRickshaw.carts.find(c=>c.id==="practice"),a=Math.atan2(Math.sin(c.yaw),Math.cos(c.yaw));return sign*a>.09;},sign,{timeout:15000});
  if(name==="desktop"){const key=side==="left"?"a":"d";await page.keyboard.down("w");await page.keyboard.down(key);try{await turned();}finally{await page.keyboard.up(key);await page.keyboard.up("w");}}
  else{const b=await page.locator("#stick").boundingBox(),cdp=await page.context().newCDPSession(page);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:Math.round(b.x+b.width*(side==="left"?.24:.76)),y:Math.round(b.y+b.height*.24),id:2}]});try{await turned();}finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}}
 };
 await turn("left");await turn("right");
 console.log(name,"real forward-left and forward-right rickshaw input passed");
 await interact();await page.waitForFunction(()=>window.__g.wildRickshaw.active===null);
 assert(await page.evaluate(()=>!window.__g.player.blocked(window.__g.player.pos.x,window.__g.player.pos.z)));
 await page.waitForFunction(()=>{const k=window.__g,a=k.avatar,p=k.player;let o=a?.model;while(o&&o!==p.mesh)o=o.parent;return a?.status==="ready"&&a.skinCount>0&&o===p.mesh&&p.mesh.visible&&p.mesh.userData.figure.visible===false;},{},{timeout:30000});
 await captureNaturalPlayer(page,"rickshaw-avatar-restored");
 console.log(name,"authored player visible after rickshaw exit");
 """
    patch(test,'await page.screenshot({path:path.join(out,name+".png")});',check+'await page.screenshot({path:path.join(out,name+".png")});')
    photo_check=r'''

// Player gallery contract: intercept every write, never publish QA images to production.
{
 const endpoint="https://univ-world.youngjae4yu.workers.dev/photos",posted=[];
 await page.route(endpoint,async route=>{if(route.request().method()!=="POST"){await route.abort();return}posted.push(route.request().postDataJSON());await route.fulfill({status:200,contentType:"application/json",headers:{"Access-Control-Allow-Origin":"*"},body:JSON.stringify({id:987654321,del:"0123456789abcdef0123456789abcdef"})})});
 try {
  await page.evaluate(()=>{document.activeElement?.blur();const c=document.getElementById("card");if(c)c.hidden=true;});
  if(name==="desktop")await page.keyboard.press("p");else await clickMenuTool("#etav-photo-btn","settings");
  const d=page.locator("#etav-photo-dialog");await d.waitFor({state:"visible",timeout:30000});
  assert.equal(posted.length,0,"capturing must not publish automatically");
  assert(await d.locator("img").evaluate(im=>im.src.startsWith("data:image/jpeg;base64,")&&im.complete&&im.naturalWidth>0));
  await d.locator(".etav-photo-fields input").nth(1).fill("QA capture");
  await d.locator(".etav-photo-controls .etav-photo-row button").click();
  await page.waitForFunction(()=>JSON.parse(localStorage.getItem("univ.myphotos")||"{}")["987654321"]==="0123456789abcdef0123456789abcdef",{},{timeout:15000});
  assert.equal(posted.length,1);assert.equal(posted[0].school,"wild-rpg");assert.equal(posted[0].caption,"QA capture");assert(posted[0].w>0&&posted[0].h>0&&posted[0].w<=1280&&posted[0].h<=1280&&posted[0].img.startsWith("data:image/jpeg;base64,"));
  await page.screenshot({path:path.join(out,name+"-photo-preview.png")});
  await d.locator(":scope > .etav-photo-row button").click();
  await page.evaluate(()=>{const k="univ.myphotos",v=JSON.parse(localStorage.getItem(k)||"{}");delete v["987654321"];localStorage.setItem(k,JSON.stringify(v))});
  console.log(name+" real canvas capture and mocked explicit gallery upload passed");
 } finally {await page.unroute(endpoint)}
}

    '''
    patch(test,'await page.screenshot({path:path.join(out,name+".png")});',photo_check+'await page.screenshot({path:path.join(out,name+".png")});')
    recovery_check=r'''

 // Isolate a malformed first manifest response in a fresh player context.
 {
  const rp=await browser.newPage(opts),requests=[],unexpected=[];
  try{
   rp.setDefaultTimeout(60000);
   rp.on("pageerror",e=>unexpected.push(e.message));
   await rp.route(/\/avatar-assets\/manifest\.json(?:\?.*)?$/,async route=>{
    requests.push(new URL(route.request().url()).searchParams.get("v"));
    if(requests.length===1)await route.fulfill({status:200,contentType:"application/json",body:"{"});
    else await route.continue();
   });
   await rp.goto("http://127.0.0.1:"+server.address().port+"/index.html?gfx=low&weather=off"+(name==="mobile"?"&lang=en":""));
   await rp.waitForFunction(()=>window.__g?.avatar?.status==="failed",{},{timeout:90000});
   await rp.locator('[data-testid="btn-start"]').click();await rp.locator('[data-testid="title-screen"]').waitFor({state:"hidden",timeout:30000});
   await rp.waitForFunction(()=>{const k=window.__g;return k.avatar.status==="failed"&&!k.avatar.model&&k.player.mesh.visible&&k.player.mesh.userData.figure.visible;},{},{timeout:30000});
   assert.equal(requests.length,1,"initial failure must not spin");
   // Visibility flags can become true before the first gameplay camera frame.
   // Require a settled, above-ground chase view without moving the player
   // or changing camera settings. Keep the original attachment assertions.
   const waitForRenderedPlayer=async()=>{
    await rp.waitForFunction(()=>{
     const k=window.__g,p=k?.player,c=k?.camera;
     if(!k?.cityPlacesReady||!p?.mesh||!c||!(k.renderer.info.render.calls>0))return false;
     const q=p.pos.clone();q.y+=0.9;q.project(c);
     return p.mesh.position.distanceTo(p.pos)<0.1 &&
      c.position.y>=k.hAt(c.position.x,c.position.z)+1.1 &&
      Math.abs(q.x)<0.98&&Math.abs(q.y)<0.98&&q.z>-1&&q.z<1;
    },{},{timeout:60000});
    await rp.evaluate(async()=>{for(let i=0;i<3;i++)await new Promise(requestAnimationFrame);});
    const view=await rp.evaluate(()=>{
     const k=window.__g,p=k.player,c=k.camera,q=p.pos.clone();q.y+=0.9;q.project(c);
     return {calls:k.renderer.info.render.calls,cameraClearance:c.position.y-k.hAt(c.position.x,c.position.z),
      meshDelta:p.mesh.position.distanceTo(p.pos),ndc:q.toArray(),position:p.pos.toArray()};
    });
    assert(view.calls>0&&view.cameraClearance>=1.1&&view.meshDelta<0.1&&Math.abs(view.ndc[0])<0.98&&Math.abs(view.ndc[1])<0.98&&view.ndc[2]>-1&&view.ndc[2]<1,JSON.stringify(view));
    console.log(name,"rendered avatar chase view",JSON.stringify(view));
   };
   await waitForRenderedPlayer();
   assert.equal(requests.length,1,"fallback must remain stable through rendered frames");
   await captureNaturalPlayer(rp,"avatar-initial-fallback");
   assert.equal(requests.length,1,"render receipt must not retry manifest");
   const press=async sel=>{const target=rp.locator(sel);if(name==="mobile")await target.tap();else await target.click();};
   const wardrobe=async()=>{
    if(!await rp.locator("#wild-sysmenu").isVisible())await press('[data-testid="btn-menu"]');
    await press('[data-sys-tab="character"]');await press("#dk-avatar");
   };
   await wardrobe();
   await rp.waitForFunction(()=>{const k=window.__g,a=k.avatar,p=k.player;let o=a?.model;while(o&&o!==p.mesh)o=o.parent;return a?.status==="ready"&&a.skinCount>0&&o===p.mesh&&p.mesh.visible&&p.mesh.userData.figure.visible===false;},{},{timeout:90000});
   assert.equal(requests.length,2,"explicit recovery must issue exactly one fresh manifest request");
   assert(requests[0]&&requests[0]===requests[1],"bundled assets must carry the same version");
   await waitForRenderedPlayer();
   await captureNaturalPlayer(rp,"avatar-recovered");
   assert.equal(requests.length,2,"render receipt must not retry recovered manifest");
   await wardrobe();
   const dialog=rp.locator("#avatar-wardrobe");await dialog.waitFor({state:"visible",timeout:30000});
   const worker=dialog.getByRole("button",{name:name==="mobile"?"Laborer":"일꾼 차림",exact:true});
   if(name==="mobile")await worker.tap();else await worker.click();
   await rp.waitForFunction(()=>window.__g.avatar.status==="ready"&&window.__g.avatar.profile?.preset==="wild-worker",{},{timeout:60000});
   await rp.screenshot({path:path.join(out,name+"-avatar-period-wardrobe.png")});
   await press("#avatar-wardrobe .aw-ok");
   await dialog.waitFor({state:"hidden",timeout:30000});
   assert.equal(await rp.evaluate(()=>JSON.parse(localStorage.getItem("etaverse.wild-rpg.v3.avatar"))?.preset),"wild-worker");
   assert.equal(unexpected.length,0,unexpected.join("\n"));
   console.log(name,"WILD manifest fallback, explicit recovery, period wardrobe and save passed");
  }catch(e){await rp.screenshot({path:path.join(out,name+"-avatar-recovery-failure.png"),timeout:10000}).catch(()=>{});throw e;}
  finally{await rp.close();}
 }
    '''
    patch(test,'await page.screenshot({path:path.join(out,name+".png")});','await page.screenshot({path:path.join(out,name+".png")});'+recovery_check)
    print("WORLD template source blobs verified:",len(FILES),"; WILD illustrative buildings:",len(buildings))
if __name__=="__main__":build(sys.argv[1],sys.argv[2])
