"""WILD historical-layout adapter, not a surveyed map. Keep source anchors and artistic geometry distinct."""
import json, math
from pathlib import Path

def build_layout(root):
    src=json.loads((Path(root)/"historical-map/jongno-anchors.json").read_text(encoding="utf-8"))
    origin=src["origin"]; bounds=src["bounds"]; X0,Z0,X1,Z1=bounds
    def project(lon,lat):
        return [round((lon-origin["lon"])*111320*math.cos(math.radians(origin["lat"])),2),round((origin["lat"]-lat)*110574,2)]
    anchors={a["id"]:{**a,"local":project(a["lon"],a["lat"])} for a in src["landmarks"]}
    def rect(x,z,w,d): return [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
    # Approximate corridor, NOT a traced historical road. Replace these with registered 1936/38 vectors.
    def axis(x): return round(-37-.042*x,2)
    roads=[]; buildings=[]; areas=[]; reserved=[]
    def road(id,kind,points):
        roads.append({"id":id,"t":kind,"p":points,"historicalEvidence":"illustrative alignment and width"})
    road("jongno","primary",[[x,axis(x)] for x in range(-520,1221,40)])
    cross=[-480,-320,-160,65,245,440,630,850,1080,1200]
    for i,x in enumerate(cross):
        road("cross-"+str(i),"secondary" if i in (1,3,5,8) else "residential",[[x,-232],[x,axis(x)],[x,70],[x,168],[x,310]])
    for i,off in enumerate([-135,-82,48,95]):
        road("alley-"+str(i),"residential",[[x,axis(x)+off] for x in range(-520,1221,40)])
    for i,z in enumerate([137,200,260]):
        road("south-"+str(i),"residential",[[-520,z],[1220,z]])
    def add(id,x,z,w,d,h,ko="",en="",floors=2,color="#b59d82",kind="commercial",reserve=False):
        buildings.append({"id":id,"p":rect(x,z,w,d),"c":[x,z],"h":h,"fl":floors,"n":ko,"en":en,"k":kind,"col":color,"in":True,"hs":"default","historicalEvidence":"illustrative footprint and height"})
        if reserve:reserved.append((x,z,w/2+7,d/2+7))
    def site(id,w,d,h,floors,color,kind="commercial"):
        a=anchors[id];x,z=a["local"]
        add(id,x,z,w,d,h,a["ko"],a["en"],floors,color,kind,True)
    site("umigwan",24,28,10,2,"#91674f")
    hx,hz=anchors["hwasin"]["local"]
    add("hwasin-main",hx,hz,22,13,21.6,"화신백화점","Hwashin",6,"#cdbd9e",reserve=True)
    add("hwasin-east",hx+17.68,hz+1,13,11,18,"화신 동관","Hwashin east wing",5,"#cdbd9e",reserve=True)
    site("bosingak",12,9,5.8,1,"#98704e","other")
    buildings[-1]["periodModel"]="bosingak"
    site("danseongsa",23,30,10,2,"#a28773")
    site("market",40,25,5,1,"#a59172")
    tx,tz=anchors["tapgol"]["local"]
    # Current park point is only a comparison anchor; 1938 perimeter unverified.
    parkZ=min(tz,axis(tx)-55)
    areas.append({"id":"tapgol","t":"park","p":rect(tx,parkZ,78,72),"historicalEvidence":"illustrative boundary"})
    reserved.append((tx,parkZ,47,44))
    # Cheonggyecheon corridor is schematic. Leave clear crossings; no exact bank/deck claim.
    for i,(a,b) in enumerate(zip([-530]+cross,cross+[1230])):
        left=a+8;right=b-8
        if right-left>10:areas.append({"id":"stream-"+str(i),"t":"water","p":rect((left+right)/2,170,right-left,14),"historicalEvidence":"illustrative open water; actual 1938 covered segments unresolved"})
    # Street-front blocks: intentionally anonymous artistic infill; no historic parcel claimed.
    palette=["#a98a70","#bcaa8c","#927761","#b7a18d","#c3b29b"]
    def clear(x,z,w,d):
        if any(abs(x-a)<w/2+c and abs(z-b)<d/2+e for a,b,c,e in reserved):return False
        if any(abs(x-c)<w/2+9 for c in cross):return False
        if any(abs(z-a)<d/2+9 for a in [axis(x),axis(x)-135,axis(x)-82,axis(x)+48,axis(x)+95,137,170,200,260]):return False
        return True
    for i,x in enumerate(range(-500,1201,24)):
        for j,z in enumerate([axis(x)-108,axis(x)-60,axis(x)-24,axis(x)+25,axis(x)+71,117,230,286]):
            w=14+(i%3)*2;d=10+(j%2)*3
            if not clear(x,z,w,d):continue
            f=1+(i+j)%3;add("infill-%s-%s"%(i,j),x,z,w,d,f*3.2,floors=f,color=palette[(i+j)%len(palette)])
    # Keep all gameplay anchors on the corridor, near Umigwan rather than the old tiny blockout.
    spawn=[0,axis(0)+12]; placement={"spawn":spawn,"hwasin":[hx,hz],"umigwan":[0,0],"npc":{"duhan":[-11,axis(-11)+12],"sirasoni":[165,axis(165)-12],"gumajeok":[465,axis(465)+12]},"rickshaw":{"rival":[-40,axis(-40)+8],"practice":[34,axis(34)+8]},"tramPath":[[x,axis(x)] for x in range(-500,1201,40)]}
    places=[]
    for a in anchors.values():
        x,z=a["local"]
        # Mark a public approach instead of a point inside a building.
        places.append({"id":a["id"],"name":{"ko":a["ko"],"en":a["en"]},"coordinates":None,"local":[x,axis(x)+(12 if z>=axis(x) else -12)],"referenceCoordinates":[a["lon"],a["lat"]],"status":"approximate approach based on modern address; historical map registration pending"})
    places.append({"id":"cheonggye","name":{"ko":"청계천","en":"Cheonggyecheon"},"coordinates":None,"local":[65,155],"status":"illustrative crossing"})
    places.append({"id":"unregistered","name":{"ko":"1938년 미확인 필지","en":"Unregistered historic parcels"},"coordinates":None,"status":"unlocated"})
    data={"worldType":"neighborhood","historicalPreview":True,"bounds":bounds,"hm":{"n":41,"v":[0]*1681},"b":buildings,"r":roads,"a":areas,"campus":[],"wildPlacement":placement,"historicalRegistration":False}
    # Sanity checks for origin, area and non-overlapping spawn.
    assert X1-X0>=1700 and Z1-Z0>=500 and len(buildings)>200 and len(roads)>=15
    assert all(not(min(p[0] for p in b["p"])<=spawn[0]<=max(p[0] for p in b["p"]) and min(p[1] for p in b["p"])<=spawn[1]<=max(p[1] for p in b["p"])) for b in buildings)
    return data,{"places":places},src
