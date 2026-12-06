"""WILD historical-layout adapter, not a surveyed map. Keep source anchors and artistic geometry distinct."""
import json, math
from pathlib import Path

def build_layout(root,geography):
    src=json.loads((Path(root)/"historical-map/jongno-anchors.json").read_text(encoding="utf-8"))
    origin=src["origin"]; bounds=src["bounds"]; X0,Z0,X1,Z1=bounds
    def project(lon,lat):
        return [round((lon-origin["lon"])*111320*math.cos(math.radians(origin["lat"])),2),round((origin["lat"]-lat)*110574,2)]
    anchors={a["id"]:{**a,"local":project(a["lon"],a["lat"])} for a in src["landmarks"]}
    def rect(x,z,w,d): return [[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
    # Use actual contemporary road vectors as explicit historical comparison geometry.
    # Historical road surfaces/widths must be revised against the 1936 raster.
    if geography["provenance"]["bounds"]!=bounds:raise ValueError("geography bounds mismatch")
    roads=geography["roads"]; hm=geography["hm"]
    if hm["n"]!=81 or len(hm["v"])!=6561 or max(hm["v"])-min(hm["v"])<.5:raise ValueError("real DEM required")
    buildings=[];areas=[];reserved=[]
    named=[r for r in roads if r["referenceName"]=="종로" and r["t"]!="waterway"]
    segments=[(a,b) for r in named for a,b in zip(r["p"],r["p"][1:])]
    if not segments:raise ValueError("Jongno comparison road missing")
    def axis(x):
        ys=[a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]) for a,b in segments if abs(a[0]-b[0])>.1 and min(a[0],b[0])<=x<=max(a[0],b[0])]
        if ys:return sorted(ys)[len(ys)//2]
        # Gaps are explicitly interpolated from neighboring source points for gameplay.
        a=min((p for seg in segments for p in seg),key=lambda p:abs(p[0]-x));return a[1]
    widths={"primary":11,"secondary":9,"tertiary":8,"residential":6,"unclassified":6,"service":4.5,"living_street":5,"pedestrian":5,"footway":2.4,"path":1.8,"cycleway":2.2,"steps":2.2,"track":3,"waterway":12}
    # Spatial bins keep the source-road exclusion check cheap even for large imports.
    grid={};cell=32
    for r in roads:
        w=widths.get(r["t"],5)/2
        for a,b in zip(r["p"],r["p"][1:]):
            for ix in range(math.floor((min(a[0],b[0])-w-25)/cell),math.floor((max(a[0],b[0])+w+25)/cell)+1):
                for iz in range(math.floor((min(a[1],b[1])-w-25)/cell),math.floor((max(a[1],b[1])+w+25)/cell)+1):
                    grid.setdefault((ix,iz),[]).append((a,b,w))
    def road_dist(x,z,a,b):
        dx,dz=b[0]-a[0],b[1]-a[1];t=max(0,min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz or 1)))
        return math.hypot(x-a[0]-dx*t,z-a[1]-dz*t)
    def near_road(x,z,margin):
        return any(road_dist(x,z,a,b)<margin+w for a,b,w in grid.get((math.floor(x/cell),math.floor(z/cell)),[]))
    def add(id,x,z,w,d,h,ko="",en="",floors=2,color="#b59d82",kind="commercial",reserve=False):
        buildings.append({"id":id,"p":rect(x,z,w,d),"c":[x,z],"h":h,"fl":floors,"n":ko,"en":en,"k":kind,"col":color,"in":True,"hs":"default","historicalEvidence":"illustrative footprint and height"})
        if reserve:reserved.append((x,z,w/2+7,d/2+7))
    def site(id,w,d,h,floors,color,kind="commercial"):
        a=anchors[id];x,z=a["local"]
        add(id,x,z,w,d,h,a["ko"],a["en"],floors,color,kind,True)
    site("umigwan",24,28,10,2,"#91674f")
    buildings[-1]["periodModel"]="umigwan1938"
    hx,hz=anchors["hwasin"]["local"]
    add("hwasin-main",hx,hz,22,13,21.6,"화신백화점","Hwashin",6,"#cdbd9e",reserve=True)
    add("hwasin-east",hx+17.68,hz+1,13,11,18,"화신 동관","Hwashin east wing",5,"#cdbd9e",reserve=True)
    site("bosingak",12,9,5.8,1,"#98704e","other")
    buildings[-1]["periodModel"]="bosingak"
    site("danseongsa",23,30,13.22,3,"#895c4b")
    buildings[-1]["periodModel"]="danseongsa1938"
    site("market",40,25,5,1,"#a59172")
    tx,tz=anchors["tapgol"]["local"]
    # Current park point is only a comparison anchor; 1938 perimeter unverified.
    parkZ=min(tz,axis(tx)-55)
    areas.append({"id":"tapgol","t":"park","p":rect(tx,parkZ,78,72),"historicalEvidence":"illustrative boundary"})
    reserved.append((tx,parkZ,47,44))
    # Unregistered placement inside the illustrative park; not a measured monument centroid.
    add("wongaksa1938",tx+13,parkZ-12,4.7,4.7,9.17,"원각사지 석탑","Wongaksa pagoda",1,"#c9c5b7","other")
    buildings[-1]["periodModel"]="wongaksa1938"
    # Interpretive pavilion site inside unregistered park boundary.
    add("tapgol-pavilion",tx-12,parkZ+5,11.5,11.5,6.53,"탑골공원 팔각정","Tapgol Park octagonal pavilion",1,"#78604a","other")
    buildings[-1]["periodModel"]="tapgolPavilion"
    # Use the actual contemporary mapped stream centerline; the period banks,
    # bridge decks and covered segments remain unverified. Do not invent polygons.
    # Street-front blocks: intentionally anonymous artistic infill; no historic parcel claimed.
    palette=["#a98a70","#bcaa8c","#927761","#b7a18d","#c3b29b"]
    def clear(x,z,w,d):
        if any(abs(x-a)<w/2+c and abs(z-b)<d/2+e for a,b,c,e in reserved):return False
        if near_road(x,z,math.hypot(w,d)/2+1):return False
        return True
    # Interpretive shanty cluster, not a documented 1938 address. Choose open land
    # on the southern side of the corridor without occupying a modern road/waterway.
    shelter=None
    for z in range(140,290,8):
        for x in range(-120,950,8):
            if clear(x,z,18,14) and near_road(x,z,40):
                shelter=[x,z];break
        if shelter:break
    if not shelter:raise ValueError("No safe illustrative shelter parcel")
    sx,sz=shelter
    reserved.append((sx,sz,11,10))
    for i,(dx,dz) in enumerate([(-4,-3),(4,-3)]):
        add("shelter-hut-"+str(i),sx+dx,sz+dz,5.2,4.2,2.8,"","",1,"#806b51","other")
        buildings[-1]["periodModel"]="shelterHut"
        buildings[-1]["historicalEvidence"]="fictional location and estimated hut geometry; colonial housing context only"
    for i,x in enumerate(range(-500,1201,24)):
        for j,z in enumerate([axis(x)-108,axis(x)-60,axis(x)-24,axis(x)+25,axis(x)+71,117,230,286]):
            w=14+(i%3)*2;d=10+(j%2)*3
            if not clear(x,z,w,d):continue
            f=1+(i+j)%3;add("infill-%s-%s"%(i,j),x,z,w,d,f*3.2,floors=f,color=palette[(i+j)%len(palette)])
    # Keep all gameplay anchors on the corridor, near Umigwan rather than the old tiny blockout.
    def open_at(x,z,margin=1.5):
        if not (X0+4<x<X1-4 and Z0+4<z<Z1-4):return False
        return not any(min(p[0] for p in b["p"])-margin<=x<=max(p[0] for p in b["p"])+margin and min(p[1] for p in b["p"])-margin<=z<=max(p[1] for p in b["p"])+margin for b in buildings)
    def safe_road(x,offset,margin=2):
        for dx in [0,5,-5,10,-10,20,-20,30,-30,45,-45,60,-60]:
            for dz in [offset,offset*.5,0,-offset]:
                p=[x+dx,axis(x+dx)+dz]
                if open_at(*p,margin):return p
        raise ValueError("No safe approach near "+str(x))
    spawn=safe_road(0,8,4)
    placement={"spawn":spawn,"hwasin":[hx,hz],"umigwan":[0,0],"npc":{"duhan":safe_road(-11,12),"sirasoni":safe_road(165,-12),"gumajeok":safe_road(465,12)},"rickshaw":{"rival":safe_road(-40,5,5),"practice":safe_road(34,5,5)},"tramPath":[[x,axis(x)] for x in range(-500,1201,12)]}
    placement["shelter"]=[sx,sz+3.5]
    assert open_at(*placement["shelter"],1)
    places=[]
    for a in anchors.values():
        x,z=a["local"]
        # Mark a public approach instead of a point inside a building.
        places.append({"id":a["id"],"name":{"ko":a["ko"],"en":a["en"]},"coordinates":None,"local":safe_road(x,12 if z>=axis(x) else -12),"referenceCoordinates":[a["lon"],a["lat"]],"status":"approximate approach based on modern address; historical map registration pending"})
    places.append({"id":"shelter","name":{"ko":"거지촌 · 창작 토막촌","en":"Fictional shelter quarter"},"coordinates":None,"local":placement["shelter"],"status":"fictional location; historical housing context only"})
    places.append({"id":"cheonggye","name":{"ko":"청계천","en":"Cheonggyecheon"},"coordinates":None,"status":"historical crossing position unregistered"})
    places.append({"id":"unregistered","name":{"ko":"1938년 미확인 필지","en":"Unregistered historic parcels"},"coordinates":None,"status":"unlocated"})
    data={"worldType":"neighborhood","historicalPreview":True,"bounds":bounds,"hm":hm,"b":buildings,"r":roads,"a":areas,"campus":[],"wildPlacement":placement,"historicalRegistration":False,"historicalReference":True,"realTerrain":True,"modernRoadComparison":True}
    # Sanity checks for origin, area and non-overlapping spawn.
    assert X1-X0>=1700 and Z1-Z0>=500 and len(buildings)>=6 and len(roads)>=30
    assert all(not(min(p[0] for p in b["p"])<=spawn[0]<=max(p[0] for p in b["p"]) and min(p[1] for p in b["p"])<=spawn[1]<=max(p[1] for p in b["p"])) for b in buildings)
    return data,{"places":places},src
