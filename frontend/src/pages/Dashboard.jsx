import React, { useState, useEffect } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useQuery } from 'react-query';
import axios from 'axios';
import {
  User,
  Home,
  Eye,
  MessageSquare,
  Heart,
  Settings,
  PlusCircle,
  TrendingUp,
  Bell,
  Calendar,
  DollarSign,
  Shield,
  Edit,
  LogOut,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  // Redirect if not logged in
  if (!user) {
    return <Navigate to="/login" />;
  }

  // Fetch user data
  const { data: userData, isLoading } = useQuery(
    ['userData', user?.id],
    async () => {
      const res = await axios.get('/api/auth/me');
      return res.data.user;
    },
    {
      enabled: !!user,
      refetchOnWindowFocus: false
    }
  );

  // Fetch user properties
  const { data: propertiesData } = useQuery(
    ['userProperties', user?.id],
    async () => {
      const res = await axios.get('/api/properties/my-properties');
      return res.data;
    },
    {
      enabled: !!user
    }
  );

  // Fetch user stats
  const { data: statsData } = useQuery(
    ['userStats', user?.id],
    async () => {
      const res = await axios.get('/api/properties/my/stats');
      return res.data.data;
    },
    {
      enabled: !!user
    }
  );

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <Home size={20} /> },
    { id: 'properties', label: 'My Properties', icon: <Home size={20} /> },
    { id: 'saved', label: 'Saved Properties', icon: <Heart size={20} /> },
    { id: 'messages', label: 'Messages', icon: <MessageSquare size={20} /> },
    { id: 'viewed', label: 'Recently Viewed', icon: <Eye size={20} /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={20} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={20} /> },
  ];

  // Agent-specific tabs
  if (user?.role === 'agent' || user?.role === 'landlord') {
    tabs.splice(2, 0, { id: 'analytics', label: 'Analytics', icon: <TrendingUp size={20} /> });
  }

  // Admin-specific tabs
  if (user?.role === 'admin') {
    tabs.push({ id: 'admin', label: 'Admin Panel', icon: <Shield size={20} /> });
  }

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="lg:hidden bg-white shadow">
        <div className="px-4 py-3 flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="p-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100"
            >
              ☰
            </button>
            <h1 className="ml-4 text-xl font-semibold text-gray-900">Dashboard</h1>
          </div>
          <div className="flex items-center space-x-3">
            <button className="p-2 text-gray-600 hover:text-gray-900">
              <Bell size={20} />
            </button>
            <img
              src={userData?.profileImage || '/default-avatar.png'}
              alt={userData?.name}
              className="h-8 w-8 rounded-full"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <aside className={`lg:w-64 ${showMobileMenu ? 'block' : 'hidden lg:block'}`}>
            <div className="bg-white rounded-lg shadow p-6">
              {/* User Profile */}
              <div className="flex items-center mb-6">
                <img
                  src={userData?.profileImage || '/default-avatar.png'}
                  alt={userData?.name}
                  className="h-12 w-12 rounded-full"
                />
                <div className="ml-4">
                  <h2 className="font-semibold text-gray-900">{userData?.name}</h2>
                  <p className="text-sm text-gray-600">{userData?.email}</p>
                  <span className={`inline-block mt-1 px-2 py-1 text-xs font-medium rounded-full ${
                    userData?.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                    userData?.role === 'agent' ? 'bg-blue-100 text-blue-800' :
                    userData?.role === 'landlord' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {userData?.role}
                  </span>
                </div>
              </div>

              {/* Navigation */}
              <nav className="space-y-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      setShowMobileMenu(false);
                    }}
                    className={`flex items-center w-full px-4 py-3 text-sm font-medium rounded-lg transition ${
                      activeTab === tab.id
                        ? 'bg-primary-50 text-primary-700 border-l-4 border-primary-600'
                        : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <span className="mr-3">{tab.icon}</span>
                    {tab.label}
                  </button>
                ))}
              </nav>

              {/* Quick Actions */}
              <div className="mt-8 pt-6 border-t">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">
                  Quick Actions
                </h3>
                <div className="space-y-2">
                  <Link
                    to="/properties/new"
                    className="flex items-center px-4 py-2 text-sm text-primary-600 hover:bg-primary-50 rounded-lg transition"
                  >
                    <PlusCircle size={16} className="mr-2" />
                    List New Property
                  </Link>
                  <Link
                    to="/subscription"
                    className="flex items-center px-4 py-2 text-sm text-primary-600 hover:bg-primary-50 rounded-lg transition"
                  >
                    <DollarSign size={16} className="mr-2" />
                    Upgrade Plan
                  </Link>
                  <button
                    onClick={() => navigate('/profile/edit')}
                    className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 rounded-lg transition"
                  >
                    <Edit size={16} className="mr-2" />
                    Edit Profile
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition"
                  >
                    <LogOut size={16} className="mr-2" />
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="flex-1">
            {/* Header */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">
                    {getGreeting()}, {userData?.name} 👋
                  </h1>
                  <p className="text-gray-600 mt-1">
                    {formatDate(new Date())}
                  </p>
                </div>
                <div className="mt-4 md:mt-0 flex items-center space-x-4">
                  <button className="flex items-center px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                    <Calendar size={18} className="mr-2" />
                    Calendar
                  </button>
                  <button className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700">
                    <PlusCircle size={18} className="mr-2" />
                    New Property
                  </button>
                </div>
              </div>
            </div>

            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Properties Listed</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                          {statsData?.totalProperties || 0}
                        </p>
                      </div>
                      <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                        <Home size={24} />
                      </div>
                    </div>
                    <div className="mt-4 text-sm text-gray-500">
                      {statsData?.approvedProperties || 0} approved • {statsData?.pendingProperties || 0} pending
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Total Views</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                          {statsData?.totalViews?.toLocaleString() || 0}
                        </p>
                      </div>
                      <div className="p-3 bg-green-100 text-green-600 rounded-lg">
                        <Eye size={24} />
                      </div>
                    </div>
                    <div className="mt-4 text-sm text-gray-500">
                      +12% from last month
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Contacts Received</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                          {statsData?.totalContacts || 0}
                        </p>
                      </div>
                      <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
                        <MessageSquare size={24} />
                      </div>
                    </div>
                    <div className="mt-4 text-sm text-gray-500">
                      5.2% conversion rate
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-gray-600">Account Status</p>
                        <p className="text-2xl font-bold text-gray-900 mt-1">
                          {userData?.verified ? 'Verified' : 'Pending'}
                        </p>
                      </div>
                      <div className={`p-3 rounded-lg ${
                        userData?.verified ? 'bg-green-100 text-green-600' : 'bg-yellow-100 text-yellow-600'
                      }`}>
                        {userData?.verified ? <CheckCircle size={24} /> : <AlertCircle size={24} />}
                      </div>
                    </div>
                    <div className="mt-4 text-sm text-gray-500">
                      {userData?.verified ? 'Full access' : 'Verify to unlock features'}
                    </div>
                  </div>
                </div>

                {/* Recent Properties */}
                <div className="bg-white rounded-lg shadow">
                  <div className="p-6 border-b">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-semibold text-gray-900">Recent Properties</h2>
                      <Link
                        to="/dashboard/properties"
                        className="text-sm text-primary-600 hover:text-primary-700"
                      >
                        View All →
                      </Link>
                    </div>
                  </div>
                  <div className="p-6">
                    {propertiesData?.data && propertiesData.data.length > 0 ? (
                      <div className="space-y-4">
                        {propertiesData.data.slice(0, 5).map((property) => (
                          <div key={property._id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                            <div className="flex items-center space-x-4">
                              {property.images?.[0] && (
                                <img
                                  src={property.images[0].url}
                                  alt={property.title}
                                  className="h-16 w-24 object-cover rounded-lg"
                                />
                              )}
                              <div>
                                <h3 className="font-medium text-gray-900">{property.title}</h3>
                                <p className="text-sm text-gray-600">{property.location?.city}</p>
                                <div className="flex items-center space-x-2 mt-1">
                                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                                    property.status === 'approved' ? 'bg-green-100 text-green-800' :
                                    property.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>
                                    {property.status}
                                  </span>
                                  {property.featured && (
                                    <span className="px-2 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800">
                                      Featured
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="font-bold text-gray-900">
                                KES {property.price?.toLocaleString()}
                              </p>
                              <p className="text-sm text-gray-600">{property.views} views</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <Home className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <h3 className="text-lg font-medium text-gray-900 mb-2">No Properties Yet</h3>
                        <p className="text-gray-600 mb-6">Start by listing your first property</p>
                        <Link
                          to="/properties/new"
                          className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                        >
                          <PlusCircle className="h-4 w-4 mr-2" />
                          List Property
                        </Link>
                      </div>
                    )}
                  </div>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Activity Summary</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <Clock className="h-5 w-5 text-gray-400 mr-3" />
                          <span>Last Login</span>
                        </div>
                        <span className="text-sm text-gray-600">
                          {userData?.lastLogin ? formatDate(userData.lastLogin) : 'Never'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <Calendar className="h-5 w-5 text-gray-400 mr-3" />
                          <span>Member Since</span>
                        </div>
                        <span className="text-sm text-gray-600">
                          {formatDate(userData?.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <Globe className="h-5 w-5 text-gray-400 mr-3" />
                          <span>Country</span>
                        </div>
                        <span className="text-sm text-gray-600">{userData?.country}</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg shadow p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <Link
                        to="/profile/edit"
                        className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-center"
                      >
                        <User className="h-6 w-6 mx-auto mb-2 text-gray-600" />
                        <span className="text-sm font-medium">Edit Profile</span>
                      </Link>
                      <Link
                        to="/subscription"
                        className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-center"
                      >
                        <DollarSign className="h-6 w-6 mx-auto mb-2 text-gray-600" />
                        <span className="text-sm font-medium">Upgrade Plan</span>
                      </Link>
                      <Link
                        to="/dashboard/saved"
                        className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-center"
                      >
                        <Heart className="h-6 w-6 mx-auto mb-2 text-gray-600" />
                        <span className="text-sm font-medium">Saved Properties</span>
                      </Link>
                      <Link
                        to="/help"
                        className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-center"
                      >
                        <Shield className="h-6 w-6 mx-auto mb-2 text-gray-600" />
                        <span className="text-sm font-medium">Help Center</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Properties Tab */}
            {activeTab === 'properties' && (
              <div className="bg-white rounded-lg shadow">
                <div className="p-6 border-b">
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg font-semibold text-gray-900">My Properties</h2>
                    <Link
                      to="/properties/new"
                      className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700"
                    >
                      <PlusCircle className="h-4 w-4 mr-2" />
                      Add Property
                    </Link>
                  </div>
                </div>
                <div className="p-6">
                  {/* Properties list would go here */}
                  <p className="text-gray-600 text-center py-8">
                    Properties management interface would be implemented here
                  </p>
                </div>
              </div>
            )}

            {/* Other Tabs */}
            {activeTab !== 'overview' && activeTab !== 'properties' && (
              <div className="bg-white rounded-lg shadow p-6">
                <h2 className="text-lg font-semibold text-gray-900 mb-4">
                  {tabs.find(t => t.id === activeTab)?.label}
                </h2>
                <p className="text-gray-600">
                  {activeTab === 'settings' && 'Account settings and preferences would be managed here.'}
                  {activeTab === 'messages' && 'Your messages and conversations would appear here.'}
                  {activeTab === 'saved' && 'Properties you have saved would be listed here.'}
                  {activeTab === 'viewed' && 'Recently viewed properties would be listed here.'}
                  {activeTab === 'notifications' && 'Your notifications would be displayed here.'}
                  {activeTab === 'analytics' && 'Detailed analytics and insights would be shown here.'}
                  {activeTab === 'admin' && 'Admin panel interface for platform management.'}
                </p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;