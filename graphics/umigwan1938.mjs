// Original interpretive model. AKS records a two-storey brick theatre at Gwancheol 89.
// No 1937 photograph traced; frontage, window count, roof, dimensions and orientation are estimates.
export function buildUmigwan1938(){
 const parts=[],add=(id,x,y,z,w,h,d,material)=>parts.push({id,center:[x,y,z],size:[w,h,d],material});
 add('shell',0,5,0,24,10,28,'period-brick');
 add('plinth',0,.18,0,24.16,.36,28.16,'stone');
 add('roof',0,10.08,0,24.3,.16,28.3,'roof');
 for(const y of [4.65,9.75]){
  add('front-cornice-'+y,0,y,-14.13,24.42,.24,.32,'cream-trim');
  for(const x of [-12.08,12.08])add('side-cornice-'+x+'-'+y,x,y,0,.22,.24,28,'cream-trim');
 }
 for(const x of [-11.35,-5.9,0,5.9,11.35]){
  add('pilaster-'+x,x,7.18,-14.17,.32,4.8,.32,'period-brick');
  add('capital-'+x,x,9.45,-14.28,.58,.18,.35,'cream-trim');
 }
 for(const x of [-9,-6,-3,3,6,9]){
  add('surround-'+x,x,7.22,-14.2,1.72,2.55,.34,'cream-trim');
  add('glass-'+x,x,7.22,-14.41,1.38,2.2,.12,'dark-glass');
  add('mullion-'+x,x,7.22,-14.5,.08,2.2,.08,'wood');
  add('transom-'+x,x,7.7,-14.5,1.38,.08,.08,'wood');
  add('sill-'+x,x,6,-14.43,1.9,.17,.35,'stone');
  // Layered timber sash, lintel drip and sill lip: original illustrative joinery.
  // All pieces stay within the existing facade envelope; no collision change.
  for(const side of [-1,1])add('sash-stile-'+x+'-'+side,x+side*.64,7.22,-14.52,.10,2.2,.09,'wood');
  for(const yy of [6.17,8.27])add('sash-rail-'+x+'-'+yy,x,yy,-14.52,1.38,.10,.09,'wood');
  add('lintel-drip-'+x,x,8.56,-14.39,1.88,.13,.40,'cream-trim');
  add('sill-lip-'+x,x,5.94,-14.57,1.96,.07,.16,'stone');
 }
 for(const x of [-3.5,0,3.5]){
  add('entrance-frame-'+x,x,2.25,-14.18,2.6,3.64,.4,'cream-trim');
  add('door-'+x,x,2.12,-14.43,2.15,3.3,.16,'wood');
  add('door-glass-'+x,x,2.62,-14.54,1.72,1.36,.08,'dark-glass');
  add('door-divider-'+x,x,2.12,-14.61,.09,3.3,.08,'wood');
  for(const side of [-1,1]){
   add('door-stile-'+x+'-'+side,x+side*.91,2.12,-14.61,.12,3.3,.08,'wood');
   add('door-panel-'+x+'-'+side,x+side*.52,1.20,-14.54,.76,1.04,.09,'wood');
   add('door-handle-'+x+'-'+side,x+side*.16,1.37,-14.65,.06,.16,.07,'bronze');
  }
  add('door-kickrail-'+x,x,.59,-14.59,2.12,.13,.10,'wood');
 }
 for(const x of [-8.8,8.8]){
  add('poster-frame-'+x,x,2.3,-14.2,1.85,2.55,.24,'wood');
  add('poster-blank-'+x,x,2.3,-14.35,1.58,2.28,.08,'cream-plaster');
 }
 for(const x of [-12,12])for(const z of [-9,-3,3,9]){
  add('side-window-frame-'+x+'-'+z,x*1.009,7.3,z,.24,2.12,1.5,'cream-trim');
  add('side-window-'+x+'-'+z,x*1.024,7.3,z,.12,1.8,1.22,'dark-glass');
 }
 add('canopy',0,4.25,-15.03,11,.24,2.1,'wood');
 add('canopy-edge',0,4.25,-16.12,11.12,.28,.16,'cream-trim');
 for(const x of [-4,-2,0,2,4])add('canopy-lamp-'+x,x,4.07,-15.63,.2,.12,.2,'lamp');
 return {id:'umigwan-1938',parts,documentedEarlierStoreys:2,periodName:'優美館',dimensionsStatus:'illustrative',sourceIds:['umigwanAKS','umigwan1937']};
}
