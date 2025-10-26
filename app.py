from flask import Flask, request, jsonify
from datetime import datetime, timedelta
import json
import os
import logging
from typing import Dict, List, Optional, Union
import asyncio

# Initialize Flask application
app = Flask(__name__)

# Configure logging for better error tracking
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# In-memory data storage (in production, use a proper database)
# This simulates a database for demonstration purposes
patients_db: List[Dict] = []
doctors_db: List[Dict] = [
    {
        "id": 1,
        "name": "Dr. Sarah Johnson",
        "specialty": "Cardiology",
        "availability": {
            "monday": {"start": "09:00", "end": "17:00"},
            "tuesday": {"start": "09:00", "end": "17:00"},
            "wednesday": {"start": "09:00", "end": "17:00"},
            "thursday": {"start": "09:00", "end": "17:00"},
            "friday": {"start": "09:00", "end": "17:00"},
            "saturday": {"start": "10:00", "end": "14:00"},
            "sunday": "unavailable"
        },
        "current_appointments": []
    },
    {
        "id": 2,
        "name": "Dr. Michael Chen",
        "specialty": "Neurology",
        "availability": {
            "monday": {"start": "08:00", "end": "16:00"},
            "tuesday": {"start": "08:00", "end": "16:00"},
            "wednesday": {"start": "08:00", "end": "16:00"},
            "thursday": {"start": "08:00", "end": "16:00"},
            "friday": {"start": "08:00", "end": "16:00"},
            "saturday": "unavailable",
            "sunday": "unavailable"
        },
        "current_appointments": []
    },
    {
        "id": 3,
        "name": "Dr. Emily Rodriguez",
        "specialty": "Pediatrics",
        "availability": {
            "monday": {"start": "09:00", "end": "18:00"},
            "tuesday": {"start": "09:00", "end": "18:00"},
            "wednesday": {"start": "09:00", "end": "18:00"},
            "thursday": {"start": "09:00", "end": "18:00"},
            "friday": {"start": "09:00", "end": "18:00"},
            "saturday": {"start": "09:00", "end": "15:00"},
            "sunday": "unavailable"
        },
        "current_appointments": []
    }
]

# Helper functions for data manipulation
# These functions provide abstraction over the in-memory storage

def get_next_patient_id() -> int:
    """
    Generate the next available patient ID.
    
    Returns:
        int: The next sequential patient ID
    """
    try:
        return max([p.get('id', 0) for p in patients_db], default=0) + 1
    except Exception as e:
        logger.error(f"Error generating patient ID: {e}")
        return 1  # Fallback to 1 if there's an error

def find_patient(patient_id: int) -> Optional[Dict]:
    """
    Find a patient by their ID.
    
    Args:
        patient_id (int): The ID of the patient to find
        
    Returns:
        Optional[Dict]: Patient data if found, None otherwise
    """
    try:
        return next((p for p in patients_db if p['id'] == patient_id), None)
    except Exception as e:
        logger.error(f"Error finding patient {patient_id}: {e}")
        return None

def find_doctor(doctor_id: int) -> Optional[Dict]:
    """
    Find a doctor by their ID.
    
    Args:
        doctor_id (int): The ID of the doctor to find
        
    Returns:
        Optional[Dict]: Doctor data if found, None otherwise
    """
    try:
        return next((d for d in doctors_db if d['id'] == doctor_id), None)
    except Exception as e:
        logger.error(f"Error finding doctor {doctor_id}: {e}")
        return None

def is_time_available(doctor: Dict, day: str, time: str) -> bool:
    """
    Check if a doctor is available at a specific time on a specific day.
    
    Args:
        doctor (Dict): Doctor data containing availability schedule
        day (str): Day of the week (lowercase)
        time (str): Time in HH:MM format
        
    Returns:
        bool: True if doctor is available, False otherwise
    """
    try:
        # Validate input parameters
        if not doctor or not day or not time:
            logger.warning("Invalid parameters provided to is_time_available")
            return False
            
        # Check if the day exists in doctor's availability
        if day not in doctor['availability']:
            logger.info(f"Day '{day}' not found in doctor's schedule")
            return False
        
        availability = doctor['availability'][day]
        
        # Check if doctor is marked as unavailable for this day
        if availability == "unavailable":
            logger.info(f"Doctor is unavailable on {day}")
            return False
        
        # Parse time strings and compare
        start_time = datetime.strptime(availability['start'], '%H:%M').time()
        end_time = datetime.strptime(availability['end'], '%H:%M').time()
        appointment_time = datetime.strptime(time, '%H:%M').time()
        
        # Check if appointment time falls within available hours
        is_available = start_time <= appointment_time <= end_time
        
        logger.info(f"Doctor availability check: {is_available} for {day} at {time}")
        return is_available
        
    except ValueError as e:
        logger.error(f"Invalid time format provided: {time}. Error: {e}")
        return False
    except KeyError as e:
        logger.error(f"Missing key in doctor availability data: {e}")
        return False
    except Exception as e:
        logger.error(f"Unexpected error in is_time_available: {e}")
        return False

# Patient Data Routes
# These routes handle CRUD operations for patient data

@app.route('/api/patients', methods=['GET'])
async def get_patients():
    """
    Retrieve all patients from the database.
    
    Returns:
        JSON response containing all patient records
    """
    try:
        logger.info("Retrieving all patients")
        
        # Simulate async database operation
        await asyncio.sleep(0.01)  # Small delay to simulate async operation
        
        return jsonify({
            "success": True,
            "data": patients_db,
            "count": len(patients_db),
            "message": f"Retrieved {len(patients_db)} patients"
        })
        
    except Exception as e:
        logger.error(f"Error retrieving patients: {e}")
        return jsonify({
            "success": False,
            "message": "Failed to retrieve patients",
            "error": str(e)
        }), 500

@app.route('/api/patients/<int:patient_id>', methods=['GET'])
async def get_patient(patient_id: int):
    """
    Retrieve a specific patient by their ID.
    
    Args:
        patient_id (int): The ID of the patient to retrieve
        
    Returns:
        JSON response containing patient data or error message
    """
    try:
        logger.info(f"Retrieving patient with ID: {patient_id}")
        
        # Validate input
        if not isinstance(patient_id, int) or patient_id <= 0:
            return jsonify({
                "success": False,
                "message": "Invalid patient ID provided"
            }), 400
        
        # Simulate async database operation
        await asyncio.sleep(0.01)
        
        patient = find_patient(patient_id)
        if not patient:
            logger.warning(f"Patient with ID {patient_id} not found")
            return jsonify({
                "success": False,
                "message": f"Patient with ID {patient_id} not found"
            }), 404
        
        logger.info(f"Successfully retrieved patient: {patient['name']}")
        return jsonify({
            "success": True,
            "data": patient,
            "message": f"Patient {patient['name']} retrieved successfully"
        })
        
    except Exception as e:
        logger.error(f"Error retrieving patient {patient_id}: {e}")
        return jsonify({
            "success": False,
            "message": "Failed to retrieve patient",
            "error": str(e)
        }), 500

@app.route('/api/patients', methods=['POST'])
async def create_patient():
    """
    Create a new patient record.
    
    Expected JSON payload:
        {
            "name": "string",
            "age": "integer",
            "gender": "string",
            "contact_number": "string",
            "medical_history": "string",
            "emergency_contact": "string (optional)",
            "allergies": "array (optional)",
            "current_medications": "array (optional)"
        }
        
    Returns:
        JSON response containing the created patient data
    """
    try:
        logger.info("Creating new patient")
        
        # Validate request data
        if not request.is_json:
            return jsonify({
                "success": False,
                "message": "Request must be JSON"
            }), 400
            
        data = request.get_json()
        if not data:
            return jsonify({
                "success": False,
                "message": "No data provided"
            }), 400
        
        # Validate required fields
        required_fields = ['name', 'age', 'gender', 'contact_number', 'medical_history']
        missing_fields = [field for field in required_fields if field not in data]
        
        if missing_fields:
            return jsonify({
                "success": False,
                "message": f"Missing required fields: {', '.join(missing_fields)}"
            }), 400
        
        # Validate data types and values
        if not isinstance(data['age'], int) or data['age'] <= 0:
            return jsonify({
                "success": False,
                "message": "Age must be a positive integer"
            }), 400
            
        if not isinstance(data['name'], str) or len(data['name'].strip()) == 0:
            return jsonify({
                "success": False,
                "message": "Name must be a non-empty string"
            }), 400
        
        # Simulate async database operation
        await asyncio.sleep(0.01)
        
        # Create new patient with comprehensive data
        new_patient = {
            "id": get_next_patient_id(),
            "name": data['name'].strip(),
            "age": data['age'],
            "gender": data['gender'].strip(),
            "contact_number": data['contact_number'].strip(),
            "medical_history": data['medical_history'].strip(),
            "emergency_contact": data.get('emergency_contact', '').strip(),
            "allergies": data.get('allergies', []),
            "current_medications": data.get('current_medications', []),
            "created_at": datetime.now().isoformat(),
            "updated_at": datetime.now().isoformat()
        }
        
        # Add patient to database
        patients_db.append(new_patient)
        
        logger.info(f"Successfully created patient: {new_patient['name']} (ID: {new_patient['id']})")
        
        return jsonify({
            "success": True,
            "message": f"Patient {new_patient['name']} created successfully",
            "data": new_patient
        }), 201
        
    except Exception as e:
        logger.error(f"Error creating patient: {e}")
        return jsonify({
            "success": False,
            "message": "Failed to create patient",
            "error": str(e)
        }), 500

@app.route('/api/patients/<int:patient_id>', methods=['PUT'])
async def update_patient(patient_id: int):
    """
    Update an existing patient's information.
    
    Args:
        patient_id (int): The ID of the patient to update
        
    Returns:
        JSON response containing updated patient data
    """
    try:
        logger.info(f"Updating patient with ID: {patient_id}")
        
        # Validate input
        if not isinstance(patient_id, int) or patient_id <= 0:
            return jsonify({
                "success": False,
                "message": "Invalid patient ID provided"
            }), 400
        
        # Validate request data
        if not request.is_json:
            return jsonify({
                "success": False,
                "message": "Request must be JSON"
            }), 400
            
        data = request.get_json()
        if not data:
            return jsonify({
                "success": False,
                "message": "No data provided for update"
            }), 400
        
        # Simulate async database operation
        await asyncio.sleep(0.01)
        
        patient = find_patient(patient_id)
        if not patient:
            logger.warning(f"Patient with ID {patient_id} not found for update")
            return jsonify({
                "success": False,
                "message": f"Patient with ID {patient_id} not found"
            }), 404
        
        # Track changes for logging
        changes_made = []
        
        # Update patient fields with validation
        updatable_fields = ['name', 'age', 'gender', 'contact_number', 'medical_history', 
                          'emergency_contact', 'allergies', 'current_medications']
        
        for field in updatable_fields:
            if field in data:
                # Validate specific fields
                if field == 'age' and (not isinstance(data[field], int) or data[field] <= 0):
                    return jsonify({
                        "success": False,
                        "message": "Age must be a positive integer"
                    }), 400
                
                if field == 'name' and (not isinstance(data[field], str) or len(data[field].strip()) == 0):
                    return jsonify({
                        "success": False,
                        "message": "Name must be a non-empty string"
                    }), 400
                
                # Update the field
                old_value = patient.get(field, '')
                if field in ['name', 'gender', 'contact_number', 'medical_history', 'emergency_contact']:
                    patient[field] = data[field].strip()
                else:
                    patient[field] = data[field]
                
                changes_made.append(f"{field}: '{old_value}' -> '{patient[field]}'")
        
        # Update timestamp
        patient['updated_at'] = datetime.now().isoformat()
        
        logger.info(f"Successfully updated patient {patient['name']} (ID: {patient_id}). Changes: {'; '.join(changes_made)}")
        
        return jsonify({
            "success": True,
            "message": f"Patient {patient['name']} updated successfully",
            "data": patient,
            "changes": changes_made
        })
        
    except Exception as e:
        logger.error(f"Error updating patient {patient_id}: {e}")
        return jsonify({
            "success": False,
            "message": "Failed to update patient",
            "error": str(e)
        }), 500

@app.route('/api/patients/<int:patient_id>', methods=['DELETE'])
async def delete_patient(patient_id: int):
    """
    Delete a patient from the database.
    
    Args:
        patient_id (int): The ID of the patient to delete
        
    Returns:
        JSON response confirming deletion
    """
    try:
        logger.info(f"Attempting to delete patient with ID: {patient_id}")
        
        # Validate input
        if not isinstance(patient_id, int) or patient_id <= 0:
            return jsonify({
                "success": False,
                "message": "Invalid patient ID provided"
            }), 400
        
        # Simulate async database operation
        await asyncio.sleep(0.01)
        
        patient = find_patient(patient_id)
        if not patient:
            logger.warning(f"Patient with ID {patient_id} not found for deletion")
            return jsonify({
                "success": False,
                "message": f"Patient with ID {patient_id} not found"
            }), 404
        
        # Store patient name for logging before deletion
        patient_name = patient['name']
        
        # Remove patient from database
        patients_db.remove(patient)
        
        logger.info(f"Successfully deleted patient: {patient_name} (ID: {patient_id})")
        
        return jsonify({
            "success": True,
            "message": f"Patient {patient_name} deleted successfully"
        })
        
    except ValueError as e:
        logger.error(f"Value error while deleting patient {patient_id}: {e}")
        return jsonify({
            "success": False,
            "message": "Patient not found in database",
            "error": str(e)
        }), 404
    except Exception as e:
        logger.error(f"Error deleting patient {patient_id}: {e}")
        return jsonify({
            "success": False,
            "message": "Failed to delete patient",
            "error": str(e)
        }), 500

# Doctor Availability Routes
# These routes handle doctor availability checking and appointment booking

@app.route('/api/doctors', methods=['GET'])
async def get_doctors():
    """
    Retrieve all doctors from the database.
    
    Returns:
        JSON response containing all doctor records with their schedules
    """
    try:
        logger.info("Retrieving all doctors")
        
        # Simulate async database operation
        await asyncio.sleep(0.01)
        
        return jsonify({
            "success": True,
            "data": doctors_db,
            "count": len(doctors_db),
            "message": f"Retrieved {len(doctors_db)} doctors"
        })
        
    except Exception as e:
        logger.error(f"Error retrieving doctors: {e}")
        return jsonify({
            "success": False,
            "message": "Failed to retrieve doctors",
            "error": str(e)
        }), 500

@app.route('/api/doctors/<int:doctor_id>', methods=['GET'])
async def get_doctor(doctor_id: int):
    """
    Retrieve a specific doctor by their ID.
    
    Args:
        doctor_id (int): The ID of the doctor to retrieve
        
    Returns:
        JSON response containing doctor data or error message
    """
    try:
        logger.info(f"Retrieving doctor with ID: {doctor_id}")
        
        # Validate input
        if not isinstance(doctor_id, int) or doctor_id <= 0:
            return jsonify({
                "success": False,
                "message": "Invalid doctor ID provided"
            }), 400
        
        # Simulate async database operation
        await asyncio.sleep(0.01)
        
        doctor = find_doctor(doctor_id)
        if not doctor:
            logger.warning(f"Doctor with ID {doctor_id} not found")
            return jsonify({
                "success": False,
                "message": f"Doctor with ID {doctor_id} not found"
            }), 404
        
        logger.info(f"Successfully retrieved doctor: {doctor['name']}")
        return jsonify({
            "success": True,
            "data": doctor,
            "message": f"Doctor {doctor['name']} retrieved successfully"
        })
        
    except Exception as e:
        logger.error(f"Error retrieving doctor {doctor_id}: {e}")
        return jsonify({
            "success": False,
            "message": "Failed to retrieve doctor",
            "error": str(e)
        }), 500

@app.route('/api/doctors/<int:doctor_id>/availability', methods=['GET'])
async def check_doctor_availability(doctor_id: int):
    """
    Check if a specific doctor is available at a given day and time.
    
    Query Parameters:
        day (str): Day of the week (e.g., 'monday', 'tuesday')
        time (str): Time in HH:MM format (e.g., '10:00', '14:30')
        
    Args:
        doctor_id (int): The ID of the doctor to check
        
    Returns:
        JSON response with availability status and schedule information
    """
    try:
        logger.info(f"Checking availability for doctor ID: {doctor_id}")
        
        # Validate doctor ID
        if not isinstance(doctor_id, int) or doctor_id <= 0:
            return jsonify({
                "success": False,
                "message": "Invalid doctor ID provided"
            }), 400
        
        # Get query parameters
        day = request.args.get('day', '').lower().strip()
        time = request.args.get('time', '').strip()
        
        # Validate required parameters
        if not day or not time:
            return jsonify({
                "success": False,
                "message": "Please provide both 'day' and 'time' parameters",
                "example": "/api/doctors/1/availability?day=monday&time=10:00"
            }), 400
        
        # Validate day format
        valid_days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
        if day not in valid_days:
            return jsonify({
                "success": False,
                "message": f"Invalid day '{day}'. Must be one of: {', '.join(valid_days)}"
            }), 400
        
        # Validate time format
        try:
            datetime.strptime(time, '%H:%M')
        except ValueError:
            return jsonify({
                "success": False,
                "message": f"Invalid time format '{time}'. Use HH:MM format (e.g., '10:00', '14:30')"
            }), 400
        
        # Simulate async database operation
        await asyncio.sleep(0.01)
        
        doctor = find_doctor(doctor_id)
        if not doctor:
            logger.warning(f"Doctor with ID {doctor_id} not found")
            return jsonify({
                "success": False,
                "message": f"Doctor with ID {doctor_id} not found"
            }), 404
        
        # Check availability
        available = is_time_available(doctor, day, time)
        
        logger.info(f"Doctor {doctor['name']} availability for {day} at {time}: {available}")
        
        return jsonify({
            "success": True,
            "data": {
                "doctor_id": doctor_id,
                "doctor_name": doctor['name'],
                "specialty": doctor['specialty'],
                "day": day,
                "time": time,
                "available": available,
                "availability_schedule": doctor['availability'][day] if day in doctor['availability'] else "unavailable",
                "current_appointments_count": len(doctor['current_appointments'])
            },
            "message": f"Doctor {doctor['name']} is {'available' if available else 'not available'} on {day} at {time}"
        })
        
    except Exception as e:
        logger.error(f"Error checking doctor availability for {doctor_id}: {e}")
        return jsonify({
            "success": False,
            "message": "Failed to check doctor availability",
            "error": str(e)
        }), 500

@app.route('/api/doctors/available', methods=['GET'])
async def get_available_doctors():
    """
    Find all doctors who are available at a specific day and time.
    
    Query Parameters:
        day (str): Day of the week (e.g., 'monday', 'tuesday')
        time (str): Time in HH:MM format (e.g., '10:00', '14:30')
        
    Returns:
        JSON response containing list of available doctors
    """
    try:
        logger.info("Searching for available doctors")
        
        # Get query parameters
        day = request.args.get('day', '').lower().strip()
        time = request.args.get('time', '').strip()
        
        # Validate required parameters
        if not day or not time:
            return jsonify({
                "success": False,
                "message": "Please provide both 'day' and 'time' parameters",
                "example": "/api/doctors/available?day=monday&time=10:00"
            }), 400
        
        # Validate day format
        valid_days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
        if day not in valid_days:
            return jsonify({
                "success": False,
                "message": f"Invalid day '{day}'. Must be one of: {', '.join(valid_days)}"
            }), 400
        
        # Validate time format
        try:
            datetime.strptime(time, '%H:%M')
        except ValueError:
            return jsonify({
                "success": False,
                "message": f"Invalid time format '{time}'. Use HH:MM format (e.g., '10:00', '14:30')"
            }), 400
        
        # Simulate async database operation
        await asyncio.sleep(0.01)
        
        # Find available doctors
        available_doctors = []
        for doctor in doctors_db:
            try:
                if is_time_available(doctor, day, time):
                    available_doctors.append({
                        "id": doctor['id'],
                        "name": doctor['name'],
                        "specialty": doctor['specialty'],
                        "availability": doctor['availability'][day],
                        "current_appointments_count": len(doctor['current_appointments'])
                    })
            except Exception as e:
                logger.warning(f"Error checking availability for doctor {doctor['name']}: {e}")
                continue
        
        logger.info(f"Found {len(available_doctors)} available doctors for {day} at {time}")
        
        return jsonify({
            "success": True,
            "data": {
                "day": day,
                "time": time,
                "available_doctors": available_doctors,
                "count": len(available_doctors)
            },
            "message": f"Found {len(available_doctors)} available doctors for {day} at {time}"
        })
        
    except Exception as e:
        logger.error(f"Error searching for available doctors: {e}")
        return jsonify({
            "success": False,
            "message": "Failed to search for available doctors",
            "error": str(e)
        }), 500

@app.route('/api/doctors/<int:doctor_id>/schedule', methods=['GET'])
async def get_doctor_schedule(doctor_id: int):
    """
    Retrieve the complete weekly schedule for a specific doctor.
    
    Args:
        doctor_id (int): The ID of the doctor whose schedule to retrieve
        
    Returns:
        JSON response containing doctor's weekly schedule and current appointments
    """
    try:
        logger.info(f"Retrieving schedule for doctor ID: {doctor_id}")
        
        # Validate doctor ID
        if not isinstance(doctor_id, int) or doctor_id <= 0:
            return jsonify({
                "success": False,
                "message": "Invalid doctor ID provided"
            }), 400
        
        # Simulate async database operation
        await asyncio.sleep(0.01)
        
        doctor = find_doctor(doctor_id)
        if not doctor:
            logger.warning(f"Doctor with ID {doctor_id} not found")
            return jsonify({
                "success": False,
                "message": f"Doctor with ID {doctor_id} not found"
            }), 404
        
        logger.info(f"Successfully retrieved schedule for doctor: {doctor['name']}")
        
        return jsonify({
            "success": True,
            "data": {
                "doctor_id": doctor_id,
                "doctor_name": doctor['name'],
                "specialty": doctor['specialty'],
                "weekly_schedule": doctor['availability'],
                "current_appointments": doctor['current_appointments'],
                "total_appointments": len(doctor['current_appointments'])
            },
            "message": f"Schedule retrieved for Dr. {doctor['name']}"
        })
        
    except Exception as e:
        logger.error(f"Error retrieving schedule for doctor {doctor_id}: {e}")
        return jsonify({
            "success": False,
            "message": "Failed to retrieve doctor schedule",
            "error": str(e)
        }), 500

@app.route('/api/appointments', methods=['POST'])
async def book_appointment():
    """
    Book an appointment with a doctor for a patient.
    
    Expected JSON payload:
        {
            "patient_id": "integer",
            "doctor_id": "integer",
            "day": "string (day of week)",
            "time": "string (HH:MM format)",
            "reason": "string (optional)"
        }
        
    Returns:
        JSON response containing appointment details
    """
    try:
        logger.info("Processing appointment booking request")
        
        # Validate request data
        if not request.is_json:
            return jsonify({
                "success": False,
                "message": "Request must be JSON"
            }), 400
            
        data = request.get_json()
        if not data:
            return jsonify({
                "success": False,
                "message": "No data provided"
            }), 400
        
        # Validate required fields
        required_fields = ['patient_id', 'doctor_id', 'day', 'time']
        missing_fields = [field for field in required_fields if field not in data]
        
        if missing_fields:
            return jsonify({
                "success": False,
                "message": f"Missing required fields: {', '.join(missing_fields)}"
            }), 400
        
        # Validate data types and formats
        if not isinstance(data['patient_id'], int) or data['patient_id'] <= 0:
            return jsonify({
                "success": False,
                "message": "Patient ID must be a positive integer"
            }), 400
            
        if not isinstance(data['doctor_id'], int) or data['doctor_id'] <= 0:
            return jsonify({
                "success": False,
                "message": "Doctor ID must be a positive integer"
            }), 400
        
        # Validate day format
        day = data['day'].lower().strip()
        valid_days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
        if day not in valid_days:
            return jsonify({
                "success": False,
                "message": f"Invalid day '{day}'. Must be one of: {', '.join(valid_days)}"
            }), 400
        
        # Validate time format
        time = data['time'].strip()
        try:
            datetime.strptime(time, '%H:%M')
        except ValueError:
            return jsonify({
                "success": False,
                "message": f"Invalid time format '{time}'. Use HH:MM format (e.g., '10:00', '14:30')"
            }), 400
        
        # Simulate async database operations
        await asyncio.sleep(0.01)
        
        # Find patient and doctor
        patient = find_patient(data['patient_id'])
        doctor = find_doctor(data['doctor_id'])
        
        if not patient:
            logger.warning(f"Patient with ID {data['patient_id']} not found for appointment booking")
            return jsonify({
                "success": False,
                "message": f"Patient with ID {data['patient_id']} not found"
            }), 404
        
        if not doctor:
            logger.warning(f"Doctor with ID {data['doctor_id']} not found for appointment booking")
            return jsonify({
                "success": False,
                "message": f"Doctor with ID {data['doctor_id']} not found"
            }), 404
        
        # Check if doctor is available
        if not is_time_available(doctor, day, time):
            logger.warning(f"Doctor {doctor['name']} is not available on {day} at {time}")
            return jsonify({
                "success": False,
                "message": f"Dr. {doctor['name']} is not available on {day} at {time}",
                "suggestion": f"Try checking Dr. {doctor['name']}'s schedule for available times"
            }), 400
        
        # Check for conflicting appointments (basic check)
        conflicting_appointments = [
            appt for appt in doctor['current_appointments'] 
            if appt['day'] == day and appt['time'] == time
        ]
        
        if conflicting_appointments:
            logger.warning(f"Time slot {day} at {time} already booked for Dr. {doctor['name']}")
            return jsonify({
                "success": False,
                "message": f"Time slot {day} at {time} is already booked",
                "suggestion": "Please choose a different time slot"
            }), 409
        
        # Create appointment
        appointment = {
            "id": len(doctor['current_appointments']) + 1,
            "patient_id": data['patient_id'],
            "patient_name": patient['name'],
            "doctor_id": data['doctor_id'],
            "doctor_name": doctor['name'],
            "day": day,
            "time": time,
            "reason": data.get('reason', '').strip(),
            "status": "scheduled",
            "created_at": datetime.now().isoformat()
        }
        
        # Add appointment to doctor's schedule
        doctor['current_appointments'].append(appointment)
        
        logger.info(f"Successfully booked appointment: {patient['name']} with Dr. {doctor['name']} on {day} at {time}")
        
        return jsonify({
            "success": True,
            "message": f"Appointment booked successfully for {patient['name']} with Dr. {doctor['name']}",
            "data": appointment
        }), 201
        
    except Exception as e:
        logger.error(f"Error booking appointment: {e}")
        return jsonify({
            "success": False,
            "message": "Failed to book appointment",
            "error": str(e)
        }), 500

# Global Error Handlers
# These handlers catch and format errors that occur throughout the application

@app.errorhandler(404)
def not_found(error):
    """
    Handle 404 errors when endpoints are not found.
    
    Args:
        error: The error object from Flask
        
    Returns:
        JSON response with error message
    """
    logger.warning(f"404 error: {request.url} not found")
    return jsonify({
        "success": False,
        "message": "Endpoint not found",
        "error_code": 404,
        "requested_url": request.url
    }), 404

@app.errorhandler(405)
def method_not_allowed(error):
    """
    Handle 405 errors when HTTP methods are not allowed.
    
    Args:
        error: The error object from Flask
        
    Returns:
        JSON response with error message
    """
    logger.warning(f"405 error: Method {request.method} not allowed for {request.url}")
    return jsonify({
        "success": False,
        "message": f"Method {request.method} not allowed for this endpoint",
        "error_code": 405,
        "requested_url": request.url
    }), 405

@app.errorhandler(400)
def bad_request(error):
    """
    Handle 400 errors for bad requests.
    
    Args:
        error: The error object from Flask
        
    Returns:
        JSON response with error message
    """
    logger.warning(f"400 error: Bad request to {request.url}")
    return jsonify({
        "success": False,
        "message": "Bad request - please check your request format",
        "error_code": 400,
        "requested_url": request.url
    }), 400

@app.errorhandler(500)
def internal_error(error):
    """
    Handle 500 errors for internal server errors.
    
    Args:
        error: The error object from Flask
        
    Returns:
        JSON response with error message
    """
    logger.error(f"500 error: Internal server error at {request.url}: {error}")
    return jsonify({
        "success": False,
        "message": "Internal server error - please try again later",
        "error_code": 500,
        "requested_url": request.url
    }), 500

# Application Entry Point
# This block runs when the script is executed directly
if __name__ == '__main__':
    """
    Start the Flask development server.
    
    The server will run on all interfaces (0.0.0.0) on port 5000.
    Debug mode is enabled for development purposes.
    """
    logger.info("Starting Hospital Digital Twin Flask API server...")
    logger.info("Server will be available at: http://localhost:5000")
    logger.info("API endpoints:")
    logger.info("  - GET    /api/patients")
    logger.info("  - GET    /api/patients/<id>")
    logger.info("  - POST   /api/patients")
    logger.info("  - PUT    /api/patients/<id>")
    logger.info("  - DELETE /api/patients/<id>")
    logger.info("  - GET    /api/doctors")
    logger.info("  - GET    /api/doctors/<id>")
    logger.info("  - GET    /api/doctors/<id>/availability")
    logger.info("  - GET    /api/doctors/available")
    logger.info("  - GET    /api/doctors/<id>/schedule")
    logger.info("  - POST   /api/appointments")
    
    try:
        app.run(debug=True, host='0.0.0.0', port=5000)
    except Exception as e:
        logger.error(f"Failed to start server: {e}")
        raise
