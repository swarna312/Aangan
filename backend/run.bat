@echo off
echo ====================================================
echo  Starting AANGAN Standalone Web and REST API Server
echo ====================================================
cd ..
java -cp backend/bin com.aangan.server.AanganServer
pause
