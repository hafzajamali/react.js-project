<<<<<<< HEAD
# DebateAI — Zero Setup Guide

## ✅ Requirements (Install ONCE)
Only Node.js is needed. No MongoDB. No database installation.
Download Node.js: https://nodejs.org → Install LTS version → Done.

---

## 🚀 How to Run

Open the DebateAI folder in VSCode.
Press  Ctrl + `  to open terminal.
Click the  +  button to get a second terminal.

### Terminal 1 — Backend:
Double-click  START_BACKEND.bat  OR type:
  cd server
  npm install
  npm run dev

Wait for:  ✅ DebateAI Server started!

### Terminal 2 — Frontend:
Double-click  START_FRONTEND.bat  OR type:
  cd client
  npm install
  npm run dev

Then open:  http://localhost:5173

---

## 💾 Where is data saved?
All users and debates are saved in:  server/data.json
No database needed. No cloud. Works 100% offline.

---

## 🤖 AI Responses
The app works WITHOUT any API key using smart built-in responses.
To get real AI responses, open server/.env and add your Anthropic key:
  ANTHROPIC_API_KEY=sk-ant-your-key-here
Get a key at: https://console.anthropic.com

---

## ❌ Troubleshooting

| Problem | Fix |
|---------|-----|
| npm not found | Install Node.js from nodejs.org |
| Port 5000 in use | Change PORT=5001 in server/.env |
| White screen only | Make sure backend terminal shows "Server started" |
| Login not working | Make sure BOTH terminals are running |

=======
# react.js-project
>>>>>>> 3b0a30847000afe917764123de1b420d44c2a7d5
