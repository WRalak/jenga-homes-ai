import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import PricingPlans from '../components/subscription/PricingPlans';
import PaymentForm from '../components/subscription/PaymentForm';
import SubscriptionStatus from '../components/subscription/SubscriptionStatus';
import { CreditCard, CheckCircle, Clock, AlertCircle } from 'lucide-react';

const Subscription = () => {
  const { user } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [paymentStep, setPaymentStep] = useState('plans'); // 'plans', 'payment', 'success'

  // Mock subscription data - in real app, fetch from API
  const userSubscription = user ? {
    plan: 'basic',
    status: 'active',
    endDate: '2024-12-31',
    autoRenew: true,
    features: ['5 Property Listings', 'Basic Analytics', 'Email Support']
  } : null;

  const handlePlanSelect = (plan) => {
    setSelectedPlan(plan);
    setPaymentStep('payment');
  };

  const handlePaymentComplete = () => {
    setPaymentStep('success');
  };

  const handleBackToPlans = () => {
    setSelectedPlan(null);
    setPaymentStep('plans');
  };

  if (paymentStep === 'payment' && selectedPlan) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-lg p-8">
            <div className="flex items-center mb-8">
              <button
                onClick={handleBackToPlans}
                className="text-primary-600 hover:text-primary-700 mr-4"
              >
                ← Back to Plans
              </button>
              <h1 className="text-2xl font-bold text-gray-900">
                Complete Your Subscription
              </h1>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Order Summary */}
              <div className="lg:col-span-2">
                <div className="bg-gray-50 rounded-lg p-6 mb-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">
                    Order Summary
                  </h2>
                  <div className="space-y-4">
                    <div className="flex justify-between">
                      <span className="text-gray-600">{selectedPlan.name} Plan</span>
                      <span className="font-medium">
                        KES {selectedPlan.price.monthly.toLocaleString()}/month
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Billing Cycle</span>
                      <span className="font-medium">Monthly</span>
                    </div>
                    <div className="border-t pt-4">
                      <div className="flex justify-between text-lg font-bold">
                        <span>Total Due Today</span>
                        <span>KES {selectedPlan.price.monthly.toLocaleString()}</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-2">
                        Next billing: 30 days from today
                      </p>
                    </div>
                  </div>
                </div>

                <PaymentForm
                  plan={selectedPlan}
                  onComplete={handlePaymentComplete}
                  onCancel={handleBackToPlans}
                />
              </div>

              {/* Features Included */}
              <div>
                <div className="bg-primary-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    What's Included
                  </h3>
                  <ul className="space-y-3">
                    {selectedPlan.features
                      .filter(f => f.included)
                      .map((feature, index) => (
                        <li key={index} className="flex items-center">
                          <CheckCircle className="h-5 w-5 text-green-500 mr-3" />
                          <span className="text-gray-700">{feature.name}</span>
                        </li>
                      ))}
                  </ul>
                </div>

                {/* Support Info */}
                <div className="mt-6 bg-gray-50 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Need Help?
                  </h3>
                  <p className="text-gray-600 mb-4">
                    Our support team is here to help you with any questions.
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center">
                      <Clock className="h-4 w-4 text-gray-500 mr-2" />
                      <span className="text-sm">24/7 Email Support</span>
                    </div>
                    <div className="flex items-center">
                      <CreditCard className="h-4 w-4 text-gray-500 mr-2" />
                      <span className="text-sm">Secure Payment</span>
                    </div>
                    <div className="flex items-center">
                      <AlertCircle className="h-4 w-4 text-gray-500 mr-2" />
                      <span className="text-sm">Cancel Anytime</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (paymentStep === 'success') {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Subscription Activated!
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              Thank you for subscribing to {selectedPlan?.name} Plan. 
              Your account has been upgraded and you can now access all premium features.
            </p>
            <div className="space-y-4">
              <a
                href="/dashboard"
                className="inline-block w-full sm:w-auto px-8 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition"
              >
                Go to Dashboard
              </a>
              <button
                onClick={handleBackToPlans}
                className="inline-block w-full sm:w-auto px-8 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition"
              >
                View Other Plans
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <h1 className="text-4xl font-bold mb-4">Upgrade Your Experience</h1>
          <p className="text-xl opacity-90">
            Unlock powerful features to grow your real estate business
          </p>
        </div>
      </div>

      {/* Current Subscription Status */}
      {userSubscription && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
          <SubscriptionStatus subscription={userSubscription} />
        </div>
      )}

      {/* Pricing Plans */}
      <PricingPlans onPlanSelect={handlePlanSelect} />

      {/* Testimonials */}
      <div className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-center mb-12">
            Trusted by Real Estate Professionals
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                quote: "Jenga Homes helped me double my property listings and increased my leads by 300% in just 3 months.",
                author: "Sarah M., Nairobi",
                role: "Real Estate Agent"
              },
              {
                quote: "The AI optimization feature is amazing! My properties get 5x more views now.",
                author: "John D., Kampala",
                role: "Property Manager"
              },
              {
                quote: "As a landlord, the verification system gives me peace of mind. Highly recommended!",
                author: "Fatima A., Dar es Salaam",
                role: "Property Owner"
              }
            ].map((testimonial, index) => (
              <div key={index} className="bg-gray-800 rounded-lg p-6">
                <p className="italic mb-6">"{testimonial.quote}"</p>
                <div>
                  <p className="font-semibold">{testimonial.author}</p>
                  <p className="text-gray-400 text-sm">{testimonial.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Subscription;