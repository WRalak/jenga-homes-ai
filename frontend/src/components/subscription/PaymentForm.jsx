import React, { useState } from 'react';
import { CreditCard, Smartphone, Bank, Lock, CheckCircle } from 'lucide-react';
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
      icon: <Bank className="h-6 w-6" />,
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
      
      // In real implementation, call your backend API
      // const response = await axios.post('/api/subscriptions/mpesa-payment', {
      //   phone: phoneNumber,
      //   amount: plan.price.monthly,
      //   plan: plan.name
      // });
      
      setPaymentSuccess(true);
      setTimeout(() => {
        onComplete();
      }, 2000);
    } catch (error) {
      console.error('M-Pesa payment failed:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setMpesaLoading(false);
    }
  };

  const handleCardPayment = async () => {
    if (!stripe || !elements) {
      return;
    }

    setLoading(true);

    try {
      // Get card details
      const cardElement = elements.getElement(CardElement);

      // Create payment method
      const { error, paymentMethod } = await stripe.createPaymentMethod({
        type: 'card',
        card: cardElement,
      });

      if (error) {
        console.error('Payment method error:', error);
        alert(error.message);
        setLoading(false);
        return;
      }

      // Simulate payment processing
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setPaymentSuccess(true);
      setTimeout(() => {
        onComplete();
      }, 2000);
    } catch (error) {
      console.error('Card payment failed:', error);
      alert('Payment failed. Please try again.');
      setLoading(false);
    }
  };

  const handleBankTransfer = () => {
    // Generate bank details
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
        <div className="animate-pulse">
          <div className="h-2 bg-primary-200 rounded w-1/2 mx-auto"></div>
        </div>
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
            I've Completed Transfer
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Payment Method Selection */}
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

      {/* Payment Details */}
      <div className="border-t pt-6">
        {paymentMethod === 'mpesa' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                M-Pesa Phone Number
              </label>
              <div className="flex">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-gray-300 bg-gray-50 text-gray-500">
                  +254
                </span>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, '').slice(0, 9))}
                  placeholder="7XX XXX XXX"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-r-md focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                />
              </div>
              <p className="mt-1 text-sm text-gray-500">
                Enter your Safaricom number (without +254)
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-800 mb-2">How it works:</h4>
              <ol className="text-sm text-blue-700 list-decimal list-inside space-y-1">
                <li>Enter your M-Pesa registered phone number</li>
                <li>Click "Pay with M-Pesa"</li>
                <li>Check your phone for an M-Pesa prompt</li>
                <li>Enter your M-Pesa PIN to complete payment</li>
              </ol>
            </div>

            <button
              onClick={handleMpesaPayment}
              disabled={mpesaLoading || !phoneNumber}
              className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {mpesaLoading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Processing...
                </div>
              ) : (
                <>
                  <Smartphone className="inline mr-2 h-5 w-5" />
                  Pay with M-Pesa
                </>
              )}
            </button>
          </div>
        )}

        {paymentMethod === 'stripe' && (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Card Details
              </label>
              <div className="p-4 border border-gray-300 rounded-lg bg-white">
                <CardElement
                  options={{
                    style: {
                      base: {
                        fontSize: '16px',
                        color: '#424770',
                        '::placeholder': {
                          color: '#aab7c4',
                        },
                      },
                      invalid: {
                        color: '#9e2146',
                      },
                    },
                  }}
                />
              </div>
              <p className="mt-2 text-sm text-gray-500 flex items-center">
                <Lock className="h-3 w-3 mr-1" />
                Your payment is secured with 256-bit SSL encryption
              </p>
            </div>

            <div className="flex items-center space-x-4">
              <img
                src="/visa.svg"
                alt="Visa"
                className="h-8 opacity-70"
              />
              <img
                src="/mastercard.svg"
                alt="Mastercard"
                className="h-8 opacity-70"
              />
              <img
                src="/amex.svg"
                alt="American Express"
                className="h-8 opacity-70"
              />
            </div>

            <button
              onClick={handleCardPayment}
              disabled={loading || !stripe}
              className="w-full py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Processing...
                </div>
              ) : (
                <>
                  <CreditCard className="inline mr-2 h-5 w-5" />
                  Pay KES {plan.price.monthly.toLocaleString()}
                </>
              )}
            </button>
          </div>
        )}

        {paymentMethod === 'bank-transfer' && (
          <div className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-800 mb-2">Bank Transfer</h4>
              <p className="text-sm text-blue-700">
                You will receive bank account details to complete the transfer.
                Your subscription will be activated once we receive the payment.
              </p>
            </div>

            <button
              onClick={handleBankTransfer}
              className="w-full py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-900 transition font-medium"
            >
              <Bank className="inline mr-2 h-5 w-5" />
              Get Bank Details
            </button>
          </div>
        )}
      </div>

      {/* Security Notice */}
      <div className="border-t pt-6">
        <div className="flex items-start">
          <Lock className="h-5 w-5 text-gray-400 mr-3 mt-0.5" />
          <div>
            <h4 className="text-sm font-medium text-gray-900">Secure Payment</h4>
            <p className="text-sm text-gray-600 mt-1">
              Your payment information is encrypted and secure. We don't store your
              card details on our servers.
            </p>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};

export default PaymentForm;