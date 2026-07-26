@echo off
REM PM2 Auto-start script for Windows
REM This script restores saved PM2 processes on system restart

echo Starting PM2 processes...

REM Wait for network to be ready (optional)
timeout /t 5 /nobreak >nul

REM Start all saved processes
pm2 resurrect

echo PM2 processes started!
pause