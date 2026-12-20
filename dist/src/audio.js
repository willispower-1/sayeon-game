(function(lib){
"use strict";
let context,master,connected=false,enabled=false,bgm=lib.createSceneBGM();
function soundEnabled(on,gesture=false){
 enabled=on;
 if(on&&gesture&&!context){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  context=new Audio();
  master=context.createGain();master.gain.value=0;
 }
 if(!context)return;
 if(on&&!connected){master.connect(context.destination);connected=true}
 if(!on&&connected){master.disconnect();connected=false}
 if(on&&gesture)context.resume().catch(()=>{});
 const t=context.currentTime;
 master.gain.cancelScheduledValues(t);
 master.gain.setValueAtTime(on?.72:0,t);
 bgm.audio(context,master,on);
}
function tone(f,volume,decay,delay=0,attack=.004){
 const now=context.currentTime+delay,o=context.createOscillator(),e=context.createGain();
 o.frequency.value=f;e.gain.setValueAtTime(0,now);e.gain.linearRampToValueAtTime(volume,now+attack);
 e.gain.exponentialRampToValueAtTime(.0001,now+decay);
 o.connect(e).connect(master);o.start(now);o.stop(now+decay)
}
function noise(f,vol,duration,delay=0){
 const b=context.createBuffer(1,Math.ceil(context.sampleRate*duration),context.sampleRate),a=b.getChannelData(0);
 for(let j=0;j<a.length;j++)a[j]=(Math.random()-.5)*vol*(1-j/a.length)**2;
 const src=context.createBufferSource(),filter=context.createBiquadFilter();
 filter.type='bandpass';filter.frequency.value=f;src.buffer=b;src.connect(filter).connect(master);
 src.start(context.currentTime+delay)
}
function cue(kind){
 if(!enabled||!context)return;
 switch(kind){
 case 'step':
  tone(100+Math.random()*28,.097,.14);noise(465,.82,.105);noise(1460,.25,.15,.046);break;
 case 'flip':
  noise(730,.6,.24);tone(294,.09,.12);tone(438,.08,.14,.26);noise(1170,.55,.11,.26);break;
 case 'bell':
  noise(670,.95,.18);tone(145,.15,.19);
  for(const [f,v] of [[865,.21],[1320,.095],[2175,.056],[2690,.024]]){
   tone(f,v,1.45,.07);tone(f*1.012,v*.58,1.02,.27)
  }break;
 case 'start':tone(392,.09,1);tone(523,.065,1.3,.23);break;
 case 'tea':tone(1320,.045,.46);tone(1852,.034,.35,.07);break;
 default:noise(({snip:2900,paper:1500,stitch:820})[kind]||900,kind==='snip'?.46:.2,.14)
 }
}
function music(screen,outcome){bgm.scene(screen,outcome)}
Object.assign(lib,{music,soundEnabled,cue});
})(window.Sayeon ||= {});
