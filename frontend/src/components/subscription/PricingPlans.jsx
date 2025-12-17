import React, { useState } from 'react';
import { Check, X, Star, Zap, Crown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const PricingPlans = () => {
  const { user } = useAuth();
  const [selectedPlan, setSelectedPlan] = useState('professional');
  const [billingCycle, setBillingCycle] = useState('monthly');

  const plans = {
    basic: {
      name: 'Basic',
      icon: <Star className="h-8 w-8" />,
      description: 'For individual property owners',
      price: {
        monthly: 1999,
        quarterly: 4999,
        yearly: 15999
      },
      features: [
        { name: '5 Property Listings', included: true },
        { name: 'Basic Analytics', included: true },
        { name: 'Email Support', included: true },
        { name: 'Property Verification', included: true },
        { name: 'Featured Listings', included: false },
        { name: 'AI Optimization', included: false },
        { name: 'Priority Support', included: false },
        { name: 'Custom Domain', included: false }
      ],
      popular: false
    },
    professional: {
      name: 'Professional',
      icon: <Zap className="h-8 w-8" />,
      description: 'For real estate agents',
      price: {
        monthly: 4999,
        quarterly: 12999,
        yearly: 42999
      },
      features: [
        { name: '25 Property Listings', included: true },
        { name: 'Advanced Analytics', included: true },
        { name: 'Email & Phone Support', included: true },
        { name: 'Property Verification', included: true },
        { name: '5 Featured Listings', included: true },
        { name: 'AI Optimization', included: true },
        { name: 'Priority Support', included: false },
        { name: 'Custom Domain', included: false }
      ],
      popular: true
    },
    enterprise: {
      name: 'Enterprise',
      icon: <Crown className="h-8 w-8" />,
      description: 'For agencies and large portfolios',
      price: {
        monthly: 9999,
        quarterly: 25999,
        yearly: 89999
      },
      features: [
        { name: 'Unlimited Listings', included: true },
        { name: 'Full Analytics Suite', included: true },
        { name: '24/7 Priority Support', included: true },
        { name: 'Property Verification', included: true },
        { name: 'Unlimited Featured', included: true },
        { name: 'AI Optimization', included: true },
        { name: 'Dedicated Account Manager', included: true },
        { name: 'Custom Domain & Branding', included: true }
      ],
      popular: false
    }
  };

  const calculateSavings = (plan) => {
    const monthly = plans[plan].price.monthly * 12;
    const yearly = plans[plan].price.yearly;
    return Math.round(((monthly - yearly) / monthly) * 100);
  };

  const handleSubscribe = async (plan) => {
    if (!user) {
      // Redirect to login
      window.location.href = '/login?redirect=/subscription';
      return;
    }

    try {
      // In a real app, this would call your payment API
      console.log(`Subscribing to ${plan} plan (${billingCycle})`);
      
      // For demo purposes, show success message
      alert(`You've selected the ${plans[plan].name} plan!`);
    } catch (error) {
      console.error('Subscription error:', error);
    }
  };

  return (
    <div className="py-12 bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Perfect Plan
          </h1>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Start with a 14-day free trial. No credit card required.
            Upgrade, downgrade, or cancel anytime.
          </p>
        </div>

        {/* Billing Toggle */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex rounded-lg border border-gray-300 p-1">
            {['monthly', 'quarterly', 'yearly'].map((cycle) => (
              <button
                key={cycle}
                onClick={() => setBillingCycle(cycle)}
                className={`px-6 py-2 rounded-md font-medium transition ${
                  billingCycle === cycle
                    ? 'bg-primary-600 text-white'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {cycle.charAt(0).toUpperCase() + cycle.slice(1)}
                {cycle === 'yearly' && (
                  <span className="ml-2 px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                    Save {calculateSavings(selectedPlan)}%
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Plans Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {Object.entries(plans).map(([key, plan]) => (
            <div
              key={key}
              className={`bg-white rounded-2xl shadow-lg overflow-hidden ${
                plan.popular ? 'ring-2 ring-primary-500 transform scale-105' : ''
              }`}
            >
              {/* Popular Badge */}
              {plan.popular && (
                <div className="bg-primary-600 text-white text-center py-2 text-sm font-medium">
                  MOST POPULAR
                </div>
              )}

              {/* Plan Header */}
              <div className="p-8">
                <div className="flex items-center justify-between mb-4">
                  <div className="text-primary-600">{plan.icon}</div>
                  {plan.popular && (
                    <span className="px-3 py-1 bg-primary-100 text-primary-800 text-sm font-medium rounded-full">
                      Recommended
                    </span>
                  )}
                </div>
                
                <h3 className="text-2xl font-bold text-gray-900 mb-2">
                  {plan.name}
                </h3>
                <p className="text-gray-600 mb-6">{plan.description}</p>

                {/* Price */}
                <div className="mb-6">
                  <div className="flex items-baseline">
                    <span className="text-4xl font-bold text-gray-900">
                      KES {plan.price[billingCycle].toLocaleString()}
                    </span>
                    <span className="ml-2 text-gray-600">
                      /{billingCycle === 'yearly' ? 'year' : billingCycle}
                    </span>
                  </div>
                  {billingCycle === 'yearly' && (
                    <p className="text-sm text-green-600 mt-1">
                      Save {calculateSavings(key)}% compared to monthly
                    </p>
                  )}
                </div>

                {/* Features List */}
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, index) => (
                    <li key={index} className="flex items-center">
                      {feature.included ? (
                        <Check className="h-5 w-5 text-green-500 mr-3" />
                      ) : (
                        <X className="h-5 w-5 text-gray-300 mr-3" />
                      )}
                      <span className={feature.included ? 'text-gray-900' : 'text-gray-400'}>
                        {feature.name}
                      </span>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <button
                  onClick={() => {
                    setSelectedPlan(key);
                    handleSubscribe(key);
                  }}
                  className={`w-full py-3 px-4 rounded-lg font-medium transition ${
                    plan.popular
                      ? 'bg-primary-600 text-white hover:bg-primary-700'
                      : 'border border-primary-600 text-primary-600 hover:bg-primary-50'
                  }`}
                >
                  {user ? 'Subscribe Now' : 'Get Started'}
                </button>

                {/* Free Trial */}
                {key === 'basic' && (
                  <p className="text-center text-sm text-gray-500 mt-4">
                    14-day free trial included
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mt-16 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
            Frequently Asked Questions
          </h2>
          <div className="space-y-6">
            {[
              {
                q: 'Can I change my plan later?',
                a: 'Yes, you can upgrade or downgrade your plan at any time. Changes take effect immediately.'
              },
              {
                q: 'What payment methods do you accept?',
                a: 'We accept M-Pesa for Kenyan customers, Airtel Money for Uganda and Tanzania, and credit/debit cards via Stripe.'
              },
              {
                q: 'Is there a contract or long-term commitment?',
                a: 'No, all plans are month-to-month with no long-term contracts. You can cancel anytime.'
              },
              {
                q: 'Do you offer discounts for annual payments?',
                a: 'Yes! Pay annually and save up to 30% compared to monthly payments.'
              }
            ].map((faq, index) => (
              <div key={index} className="bg-white p-6 rounded-lg shadow">
                <h3 className="font-semibold text-gray-900 mb-2">{faq.q}</h3>
                <p className="text-gray-600">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PricingPlans;