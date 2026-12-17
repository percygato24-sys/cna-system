@echo off
cd /d C:\Users\percy\.kiro\crew\workspace\cna-system\frontend
set VITE_API_URL=http://localhost:8080/api
cmd /c npm run dev > C:\Users\percy\.kiro\crew\workspace\cna-system\evidencias\frontend.log 2>&1
