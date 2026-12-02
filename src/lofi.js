// Cozy procedural Web Audio lo-fi study radio for York Simulator (zero external audio files).
// Warm Rhodes 7th/9th chords, mellow bass, soft swung drums, and gentle vinyl crackle at 72 BPM.
// Starts smoothly on first user interaction; toggleable via Settings -> Audio, the HUD note pill, or hotkey L.

const KEY = 'york.lofi';
const CHORDS = [
  // Progression A: Fmaj7 -> Em7 -> Dm9 -> Cmaj9
  { bass: 41, notes: [53, 57, 60, 64, 67] }, // Fmaj7/9
  { bass: 40, notes: [52, 55, 59, 62, 67] }, // Em7
  { bass: 38, notes: [50, 53, 57, 60, 64] }, // Dm9
  { bass: 36, notes: [48, 52, 55, 59, 62] }, // Cmaj9
  // Progression B: Bbmaj7 -> Am7 -> Gm9 -> C13
  { bass: 46, notes: [58, 62, 65, 69] },     // Bbmaj7
  { bass: 45, notes: [57, 60, 64, 67] },     // Am7
  { bass: 43, notes: [55, 58, 62, 65, 69] }, // Gm9
  { bass: 36, notes: [52, 55, 58, 62, 69] }, // C13
];
const MELODY_POOL = [69, 72, 74, 76, 79, 81]; // C major / A minor pentatonic
const midiHz = m => 440 * Math.pow(2, (m - 69) / 12);

const CSS = `
.lofi-btn { position: fixed; top: calc(12px + var(--st)); right: calc(64px + var(--sr)); z-index: 12; pointer-events: auto; width: 44px; height: 44px;
  display: grid; place-items: center; cursor: pointer; border-radius: 50%; border: 1px solid var(--line);
  background: var(--glass); backdrop-filter: var(--blur); -webkit-backdrop-filter: var(--blur);
  color: var(--ink); transition: background .2s, opacity .3s, transform .2s; padding: 0; }
.lofi-btn:hover { background: rgb(246 238 242 / .12); transform: scale(1.05); }
.lofi-btn svg { width: 19px; height: 19px; }
.lofi-btn.muted { opacity: .45; }
body.playing .lofi-btn { opacity: .55; }
body.playing .lofi-btn.muted { opacity: .28; }
`;

export function lofiRadio(triton) {
  let saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY) || '{}'); } catch {}
  let enabled = saved.enabled ?? true;
  let volume = Number.isFinite(saved.volume) ? saved.volume : 0.35;
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ enabled, volume })); } catch {} };

  // Subtle music toggle button right beside the top-right Settings gear
  const st = document.createElement('style'); st.textContent = CSS; document.head.append(st);
  const btn = document.createElement('button');
  btn.className = 'lofi-btn' + (enabled ? '' : ' muted');
  btn.title = 'Lo-Fi Campus Radio (L)';
  btn.setAttribute('aria-label', 'Toggle lo-fi music');
  const iconOn = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
  const iconOff = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';
  const syncBtn = () => { btn.innerHTML = enabled ? iconOn : iconOff; btn.classList.toggle('muted', !enabled); };
  syncBtn();
  document.body.append(btn);

  let ac = null, master = null, lp = null, noiseBuf = null, timer = null;
  let step = 0, bar = 0, started = false;

  const initAudio = () => {
    if (ac) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ac = new AC();
    master = ac.createGain();
    master.gain.value = 0.0001;
    // Warm lo-fi master low-pass filter (~2.2 kHz rolloff for cozy tape warmth)
    lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2150;
    lp.Q.value = 0.6;
    lp.connect(master);
    master.connect(ac.destination);

    // Pre-bake 2 s noise buffer for brushed snare, hats, and subtle vinyl crackle
    const len = ac.sampleRate * 2;
    noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
    const ch = noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;

    // Gentle continuous vinyl crackle bed
    const crackle = ac.createBufferSource();
    crackle.buffer = noiseBuf;
    crackle.loop = true;
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 1.4;
    const cg = ac.createGain(); cg.gain.value = 0.012;
    crackle.connect(bp); bp.connect(cg); cg.connect(master);
    crackle.start();
  };

  const applyGain = () => {
    if (!ac || !master) return;
    const target = enabled ? Math.max(0.0001, volume * 0.42) : 0.0001;
    master.gain.setTargetAtTime(target, ac.currentTime, 0.14);
  };

  // Warm Rhodes-style electric piano voice
  const playRhodes = (midi, t, dur, vel = 0.14) => {
    const hz = midiHz(midi);
    const o1 = ac.createOscillator(), o2 = ac.createOscillator(), g = ac.createGain();
    o1.type = 'triangle'; o1.frequency.setValueAtTime(hz, t);
    o2.type = 'sine'; o2.frequency.setValueAtTime(hz * 2, t);
    o2.detune.setValueAtTime((Math.random() - 0.5) * 9, t); // gentle tape pitch drift
    const g2 = ac.createGain(); g2.gain.setValueAtTime(0.18, t); g2.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.45);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vel, t + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0008, t + dur);
    o1.connect(g); o2.connect(g2); g2.connect(g); g.connect(lp);
    o1.start(t); o2.start(t); o1.stop(t + dur + 0.05); o2.stop(t + dur + 0.05);
  };

  const playBass = (midi, t, dur) => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(midiHz(midi), t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.24, t + 0.03);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(lp); o.start(t); o.stop(t + dur + 0.05);
  };

  const playKick = t => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(118, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(0.30, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    o.connect(g); g.connect(lp); o.start(t); o.stop(t + 0.26);
  };

  const playSnare = t => {
    const n = ac.createBufferSource(); n.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1150; f.Q.value = 0.9;
    const g = ac.createGain(); g.gain.setValueAtTime(0.11, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    n.connect(f); f.connect(g); g.connect(lp); n.start(t, Math.random(), 0.16);
  };

  const playHat = (t, accent = false) => {
    const n = ac.createBufferSource(); n.buffer = noiseBuf;
    const f = ac.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 5200;
    const g = ac.createGain(); g.gain.setValueAtTime(accent ? 0.036 : 0.020, t); g.gain.exponentialRampToValueAtTime(0.0005, t + 0.045);
    n.connect(f); f.connect(g); g.connect(lp); n.start(t, Math.random(), 0.06);
  };

  // 72 BPM -> 16th note = 0.2083 s
  const STEP_MS = 208;
  const tick = () => {
    if (!ac || ac.state !== 'running' || !enabled) return;
    const s = step % 16;
    const swing = (s % 2 === 1) ? 0.026 : 0; // relaxed lo-fi 16th swing
    const t = ac.currentTime + 0.04 + swing;
    const chord = CHORDS[bar % CHORDS.length];

    // Rhodes chord strum on beat 1 (step 0) and gentle ghost comp on step 10
    if (s === 0) {
      chord.notes.forEach((m, i) => playRhodes(m, t + i * 0.024, 2.6, 0.085));
      playBass(chord.bass, t, 1.9);
    } else if (s === 10) {
      chord.notes.slice(1, 4).forEach((m, i) => playRhodes(m, t + i * 0.018, 1.15, 0.045));
      playBass(chord.bass, t, 0.9);
    }

    // Sparse, cozy Rhodes pentatonic top-line melody
    if ((s === 4 || s === 7 || s === 12 || s === 14) && Math.random() < 0.38) {
      const m = MELODY_POOL[(bar * 3 + s + Math.floor(Math.random() * 2)) % MELODY_POOL.length];
      playRhodes(m, t, 1.25, 0.065);
    }

    // Soft dusty lo-fi boom-bap groove
    if (s === 0 || s === 7 || (s === 10 && bar % 2 === 1)) playKick(t);
    if (s === 4 || s === 12) playSnare(t);
    if (s % 2 === 0 || s === 15) playHat(t, s % 4 === 0);

    step++;
    if (step % 16 === 0) bar++;
  };

  const start = () => {
    initAudio();
    if (!ac) return;
    if (ac.state === 'suspended') ac.resume().catch(() => {});
    if (!started) {
      started = true;
      timer = setInterval(tick, STEP_MS);
    }
    applyGain();
  };

  const setEnabled = v => {
    enabled = !!v;
    save();
    syncBtn();
    if (enabled) start(); else applyGain();
    triton?.settings?.refresh?.();
  };

  const setVolume = v => {
    volume = Math.max(0, Math.min(1, +v || 0));
    save();
    applyGain();
  };

  btn.addEventListener('click', e => { e.stopPropagation(); setEnabled(!enabled); });
  btn.addEventListener('mousedown', e => e.stopPropagation());

  // Start gracefully on first user interaction (respects browser autoplay policy)
  const unlock = () => {
    if (enabled) start();
    removeEventListener('pointerdown', unlock);
    removeEventListener('keydown', unlock);
  };
  addEventListener('pointerdown', unlock, { passive: true });
  addEventListener('keydown', unlock, { passive: true });

  // Hotkey L to toggle Lo-Fi Campus Radio (when not typing in chat/inputs)
  addEventListener('keydown', e => {
    if (e.code !== 'KeyL' || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target?.matches?.('input,textarea,select') || triton?.settings?.capturing) return;
    setEnabled(!enabled);
  });

  // Register clean Audio tab in Settings panel
  triton?.settings?.section?.('audio', 'Audio', [
    { type: 'toggle', label: 'Lo-Fi Radio', get: () => enabled, set: setEnabled },
    { type: 'range', label: 'Music volume', min: 0, max: 1, step: 0.05, fmt: v => `${Math.round(v * 100)}%`, get: () => volume, set: setVolume },
    { type: 'note', get: () => 'Keele Campus Lo-Fi · Press L or tap the note button to mute/unmute.' },
  ]);

  return { setEnabled, setVolume, get enabled() { return enabled; }, get volume() { return volume; } };
}
