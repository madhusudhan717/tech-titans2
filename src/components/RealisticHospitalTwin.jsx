import React, { useState, useEffect } from 'react';
import { 
  Activity, AlertCircle, Users, Bed, Clock, MapPin, Phone, Search, 
  Filter, TrendingUp, Bell, X, ChevronRight, Calendar, Stethoscope, Heart, 
  Zap, CheckCircle, AlertTriangle, User, Navigation2, Radio, Brain,
  Building2, Building, Shield, Zap as Lightning, Eye, Settings
} from 'lucide-react';
import { hospitalAPI, doctorAPI } from '../services/api';
import toast from 'react-hot-toast';

const RealisticHospitalTwin = () => {
  const [selectedFloor, setSelectedFloor] = useState(1);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [hoveredRoom, setHoveredRoom] = useState(null);
  const [viewMode, setViewMode] = useState('3d'); // '3d', '2d', 'overview'
  const [zoomLevel, setZoomLevel] = useState(100);

  // Hospital building structure data
  const hospitalStructure = {
    floors: [
      {
        id: 1,
        name: "Ground Floor",
        departments: [
          { id: 'er', name: 'Emergency Room', x: 10, y: 20, width: 80, height: 40, color: '#ef4444', rooms: 8 },
          { id: 'reception', name: 'Reception', x: 10, y: 70, width: 30, height: 20, color: '#3b82f6', rooms: 2 },
          { id: 'pharmacy', name: 'Pharmacy', x: 50, y: 70, width: 40, height: 20, color: '#10b981', rooms: 1 },
        ]
      },
      {
        id: 2,
        name: "First Floor",
        departments: [
          { id: 'icu', name: 'ICU', x: 10, y: 10, width: 60, height: 50, color: '#8b5cf6', rooms: 12 },
          { id: 'cardiology', name: 'Cardiology', x: 80, y: 10, width: 20, height: 30, color: '#f59e0b', rooms: 4 },
          { id: 'neurology', name: 'Neurology', x: 80, y: 50, width: 20, height: 30, color: '#06b6d4', rooms: 4 },
        ]
      },
      {
        id: 3,
        name: "Second Floor",
        departments: [
          { id: 'or', name: 'Operating Rooms', x: 20, y: 20, width: 60, height: 40, color: '#ec4899', rooms: 6 },
          { id: 'recovery', name: 'Recovery', x: 20, y: 70, width: 60, height: 20, color: '#84cc16', rooms: 8 },
        ]
      },
      {
        id: 4,
        name: "Third Floor",
        departments: [
          { id: 'general', name: 'General Wards', x: 10, y: 10, width: 80, height: 60, color: '#22c55e', rooms: 20 },
          { id: 'pediatrics', name: 'Pediatrics', x: 10, y: 80, width: 40, height: 20, color: '#f97316', rooms: 6 },
        ]
      }
    ]
  };

  // Real-time data for each department
  const departmentData = {
    er: { patients: 12, capacity: 15, status: 'busy', waitTime: '45m' },
    icu: { patients: 11, capacity: 12, status: 'critical', waitTime: '0m' },
    or: { patients: 3, capacity: 6, status: 'active', waitTime: '0m' },
    general: { patients: 45, capacity: 60, status: 'normal', waitTime: '15m' },
    cardiology: { patients: 8, capacity: 10, status: 'normal', waitTime: '20m' },
    neurology: { patients: 6, capacity: 8, status: 'normal', waitTime: '25m' },
    pediatrics: { patients: 12, capacity: 15, status: 'normal', waitTime: '10m' },
    recovery: { patients: 4, capacity: 8, status: 'normal', waitTime: '0m' },
    pharmacy: { patients: 0, capacity: 0, status: 'normal', waitTime: '5m' },
    reception: { patients: 0, capacity: 0, status: 'normal', waitTime: '2m' }
  };

  const getStatusColor = (status) => {
    const colors = {
      'critical': '#ef4444',
      'busy': '#f59e0b',
      'active': '#3b82f6',
      'normal': '#10b981'
    };
    return colors[status] || '#6b7280';
  };

  const getStatusIcon = (status) => {
    const icons = {
      'critical': AlertTriangle,
      'busy': Clock,
      'active': Activity,
      'normal': CheckCircle
    };
    return icons[status] || CheckCircle;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 md:p-6">
      {/* Header */}
      <header className="bg-gradient-to-r from-slate-800 to-blue-900 rounded-xl shadow-2xl p-6 mb-6 border border-blue-700">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Building className="text-blue-400" size={36} />
              Hospital Digital Twin
            </h1>
            <p className="text-blue-200 mt-1">Real-time 3D Hospital Visualization & Management</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-green-900 rounded-lg border border-green-500">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-500"></div>
              <span className="text-sm font-medium text-green-200">Live Monitoring</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('3d')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  viewMode === '3d' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                }`}
              >
                3D View
              </button>
              <button
                onClick={() => setViewMode('2d')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  viewMode === '2d' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                }`}
              >
                2D Floor Plan
              </button>
              <button
                onClick={() => setViewMode('overview')}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition ${
                  viewMode === 'overview' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                }`}
              >
                Overview
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main Hospital Visualization */}
        <div className="lg:col-span-3 space-y-6">
          {/* Floor Selector */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-4 border border-blue-700">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-white">Hospital Floors</h2>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-400">Zoom:</span>
                <input
                  type="range"
                  min="50"
                  max="200"
                  value={zoomLevel}
                  onChange={(e) => setZoomLevel(e.target.value)}
                  className="w-20"
                />
                <span className="text-sm text-white">{zoomLevel}%</span>
              </div>
            </div>
            <div className="flex gap-2">
              {hospitalStructure.floors.map(floor => (
                <button
                  key={floor.id}
                  onClick={() => setSelectedFloor(floor.id)}
                  className={`px-4 py-2 rounded-lg font-medium transition ${
                    selectedFloor === floor.id
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-700 text-gray-300 hover:bg-slate-600'
                  }`}
                >
                  {floor.name}
                </button>
              ))}
            </div>
          </div>

          {/* 3D Hospital Visualization */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 border border-blue-700">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                <Building className="text-blue-400" />
                {hospitalStructure.floors.find(f => f.id === selectedFloor)?.name} - Digital Twin
              </h2>
              <div className="flex items-center gap-2 text-sm text-gray-400">
                <Eye size={16} />
                <span>Real-time monitoring</span>
              </div>
            </div>

            {/* 3D Hospital Floor Plan */}
            <div 
              className="relative bg-gradient-to-br from-slate-900 to-blue-950 rounded-lg p-8 min-h-[600px] border-2 border-blue-800 shadow-inner overflow-hidden"
              style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top left' }}
            >
              {/* Grid Lines for 3D Effect */}
              <div className="absolute inset-0 opacity-20">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={`h-${i}`} className="absolute w-full h-px bg-blue-400" style={{ top: `${i * 5}%` }}></div>
                ))}
                {Array.from({ length: 20 }).map((_, i) => (
                  <div key={`v-${i}`} className="absolute h-full w-px bg-blue-400" style={{ left: `${i * 5}%` }}></div>
                ))}
              </div>

              {/* Department Rooms with 3D Effect */}
              {hospitalStructure.floors
                .find(f => f.id === selectedFloor)
                ?.departments.map(dept => {
                  const data = departmentData[dept.id];
                  const StatusIcon = getStatusIcon(data?.status || 'normal');
                  
                  return (
                    <div
                      key={dept.id}
                      className="absolute cursor-pointer transition-all hover:scale-105 group"
                      style={{
                        left: `${dept.x}%`,
                        top: `${dept.y}%`,
                        width: `${dept.width}%`,
                        height: `${dept.height}%`,
                      }}
                      onMouseEnter={() => setHoveredRoom(dept)}
                      onMouseLeave={() => setHoveredRoom(null)}
                    >
                      {/* 3D Building Effect */}
                      <div
                        className="relative rounded-lg border-2 shadow-2xl transition-all group-hover:shadow-3xl"
                        style={{
                          backgroundColor: dept.color,
                          opacity: 0.8,
                          boxShadow: `
                            0 0 20px ${dept.color}40,
                            0 10px 30px rgba(0,0,0,0.3),
                            inset 0 1px 0 rgba(255,255,255,0.2)
                          `,
                          transform: 'perspective(1000px) rotateX(5deg) rotateY(-5deg)',
                        }}
                      >
                        {/* Department Header */}
                        <div className="p-3 border-b border-white/20">
                          <div className="flex items-center justify-between">
                            <h3 className="font-bold text-white text-sm">{dept.name}</h3>
                            <StatusIcon 
                              size={16} 
                              className="text-white" 
                              style={{ color: getStatusColor(data?.status || 'normal') }}
                            />
                          </div>
                        </div>

                        {/* Department Content */}
                        <div className="p-3 space-y-2">
                          <div className="flex items-center justify-between text-xs text-white/90">
                            <span>Patients:</span>
                            <span className="font-bold">{data?.patients || 0}/{data?.capacity || 0}</span>
                          </div>
                          <div className="flex items-center justify-between text-xs text-white/90">
                            <span>Wait Time:</span>
                            <span className="font-bold">{data?.waitTime || '0m'}</span>
                          </div>
                          <div className="flex items-center justify-between text-xs text-white/90">
                            <span>Rooms:</span>
                            <span className="font-bold">{dept.rooms}</span>
                          </div>
                        </div>

                        {/* Status Indicator */}
                        <div 
                          className="absolute top-2 right-2 w-3 h-3 rounded-full animate-pulse"
                          style={{ backgroundColor: getStatusColor(data?.status || 'normal') }}
                        ></div>

                        {/* Room Indicators */}
                        <div className="absolute bottom-2 left-2 flex gap-1">
                          {Array.from({ length: Math.min(dept.rooms, 6) }).map((_, i) => (
                            <div
                              key={i}
                              className="w-2 h-2 rounded-full bg-white/60 animate-pulse"
                              style={{ animationDelay: `${i * 0.2}s` }}
                            ></div>
                          ))}
                        </div>
                      </div>

                      {/* Hover Tooltip */}
                      {hoveredRoom?.id === dept.id && (
                        <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 bg-slate-800 text-white px-4 py-3 rounded-lg shadow-xl border border-blue-500 whitespace-nowrap z-50">
                          <div className="text-sm font-bold">{dept.name}</div>
                          <div className="text-xs text-gray-300 mt-1">
                            Status: {data?.status || 'normal'} | 
                            Patients: {data?.patients || 0}/{data?.capacity || 0} | 
                            Wait: {data?.waitTime || '0m'}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

              {/* Connecting Corridors */}
              <div className="absolute top-1/2 left-0 right-0 h-px bg-blue-500 opacity-30"></div>
              <div className="absolute left-1/2 top-0 bottom-0 w-px bg-blue-500 opacity-30"></div>

              {/* Elevator Shafts */}
              <div className="absolute right-4 top-4 bottom-4 w-8 bg-slate-700 rounded border-2 border-slate-600 shadow-inner">
                <div className="absolute top-2 left-1/2 transform -translate-x-1/2 text-xs text-white font-bold">ELEVATOR</div>
                <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-blue-500 rounded animate-bounce"></div>
              </div>

              {/* Staircases */}
              <div className="absolute left-4 top-4 w-6 h-16 bg-slate-700 rounded border-2 border-slate-600">
                <div className="absolute top-1 left-1/2 transform -translate-x-1/2 text-xs text-white font-bold">STAIRS</div>
              </div>
            </div>

            {/* Floor Legend */}
            <div className="mt-4 flex justify-between items-center">
              <div className="flex gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                  <span className="text-gray-300">Critical</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                  <span className="text-gray-300">Busy</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                  <span className="text-gray-300">Active</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                  <span className="text-gray-300">Normal</span>
                </div>
              </div>
              <div className="text-sm text-gray-400">
                Floor {selectedFloor} | {hospitalStructure.floors.find(f => f.id === selectedFloor)?.departments.length} Departments
              </div>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Real-time Data */}
        <div className="space-y-6">
          {/* Hospital Overview */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 border border-blue-700">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Hospital className="text-blue-400" />
              Hospital Overview
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-300">Total Patients</span>
                <span className="font-bold text-white">101</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Available Beds</span>
                <span className="font-bold text-green-400">24</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Active Doctors</span>
                <span className="font-bold text-blue-400">18</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-300">Emergency Cases</span>
                <span className="font-bold text-red-400">3</span>
              </div>
            </div>
          </div>

          {/* Department Status */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 border border-blue-700">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Activity className="text-blue-400" />
              Department Status
            </h2>
            <div className="space-y-2">
              {Object.entries(departmentData).map(([deptId, data]) => {
                const dept = hospitalStructure.floors
                  .flatMap(f => f.departments)
                  .find(d => d.id === deptId);
                const StatusIcon = getStatusIcon(data.status);
                
                return (
                  <div
                    key={deptId}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-700/50"
                  >
                    <div className="flex items-center gap-2">
                      <StatusIcon 
                        size={16} 
                        style={{ color: getStatusColor(data.status) }}
                      />
                      <span className="text-sm text-white">{dept?.name || deptId}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-gray-400">{data.patients}/{data.capacity}</div>
                      <div className="text-xs text-gray-500">{data.waitTime}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* AI Insights */}
          <div className="bg-gradient-to-br from-purple-600 to-blue-600 rounded-xl shadow-2xl p-6 text-white border border-purple-400">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Brain size={20} />
              AI Insights
            </h3>
            <div className="space-y-3">
              <div className="p-3 bg-white/10 rounded-lg">
                <div className="text-sm font-bold">Capacity Alert</div>
                <div className="text-xs text-purple-200">ICU at 92% capacity</div>
              </div>
              <div className="p-3 bg-white/10 rounded-lg">
                <div className="text-sm font-bold">Prediction</div>
                <div className="text-xs text-purple-200">ER surge in 2 hours</div>
              </div>
              <div className="p-3 bg-white/10 rounded-lg">
                <div className="text-sm font-bold">Optimization</div>
                <div className="text-xs text-purple-200">3 patients ready for discharge</div>
              </div>
            </div>
            <button className="w-full mt-4 px-4 py-2 bg-white text-purple-600 rounded-lg font-medium hover:bg-purple-50 transition">
              🤖 View AI Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RealisticHospitalTwin;
