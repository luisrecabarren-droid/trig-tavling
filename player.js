import { initFirebase } from './util.js';
import { toggleMusic } from './audio.js';

const joinCard = document.getElementById('joinCard');
const waitCard = document.getElementById('waitCard');
const questionCard = document.getElementById('questionCard');
const resultCard = document.getElementById('resultCard');

const pinInput = document.getElementById('pinInput');
const nameInput = document.getElementById('nameInput');
const joinBtn = document.getElementById('joinBtn');
const joinMsg = document.getElementById('joinMsg');
const helloName = document.getElementById('helloName');

const qCounter = document.getElementById('qCounter');
const qText = document.getElementById('questionText');
const optionsDiv = document.getElementById('options');
const timerFill = document.getElementById('timerFill');
const roundMsg = document.getElementById('roundMsg');
const finalMsg = document.getElementById('finalMsg');

document.getElementById('musicBtn').addEventListener('click', (e)=> toggleMusic(e.target));

let db, gamePin, myId, myName;
let gameRef, playersRef, stateRef, answersRef;
let currentIndex=-1, timePerQ=0, questionStart=0;

function uuid(){ return 'xxxxxx'.replace(/x/g,()=> (Math.random()*16|0).toString(16)); }

joinBtn.addEventListener('click', async ()=>{
  try{
    ({ db } = initFirebase());
    myId = uuid(); myName = (nameInput.value||'Spelare').slice(0,20);
    gamePin = pinInput.value.trim();
    if(!gamePin){ joinMsg.textContent='Ange PIN.'; return; }
    gameRef = db.ref('games/'+gamePin);
    playersRef = gameRef.child('players');
    stateRef = gameRef.child('state');
    answersRef = gameRef.child('answers');

    const exists = await gameRef.get();
    if(!exists.exists()){ joinMsg.textContent='Hittade inget spel med den PIN-koden.'; return; }
    await playersRef.child(myId).set({ name: myName, score: 0 });
    helloName.textContent = 'Hej '+myName+'!';
    joinCard.hidden = true; waitCard.hidden = false;

    stateRef.on('value', async snap=>{
      const s = snap.val(); if(!s) return;
      if(currentIndex!==s.index){
        currentIndex = s.index;
        timePerQ = s.timePerQ;
        questionStart = s.questionStart;
        await showQuestion(currentIndex);
      }
    });
  }catch(e){
    joinMsg.textContent = 'Kunde inte ansluta.';
    console.error(e);
  }
});

async function showQuestion(idx){
  waitCard.hidden = true; resultCard.hidden = true; questionCard.hidden = false;
  const res = await fetch('questions.json'); const all = await res.json();
  const q = all[idx];
  if(!q){ return; }
  qCounter.textContent = `Fråga ${idx+1}`;
  qText.textContent = q.q;
  optionsDiv.innerHTML = '';
  q.options.forEach((opt, i)=>{
    const btn = document.createElement('button');
    btn.className='optionBtn';
    btn.textContent = String.fromCharCode(65+i)+') '+opt;
    btn.onclick = ()=> submitAnswer(i);
    optionsDiv.appendChild(btn);
  });
  const total = timePerQ;
  const startAt = questionStart;
  const tick = ()=>{
    const t = Date.now() - startAt;
    const pct = Math.min(100, (t/total)*100);
    timerFill.style.width = pct+'%';
    if(t < total) requestAnimationFrame(tick);
  };
  tick();
}

async function submitAnswer(i){
  const elapsed = Date.now() - questionStart;
  await answersRef.child('q'+currentIndex+'/'+myId).set({ name: myName, opt: i, elapsed });
  roundMsg.textContent = 'Svar registrerat!';
}
