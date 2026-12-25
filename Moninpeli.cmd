@echo off
title Polku - kotiverkon pelipalvelin
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Asenna Node.js LTS osoitteesta https://nodejs.org/ ja avaa tiedosto uudelleen.
  pause
  exit /b 1
)
node "%~dp0serve.cjs" --lan
pause
