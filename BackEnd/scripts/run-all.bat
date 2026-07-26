@echo off
REM Start Services and PM2 processes

echo ========================================
echo Starting Services...
echo ========================================

REM XAMPP paths
set XAMPP_PATH=C:\Users\quadcore\Desktop\TargetWebsite\xampp

REM Start MySQL
echo Starting MySQL...
start "" "%XAMPP_PATH%\mysql\bin\mysqld.exe"

REM Start Apache
echo Starting Apache...
start "" "%XAMPP_PATH%\apache\bin\httpd.exe"

REM Wait for services to initialize
timeout /t 8 /nobreak >nul

REM Start PM2 processes
echo Starting PM2 processes...
pm2 resurrect

echo ========================================
echo All services started!
echo ========================================
pause