import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../lib/api';
import { UserRole } from '../types.ts';
import { ToastType } from '../components/Toast';
import { useAppContext } from '../context/useAppContext'; // Import useAppContext for 't'
import { useAuth } from '../context/AuthContext'; // Import useAuth
import { TranslationKeys } from '../lib/translations';

interface RegistrationProps {
  showToast: (message: string, type: ToastType) => void;
}

const Registration: React.FC<RegistrationProps> = ({ showToast }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { t } = useAppContext(); // Get 't' from useAppContext
  const { login } = useAuth(); // Get 'login' from useAuth
  const typedT: TranslationKeys = t;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const response = await api.post('/auth/register', {
        name,
        email,
        password,
        role: UserRole.PATIENT,
      });
      
      console.log('Registration API response:', response);

      if (response && response.token && response.user) {
        login(response.token, response.user);
        showToast(typedT.registrationSuccess || 'Registration successful!', 'success');
        navigate('/patient-dashboard'); // Navigate to patient dashboard after successful user registration
      } else {
        console.error('Registration successful but missing token/user in response:', response);
        showToast(typedT.registrationFailed || 'Registration successful but could not log in automatically. Please try logging in.', 'error');
        navigate('/login');
      }
    } catch (error: any) {
      console.error('Registration error:', error);
      if (error.response && error.response.data && error.response.data.message) {
        showToast(error.response.data.message, 'error');
      } else {
        showToast(typedT.registrationFailed || 'Registration failed. Please try again.', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-slate-900 p-4">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-lg shadow-lg w-full max-w-md">
        <h2 className="text-3xl font-bold text-center text-primary-600 dark:text-primary-400 mb-6">{typedT.registerAsPatient || 'Register as a Patient'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">{typedT.name || 'Name'}</label>
            <input
              type="text"
              id="name"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">{typedT.email_label || 'Email'}</label>
            <input
              type="email"
              id="email"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">{typedT.password_label || 'Password'}</label>
            <input
              type="password"
              id="password"
              className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {/* Role dropdown has been removed. New users will be registered as PATIENT by default. */}
          <button
            type="submit"
            className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 dark:bg-primary-500 dark:hover:bg-primary-600"
            disabled={loading}
          >
            {loading ? (typedT.registering || 'Registering...') : (typedT.register || 'Register')}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-gray-600 dark:text-gray-400">
          {typedT.alreadyHaveAccount || 'Already have an account?'}{' '}
          <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500 dark:text-primary-400 dark:hover:text-primary-300">
            {typedT.loginHere || 'Login here'}
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Registration;
