// Original score: no sampled recordings, no recreation of any drama theme.
// User gesture is required; off by default, no external audio dependencies.
export function installWildMusic(K){
 const L=window.I18N.L;let ctx=null,gain=null,enabled=false,pending=false,next=0,step=0,timer=null,volume=0.7;
 const chords=[[45,52,57,60],[43,50,55,59],[41,48,53,57],[40,47,52,56],[45,52,57,60],[48,55,60,64],[43,50,55,59],[40,47,52,56]];
 const melody=[69,null,67,64,65,null,64,62,60,64,null,65,64,62,59,null,69,72,71,67,65,null,64,60,62,67,null,64,59,62,64,null];
 const hz=n=>440*Math.pow(2,(n-69)/12);
 const targetGain=()=>Math.max(0,Math.min(1,volume))*0.38;
 function note(n,t,d,amp,type){
  if(n==null||!ctx)return;const o=ctx.createOscillator(),g=ctx.createGain();o.type=type;o.frequency.value=hz(n);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(amp,t+.025);g.gain.exponentialRampToValueAtTime(.0001,t+d);
  o.connect(g);g.connect(gain);o.start(t);o.stop(t+d+.03);
 }
 function schedule(){
  if(!enabled||!ctx||ctx.state!=="running")return;
  if(next<ctx.currentTime)next=ctx.currentTime+.05;
  while(next<ctx.currentTime+.22){const battle=!!K.wildFight?.active||!!K.wildBrawl?.engaged,night=!!K.clock?.night,beat=battle?.29:.48;
   const i=step%32,chord=chords[Math.floor(i/4)];
   if(i%4===0){note(chord[0],next,beat*3.8,.045,"triangle");note(chord[2],next,beat*3.7,.025,"sine");}
   note(chord[1+(i%3)],next,beat*.8,.035,"triangle");
   note(melody[i],next,beat*.92,night?.045:.065,"sine");
   if(battle&&i%2===0)note(chord[0]-12,next,.12,.055,"triangle");
   step++;next+=beat;
  }
 }
 function setVolume(v){
  if(typeof v!=="number"||!Number.isFinite(v))return;
  volume=Math.max(0,Math.min(1,v));
  if(enabled&&ctx&&gain){gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setTargetAtTime(targetGain(),ctx.currentTime,.04);}
 }
 function stop(){enabled=false;if(timer!==null){clearInterval(timer);timer=null;}if(ctx&&gain){gain.gain.cancelScheduledValues(ctx.currentTime);gain.gain.setTargetAtTime(0,ctx.currentTime,.04);}button.textContent=L("음악 꺼짐","Music off");}
 async function toggle(){
  if(enabled){stop();return;}if(pending)return;const C=window.AudioContext||window.webkitAudioContext;if(!C){K.toast(L("이 브라우저에서 음악을 재생할 수 없습니다.","Audio unavailable in this browser."));return;}
  pending=true;try{if(!ctx){ctx=new C();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);}await ctx.resume();enabled=true;gain.gain.setTargetAtTime(targetGain(),ctx.currentTime,.08);next=ctx.currentTime+.05;step=0;timer=setInterval(schedule,100);schedule();button.textContent=L("음악 켜짐","Music on");}catch{stop();}finally{pending=false;}
 }
 const button=K.addButton("b-wild-music",L("음악 꺼짐","Music off"),L("창작 시대극 배경음악 재생/중지","Toggle original period-drama score"),toggle);
 document.addEventListener("visibilitychange",()=>{if(document.hidden&&enabled)stop();});addEventListener("pagehide",stop);
 K.wildMusic={get enabled(){return enabled},get volume(){return volume},setVolume,source:"Original synthesized score; no drama OST"};
 return K.wildMusic;
}
