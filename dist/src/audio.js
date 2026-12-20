(function(lib){
"use strict";
let context;
let master;
let rain;

function soundEnabled(enabled, gesture = false) {
  if (enabled && gesture && !context) {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    context = new Audio();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);

    const buffer = context.createBuffer(1, context.sampleRate * 3, context.sampleRate);
    const samples = buffer.getChannelData(0);
    let low = 0;
    for (let index = 0; index < samples.length; index++) {
      low = low * 0.96 + (Math.random() - 0.5) * 0.04;
      samples[index] = low * 1.45 + (Math.random() - 0.5) * 0.05;
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    rain = context.createGain();
    rain.gain.value = 0;
    source.connect(rain).connect(master);
    source.start();
  }
  if (!context) return;
  if (enabled && gesture) context.resume().catch(() => {});
  master.gain.setTargetAtTime(enabled ? 0.58 : 0, context.currentTime, 0.06);
}

function rainAtDoor(doorOpen) {
  if (rain) rain.gain.setTargetAtTime(doorOpen ? 0.62 : 0.24, context.currentTime, doorOpen ? 1.35 : .6);
}

function cue(kind) {
  if (!context || context.state !== "running") return;
  const now = context.currentTime;
  if (kind === "bell" || kind === "start") {
    for (const [frequency, volume, decay] of [[819, .12, .65], [1318, .045, .49], [2081, .023, .33]]) {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      oscillator.frequency.value = kind === "start" ? frequency / 2 : frequency;
      envelope.gain.setValueAtTime(volume, now);
      envelope.gain.exponentialRampToValueAtTime(.0001, now + decay);
      oscillator.connect(envelope).connect(master);
      oscillator.start(now);
      oscillator.stop(now + decay);
    }
    return;
  }
  const duration = kind === "snip" ? .09 : .17;
  const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index++) {
    const time = index / samples.length;
    samples[index] = (Math.random() - .5) * (1 - time) ** 2 * (kind === "snip" ? .42 : .22);
  }
  const source = context.createBufferSource();
  const tone = context.createBiquadFilter();
  tone.type = "bandpass";
  tone.frequency.value = { snip: 2900, paper: 1500, slack: 450, stitch: 820 }[kind] ?? 1000;
  source.buffer = buffer;
  source.connect(tone).connect(master);
  source.start(now);
}


let mode='',timer,index=0;
function music(next){
 if(!context||mode===next)return;
 clearInterval(timer);mode=next;index=0;
 if(!mode)return;
 const work=mode==='work',notes=work?[146.83,220,293.66,349.23,329.63,220,174.61,196]:[130.81,196,246.94,293.66,220,196,164.81,146.83];
 function play(){
  const osc=context.createOscillator(),gain=context.createGain(),now=context.currentTime;
  osc.frequency.value=notes[index++%notes.length];gain.gain.value=0;
  gain.gain.linearRampToValueAtTime(.052,now+.48);gain.gain.exponentialRampToValueAtTime(.0001,now+4);
  osc.connect(gain).connect(master);osc.start();osc.stop(now+4)
 }
 play();timer=setInterval(play,work?1420:1730)
}
Object.assign(lib, {music,soundEnabled, rainAtDoor, cue});
})(window.Sayeon ||= {});
