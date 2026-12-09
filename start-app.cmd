@echo off
setlocal
title Madar - Fitness & Nutrition
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1"
pause
