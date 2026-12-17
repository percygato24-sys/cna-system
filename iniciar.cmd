@echo off
title CNA System - Iniciar servidores
color 1F
echo.
echo  ============================================
echo   SISTEMA CNA - IEST Andres Avelino Caceres
echo  ============================================
echo.

:: Variables de entorno
set MONGODB_URI=mongodb+srv://percygato24_db_user:oDea0z96GhRzPDbx@cluster0.x7ksxcj.mongodb.net/cna_database?retryWrites=true^&w=majority
set JWT_SECRET=cna-jwt-secret-2024-produccion-segura
set RENIEC_API_URL=https://dniruc.apisperu.com/api/v1/dni
set RENIEC_API_TOKEN=eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJlbWFpbCI6InBlcmN5Z2F0bzI0QGdtYWlsLmNvbSIsImp0aSI6ImRkNjUzYWFiYjM5ZjlhZGUifQ.aOTbJ_KX6m1alwYDmWtLX6StOfaq0Yh_mziZgzYv6FY
set PORT=8080
set SERVER_PORT=8080
set FRONTEND_URL=http://localhost:5173

:: Iniciar backend
echo [1/2] Iniciando backend Spring Boot...
start "CNA Backend" java -Dfile.encoding=UTF-8 -Dserver.port=8080 -jar "C:\Users\percy\.kiro\crew\workspace\cna-system\backend\target\cna-backend-1.0.0.jar"

:: Esperar
timeout /t 15 /nobreak >nul

:: Iniciar frontend (servidor SPA)
echo [2/2] Iniciando frontend...
start "CNA Frontend" python "C:\Users\percy\.kiro\crew\workspace\cna-system\serve.py"

echo.
echo  ============================================
echo   Espera 20 segundos y abre:
echo.
echo   Portal:  http://localhost:5173
echo   Admin:   http://localhost:5173/admin/login
echo   Usuario: admin
echo   Clave:   Admin2024#
echo  ============================================
echo.
pause
