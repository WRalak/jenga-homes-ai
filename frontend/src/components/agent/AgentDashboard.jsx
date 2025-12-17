import React, { useState } from 'react';
import { 
  TrendingUp, 
  Home, 
  Users, 
  DollarSign, 
  Eye,
  MessageSquare,
  Clock,
  Calendar,
  Target,
  BarChart3,
  Bell,
  Settings,
  Download,
  Filter,
  RefreshCw,
  ChevronRight,
  MoreVertical
} from 'lucide-react';
import { useQuery } from 'react-query';
import axios from 'axios';
import { Link } from 'react-router-dom';

const AgentDashboard = ({ agentId }) => {
  const [timeRange, setTimeRange] = useState('month');
  const [activeMetric, setActiveMetric] = useState('overview');

  // Fetch dashboard data
  const { data: dashboardData, isLoading } = useQuery(
    ['agentDashboard', agentId, timeRange],
    async () => {
      const res = await axios.get(`/api/agents/${agentId}/dashboard?range=${timeRange}`);
      return res.data;
    }
  );

  // Fetch recent activities
  const { data: activitiesData } = useQuery(
    ['agentActivities', agentId],
    async () => {
      const res = await axios.get(`/api/agents/${id}/activities?limit=10`);
      return res.data;
    }
  );

  // Metrics cards data
  const metrics = [
    {
      id: 'properties',
      title: 'Total Properties',
      value: dashboardData?.stats?.totalProperties || 0,
      change: '+12%',
      icon: Home,
      color: 'blue',
      link: '/agent/properties'
    },
    {
      id: 'views',
      title: 'Total Views',
      value: (dashboardData?.stats?.totalViews || 0).toLocaleString(),
      change: '+24%',
      icon: Eye,
      color: 'green',
      link: '/agent/analytics'
    },
    {
      id: 'leads',
      title: 'New Leads',
      value: dashboardData?.stats?.newLeads || 0,
      change: '+8%',
      icon: Users,
      color: 'purple',
      link: '/agent/leads'
    },
    {
      id: 'revenue',
      title: 'Estimated Revenue',
      value: `$${(dashboardData?.stats?.estimatedRevenue || 0).toLocaleString()}`,
      change: '+18%',
      icon: DollarSign,
      color: 'yellow',
      link: '/agent/finance'
    }
  ];

  // Chart data for performance
  const performanceData = [
    { month: 'Jan', views: 1200, leads: 45, conversions: 12 },
    { month: 'Feb', views: 1800, leads: 62, conversions: 18 },
    { month: 'Mar', views: 2200, leads: 78, conversions: 24 },
    { month: 'Apr', views: 1900, leads: 71, conversions: 21 },
    { month: 'May', views: 2400, leads: 89, conversions: 28 },
    { month: 'Jun', views: 2600, leads: 95, conversions: 32 }
  ];

  const getColorClasses = (color) => {
    const colors = {
      blue: 'bg-blue-100 text-blue-600',
      green: 'bg-green-100 text-green-600',
      purple: 'bg-purple-100 text-purple-600',
      yellow: 'bg-yellow-100 text-yellow-600'
    };
    return colors[color] || colors.blue;
  };

  const formatActivityTime = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 60) return `${diffMins} minutes ago`;
    if (diffHours < 24) return `${diffHours} hours ago`;
    return `${diffDays} days ago`;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Agent Dashboard</h1>
          <p className="text-gray-600 mt-2">
            Welcome back! Here's what's happening with your business.
          </p>
        </div>
        
        <div className="flex items-center space-x-3 mt-4 md:mt-0">
          <div className="relative">
            <Bell className="h-5 w-5 text-gray-400" />
            {dashboardData?.unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 h-3 w-3 bg-red-500 rounded-full"></span>
            )}
          </div>
          
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          >
            <option value="week">Last 7 days</option>
            <option value="month">Last 30 days</option>
            <option value="quarter">Last 3 months</option>
            <option value="year">Last year</option>
          </select>
          
          <button className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
            <Settings className="h-5 w-5 mr-2" />
            Settings
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Link
              key={metric.id}
              to={metric.link}
              className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div className={`p-3 rounded-lg ${getColorClasses(metric.color)}`}>
                  <Icon className="h-6 w-6" />
                </div>
                
                <div className="flex items-center text-green-600">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  <span className="text-sm font-medium">{metric.change}</span>
                </div>
              </div>
              
              <div className="mt-4">
                <div className="text-2xl font-bold text-gray-900">{metric.value}</div>
                <div className="text-sm text-gray-600 mt-1">{metric.title}</div>
              </div>
              
              <div className="mt-4 flex items-center text-primary-600 text-sm font-medium">
                View details
                <ChevronRight className="h-4 w-4 ml-1" />
              </div>
            </Link>
          );
        })}
      </div>

      {/* Charts and Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Chart */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Performance Overview</h3>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setActiveMetric('views')}
                className={`px-3 py-1 text-sm rounded-lg ${
                  activeMetric === 'views' 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Views
              </button>
              <button
                onClick={() => setActiveMetric('leads')}
                className={`px-3 py-1 text-sm rounded-lg ${
                  activeMetric === 'leads' 
                    ? 'bg-purple-100 text-purple-700' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Leads
              </button>
              <button
                onClick={() => setActiveMetric('conversions')}
                className={`px-3 py-1 text-sm rounded-lg ${
                  activeMetric === 'conversions' 
                    ? 'bg-green-100 text-green-700' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Conversions
              </button>
            </div>
          </div>
          
          {/* Simple Bar Chart */}
          <div className="space-y-6">
            {performanceData.map((item) => (
              <div key={item.month} className="flex items-center">
                <div className="w-16 text-sm text-gray-600">{item.month}</div>
                <div className="flex-1 ml-4">
                  <div className="flex items-center space-x-2">
                    <div 
                      className="h-8 bg-blue-500 rounded"
                      style={{ width: `${(item.views / 3000) * 100}%` }}
                    ></div>
                    <div 
                      className="h-8 bg-purple-500 rounded"
                      style={{ width: `${(item.leads / 100) * 100}%` }}
                    ></div>
                    <div 
                      className="h-8 bg-green-500 rounded"
                      style={{ width: `${(item.conversions / 40) * 100}%` }}
                    ></div>
                  </div>
                </div>
                <div className="w-20 text-right text-sm text-gray-900 font-medium">
                  {item.conversions} deals
                </div>
              </div>
            ))}
          </div>
          
          <div className="flex items-center justify-center mt-6 space-x-4 text-sm text-gray-600">
            <div className="flex items-center">
              <div className="w-3 h-3 bg-blue-500 rounded mr-2"></div>
              <span>Property Views</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-purple-500 rounded mr-2"></div>
              <span>Leads</span>
            </div>
            <div className="flex items-center">
              <div className="w-3 h-3 bg-green-500 rounded mr-2"></div>
              <span>Conversions</span>
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Recent Activities</h3>
            <Link
              to="/agent/activities"
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              View all
            </Link>
          </div>
          
          <div className="space-y-4">
            {activitiesData?.data?.map((activity) => (
              <div key={activity._id} className="flex items-start pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                <div className={`p-2 rounded-full ${
                  activity.type === 'property_view' ? 'bg-blue-100' :
                  activity.type === 'lead' ? 'bg-green-100' :
                  activity.type === 'message' ? 'bg-purple-100' :
                  'bg-gray-100'
                }`}>
                  {activity.type === 'property_view' && <Eye className="h-4 w-4 text-blue-600" />}
                  {activity.type === 'lead' && <Users className="h-4 w-4 text-green-600" />}
                  {activity.type === 'message' && <MessageSquare className="h-4 w-4 text-purple-600" />}
                </div>
                
                <div className="ml-3 flex-1">
                  <p className="text-sm text-gray-900">
                    {activity.message}
                  </p>
                  <div className="flex items-center text-xs text-gray-500 mt-1">
                    <Clock className="h-3 w-3 mr-1" />
                    {formatActivityTime(activity.timestamp)}
                  </div>
                </div>
                
                <button className="text-gray-400 hover:text-gray-600">
                  <MoreVertical className="h-5 w-5" />
                </button>
              </div>
            ))}
            
            {(!activitiesData?.data || activitiesData.data.length === 0) && (
              <div className="text-center py-8 text-gray-500">
                <Clock className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                <p>No recent activities</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Stats & Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Response Time */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Response Time</h3>
          <div className="flex items-center justify-between">
            <div>
              <div className="text-3xl font-bold text-gray-900">
                {dashboardData?.stats?.avgResponseTime || '0.0'}h
              </div>
              <div className="text-sm text-gray-600 mt-1">Average response time</div>
            </div>
            <div className="text-green-600 flex items-center">
              <TrendingUp className="h-5 w-5 mr-1" />
              <span className="font-medium">-12%</span>
            </div>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-sm text-gray-600 mb-1">
              <span>Target: 2h</span>
              <span>Current: {dashboardData?.stats?.avgResponseTime || '0.0'}h</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className={`h-2 rounded-full ${
                  (dashboardData?.stats?.avgResponseTime || 0) <= 2 
                    ? 'bg-green-500' 
                    : (dashboardData?.stats?.avgResponseTime || 0) <= 4 
                    ? 'bg-yellow-500' 
                    : 'bg-red-500'
                }`}
                style={{ 
                  width: `${Math.min(100, ((dashboardData?.stats?.avgResponseTime || 0) / 8) * 100)}%` 
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Upcoming Appointments</h3>
            <Link
              to="/agent/calendar"
              className="text-sm text-primary-600 hover:text-primary-700"
            >
              View calendar
            </Link>
          </div>
          
          <div className="space-y-3">
            {dashboardData?.upcomingAppointments?.slice(0, 2).map((appointment) => (
              <div key={appointment._id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className="p-2 bg-primary-100 rounded-lg">
                    <Calendar className="h-5 w-5 text-primary-600" />
                  </div>
                  <div className="ml-3">
                    <div className="font-medium text-gray-900">{appointment.title}</div>
                    <div className="text-sm text-gray-600">
                      {new Date(appointment.date).toLocaleDateString()} • {appointment.time}
                    </div>
                  </div>
                </div>
                <div className="text-sm text-gray-500">{appointment.type}</div>
              </div>
            ))}
            
            {(!dashboardData?.upcomingAppointments || dashboardData.upcomingAppointments.length === 0) && (
              <div className="text-center py-4 text-gray-500">
                <Calendar className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                <p className="text-sm">No upcoming appointments</p>
              </div>
            )}
          </div>
          
          {dashboardData?.upcomingAppointments?.length > 2 && (
            <button className="w-full mt-4 py-2 text-center text-sm text-primary-600 hover:text-primary-700 border border-gray-200 rounded-lg">
              +{dashboardData.upcomingAppointments.length - 2} more appointments
            </button>
          )}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          
          <div className="space-y-3">
            <Link
              to="/agent/properties/new"
              className="flex items-center justify-between p-3 bg-primary-50 text-primary-700 rounded-lg hover:bg-primary-100"
            >
              <div className="flex items-center">
                <Home className="h-5 w-5 mr-3" />
                <span className="font-medium">Add New Property</span>
              </div>
              <ChevronRight className="h-5 w-5" />
            </Link>
            
            <Link
              to="/agent/leads"
              className="flex items-center justify-between p-3 bg-green-50 text-green-700 rounded-lg hover:bg-green-100"
            >
              <div className="flex items-center">
                <Users className="h-5 w-5 mr-3" />
                <span className="font-medium">View Leads</span>
              </div>
              <ChevronRight className="h-5 w-5" />
            </Link>
            
            <Link
              to="/agent/analytics"
              className="flex items-center justify-between p-3 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100"
            >
              <div className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-3" />
                <span className="font-medium">Analytics Report</span>
              </div>
              <ChevronRight className="h-5 w-5" />
            </Link>
            
            <button className="w-full flex items-center justify-center p-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50">
              <Download className="h-5 w-5 mr-2" />
              Export Data
            </button>
          </div>
        </div>
      </div>

      {/* Goals & Targets */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Monthly Goals</h3>
            <p className="text-gray-600 mt-1">Track your progress towards monthly targets</p>
          </div>
          <Target className="h-6 w-6 text-gray-400" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {dashboardData?.goals?.map((goal) => {
            const progress = (goal.current / goal.target) * 100;
            
            return (
              <div key={goal._id} className="border rounded-lg p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="font-medium text-gray-900">{goal.title}</div>
                  <div className="text-sm font-bold text-gray-900">
                    {goal.current}/{goal.target}
                  </div>
                </div>
                
                <div className="mb-2">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        progress >= 100 ? 'bg-green-500' :
                        progress >= 75 ? 'bg-primary-500' :
                        progress >= 50 ? 'bg-yellow-500' :
                        'bg-red-500'
                      }`}
                      style={{ width: `${Math.min(100, progress)}%` }}
                    ></div>
                  </div>
                </div>
                
                <div className="text-xs text-gray-500">
                  {goal.daysLeft} days remaining in month
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AgentDashboard;