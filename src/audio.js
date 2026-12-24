// Little music box: two public-domain carols, no audio files.
const N = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const f = n => { const m = /([A-G])(\d)/.exec(n); return 440 * 2 ** ((N[m[1]] + 12 * (+m[2] + 1) - 69) / 12); };
const P = s => s.trim().split(/\s+/).map(x => { const [n, b] = x.split(':'); return [n, +b]; });
const JB = P('E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:.5 E5:4 F5:1 F5:1 F5:1.5 F5:.5 F5:1 E5:1 E5:1.5 E5:.5 G5:1 G5:1 F5:1 D5:1 C5:4');
const JC = ['C', 'C', 'C', 'C', 'F', 'C', 'G', 'C'];
const SN = P('G4:1.5 A4:.5 G4:1 E4:3 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 B4:3 C5:2 C5:1 G4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 A4:2 A4:1 C5:1.5 B4:.5 A4:1 G4:1.5 A4:.5 G4:1 E4:3 D5:2 D5:1 F5:1.5 D5:.5 B4:1 C5:3 E5:3 C5:1.5 G4:.5 E4:1 G4:1.5 F4:.5 D4:1 C4:6');
const SC = 'C C C C G G C C F F C C F F C C G G C C C G C C'.split(' ');
const CH = { C: ['C3', 'E3', 'G3'], F: ['F3', 'A3', 'C4'], G: ['G3', 'B3', 'D4'] };
export function makeAudio() {
  let ac, out, muted = false, song = null, timer, hum;
  const pluck = (fr, t, v = .16, d = 1.4, type = 'sine') => { for (const [m, g] of [[1, 1], [2, .32], [4.02, .14]]) { const o = ac.createOscillator(), q = ac.createGain(); o.type = type; o.frequency.value = fr * m; q.gain.setValueAtTime(0, t); q.gain.linearRampToValueAtTime(v * g, t + .006); q.gain.exponentialRampToValueAtTime(.0001, t + d / Math.sqrt(m)); o.connect(q).connect(out); o.start(t); o.stop(t + d + .05); } };
  const noise = (t, d, fr, v, type = 'lowpass') => { const b = ac.createBuffer(1, ac.sampleRate * d, ac.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 2; const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; fl.type = type; fl.frequency.value = fr; g.gain.value = v; s.connect(fl).connect(g).connect(out); s.start(t); };
  const tick = () => { if (!song || !ac) return; while (song.t < ac.currentTime + .4) { const s = song; const [n, b] = s.mel[s.i]; if (s.t >= ac.currentTime - .05) { pluck(f(n) * s.oct, s.t, s.v, 1.6); }
      for (let q = Math.ceil(s.beat - 1e-6); q < s.beat + b - 1e-6; q++) { const ch = CH[s.ch[Math.floor(q / s.bar) % s.ch.length]]; const at = s.t + (q - s.beat) * s.spb; if (at >= ac.currentTime - .05) pluck(f(ch[q % s.bar % 3]) * (q % s.bar ? 2 : 1), at, s.v * .42, 1.1); }
      s.t += b * s.spb; s.beat += b; if (++s.i >= s.mel.length) { s.i = 0; s.beat = 0; s.t += s.gap; } } };
  return {
    start() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; ac = new A(); const comp = ac.createDynamicsCompressor(); out = ac.createGain(); out.gain.value = muted ? 0 : .8; const dl = ac.createDelay(), fb = ac.createGain(); dl.delayTime.value = .27; fb.gain.value = .24; out.connect(comp); out.connect(dl); dl.connect(fb); fb.connect(dl); fb.connect(comp); comp.connect(ac.destination); timer = setInterval(tick, 100); } ac.resume(); },
    play(name) { if (!ac) return; const t = ac.currentTime + .1; song = name === 'jingle' ? { mel: JB, ch: JC, bar: 4, spb: .29, v: .13, oct: 1, gap: 0 } : name === 'silent' ? { mel: SN, ch: SC, bar: 3, spb: .52, v: .13, oct: 1, gap: 1.6 } : null; if (song) Object.assign(song, { i: 0, beat: 0, t }); },
    note(i) { if (!ac) return; const sc = [0, 2, 4, 7, 9]; const n = ((i % 5) + 5) % 5, o = Math.floor(i / 5); pluck(523.25 * 2 ** ((sc[n] + 12 * o) / 12), ac.currentTime, .2, 1.8); },
    clang() { if (!ac) return; const t = ac.currentTime; noise(t, .35, 240, 1.1); for (const q of [310, 523, 787, 1240]) pluck(q, t, .05, .7, 'triangle'); },
    ding(i) { if (ac) pluck([659, 784, 1047][i], ac.currentTime, .15, 1.2); }, whoosh() { if (ac) noise(ac.currentTime, 1.3, 900, .35, 'bandpass'); }, paper() { if (ac) { for (let i = 0; i < 4; i++) noise(ac.currentTime + i * .24, .16, 3200, .2, 'highpass'); } },
    engine(v) { if (!ac) return; if (!hum) { hum = ac.createGain(); hum.gain.value = 0; const lp = ac.createBiquadFilter(); lp.frequency.value = 260; for (const q of [78, 79.3, 156]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = q; o.connect(lp); o.start(); } lp.connect(hum).connect(out); } hum.gain.setTargetAtTime(v * .05, ac.currentTime, .15); },
    mute(m) { muted = m; if (out) out.gain.setTargetAtTime(m ? 0 : .8, ac.currentTime, .05); }, hide(h) { if (ac) h ? ac.suspend() : ac.resume(); } };
}
