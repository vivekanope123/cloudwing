// Procedural sound: propeller putter pitched by throttle, wind by speed,
// soft chimes for rings and grown wings, a low grumble for bosses.
// Everything is synthesised; the game ships no audio files.
'use strict';

CW.AudioLoom = function () {
  let ctx = null, propOsc = null, propGain = null, windGain = null, master = null;
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return true; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    propOsc = ctx.createOscillator(); propOsc.type = 'sawtooth'; propOsc.frequency.value = 62;
    const propFilter = ctx.createBiquadFilter();
    propFilter.type = 'lowpass'; propFilter.frequency.value = 420;
    propGain = ctx.createGain(); propGain.gain.value = 0;
    propOsc.connect(propFilter).connect(propGain).connect(master);
    propOsc.start();
    const noise = ctx.createBufferSource();
    const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
    noise.buffer = buffer; noise.loop = true;
    const windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass'; windFilter.frequency.value = 900; windFilter.Q.value = 0.6;
    windGain = ctx.createGain(); windGain.gain.value = 0;
    noise.connect(windFilter).connect(windGain).connect(master);
    noise.start();
    return true;
  }
  function tone(freq, dur, type, vol, slideTo) {
    if (!ensure()) return;
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type; osc.frequency.value = freq;
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ctx.currentTime + dur);
    gain.gain.setValueAtTime(vol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(gain).connect(master);
    osc.start(); osc.stop(ctx.currentTime + dur);
  }
  return {
    unlock() { ensure(); },
    update(p, flying) {
      if (!ctx) return;
      const t = ctx.currentTime;
      propOsc.frequency.setTargetAtTime(48 + p.throttle * 74, t, 0.1);
      propGain.gain.setTargetAtTime(flying ? 0.05 + p.throttle * 0.05 : 0, t, 0.15);
      windGain.gain.setTargetAtTime(
        flying ? CW.clamp(p.speed / 1600, 0, 0.09) + (p.wringing ? 0.07 : 0) : 0, t, 0.2);
    },
    ring(combo) { tone(880 + combo * 90, 0.35, 'sine', 0.16); tone(1320 + combo * 90, 0.4, 'sine', 0.08); },
    grown() { tone(523, 0.4, 'triangle', 0.14, 784); },
    doused() { tone(660, 0.5, 'sine', 0.16, 990); setTimeout(() => tone(880, 0.6, 'sine', 0.14, 1320), 180); },
    boss() { tone(98, 0.7, 'sawtooth', 0.12, 65); },
    thunder() { // crack, then the long rolling tail
      tone(1400, 0.16, 'sawtooth', 0.14, 180);
      tone(72, 1.1, 'sine', 0.22, 44);
      setTimeout(() => tone(58, 0.9, 'sine', 0.14, 40), 220);
    },
    splash() { tone(300, 0.8, 'sine', 0.18, 60); },
    landed() { tone(392, 0.5, 'triangle', 0.14); setTimeout(() => tone(587, 0.6, 'triangle', 0.14), 160); },
  };
};
