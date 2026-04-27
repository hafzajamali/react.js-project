@echo off
title DebateAI Frontend
echo.
echo  ==========================================
echo   DebateAI Frontend - Starting...
echo  ==========================================
echo.
cd client
echo  Installing dependencies (first time only)...
call npm install
echo.
echo  Starting frontend on http://localhost:5173
echo  Open this URL in your browser!
echo.
npm run dev
pause
