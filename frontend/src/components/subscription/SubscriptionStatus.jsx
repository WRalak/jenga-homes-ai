import React, { useState } from 'react';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Calendar,
  CreditCard,
  RefreshCw,
  Download,
  Settings
} from 'lucide-react';

const SubscriptionStatus = ({ subscription }) => {
  const [cancelling, setCancelling] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const getStatusConfig = (status) => {
    switch (status) {
      case 'active':
        return {
          color: 'bg-green-100 text-green-800',
          icon: <CheckCircle className="h-5 w-5" />,
          label: 'Active'
        };
      case 'pending':
        return {
          color: 'bg-yellow-100 text-yellow-800',
          icon: <Clock className="h-5 w-5" />,
          label: 'Pending'
        };
      case 'expired':
        return {
          color: 'bg-red-100 text-red-800',
          icon: <AlertCircle className="h-5 w-5" />,
          label: 'Expired'
        };
      case 'cancelled':
        return {
          color: 'bg-gray-100 text-gray-800',
          icon: <AlertCircle className="h-5 w-5" />,
          label: 'Cancelled'
        };
      default:
        return {
          color: 'bg-gray-100 text-gray-800',
          icon: <Clock className="h-5 w-5" />,
          label: status
        };
    }
  };

  const getPlanConfig = (plan) => {
    switch (plan) {
      case 'basic':
        return {
          color: 'text-blue-600',
          name: 'Basic Plan',
          features: ['5 Property Listings', 'Basic Analytics', 'Email Support']
        };
      case 'professional':
        return {
          color: 'text-purple-600',
          name: 'Professional Plan',
          features: ['25 Property Listings', 'Advanced Analytics', 'Priority Support']
        };
      case 'enterprise':
        return {
          color: 'text-yellow-600',
          name: 'Enterprise Plan',
          features: ['Unlimited Listings', 'Full Analytics', '24/7 Support']
        };
      default:
        return {
          color: 'text-gray-600',
          name: plan,
          features: []
        };
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const calculateDaysRemaining = (endDate) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = end - now;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleCancelSubscription = async () => {
    setCancelling(true);
    try {
      // In real app, call API to cancel subscription
      // await axios.post('/api/subscriptions/cancel', { subscriptionId: subscription._id });
      await new Promise(resolve => setTimeout(resolve, 1000)); // Simulate API call
      setShowCancelConfirm(false);
      alert('Subscription cancelled successfully');
    } catch (error) {
      console.error('Failed to cancel subscription:', error);
      alert('Failed to cancel subscription. Please try again.');
    } finally {
      setCancelling(false);
    }
  };

  const handleRenewSubscription = async () => {
    try {
      // In real app, redirect to payment page or call renew API
      alert('Redirecting to payment page...');
    } catch (error) {
      console.error('Failed to renew subscription:', error);
    }
  };

  const handleDownloadInvoice = async () => {
    try {
      // In real app, download invoice PDF
      alert('Downloading invoice...');
    } catch (error) {
      console.error('Failed to download invoice:', error);
    }
  };

  const statusConfig = getStatusConfig(subscription.status);
  const planConfig = getPlanConfig(subscription.plan);
  const daysRemaining = calculateDaysRemaining(subscription.endDate);

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
        <div>
          <div className="flex items-center mb-2">
            <span className={`text-2xl font-bold ${planConfig.color}`}>
              {planConfig.name}
            </span>
            <span className={`ml-3 px-3 py-1 text-xs font-medium rounded-full ${statusConfig.color} flex items-center`}>
              {statusConfig.icon}
              <span className="ml-1">{statusConfig.label}</span>
            </span>
          </div>
          <p className="text-gray-600">
            Next billing: {formatDate(subscription.endDate)}
            {daysRemaining > 0 && (
              <span className="ml-2 text-sm text-gray-500">
                ({daysRemaining} days remaining)
              </span>
            )}
          </p>
        </div>

        <div className="mt-4 md:mt-0 flex space-x-3">
          <button
            onClick={handleDownloadInvoice}
            className="flex items-center px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
          >
            <Download className="h-4 w-4 mr-2" />
            Invoice
          </button>
          <button
            onClick={() => alert('Redirecting to subscription settings...')}
            className="flex items-center px-4 py-2 border border-primary-600 text-primary-600 rounded-lg hover:bg-primary-50 transition"
          >
            <Settings className="h-4 w-4 mr-2" />
            Manage
          </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center mb-2">
            <CreditCard className="h-5 w-5 text-gray-500 mr-2" />
            <span className="text-sm font-medium text-gray-700">Billing Cycle</span>
          </div>
          <p className="text-lg font-semibold text-gray-900 capitalize">
            {subscription.interval}
          </p>
          <p className="text-sm text-gray-600">
            {subscription.autoRenew ? 'Auto-renew enabled' : 'Auto-renew disabled'}
          </p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center mb-2">
            <Calendar className="h-5 w-5 text-gray-500 mr-2" />
            <span className="text-sm font-medium text-gray-700">Start Date</span>
          </div>
          <p className="text-lg font-semibold text-gray-900">
            {formatDate(subscription.startDate)}
          </p>
          <p className="text-sm text-gray-600">
            {daysRemaining > 0 ? `${daysRemaining} days left` : 'Expired'}
          </p>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center mb-2">
            <CheckCircle className="h-5 w-5 text-gray-500 mr-2" />
            <span className="text-sm font-medium text-gray-700">Payment Method</span>
          </div>
          <p className="text-lg font-semibold text-gray-900 capitalize">
            {subscription.paymentMethod?.replace('-', ' ') || 'Not set'}
          </p>
          <p className="text-sm text-gray-600">
            {subscription.paymentStatus === 'completed' ? 'Last payment successful' : 'Payment pending'}
          </p>
        </div>
      </div>

      {/* Features List */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">Plan Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {planConfig.features.map((feature, index) => (
            <div key={index} className="flex items-center">
              <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
              <span className="text-gray-700">{feature}</span>
            </div>
          ))}
          {subscription.features?.map((feature, index) => (
            <div key={index} className="flex items-center">
              <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
              <span className="text-gray-700">{feature.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="border-t pt-6">
        {subscription.status === 'active' ? (
          <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
            {daysRemaining <= 7 && (
              <button
                onClick={handleRenewSubscription}
                className="flex-1 flex items-center justify-center px-6 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-medium"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Renew Now
              </button>
            )}
            <button
              onClick={() => setShowCancelConfirm(true)}
              className="flex-1 px-6 py-3 border border-red-600 text-red-600 rounded-lg hover:bg-red-50 transition font-medium"
              disabled={cancelling}
            >
              {cancelling ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-red-600 mr-2"></div>
                  Cancelling...
                </div>
              ) : (
                'Cancel Subscription'
              )}
            </button>
          </div>
        ) : subscription.status === 'expired' || subscription.status === 'cancelled' ? (
          <button
            onClick={() => alert('Redirecting to upgrade page...')}
            className="w-full py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-medium"
          >
            Upgrade to Reactivate
          </button>
        ) : (
          <button
            onClick={() => alert('Redirecting to payment page...')}
            className="w-full py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-medium"
          >
            Complete Payment
          </button>
        )}
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Cancel Subscription?
            </h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to cancel your subscription? 
              You will lose access to premium features immediately.
              Any unused time will not be refunded.
            </p>
            <div className="flex space-x-4">
              <button
                onClick={() => setShowCancelConfirm(false)}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Keep Subscription
              </button>
              <button
                onClick={handleCancelSubscription}
                disabled={cancelling}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50"
              >
                {cancelling ? 'Cancelling...' : 'Cancel Anyway'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SubscriptionStatus;