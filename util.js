export function $(sel){ return document.querySelector(sel); }
export function $all(sel){ return Array.from(document.querySelectorAll(sel)); }
export function randomPin(){ return (''+Math.floor(100000+Math.random()*900000)); }
export function now(){ return Date.now(); }
export function sleep(ms){ return new Promise(r=>setTimeout(r,ms)); }
export function shuffle(arr){ return arr.sort(()=>Math.random()-0.5); }

export function startConfetti(canvas, duration=4000){
  const ctx = canvas.getContext('2d');
  const W = canvas.width = window.innerWidth;
  const H = canvas.height = window.innerHeight;
  const N = 180;
  const parts = Array.from({length:N},()=> ({
    x: Math.random()*W, y: Math.random()*-H, r: 4+Math.random()*6, s: 2+Math.random()*4, a: Math.random()*Math.PI
  }));
  let start = performance.now();
  (function tick(t){
    const elapsed = t - start;
    ctx.clearRect(0,0,W,H);
    parts.forEach(p=>{
      p.y += p.s; p.x += Math.sin(p.a+=0.02)*0.8;
      ctx.beginPath(); ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle = `hsl(${(p.x+p.y)%360},90%,60%)`; ctx.fill();
      if(p.y>H+10){ p.y=-10; p.x=Math.random()*W; }
    });
    if(elapsed < duration) requestAnimationFrame(tick);
  })(performance.now());
}

export function initFirebase(){
  if(!window.FIREBASE_CONFIG || !window.FIREBASE_CONFIG.apiKey){
    alert('config.js saknas eller är ofullständig. Kopiera config.example.js till config.js och fyll i Firebase-konfigurationen.');
    throw new Error('No Firebase config');
  }
  const app = firebase.initializeApp(window.FIREBASE_CONFIG);
  const db = firebase.database();
  return { app, db };
}

export function calcPoints(isCorrect, timeLeftMs, totalMs){
  if(!isCorrect) return 0;
  const base = 700;
  const bonus = Math.round(300 * Math.max(0, Math.min(1, timeLeftMs/totalMs)));
  return base + bonus;
}

export function fmtMs(ms){ return (ms/1000).toFixed(1)+'s'; }
