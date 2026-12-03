
"use strict";

// All six tracks are synthesized locally. One output bus handles stop and timer fades.
class SeaAudio {
  constructor() {
    this.context = null;
    this.sources = {};
    this.playing = false;
    this.volume = {};
    this.ticket = 0;
    this.endAt = 0;
    this.timer = 0;
    this.notes = 0;
  }

  async play(levels, timbre = 'piano') {
    const ticket = ++this.ticket;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) throw new Error("当前浏览器不支持 Web Audio");
    if (!this.context) this.build(new Audio());
    await this.context.resume();
    if (ticket !== this.ticket) return;
    this.playing = true;
    this.volume = {...levels};
    for (const [key, level] of Object.entries(levels)) this.set(key, level);
    this.master.gain.setTargetAtTime(.63, this.context.currentTime, .28);
    this.scheduleNotes(timbre);
    this.applyDeadline();
  }

  build(ctx) {
    this.context = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    const compressor = ctx.createDynamicsCompressor();
    this.master.connect(compressor).connect(ctx.destination);
    for (const [key] of soundTracks) {
      const fader = ctx.createGain();
      fader.gain.value = 0;
      fader.connect(this.master);
      this.sources[key] = fader;
    }
    const length = ctx.sampleRate * 12;
    const noise = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < noise.numberOfChannels; ch++) {
      const data = noise.getChannelData(ch);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.min(1, i / 600, (length - i) / 600);
    }
    const beds = [
      ["waves","lowpass",460,.095,.22,.16],["current","lowpass",180,.041,.27,.08],
      ["rain","highpass",1670,.083,.061,.012],["forest","bandpass",1050,.067,.09,.034]
    ];
    for (const [key,type,hz,frequency,level,drift] of beds) {
      const source = ctx.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = type;
      filter.frequency.value = hz;
      const shape = ctx.createGain();
      shape.gain.value = level;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = frequency;
      const variation = ctx.createGain();
      variation.gain.value = drift;
      lfo.connect(variation).connect(shape.gain);
      source.connect(filter).connect(shape).connect(this.sources[key]);
      source.start(0, Math.random() * 9);
      lfo.start();
    }
    for (const [hz,gain] of [[110,.055],[164.81,.035],[220,.025],[329.63,.018]]) {
      const tone = ctx.createOscillator();
      const layer = ctx.createGain();
      layer.gain.value = gain;
      tone.frequency.value = hz;
      tone.connect(layer).connect(this.sources.ambient);
      tone.start();
    }
  }

  set(key, level) {
    this.volume[key] = level;
    if (this.context) this.sources[key]?.gain.setTargetAtTime(level / 100, this.context.currentTime, .14);
  }

  scheduleNotes(timbre) {
    clearInterval(this.notes);
    const qin = timbre === 'qin';
    const sequence = qin ? [65.41,97.99,87.31,130.81,110,73.42,146.83,87.31] : [220,329.63,440,392,261.63,329.63,523.25,392];
    const partials = qin ? [[1,.12,3.5],[2,.068,1.6],[3,.027,.86],[5,.016,.44]] : [[1,.085,2.8],[2.005,.032,1.8],[3.01,.015,1]];
    let index = 0;
    const playNote = () => {
      if (!this.playing || !this.volume.piano) return;
      const ctx = this.context;
      const start = ctx.currentTime;
      const frequency = sequence[index++ % sequence.length];
      for (const [partial, amp, duration] of partials) {
        const osc = ctx.createOscillator();
        const envelope = ctx.createGain();
        osc.frequency.value = frequency * partial;
        envelope.gain.setValueAtTime(.0001,start);
        envelope.gain.exponentialRampToValueAtTime(amp,start+.035);
        envelope.gain.exponentialRampToValueAtTime(.0001,start+duration);
        osc.connect(envelope).connect(this.sources.piano);
        osc.start(start);
        osc.stop(start+duration+.01);
        osc.onended=()=>{osc.disconnect();envelope.disconnect();};
      }
    };
    playNote();
    this.notes = setInterval(playNote, qin ? 4100 : 2300);
  }

  stop(reset = true) {
    ++this.ticket;
    this.playing = false;
    clearInterval(this.notes);
    clearTimeout(this.timer);
    if (reset) this.endAt = 0;
    if (!this.context) return;
    const now = this.context.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(0, now, .16);
    const ticket = this.ticket;
    setTimeout(() => {
      if (ticket === this.ticket && this.context.state === "running") this.context.suspend().catch(() => {});
    }, 800);
  }

  setTimer(minutes) {
    this.endAt = minutes > 0 ? Date.now() + minutes * 60000 : 0;
    this.applyDeadline();
  }

  applyDeadline() {
    clearTimeout(this.timer);
    if (!this.context || !this.playing) return;
    const now = this.context.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(.63, now, .22);
    if (!this.endAt) return;
    const remaining = Math.max(0, (this.endAt - Date.now()) / 1000);
    if (!remaining) { this.stop(); this.onEnd?.(); return; }
    const fade = Math.min(24, remaining);
    this.master.gain.setValueAtTime(.63, now + remaining - fade);
    this.master.gain.linearRampToValueAtTime(.001, now + remaining);
    this.timer = setTimeout(() => { this.stop(); this.onEnd?.(); }, remaining * 1000);
  }
}

