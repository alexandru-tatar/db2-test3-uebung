@echo off
rem Startet die DB2-Lernumgebung im Browser (Windows).
cd /d "%~dp0"
set "PY="
if exist "app\.venv\Scripts\python.exe" set "PY=app\.venv\Scripts\python.exe"
if not defined PY (where py >nul 2>nul && set "PY=py -3")
if not defined PY (where python >nul 2>nul && set "PY=python")
if not defined PY (
  echo Python 3 fehlt. Installieren mit:  winget install Python.Python.3.12
  pause
  exit /b 1
)
%PY% app\server.py %*
if errorlevel 1 pause
