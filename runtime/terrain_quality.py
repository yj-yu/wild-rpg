"""Conservative terrain presentation; retain every original DEM sample separately."""
import math, statistics

def clean_dem(hm,bounds):
    n=hm["n"]; raw=hm["v"]
    if n<3 or len(raw)!=n*n or not all(math.isfinite(v) for v in raw):raise ValueError("invalid DEM")
    dx=(bounds[2]-bounds[0])/(n-1); dz=(bounds[3]-bounds[1])/(n-1)
    values=list(raw);changes=[]
    # Only remove an isolated extreme where all adjacent samples agree within 7 m.
    # A real ridge or hillside with several elevated neighbors stays untouched.
    for j in range(1,n-1):
        for i in range(1,n-1):
            k=j*n+i
            neighbors=[raw[(j+b)*n+i+a] for b in (-1,0,1) for a in (-1,0,1) if a or b]
            mid=statistics.median(neighbors)
            if max(neighbors)-min(neighbors)<=7 and abs(raw[k]-mid)>max(10,min(dx,dz)*1.4):
                values[k]=round(mid,3);changes.append({"index":k,"raw":raw[k],"rendered":values[k]})
    return {"n":n,"v":values},{"method":"isolated sample filter; 1:1 vertical scale; no general flattening","adjustments":changes,"rawRange":[min(raw),max(raw)],"renderedRange":[min(values),max(values)]}
