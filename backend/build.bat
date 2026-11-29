@echo off
echo ====================================================
echo  Compiling AANGAN Java Backend
echo ====================================================
if not exist "backend\bin" mkdir "backend\bin"

javac -d backend/bin backend/src/com/aangan/model/*.java backend/src/com/aangan/service/*.java backend/src/com/aangan/dao/*.java backend/src/com/aangan/server/*.java

if %ERRORLEVEL% EQU 0 (
    echo [SUCCESS] AANGAN Backend compiled successfully to backend/bin!
) else (
    echo [ERROR] Compilation failed. Please ensure JDK 11+ is installed and in PATH.
)
pause
