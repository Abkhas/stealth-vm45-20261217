// All sound is synthesized in the browser: rail clack, lamp
// hiss, floorboard creak, token ping, near-miss hush. Every
// sound also has an on-screen label, so silent play loses
// nothing — the Watch panel is the soundtrack, printed.

let ctx = null;
function audio() {
  if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
  return ctx;
}

function tone(freq, seconds, type = 'sine', gain = 0.05) {
  try {
    const ac = audio();
    const osc = ac.createOscillator();
    const amp = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    amp.gain.setValueAtTime(gain, ac.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + seconds);
    osc.connect(amp).connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + seconds);
  } catch { /* silent play is fully labelled */ }
}

export const SOUNDS = {
  railClack: () => { tone(90, 0.08, 'square', 0.03); tone(70, 0.08, 'square', 0.03); },
  lampHiss: () => tone(2400, 0.25, 'sawtooth', 0.012),
  boardCreak: () => tone(180, 0.3, 'sawtooth', 0.04),
  tokenPing: () => tone(1560, 0.35, 'sine', 0.06),
  nearMissHush: () => tone(520, 0.5, 'sine', 0.05),
  pouchLift: () => { tone(880, 0.15); tone(1320, 0.25); },
  alarmBell: () => { tone(1046, 0.4, 'square', 0.06); tone(1046, 0.4, 'square', 0.06); },
};

export const SOUND_LABELS = {
  railClack: '[rail clack]', lampHiss: '[lamp hiss]',
  boardCreak: '[floorboard creaks]', tokenPing: '[token pings]',
  nearMissHush: '[near miss — hold still]', pouchLift: '[pouch lifted]',
  alarmBell: '[ALARM BELL]',
};
