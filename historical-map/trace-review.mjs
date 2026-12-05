import {draftFeature,restoreDraft,registrationResiduals} from './trace-geometry.mjs';
const map=document.querySelector('#map'),status=document.querySelector('#status'),kind=document.querySelector('#kind'),ns='http://www.w3.org/2000/svg';
const svg=(tag,attrs)=>{const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);return e};
let points=[],features=[];
async function init(){
 const response=await fetch('../map-provenance.json');if(!response.ok)throw Error('Missing map provenance');
 const provenance=await response.json(),image=new Image();image.src='../historical-reference.png';await image.decode();
 const w=image.naturalWidth,h=image.naturalHeight,bounds=provenance.bounds;
 if(!provenance.historic?.sha256||!Array.isArray(bounds)||bounds.length!==4)throw Error('Missing raster identity');
 map.setAttribute('viewBox','0 0 '+w+' '+h);map.setAttribute('width',w);map.setAttribute('height',h);
 map.append(svg('image',{href:image.src,width:w,height:h}));const layer=svg('g',{'pointer-events':'none'});map.append(layer);
 function draw(){
   layer.replaceChildren();
   for(const f of features)layer.append(svg(f.kind==='parcel'?'polygon':'polyline',{points:f.pixelPoints.map(p=>p.join(',')).join(' '),fill:f.kind==='parcel'?'#257d9e44':'none',stroke:'#08738f','stroke-width':1.8,'vector-effect':'non-scaling-stroke'}));
   if(points.length)layer.append(svg('polyline',{points:points.map(p=>p.join(',')).join(' '),fill:'none',stroke:'#a72414','stroke-width':2,'vector-effect':'non-scaling-stroke'}));
   for(const [x,y] of points)layer.append(svg('circle',{cx:x,cy:y,r:2.5,fill:'#a72414'}));
   status.textContent=features.length+' 초안 / drafts · '+points.length+' 점 / points';
 }
 map.addEventListener('click',e=>{const p=map.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(map.getScreenCTM().inverse());if(q.x>=0&&q.y>=0&&q.x<=w&&q.y<=h){points.push([q.x,q.y]);draw()}});
 document.querySelector('#undo').onclick=()=>{points.pop();draw()};
 document.querySelector('#remove').onclick=()=>{features.pop();draw()};
 document.querySelector('#finish').onclick=()=>{try{features.push(draftFeature(kind.value,points,w,h,bounds));points=[];draw()}catch(e){status.textContent=e.message}};
 document.querySelector('#export').onclick=()=>{if(!features.length){status.textContent='No completed features / 완성된 형상 없음';return}const data={schema:'wild-historical-trace-draft-v1',coordinateFrame:'local east x/south z metres; NOT WGS84 GeoJSON',sourceRasterSha256:provenance.historic.sha256,sourceId:'parcel1936Warper',bounds,dimensions:[w,h],historicalRegistrationIndependentlyVerified:false,features};const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='jongno-1936-draft.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 document.querySelector('#import').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>5000000)throw Error('Draft exceeds 5 MB');const restored=restoreDraft(JSON.parse(await f.text()),provenance.historic.sha256,w,h,bounds);if((features.length||points.length)&&!window.confirm('Replace current draft? / 현재 초안을 교체할까요?'))return;features=restored;points=[];draw();}catch(err){status.textContent=err.message;}finally{e.target.value='';}};
 document.querySelector('#checks').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;if(f.size>100000)throw Error('Check file exceeds 100 KB');const data=JSON.parse(await f.text());if(data.sourceRasterSha256!==provenance.historic.sha256)throw Error('Check file source mismatch');document.querySelector('#residuals').textContent=JSON.stringify(registrationResiduals(data.checks,w,h,bounds),null,2);}catch(err){document.querySelector('#residuals').textContent=err.message;}finally{e.target.value='';}};
 draw();
}
init().catch(e=>status.textContent='지도 미확보 / Raster unavailable: '+e.message);
