import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import {
  User,
  Mail,
  Lock,
  Phone,
  Globe,
  Eye,
  EyeOff,
  AlertCircle,
  CheckCircle,
  ChevronDown
} from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    country: 'Kenya',
    role: 'user',
    agreeToTerms: false,
  });

  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const { register } = useAuth();
  const { t, toggleLanguage } = useLanguage();
  const navigate = useNavigate();

  const countries = ['Kenya', 'Uganda', 'Tanzania', 'Rwanda', 'Burundi'];

  const roles = [
    { value: 'user', label: 'Regular User', description: 'Browse properties' },
    { value: 'agent', label: 'Agent', description: 'List properties' },
    { value: 'landlord', label: 'Landlord', description: 'Own properties' },
  ];

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === 'password') calculateStrength(value);
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setError('');
  };

  const calculateStrength = (pwd) => {
    let s = 0;
    if (pwd.length >= 8) s += 25;
    if (/[a-z]/.test(pwd)) s += 25;
    if (/[A-Z]/.test(pwd)) s += 25;
    if (/\d/.test(pwd)) s += 25;
    setPasswordStrength(s);
  };

  const validateStep = () => {
    if (step === 1 && (!formData.name || !formData.email)) {
      setError('Name and email are required');
      return false;
    }
    if (step === 2) {
      if (formData.password.length < 8) {
        setError('Password too short');
        return false;
      }
      if (formData.password !== formData.confirmPassword) {
        setError('Passwords do not match');
        return false;
      }
    }
    if (step === 3 && (!formData.phone || !formData.agreeToTerms)) {
      setError('Phone and agreement required');
      return false;
    }
    return true;
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validateStep()) return;

    setLoading(true);
    try {
      const res = await register(formData);
      if (res.success) {
        setSuccess('Account created successfully');
        setTimeout(() => navigate('/login'), 2500);
      } else {
        setError(res.message || 'Registration failed');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#EBE1D1] flex items-center justify-center px-4 py-12 mt-20 mb-20">
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg p-8 space-y-6">

        {/* Language */}
        <div className="flex justify-end">
          <button onClick={toggleLanguage} className="text-[#41644A] flex items-center text-sm">
            <Globe className="w-4 h-4 mr-1" />
            {t('language') === 'en' ? 'Swahili' : 'English'}
          </button>
        </div>

        {/* Header */}
        <div className="text-center">
          <div className="mx-auto w-12 h-12 flex items-center justify-center rounded-full bg-[#41644A]/10 mb-4">
            <User className="text-[#41644A]" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Create Account</h2>
          <p className="text-gray-700 text-sm mt-1">Join Jenga Homes</p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="flex items-center gap-2 bg-red-50 border border-red-200 p-3 rounded-lg text-sm text-red-700">
            <AlertCircle className="text-red-600" />
            {error}
          </div>
        )}
        {success && (
          <div className="flex items-center gap-2 bg-green-50 border border-green-200 p-3 rounded-lg text-sm text-green-700">
            <CheckCircle className="text-green-600" />
            {success}
          </div>
        )}

        {/* Form */}
        <form onSubmit={submit} className="space-y-4">

          {/* Step 1 */}
          {step === 1 && (
            <div className="space-y-4">
              <input
                name="name"
                placeholder="Full Name"
                value={formData.name}
                onChange={handleChange}
                className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#41644A]"
              />
              <input
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#41644A]"
              />

              <div className="grid grid-cols-3 gap-3">
                {roles.map(r => (
                  <label
                    key={r.value}
                    className={`p-3 border rounded-lg cursor-pointer text-center ${
                      formData.role === r.value ? 'border-[#41644A] bg-[#41644A]/10' : 'border-gray-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="role"
                      value={r.value}
                      checked={formData.role === r.value}
                      onChange={handleChange}
                      className="hidden"
                    />
                    <p className="font-medium">{r.label}</p>
                    <p className="text-xs text-gray-500">{r.description}</p>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* Step 2 */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  placeholder="Password"
                  value={formData.password}
                  onChange={handleChange}
                  className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#41644A]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>

              <div className="relative">
                <input
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  placeholder="Confirm Password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#41644A]"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                >
                  {showConfirmPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>

              <div className="h-1.5 bg-gray-200 rounded">
                <div
                  className="h-1.5 bg-[#41644A] rounded"
                  style={{ width: `${passwordStrength}%` }}
                />
              </div>
            </div>
          )}

          {/* Step 3 */}
          {step === 3 && (
            <div className="space-y-4">
              <input
                name="phone"
                placeholder="Phone Number"
                value={formData.phone}
                onChange={handleChange}
                className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#41644A]"
              />

              <select
                name="country"
                value={formData.country}
                onChange={handleChange}
                className="w-full p-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-[#41644A]"
              >
                {countries.map(c => (
                  <option key={c}>{c}</option>
                ))}
              </select>

              <label className="flex gap-2 text-sm items-start">
                <input
                  type="checkbox"
                  name="agreeToTerms"
                  checked={formData.agreeToTerms}
                  onChange={handleChange}
                  className="mt-1"
                />
                I agree to the terms
              </label>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-4">
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className={`px-6 py-3 border rounded-lg ${step === 1 ? 'invisible' : ''}`}
            >
              Back
            </button>

            {step < 3 ? (
              <button
                type="button"
                onClick={() => validateStep() && setStep(step + 1)}
                className="px-6 py-3 bg-[#41644A] text-white rounded-lg hover:bg-[#35533F]"
              >
                Continue
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-[#41644A] text-white rounded-lg hover:bg-[#35533F]"
              >
                {loading ? 'Creating...' : 'Create Account'}
              </button>
            )}
          </div>
        </form>

        <p className="text-center text-sm mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-[#41644A] font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
