@echo off
title P%T - Prompts and Tokens
cd /d "%~dp0"
color 0B
cls

echo ====================================
echo     P%%T - Prompts and Tokens
echo        Liquid Glass Edition
echo ====================================
echo.

where node >nul 2>&1
if errorlevel 1 (
    echo ERROR: Node.js is not installed.
    echo Please install Node.js before continuing.
    pause
    exit /b 1
)

if not exist "standalone\server.mjs" (
    echo ERROR: Project server file not found.
    pause
    exit /b 1
)

echo Starting P%%T local server...
echo Open http://127.0.0.1:3210 in your browser.
echo No API keys required.
echo.

node standalone/server.mjs

pause