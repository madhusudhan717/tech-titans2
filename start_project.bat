@echo off
echo 🏥 Hospital Digital Twin - Starting System
echo ==========================================

echo.
echo 📦 Installing Python dependencies...
pip install -r requirements.txt

echo.
echo 🗄️ Setting up database...
cd backend
python database.py
cd ..

echo.
echo 🚀 Starting Flask backend...
start cmd /k "cd backend && python app.py"

echo.
echo ⏳ Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo.
echo 📦 Installing frontend dependencies...
cd frontend
npm install

echo.
echo 🎨 Starting React frontend...
start cmd /k "npm run dev"

echo.
echo ✅ System started successfully!
echo.
echo 🌐 Frontend: http://localhost:3000
echo 🔧 Backend: http://localhost:5000
echo.
echo Press any key to exit...
pause > nul
