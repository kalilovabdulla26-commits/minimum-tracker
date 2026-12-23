// Recorded-style audio made with ElevenLabs; plays on the host screen only
const Music = (() => {
  const FILES = {
    lobby: { gain: 0.6, loop: 15.17 },
    think: { gain: 0.7, loop: 14.47 },
    chime: { gain: 1 }, roll: { gain: 0.9 }, tada: { gain: 0.9 }, win: { gain: 1 }
  };
  const raw = {}, buf = {};
  let ac = null, out = null, cur = null, token = 0, sfx = [], vol = 0.6, muted = false;
  try { const v = localStorage.getItem('quiz_vol'); if (v !== null) vol = Number(v); muted = localStorage.getItem('quiz_mute') === '1'; } catch {}
  const level = () => (muted ? 0 : vol);
  function fetchRaw(n) {
    if (!raw[n]) raw[n] = fetch('/audio/' + n + '.mp3').then(r => { if (!r.ok) throw new Error('audio'); return r.arrayBuffer(); }).catch(e => { delete raw[n]; throw e; });
    return raw[n];
  }
  function decode(n) {
    if (!buf[n]) buf[n] = fetchRaw(n).then(a => new Promise((ok, no) => ac.decodeAudioData(a.slice(0), ok, no))).catch(e => { delete buf[n]; throw e; });
    return buf[n];
  }
  function init() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return false;
      ac = new C();
      out = ac.createGain(); out.gain.value = level();
      const lim = ac.createDynamicsCompressor(); lim.threshold.value = -6; lim.ratio.value = 12;
      out.connect(lim); lim.connect(ac.destination);
      Object.keys(FILES).forEach(n => decode(n).catch(() => {}));
    }
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    return true;
  }
  function fade(v, sec) {
    const t = ac.currentTime;
    v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0, t, sec / 3);
    try { v.src.stop(t + sec * 2); } catch {}
  }
  function voice(n, b, when) {
    const src = ac.createBufferSource(), g = ac.createGain(), f = FILES[n];
    src.buffer = b; g.gain.value = f.gain;
    if (f.loop) { src.loop = true; src.loopEnd = Math.min(f.loop, b.duration); }
    src.connect(g); g.connect(out); src.start(when);
    return { src, g };
  }
  function stop() {
    token++;
    if (cur && cur.src) fade(cur, 0.25);
    cur = null;
    sfx.forEach(v => fade(v, 0.15)); sfx = [];
  }
  function start(n, delayMs) {
    stop();
    if (!init()) return;
    const my = token, at = performance.now() + (delayMs || 0);
    cur = { name: n };
    decode(n).then(b => {
      if (my !== token) return;
      cur = { name: n, ...voice(n, b, ac.currentTime + Math.max(0, at - performance.now()) / 1000) };
    }).catch(() => { if (my === token) cur = null; });
  }
  function play(n) {
    if (!init()) return;
    sfx.forEach(v => fade(v, 0.08)); sfx = [];
    const my = token;
    decode(n).then(b => { if (my === token) sfx.push(voice(n, b, ac.currentTime)); }).catch(() => {});
  }
  function save() {
    if (out) out.gain.setTargetAtTime(level(), ac.currentTime, 0.05);
    try { localStorage.setItem('quiz_vol', vol); localStorage.setItem('quiz_mute', muted ? '1' : '0'); } catch {}
  }
  Object.keys(FILES).forEach(n => fetchRaw(n).catch(() => {}));
  return {
    init, start, stop, play,
    get muted() { return muted; }, get volume() { return vol; }, get playing() { return !!cur; }, get track() { return cur ? cur.name : ''; },
    get state() { return ac ? ac.state : 'none'; },
    probe() { const a = ac.createAnalyser(); out.connect(a); return () => { const d = new Float32Array(2048); a.getFloatTimeDomainData(d); return Math.max(...d.map(Math.abs)); }; },
    setMuted(v) { muted = v; save(); }, setVolume(v) { vol = v; if (v > 0) muted = false; save(); }
  };
})();
