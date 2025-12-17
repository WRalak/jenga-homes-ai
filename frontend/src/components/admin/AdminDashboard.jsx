import React, { useState, useEffect } from 'react';
import { useQuery } from 'react-query';
import axios from 'axios';
import {
  Users,
  Home,
  UserCheck,
  CreditCard,
  AlertTriangle,
  TrendingUp,
  BarChart,
  RefreshCw
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalProperties: 0,
    totalAgents: 0,
    totalSubscriptions: 0,
    pendingProperties: 0,
    pendingVerifications: 0
  });

  const { data: dashboardData, isLoading, refetch } = useQuery(
    'adminDashboard',
    async () => {
      const res = await axios.get('/api/admin/stats');
      return res.data.data;
    },
    {
      refetchInterval: 30000, // Refresh every 30 seconds
      onSuccess: (data) => {
        setStats(data.counts);
      }
    }
  );

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: <Users className="h-6 w-6" />,
      color: 'bg-blue-500',
      change: '+12%'
    },
    {
      title: 'Properties',
      value: stats.totalProperties,
      icon: <Home className="h-6 w-6" />,
      color: 'bg-green-500',
      change: '+8%'
    },
    {
      title: 'Agents',
      value: stats.totalAgents,
      icon: <UserCheck className="h-6 w-6" />,
      color: 'bg-purple-500',
      change: '+15%'
    },
    {
      title: 'Active Subscriptions',
      value: stats.totalSubscriptions,
      icon: <CreditCard className="h-6 w-6" />,
      color: 'bg-yellow-500',
      change: '+5%'
    },
    {
      title: 'Pending Properties',
      value: stats.pendingProperties,
      icon: <AlertTriangle className="h-6 w-6" />,
      color: 'bg-orange-500',
      change: 'Needs attention'
    },
    {
      title: 'Pending Verifications',
      value: stats.pendingVerifications,
      icon: <UserCheck className="h-6 w-6" />,
      color: 'bg-red-500',
      change: 'Action required'
    }
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="text-gray-600">Welcome back! Here's what's happening with your platform.</p>
        </div>
        <button
          onClick={() => refetch()}
          className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Refresh
        </button>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {statCards.map((stat, index) => (
          <div
            key={index}
            className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-full ${stat.color} text-white`}>
                {stat.icon}
              </div>
              <span className={`text-sm font-medium ${
                stat.change.includes('+') ? 'text-green-600' : 'text-orange-600'
              }`}>
                {stat.change}
              </span>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-1">
              {stat.value.toLocaleString()}
            </h3>
            <p className="text-gray-600">{stat.title}</p>
          </div>
        ))}
      </div>

      {/* Charts and Data Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Transactions</h2>
            <BarChart className="h-5 w-5 text-gray-500" />
          </div>
          <div className="space-y-4">
            {dashboardData?.recentTransactions?.slice(0, 5).map((transaction, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div>
                  <p className="font-medium text-gray-900">
                    {transaction.user?.name || 'Unknown User'}
                  </p>
                  <p className="text-sm text-gray-600">
                    {transaction.plan} - {transaction.status}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">
                    {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: transaction.currency || 'KES'
                    }).format(transaction.price)}
                  </p>
                  <p className="text-sm text-gray-600">
                    {new Date(transaction.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Fraud Alerts */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Fraud Alerts</h2>
            <AlertTriangle className="h-5 w-5 text-red-500" />
          </div>
          <div className="space-y-4">
            {dashboardData?.suspiciousProperties?.slice(0, 5).map((alert, index) => (
              <div key={index} className="p-3 bg-red-50 border border-red-200 rounded">
                <div className="flex justify-between items-start mb-2">
                  <p className="font-medium text-gray-900 truncate">
                    {alert.property?.title}
                  </p>
                  <span className="px-2 py-1 bg-red-100 text-red-800 text-xs font-medium rounded">
                    {alert.fraudScore}% Risk
                  </span>
                </div>
                <p className="text-sm text-gray-600 mb-2">
                  By: {alert.property?.owner?.name || 'Unknown'}
                </p>
                <div className="flex space-x-2">
                  <button className="text-xs px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 transition">
                    Investigate
                  </button>
                  <button className="text-xs px-3 py-1 border border-red-600 text-red-600 rounded hover:bg-red-50 transition">
                    Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-center">
            <Users className="h-6 w-6 mx-auto mb-2 text-gray-600" />
            <span className="text-sm font-medium">Manage Users</span>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-center">
            <Home className="h-6 w-6 mx-auto mb-2 text-gray-600" />
            <span className="text-sm font-medium">Review Properties</span>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-center">
            <UserCheck className="h-6 w-6 mx-auto mb-2 text-gray-600" />
            <span className="text-sm font-medium">Verify Agents</span>
          </button>
          <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition text-center">
            <TrendingUp className="h-6 w-6 mx-auto mb-2 text-gray-600" />
            <span className="text-sm font-medium">View Reports</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;