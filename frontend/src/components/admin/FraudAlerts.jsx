import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import {
  AlertTriangle,
  Search,
  Filter,
  Eye,
  CheckCircle,
  XCircle,
  Flag,
  TrendingUp,
  Shield,
  BarChart,
  Download,
  RefreshCw
} from 'lucide-react';

const FraudAlerts = () => {
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedAlerts, setSelectedAlerts] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [showDetails, setShowDetails] = useState(null);

  const itemsPerPage = 10;

  // Fetch fraud alerts
  const { data, isLoading } = useQuery(
    ['fraudAlerts', currentPage, severityFilter, statusFilter],
    async () => {
      const params = new URLSearchParams({
        page: currentPage,
        limit: itemsPerPage,
        ...(severityFilter && { severity: severityFilter }),
        ...(statusFilter && { status: statusFilter })
      });
      
      const res = await axios.get(`/api/admin/fraud-alerts?${params}`);
      return res.data;
    }
  );

  // Update alert status mutation
  const updateAlertStatusMutation = useMutation(
    async ({ alertId, status, notes }) => {
      await axios.post(`/api/admin/fraud-alerts/${alertId}/status`, {
        status,
        notes
      });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('fraudAlerts');
        setSelectedAlerts([]);
      }
    }
  );

  const handleMarkAsResolved = (alertId) => {
    updateAlertStatusMutation.mutate({ alertId, status: 'resolved' });
  };

  const handleMarkAsFalsePositive = (alertId) => {
    updateAlertStatusMutation.mutate({ alertId, status: 'false_positive' });
  };

  const handleMarkAsInvestigated = (alertId) => {
    updateAlertStatusMutation.mutate({ alertId, status: 'investigated' });
  };

  const handleBulkAction = (action) => {
    if (selectedAlerts.length === 0) {
      alert('Please select alerts first');
      return;
    }

    selectedAlerts.forEach(alertId => {
      if (action === 'resolve') {
        handleMarkAsResolved(alertId);
      } else if (action === 'false_positive') {
        handleMarkAsFalsePositive(alertId);
      } else if (action === 'investigate') {
        handleMarkAsInvestigated(alertId);
      }
    });
  };

  const handleSelectAll = () => {
    if (!data?.data) return;
    
    if (selectedAlerts.length === data.data.length) {
      setSelectedAlerts([]);
    } else {
      setSelectedAlerts(data.data.map(alert => alert.property._id));
    }
  };

  const filteredAlerts = data?.data?.filter(alert => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      alert.property.title?.toLowerCase().includes(searchLower) ||
      alert.property.owner?.name?.toLowerCase().includes(searchLower) ||
      alert.property.location?.address?.toLowerCase().includes(searchLower)
    );
  }) || [];

  const getSeverityColor = (score) => {
    if (score >= 80) return 'bg-red-100 text-red-800';
    if (score >= 60) return 'bg-orange-100 text-orange-800';
    if (score >= 40) return 'bg-yellow-100 text-yellow-800';
    return 'bg-gray-100 text-gray-800';
  };

  const getSeverityLabel = (score) => {
    if (score >= 80) return 'Critical';
    if (score >= 60) return 'High';
    if (score >= 40) return 'Medium';
    return 'Low';
  };

  const severityOptions = [
    { value: '', label: 'All Severity' },
    { value: 'critical', label: 'Critical (80-100)' },
    { value: 'high', label: 'High (60-79)' },
    { value: 'medium', label: 'Medium (40-59)' },
    { value: 'low', label: 'Low (0-39)' }
  ];

  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'new', label: 'New' },
    { value: 'investigated', label: 'Investigated' },
    { value: 'resolved', label: 'Resolved' },
    { value: 'false_positive', label: 'False Positive' }
  ];

  const totalPages = data ? Math.ceil(data.total / itemsPerPage) : 0;

  // Calculate statistics
  const stats = data?.data ? {
    total: data.data.length,
    critical: data.data.filter(a => a.fraudScore >= 80).length,
    high: data.data.filter(a => a.fraudScore >= 60 && a.fraudScore < 80).length,
    new: data.data.filter(a => !a.status || a.status === 'new').length,
    resolved: data.data.filter(a => a.status === 'resolved').length
  } : {
    total: 0, critical: 0, high: 0, new: 0, resolved: 0
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Fraud Detection Alerts</h1>
          <p className="text-gray-600">AI-powered fraud detection and investigation</p>
        </div>
        
        <div className="mt-4 md:mt-0 flex space-x-3">
          <button
            onClick={() => alert('Generate fraud report')}
            className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
          >
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </button>
          <button
            onClick={() => queryClient.invalidateQueries('fraudAlerts')}
            className="flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Alerts</p>
              <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="p-3 bg-red-100 text-red-600 rounded-lg">
              <AlertTriangle className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Critical</p>
              <p className="text-3xl font-bold text-gray-900">{stats.critical}</p>
            </div>
            <div className="p-3 bg-orange-100 text-orange-600 rounded-lg">
              <Flag className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">High Risk</p>
              <p className="text-3xl font-bold text-gray-900">{stats.high}</p>
            </div>
            <div className="p-3 bg-yellow-100 text-yellow-600 rounded-lg">
              <TrendingUp className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">New Alerts</p>
              <p className="text-3xl font-bold text-gray-900">{stats.new}</p>
            </div>
            <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
              <Shield className="h-6 w-6" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Resolved</p>
              <p className="text-3xl font-bold text-gray-900">{stats.resolved}</p>
            </div>
            <div className="p-3 bg-green-100 text-green-600 rounded-lg">
              <CheckCircle className="h-6 w-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow p-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
          <div className="flex-1 max-w-lg">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search alerts by property, owner, or location..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {severityOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>

            {selectedAlerts.length > 0 && (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleBulkAction('investigate')}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                >
                  Mark as Investigated
                </button>
                <button
                  onClick={() => handleBulkAction('resolve')}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                >
                  Mark as Resolved
                </button>
                <span className="text-sm text-gray-600">
                  {selectedAlerts.length} selected
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Alerts Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left">
                  <input
                    type="checkbox"
                    checked={selectedAlerts.length === filteredAlerts.length && filteredAlerts.length > 0}
                    onChange={handleSelectAll}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Property
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fraud Score
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Red Flags
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Detected
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAlerts.map((alert) => (
                <tr key={alert.property._id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <input
                      type="checkbox"
                      checked={selectedAlerts.includes(alert.property._id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedAlerts([...selectedAlerts, alert.property._id]);
                        } else {
                          setSelectedAlerts(selectedAlerts.filter(id => id !== alert.property._id));
                        }
                      }}
                      className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {alert.property.title}
                      </div>
                      <div className="text-sm text-gray-500">
                        {alert.property.location?.address}
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        By: {alert.property.owner?.name || 'Unknown'}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="w-24 bg-gray-200 rounded-full h-2.5 mr-3">
                        <div
                          className={`h-2.5 rounded-full ${
                            alert.fraudScore >= 80 ? 'bg-red-600' :
                            alert.fraudScore >= 60 ? 'bg-orange-500' :
                            alert.fraudScore >= 40 ? 'bg-yellow-500' :
                            'bg-green-500'
                          }`}
                          style={{ width: `${alert.fraudScore}%` }}
                        ></div>
                      </div>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${getSeverityColor(alert.fraudScore)}`}>
                        {alert.fraudScore}% - {getSeverityLabel(alert.fraudScore)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="space-y-1">
                      {alert.redFlags?.slice(0, 3).map((flag, index) => (
                        <div key={index} className="text-xs text-gray-600">
                          • {flag}
                        </div>
                      ))}
                      {alert.redFlags?.length > 3 && (
                        <div className="text-xs text-gray-400">
                          +{alert.redFlags.length - 3} more
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                      alert.status === 'resolved' ? 'bg-green-100 text-green-800' :
                      alert.status === 'investigated' ? 'bg-blue-100 text-blue-800' :
                      alert.status === 'false_positive' ? 'bg-gray-100 text-gray-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {alert.status || 'New'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(alert.property.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => setShowDetails(alert)}
                        className="text-blue-600 hover:text-blue-900"
                        title="View Details"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleMarkAsInvestigated(alert.property._id)}
                        className="text-blue-600 hover:text-blue-900"
                        title="Mark as Investigated"
                      >
                        <Shield className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleMarkAsResolved(alert.property._id)}
                        className="text-green-600 hover:text-green-900"
                        title="Mark as Resolved"
                      >
                        <CheckCircle className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleMarkAsFalsePositive(alert.property._id)}
                        className="text-gray-600 hover:text-gray-900"
                        title="Mark as False Positive"
                      >
                        <XCircle className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-4 border-t flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
              <span className="font-medium">
                {Math.min(currentPage * itemsPerPage, data?.total || 0)}
              </span> of{' '}
              <span className="font-medium">{data?.total?.toLocaleString() || 0}</span> alerts
            </div>
            <div className="flex space-x-2">
              <button
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
                className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                let pageNum;
                if (totalPages <= 5) {
                  pageNum = i + 1;
                } else if (currentPage <= 3) {
                  pageNum = i + 1;
                } else if (currentPage >= totalPages - 2) {
                  pageNum = totalPages - 4 + i;
                } else {
                  pageNum = currentPage - 2 + i;
                }
                
                return (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    className={`px-3 py-1 border rounded text-sm ${
                      currentPage === pageNum
                        ? 'border-primary-500 bg-primary-50 text-primary-600'
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
              <button
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
                className="px-3 py-1 border border-gray-300 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Fraud Analysis */}
      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Fraud Analysis Dashboard
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">
              Common Fraud Patterns
            </h4>
            <div className="space-y-3">
              {[
                { pattern: 'Price too low for area', count: 24, severity: 'High' },
                { pattern: 'Duplicate listings', count: 18, severity: 'Medium' },
                { pattern: 'Suspicious contact info', count: 12, severity: 'Critical' },
                { pattern: 'Inconsistent descriptions', count: 8, severity: 'Medium' }
              ].map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                  <div>
                    <div className="font-medium text-gray-900">{item.pattern}</div>
                    <div className="text-sm text-gray-500">{item.count} cases</div>
                  </div>
                  <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                    item.severity === 'Critical' ? 'bg-red-100 text-red-800' :
                    item.severity === 'High' ? 'bg-orange-100 text-orange-800' :
                    'bg-yellow-100 text-yellow-800'
                  }`}>
                    {item.severity}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">
              Recent Fraud Trends
            </h4>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">This Week</span>
                  <span className="font-medium">15 alerts</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-red-600 h-2 rounded-full" style={{ width: '60%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Last Week</span>
                  <span className="font-medium">22 alerts</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-orange-500 h-2 rounded-full" style={{ width: '85%' }}></div>
                </div>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">This Month</span>
                  <span className="font-medium">87 alerts</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '70%' }}></div>
                </div>
              </div>
            </div>

            <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">
                Recommended Actions
              </h4>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Review all critical alerts within 24 hours
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Update AI model with new fraud patterns
                </li>
                <li className="flex items-center">
                  <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                  Contact high-risk property owners
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Alert Details Modal */}
      {showDetails && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    Fraud Alert Details
                  </h3>
                  <p className="text-sm text-gray-600">
                    Complete analysis and investigation tools
                  </p>
                </div>
                <button
                  onClick={() => setShowDetails(null)}
                  className="text-gray-400 hover:text-gray-500"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-6">
                {/* Property Details */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    Property Information
                  </h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-start space-x-4">
                      {showDetails.property.images?.[0] && (
                        <img
                          src={showDetails.property.images[0].url}
                          alt={showDetails.property.title}
                          className="h-24 w-32 object-cover rounded-lg"
                        />
                      )}
                      <div className="flex-1">
                        <h5 className="font-semibold text-gray-900">
                          {showDetails.property.title}
                        </h5>
                        <p className="text-sm text-gray-600 mb-2">
                          {showDetails.property.location?.address}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <span className="text-sm">
                            Price: KES {showDetails.property.price?.toLocaleString()}
                          </span>
                          <span className="text-sm">
                            Type: {showDetails.property.type}
                          </span>
                          <span className="text-sm">
                            Status: {showDetails.property.status}
                          </span>
                        </div>
                        <div className="mt-2 text-sm">
                          <span className="font-medium">Owner:</span>{' '}
                          {showDetails.property.owner?.name || 'Unknown'} •{' '}
                          {showDetails.property.owner?.email || 'No email'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Fraud Analysis */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                      Fraud Score Analysis
                    </h4>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Overall Risk Score</span>
                          <span className="font-bold">{showDetails.fraudScore}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div
                            className={`h-3 rounded-full ${
                              showDetails.fraudScore >= 80 ? 'bg-red-600' :
                              showDetails.fraudScore >= 60 ? 'bg-orange-500' :
                              showDetails.fraudScore >= 40 ? 'bg-yellow-500' :
                              'bg-green-500'
                            }`}
                            style={{ width: `${showDetails.fraudScore}%` }}
                          ></div>
                        </div>
                        <div className="mt-1 text-xs text-gray-500">
                          {getSeverityLabel(showDetails.fraudScore)} Risk
                        </div>
                      </div>

                      <div>
                        <h5 className="text-sm font-medium text-gray-700 mb-2">
                          Red Flags Detected
                        </h5>
                        <ul className="space-y-2">
                          {showDetails.redFlags?.map((flag, index) => (
                            <li key={index} className="flex items-start">
                              <AlertTriangle className="h-4 w-4 text-red-500 mr-2 mt-0.5 flex-shrink-0" />
                              <span className="text-sm text-gray-700">{flag}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2">
                      AI Analysis Notes
                    </h4>
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                      <p className="text-sm text-yellow-800">
                        The AI system detected several suspicious patterns:
                      </p>
                      <ul className="mt-2 space-y-1 text-sm text-yellow-700">
                        <li>• Price significantly below market average for location</li>
                        <li>• Description contains unusual patterns common in scams</li>
                        <li>• Owner contact information shows inconsistencies</li>
                        <li>• Property images appear stock or low quality</li>
                      </ul>
                    </div>

                    <div className="mt-4">
                      <h5 className="text-sm font-medium text-gray-700 mb-2">
                        Recommended Actions
                      </h5>
                      <div className="space-y-2">
                        <button
                          onClick={() => {
                            alert('Contacting owner...');
                            setShowDetails(null);
                          }}
                          className="w-full text-left px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition"
                        >
                          Contact Property Owner
                        </button>
                        <button
                          onClick={() => {
                            alert('Suspending property...');
                            setShowDetails(null);
                          }}
                          className="w-full text-left px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition"
                        >
                          Suspend Property Listing
                        </button>
                        <button
                          onClick={() => {
                            alert('Flagging user...');
                            setShowDetails(null);
                          }}
                          className="w-full text-left px-4 py-2 bg-orange-50 text-orange-700 rounded-lg hover:bg-orange-100 transition"
                        >
                          Flag User Account for Review
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Investigation Notes */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                    Investigation Notes
                  </h4>
                  <textarea
                    placeholder="Add investigation notes here..."
                    rows="4"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                  ></textarea>
                  <div className="mt-2 flex justify-end space-x-3">
                    <button
                      onClick={() => handleMarkAsFalsePositive(showDetails.property._id)}
                      className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                    >
                      Mark as False Positive
                    </button>
                    <button
                      onClick={() => handleMarkAsResolved(showDetails.property._id)}
                      className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                    >
                      Mark as Resolved
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FraudAlerts;