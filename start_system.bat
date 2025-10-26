@echo off
echo 🏥 Starting Hospital Digital Twin System
echo ======================================

echo.
echo 🚀 Starting Flask Backend...
start "Backend" cmd /k "cd /d C:\Users\madhu sudhan\OneDrive\Desktop\hospital-digital-twin\backend && python app.py"

echo.
echo ⏳ Waiting 3 seconds for backend to start...
timeout /t 3 /nobreak > nul

echo.
echo 🎨 Starting React Frontend...
start "Frontend" cmd /k "cd /d C:\Users\madhu sudhan\OneDrive\Desktop\hospital-digital-twin\frontend && npm run dev"

echo.
echo ✅ System Started!
echo.
echo 🌐 Frontend: http://localhost:3000
echo 🔧 Backend: http://localhost:5000
echo.
echo Press any key to exit...
pause > nul
