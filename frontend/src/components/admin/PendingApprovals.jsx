import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import axios from 'axios';
import {
  CheckCircle,
  XCircle,
  Eye,
  Home,
  UserCheck,
  MessageSquare,
  Filter,
  Search,
  Clock
} from 'lucide-react';

const PendingApprovals = () => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('properties');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItems, setSelectedItems] = useState([]);
  const [rejectionReasons, setRejectionReasons] = useState({});

  // Fetch pending approvals
  const { data, isLoading, refetch } = useQuery(
    'pendingApprovals',
    async () => {
      const res = await axios.get('/api/admin/pending-approvals');
      return res.data.data;
    },
    {
      refetchInterval: 30000 // Refresh every 30 seconds
    }
  );

  // Approve property mutation
  const approvePropertyMutation = useMutation(
    async ({ id, status, reason }) => {
      await axios.put(`/api/admin/properties/${id}/approve`, {
        status,
        rejectionReason: reason
      });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('pendingApprovals');
      }
    }
  );

  // Approve agent mutation
  const approveAgentMutation = useMutation(
    async ({ id, verified, reason }) => {
      await axios.put(`/api/admin/agents/${id}/verify`, {
        verified,
        rejectionReason: reason
      });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('pendingApprovals');
      }
    }
  );

  // Approve review mutation
  const approveReviewMutation = useMutation(
    async ({ id, status }) => {
      await axios.put(`/api/admin/reviews/${id}/status`, { status });
    },
    {
      onSuccess: () => {
        queryClient.invalidateQueries('pendingApprovals');
      }
    }
  );

  const handleApproveProperty = (id) => {
    approvePropertyMutation.mutate({ id, status: 'approved' });
  };

  const handleRejectProperty = (id) => {
    const reason = rejectionReasons[id] || 'Does not meet our guidelines';
    approvePropertyMutation.mutate({ id, status: 'rejected', reason });
    setRejectionReasons(prev => ({ ...prev, [id]: '' }));
  };

  const handleApproveAgent = (id) => {
    approveAgentMutation.mutate({ id, verified: true });
  };

  const handleRejectAgent = (id) => {
    const reason = rejectionReasons[id] || 'Verification documents insufficient';
    approveAgentMutation.mutate({ id, verified: false, reason });
    setRejectionReasons(prev => ({ ...prev, [id]: '' }));
  };

  const handleApproveReview = (id) => {
    approveReviewMutation.mutate({ id, status: 'approved' });
  };

  const handleRejectReview = (id) => {
    approveReviewMutation.mutate({ id, status: 'rejected' });
  };

  const handleBulkApprove = () => {
    selectedItems.forEach(item => {
      if (activeTab === 'properties') {
        handleApproveProperty(item);
      } else if (activeTab === 'agents') {
        handleApproveAgent(item);
      } else if (activeTab === 'reviews') {
        handleApproveReview(item);
      }
    });
    setSelectedItems([]);
  };

  const handleBulkReject = () => {
    selectedItems.forEach(item => {
      if (activeTab === 'properties') {
        handleRejectProperty(item);
      } else if (activeTab === 'agents') {
        handleRejectAgent(item);
      } else if (activeTab === 'reviews') {
        handleRejectReview(item);
      }
    });
    setSelectedItems([]);
  };

  const handleSelectAll = () => {
    const items = getCurrentItems();
    if (selectedItems.length === items.length) {
      setSelectedItems([]);
    } else {
      setSelectedItems(items.map(item => item._id));
    }
  };

  const getCurrentItems = () => {
    if (!data) return [];
    
    switch (activeTab) {
      case 'properties':
        return data.properties;
      case 'agents':
        return data.agents;
      case 'reviews':
        return data.reviews;
      default:
        return [];
    }
  };

  const filteredItems = getCurrentItems().filter(item => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    
    switch (activeTab) {
      case 'properties':
        return (
          item.title?.toLowerCase().includes(searchLower) ||
          item.owner?.name?.toLowerCase().includes(searchLower)
        );
      case 'agents':
        return (
          item.agencyName?.toLowerCase().includes(searchLower) ||
          item.user?.name?.toLowerCase().includes(searchLower)
        );
      case 'reviews':
        return (
          item.comment?.toLowerCase().includes(searchLower) ||
          item.user?.name?.toLowerCase().includes(searchLower)
        );
      default:
        return true;
    }
  });

  const tabs = [
    { id: 'properties', label: 'Properties', icon: <Home size={18} />, count: data?.properties?.length || 0 },
    { id: 'agents', label: 'Agents', icon: <UserCheck size={18} />, count: data?.agents?.length || 0 },
    { id: 'reviews', label: 'Reviews', icon: <MessageSquare size={18} />, count: data?.reviews?.length || 0 }
  ];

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
          <h1 className="text-2xl font-bold text-gray-900">Pending Approvals</h1>
          <p className="text-gray-600">Review and approve new submissions</p>
        </div>
        
        <div className="mt-4 md:mt-0 flex space-x-3">
          {selectedItems.length > 0 && (
            <>
              <button
                onClick={handleBulkApprove}
                className="flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Approve Selected ({selectedItems.length})
              </button>
              <button
                onClick={handleBulkReject}
                className="flex items-center px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Reject Selected ({selectedItems.length})
              </button>
            </>
          )}
          <button
            onClick={() => refetch()}
            className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setActiveTab(tab.id);
                setSelectedItems([]);
              }}
              className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.icon}
              <span className="ml-2">{tab.label}</span>
              {tab.count > 0 && (
                <span className={`ml-2 px-2 py-1 text-xs rounded-full ${
                  activeTab === tab.id
                    ? 'bg-primary-100 text-primary-800'
                    : 'bg-gray-100 text-gray-800'
                }`}>
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between space-y-4 md:space-y-0">
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search className="h-5 w-5 text-gray-400" />
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={`Search ${activeTab}...`}
            className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
          />
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </button>
          
          <div className="flex items-center">
            <input
              type="checkbox"
              checked={selectedItems.length === filteredItems.length && filteredItems.length > 0}
              onChange={handleSelectAll}
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
            />
            <span className="ml-2 text-sm text-gray-700">Select All</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        {filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">All caught up!</h3>
            <p className="text-gray-600">No pending {activeTab} to review.</p>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredItems.map((item) => (
              <div key={item._id} className="p-6 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-4 flex-1">
                    <input
                      type="checkbox"
                      checked={selectedItems.includes(item._id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedItems([...selectedItems, item._id]);
                        } else {
                          setSelectedItems(selectedItems.filter(id => id !== item._id));
                        }
                      }}
                      className="mt-1 h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                    />
                    
                    <div className="flex-1">
                      {/* Property Card */}
                      {activeTab === 'properties' && (
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {item.title}
                            </h3>
                            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded">
                              <Clock className="inline h-3 w-3 mr-1" />
                              {new Date(item.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          
                          <p className="text-gray-600 mb-3 line-clamp-2">
                            {item.description}
                          </p>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span className="font-medium text-gray-900">
                              KES {item.price?.toLocaleString()}
                            </span>
                            <span>{item.location?.city}</span>
                            <span>{item.type}</span>
                            <span>By: {item.owner?.name}</span>
                          </div>
                          
                          {item.images?.[0] && (
                            <div className="mt-3">
                              <img
                                src={item.images[0].url}
                                alt={item.title}
                                className="h-32 w-48 object-cover rounded-lg"
                              />
                            </div>
                          )}
                        </div>
                      )}
                      
                      {/* Agent Card */}
                      {activeTab === 'agents' && (
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {item.agencyName}
                            </h3>
                            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 text-xs font-medium rounded">
                              New Agent
                            </span>
                          </div>
                          
                          <p className="text-gray-600 mb-3">
                            Applicant: {item.user?.name} • {item.user?.email}
                          </p>
                          
                          <div className="space-y-2">
                            <div className="text-sm">
                              <span className="font-medium">License:</span> {item.licenseNumber}
                            </div>
                            <div className="text-sm">
                              <span className="font-medium">Documents:</span> {item.documents?.length || 0} uploaded
                            </div>
                            <div className="text-sm">
                              <span className="font-medium">Specializations:</span>{' '}
                              {item.profilePage?.specializations?.join(', ') || 'Not specified'}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {/* Review Card */}
                      {activeTab === 'reviews' && (
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center">
                              <div className="flex items-center">
                                {[...Array(5)].map((_, i) => (
                                  <div
                                    key={i}
                                    className={`h-4 w-4 ${
                                      i < item.rating ? 'text-yellow-400' : 'text-gray-300'
                                    }`}
                                  >
                                    ★
                                  </div>
                                ))}
                              </div>
                              <span className="ml-2 text-sm text-gray-500">
                                by {item.user?.name}
                              </span>
                            </div>
                            <span className="text-sm text-gray-500">
                              {item.property?.title || item.agent?.agencyName}
                            </span>
                          </div>
                          
                          <p className="text-gray-600 mb-3 italic">"{item.comment}"</p>
                          
                          {item.categories?.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                              {item.categories.map((cat, idx) => (
                                <span
                                  key={idx}
                                  className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded"
                                >
                                  {cat}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="ml-4 flex space-x-2">
                    <button
                      onClick={() => {
                        if (activeTab === 'properties') handleApproveProperty(item._id);
                        if (activeTab === 'agents') handleApproveAgent(item._id);
                        if (activeTab === 'reviews') handleApproveReview(item._id);
                      }}
                      className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition"
                      title="Approve"
                    >
                      <CheckCircle className="h-5 w-5" />
                    </button>
                    
                    <button
                      onClick={() => {
                        if (activeTab === 'properties') handleRejectProperty(item._id);
                        if (activeTab === 'agents') handleRejectAgent(item._id);
                        if (activeTab === 'reviews') handleRejectReview(item._id);
                      }}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Reject"
                    >
                      <XCircle className="h-5 w-5" />
                    </button>
                    
                    <button
                      onClick={() => alert('View details')}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="View Details"
                    >
                      <Eye className="h-5 w-5" />
                    </button>
                  </div>
                </div>
                
                {/* Rejection Reason Input */}
                {(activeTab === 'properties' || activeTab === 'agents') && (
                  <div className="mt-4 ml-9">
                    <input
                      type="text"
                      value={rejectionReasons[item._id] || ''}
                      onChange={(e) => setRejectionReasons(prev => ({
                        ...prev,
                        [item._id]: e.target.value
                      }))}
                      placeholder="Reason for rejection (optional)"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    />
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 text-blue-600 rounded-lg mr-3">
              <Home className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Pending Properties</p>
              <p className="text-2xl font-bold text-gray-900">
                {data?.properties?.length || 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 text-purple-600 rounded-lg mr-3">
              <UserCheck className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Pending Agents</p>
              <p className="text-2xl font-bold text-gray-900">
                {data?.agents?.length || 0}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 text-green-600 rounded-lg mr-3">
              <MessageSquare className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm text-gray-600">Pending Reviews</p>
              <p className="text-2xl font-bold text-gray-900">
                {data?.reviews?.length || 0}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PendingApprovals;