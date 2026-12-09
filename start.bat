@echo off
echo ==========================================
echo Campus Reservation System - Startup Script
echo ==========================================
echo.

REM Check if Maven wrapper exists
if not exist mvnw.cmd (
    echo ERROR: Maven wrapper (mvnw.cmd) not found!
    echo Please run this script from the project root directory.
    pause
    exit /b 1
)

REM spring-boot:run compiles the project itself, so no separate package step.
echo Starting the Spring Boot application...
echo The application will be available at: http://localhost:8080
echo Press Ctrl+C to stop the server.
echo.

call mvnw.cmd spring-boot:run

pause
