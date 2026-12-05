// Original interpretive cinema model, not a traced 1938 photograph.
// AKS E0013595: three-storey brick conversion before 1919; name changed in 1940.
// 1934 renovation recorded; exact later elevation unknown. All dimensions, details and orientation estimated.
export function buildDanseongsa1938(){
 const parts=[],add=(id,x,y,z,w,h,d,material)=>parts.push({id,center:[x,y,z],size:[w,h,d],material});
 add('brick-shell',0,6.05,0,23,12.1,30,'period-brick');
 add('stone-plinth',0,.22,0,23.2,.44,30.2,'stone');
 for(const y of [4.25,8.25,12.05]){
   add('cornice-front-'+y,0,y,-15.15,23.35,.23,.34,'cream-trim');
   for(const x of [-11.55,11.55])add('cornice-side-'+x+'-'+y,x,y,0,.23,.23,30,'cream-trim');
 }
 add('parapet',0,12.38,-14.8,23,.55,.6,'period-brick');
 add('central-attic',0,12.65,-14.7,7.8,.9,.78,'period-brick');
 add('attic-cap',0,13.13,-14.7,8.2,.18,.9,'cream-trim');
 for(const x of [-9.4,-6.2,-3.1,0,3.1,6.2,9.4])for(const y of [6.25,10.25]){
   const id=x+'-'+y;
   add('window-surround-'+id,x,y,-15.17,1.65,2.48,.32,'cream-trim');
   add('window-glass-'+id,x,y,-15.36,1.35,2.13,.13,'dark-glass');
   add('window-mullion-'+id,x,y,-15.45,.085,2.12,.07,'wood');
   add('window-transom-'+id,x,y+.42,-15.45,1.35,.075,.07,'wood');
   add('window-sill-'+id,x,y-1.15,-15.44,1.82,.15,.32,'stone');
   // Original illustrative timber sash and masonry drip edges, not surveyed geometry.
   for(const side of [-1,1])add('sash-stile-'+id+'-'+side,x+side*.62,y,-15.46,.10,2.13,.09,'wood');
   for(const dy of [-1.01,1.01])add('sash-rail-'+id+'-'+dy,x,y+dy,-15.46,1.35,.10,.09,'wood');
   add('lintel-drip-'+id,x,y+1.29,-15.39,1.80,.11,.38,'cream-trim');
   add('sill-lip-'+id,x,y-1.21,-15.59,1.88,.07,.14,'stone');
 }
 for(const x of [-9.1,-5.5,-1.8,1.8,5.5,9.1]){
   add('entrance-frame-'+x,x,2.1,-15.18,2.42,3.45,.38,'cream-trim');
   add('entrance-door-'+x,x,1.95,-15.4,2.08,3.1,.19,'wood');
   add('entrance-transom-'+x,x,3.32,-15.53,1.84,.55,.09,'dark-glass');
   add('door-divider-'+x,x,1.95,-15.53,.09,2.56,.09,'wood');
   for(const side of [-1,1]){
     add('door-panel-'+x+'-'+side,x+side*.50,1.17,-15.53,.79,1.12,.10,'wood');
     add('door-glass-'+x+'-'+side,x+side*.50,2.43,-15.53,.76,1.12,.08,'dark-glass');
     add('door-handle-'+x+'-'+side,x+side*.15,1.58,-15.62,.06,.15,.10,'bronze');
   }
   add('door-kickrail-'+x,x,.48,-15.57,2.02,.12,.09,'wood');
 }
 for(const x of [-11.35,11.35])for(const z of [-10,-5,0,5,10])for(const y of [6.25,10.25])
   add('side-window-'+x+'-'+z+'-'+y,x*1.025,y,z,.25,1.85,1.24,'dark-glass');
 add('marquee',0,4.12,-16.0,12,.22,2.1,'wood');
 add('marquee-edge',0,4.12,-17.08,12.15,.29,.19,'cream-trim');
 for(const x of [-5.4,-3.6,-1.8,0,1.8,3.6,5.4])add('marquee-lamp-'+x,x,3.96,-16.6,.22,.13,.22,'lamp');
 return {id:'danseongsa-1938',parts,documentedEarlierStoreys:3,periodName:'團成社',dimensionsStatus:'illustrative',sourceIds:['danseongsaAKS','danseongsa1934']};
}
