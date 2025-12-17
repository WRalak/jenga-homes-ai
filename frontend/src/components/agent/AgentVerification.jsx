import React, { useState } from 'react';
import { 
  Shield, 
  Upload, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  FileText,
  Camera,
  UserCheck,
  Building,
  CreditCard,
  Clock,
  AlertTriangle
} from 'lucide-react';
import { useMutation, useQuery } from 'react-query';
import axios from 'axios';

const AgentVerification = ({ agentId }) => {
  const [selectedDocumentType, setSelectedDocumentType] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0);

  // Fetch verification data
  const { data: verificationData, refetch } = useQuery(
    ['agentVerification', agentId],
    async () => {
      const res = await axios.get(`/api/agents/${agentId}/verification`);
      return res.data;
    }
  );

  // Upload document mutation
  const uploadMutation = useMutation(
    (formData) => axios.post(`/api/agents/${agentId}/documents`, formData, {
      onUploadProgress: (progressEvent) => {
        const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setUploadProgress(progress);
      }
    }),
    {
      onSuccess: () => {
        refetch();
        setUploadProgress(0);
      }
    }
  );

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('document', file);
    formData.append('type', selectedDocumentType);
    formData.append('uploadedAt', new Date().toISOString());

    uploadMutation.mutate(formData);
  };

  const getDocumentStatus = (status) => {
    switch (status) {
      case 'verified':
        return { color: 'green', icon: CheckCircle, text: 'Verified' };
      case 'pending':
        return { color: 'yellow', icon: Clock, text: 'Pending Review' };
      case 'rejected':
        return { color: 'red', icon: XCircle, text: 'Rejected' };
      default:
        return { color: 'gray', icon: AlertCircle, text: 'Not Submitted' };
    }
  };

  const verificationSteps = [
    {
      id: 1,
      title: 'Identity Verification',
      description: 'Upload government-issued ID',
      icon: UserCheck,
      required: true,
      documents: ['national_id', 'passport', 'drivers_license']
    },
    {
      id: 2,
      title: 'Business License',
      description: 'Valid real estate license',
      icon: Building,
      required: true,
      documents: ['real_estate_license', 'business_registration']
    },
    {
      id: 3,
      title: 'Professional Certifications',
      description: 'Industry certifications',
      icon: Shield,
      required: false,
      documents: ['certifications', 'memberships']
    },
    {
      id: 4,
      title: 'Proof of Address',
      description: 'Utility bill or bank statement',
      icon: CreditCard,
      required: true,
      documents: ['utility_bill', 'bank_statement']
    }
  ];

  const getVerificationScore = () => {
    if (!verificationData) return 0;
    
    const totalDocuments = verificationData.documents?.length || 0;
    const verifiedDocuments = verificationData.documents?.filter(d => d.status === 'verified').length || 0;
    
    return totalDocuments > 0 ? Math.round((verifiedDocuments / totalDocuments) * 100) : 0;
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Agent Verification</h2>
            <p className="text-gray-600 mt-2">
              Complete your verification to build trust with clients
            </p>
          </div>
          
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600">
              {getVerificationScore()}%
            </div>
            <div className="text-sm text-gray-500">Verification Score</div>
          </div>
        </div>
        
        {/* Progress Bar */}
        <div className="mt-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Verification Progress</span>
            <span>{getVerificationScore()}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${getVerificationScore()}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Verification Steps */}
      <div className="space-y-6">
        {verificationSteps.map((step) => {
          const stepDocuments = verificationData?.documents?.filter(d => 
            step.documents.includes(d.type)
          ) || [];
          
          const isComplete = stepDocuments.some(d => d.status === 'verified');
          const hasPending = stepDocuments.some(d => d.status === 'pending');
          
          return (
            <div
              key={step.id}
              className={`border rounded-lg p-4 ${
                isComplete ? 'border-green-200 bg-green-50' :
                hasPending ? 'border-yellow-200 bg-yellow-50' :
                'border-gray-200'
              }`}
            >
              <div className="flex items-start">
                <div className={`p-3 rounded-lg ${
                  isComplete ? 'bg-green-100' :
                  hasPending ? 'bg-yellow-100' :
                  'bg-gray-100'
                }`}>
                  <step.icon className={`h-6 w-6 ${
                    isComplete ? 'text-green-600' :
                    hasPending ? 'text-yellow-600' :
                    'text-gray-600'
                  }`} />
                </div>
                
                <div className="ml-4 flex-1">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-semibold text-gray-900">{step.title}</h3>
                      <p className="text-sm text-gray-600 mt-1">{step.description}</p>
                    </div>
                    
                    <div className="flex items-center">
                      {isComplete && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                          <CheckCircle className="h-4 w-4 mr-1" />
                          Verified
                        </span>
                      )}
                      {hasPending && !isComplete && (
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800">
                          <Clock className="h-4 w-4 mr-1" />
                          Pending
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {/* Documents List */}
                  {stepDocuments.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {stepDocuments.map((doc) => {
                        const statusInfo = getDocumentStatus(doc.status);
                        const StatusIcon = statusInfo.icon;
                        
                        return (
                          <div key={doc._id} className="flex items-center justify-between bg-white p-3 rounded-lg border">
                            <div className="flex items-center">
                              <FileText className="h-5 w-5 text-gray-400 mr-3" />
                              <div>
                                <div className="font-medium text-gray-900">
                                  {doc.type.replace('_', ' ').toUpperCase()}
                                </div>
                                <div className="text-sm text-gray-500">
                                  Uploaded {new Date(doc.uploadedAt).toLocaleDateString()}
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center">
                              <StatusIcon className={`h-5 w-5 mr-2 text-${statusInfo.color}-500`} />
                              <span className={`text-sm font-medium text-${statusInfo.color}-600`}>
                                {statusInfo.text}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                  
                  {/* Upload Section */}
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Upload {step.title} Document
                    </label>
                    <div className="flex items-center space-x-4">
                      <select
                        value={selectedDocumentType}
                        onChange={(e) => setSelectedDocumentType(e.target.value)}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      >
                        <option value="">Select document type</option>
                        {step.documents.map((docType) => (
                          <option key={docType} value={docType}>
                            {docType.replace('_', ' ').toUpperCase()}
                          </option>
                        ))}
                      </select>
                      
                      <label className="cursor-pointer">
                        <input
                          type="file"
                          className="hidden"
                          accept=".pdf,.jpg,.jpeg,.png"
                          onChange={handleFileUpload}
                          disabled={!selectedDocumentType || uploadMutation.isLoading}
                        />
                        <div className={`px-4 py-2 rounded-lg flex items-center ${
                          !selectedDocumentType || uploadMutation.isLoading
                            ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                            : 'bg-primary-600 text-white hover:bg-primary-700'
                        }`}>
                          <Upload className="h-5 w-5 mr-2" />
                          {uploadMutation.isLoading ? 'Uploading...' : 'Upload'}
                        </div>
                      </label>
                    </div>
                    
                    {uploadProgress > 0 && uploadProgress < 100 && (
                      <div className="mt-2">
                        <div className="text-sm text-gray-600 mb-1">Uploading: {uploadProgress}%</div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
                            style={{ width: `${uploadProgress}%` }}
                          ></div>
                        </div>
                      </div>
                    )}
                    
                    {uploadMutation.isError && (
                      <div className="mt-2 flex items-center text-red-600">
                        <AlertCircle className="h-4 w-4 mr-1" />
                        <span className="text-sm">Upload failed. Please try again.</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Verification Benefits */}
      <div className="mt-8 pt-8 border-t border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Benefits of Verification
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-blue-50 p-4 rounded-lg">
            <Shield className="h-8 w-8 text-blue-600 mb-2" />
            <h4 className="font-medium text-gray-900">Trust Badge</h4>
            <p className="text-sm text-gray-600 mt-1">
              Display verified badge on your profile
            </p>
          </div>
          
          <div className="bg-green-50 p-4 rounded-lg">
            <UserCheck className="h-8 w-8 text-green-600 mb-2" />
            <h4 className="font-medium text-gray-900">Higher Ranking</h4>
            <p className="text-sm text-gray-600 mt-1">
              Appear higher in search results
            </p>
          </div>
          
          <div className="bg-purple-50 p-4 rounded-lg">
            <Building className="h-8 w-8 text-purple-600 mb-2" />
            <h4 className="font-medium text-gray-900">More Clients</h4>
            <p className="text-sm text-gray-600 mt-1">
              Attract more clients with verified status
            </p>
          </div>
        </div>
      </div>

      {/* Verification Tips */}
      <div className="mt-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex">
          <AlertTriangle className="h-5 w-5 text-yellow-600 mr-3 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="font-medium text-gray-900">Verification Tips</h4>
            <ul className="mt-2 space-y-1 text-sm text-gray-600">
              <li>• Ensure all documents are clear and readable</li>
              <li>• Upload high-quality images without glare</li>
              <li>• Make sure documents are not expired</li>
              <li>• Include all pages for multi-page documents</li>
              <li>• Verification typically takes 2-3 business days</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AgentVerification;