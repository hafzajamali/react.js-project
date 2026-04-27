@echo off
title DebateAI Backend
echo.
echo  ==========================================
echo   DebateAI Backend - Starting...
echo  ==========================================
echo.
cd server
echo  Installing dependencies (first time only)...
call npm install
echo.
echo  Starting server on http://localhost:5000
echo  Data will be saved to: server/data.json
echo.
npm run dev
pause
