import React, { useState, useEffect } from 'react';
import { 
  Activity, AlertCircle, Users, BedDouble, Clock, MapPin, Phone, Search, 
  Filter, TrendingUp, Bell, X, ChevronRight, Calendar, Stethoscope, Heart, 
  Zap, CheckCircle, AlertTriangle, User, Navigation, Radio, Brain 
} from 'lucide-react';
import { hospitalAPI, doctorAPI } from '../services/api';
import toast from 'react-hot-toast';

// Mock Data Generator for demo purposes
const generateMockData = () => {
  const specializations = ['Cardiology', 'Neurology', 'Orthopedics', 'Pediatrics', 'General Medicine', 'Surgery'];
  const statuses = ['Available', 'Busy', 'In Surgery', 'Emergency'];
  const departments = ['ER', 'OR', 'ICU', 'General'];
  
  const doctors = Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    name: `Dr. ${['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'][i % 10]} ${['A.', 'B.', 'C.', 'D.', 'E.'][i % 5]}`,
    specialization: specializations[i % specializations.length],
    location: departments[i % departments.length],
    room: `${departments[i % departments.length]}-${100 + (i % 20)}`,
    status: statuses[i % statuses.length],
    department: departments[i % departments.length],
    x: Math.random() * 80 + 10,
    y: Math.random() * 60 + 10,
    nextAvailable: `${Math.floor(Math.random() * 3) + 1}:${['00', '15', '30', '45'][Math.floor(Math.random() * 4)]} PM`,
    patientCount: Math.floor(Math.random() * 8),
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${i}`
  }));

  const icuBeds = Array.from({ length: 15 }, (_, i) => ({
    id: i + 1,
    status: ['occupied', 'available', 'critical'][Math.floor(Math.random() * 3)],
    patient: Math.random() > 0.3 ? `Patient ${i + 100}` : null,
    vitals: Math.random() > 0.3 ? {
      heartRate: Math.floor(Math.random() * 40) + 60,
      oxygen: Math.floor(Math.random() * 10) + 90,
      bp: `${Math.floor(Math.random() * 40) + 100}/${Math.floor(Math.random() * 30) + 60}`
    } : null
  }));

  const orRooms = Array.from({ length: 6 }, (_, i) => ({
    id: i + 1,
    status: ['available', 'in-use', 'scheduled'][Math.floor(Math.random() * 3)],
    surgery: Math.random() > 0.5 ? 'Cardiac Surgery' : null,
    surgeon: Math.random() > 0.5 ? `Dr. ${['Smith', 'Jones', 'Brown'][i % 3]}` : null,
    timeRemaining: Math.random() > 0.5 ? `${Math.floor(Math.random() * 3) + 1}h ${Math.floor(Math.random() * 60)}m` : null
  }));

  const predictions = [
    { type: 'warning', message: 'ER surge predicted in 2-3 hours', confidence: 87, action: 'Prepare additional staff' },
    { type: 'critical', message: 'ICU bed shortage warning', confidence: 92, action: 'Expedite discharge planning' },
    { type: 'info', message: '3 patients ready for discharge', confidence: 95, action: 'Review discharge orders' },
    { type: 'warning', message: 'Staff shortage in ER shift', confidence: 78, action: 'Schedule backup staff' }
  ];

  const alerts = [
    { id: 1, type: 'critical', message: 'ICU 85% capacity reached', time: '2 min ago' },
    { id: 2, type: 'info', message: 'OR-2 now available', time: '5 min ago' },
    { id: 3, type: 'warning', message: 'ER wait time: 45 minutes', time: '8 min ago' },
    { id: 4, type: 'success', message: 'Dr. Smith now available', time: '12 min ago' }
  ];

  return { doctors, icuBeds, orRooms, predictions, alerts };
};

const HospitalDigitalTwin = () => {
  const [data, setData] = useState(generateMockData());
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState(null);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [hoveredDoctor, setHoveredDoctor] = useState(null);
  const [showAlerts, setShowAlerts] = useState(true);
  const [loading, setLoading] = useState(false);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setData(generateMockData());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // Load real data from API
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [doctorsResponse, departmentsResponse] = await Promise.all([
          doctorAPI.getAllDoctors(),
          hospitalAPI.getDepartments()
        ]);
        
        if (doctorsResponse.data.success) {
          // Transform API data to match our format
          const apiDoctors = doctorsResponse.data.data.map((doctor, index) => ({
            id: doctor.id,
            name: doctor.name,
            specialization: doctor.specialty,
            department: doctor.specialty,
            status: 'Available', // Default status
            room: `Room ${doctor.id}`,
            location: doctor.specialty,
            x: Math.random() * 80 + 10,
            y: Math.random() * 60 + 10,
            nextAvailable: 'Available now',
            patientCount: 0,
            avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${doctor.id}`
          }));
          
          setData(prev => ({
            ...prev,
            doctors: [...apiDoctors, ...prev.doctors.slice(apiDoctors.length)]
          }));
        }
      } catch (error) {
        console.error('Error loading data:', error);
        toast.error('Failed to load real-time data');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const getStatusColor = (status) => {
    const colors = {
      'Available': '#4CAF50',
      'Busy': '#f44336',
      'In Surgery': '#2196F3',
      'Emergency': '#FF9800'
    };
    return colors[status] || '#9E9E9E';
  };

  const getDeptColor = (dept) => {
    const colors = {
      'ER': '#f44336',
      'OR': '#2196F3',
      'ICU': '#9C27B0',
      'General': '#4CAF50'
    };
    return colors[dept] || '#9E9E9E';
  };

  const filteredDoctors = data.doctors.filter(doc => 
    doc.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    (!selectedDept || doc.department === selectedDept)
  );

  const handleCheckVisit = async (patientId, department) => {
    try {
      const response = await hospitalAPI.checkVisit(patientId, department);
      if (response.data.status === 'doctor_available') {
        toast.success(`${response.data.doctors.length} doctor(s) available`);
      } else if (response.data.status === 'ai_agent_response') {
        toast.success('AI recommendations provided');
      }
    } catch (error) {
      toast.error('Failed to check visit availability');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 md:p-6">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-800 to-blue-900 rounded-xl shadow-2xl p-6 mb-6 border border-blue-700">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Activity className="text-blue-400" size={36} />
              Hospital Digital Twin
            </h1>
            <p className="text-blue-200 mt-1">Real-time 3D Operations Dashboard</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-green-900 rounded-lg border border-green-500">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-500"></div>
              <span className="text-sm font-medium text-green-200">Live Tracking</span>
            </div>
            <button className="relative p-2 bg-blue-900 rounded-lg hover:bg-blue-800 transition border border-blue-500">
              <Bell className="text-blue-300" size={24} />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center shadow-lg">
                {data.alerts.length}
              </span>
            </button>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Digital Twin Visualization */}
        <div className="lg:col-span-3 space-y-6">
          {/* 3D-Style Hospital Floor Plan with Live Doctor Tracking */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 border border-blue-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Navigation className="text-blue-400" />
                Live Hospital View - Digital Twin
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setSelectedDept(null)}
                  className={`px-3 py-1 rounded-lg text-sm font-medium transition ${!selectedDept ? 'bg-blue-600 text-white' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'}`}
                >
                  All
                </button>
                {['ER', 'OR', 'ICU', 'General'].map(dept => (
                  <button
                    key={dept}
                    onClick={() => setSelectedDept(selectedDept === dept ? null : dept)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition ${selectedDept === dept ? 'text-white' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'}`}
                    style={selectedDept === dept ? { backgroundColor: getDeptColor(dept) } : {}}
                  >
                    {dept}
                  </button>
                ))}
              </div>
            </div>

            {/* Digital Twin - 3D Perspective Floor Plan */}
            <div className="relative bg-gradient-to-br from-slate-900 to-blue-950 rounded-lg p-8 min-h-[600px] border-2 border-blue-800 shadow-inner overflow-hidden">
              {/* Grid Lines for 3D Effect */}
              <div className="absolute inset-0 opacity-20">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={`h-${i}`} className="absolute w-full h-px bg-blue-400" style={{ top: `${i * 5}%` }}></div>
                ))}
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={`v-${i}`} className="absolute h-full w-px bg-blue-400" style={{ left: `${i * 5}%` }}></div>
                ))}
              </div>

              {/* Department Zones with 3D Shadow Effect */}
              <div className="relative h-full">
                {/* ER Zone - Top Left */}
                <div 
                  className="absolute top-[5%] left-[5%] w-[40%] h-[40%] bg-red-900 bg-opacity-30 rounded-lg border-2 border-red-500 cursor-pointer hover:bg-opacity-40 transition-all transform hover:scale-105 shadow-xl"
                  onClick={() => setSelectedDept(selectedDept === 'ER' ? null : 'ER')}
                  style={{ boxShadow: '0 10px 40px rgba(244, 67, 54, 0.3)' }}
                >
                  <div className="p-4">
                    <h3 className="text-xl font-bold text-red-300 mb-2">🚨 ER - Emergency</h3>
                    <div className="text-sm text-red-200">
                      <div className="flex items-center gap-2 mb-1">
                        <Users size={16} />
                        <span>{data.doctors.filter(d => d.department === 'ER').length} Doctors Active</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Activity size={16} />
                        <span>12 Patients | 85% Capacity</span>
                      </div>
                    </div>
                  </div>
                  {/* Room indicators */}
                  <div className="absolute bottom-2 right-2 flex gap-1">
                    {[1,2,3,4,5,6].map(i => (
                      <div key={i} className="w-2 h-2 bg-red-400 rounded-full animate-pulse"></div>
                    ))}
                  </div>
                </div>

                {/* OR Zone - Top Right */}
                <div 
                  className="absolute top-[5%] right-[5%] w-[40%] h-[40%] bg-blue-900 bg-opacity-30 rounded-lg border-2 border-blue-500 cursor-pointer hover:bg-opacity-40 transition-all transform hover:scale-105 shadow-xl"
                  onClick={() => setSelectedDept(selectedDept === 'OR' ? null : 'OR')}
                  style={{ boxShadow: '0 10px 40px rgba(33, 150, 243, 0.3)' }}
                >
                  <div className="p-4">
                    <h3 className="text-xl font-bold text-blue-300 mb-2">🏥 OR - Operating</h3>
                    <div className="text-sm text-blue-200">
                      <div className="flex items-center gap-2 mb-1">
                        <Users size={16} />
                        <span>{data.doctors.filter(d => d.department === 'OR').length} Surgeons Active</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Activity size={16} />
                        <span>4/6 Rooms In Use</span>
                      </div>
                    </div>
                  </div>
                  <div className="absolute bottom-2 right-2 flex gap-1">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
                    ))}
                  </div>
                </div>

                {/* ICU Zone - Bottom Left */}
                <div 
                  className="absolute bottom-[5%] left-[5%] w-[40%] h-[40%] bg-purple-900 bg-opacity-30 rounded-lg border-2 border-purple-500 cursor-pointer hover:bg-opacity-40 transition-all transform hover:scale-105 shadow-xl"
                  onClick={() => setSelectedDept(selectedDept === 'ICU' ? null : 'ICU')}
                  style={{ boxShadow: '0 10px 40px rgba(156, 39, 176, 0.3)' }}
                >
                  <div className="p-4">
                    <h3 className="text-xl font-bold text-purple-300 mb-2">💜 ICU - Intensive Care</h3>
                    <div className="text-sm text-purple-200">
                      <div className="flex items-center gap-2 mb-1">
                        <Users size={16} />
                        <span>{data.doctors.filter(d => d.department === 'ICU').length} Doctors Active</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <BedDouble size={16} />
                        <span>13/15 Beds Occupied</span>
                      </div>
                    </div>
                  </div>
                  <div className="absolute bottom-2 right-2 flex gap-1">
                    {[1,2,3,4,5].map(i => (
                      <div key={i} className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                    ))}
                  </div>
                </div>

                {/* General Ward - Bottom Right */}
                <div 
                  className="absolute bottom-[5%] right-[5%] w-[40%] h-[40%] bg-green-900 bg-opacity-30 rounded-lg border-2 border-green-500 cursor-pointer hover:bg-opacity-40 transition-all transform hover:scale-105 shadow-xl"
                  onClick={() => setSelectedDept(selectedDept === 'General' ? null : 'General')}
                  style={{ boxShadow: '0 10px 40px rgba(76, 175, 80, 0.3)' }}
                >
                  <div className="p-4">
                    <h3 className="text-xl font-bold text-green-300 mb-2">🏨 General Ward</h3>
                    <div className="text-sm text-green-200">
                      <div className="flex items-center gap-2 mb-1">
                        <Users size={16} />
                        <span>{data.doctors.filter(d => d.department === 'General').length} Doctors Active</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <BedDouble size={16} />
                        <span>45/60 Beds Occupied</span>
                      </div>
                    </div>
                  </div>
                  <div className="absolute bottom-2 right-2 flex gap-1">
                    {[1,2,3,4,5,6,7].map(i => (
                      <div key={i} className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                    ))}
                  </div>
                </div>

                {/* Live Doctor Positions - Real-time tracking */}
                {filteredDoctors.map(doctor => {
                  // Position doctors within their department zones
                  let x = doctor.x;
                  let y = doctor.y;
                  
                  if (doctor.department === 'ER') {
                    x = 5 + (doctor.x / 100 * 40);
                    y = 5 + (doctor.y / 100 * 40);
                  } else if (doctor.department === 'OR') {
                    x = 55 + (doctor.x / 100 * 40);
                    y = 5 + (doctor.y / 100 * 40);
                  } else if (doctor.department === 'ICU') {
                    x = 5 + (doctor.x / 100 * 40);
                    y = 55 + (doctor.y / 100 * 40);
                  } else {
                    x = 55 + (doctor.x / 100 * 40);
                    y = 55 + (doctor.y / 100 * 40);
                  }

                  return (
                    <div
                      key={doctor.id}
                      className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all hover:scale-150 z-10"
                      style={{ 
                        left: `${x}%`, 
                        top: `${y}%`,
                      }}
                      onMouseEnter={() => setHoveredDoctor(doctor)}
                      onMouseLeave={() => setHoveredDoctor(null)}
                      onClick={() => setSelectedDoctor(doctor)}
                    >
                      {/* Pulse effect for active doctors */}
                      {doctor.status !== 'Available' && (
                        <div 
                          className="absolute inset-0 rounded-full animate-ping"
                          style={{ 
                            backgroundColor: getStatusColor(doctor.status),
                            opacity: 0.4,
                            width: '24px',
                            height: '24px',
                            top: '-4px',
                            left: '-4px'
                          }}
                        ></div>
                      )}
                      
                      {/* Doctor marker */}
                      <div 
                        className="w-4 h-4 rounded-full border-2 border-white shadow-lg relative"
                        style={{ 
                          backgroundColor: getStatusColor(doctor.status),
                          boxShadow: `0 0 20px ${getStatusColor(doctor.status)}`
                        }}
                      >
                        <User size={10} className="text-white absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2" />
                      </div>

                      {/* Hover tooltip */}
                      {hoveredDoctor?.id === doctor.id && (
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-slate-800 text-white px-3 py-2 rounded-lg shadow-xl border border-blue-500 whitespace-nowrap z-50">
                          <div className="text-xs font-bold">{doctor.name}</div>
                          <div className="text-xs text-gray-300">{doctor.specialization}</div>
                          <div className="text-xs text-gray-400">{doctor.room}</div>
                          <div className="text-xs" style={{ color: getStatusColor(doctor.status) }}>
                            ● {doctor.status}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {/* Connecting corridors */}
                <div className="absolute top-1/2 left-0 right-0 h-px bg-blue-500 opacity-30"></div>
                <div className="absolute left-1/2 top-0 bottom-0 w-px bg-blue-500 opacity-30"></div>
              </div>

              {/* Legend */}
              <div className="absolute bottom-4 left-4 bg-slate-800 bg-opacity-90 p-3 rounded-lg border border-blue-700">
                <div className="text-xs text-white font-bold mb-2">Live Status Legend</div>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                    <span className="text-gray-300">Available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span className="text-gray-300">Busy</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="text-gray-300">In Surgery</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                    <span className="text-gray-300">Emergency</span>
                  </div>
                </div>
              </div>

              {/* Live stats overlay */}
              <div className="absolute top-4 right-4 bg-slate-800 bg-opacity-90 p-3 rounded-lg border border-blue-700">
                <div className="text-xs text-white font-bold mb-2">Live Statistics</div>
                <div className="space-y-1 text-xs text-gray-300">
                  <div>👥 {filteredDoctors.length} Doctors Tracked</div>
                  <div>🟢 {data.doctors.filter(d => d.status === 'Available').length} Available</div>
                  <div>🔴 {data.doctors.filter(d => d.status === 'Busy').length} Busy</div>
                  <div>🔵 {data.doctors.filter(d => d.status === 'In Surgery').length} In Surgery</div>
                </div>
              </div>
            </div>

            {/* Search and Filter Bar */}
            <div className="mt-4 flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                <input
                  type="text"
                  placeholder="Search doctors by name..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-blue-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Resource Dashboard */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 border border-blue-700">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Activity className="text-blue-400" />
              Real-Time Resources
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* ICU Beds */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-purple-300 flex items-center gap-2">
                    <BedDouble size={20} />
                    ICU Beds (13/15)
                  </h3>
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {data.icuBeds.map(bed => (
                    <div
                      key={bed.id}
                      className={`p-2 rounded-lg text-center cursor-pointer hover:scale-105 transition ${
                        bed.status === 'critical' ? 'bg-red-900 border-2 border-red-500' :
                        bed.status === 'occupied' ? 'bg-purple-900 border-2 border-purple-500' :
                        'bg-green-900 border-2 border-green-500'
                      }`}
                      title={bed.patient || 'Available'}
                    >
                      <div className="text-xs font-bold text-white">B{bed.id}</div>
                      {bed.patient && (
                        <Heart size={12} className={`mx-auto mt-1 ${bed.status === 'critical' ? 'text-red-400 animate-pulse' : 'text-purple-400'}`} />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* OR Status */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-blue-300 flex items-center gap-2">
                    <Stethoscope size={20} />
                    Operating Rooms (4/6)
                  </h3>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {data.orRooms.map(room => (
                    <div
                      key={room.id}
                      className={`p-3 rounded-lg border-2 ${
                        room.status === 'in-use' ? 'bg-blue-900 border-blue-500' :
                        room.status === 'scheduled' ? 'bg-yellow-900 border-yellow-500' :
                        'bg-green-900 border-green-500'
                      }`}
                    >
                      <div className="font-bold text-white text-sm">OR-{room.id}</div>
                      <div className="text-xs mt-1 text-gray-300">
                        {room.status === 'in-use' && '🔵 Active'}
                        {room.status === 'available' && '🟢 Free'}
                        {room.status === 'scheduled' && '🟡 Soon'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ER Status */}
            <div className="mt-6 bg-red-900 bg-opacity-30 border-2 border-red-500 rounded-lg p-4">
              <h3 className="font-bold text-red-300 flex items-center gap-2 mb-3">
                <AlertCircle size={20} />
                Emergency Room Status
              </h3>
              <div className="grid grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-red-300">12</div>
                  <div className="text-sm text-red-400">In Queue</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-300">45m</div>
                  <div className="text-sm text-orange-400">Avg Wait</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold text-yellow-300">3</div>
                  <div className="text-sm text-yellow-400">Critical</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* AI Predictions */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 border border-purple-700">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <TrendingUp className="text-purple-400" />
              AI Insights & Recommendations
            </h2>
            <div className="space-y-3">
              {data.predictions.map((pred, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg border-l-4 ${
                    pred.type === 'critical' ? 'bg-red-900 bg-opacity-50 border-red-500' :
                    pred.type === 'warning' ? 'bg-orange-900 bg-opacity-50 border-orange-500' :
                    'bg-blue-900 bg-opacity-50 border-blue-500'
                  }`}
                >
                  <p className="text-sm font-medium text-white">{pred.message}</p>
                  <p className="text-xs text-gray-400 mt-1">Confidence: {pred.confidence}%</p>
                  <button className="w-full mt-2 px-3 py-1 bg-slate-700 hover:bg-slate-600 border border-gray-600 rounded text-xs font-medium text-white transition">
                    {pred.action} →
                  </button>
                </div>
              ))}
            </div>
            <div className="mt-4 p-3 bg-purple-900 bg-opacity-30 rounded-lg border border-purple-500">
              <div className="flex items-center gap-2 mb-2">
                <Brain className="text-purple-400" size={16} />
                <span className="text-sm font-bold text-purple-300">AI Agent Status</span>
              </div>
              <p className="text-xs text-purple-200">xAI Grok integration active - generating real-time recommendations</p>
            </div>
          </div>

          {/* Alerts Panel */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 border border-blue-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Bell className="text-blue-400" />
                Live Alerts
              </h2>
              <button
                onClick={() => setShowAlerts(!showAlerts)}
                className="text-gray-400 hover:text-white"
              >
                {showAlerts ? <X size={20} /> : <ChevronRight size={20} />}
              </button>
            </div>
            {showAlerts && (
              <div className="space-y-2">
                {data.alerts.map(alert => (
                  <div
                    key={alert.id}
                    className={`p-3 rounded-lg border-l-4 ${
                      alert.type === 'critical' ? 'bg-red-900 bg-opacity-50 border-red-500' :
                      alert.type === 'warning' ? 'bg-orange-900 bg-opacity-50 border-orange-500' :
                      alert.type === 'success' ? 'bg-green-900 bg-opacity-50 border-green-500' :
                      'bg-blue-900 bg-opacity-50 border-blue-500'
                    }`}
                  >
                    <p className="text-sm font-medium text-white">{alert.message}</p>
                    <p className="text-xs text-gray-400 mt-1">{alert.time}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Quick Stats */}
          <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl shadow-2xl p-6 text-white border border-blue-400">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Activity size={20} />
              Today's Summary
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Total Patients</span>
                <span className="font-bold">247</span>
              </div>
              <div className="flex justify-between">
                <span>Active Doctors</span>
                <span className="font-bold">{data.doctors.filter(d => d.status !== 'Available').length}</span>
              </div>
              <div className="flex justify-between">
                <span>Surgeries Today</span>
                <span className="font-bold">18</span>
              </div>
              <div className="flex justify-between">
                <span>Avg Wait Time</span>
                <span className="font-bold">32 min</span>
              </div>
            </div>
            <button className="w-full mt-4 px-4 py-2 bg-white text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition">
              📊 Export Report
            </button>
          </div>
        </div>
      </div>

      {/* Doctor Detail Modal */}
      {selectedDoctor && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center p-4 z-50" onClick={() => setSelectedDoctor(null)}>
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 max-w-md w-full border-2 border-blue-500" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-4 mb-4">
              <img src={selectedDoctor.avatar} alt={selectedDoctor.name} className="w-20 h-20 rounded-full border-4 border-blue-400" />
              <div className="flex-1">
                <h3 className="text-xl font-bold text-white">{selectedDoctor.name}</h3>
                <p className="text-gray-300">{selectedDoctor.specialization}</p>
                <span 
                  className="inline-block mt-2 px-3 py-1 text-white text-sm rounded-full font-medium"
                  style={{ backgroundColor: getStatusColor(selectedDoctor.status) }}
                >
                  {selectedDoctor.status}
                </span>
              </div>
            </div>
            <div className="space-y-3 mb-6 bg-slate-700 bg-opacity-50 rounded-lg p-4">
              <div className="flex items-center gap-2 text-gray-200">
                <MapPin size={18} className="text-blue-400" />
                <span>Location: <strong className="text-white">{selectedDoctor.room}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-gray-200">
                <Users size={18} className="text-purple-400" />
                <span>Current Patients: <strong className="text-white">{selectedDoctor.patientCount}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-gray-200">
                <Clock size={18} className="text-green-400" />
                <span>Next Available: <strong className="text-white">{selectedDoctor.nextAvailable}</strong></span>
              </div>
              <div className="flex items-center gap-2 text-gray-200">
                <Radio size={18} className="text-orange-400" />
                <span>Department: <strong className="text-white">{selectedDoctor.department}</strong></span>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedDoctor(null)}
                className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition"
              >
                Close
              </button>
              <button
                onClick={() => handleCheckVisit('P001', selectedDoctor.department)}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition"
              >
                📞 Check Visit
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HospitalDigitalTwin;
