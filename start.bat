@echo off
setlocal
echo ==========================================
echo Campus Reservation System - Startup Script
echo ==========================================
echo.

REM Must run from the project root.
if not exist mvnw.cmd (
    echo ERROR: mvnw.cmd not found.
    echo Run this script from the project root folder.
    pause
    exit /b 1
)

REM Java is required.
where java >nul 2>&1
if errorlevel 1 (
    echo ERROR: Java is not on your PATH.
    echo Install JDK 21 and add it to PATH, then try again.
    pause
    exit /b 1
)

REM Use the local profile (in-memory H2 database) so the app runs without setup.
set SPRING_PROFILES_ACTIVE=local
set SERVER_PORT=8080

echo Starting the Spring Boot application...
echo The application will be available at: http://localhost:8080
echo Press Ctrl+C to stop the server.
echo.
call mvnw.cmd spring-boot:run

pause
