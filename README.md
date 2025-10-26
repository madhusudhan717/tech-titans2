# Hospital Digital Twin - Flask API

A Flask-based REST API for managing patient data and checking doctor availability in a hospital digital twin system.

## Features

### Patient Management
- Create, read, update, and delete patient records
- Store comprehensive patient information including medical history, allergies, and medications
- Track patient creation and update timestamps

### Doctor Availability System
- Check doctor availability for specific days and times
- View doctor schedules and specialties
- Book appointments with available doctors
- Real-time availability checking

## Installation

1. **Clone or download the project files**

2. **Install Python dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the Flask application:**
   ```bash
   python app.py
   ```

4. **The API will be available at:** `http://localhost:5000`

## API Endpoints

### Patient Routes

#### Get All Patients
```
GET /api/patients
```
Returns a list of all patients in the system.

#### Get Specific Patient
```
GET /api/patients/{patient_id}
```
Returns details of a specific patient by ID.

#### Create New Patient
```
POST /api/patients
Content-Type: application/json

{
    "name": "John Doe",
    "age": 35,
    "gender": "Male",
    "contact_number": "+1234567890",
    "medical_history": "Diabetes, Hypertension",
    "emergency_contact": "+0987654321",
    "allergies": ["Penicillin", "Shellfish"],
    "current_medications": ["Metformin", "Lisinopril"]
}
```

#### Update Patient
```
PUT /api/patients/{patient_id}
Content-Type: application/json

{
    "name": "John Smith",
    "age": 36,
    "medical_history": "Diabetes, Hypertension, Asthma"
}
```

#### Delete Patient
```
DELETE /api/patients/{patient_id}
```

### Doctor Availability Routes

#### Get All Doctors
```
GET /api/doctors
```
Returns a list of all doctors with their specialties and schedules.

#### Get Specific Doctor
```
GET /api/doctors/{doctor_id}
```
Returns details of a specific doctor by ID.

#### Check Doctor Availability
```
GET /api/doctors/{doctor_id}/availability?day=monday&time=10:00
```
Checks if a specific doctor is available at a given day and time.

#### Get Available Doctors
```
GET /api/doctors/available?day=monday&time=10:00
```
Returns all doctors available at a specific day and time.

#### Get Doctor Schedule
```
GET /api/doctors/{doctor_id}/schedule
```
Returns the complete weekly schedule for a specific doctor.

#### Book Appointment
```
POST /api/appointments
Content-Type: application/json

{
    "patient_id": 1,
    "doctor_id": 1,
    "day": "monday",
    "time": "10:00",
    "reason": "Regular checkup"
}
```

## Sample Data

The application comes pre-loaded with sample doctors:

1. **Dr. Sarah Johnson** - Cardiology
   - Available: Mon-Fri 9:00-17:00, Sat 10:00-14:00
   - Unavailable: Sunday

2. **Dr. Michael Chen** - Neurology
   - Available: Mon-Fri 8:00-16:00
   - Unavailable: Weekend

3. **Dr. Emily Rodriguez** - Pediatrics
   - Available: Mon-Fri 9:00-18:00, Sat 9:00-15:00
   - Unavailable: Sunday

## API Response Format

All API responses follow this format:

### Success Response
```json
{
    "success": true,
    "data": { ... },
    "message": "Optional success message"
}
```

### Error Response
```json
{
    "success": false,
    "message": "Error description"
}
```

## Testing the API

You can test the API using tools like:
- **Postman**
- **curl**
- **Python requests library**
- **Browser** (for GET requests)

### Example curl commands:

```bash
# Get all patients
curl http://localhost:5000/api/patients

# Create a new patient
curl -X POST http://localhost:5000/api/patients \
  -H "Content-Type: application/json" \
  -d '{"name":"Jane Doe","age":28,"gender":"Female","contact_number":"+1234567890","medical_history":"None"}'

# Check doctor availability
curl "http://localhost:5000/api/doctors/1/availability?day=monday&time=10:00"

# Get available doctors
curl "http://localhost:5000/api/doctors/available?day=tuesday&time=14:00"
```

## Data Storage

Currently, the application uses in-memory storage for demonstration purposes. In a production environment, you would want to:

- Use a proper database (PostgreSQL, MySQL, MongoDB)
- Implement data persistence
- Add data validation and sanitization
- Implement authentication and authorization
- Add logging and monitoring

## Error Handling

The API includes comprehensive error handling for:
- Missing required fields
- Invalid patient/doctor IDs
- Doctor availability conflicts
- Server errors

## Development

To extend this application, consider adding:
- Authentication and user management
- Appointment cancellation and rescheduling
- Medical records management
- Notification system
- Database integration
- API documentation with Swagger/OpenAPI
- Unit tests
- Docker containerization

## License

This project is for educational and demonstration purposes.
