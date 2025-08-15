# 🔺 TrigTävling (Firebase) — GitHub Pages

Kahoot!-liknande trig-quiz för gymnasiet (Matematik 4) med **Firebase Realtime Database**.
Hosta koden på **GitHub Pages**, så kan eleverna ansluta via en webblänk.

## 🚀 Snabbstart
1. **Skapa Firebase‑projekt** → lägg till **Realtime Database** (test‑läge under utveckling) och en **Web app (</>)**.  
2. I repo‑roten: kopiera `config.example.js` → `config.js` och klistra in dina `firebaseConfig`‑värden.  
3. **Push** till `main`. GitHub Actions publicerar automatiskt till Pages.  
4. Besök `https://<ditt‑konto>.github.io/<repo>` → **Värdvy** (`index.html`).  
   Elever går till `/player.html`.

## 🗂️ Strukturen
- `index.html` — värd
- `player.html` — spelare
- `questions.json` — frågor (svenska, trig)
- `style.css`, `util.js`, `audio.js`, `host.js`, `player.js`
- `config.example.js` → kopieras till `config.js` (publik nyckel—OK för web)
- `.github/workflows/pages.yml` — CI som bygger & publicerar

## 🔐 Notis om API‑nycklar
Firebase web‑nycklar är **publika** (de fungerar endast mot ditt projekt och regler). Använd **Realtime Database Rules** för att begränsa skriv/läs i skarpt läge.

## 🔧 Realtime Database Rules (utveckling)
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```
Byt till striktare regler innan skarp drift.

## 📦 GitHub Pages deploy (automatisk)
1. Aktivera **Pages**: *Settings → Pages → Build and deployment → Source: GitHub Actions*.
2. Se workflow i `.github/workflows/pages.yml` (publicerar rotmappen).

## 🧪 Så kör du i klassrummet
1. Öppna **index.html** (värd) på projektorn.
2. Klicka **Skapa lobby** → dela **PIN**.
3. Elever går till `…/player.html`, anger PIN + namn, och ansluter.
4. Kör quiz: timer, poäng med tidsbonus, resultat och slutlig leaderboard.

## 📝 Anpassa
- Lägg till fler frågor i `questions.json`.
- Ändra tidsgräns/antal frågor i värdvyn.
- Vill du ha inloggning (Authentication) eller poängtabell över flera omgångar? Lägg till Firebase Auth + Cloud Functions.
