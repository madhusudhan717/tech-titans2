import React, { useState, useEffect } from 'react';
import { 
  Brain, TrendingUp, AlertTriangle, CheckCircle, Clock, 
  Activity, Zap, Target, BarChart3, Lightbulb, Shield,
  ArrowRight, RefreshCw, Eye, Download
} from 'lucide-react';
import { hospitalAPI } from '../services/api';
import toast from 'react-hot-toast';

const AIDashboard = () => {
  const [aiInsights, setAiInsights] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState('P001');
  const [selectedDepartment, setSelectedDepartment] = useState('General');

  // Mock AI insights data
  const mockAIInsights = [
    {
      id: 1,
      type: 'prediction',
      title: 'Patient Inflow Forecast',
      description: 'ER surge predicted in 2-3 hours based on historical patterns',
      confidence: 87,
      impact: 'high',
      action: 'Prepare additional staff and resources',
      timestamp: '2 minutes ago',
      category: 'Capacity Planning'
    },
    {
      id: 2,
      type: 'recommendation',
      title: 'Resource Optimization',
      description: 'ICU bed shortage warning - expedite discharge planning',
      confidence: 92,
      impact: 'critical',
      action: 'Review 3 patients ready for discharge',
      timestamp: '5 minutes ago',
      category: 'Resource Management'
    },
    {
      id: 3,
      type: 'alert',
      title: 'Staff Allocation',
      description: 'ER shift shortage detected - schedule backup staff',
      confidence: 78,
      impact: 'medium',
      action: 'Activate on-call personnel',
      timestamp: '8 minutes ago',
      category: 'Staffing'
    },
    {
      id: 4,
      type: 'insight',
      title: 'Equipment Utilization',
      description: 'OR-2 efficiency below optimal - recommend maintenance',
      confidence: 85,
      impact: 'low',
      action: 'Schedule preventive maintenance',
      timestamp: '12 minutes ago',
      category: 'Equipment'
    }
  ];

  const mockPredictions = [
    {
      metric: 'Patient Inflow',
      current: 45,
      predicted: 67,
      trend: 'up',
      confidence: 89,
      timeframe: 'Next 4 hours'
    },
    {
      metric: 'ICU Bed Demand',
      current: 13,
      predicted: 18,
      trend: 'up',
      confidence: 92,
      timeframe: 'Next 6 hours'
    },
    {
      metric: 'ER Wait Time',
      current: 32,
      predicted: 45,
      trend: 'up',
      confidence: 76,
      timeframe: 'Next 2 hours'
    },
    {
      metric: 'Staff Efficiency',
      current: 78,
      predicted: 85,
      trend: 'up',
      confidence: 81,
      timeframe: 'Next shift'
    }
  ];

  useEffect(() => {
    setAiInsights(mockAIInsights);
    setPredictions(mockPredictions);
  }, []);

  const handleTestAI = async () => {
    setLoading(true);
    try {
      const response = await hospitalAPI.checkVisit(selectedPatient, selectedDepartment);
      if (response.data.status === 'ai_agent_response') {
        toast.success('AI recommendations generated!');
        // Add the AI response to insights
        const newInsight = {
          id: Date.now(),
          type: 'ai_response',
          title: 'AI Health Assessment',
          description: response.data.ai_recommendations.summary,
          confidence: 95,
          impact: response.data.ai_recommendations.urgency.toLowerCase(),
          action: 'Review AI recommendations',
          timestamp: 'Just now',
          category: 'AI Analysis',
          recommendations: response.data.ai_recommendations.recommendations,
          urgency: response.data.ai_recommendations.urgency
        };
        setAiInsights(prev => [newInsight, ...prev]);
      } else {
        toast.info('Doctor available - no AI needed');
      }
    } catch (error) {
      console.error('Error testing AI:', error);
      toast.error('Failed to get AI recommendations');
    } finally {
      setLoading(false);
    }
  };

  const getImpactColor = (impact) => {
    const colors = {
      'critical': 'text-red-400 bg-red-900/20 border-red-500',
      'high': 'text-orange-400 bg-orange-900/20 border-orange-500',
      'medium': 'text-yellow-400 bg-yellow-900/20 border-yellow-500',
      'low': 'text-green-400 bg-green-900/20 border-green-500'
    };
    return colors[impact] || colors['medium'];
  };

  const getTypeIcon = (type) => {
    const icons = {
      'prediction': TrendingUp,
      'recommendation': Lightbulb,
      'alert': AlertTriangle,
      'insight': Brain,
      'ai_response': Zap
    };
    return icons[type] || Brain;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 p-4 md:p-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-800 to-purple-900 rounded-xl shadow-2xl p-6 mb-6 border border-purple-700">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white flex items-center gap-3">
              <Brain className="text-purple-400" size={36} />
              AI-Powered Digital Twin
            </h1>
            <p className="text-purple-200 mt-1">Autonomous decision support and predictive insights</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-4 py-2 bg-green-900 rounded-lg border border-green-500">
              <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-500"></div>
              <span className="text-sm font-medium text-green-200">AI Active</span>
            </div>
            <button
              onClick={handleTestAI}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition disabled:opacity-50"
            >
              {loading ? <RefreshCw className="animate-spin" size={20} /> : <Zap size={20} />}
              Test AI Agent
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AI Insights Panel */}
        <div className="lg:col-span-2 space-y-6">
          {/* Real-time AI Insights */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 border border-purple-700">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Brain className="text-purple-400" />
              Real-time AI Insights
            </h2>
            <div className="space-y-4">
              {aiInsights.map((insight) => {
                const Icon = getTypeIcon(insight.type);
                return (
                  <div
                    key={insight.id}
                    className={`p-4 rounded-lg border-l-4 ${getImpactColor(insight.impact)}`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Icon size={20} className="text-purple-400" />
                        <h3 className="font-bold text-white">{insight.title}</h3>
                        <span className="px-2 py-1 text-xs bg-purple-900 text-purple-300 rounded">
                          {insight.category}
                        </span>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-400">{insight.timestamp}</div>
                        <div className="text-xs text-gray-500">Confidence: {insight.confidence}%</div>
                      </div>
                    </div>
                    <p className="text-gray-300 mb-3">{insight.description}</p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-gray-400">Action: {insight.action}</span>
                      <button className="text-purple-400 hover:text-purple-300 text-sm font-medium flex items-center gap-1">
                        View Details <ArrowRight size={14} />
                      </button>
                    </div>
                    {insight.recommendations && (
                      <div className="mt-3 p-3 bg-slate-700 rounded-lg">
                        <h4 className="text-sm font-bold text-white mb-2">AI Recommendations:</h4>
                        <ul className="text-sm text-gray-300 space-y-1">
                          {insight.recommendations.map((rec, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <CheckCircle size={14} className="text-green-400 mt-0.5 flex-shrink-0" />
                              {rec}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Predictive Analytics */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 border border-blue-700">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <BarChart3 className="text-blue-400" />
              Predictive Analytics
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {predictions.map((pred, idx) => (
                <div key={idx} className="p-4 bg-slate-700 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-white">{pred.metric}</h3>
                    <span className="text-sm text-gray-400">{pred.timeframe}</span>
                  </div>
                  <div className="flex items-center gap-4 mb-2">
                    <div className="text-2xl font-bold text-white">{pred.current}</div>
                    <div className="flex items-center gap-1">
                      <TrendingUp 
                        size={16} 
                        className={pred.trend === 'up' ? 'text-red-400' : 'text-green-400'} 
                      />
                      <span className={`text-sm ${pred.trend === 'up' ? 'text-red-400' : 'text-green-400'}`}>
                        → {pred.predicted}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-400">Confidence: {pred.confidence}%</span>
                    <div className="w-16 h-2 bg-slate-600 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-blue-500 rounded-full transition-all"
                        style={{ width: `${pred.confidence}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Control Panel */}
        <div className="space-y-6">
          {/* AI Agent Status */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 border border-green-700">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Shield className="text-green-400" />
              AI Agent Status
            </h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-gray-300">xAI Grok Integration</span>
                <span className="px-2 py-1 bg-green-900 text-green-300 rounded text-sm">Active</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Decision Engine</span>
                <span className="px-2 py-1 bg-green-900 text-green-300 rounded text-sm">Online</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Learning Mode</span>
                <span className="px-2 py-1 bg-blue-900 text-blue-300 rounded text-sm">Active</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-300">Confidence Score</span>
                <span className="text-white font-bold">94%</span>
              </div>
            </div>
          </div>

          {/* Test AI Agent */}
          <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl shadow-2xl p-6 border border-purple-700">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Target className="text-purple-400" />
              Test AI Agent
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Patient ID</label>
                <select
                  value={selectedPatient}
                  onChange={(e) => setSelectedPatient(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500"
                >
                  <option value="P001">P001 - Ramesh Kumar</option>
                  <option value="P002">P002 - Lakshmi Devi</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Department</label>
                <select
                  value={selectedDepartment}
                  onChange={(e) => setSelectedDepartment(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-700 border border-gray-600 rounded-lg text-white focus:ring-2 focus:ring-purple-500"
                >
                  <option value="General">General Medicine</option>
                  <option value="Cardiology">Cardiology</option>
                  <option value="Emergency">Emergency</option>
                  <option value="ICU">Intensive Care</option>
                </select>
              </div>
              <button
                onClick={handleTestAI}
                disabled={loading}
                className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? <RefreshCw className="animate-spin" size={16} /> : <Zap size={16} />}
                Generate AI Recommendations
              </button>
            </div>
          </div>

          {/* AI Metrics */}
          <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl shadow-2xl p-6 text-white border border-blue-400">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
              <Activity size={20} />
              AI Performance
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span>Recommendations Generated</span>
                <span className="font-bold">247</span>
              </div>
              <div className="flex justify-between">
                <span>Accuracy Rate</span>
                <span className="font-bold">94.2%</span>
              </div>
              <div className="flex justify-between">
                <span>Response Time</span>
                <span className="font-bold">1.2s</span>
              </div>
              <div className="flex justify-between">
                <span>Active Models</span>
                <span className="font-bold">3</span>
              </div>
            </div>
            <button className="w-full mt-4 px-4 py-2 bg-white text-blue-600 rounded-lg font-medium hover:bg-blue-50 transition">
              📊 View AI Analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIDashboard;
