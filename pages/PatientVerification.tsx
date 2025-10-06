

import React, { useState, useEffect } from 'react';
import { Appointment } from '../types.ts';
import { IconSearch, IconSpinner, IconCheckCircle } from '../components/Icons';
import { getStatusChip } from '../components/utils';
import { useAppContext } from '../context/useAppContext';

interface CheckInVerificationProps {
    appointments: Appointment[];
    onSelectPatient: (patientId: string) => void;
    onCheckIn: (appointmentId: string) => void;
    onVerify: (appointmentId: string) => void;
}

const CheckInVerification: React.FC<CheckInVerificationProps> = ({ appointments, onSelectPatient, onCheckIn, onVerify }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const [filteredAppointmentsList, setFilteredAppointmentsList] = useState<Appointment[]>([]);
    const { t } = useAppContext();

    useEffect(() => {
        setIsLoading(true);
        const timer = setTimeout(() => {
            const todayStr = new Date().toDateString();
            const result = appointments
                .filter(app => {
                    const isToday = new Date(app.date).toDateString() === todayStr;
                    if (!isToday) return false;

                    const matchesSearch = searchTerm === '' || app.patientName.toLowerCase().includes(searchTerm.toLowerCase()) || app.patientId.toLowerCase().includes(searchTerm.toLowerCase());
                    
                    const isCheckInCandidate = ['Pending', 'Confirmed', 'Verified'].includes(app.status);
                    if (!isCheckInCandidate) return false;
                    
                    return matchesSearch;
                })
                .sort((a, b) => {
                     const statusOrder: { [key in Appointment['status']]?: number } = { 'Pending': 1, 'Confirmed': 2, 'Verified': 3 };
                     const getStatusValue = (status: Appointment['status']) => statusOrder[status] || 99;
                     
                     const statusDiff = getStatusValue(a.status) - getStatusValue(b.status);
                     if (statusDiff !== 0) return statusDiff;

                     return new Date(a.date).getTime() - new Date(b.date).getTime();
                });
            setFilteredAppointmentsList(result);
            setIsLoading(false);
        }, 400);

        return () => clearTimeout(timer);
    }, [appointments, searchTerm]);

    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-2">চেক-ইন ও ভেরিফিকেশন</h1>
             <p className="mb-6 text-slate-600 dark:text-slate-400">
                আজকের আগত রোগীদের তালিকা। প্রথমে রোগীর তথ্য যাচাই করে 'ভেরিফাই করুন' এবং তারপর 'চেক-ইন করুন' বোতামে চাপ দিন।
            </p>

            <div className="mb-6 p-4 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                <div className="relative">
                    <label htmlFor="search-patient" className="sr-only">রোগী খুঁজুন</label>
                    <input
                        type="text"
                        id="search-patient"
                        placeholder="রোগীর নাম বা আইডি দিয়ে খুঁজুন..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <IconSearch className="h-5 w-5 text-slate-400" />
                    </div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                        <thead className="bg-slate-50 dark:bg-slate-800">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">রোগীর নাম</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">অ্যাপয়েন্টমেন্ট সময়</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">বর্তমান স্ট্যাটাস</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">অ্যাকশন</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-12">
                                        <div className="flex justify-center items-center">
                                            <IconSpinner className="w-8 h-8 text-primary-600"/>
                                            <span className="ml-3 text-slate-500 dark:text-slate-400">লোড হচ্ছে...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredAppointmentsList.length > 0 ? (
                                filteredAppointmentsList.map(appointment => (
                                    <tr key={appointment.id}>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <button onClick={() => onSelectPatient(appointment.patientId)} className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline text-left">
                                                {appointment.patientName}
                                            </button>
                                            <div className="text-sm text-slate-500 dark:text-slate-400">{appointment.patientId}</div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                            {appointment.time}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            {/* The call to getStatusChip is now correct after updating the function signature. */}
                                            {getStatusChip(appointment.status, t)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            {appointment.status === 'Verified' ? (
                                                <button
                                                    onClick={() => onCheckIn(appointment.id)}
                                                    className="w-full sm:w-auto flex items-center justify-center px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 transition-colors"
                                                >
                                                    <IconCheckCircle className="w-5 h-5 mr-2" />
                                                    চেক-ইন করুন
                                                </button>
                                            ) : (
                                                <button
                                                    onClick={() => onVerify(appointment.id)}
                                                    className="w-full sm:w-auto flex items-center justify-center px-4 py-2 bg-sky-600 text-white font-semibold rounded-lg hover:bg-sky-700 transition-colors"
                                                >
                                                    <IconCheckCircle className="w-5 h-5 mr-2" />
                                                    ভেরিফাই করুন
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="text-center py-10 text-slate-500 dark:text-slate-400">
                                        আজ চেক-ইন করার জন্য কোনো রোগী নেই।
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default CheckInVerification;
