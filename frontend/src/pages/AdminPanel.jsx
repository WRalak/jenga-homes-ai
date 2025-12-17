import React, { useState } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import AdminDashboard from '../components/admin/AdminDashboard';
import PendingApprovals from '../components/admin/PendingApprovals';
import UserManagement from '../components/admin/UserManagement';
import FraudAlerts from '../components/admin/FraudAlerts';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Home,
  AlertTriangle,
  Settings,
  BarChart,
  CreditCard,
  FileText
} from 'lucide-react';

const AdminPanel = () => {
  const { user } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Redirect if not admin
  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to access the admin panel.</p>
        </div>
      </div>
    );
  }

  const navItems = [
    { path: '/admin', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { path: '/admin/approvals', icon: <Home size={20} />, label: 'Pending Approvals' },
    { path: '/admin/users', icon: <Users size={20} />, label: 'User Management' },
    { path: '/admin/fraud', icon: <AlertTriangle size={20} />, label: 'Fraud Alerts' },
    { path: '/admin/subscriptions', icon: <CreditCard size={20} />, label: 'Subscriptions' },
    { path: '/admin/reports', icon: <BarChart size={20} />, label: 'Reports' },
    { path: '/admin/transactions', icon: <FileText size={20} />, label: 'Transactions' },
    { path: '/admin/settings', icon: <Settings size={20} />, label: 'Settings' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile sidebar toggle */}
      <div className="md:hidden bg-white shadow p-4">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-2 rounded-md text-gray-700 hover:text-gray-900 hover:bg-gray-100"
        >
          ☰
        </button>
      </div>

      <div className="flex">
        {/* Sidebar */}
        <aside className={`
          ${sidebarOpen ? 'block' : 'hidden'} md:block
          w-64 bg-white shadow-lg md:shadow-none fixed md:relative h-screen z-40
        `}>
          <div className="p-6 border-b">
            <h1 className="text-xl font-bold text-gray-900">Admin Panel</h1>
            <p className="text-sm text-gray-600 mt-1">Welcome, {user.name}</p>
          </div>
          
          <nav className="p-4">
            <ul className="space-y-2">
              {navItems.map((item) => (
                <li key={item.path}>
                  <NavLink
                    to={item.path}
                    className={({ isActive }) =>
                      `flex items-center px-4 py-3 rounded-lg transition ${
                        isActive
                          ? 'bg-primary-50 text-primary-700 border-l-4 border-primary-600'
                          : 'text-gray-700 hover:bg-gray-100'
                      }`
                    }
                    onClick={() => setSidebarOpen(false)}
                  >
                    <span className="mr-3">{item.icon}</span>
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 p-4 md:p-6">
          <Routes>
            <Route path="/" element={<AdminDashboard />} />
            <Route path="/approvals" element={<PendingApprovals />} />
            <Route path="/users" element={<UserManagement />} />
            <Route path="/fraud" element={<FraudAlerts />} />
            <Route path="/subscriptions" element={<div>Subscriptions Page</div>} />
            <Route path="/reports" element={<div>Reports Page</div>} />
            <Route path="/transactions" element={<div>Transactions Page</div>} />
            <Route path="/settings" element={<div>Settings Page</div>} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

export default AdminPanel;