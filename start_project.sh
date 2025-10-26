#!/bin/bash

echo "🏥 Hospital Digital Twin - Starting System"
echo "=========================================="

echo ""
echo "📦 Installing Python dependencies..."
pip install -r requirements.txt

echo ""
echo "🗄️ Setting up database..."
cd backend
python database.py
cd ..

echo ""
echo "🚀 Starting Flask backend..."
gnome-terminal -- bash -c "cd backend && python app.py; exec bash" &

echo ""
echo "⏳ Waiting for backend to start..."
sleep 5

echo ""
echo "📦 Installing frontend dependencies..."
cd frontend
npm install

echo ""
echo "🎨 Starting React frontend..."
gnome-terminal -- bash -c "npm run dev; exec bash" &

echo ""
echo "✅ System started successfully!"
echo ""
echo "🌐 Frontend: http://localhost:3000"
echo "🔧 Backend: http://localhost:5000"
echo ""
echo "Press any key to exit..."
read -n 1
