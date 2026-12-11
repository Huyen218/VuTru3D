// Âm thanh tạo bằng Web Audio API (không cần file mp3): nhạc nền ambient + tiếng "whoosh" khi sang trang.
let ctx = null;
let master = null;
let echoIn = null;
let noiseBuffer = null;
let enabled = false;
let pingTimer = null;

// Chỉnh âm lượng tại đây (0 -> 1). Nếu vẫn nhỏ, tăng MASTER_VOLUME lên tối đa 1.
const MASTER_VOLUME = 0.95;
const PAD_VOLUME = 0.32;   // nhạc nền
const PING_VOLUME = 0.2;   // tiếng "ting" thỉnh thoảng
const WHOOSH_VOLUME = 1.0; // tiếng gió khi sang trang

function build() {
  ctx = new (window.AudioContext || window.webkitAudioContext)();

  // master -> compressor (chống vỡ tiếng khi to) -> loa
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -16;
  compressor.ratio.value = 4;
  compressor.connect(ctx.destination);
  master = ctx.createGain();
  master.gain.value = 0;
  master.connect(compressor);

  noiseBuffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  // Echo cho tiếng ting
  echoIn = ctx.createGain();
  const delay = ctx.createDelay(1.5);
  delay.delayTime.value = 0.52;
  const feedback = ctx.createGain();
  feedback.gain.value = 0.45;
  const echoTone = ctx.createBiquadFilter();
  echoTone.type = "lowpass";
  echoTone.frequency.value = 2400;
  echoIn.connect(delay);
  delay.connect(echoTone);
  echoTone.connect(feedback);
  feedback.connect(delay);
  echoTone.connect(master);

  // Pad: hợp âm Am (A2 E3 A3 C4 E4) — nốt đủ cao để loa laptop/điện thoại phát được
  const padGain = ctx.createGain();
  padGain.gain.value = PAD_VOLUME;
  const lowpass = ctx.createBiquadFilter();
  lowpass.type = "lowpass";
  lowpass.frequency.value = 1300;
  lowpass.Q.value = 1.5;
  lowpass.connect(padGain);
  padGain.connect(master);

  const notes = [
    { f: 110, g: 0.5 },
    { f: 164.81, g: 0.42 },
    { f: 220, g: 0.34 },
    { f: 261.63, g: 0.2 },
    { f: 329.63, g: 0.16 },
  ];
  notes.forEach(({ f, g }, i) => {
    const osc = ctx.createOscillator();
    osc.type = i % 2 ? "triangle" : "sine";
    osc.frequency.value = f;
    osc.detune.value = (i - 2) * 7;
    const gain = ctx.createGain();
    gain.gain.value = g;
    // mỗi nốt "thở" với tốc độ riêng
    const trem = ctx.createOscillator();
    trem.frequency.value = 0.05 + i * 0.03;
    const tremDepth = ctx.createGain();
    tremDepth.gain.value = g * 0.45;
    trem.connect(tremDepth).connect(gain.gain);
    osc.connect(gain).connect(lowpass);
    osc.start();
    trem.start();
  });

  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.06;
  const lfoDepth = ctx.createGain();
  lfoDepth.gain.value = 550;
  lfo.connect(lfoDepth).connect(lowpass.frequency);
  lfo.start();

  // Gió vũ trụ
  const wind = ctx.createBufferSource();
  wind.buffer = noiseBuffer;
  wind.loop = true;
  const windFilter = ctx.createBiquadFilter();
  windFilter.type = "bandpass";
  windFilter.frequency.value = 900;
  windFilter.Q.value = 0.5;
  const windGain = ctx.createGain();
  windGain.gain.value = 0.07;
  wind.connect(windFilter).connect(windGain).connect(master);
  wind.start();
}

function playPing() {
  if (!enabled || !ctx) return;
  const now = ctx.currentTime;
  const notes = [440, 523.25, 659.25, 783.99, 880, 987.77];
  const osc = ctx.createOscillator();
  osc.type = "sine";
  osc.frequency.value = notes[Math.floor(Math.random() * notes.length)];
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(PING_VOLUME, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
  osc.connect(gain);
  gain.connect(master);
  gain.connect(echoIn);
  osc.start(now);
  osc.stop(now + 3);
}

function schedulePing() {
  clearTimeout(pingTimer);
  if (!enabled) return;
  pingTimer = setTimeout(() => {
    playPing();
    schedulePing();
  }, 3500 + Math.random() * 4500);
}

export function isSoundEnabled() {
  return enabled;
}

export async function setSoundEnabled(on) {
  enabled = on;
  if (on) {
    if (!ctx) build();
    await ctx.resume();
    master.gain.cancelScheduledValues(ctx.currentTime);
    master.gain.setTargetAtTime(MASTER_VOLUME, ctx.currentTime, 0.5);
    playPing(); // nghe thử ngay khi bật
    schedulePing();
  } else {
    clearTimeout(pingTimer);
    if (ctx) {
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    }
  }
}

// Tiếng gió quét ngang khi chuyển sang hành tinh khác
export function playWhoosh() {
  if (!enabled || !ctx) return;
  const now = ctx.currentTime;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.Q.value = 1.2;
  filter.frequency.setValueAtTime(250, now);
  filter.frequency.exponentialRampToValueAtTime(2400, now + 0.45);
  filter.frequency.exponentialRampToValueAtTime(350, now + 1.1);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(WHOOSH_VOLUME, now + 0.4);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
  src.connect(filter).connect(gain).connect(master);
  src.start(now, Math.random());
  src.stop(now + 1.3);
}
