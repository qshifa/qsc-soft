import React, { useState, useEffect } from 'react';
import { useAppContext } from '../context/useAppContext';
import { api } from '../lib/api';
import { ToastType } from './Toast'; // Assuming ToastType is defined here or similar
import { TranslationKeys, translations } from '../lib/translations'; // Import TranslationKeys and translations

// This is a dummy comment to trigger re-evaluation
interface PatientProfileFormProps {
  onProfileCreated: (patientData: any) => void;
  showToast: (message: string, type: ToastType) => void;
}

const PatientProfileForm: React.FC<PatientProfileFormProps> = ({ onProfileCreated, showToast }) => {
  const { t, state } = useAppContext();
  const typedT: TranslationKeys = t; // Explicitly type 't'
  const [formData, setFormData] = useState<{
    name: string;
    mobile: string;
    email: string;
    address: string;
    dob: string;
    gender: string;
    passport_number: string;
    country: string;
    emergency_contact: string;
    has_previous_ruqyah: boolean;
    previous_experience: string;
    profile_picture_url: string;
    age: number;
  }>({
    name: '',
    mobile: '',
    email: state.currentUser?.email || '', // Pre-fill email if available from user context
    address: '',
    dob: '',
    gender: '',
    passport_number: '',
    country: '',
    emergency_contact: '',
    has_previous_ruqyah: false,
    previous_experience: '',
    profile_picture_url: '', // This might be handled by a separate upload component later
    age: 0, // Will be calculated from DOB or set to a default
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (formData.dob) {
      const birthDate = new Date(formData.dob);
      const today = new Date();
      let age = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      setFormData((prev) => ({ ...prev, age }));
    }
  }, [formData.dob]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/patients', formData);
      if (response.patient) {
        showToast(t.profile_creation_success || 'Patient profile created successfully!', 'success');
        onProfileCreated(response.patient);
      } else {
        setError(response.message || t.profile_creation_failed || 'Failed to create profile.');
        showToast(response.message || t.profile_creation_failed || 'Failed to create profile.', 'error');
      }
    } catch (err: any) {
      console.error('Profile creation error:', err);
      setError(err.response?.data?.message || t.profile_creation_error || 'Error creating patient profile.');
      showToast(err.response?.data?.message || t.profile_creation_error || 'Error creating patient profile.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-slate-900 p-4">
      <div className="bg-white dark:bg-slate-800 p-8 rounded-lg shadow-lg w-full max-w-2xl">
        <h2 className="text-3xl font-bold text-center text-primary-600 dark:text-primary-400 mb-6">
          {t.complete_patient_profile || 'Complete Your Patient Profile'}
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {t.name || 'Full Name'}
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
                required
              />
            </div>
            <div>
              <label htmlFor="mobile" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {t.mobile || 'Mobile Number'}
              </label>
              <input
                type="text"
                id="mobile"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
                required
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {t.email_label || 'Email'}
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
                disabled // Email is pre-filled and usually not editable here
              />
            </div>
            <div>
              <label htmlFor="dob" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {t.dob_label || 'Date of Birth'}
              </label>
              <input
                type="date"
                id="dob"
                name="dob"
                value={formData.dob}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
                required
              />
            </div>
            <div>
              <label htmlFor="gender" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {t.gender || 'Gender'}
              </label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
                required
              >
                <option value="">{t.select_gender || 'Select Gender'}</option>
                <option value="Male">{t.gender_male || 'Male'}</option>
                <option value="Female">{t.gender_female || 'Female'}</option>
                <option value="Other">{t.gender_other || 'Other'}</option>
              </select>
            </div>
            <div>
              <label htmlFor="country" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {t.country || 'Country'}
              </label>
              <input
                type="text"
                id="country"
                name="country"
                value={formData.country}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
                required
              />
            </div>
            <div>
              <label htmlFor="address" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {t.address || 'Address'}
              </label>
              <input
                type="text"
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="passport_number" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {typedT.passport_number_label || 'Passport Number'}
              </label>
              <input
                type="text"
                id="passport_number"
                name="passport_number"
                value={formData.passport_number}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="emergency_contact" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                {t.emergencyContact || 'Emergency Contact'}
              </label>
              <input
                type="text"
                id="emergency_contact"
                name="emergency_contact"
                value={formData.emergency_contact}
                onChange={handleChange}
                className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
              />
            </div>
            <div className="col-span-full">
              <label htmlFor="has_previous_ruqyah" className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300">
                <input
                  type="checkbox"
                  id="has_previous_ruqyah"
                  name="has_previous_ruqyah"
                  checked={formData.has_previous_ruqyah}
                  onChange={handleChange}
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded dark:bg-slate-700 dark:border-slate-600"
                />
                <span className="ml-2">{typedT.has_previous_ruqyah_label || 'Has previous Ruqyah experience?'}</span>
              </label>
            </div>
            {formData.has_previous_ruqyah && (
              <div className="col-span-full">
              <label htmlFor="previous_experience" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  {t.previousExperience || 'Describe previous experience'}
                </label>
                <textarea
                  id="previous_experience"
                  name="previous_experience"
                  value={formData.previous_experience}
                  onChange={handleChange}
                  rows={3}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-slate-600 rounded-md shadow-sm focus:outline-none focus:ring-primary-500 focus:border-primary-500 dark:bg-slate-700 dark:text-white"
                ></textarea>
              </div>
            )}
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
            {typedT.submit_profile || 'Submit Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default PatientProfileForm;
