import { initFirebase, calcPoints, startConfetti, $, $all, randomPin } from './util.js';
import { toggleMusic, sfxTick, sfxStart } from './audio.js';

const timePerQInput = document.getElementById('timePerQ');
const numQsInput = document.getElementById('numQs');
const createGameBtn = document.getElementById('createGameBtn');
const lobbySec = document.getElementById('lobby');
const playerList = document.getElementById('playerList');
const gamePinSpan = document.getElementById('gamePin');
const startGameBtn = document.getElementById('startGameBtn');
const resetBtn = document.getElementById('resetBtn');

const qCard = document.getElementById('questionCard');
const qCounter = document.getElementById('qCounter');
const qText = document.getElementById('questionText');
const optionsDiv = document.getElementById('options');
const timerFill = document.getElementById('timerFill');
const showResultsBtn = document.getElementById('showResultsBtn');
const nextQBtn = document.getElementById('nextQBtn');

const resultsCard = document.getElementById('resultsCard');
const answerStatsDiv = document.getElementById('answerStats');
const leaderboardDiv = document.getElementById('leaderboard');
const nextFromResultsBtn = document.getElementById('nextFromResultsBtn');

const finalCard = document.getElementById('finalCard');
const finalBoard = document.getElementById('finalBoard');
const confettiCanvas = document.getElementById('confetti');

document.getElementById('musicBtn').addEventListener('click', (e)=> toggleMusic(e.target));
document.getElementById('toggleFull').addEventListener('click', ()=>{
  if(!document.fullscreenElement) document.documentElement.requestFullscreen();
  else document.exitFullscreen();
});

let db, gamePin, questions, gameRef, playersRef, stateRef, answersRef;
let state = { index: -1, total: 0, timePerQ: 25*1000, questionStart: 0 };

async function loadQuestions(N){
  const res = await fetch('questions.json'); const all = await res.json();
  const shuffled = all.slice(); shuffled.sort(()=>Math.random()-0.5);
  return shuffled.slice(0, N);
}

function renderPlayers(list){
  playerList.innerHTML = '';
  Object.values(list||{}).forEach(p=>{
    const el = document.createElement('div');
    el.className='pill';
    el.textContent = p.name + (p.score? ' ('+p.score+'p)':'');
    playerList.appendChild(el);
  });
}

createGameBtn.addEventListener('click', async ()=>{
  try{
    ({ db } = initFirebase());
    sfxStart();
    const N = Math.max(1, Math.min(50, parseInt(numQsInput.value||'10')));
    questions = await loadQuestions(N);
    state.total = N;
    state.timePerQ = Math.max(5000, Math.min(120000, parseInt(timePerQInput.value||'25000')*1000));
    gamePin = randomPin();
    gamePinSpan.textContent = gamePin;
    lobbySec.hidden = false;

    gameRef = db.ref('games/'+gamePin);
    playersRef = gameRef.child('players');
    stateRef = gameRef.child('state');
    answersRef = gameRef.child('answers');

    await gameRef.set({ createdAt: Date.now(), status: 'lobby' });
    playersRef.on('value', snap=> renderPlayers(snap.val()));
    showSection('lobby');
  }catch(e){
    console.error(e);
  }
});

startGameBtn.addEventListener('click', async ()=>{
  await gameRef.update({ status: 'running' });
  state.index = 0;
  await askQuestion();
});

resetBtn.addEventListener('click', async ()=>{
  if(gameRef){ await gameRef.remove(); }
  window.location.reload();
});

function showSection(id){
  for(const sec of ['lobby','questionCard','resultsCard','finalCard']){
    document.getElementById(sec).hidden = sec!==id;
  }
}

async function askQuestion(){
  showSection('questionCard');
  showResultsBtn.disabled = true;
  nextQBtn.disabled = true;
  const q = questions[state.index];
  qCounter.textContent = `Fråga ${state.index+1} / ${state.total}`;
  qText.textContent = q.q;
  optionsDiv.innerHTML = '';
  q.options.forEach((opt, i)=>{
    const btn = document.createElement('button');
    btn.className='optionBtn';
    btn.textContent = String.fromCharCode(65+i)+') '+opt;
    btn.disabled = true; // host cannot answer
    optionsDiv.appendChild(btn);
  });
  const startAt = Date.now();
  state.questionStart = startAt;
  timerFill.style.width = '0%';
  await Promise.all([
    stateRef.set({ index: state.index, total: state.total, timePerQ: state.timePerQ, questionStart: startAt, answer: q.answer }),
    answersRef.child('q'+state.index).set(null)
  ]);
  const total = state.timePerQ;
  const tick = ()=>{
    const t = Date.now() - startAt;
    const pct = Math.min(100, (t/total)*100);
    timerFill.style.width = pct+'%';
    if(t < total){ requestAnimationFrame(tick); if(Math.abs((t%1000)-0) < 16) sfxTick(); }
    else { document.getElementById('showResultsBtn').disabled=false; }
  };
  tick();
}

document.getElementById('showResultsBtn').addEventListener('click', async ()=>{
  showSection('resultsCard');
  const snap = await answersRef.child('q'+state.index).get();
  const answers = snap.exists() ? snap.val() : {};
  const counts = [0,0,0,0];
  Object.values(answers).forEach(a=>{ if(typeof a.opt==='number') counts[a.opt]=(counts[a.opt]||0)+1; });
  const correct = (questions[state.index].answer);
  answerStatsDiv.innerHTML = counts.map((c,i)=>{
    const cls = (i===correct?'good':''); return `<div class="leadRow ${cls}"><span class="badge">${String.fromCharCode(65+i)}</span><span>${c||0} svar</span></div>`;
  }).join('');

  // compute and write scores into players
  const totalMs = state.timePerQ;
  const pSnap = await playersRef.get();
  const players = pSnap.exists()? pSnap.val() : {};
  const updates = {};
  Object.entries(answers).forEach(([id,a])=>{
    const ok = a.opt===correct && a.elapsed < totalMs;
    const pts = calcPoints(ok, Math.max(0, totalMs-a.elapsed), totalMs);
    const prev = players[id]?.score || 0;
    updates[id] = { name: a.name || players[id]?.name || 'Spelare', score: prev + pts };
  });
  await Promise.all(Object.entries(updates).map(([id,val])=> playersRef.child(id).update(val)));

  // Leaderboard
  const pSnap2 = await playersRef.get();
  const p2 = pSnap2.exists()? pSnap2.val() : {};
  const lb = Object.values(p2).sort((a,b)=> (b.score||0)-(a.score||0)).slice(0,10);
  leaderboardDiv.innerHTML = lb.map((o,i)=> `<div class="leadRow"><span class="badge">${i+1}</span><span class="name">${o.name}</span><span class="score">${o.score||0}p</span></div>`).join('');

  document.getElementById('nextQBtn').disabled = false;
});

document.getElementById('nextQBtn').addEventListener('click', async ()=>{
  state.index++;
  if(state.index >= state.total){ await finish(); } else { await askQuestion(); }
});
document.getElementById('nextFromResultsBtn').addEventListener('click', ()=> document.getElementById('nextQBtn').click());

async function finish(){
  showSection('finalCard');
  const pSnap = await playersRef.get();
  const p = pSnap.exists()? pSnap.val() : {};
  const top = Object.values(p).sort((a,b)=> (b.score||0)-(a.score||0));
  finalBoard.innerHTML = top.map(o=> `<li><strong>${o.name}</strong> – ${o.score||0}p</li>`).join('');
  startConfetti(confettiCanvas);
}
