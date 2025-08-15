let ctx; let bgNode=null;
function ensureCtx(){ if(!ctx) ctx = new (window.AudioContext||window.webkitAudioContext)(); return ctx; }
function makeBeep(freq=440, dur=0.12, when=0){
  const c=ensureCtx(); const o=c.createOscillator(); const g=c.createGain();
  o.type='triangle'; o.frequency.value=freq;
  g.gain.setValueAtTime(0.0001, c.currentTime+when);
  g.gain.exponentialRampToValueAtTime(0.2, c.currentTime+when+0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime+when+dur);
  o.connect(g).connect(c.destination); o.start(c.currentTime+when); o.stop(c.currentTime+when+dur+0.02);
}
export function sfxCorrect(){ makeBeep(660,0.15); makeBeep(880,0.15,0.1); }
export function sfxWrong(){ makeBeep(180,0.2); }
export function sfxTick(){ makeBeep(500,0.05); }
export function sfxStart(){ makeBeep(400,0.1); makeBeep(600,0.1,0.12); makeBeep(800,0.1,0.24); }
export function toggleMusic(btn){
  const c=ensureCtx();
  if(bgNode){ bgNode.stop(); bgNode.disconnect(); bgNode=null; btn.textContent='🎵 Musik: av'; return; }
  const o1=c.createOscillator(), o2=c.createOscillator(), g=c.createGain();
  g.gain.value=0.05; o1.type='sine'; o2.type='triangle'; o1.frequency.value=220; o2.frequency.value=330;
  o1.connect(g); o2.connect(g); g.connect(c.destination); o1.start(); o2.start();
  bgNode={ stop(){o1.stop(); o2.stop();}, disconnect(){o1.disconnect(); o2.disconnect(); g.disconnect(); } };
  btn.textContent='🎵 Musik: på';
}
