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
def build(out):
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
    shutil.copy2(ROOT/"runtime/rickshaw.mjs",out/"rickshaw.mjs")
    for folder in ("graphics","review","vendor","historical-map"):
        shutil.copytree(ROOT/folder,out/folder)
    legacy=out/"legacy";legacy.mkdir()
    shutil.copy2(ROOT/"index.html",legacy/"index.html")
    shutil.copytree(ROOT/"graphics",legacy/"graphics")
    # Original WORLD jump adapter, plus an isolated WILD save namespace.
    patch(out/"player.js","const resetJump = () => { jumpHeight = 0; jumpVelocity = 0; };","const resetJump = () => { jumpHeight = 0; jumpVelocity = 0; };\n    P.cityJump=()=>{if(!P.jumping)jumpVelocity=5.2;};")
    patch(out/"world.js","(top - y0) / 3.8 * ws","(b.fl > 0 ? b.fl : (top - y0) / 3.8) * ws")
    # Suppress the modern road centerline pass for the historical blockout.
    patch(out/"world.js","for (const r of D.r) if (/primary|secondary|tertiary/.test(r.t) && !r.tu)","for (const r of D.r) if (!D.historicalPreview && /primary|secondary|tertiary/.test(r.t) && !r.tu)")
    patch(out/"index.html","<strong>WORLD RPG</strong>","<strong>WILD RPG — 종로 1938</strong>")
    patch(out/"index.html","<title>WORLD RPG</title>","<title>WILD RPG — 종로 1938</title>")
    patch(out/"index.html",'<script src="city-main.js"></script>','<script src="vehicle-pose.js"></script><script type="module" src="wild-content.mjs"></script>')
    patch(out/"index.html",'<a id="attr" href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors (ODbL)</a>','<a id="attr" href="historical-map/evidence.json">Historical sources / 역사 자료 (illustrative layout)</a>')
    patch(out/"city-main.js",'L("실제 지형을 불러오는 중","Loading real terrain")','L("종로 1938 개발 지도 불러오는 중","Loading Jongno 1938 blockout")')
    patch(out/"city-runtime.js",'L("실제 지도 및 고도 / 건물 높이 대부분 추정","Real map and terrain / mostly estimated building heights")','L("역사 재현 개발판 / 위치·지형 추정","Historical development blockout / illustrative layout and terrain")')
    patch(out/"city-runtime.js",'L("표고 ","Elevation ")','L("로컬 높이 ","Local height ")')
    patch(out/"city-runtime.js",'L("OSM 자료 기반","OSM-based")','L("표현값","illustrative")')
    patch(out/"city-runtime.js",'K.on("act",nearCard);','K.on("act",()=>{if(!K.wildTalk?.())nearCard();});')
    patch(out/"city-runtime.js",'p.coordinates?L("목적지 표시","Mark destination"):L("위치 확인 중","Location unverified");b.disabled=!p.coordinates;','p.local?L("개발 지도 위치","Blockout location"):L("위치 확인 중","Location unverified");b.disabled=!p.local;')
    buildings=[]
    def add(id,x,z,w,d,h,ko="",en="",floors=2,color="#baa68a"):
        buildings.append({"id":id,"p":rect(x,z,w,d),"c":[x,z],"h":h,"fl":floors,"n":ko,"en":en,"k":"commercial","col":color,"in":True,"hs":"default","historicalEvidence":"illustrative"})
    add("hwasin-main",-20,-18,22,13,21.6,"화신백화점","Hwashin",6,"#cdbd9e")
    add("hwasin-east",-20+(22+13)/2+.18,-17,13,11,18,"화신 동관","Hwashin east wing",5,"#cdbd9e")
    for i,x in enumerate(range(-90,91,18)):
        for side,z in (("north",-36),("south",25)):
            add(f"{side}-{i}",x,z,14,12,4+abs(x)%7)
    data={"worldType":"neighborhood","historicalPreview":True,"bounds":[-110,-50,110,50],"hm":{"n":21,"v":[0]*441},"b":buildings,"r":[{"t":"primary","p":[[-105,0],[0,0],[105,0]]},{"t":"residential","p":[[0,-48],[0,0],[0,48]]}],"a":[],"campus":[]}
    dump(out/"campus.json",data)
    dump(out/"places.json",{"places":[{"id":"hwasin","name":{"ko":"화신백화점","en":"Hwashin"},"coordinates":None,"local":[-20,-8],"status":"illustrative blockout position"},{"id":"umigwan","name":{"ko":"우미관","en":"Umigwan"},"coordinates":None,"status":"unregistered historical location"}]})
    name=["종로 1938","Jongno 1938"]
    school={"id":"etaverse.wild-rpg.v1","short":name,"full":name,"campus":name,"start":[-30,3],"yaw":1.57,"colors":{"main":"#624f3d"},"worldType":"neighborhood"}
    (out/"school.js").write_text("window.SCHOOL="+json.dumps(school,ensure_ascii=False)+";\n",encoding="utf-8")
    dump(out/"city-build.json",{"source":"yj-yu/world-rpg-template","revision":PIN,"status":"illustrative-blockout-unverified","historicalMapRegistered":False,"terrainMeasured":False,"templateBlobs":FILES,"features":{"vehicles":True,"rickshaw":True,"multiplayer":False,"combat":False}})
    # Retain source-level smoke test; adapt only WILD-specific search and MIME type.
    test=out/"smoke_wild.cjs";shutil.copy2(ENGINE/"smoke_city.cjs",test)
    patch(test,'".html":"text/html",".js":"text/javascript"','".html":"text/html",".mjs":"text/javascript",".js":"text/javascript"')
    patch(test,'name==="mobile"?"Manggol":"망골"','name==="mobile"?"Hwashin":"화신"')
    patch(test,'before.b>0&&before.h>100','before.b===24&&before.h===441')
    patch(test,'const after=await page.evaluate(()=>window.__g.player.pos.toArray());','const content=await page.evaluate(()=>window.__g.wildContent);assert(content?.characters===3&&content.facadeParts===259&&content.tramParts===92,JSON.stringify(content));\n const after=await page.evaluate(()=>window.__g.player.pos.toArray());')
    # Exercise actual input and rival cart state via the copied WORLD smoke harness.
    check = """const rick=await page.evaluate(()=>window.__g.wildRickshaw.carts);assert.equal(rick.length,2);
 const interact=async()=>{if(name==="desktop")await page.keyboard.press("e");else await page.locator("#b-act").tap();};
 const approach=async(id)=>page.evaluate(id=>{const k=window.__g,c=k.wildRickshaw.carts.find(c=>c.id===id);k.player.pos.set(c.x,k.hAt(c.x,c.z+2.6),c.z+2.6);k.player.clearInput();},id);
 await approach("rival");await interact();await page.waitForFunction(()=>window.__g.wildRickshaw.active==="rival");
 assert.equal(await page.evaluate(()=>window.__g.wildRickshaw.reputation),-1);
 await interact();await page.waitForFunction(()=>window.__g.wildRickshaw.active===null);
 await approach("practice");await interact();await page.waitForFunction(()=>window.__g.wildRickshaw.active==="practice");
 const cartStart=await page.evaluate(()=>window.__g.wildRickshaw.carts.find(c=>c.id==="practice"));
 const cartMoved=()=>page.waitForFunction(p=>{const c=window.__g.wildRickshaw.carts.find(c=>c.id==="practice");return Math.hypot(c.x-p.x,c.z-p.z)>.3;},cartStart,{timeout:45000});
 if(name==="desktop"){await page.keyboard.down("w");try{await cartMoved();}finally{await page.keyboard.up("w");}}
 else {const b=await page.locator("#stick").boundingBox(),cdp=await page.context().newCDPSession(page);await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:Math.round(b.x+b.width/2),y:Math.round(b.y+b.height*.17),id:1}]});try{await cartMoved();}finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}}
 await interact();await page.waitForFunction(()=>window.__g.wildRickshaw.active===null);
 assert(await page.evaluate(()=>!window.__g.player.blocked(window.__g.player.pos.x,window.__g.player.pos.z)));
 """
    patch(test,'await page.screenshot({path:path.join(out,name+".png")});',check+'await page.screenshot({path:path.join(out,name+".png")});')
    print("WORLD template source blobs verified:",len(FILES),"; WILD schematic buildings:",len(buildings))
if __name__=="__main__":build(sys.argv[1])
