@echo off
title Logzz01 - Iniciando Todos os Servicos
echo ============================================
echo   LOGZZ01 - Iniciando Servidores
echo ============================================
echo.

echo [1] Iniciando Deploy Agent (porta 3233)...
start "DeployAgent" cmd /k "cd /d "%~dp0" && node scripts/deploy-agent.cjs"

echo [2] Iniciando Backup Service (porta 3234)...
start "BackupService" cmd /k "cd /d "%~dp0" && node scripts/backup.cjs"

echo [3] Iniciando Site (porta 3232)...
start "LogzzSite" cmd /k "cd /d "%~dp0" && npm run dev"

echo.
echo ============================================
echo   TODOS OS SERVICOS FORAM INICIADOS
echo ============================================
echo   Site:      http://localhost:3232
echo   Rede:      http://192.168.15.10:3232
echo   Admin:     http://192.168.15.10:3232/admin
echo   Deploy:    http://127.0.0.1:3233
echo   Backup:    http://127.0.0.1:3234
echo ============================================
echo.
echo Feche esta janela para continuar.
pause
