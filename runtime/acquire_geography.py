"""Acquire historical raster reference, contemporary OSM comparison roads and actual DEM.
Never claim contemporary roads or sampled terrain are 1938 survey geometry.
Network acquisition is limited to the configured world bounds. No flat or schematic fallback.
"""
import hashlib, io, json, math, sys, urllib.request, urllib.parse
from pathlib import Path
from datetime import datetime, timezone
from urllib.error import URLError, HTTPError
import xml.etree.ElementTree as ET
from PIL import Image
from fetch_dem import acquire as acquire_dem, ZOOM as DEM_ZOOM

ROOT=Path(__file__).resolve().parents[1]
HIST_ZOOM=16
HIST_BASE="https://mapwarper.h-gis.jp/maps/tile/3898"
OSM="https://overpass-api.de/api/interpreter"
OSM_MAP="https://api.openstreetmap.org/api/0.6/map"
def dump(p,x): p.write_text(json.dumps(x,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
def sha(b):return hashlib.sha256(b).hexdigest()
def get(url,data=None,limit=12_000_000):
    req=urllib.request.Request(url,data=data,headers={"User-Agent":"ETAVERSE-WILD-RPG/1.0 (https://github.com/yj-yu/wild-rpg)","Accept":"*/*"})
    with urllib.request.urlopen(req,timeout=55) as r:
        b=r.read(limit+1)
    if not b or len(b)>limit:raise ValueError("empty or oversized source "+url)
    return b
def merc(lon,lat,z):
    n=256*2**z
    return ((lon+180)/360*n,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n)
def ll(origin,x,z):
    return (origin["lon"]+x/(111320*math.cos(math.radians(origin["lat"]))),origin["lat"]-z/110574)
def assemble_dem(stage,origin,bounds):
    x0,z0,x1,z1=bounds
    # Padding for bilinear interpolation of border pixels.
    w,s=ll(origin,x0-12,z1+12);e,n=ll(origin,x1+12,z0-12)
    (stage/"tools").mkdir(parents=True,exist_ok=True)
    dump(stage/"tools/site.json",{"bbox":[w,s,e,n]})
    report=acquire_dem(stage)
    tiles={}
    for t in report["tiles"]:
        _,x,y=map(int,Path(t["file"]).stem.split("-"))
        with Image.open(stage/"data/raw/dem"/t["file"]) as im:tiles[x,y]=im.convert("RGB").copy()
    def value(i,j):
        r,g,b=tiles[i//256,j//256].getpixel((i%256,j%256));return r*256+g+b/256-32768
    def sample(lon,lat):
        u,v=merc(lon,lat,DEM_ZOOM);u-=.5;v-=.5
        i,j=math.floor(u),math.floor(v);a,b=u-i,v-j
        return (value(i,j)*(1-a)+value(i+1,j)*a)*(1-b)+(value(i,j+1)*(1-a)+value(i+1,j+1)*a)*b
    N=81;values=[round(sample(*ll(origin,x0+(x1-x0)*i/(N-1),z0+(z1-z0)*j/(N-1))),3) for j in range(N) for i in range(N)]
    if min(values)<-50 or max(values)>500 or max(values)-min(values)<.5:raise ValueError("invalid or flat DEM")
    report.update({"grid":N,"sampleCount":len(values),"min_m":min(values),"max_m":max(values),"world_bounds_m":bounds,"sampleSpacing_m":[(x1-x0)/(N-1),(z1-z0)/(N-1)],"citation":"https://registry.opendata.aws/terrain-tiles/","attribution":"https://github.com/tilezen/joerd/blob/master/docs/attribution.md","limitation":"Modern sampled bare-earth terrain proxy, not a 1938 surface survey or surveyed riverbed."})
    return {"n":N,"v":values},report
def horizon_dem(stage,origin,bounds):
    # Wider modern DEM, lower-resolution at zoom 12; separate nonplayable visual context.
    zoom=12; pad=3500; n=81
    x0,z0,x1,z1=bounds; outer=[x0-pad,z0-pad,x1+pad,z1+pad]
    w,north=ll(origin,outer[0]-40,outer[1]-40);e,south=ll(origin,outer[2]+40,outer[3]+40)
    u0,v0=merc(w,north,zoom);u1,v1=merc(e,south,zoom)
    tiles={}; records=[]; raw=stage/"horizon-dem";raw.mkdir()
    for x in range(math.floor(u0/256),math.floor(u1/256)+1):
        for y in range(math.floor(v0/256),math.floor(v1/256)+1):
            if len(tiles)>=16:raise ValueError("Horizon tile budget exceeded")
            url=f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{zoom}/{x}/{y}.png"
            b=get(url,limit=2_000_000)
            with Image.open(io.BytesIO(b)) as im:
                if im.format!="PNG" or im.size!=(256,256):raise ValueError("Invalid horizon DEM tile")
                tiles[x,y]=im.convert("RGB").copy()
            path=raw/f"{zoom}-{x}-{y}.png";path.write_bytes(b);records.append({"url":url,"sha256":sha(b),"file":path.name})
    def value(i,j):
        r,g,b=tiles[i//256,j//256].getpixel((i%256,j%256));return r*256+g+b/256-32768
    def sample(x,z):
        u,v=merc(*ll(origin,x,z),zoom);u-=.5;v-=.5
        i,j=math.floor(u),math.floor(v);a,b=u-i,v-j
        return (value(i,j)*(1-a)+value(i+1,j)*a)*(1-b)+(value(i,j+1)*(1-a)+value(i+1,j+1)*a)*b
    values=[round(sample(outer[0]+(outer[2]-outer[0])*i/(n-1),outer[1]+(outer[3]-outer[1])*j/(n-1)),3) for j in range(n) for i in range(n)]
    if not all(math.isfinite(v) and -50<=v<=1200 for v in values):raise ValueError("Invalid horizon heights")
    return {"n":n,"v":values,"bounds":outer},{"zoom":zoom,"tiles":records,"bounds":outer,"range":[min(values),max(values)],"limitation":"Modern regional DEM, approximate historical skyline; not a historical survey."}

def historic(stage,origin,bounds):
    w,n=ll(origin,bounds[0],bounds[1]);e,s=ll(origin,bounds[2],bounds[3])
    u0,v0=merc(w,n,HIST_ZOOM);u1,v1=merc(e,s,HIST_ZOOM)
    x0,x1=math.floor(u0/256),math.floor(u1/256);y0,y1=math.floor(v0/256),math.floor(v1/256)
    if (x1-x0+1)*(y1-y0+1)>20:raise ValueError("historical tile budget exceeded")
    raw=stage/"historical-tiles";raw.mkdir(exist_ok=True)
    mosaic=Image.new("RGBA",((x1-x0+1)*256,(y1-y0+1)*256));records=[]
    for x in range(x0,x1+1):
        for y in range(y0,y1+1):
            url=f"{HIST_BASE}/{HIST_ZOOM}/{x}/{y}.png";b=get(url,limit=2_000_000)
            with Image.open(io.BytesIO(b)) as im:
                if im.format!="PNG" or im.size!=(256,256):raise ValueError("invalid historical map tile")
                mosaic.paste(im.convert("RGBA"),((x-x0)*256,(y-y0)*256))
            f=raw/f"{HIST_ZOOM}-{x}-{y}.png";f.write_bytes(b);records.append({"url":url,"sha256":sha(b),"file":f.name})
    width,height=max(1,round(u1-u0)),max(1,round(v1-v0))
    # Resample in the local equirectangular frame. At this scale, use one strip per row
    # so nonlinear Web Mercator y does not introduce an extra affine distortion.
    img=Image.new("RGBA",(width,height))
    for j in range(height):
        lat=ll(origin,bounds[0],bounds[1]+(bounds[3]-bounds[1])*(j+.5)/height)[1]
        vv=merc(w,lat,HIST_ZOOM)[1]-y0*256
        row=mosaic.transform((width,1),Image.Transform.AFFINE,((u1-u0)/width,0,u0-x0*256,0,1,vv-.5),resample=Image.Resampling.BILINEAR)
        img.paste(row,(0,j))
    coverage=sum(img.getchannel("A").histogram()[1:])/(width*height)
    if coverage<.80:raise ValueError("Historical raster coverage below 80%")
    img.save(stage/"historical-reference.png")
    return {"source":"서울역사박물관 소장, 대경성정도 제5호 (1936), 1:6000","license":"KOGL Type 1 (attribution)","mapwarper":"https://mapwarper.h-gis.jp/maps/3898/metadata?locale=en","export":"https://mapwarper.h-gis.jp/maps/3898/export?locale=en","registration":"third-party georeference, 3 control points, independently unvalidated residuals; not surveyed","width":width,"height":height,"coverage":round(coverage,4),"sha256":sha((stage/"historical-reference.png").read_bytes()),"tiles":records,"bounds":bounds}
def clip(a,b,bounds):
    x0,z0,x1,z1=bounds;dx=b[0]-a[0];dz=b[1]-a[1];lo,hi=0.,1.
    for p,q in ((-dx,a[0]-x0),(dx,x1-a[0]),(-dz,a[1]-z0),(dz,z1-a[1])):
        if p==0:
            if q<0:return None
            continue
        t=q/p
        if p<0:lo=max(lo,t)
        else:hi=min(hi,t)
        if lo>hi:return None
    return [[round(a[0]+t*dx,2),round(a[1]+t*dz,2)] for t in (lo,hi)]
def map_xml_to_overpass(raw):
    """Convert official API map response into way geometry; reject missing nodes."""
    root=ET.fromstring(raw)
    if root.tag!="osm" or root.get("version")!="0.6":raise ValueError("invalid OSM API response")
    nodes={n.get("id"):{"lon":float(n.get("lon")),"lat":float(n.get("lat"))} for n in root.findall("node")}
    elements=[]
    for w in root.findall("way"):
        tags={t.get("k"):t.get("v") for t in w.findall("tag")}
        if "highway" not in tags and not ("waterway" in tags and tags.get("name")=="청계천"):continue
        refs=[n.get("ref") for n in w.findall("nd")]
        if len(refs)<2 or any(r not in nodes for r in refs):raise ValueError("incomplete source way "+w.get("id","?"))
        elements.append({"type":"way","id":int(w.get("id")),"tags":tags,"geometry":[nodes[r] for r in refs]})
    return {"elements":elements}
def may_fallback(exc):
    # Only transport or upstream gateway failures, never permission/quota responses.
    if isinstance(exc,HTTPError):return exc.code in (502,503,504)
    return isinstance(exc,(URLError,TimeoutError))
def osm_roads(stage,origin,bounds):
    w,n=ll(origin,bounds[0],bounds[1]);e,s=ll(origin,bounds[2],bounds[3])
    bbox=",".join(f"{v:.7f}" for v in (s,w,n,e))
    query=f'[out:json][timeout:45];(way["highway"]({bbox});way["waterway"]["name"="청계천"]({bbox}););out geom;'
    endpoint=OSM;request=query;rawfile="osm-reference.json"
    fallback_reason=None
    try:
        raw=get(OSM,urllib.parse.urlencode({"data":query}).encode())
    except (HTTPError,URLError,TimeoutError) as exc:
        if not may_fallback(exc):raise
        fallback_reason=f"HTTP {exc.code}" if isinstance(exc,HTTPError) else type(exc).__name__
        print("Overpass unavailable:",fallback_reason,flush=True)
        # One bounded ordinary public read from the official OSM API.
        if (e-w)*(n-s)>.002:raise ValueError("official API fallback bbox too large")
        endpoint=OSM_MAP;request=",".join(f"{v:.7f}" for v in (w,s,e,n))
        raw=get(endpoint+"?bbox="+request,limit=12_000_000);rawfile="osm-reference.osm"
    (stage/rawfile).write_bytes(raw)
    data=map_xml_to_overpass(raw) if endpoint==OSM_MAP else json.loads(raw)
    if data.get("remark") or not data.get("elements"):raise ValueError("incomplete Overpass response")
    types={"primary","secondary","tertiary","residential","unclassified","service","living_street","pedestrian","footway","path","track","cycleway","steps"}
    def project(p):return [(p["lon"]-origin["lon"])*111320*math.cos(math.radians(origin["lat"])),(origin["lat"]-p["lat"])*110574]
    roads=[];excluded=0
    for e in data["elements"]:
        tags=e.get("tags",{});kind=tags.get("highway")
        water=tags.get("waterway") and tags.get("name")=="청계천"
        if water:kind="waterway"
        if (kind not in types and kind!="waterway") or tags.get("access") in {"no","private","customers","permit"} or tags.get("foot")=="no" or tags.get("service") in {"driveway","parking_aisle"} or tags.get("tunnel") not in (None,"no") or tags.get("covered")=="yes":
            excluded+=1;continue
        # Retain source geometry and IDs. A current bridge is not a measured 1938 deck.
        geo=[project(p) for p in e.get("geometry",[])];parts=[]
        for a,b in zip(geo,geo[1:]):
            seg=clip(a,b,bounds)
            if not seg or seg[0]==seg[1]:continue
            if parts and parts[-1][-1]==seg[0]:parts[-1].append(seg[1])
            else:parts.append(seg)
        for i,p in enumerate(parts):
            roads.append({"id":f"osm-{e['id']}-{i}","osm":e["id"],"t":kind,"p":p,"referenceName":tags.get("name",""),"referenceBridge":tags.get("bridge") not in (None,"no"),"historicalEvidence":"modern OSM comparison geometry, historical alignment unverified"})
    named=[r for r in roads if r["referenceName"]=="종로" and r["t"]!="waterway"]
    if len(roads)<30 or not named:raise ValueError("insufficient real road geometry or Jongno missing")
    return roads,{"source":"OpenStreetMap contributors","license":"ODbL 1.0","url":"https://www.openstreetmap.org/copyright","endpoint":endpoint,"fallbackReason":fallback_reason,"query":request,"rawFile":rawfile,"snapshot":data.get("osm3s",{}).get("timestamp_osm_base"),"retrievedAt":datetime.now(timezone.utc).isoformat(),"rawSha256":sha(raw),"roads":len(roads),"namedJongno":len(named),"excludedWays":excluded,"limitation":"Contemporary centerlines only; modern construction and historical alignment are not equivalent."}
def optional_archive_sources(stage):
    """One bounded public download per source; QA evidence only, not site assets."""
    import csv
    records=[]
    sources=[
      ("mapwarper-gcps.csv","https://mapwarper.h-gis.jp/maps/3898/gcps.csv",100_000),
      ("umigwan-1937.gif","https://upload.wikimedia.org/wikipedia/commons/1/13/Umigwan_%281937%29.gif",3_000_000)]
    for name,url,limit in sources:
        record={"url":url,"file":name,"status":"unavailable"}
        try:
            request=urllib.request.Request(url,headers={"User-Agent":"ETAVERSE-WILD-RPG/1.0 (https://github.com/yj-yu/wild-rpg)"})
            with urllib.request.urlopen(request,timeout=15) as response:
                raw=response.read(limit+1)
            if not raw or len(raw)>limit:raise ValueError("empty or oversized source")
            if name.endswith(".csv"):
                rows=list(csv.reader(io.StringIO(raw.decode("utf-8-sig"))))
                if len(rows)<2 or any("<html" in cell.lower() for row in rows[:2] for cell in row):raise ValueError("not a CSV export")
                record.update({"rowsIncludingHeader":len(rows),"limitation":"Third-party points; not independently verified."})
            else:
                if hashlib.sha1(raw).hexdigest()!="0960a2a1c530fbe9d89463ddd8b32e2fcef65d68":raise ValueError("Commons checksum differs")
                with Image.open(io.BytesIO(raw)) as image:
                    if image.format!="GIF" or image.size!=(1445,1194):raise ValueError("unexpected archive dimensions")
                    image.verify()
                record.update({"dimensions":[1445,1194],"license":"KOGL Type 1; 서울역사박물관 소장","limitation":"File validated, not visually traced."})
            (stage/name).write_bytes(raw)
            record.update({"status":"acquired","sha256":sha(raw)})
        except (OSError,ValueError,URLError,csv.Error) as exc:
            record["errorType"]=type(exc).__name__
        records.append(record)
    dump(stage/"optional-archive-sources.json",records)
    return records

def run(stage):
    stage=Path(stage);stage.mkdir(parents=True,exist_ok=False)
    src=json.loads((ROOT/"historical-map/jongno-anchors.json").read_text(encoding="utf-8"))
    origin,bounds=src["origin"],src["bounds"]
    hm,dem=assemble_dem(stage,origin,bounds);history=historic(stage,origin,bounds);roads,osm=osm_roads(stage,origin,bounds)
    horizon,horizon_report=horizon_dem(stage,origin,bounds)
    optional=optional_archive_sources(stage)
    dump(stage/"geography.json",{"hm":hm,"horizon":horizon,"roads":roads,"provenance":{"acquiredAt":datetime.now(timezone.utc).isoformat(),"dem":dem,"horizon":horizon_report,"historic":history,"osm":osm,"optionalArchiveSources":optional,"origin":origin,"bounds":bounds}})
    print("actual DEM",dem["sampleCount"],dem["min_m"],dem["max_m"],"historical coverage",history["coverage"],"OSM roads",osm["roads"])
if __name__=="__main__":run(sys.argv[1])
