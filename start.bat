@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Install the LTS version from https://nodejs.org and run this file again.
  pause
  exit /b 1
)
rem Install again whenever package-lock.json differs from the last installed one.
fc /b package-lock.json node_modules\.installed-lock >nul 2>nul
if errorlevel 1 (
  echo Installing packages, please wait...
  call npm install
  if errorlevel 1 (
    echo Installation failed. Send a screenshot of this window.
    pause
    exit /b 1
  )
  copy /y package-lock.json node_modules\.installed-lock >nul
)
node scripts\start-local.mjs
pause
