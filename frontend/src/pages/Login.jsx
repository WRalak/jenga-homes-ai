import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Mail, Lock, Eye, EyeOff, AlertCircle, Globe } from 'lucide-react';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { login, user } = useAuth();
  const { t, toggleLanguage } = useLanguage();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (!formData.email || !formData.password) {
      setError('Please fill in all fields');
      setLoading(false);
      return;
    }

    try {
      const result = await login(formData.email, formData.password);
      if (result.success) {
        navigate('/dashboard', { replace: true });
      } else {
        setError(result.message || 'Login failed');
      }
    } catch {
      setError('Unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen mt-20 mb-20 flex items-center justify-center bg-[#EBE1D1] px-4">
      <div className="w-full max-w-md space-y-8">

        {/* Language */}
        <div className="flex justify-end">
          <button
            onClick={toggleLanguage}
            className="flex items-center text-[#41644A] hover:opacity-80"
          >
            <Globe className="w-5 h-5 mr-2" />
            {t('language') === 'en' ? 'Swahili' : 'English'}
          </button>
        </div>

        {/* Header */}
        <div className="text-center">
          <div className="mx-auto w-12 h-12 flex items-center justify-center rounded-full bg-[#41644A]/10">
            <Lock className="w-6 h-6 text-[#41644A]" />
          </div>
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            Welcome Back
          </h2>
          <p className="mt-2 text-sm text-gray-700">
            Sign in to your Jenga Homes account
          </p>
        </div>

        {/* Error */}
        {error && (
          <div className="flex gap-2 bg-red-50 border border-red-200 p-3 rounded-lg">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <p className="text-sm text-red-700">{error}</p>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">

          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full pl-10 pr-3 py-3 rounded-lg border border-gray-300
                  focus:ring-2 focus:ring-[#41644A] focus:border-[#41644A] outline-none"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-gray-800 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={formData.password}
                onChange={handleChange}
                className="w-full pl-10 pr-10 py-3 rounded-lg border border-gray-300
                  focus:ring-2 focus:ring-[#41644A] focus:border-[#41644A] outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>
          </div>

          {/* Remember */}
          <div className="flex justify-between items-center">
            <label className="flex items-center gap-2 text-sm text-gray-800">
              <input
                type="checkbox"
                name="rememberMe"
                checked={formData.rememberMe}
                onChange={handleChange}
                className="rounded border-gray-300 text-[#41644A] focus:ring-[#41644A]"
              />
              Remember me
            </label>

            <button
              type="button"
              className="text-sm text-[#41644A] hover:opacity-80"
            >
              Forgot password?
            </button>
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg text-white font-semibold
              bg-[#41644A] hover:bg-[#35533F]
              focus:ring-2 focus:ring-[#41644A] focus:ring-offset-2
              disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>

          {/* Register */}
          <p className="text-center text-sm text-gray-700">
            Don’t have an account?{' '}
            <Link
              to="/register"
              className="text-[#41644A] font-medium hover:opacity-80"
            >
              Sign up now
            </Link>
          </p>

        </form>
      </div>
    </div>
  );
};

export default Login;
