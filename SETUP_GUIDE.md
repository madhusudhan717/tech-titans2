# Hospital Digital Twin - Complete Setup Guide

This guide will help you set up and run the complete Hospital Digital Twin system with both backend and frontend.

## 🏥 Project Overview

The Hospital Digital Twin is a comprehensive system that includes:
- **Flask Backend API** - Patient management, doctor scheduling, AI recommendations
- **React Frontend** - Modern 3D dashboard with real-time visualization
- **AI Agent Integration** - xAI Grok for health recommendations
- **SQLite Database** - Patient and doctor data storage

## 📋 Prerequisites

- **Python 3.8+** with pip
- **Node.js 16+** with npm
- **Git** (for cloning the repository)
- **xAI API Key** (for AI recommendations)

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <your-repository-url>
cd hospital-digital-twin
```

### 2. Backend Setup

#### Install Python Dependencies
```bash
pip install -r requirements.txt
```

#### Set up Environment Variables
Create a `.env` file in the `backend/` directory:
```bash
cd backend
touch .env
```

Add your xAI API key to `.env`:
```
XAI_API_KEY=your_xai_api_key_here
```

#### Initialize Database
```bash
cd backend
python database.py
```

#### Start the Backend Server
```bash
python app.py
```

The backend will be available at `http://localhost:5000`

### 3. Frontend Setup

#### Install Frontend Dependencies
```bash
cd frontend
npm install
```

#### Start the Frontend Development Server
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

## 🔧 Detailed Setup Instructions

### Backend Configuration

#### 1. Python Environment Setup
```bash
# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

#### 2. Database Setup
The database will be automatically created when you run the backend. It includes:
- **Patients table** - Patient information and medical records
- **Doctors table** - Doctor information and schedules
- **Recommendations table** - AI-generated recommendations

#### 3. API Endpoints
The backend provides these main endpoints:
- `GET /api/patients` - Get all patients
- `POST /api/patients` - Create new patient
- `GET /api/doctors` - Get all doctors
- `POST /api/check-visit` - Check visit availability
- `POST /api/appointments` - Book appointments

### Frontend Configuration

#### 1. Development Server
The frontend uses Vite for fast development:
```bash
cd frontend
npm run dev
```

#### 2. Production Build
```bash
npm run build
npm run preview
```

#### 3. API Configuration
The frontend is configured to connect to the backend at `http://localhost:5000`. If your backend runs on a different port, update the `API_BASE_URL` in `src/services/api.js`.

## 🎯 Features Walkthrough

### 1. Digital Twin Dashboard
- **3D Hospital Visualization**: Interactive floor plan
- **Live Doctor Tracking**: Real-time position updates
- **Department Zones**: ER, OR, ICU, General wards
- **Resource Monitoring**: Beds, rooms, equipment status

### 2. Patient Management
- **Add Patients**: Complete patient registration
- **Search & Filter**: Find patients quickly
- **Medical Records**: Track conditions and medications
- **Visit Scheduling**: Check doctor availability

### 3. Doctor Availability
- **Schedule View**: See doctor availability
- **Appointment Booking**: Book with available doctors
- **Real-time Status**: Live availability updates
- **Specialty Filtering**: Find doctors by specialization

### 4. AI Integration
- **Health Recommendations**: AI-powered suggestions
- **Predictive Analytics**: Forecast patient needs
- **Emergency Alerts**: Critical situation notifications
- **Smart Scheduling**: Optimize appointment times

## 🔍 Testing the System

### 1. Backend API Testing
```bash
# Test health endpoint
curl http://localhost:5000/

# Get all patients
curl http://localhost:5000/api/patients

# Check visit availability
curl -X POST http://localhost:5000/api/check-visit \
  -H "Content-Type: application/json" \
  -d '{"patient_id": "P001", "department": "General"}'
```

### 2. Frontend Testing
1. Open `http://localhost:3000`
2. Navigate through different sections
3. Test patient management
4. Check doctor availability
5. Try booking appointments

## 🛠️ Troubleshooting

### Common Issues

#### Backend Issues
1. **Port 5000 already in use**
   ```bash
   # Kill process using port 5000
   lsof -ti:5000 | xargs kill -9
   ```

2. **Database connection errors**
   ```bash
   # Delete and recreate database
   rm backend/hospital.db
   python backend/database.py
   ```

3. **Missing dependencies**
   ```bash
   pip install -r requirements.txt
   ```

#### Frontend Issues
1. **Port 3000 already in use**
   ```bash
   # Kill process using port 3000
   lsof -ti:3000 | xargs kill -9
   ```

2. **Node modules issues**
   ```bash
   cd frontend
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **Build errors**
   ```bash
   npm run build
   ```

### CORS Issues
If you encounter CORS errors, ensure the Flask backend has CORS enabled:
```python
from flask_cors import CORS
CORS(app)
```

### API Connection Issues
1. Check backend is running on port 5000
2. Verify API endpoints are accessible
3. Check browser console for errors
4. Ensure CORS is properly configured

## 📊 Sample Data

The system comes with sample data:
- **3 Sample Patients** with medical histories
- **4 Sample Doctors** with different specialties
- **Pre-configured Schedules** for testing

## 🔐 Security Considerations

### Development
- API keys should be stored in environment variables
- Never commit `.env` files to version control
- Use HTTPS in production

### Production
- Implement proper authentication
- Use secure database connections
- Enable CORS only for trusted domains
- Add rate limiting and input validation

## 📈 Performance Optimization

### Backend
- Use database connection pooling
- Implement caching for frequently accessed data
- Add database indexes for better query performance

### Frontend
- Use React.memo for expensive components
- Implement lazy loading for large datasets
- Optimize bundle size with code splitting

## 🚀 Deployment

### Backend Deployment
1. Use a production WSGI server (Gunicorn)
2. Set up reverse proxy (Nginx)
3. Use production database (PostgreSQL)
4. Configure environment variables

### Frontend Deployment
1. Build production bundle: `npm run build`
2. Serve static files with Nginx
3. Configure API proxy for backend
4. Use CDN for static assets

## 📝 Development Guidelines

### Code Style
- Follow PEP 8 for Python
- Use ESLint for JavaScript
- Write meaningful commit messages
- Add comments for complex logic

### Testing
- Write unit tests for API endpoints
- Test frontend components
- Implement integration tests
- Use test databases for development

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📞 Support

For issues and questions:
1. Check the troubleshooting section
2. Review the API documentation
3. Check the browser console for errors
4. Verify all services are running

## 🎉 Success!

Once everything is set up, you should have:
- ✅ Backend API running on port 5000
- ✅ Frontend running on port 3000
- ✅ Database with sample data
- ✅ AI integration working
- ✅ Full Hospital Digital Twin system operational

Enjoy exploring your Hospital Digital Twin system! 🏥✨
