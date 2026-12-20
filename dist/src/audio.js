(function(lib){
"use strict";
let context,master,rain,enabled=false,bgm=lib.createSceneBGM();
function soundEnabled(on,gesture=false){
 enabled=on;
 if(on&&gesture&&!context){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio)return;
  context=new Audio();
  master=context.createGain();master.gain.value=0;master.connect(context.destination);
  rain=context.createGain();rain.gain.value=0;rain.connect(master);
  // Two independent beds of rain, plus impacts with varying pitch and decay.
  const rate=24000,b=context.createBuffer(2,rate*13,rate);
  for(let ch=0;ch<2;ch++){
   const a=b.getChannelData(ch);let low=0,mid=0;
   for(let j=0;j<a.length;j++){
    const n=Math.random()*2-1;
    low+=.035*(n-low);mid+=.39*(n-mid);
    a[j]=.19*low+.047*mid+.009*n
   }
   for(let j=0;j<a.length;j+=1+Math.floor(Math.random()*165)){
    const near=Math.random()<.024,f=(near?420:1100)+Math.random()*2900;
    const vol=(near?.078:.021)*Math.random(),len=(near?1500:540)*(.45+Math.random());
    let v=0;
    for(let k=0;k<len;k++){
     v=.5*v+Math.random()-.5;
     a[(j+k)%a.length]+=vol*(1-k/len)**4*(v+Math.sin(k*f*(1+.00042*k)*6.283/rate)*.53)
    }
   }
  }
  const source=context.createBufferSource();source.buffer=b;source.loop=true;source.connect(rain);source.start();
  rainAtDoor("title")
 }
 if(!context)return;
 if(on&&gesture)context.resume().catch(()=>{});
 const t=context.currentTime;
 master.gain.cancelScheduledValues(t);
 master.gain.setValueAtTime(on?.72:0,t);
 bgm.audio(context,master,on);
}
function rainAtDoor(screen){
 if(!rain)return;
 const outdoors=screen==='arrival'||screen==='return';
 const level=outdoors?.27:['inside','entry','lock'].includes(screen)?.075:0;
 const t=context.currentTime;
 rain.gain.cancelScheduledValues(t);
 rain.gain.setTargetAtTime(level,t,outdoors?1.1:.18);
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
Object.assign(lib,{music,soundEnabled,rainAtDoor,cue});
})(window.Sayeon ||= {});
