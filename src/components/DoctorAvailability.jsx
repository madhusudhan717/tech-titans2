import React, { useState, useEffect } from 'react';
import { 
  Stethoscope, Search, Clock, MapPin, Users, Calendar, 
  CheckCircle, AlertCircle, Phone, Heart, Activity, X
} from 'lucide-react';
import { doctorAPI, appointmentAPI } from '../services/api';
import toast from 'react-hot-toast';

const DoctorAvailability = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedDay, setSelectedDay] = useState('monday');
  const [selectedTime, setSelectedTime] = useState('10:00');
  const [availability, setAvailability] = useState(null);
  const [showBookingForm, setShowBookingForm] = useState(false);
  const [bookingData, setBookingData] = useState({
    patient_id: '',
    doctor_id: '',
    day: 'monday',
    time: '10:00',
    reason: ''
  });

  useEffect(() => {
    loadDoctors();
  }, []);

  const loadDoctors = async () => {
    try {
      setLoading(true);
      const response = await doctorAPI.getAllDoctors();
      if (response.data.success) {
        setDoctors(response.data.data);
      }
    } catch (error) {
      console.error('Error loading doctors:', error);
      toast.error('Failed to load doctors');
    } finally {
      setLoading(false);
    }
  };

  const checkAvailability = async (doctorId, day, time) => {
    try {
      const response = await doctorAPI.checkAvailability(doctorId, day, time);
      if (response.data.success) {
        setAvailability(response.data.data);
        return response.data.data.available;
      }
    } catch (error) {
      console.error('Error checking availability:', error);
      toast.error('Failed to check availability');
    }
    return false;
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    try {
      const response = await appointmentAPI.bookAppointment(bookingData);
      if (response.data.success) {
        toast.success('Appointment booked successfully');
        setShowBookingForm(false);
        setBookingData({
          patient_id: '',
          doctor_id: '',
          day: 'monday',
          time: '10:00',
          reason: ''
        });
      }
    } catch (error) {
      console.error('Error booking appointment:', error);
      toast.error('Failed to book appointment');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      'Available': '#4CAF50',
      'Busy': '#f44336',
      'In Surgery': '#2196F3',
      'Emergency': '#FF9800'
    };
    return colors[status] || '#9E9E9E';
  };

  const getSpecialtyColor = (specialty) => {
    const colors = {
      'Cardiology': '#ef4444',
      'Neurology': '#8b5cf6',
      'Orthopedics': '#f59e0b',
      'Pediatrics': '#10b981',
      'General Medicine': '#3b82f6',
      'Surgery': '#ec4899'
    };
    return colors[specialty] || '#6b7280';
  };

  const filteredDoctors = doctors.filter(doctor =>
    doctor.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doctor.specialty.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const times = ['09:00', '10:00', '11:00', '12:00', '14:00', '15:00', '16:00', '17:00'];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 md:p-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-blue-900 rounded-xl shadow-2xl p-6 mb-6 border border-blue-700">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Stethoscope className="text-blue-400" size={36} />
              Doctor Availability
            </h1>
            <p className="text-blue-200 mt-1">Check doctor schedules and book appointments</p>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 mb-6 border border-blue-700">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
            <input
              type="text"
              placeholder="Search doctors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-blue-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <select
            value={selectedDay}
            onChange={(e) => setSelectedDay(e.target.value)}
            className="px-4 py-3 bg-slate-800 border border-blue-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
          >
            {days.map(day => (
              <option key={day} value={day} className="capitalize">
                {day.charAt(0).toUpperCase() + day.slice(1)}
              </option>
            ))}
          </select>
          <select
            value={selectedTime}
            onChange={(e) => setSelectedTime(e.target.value)}
            className="px-4 py-3 bg-slate-800 border border-blue-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
          >
            {times.map(time => (
              <option key={time} value={time}>{time}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Doctors Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDoctors.map((doctor) => (
          <div
            key={doctor.id}
            className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 border border-blue-700 hover:border-blue-500 transition-all"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold"
                  style={{ backgroundColor: getSpecialtyColor(doctor.specialty) }}
                >
                  {doctor.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">{doctor.name}</h3>
                  <p className="text-gray-400 text-sm">{doctor.specialty}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedDoctor(doctor)}
                  className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
                  title="View Details"
                >
                  <Activity size={16} />
                </button>
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-gray-300">
                <MapPin size={16} className="text-blue-400" />
                <span>Room: {doctor.id}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-300">
                <Users size={16} className="text-green-400" />
                <span>Patients: {doctor.current_appointments?.length || 0}</span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => checkAvailability(doctor.id, selectedDay, selectedTime)}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition flex items-center justify-center gap-2"
              >
                <Clock size={16} />
                Check Availability
              </button>
              <button
                onClick={() => {
                  setBookingData({
                    ...bookingData,
                    doctor_id: doctor.id,
                    day: selectedDay,
                    time: selectedTime
                  });
                  setShowBookingForm(true);
                }}
                className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition flex items-center justify-center gap-2"
              >
                <Calendar size={16} />
                Book
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Availability Result */}
      {availability && (
        <div className="mt-6 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 border border-blue-700">
          <h2 className="text-xl font-bold text-white mb-4">Availability Check Result</h2>
          <div className={`p-4 rounded-lg ${availability.available ? 'bg-green-900 border-2 border-green-500' : 'bg-red-900 border-2 border-red-500'}`}>
            <div className="flex items-center gap-2 mb-2">
              {availability.available ? (
                <CheckCircle className="text-green-400" size={24} />
              ) : (
                <AlertCircle className="text-red-400" size={24} />
              )}
              <span className={`font-bold ${availability.available ? 'text-green-300' : 'text-red-300'}`}>
                {availability.available ? 'Available' : 'Not Available'}
              </span>
            </div>
            <p className="text-gray-300">
              Dr. {availability.doctor_name} is {availability.available ? 'available' : 'not available'} on {availability.day} at {availability.time}
            </p>
            {availability.availability_schedule && (
              <p className="text-sm text-gray-400 mt-2">
                Schedule: {JSON.stringify(availability.availability_schedule)}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Doctor Detail Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 max-w-2xl w-full border-2 border-blue-500">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white">Doctor Details</h2>
              <button
                onClick={() => setSelectedDoctor(null)}
                className="text-gray-400 hover:text-white"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-white mb-2">Basic Information</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Name:</span>
                      <span className="text-white">{selectedDoctor.name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Specialty:</span>
                      <span className="text-white">{selectedDoctor.specialty}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">ID:</span>
                      <span className="text-white">{selectedDoctor.id}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold text-white mb-2">Schedule</h3>
                  <div className="space-y-2">
                    {selectedDoctor.availability && Object.entries(selectedDoctor.availability).map(([day, schedule]) => (
                      <div key={day} className="flex justify-between">
                        <span className="text-gray-400 capitalize">{day}:</span>
                        <span className="text-white">
                          {typeof schedule === 'object' ? `${schedule.start} - ${schedule.end}` : schedule}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => checkAvailability(selectedDoctor.id, selectedDay, selectedTime)}
                className="flex-1 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition"
              >
                Check Availability
              </button>
              <button
                onClick={() => setSelectedDoctor(null)}
                className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {showBookingForm && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50">
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 max-w-md w-full border-2 border-blue-500">
            <h2 className="text-2xl font-bold text-white mb-6">Book Appointment</h2>
            <form onSubmit={handleBookAppointment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Patient ID</label>
                <input
                  type="text"
                  value={bookingData.patient_id}
                  onChange={(e) => setBookingData({...bookingData, patient_id: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Day</label>
                <select
                  value={bookingData.day}
                  onChange={(e) => setBookingData({...bookingData, day: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
                >
                  {days.map(day => (
                    <option key={day} value={day} className="capitalize">
                      {day.charAt(0).toUpperCase() + day.slice(1)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Time</label>
                <select
                  value={bookingData.time}
                  onChange={(e) => setBookingData({...bookingData, time: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
                >
                  {times.map(time => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Reason (Optional)</label>
                <textarea
                  value={bookingData.reason}
                  onChange={(e) => setBookingData({...bookingData, reason: e.target.value})}
                  className="w-full px-3 py-2 bg-slate-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-blue-500"
                  rows={3}
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowBookingForm(false)}
                  className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition"
                >
                  Book Appointment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default DoctorAvailability;
