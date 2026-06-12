@echo off
REM Batch file to run the keyboard shortcut fix script
REM Double-click this file to run the fix

echo ========================================
echo Keyboard Shortcut Fix - Easy Launcher
echo ========================================
echo.

REM Check if PowerShell is available
where powershell >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: PowerShell is not available on this system.
    echo Please install PowerShell or run the .ps1 script manually.
    pause
    exit /b 1
)

echo This will fix keyboard shortcuts (Alt+S to Ctrl+S)
echo.
echo Press any key to continue or close this window to cancel...
pause >nul

echo.
echo Running fix script...
echo.

REM Run the PowerShell script
powershell -ExecutionPolicy Bypass -File "%~dp0fix-keyboard-shortcuts.ps1"

echo.
echo ========================================
echo.
echo Would you like to verify the changes?
echo.
set /p verify="Type 'yes' to verify or press Enter to skip: "

if /i "%verify%"=="yes" (
    echo.
    echo Running verification...
    echo.
    powershell -ExecutionPolicy Bypass -File "%~dp0verify-keyboard-shortcuts.ps1"
)

echo.
echo ========================================
echo.
echo IMPORTANT: Remember to rebuild your application!
echo Run: ng build
echo.
echo Press any key to exit...
pause >nul
