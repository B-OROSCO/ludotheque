@echo off
rem La Ludotheque : mode reseau local (double-clic sous Windows)
cd /d "%~dp0"
py serveur-local.py %* || python serveur-local.py %*
pause
