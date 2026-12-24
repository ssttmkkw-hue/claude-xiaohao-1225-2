/* 所有声音都由浏览器现场合成，没有音频文件。 */
const Sound = (() => {
  let ctx, master, ambBus, musBus, sfxBus, noiseBuf, ambNow = '', musNow = '', timer = 0, ambNodes = [], vol = .8;
  const ok = f => { if (ctx) try { f(); } catch (e) { /* 没有声音也能玩 */ } };
  const start = () => {
    if (ctx) { ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { ctx = new AC(); } catch (e) { return; }
    const bus = g => { const n = ctx.createGain(); n.gain.value = g; n.connect(master); return n; };
    master = ctx.createGain(); master.gain.value = vol; master.connect(ctx.destination);
    ambBus = bus(.5); musBus = bus(.34); sfxBus = bus(.6);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const a = ambNow, m = musNow; ambNow = musNow = ''; amb(a); music(m);
  };
  const noise = (type, freq, q, g) => {
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), n = ctx.createGain();
    s.buffer = noiseBuf; s.loop = true; f.type = type; f.frequency.value = freq; f.Q.value = q;
    n.gain.value = 0; n.gain.linearRampToValueAtTime(g, ctx.currentTime + 1.6);
    s.connect(f); f.connect(n); n.connect(ambBus); s.start(0, Math.random() * 2); ambNodes.push([s, n]);
    return n;
  };
  const hum = (freq, g) => {
    const o = ctx.createOscillator(), n = ctx.createGain(); o.type = 'triangle'; o.frequency.value = freq;
    n.gain.value = 0; n.gain.linearRampToValueAtTime(g, ctx.currentTime + 1); o.connect(n); n.connect(ambBus); o.start(); ambNodes.push([o, n]);
  };
  const amb = name => {
    if (name === ambNow) return; ambNow = name;
    ok(() => {
      const t = ctx.currentTime;
      ambNodes.forEach(([s, n]) => { n.gain.cancelScheduledValues(t); n.gain.setValueAtTime(n.gain.value, t); n.gain.linearRampToValueAtTime(0, t + 1); s.stop(t + 1.1); }); ambNodes = [];
      if (name === 'rain') { noise('highpass', 2600, .3, .07); noise('bandpass', 700, .5, .1); }
      if (name === 'city') { noise('lowpass', 320, .4, .3); noise('bandpass', 900, .8, .035); }
      if (name === 'hum') { hum(100, .05); hum(200, .022); noise('highpass', 5000, .2, .006); }
      if (name === 'wind') { const n = noise('bandpass', 420, 1.4, .16), l = ctx.createOscillator(), g = ctx.createGain(); l.frequency.value = .13; g.gain.value = .07; l.connect(g); g.connect(n.gain); l.start(); ambNodes.push([l, g]); }
    });
  };
  // 一个音：柔和的拨弦钢琴
  const note = (freq, at, len, g, bus = musBus, type = 'triangle') => {
    const o = ctx.createOscillator(), o2 = ctx.createOscillator(), n = ctx.createGain(), n2 = ctx.createGain(), f = ctx.createBiquadFilter();
    o.type = type; o2.type = 'sine'; o.frequency.value = freq; o2.frequency.value = freq * 2.003; n2.gain.value = .22;
    f.type = 'lowpass'; f.frequency.setValueAtTime(2400, at); f.frequency.exponentialRampToValueAtTime(500, at + len);
    n.gain.setValueAtTime(0, at); n.gain.linearRampToValueAtTime(g, at + .012); n.gain.exponentialRampToValueAtTime(.0008, at + len);
    o.connect(f); o2.connect(n2); n2.connect(f); f.connect(n); n.connect(bus); o.start(at); o2.start(at); o.stop(at + len + .1); o2.stop(at + len + .1);
  };
  const hz = m => 440 * 2 ** ((m - 69) / 12);
  const SCORE = {
    blue: { step: .62, bars: [[45, 57, 60, 64, 67, 64, 60, 57], [41, 53, 57, 60, 64, 60, 57, 53], [48, 55, 59, 64, 67, 64, 59, 55], [43, 55, 57, 62, 66, 62, 57, 55]], tune: [76, 0, 74, 0, 72, 0, 0, 71, 72, 0, 0, 69, 0, 0, 0, 0] },
    warm: { step: .5, bars: [[48, 55, 60, 64, 67, 64, 60, 55], [45, 52, 57, 60, 64, 60, 57, 52], [41, 53, 57, 60, 65, 60, 57, 53], [43, 50, 55, 59, 62, 59, 55, 50]], tune: [79, 0, 0, 76, 77, 0, 74, 0, 72, 0, 74, 76, 0, 0, 0, 0] }
  };
  const music = name => {
    if (name === musNow) return; musNow = name;
    ok(() => {
      clearInterval(timer);
      const t = ctx.currentTime; musBus.gain.cancelScheduledValues(t); musBus.gain.setValueAtTime(musBus.gain.value, t);
      const s = SCORE[name]; if (!s) { musBus.gain.linearRampToValueAtTime(0, t + 1.5); return; }
      musBus.gain.linearRampToValueAtTime(.34, t + .6);
      let i = 0, next = t + .7;
      const tick = () => {
        if (next < ctx.currentTime) next = ctx.currentTime + .1;
        while (next < ctx.currentTime + 1) {
          const bar = s.bars[(i >> 3) % 4], k = i % 8, swing = Math.random() * .02;
          if (k !== 5 || i % 3) note(hz(bar[k]), next + swing, k ? 2.2 : 3.6, k ? .1 : .2);
          const m = (i >> 5) % 2 ? s.tune[(i >> 1) % 16] : 0; if (m && i % 2 === 0) note(hz(m), next + swing, 2.6, .13);
          i++; next += s.step;
        }
      };
      tick(); timer = setInterval(tick, 300);
    });
  };
  const burst = (type, freq, q, len, g, at = 0) => {
    const t = ctx.currentTime + at, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), n = ctx.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q; n.gain.setValueAtTime(g, t); n.gain.exponentialRampToValueAtTime(.001, t + len);
    s.connect(f); f.connect(n); n.connect(sfxBus); s.start(t, Math.random()); s.stop(t + len + .05);
  };
  const SFX = {
    chime() { const t = ctx.currentTime; [[76, 0], [83, .2], [80, .4], [88, .62]].forEach(([m, d]) => note(hz(m), t + d, .9, .3, sfxBus, 'sine')); },
    bell() { const t = ctx.currentTime; [[96, 0], [99, .09], [96, .24], [99, .36]].forEach(([m, d], i) => note(hz(m), t + d, 1.1, .2 - i * .035, sfxBus, 'sine')); },
    whistle() { const t = ctx.currentTime, o = ctx.createOscillator(), l = ctx.createOscillator(), lg = ctx.createGain(), n = ctx.createGain(); o.frequency.value = 2350; l.frequency.value = 34; lg.gain.value = 130; l.connect(lg); lg.connect(o.frequency); n.gain.setValueAtTime(0, t); n.gain.linearRampToValueAtTime(.13, t + .03); n.gain.setValueAtTime(.13, t + .4); n.gain.linearRampToValueAtTime(0, t + .5); o.connect(n); n.connect(sfxBus); o.start(t); l.start(t); o.stop(t + .55); l.stop(t + .55); },
    ring() { const t = ctx.currentTime; [0, .12, .24, .36, 1, 1.12, 1.24, 1.36].forEach((d, i) => note(hz(i % 2 ? 81 : 84), t + d, .3, .16, sfxBus, 'sine')); },
    knock() { burst('lowpass', 160, 1, .3, 1.4); burst('lowpass', 120, 1, .35, 1.1, .12); },
    stitch() { burst('bandpass', 3200, 3, .07, .3); },
    clue() { const t = ctx.currentTime; note(hz(79), t, .8, .16, sfxBus, 'sine'); note(hz(84), t + .1, 1.1, .14, sfxBus, 'sine'); },
    no() { burst('lowpass', 300, 1, .12, .5); }
  };
  document.addEventListener('visibilitychange', () => ok(() => document.hidden ? ctx.suspend() : ctx.resume()));
  return { start, amb, music, sfx: n => ok(() => SFX[n] && SFX[n]()), volume(v) { vol = v; ok(() => master.gain.setTargetAtTime(v, ctx.currentTime, .05)); } };
})();
