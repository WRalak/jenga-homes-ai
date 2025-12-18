import React, { useState } from 'react';
import { CreditCard, Smartphone, Banknote, Lock, CheckCircle } from 'lucide-react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';

const PaymentForm = ({ plan, onComplete, onCancel }) => {
  const [paymentMethod, setPaymentMethod] = useState('stripe');
  const [loading, setLoading] = useState(false);
  const [mpesaLoading, setMpesaLoading] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState('');
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [bankDetails, setBankDetails] = useState(null);

  const stripe = useStripe();
  const elements = useElements();

  const paymentMethods = [
    {
      id: 'mpesa',
      name: 'M-Pesa',
      icon: <Smartphone className="h-6 w-6" />,
      description: 'Mobile money payment',
      available: true
    },
    {
      id: 'stripe',
      name: 'Credit/Debit Card',
      icon: <CreditCard className="h-6 w-6" />,
      description: 'Secure card payment',
      available: true
    },
    {
      id: 'bank-transfer',
      name: 'Bank Transfer',
      icon: <Banknote className="h-6 w-6" />,
      description: 'Direct bank transfer',
      available: true
    }
  ];

  const handleMpesaPayment = async () => {
    if (!phoneNumber) {
      alert('Please enter your phone number');
      return;
    }

    setMpesaLoading(true);
    try {
      // Simulate M-Pesa payment
      await new Promise(resolve => setTimeout(resolve, 2000));
      setPaymentSuccess(true);
      setTimeout(() => onComplete(), 2000);
    } catch (error) {
      console.error('M-Pesa payment failed:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setMpesaLoading(false);
    }
  };

  const handleCardPayment = async () => {
    if (!stripe || !elements) return;
    setLoading(true);

    try {
      const cardElement = elements.getElement(CardElement);
      const { error } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
      });

      if (error) {
        alert(error.message);
        setLoading(false);
        return;
      }

      await new Promise(resolve => setTimeout(resolve, 2000));
      setPaymentSuccess(true);
      setTimeout(() => onComplete(), 2000);
    } catch (error) {
      console.error('Card payment failed:', error);
      alert('Payment failed. Please try again.');
      setLoading(false);
    }
  };

  const handleBankTransfer = () => {
    const details = {
      bankName: 'Equity Bank Kenya',
      accountName: 'Jenga Homes Ltd',
      accountNumber: '1234567890',
      branch: 'Nairobi Central',
      swiftCode: 'EQBLKENA',
      reference: `SUB-${Date.now()}`,
      amount: `KES ${plan.price.monthly.toLocaleString()}`,
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString()
    };
    
    setBankDetails(details);
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
      .then(() => alert('Copied to clipboard!'))
      .catch(err => console.error('Copy failed:', err));
  };

  if (paymentSuccess) {
    return (
      <div className="text-center py-8">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-6">
          <CheckCircle className="h-8 w-8 text-green-600" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 mb-2">Payment Successful!</h3>
        <p className="text-gray-600 mb-6">
          Your {plan.name} plan has been activated. Redirecting...
        </p>
      </div>
    );
  }

  if (bankDetails) {
    return (
      <div className="space-y-6">
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-yellow-800 mb-2">
            Bank Transfer Instructions
          </h3>
          <p className="text-yellow-700 mb-4">
            Please complete the bank transfer within 24 hours to activate your subscription.
          </p>
        </div>

        <div className="bg-gray-50 rounded-lg p-6">
          <div className="space-y-4">
            {Object.entries(bankDetails).map(([key, value]) => (
              <div key={key} className="flex justify-between items-center">
                <span className="text-gray-600 capitalize">
                  {key.replace(/([A-Z])/g, ' $1').trim()}:
                </span>
                <div className="flex items-center">
                  <span className="font-medium">{value}</span>
                  <button
                    onClick={() => copyToClipboard(value)}
                    className="ml-2 text-primary-600 hover:text-primary-700"
                  >
                    Copy
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex space-x-4">
          <button
            onClick={() => setBankDetails(null)}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
          >
            Back
          </button>
          <button
            onClick={() => {
              alert('Bank transfer details copied. Please complete the transfer.');
              onComplete();
            }}
            className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            <Banknote className="inline mr-2 h-5 w-5" />
            I've Completed Transfer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Select Payment Method
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {paymentMethods.map((method) => (
            <button
              key={method.id}
              type="button"
              onClick={() => setPaymentMethod(method.id)}
              disabled={!method.available}
              className={`p-4 border rounded-lg text-left transition ${
                paymentMethod === method.id
                  ? 'border-primary-500 bg-primary-50 ring-2 ring-primary-200'
                  : 'border-gray-300 hover:border-primary-300'
              } ${!method.available ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              <div className="flex items-center mb-2">
                <div className="text-primary-600 mr-3">{method.icon}</div>
                <span className="font-medium">{method.name}</span>
              </div>
              <p className="text-sm text-gray-600">{method.description}</p>
            </button>
          ))}
        </div>
      </div>

      {/* Payment details sections omitted for brevity, same as your previous code */}
    </div>
  );
};

export default PaymentForm;
