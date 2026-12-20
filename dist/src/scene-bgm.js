/* 사연(絲緣) 있음 | Scene score. Shares the game's Web Audio context and master. */
(function (lib) {
  'use strict';
  const base = new URL('../assets/bgm/', document.currentScript.src);
  const fileURL = name => new URL(name, base);
  async function request(name, signal) {
    const res = await fetch(fileURL(name), {signal});
    if (!res.ok) throw new Error(name + ' (HTTP ' + res.status + ')');
    return res;
  }
  lib.createSceneBGM = function createSceneBGM() {
    let ctx, bus, enabled = false, screen = 'title', result = '';
    let map, loadingMap, playing, inflight, paused, scheduled = false;
    const cache = new Map();
    const warn = err => console.warn('[Sayeon BGM]', err.message || err);
    function config() {
      if (!loadingMap) {
        loadingMap = request('scene-map.json').then(r => r.json()).then(data => {
          map = data;
          schedule();
        }).catch(e => { loadingMap = null; warn(e); });
      }
    }
    function stop(voice, seconds) {
      if (!voice) return;
      const now = ctx.currentTime, g = voice.level.gain;
      // Keep an interrupted fade continuous even during rapid navigation.
      const progress = Math.min(1, Math.max(0, (now - voice.began) / voice.fade));
      g.cancelScheduledValues(now);
      g.setValueAtTime(voice.volume * progress, now);
      g.linearRampToValueAtTime(0, now + seconds);
      voice.source.stop(now + seconds + .005);
    }
    function cancelPending() {
      if (inflight) inflight.controller.abort();
      inflight = null;
    }
    function play(key, track, buffer) {
      const now = ctx.currentTime;
      const duration = Math.max(.05, Math.min(3, Number(map.fadeSeconds) || .8));
      const fade = playing ? duration : .32;
      const volume = Math.min(1, Math.max(0, track.gain ?? .8));
      const source = ctx.createBufferSource(), level = ctx.createGain();
      source.buffer = buffer;
      source.loop = true;
      source.loopStart = 0;
      source.loopEnd = Math.min(track.seconds || buffer.duration, buffer.duration);
      source.connect(level);
      level.connect(bus);
      source.onended = () => { source.disconnect(); level.disconnect(); };
      level.gain.setValueAtTime(0, now);
      level.gain.linearRampToValueAtTime(volume, now + fade);
      const offset = paused?.key === key ? paused.offset % source.loopEnd : 0;
      paused = null;
      source.start(now, offset);
      stop(playing, duration);
      playing = {key, source, level, began: now, offset, fade, volume};
    }
    async function sync() {
      scheduled = false;
      if (!ctx || !enabled) return;
      if (!map) { config(); return; }
      const route = map.screens[screen];
      const key = typeof route === 'string' ? route : route?.[result] || route?.default;
      const track = map.tracks[key];
      if (inflight?.key === key && inflight) return;
      cancelPending();
      if (!track) { stop(playing, .3); playing = null; return; }
      if (playing?.key === key) return;
      const job = {key, controller: new AbortController()};
      inflight = job;
      try {
        let buffer = cache.get(key);
        if (!buffer) {
          const response = await request(track.file, job.controller.signal);
          const data = await response.arrayBuffer();
          if (job !== inflight) return;
          buffer = await ctx.decodeAudioData(data);
          if (job !== inflight || !enabled) return;
        }
        cache.delete(key);
        cache.set(key, buffer);
        while (cache.size > 2) cache.delete(cache.keys().next().value);
        play(key, track, buffer);
      } catch (err) {
        if (job === inflight && err.name !== 'AbortError') {
          stop(playing, .35); playing = null;
          warn(err);
        }
      } finally {
        if (job === inflight) inflight = null;
      }
    }
    function schedule() {
      if (scheduled) return;
      scheduled = true;
      queueMicrotask(() => sync().catch(warn));
    }
    // Load just the small map on page load. Audio starts on an allowed gesture.
    config();
    return {
      audio(context, master, on) {
        ctx = context; bus = master; enabled = on;
        if (!enabled) {
          cancelPending();
          if (playing) {
            paused = {key: playing.key, offset: playing.offset + ctx.currentTime - playing.began};
            stop(playing, 0);
            playing = null;
          }
        } else schedule();
      },
      scene(next, outcome) {
        screen = next;
        result = outcome;
        schedule();
      }
    };
  };
})(window.Sayeon ||= {});
