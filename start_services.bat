@echo off
echo 🏥 Starting Hospital Digital Twin System
echo ======================================

echo.
echo 📦 Installing missing dependencies...
pip install flask-cors

echo.
echo 🚀 Starting Flask Backend...
start "Backend Server" cmd /k "cd /d C:\Users\madhu sudhan\OneDrive\Desktop\hospital-digital-twin\backend && python app.py"

echo.
echo ⏳ Waiting 3 seconds for backend to start...
timeout /t 3 /nobreak > nul

echo.
echo 🎨 Starting React Frontend...
start "Frontend Server" cmd /k "cd /d C:\Users\madhu sudhan\OneDrive\Desktop\hospital-digital-twin\frontend && npm run dev"

echo.
echo ✅ System Started Successfully!
echo.
echo 🌐 Frontend: http://localhost:3000
echo 🔧 Backend: http://localhost:5000
echo.
echo Press any key to exit...
pause > nul


