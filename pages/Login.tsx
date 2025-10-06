import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../lib/api';
import { UserRole } from '../types.ts';
import { ToastType } from '../components/Toast';
import { useAppContext } from '../context/useAppContext'; // Keep useAppContext for 't'
import { useAuth } from '../context/AuthContext'; // Import useAuth

interface LoginProps {
  showToast: (message: string, type: ToastType) => void;
}

// Helper function to determine the dashboard path based on user role
const getDashboardPath = (role: UserRole): string => {
  switch (role) {
    case UserRole.PATIENT:
      return '/patient-dashboard';
    case UserRole.ADMIN:
      return '/admin-dashboard';
    case UserRole.PRACTITIONER:
      return '/practitioner-dashboard';
    case UserRole.RECEPTIONIST:
    case UserRole.ASSISTANT:
      return '/reception-dashboard';
    case UserRole.ACCOUNTANT:
      return '/finance';
    default:
      return '/'; // Fallback to a default route if needed
  }
};

const Login: React.FC<LoginProps> = ({ showToast }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { t } = useAppContext(); // Get 't' from useAppContext
  const { login } = useAuth(); // Get 'login' from useAuth
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.token && response.user) { // Ensure both token and user are present
        console.log('Login successful. User data:', response.user); // Log user data
        login(response.token, response.user); // Store token and user info
        showToast('Login successful!', 'success'); // Add success toast

        if (response.user.role === UserRole.PATIENT && !response.user.patientId) {
          console.log('Redirecting to patient registration.'); // Log redirection
          navigate('/patient-registration'); // Redirect to profile completion if patient has no profile
        } else {
          const dashboardPath = getDashboardPath(response.user.role);
          console.log('Redirecting to dashboard:', dashboardPath, 'for role:', response.user.role); // Log redirection path and role
          navigate(dashboardPath); // Redirect to the role-specific dashboard
        }
      } else {
        setError(t.login_failed);
      }
    } catch (err: any) {
      console.error('Login error:', err); // Log error for debugging
      setError(err.response?.data?.message || t.login_error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-slate-900 p-4">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-3xl font-bold text-center text-primary-600 dark:text-primary-400 mb-6">
          {t.login_title}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              {t.email_label}
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
              placeholder={t.email_placeholder}
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
              {t.password_label}
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
              placeholder={t.password_placeholder}
              required
            />
          </div>
          {error && (
            <div className="bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300 px-4 py-3 rounded-lg mb-4 text-sm" role="alert">
              {error}
            </div>
          )}
          <button
            type="submit"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 dark:bg-primary-500 dark:hover:bg-primary-600"
            disabled={loading}
          >
            {loading ? (
              <svg className="animate-spin h-5 w-5 text-white mr-3" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : null}
            {t.login_button}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
          Don't have an account?{' '}
          <Link to="/register" className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
