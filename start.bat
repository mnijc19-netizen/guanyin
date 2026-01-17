@echo off
REM Simple server launcher for Three.js viewer
REM Changes current directory to the location of this script
cd /d %~dp0
set PORT=5500

REM Check if Python is available
where python > NUL 2>&1
if errorlevel 1 (
  echo Could not find Python. Please install Python to run the server.
  pause
  exit /b 1
)

REM Start the Python HTTP server in a new command window
start "GLB Viewer Server" /D "%~dp0" python -m http.server %PORT%

REM Wait a moment for the server to start
ping -n 2 127.0.0.1 > NUL

REM Open the default browser to the viewer
start "" "http://localhost:%PORT%/index.html"
