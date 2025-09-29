import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { User, UserRole } from '../types';
import { IconSpinner } from './Icons';

interface UserEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (user: User) => void; // Modified to expect a full User object
  userToEdit?: User | null;
  onResetPassword?: (userId: string) => void;
}

const UserEditModal: React.FC<UserEditModalProps> = ({ isOpen, onClose, onSave, userToEdit, onResetPassword }) => {
    const isEditMode = !!userToEdit;
    
    const getInitialFormState = () => ({
        name: userToEdit?.name || '',
        email: userToEdit?.email || '',
        role: userToEdit?.role || UserRole.RECEPTIONIST,
        status: userToEdit?.status || ('Active' as 'Active' | 'Inactive'),
        password: '',
    });

    const [formData, setFormData] = useState(getInitialFormState);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setFormData(getInitialFormState());
        }
    }, [userToEdit, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value as any }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            let response;
            if (isEditMode && userToEdit) {
                // Update user
                const { password, ...userData } = formData; // Exclude password from update
                const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
                response = await axios.post(`${API_BASE_URL}/api/update_user.php`, {
                    id: userToEdit.id,
                    ...userData,
                });
                alert(response.data.message);
                onSave(response.data.user); // Assuming backend returns the updated user
            } else {
                // Create user
                const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';
                response = await axios.post(`${API_BASE_URL}/api/create_user.php`, formData);
                alert(response.data.message);
                onSave(response.data.user); // Assuming backend returns the created user
            }
            onClose();
        } catch (error: any) {
            console.error('API Error:', error);
            alert(`Error: ${error.response?.data?.message || error.message}`);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handlePasswordReset = () => {
        if (onResetPassword && userToEdit) {
            onResetPassword(userToEdit.id);
            onClose();
        }
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm" aria-modal="true" role="dialog">
            <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl p-6 w-full max-w-md mx-4 transform transition-all animate-fade-in-up">
                <div className="flex justify-between items-center pb-3 border-b dark:border-slate-700">
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{isEditMode ? 'ব্যবহারকারী সম্পাদনা করুন' : 'নতুন ব্যবহারকারী যোগ করুন'}</h3>
                    <button onClick={onClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 focus:outline-none" aria-label="Close modal">
                        &times;
                    </button>
                </div>
                <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
                    <div>
                        <label htmlFor="user-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">পূর্ণ নাম</label>
                        <input type="text" id="user-name" name="name" value={formData.name} onChange={handleChange} className="mt-1 block w-full input-class" required />
                    </div>
                    <div>
                        <label htmlFor="user-email" className="block text-sm font-medium text-slate-700 dark:text-slate-300">ইমেইল</label>
                        <input type="email" id="user-email" name="email" value={formData.email} onChange={handleChange} className="mt-1 block w-full input-class" required />
                    </div>
                    {!isEditMode && (
                        <div>
                            <label htmlFor="user-password" className="block text-sm font-medium text-slate-700 dark:text-slate-300">পাসওয়ার্ড</label>
                            <input type="password" id="user-password" name="password" value={formData.password} onChange={handleChange} className="mt-1 block w-full input-class" required />
                        </div>
                    )}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="user-role" className="block text-sm font-medium text-slate-700 dark:text-slate-300">ভূমিকা (Role)</label>
                            <select id="user-role" name="role" value={formData.role} onChange={handleChange} className="mt-1 block w-full input-class">
                                <option value={UserRole.RECEPTIONIST}>Receptionist</option>
                                <option value={UserRole.PRACTITIONER}>Practitioner</option>
                                <option value={UserRole.ACCOUNTANT}>Accountant</option>
                                <option value={UserRole.ADMIN}>Admin</option>
                            </select>
                        </div>
                         <div>
                            <label htmlFor="user-status" className="block text-sm font-medium text-slate-700 dark:text-slate-300">স্ট্যাটাস</label>
                            <select id="user-status" name="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full input-class">
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>
                    </div>
                    
                    <div className="pt-4 flex justify-between items-center">
                        <div>
                        {isEditMode && onResetPassword && (
                            <button type="button" onClick={handlePasswordReset} className="px-4 py-2 text-sm bg-amber-100 text-amber-800 font-semibold rounded-lg hover:bg-amber-200 dark:bg-amber-900/50 dark:text-amber-300 dark:hover:bg-amber-800/60 transition-colors">
                                পাসওয়ার্ড রিসেট করুন
                            </button>
                        )}
                        </div>
                        <div className="flex justify-end space-x-3">
                            <button type="button" onClick={onClose} className="px-4 py-2 bg-slate-200 text-slate-800 font-semibold rounded-lg hover:bg-slate-300 dark:bg-slate-600 dark:text-slate-200 dark:hover:bg-slate-500 transition-colors">বাতিল</button>
                            <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 transition-colors disabled:bg-slate-400 flex items-center">
                                {isSubmitting && <IconSpinner className="w-4 h-4 mr-2"/>}
                                {isEditMode ? 'সংরক্ষণ করুন' : 'ব্যবহারকারী তৈরি করুন'}
                            </button>
                        </div>
                    </div>
                </form>
            </div>
             <style>{`
                @keyframes fade-in-up {
                  0% { opacity: 0; transform: translateY(20px) scale(0.95); }
                  100% { opacity: 1; transform: translateY(0) scale(1); }
                }
                .animate-fade-in-up {
                  animation: fade-in-up 0.3s ease-out forwards;
                }
             `}</style>
        </div>
    );
};

export default UserEditModal;
