@echo off
REM Keyboard Shortcut Fix - Version 2.0
REM Changes Alt+S to Ctrl+S (triggers actual save button with validation)

title Keyboard Shortcut Fix v2.0

echo.
echo ============================================================
echo   KEYBOARD SHORTCUT FIX - Version 2.0
echo ============================================================
echo.
echo This script will fix keyboard shortcuts in your application:
echo   - Changes Alt+S to Ctrl+S for save operations
echo   - Preserves Alt+Shift+C, Alt+Shift+F, Alt+Shift+S, Esc
echo   - Ctrl+S will trigger the actual save button (with validation)
echo.
echo IMPORTANT NOTES:
echo   1. Automatic backup will be created
echo   2. 17 files will be modified
echo   3. You must rebuild after: ng build
echo   4. "Invalid Form Data" means form has validation errors
echo.
echo ============================================================
echo.

REM Check if PowerShell is available
where powershell >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] PowerShell is not available on this system.
    echo Please install PowerShell or run the .ps1 script manually.
    echo.
    pause
    exit /b 1
)

echo Press any key to continue or close this window to cancel...
pause >nul

echo.
echo ============================================================
echo   RUNNING FIX SCRIPT...
echo ============================================================
echo.

REM Run the PowerShell script
powershell -ExecutionPolicy Bypass -File "%~dp0fix-keyboard-shortcuts-v2.ps1"

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Script execution failed!
    echo.
    pause
    exit /b 1
)

echo.
echo ============================================================
echo   FIX COMPLETED!
echo ============================================================
echo.

REM Ask if user wants to verify
set /p verify="Would you like to verify the changes? (yes/no): "

if /i "%verify%"=="yes" (
    echo.
    echo ============================================================
    echo   RUNNING VERIFICATION...
    echo ============================================================
    echo.
    powershell -ExecutionPolicy Bypass -File "%~dp0verify-keyboard-shortcuts.ps1"
)

echo.
echo ============================================================
echo   NEXT STEPS
echo ============================================================
echo.
echo 1. Rebuild your application:
echo    ng build
echo.
echo 2. Clear browser cache:
echo    Press Ctrl+Shift+Delete in browser
echo.
echo 3. Test Ctrl+S in all modules:
echo    - Dashboard
echo    - Patient Registration
echo    - Appointment
echo    - IPD
echo.
echo 4. If you see "Invalid Form Data":
echo    - This is NORMAL validation behavior
echo    - Fill all required fields (marked with *)
echo    - Check browser console (F12) for details
echo    - See COMPLETE-GUIDE.md for more info
echo.
echo ============================================================
echo.
echo For detailed information, read: COMPLETE-GUIDE.md
echo.
pause
