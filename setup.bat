@echo off
title Logzz01 - Instalacao e Inicio Automático
echo ============================================
echo   LOGZZ01 - Sistema de Afiliados
echo ============================================
echo.

echo [1/4] Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERRO: Node.js nao encontrado.
    echo Por favor instale o Node.js em https://nodejs.org/
    pause
    exit /b 1
)
echo Node.js encontrado.

echo.
echo [2/4] Instalando dependencias (npm install)...
npm install
if %errorlevel% neq 0 (
    echo ERRO ao instalar dependencias.
    pause
    exit /b 1
)
echo Dependencias instaladas.

echo.
echo [3/4] Criando arquivo .env (configuracao inicial)...
if not exist .env (
    copy .env.example .env
    echo Arquivo .env criado.
) else (
    echo Arquivo .env ja existe.
)

echo.
echo [4/4] Iniciando o Logzz01...
echo.
echo ============================================
echo   SITE LOCAL: http://localhost:3232
echo   REDE LOCAL: http://192.168.15.10:3232
echo   ADMIN:      http://192.168.15.10:3232/admin
echo ============================================
echo.
echo Pressione CTRL+C para parar o servidor.
echo.
npm run dev
