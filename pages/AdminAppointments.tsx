import React, { useState, useMemo, useEffect } from 'react';
import { Appointment, UserRole, Patient, Practitioner } from '../types.ts';
import { useAppContext } from '../context/useAppContext';
import { IconSearch, IconCalendar, IconUser, IconCheckCircle, IconXCircle, IconEdit, IconTrash, IconSpinner } from '../components/Icons';
import { ToastType } from '../components/Toast';
import ConfirmationModal from '../components/ConfirmationModal';

const APPOINTMENTS_PER_PAGE = 10;

const AdminAppointments: React.FC = () => {
    const { state, showToast, setAppointments, setPatients } = useAppContext();
    const { appointments, patients, practitioners, currentUser } = state;
    const userRole = currentUser?.role;

    const [searchTerm, setSearchTerm] = useState('');
    const [filterDateRange, setFilterDateRange] = useState<{ start: string, end: string } | null>(null);
    const [filterPractitioner, setFilterPractitioner] = useState<string | 'All'>('All');
    const [filterStatus, setFilterStatus] = useState<Appointment['status'] | 'All'>('All');
    const [currentPage, setCurrentPage] = useState(1);
    const [isLoading, setIsLoading] = useState(true);
    const [filteredAppointmentsList, setFilteredAppointmentsList] = useState<Appointment[]>([]);

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [appointmentToEdit, setAppointmentToEdit] = useState<Appointment | null>(null);

    const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
    const [modalContent, setModalContent] = useState<{
        title: string;
        message: React.ReactNode;
        onConfirm: () => void;
        confirmText: string;
        variant?: 'danger' | 'warning';
    } | null>(null);

    useEffect(() => {
        setIsLoading(true);
        const timer = setTimeout(() => {
            let result = appointments;

            // Filter by search term
            if (searchTerm.trim()) {
                const lowerCaseSearchTerm = searchTerm.toLowerCase();
                result = result.filter(app =>
                    app.patientName.toLowerCase().includes(lowerCaseSearchTerm) ||
                    app.id.toLowerCase().includes(lowerCaseSearchTerm) ||
                    (app.practitionerName?.toLowerCase().includes(lowerCaseSearchTerm))
                );
            }

            // Filter by date range
            if (filterDateRange?.start && filterDateRange?.end) {
                const startDate = new Date(filterDateRange.start);
                const endDate = new Date(filterDateRange.end);
                result = result.filter(app => {
                    const appDate = new Date(app.date);
                    return appDate >= startDate && appDate <= endDate;
                });
            }

            // Filter by practitioner
            if (filterPractitioner !== 'All') {
                result = result.filter(app => app.practitionerId === filterPractitioner);
            }

            // Filter by status
            if (filterStatus !== 'All') {
                result = result.filter(app => app.status === filterStatus);
            }

            setFilteredAppointmentsList(result);
            setIsLoading(false);
        }, 300); // Debounce filter/search

        return () => clearTimeout(timer);
    }, [appointments, searchTerm, filterDateRange, filterPractitioner, filterStatus]);

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, filterDateRange, filterPractitioner, filterStatus]);

    // Pagination logic
    const totalPages = Math.ceil(filteredAppointmentsList.length / APPOINTMENTS_PER_PAGE);
    const paginatedAppointments = useMemo(() => {
        return filteredAppointmentsList.slice(
            (currentPage - 1) * APPOINTMENTS_PER_PAGE,
            currentPage * APPOINTMENTS_PER_PAGE
        );
    }, [filteredAppointmentsList, currentPage]);

    const openConfirmationModal = (title: string, message: React.ReactNode, onConfirm: () => void, confirmText: string, variant: 'danger' | 'warning' = 'danger') => {
        setModalContent({ title, message, onConfirm, confirmText, variant });
        setIsConfirmationModalOpen(true);
    };

    const handleEditAppointment = (appointment: Appointment) => {
        setAppointmentToEdit(appointment);
        setIsEditModalOpen(true);
    };

    const handleConfirmUpdateAppointment = async (updatedAppointment: Appointment) => {
        try {
            // Assuming api.updateAppointment exists and handles the backend call
            // await api.updateAppointment(updatedAppointment);
            setAppointments(prev => prev.map(app => app.id === updatedAppointment.id ? updatedAppointment : app));
            showToast('অ্যাপয়েন্টমেন্ট সফলভাবে আপডেট হয়েছে।', 'success');
            setIsEditModalOpen(false);
        } catch (error) {
            console.error('Failed to update appointment:', error);
            showToast('অ্যাপয়েন্টমেন্ট আপডেট করতে ব্যর্থ হয়েছে।', 'error');
        }
    };

    const handleCancelAppointment = (appointment: Appointment) => {
        openConfirmationModal(
            'অ্যাপয়েন্টমেন্ট বাতিল করুন',
            <>আপনি কি নিশ্চিত যে আপনি <span className="font-semibold">{appointment.patientName}</span>-এর অ্যাপয়েন্টমেন্টটি বাতিল করতে চান?</>,
            async () => {
                try {
                    const cancelledAppointment = { ...appointment, status: 'Cancelled' };
                    // await api.updateAppointment(cancelledAppointment);
                    setAppointments(prev => prev.map(app => app.id === cancelledAppointment.id ? cancelledAppointment : app));
                    showToast('অ্যাপয়েন্টমেন্ট সফলভাবে বাতিল করা হয়েছে।', 'success');
                } catch (error) {
                    console.error('Failed to cancel appointment:', error);
                    showToast('অ্যাপয়েন্টমেন্ট বাতিল করতে ব্যর্থ হয়েছে।', 'error');
                } finally {
                    setIsConfirmationModalOpen(false);
                }
            },
            'হ্যাঁ, বাতিল করুন',
            'danger'
        );
    };

    const handleDeleteAppointment = (appointment: Appointment) => {
        openConfirmationModal(
            'অ্যাপয়েন্টমেন্ট মুছুন',
            <>আপনি কি নিশ্চিত যে আপনি <span className="font-semibold">{appointment.patientName}</span>-এর অ্যাপয়েন্টমেন্টটি স্থায়ীভাবে মুছে ফেলতে চান? এই পদক্ষেপটি ফেরানো যাবে না।</>,
            async () => {
                try {
                    // await api.deleteAppointment(appointment.id); // Need to add this to api.ts
                    setAppointments(prev => prev.filter(app => app.id !== appointment.id));
                    showToast('অ্যাপয়েন্টমেন্ট সফলভাবে মুছে ফেলা হয়েছে।', 'success');
                } catch (error) {
                    console.error('Failed to delete appointment:', error);
                    showToast('অ্যাপয়েন্টমেন্ট মুছে ফেলতে ব্যর্থ হয়েছে।', 'error');
                } finally {
                    setIsConfirmationModalOpen(false);
                }
            },
            'হ্যাঁ, মুছে ফেলুন',
            'danger'
        );
    };

    // Helper to get patient name from ID
    const getPatientName = (patientId: string) => patients.find(p => p.id === patientId)?.name || 'Unknown Patient';
    // Helper to get practitioner name from ID
    const getPractitionerName = (practitionerId?: string) => practitioners.find(p => p.id === practitionerId)?.name || 'N/A';

    // Check role-based access
    const hasAccess = userRole === UserRole.ADMIN || userRole === UserRole.RECEPTIONIST;

    if (!hasAccess) {
        return (
            <div className="flex items-center justify-center min-h-[60vh] text-slate-500 dark:text-slate-400">
                <p className="text-xl">আপনার এই পৃষ্ঠা দেখার অনুমতি নেই।</p>
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">অ্যাপয়েন্টমেন্ট ব্যবস্থাপনা</h1>

            {/* Filters and Search */}
            <div className="mb-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="relative">
                    <input
                        type="text"
                        placeholder="অনুসন্ধান করুন (রোগী/প্র্যাকটিশনার/আইডি)..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                        <IconSearch className="h-5 w-5 text-slate-400" />
                    </div>
                </div>

                <input
                    type="date"
                    placeholder="তারিখ শুরু"
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    onChange={(e) => setFilterDateRange(prev => ({ ...prev, start: e.target.value } as { start: string, end: string }))}
                />
                <input
                    type="date"
                    placeholder="তারিখ শেষ"
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    onChange={(e) => setFilterDateRange(prev => ({ ...prev, end: e.target.value } as { start: string, end: string }))}
                />

                <select
                    value={filterPractitioner}
                    onChange={(e) => setFilterPractitioner(e.target.value)}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                    <option value="All">সকল প্র্যাকটিশনার</option>
                    {practitioners.map(p => (
                        <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                </select>

                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value as Appointment['status'] | 'All')}
                    className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                    <option value="All">সকল স্ট্যাটাস</option>
                    <option value="Pending">পেন্ডিং</option>
                    <option value="Confirmed">কনফার্মড</option>
                    <option value="Checked-in">চেক-ইন</option>
                    <option value="In Progress">চলমান</option>
                    <option value="Completed">সম্পন্ন</option>
                    <option value="Cancelled">বাতিল</option>
                </select>
            </div>

            {/* Appointments Table */}
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                        <thead className="bg-slate-50 dark:bg-slate-800">
                            <tr>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">অ্যাপয়েন্টমেন্ট আইডি</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">রোগীর নাম</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">প্র্যাকটিশনার</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">তারিখ</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">সময়</th>
                                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">স্ট্যাটাস</th>
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">অ্যাকশন</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={7} className="text-center py-12">
                                        <div className="flex justify-center items-center">
                                            <IconSpinner className="w-8 h-8 text-primary-600"/>
                                            <span className="ml-3 text-slate-500 dark:text-slate-400">অ্যাপয়েন্টমেন্ট লোড হচ্ছে...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : paginatedAppointments.length > 0 ? (
                                paginatedAppointments.map(app => (
                                    <tr key={app.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-primary-600 dark:text-primary-400">
                                            {app.id}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-slate-200">
                                            {app.patientName}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-900 dark:text-slate-200">
                                            {getPractitionerName(app.practitionerId)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                            {new Date(app.date).toLocaleDateString('bn-BD')}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                            {app.time}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                                app.status === 'Completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                                                app.status === 'Cancelled' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                                                app.status === 'Confirmed' || app.status === 'Verified' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                                                'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                                            }`}
                                            >
                                                {app.status}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end items-center space-x-2">
                                                <button
                                                    onClick={() => handleEditAppointment(app)}
                                                    className="px-4 py-2 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 text-sm bg-sky-100 text-sky-700 dark:bg-sky-900/50 dark:text-sky-300 hover:bg-sky-200 dark:hover:bg-sky-800/60"
                                                    title="অ্যাপয়েন্টমেন্ট ইডিট করুন"
                                                >
                                                    <IconEdit className="w-4 h-4"/> ইডিট
                                                </button>
                                                {app.status !== 'Cancelled' && app.status !== 'Completed' && (
                                                    <button
                                                        onClick={() => handleCancelAppointment(app)}
                                                        className="px-4 py-2 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 text-sm bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-300 hover:bg-amber-200 dark:hover:bg-amber-800/60"
                                                        title="অ্যাপয়েন্টমেন্ট বাতিল করুন"
                                                    >
                                                        <IconXCircle className="w-4 h-4"/> বাতিল
                                                    </button>
                                                )}
                                                <button
                                                    onClick={() => handleDeleteAppointment(app)}
                                                    className="px-4 py-2 font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 text-sm bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300 hover:bg-red-200 dark:hover:bg-red-800/60"
                                                    title="অ্যাপয়েন্টমেন্ট মুছুন"
                                                >
                                                    <IconTrash className="w-4 h-4"/> মুছুন
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={7} className="text-center py-10 text-slate-500 dark:text-slate-400">
                                        কোনো অ্যাপয়েন্টমেন্ট পাওয়া যায়নি।
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination Controls */}
                {totalPages > 1 && (
                     <div className="flex items-center justify-between px-6 py-3 bg-white dark:bg-slate-900 border-t dark:border-slate-800">
                        <span className="text-sm text-slate-700 dark:text-slate-400">
                            পৃষ্ঠা {currentPage} / {totalPages}
                        </span>
                        <div className="inline-flex items-center -space-x-px">
                            <button
                                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                                disabled={currentPage === 1}
                                className="px-4 py-2 ml-0 leading-tight text-slate-500 bg-white border border-slate-300 rounded-l-lg hover:bg-slate-100 hover:text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                পূর্ববর্তী
                            </button>
                            <button
                                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                                disabled={currentPage === totalPages}
                                className="px-4 py-2 leading-tight text-slate-500 bg-white border border-slate-300 rounded-r-lg hover:bg-slate-100 hover:text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700 dark:hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                পরবর্তী
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Edit Appointment Modal */}
            {isEditModalOpen && appointmentToEdit && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center p-4 border-b border-slate-200 dark:border-slate-700">
                            <h2 className="text-xl font-bold text-slate-800 dark:text-white">অ্যাপয়েন্টমেন্ট ইডিট করুন</h2>
                            <button onClick={() => setIsEditModalOpen(false)} className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200">
                                <IconXCircle className="w-6 h-6" />
                            </button>
                        </div>
                        <div className="p-4">
                            {/* This form needs to be implemented or reused. For now, a placeholder. */}
                            <form onSubmit={(e) => { e.preventDefault(); handleConfirmUpdateAppointment(appointmentToEdit); }} className="space-y-4">
                                <div>
                                    <label htmlFor="edit-patient-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300">রোগীর নাম</label>
                                    <input
                                        type="text"
                                        id="edit-patient-name"
                                        value={appointmentToEdit.patientName}
                                        onChange={(e) => setAppointmentToEdit({ ...appointmentToEdit, patientName: e.target.value })}
                                        className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                        disabled // Patient name usually not editable directly from appointment
                                    />
                                </div>
                                <div>
                                    <label htmlFor="edit-practitioner" className="block text-sm font-medium text-slate-700 dark:text-slate-300">প্র্যাকটিশনার</label>
                                    <select
                                        id="edit-practitioner"
                                        value={appointmentToEdit.practitionerId || ''}
                                        onChange={(e) => setAppointmentToEdit({ ...appointmentToEdit, practitionerId: e.target.value, practitionerName: practitioners.find(p => p.id === e.target.value)?.name || '' })}
                                        className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                    >
                                        <option value="">প্র্যাকটিশনার নির্বাচন করুন</option>
                                        {practitioners.map(p => (
                                            <option key={p.id} value={p.id}>{p.name}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="edit-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300">তারিখ</label>
                                    <input
                                        type="date"
                                        id="edit-date"
                                        value={new Date(appointmentToEdit.date).toISOString().split('T')[0]}
                                        onChange={(e) => setAppointmentToEdit({ ...appointmentToEdit, date: new Date(e.target.value) })}
                                        className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="edit-time" className="block text-sm font-medium text-slate-700 dark:text-slate-300">সময়</label>
                                    <input
                                        type="text" // Could be a time picker or select for specific slots
                                        id="edit-time"
                                        value={appointmentToEdit.time}
                                        onChange={(e) => setAppointmentToEdit({ ...appointmentToEdit, time: e.target.value })}
                                        className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                    />
                                </div>
                                <div>
                                    <label htmlFor="edit-status" className="block text-sm font-medium text-slate-700 dark:text-slate-300">স্ট্যাটাস</label>
                                    <select
                                        id="edit-status"
                                        value={appointmentToEdit.status}
                                        onChange={(e) => setAppointmentToEdit({ ...appointmentToEdit, status: e.target.value as Appointment['status'] })}
                                        className="mt-1 block w-full rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 dark:bg-slate-700 dark:border-slate-600 dark:text-white"
                                    >
                                        <option value="Pending">পেন্ডিং</option>
                                        <option value="Confirmed">কনফার্মড</option>
                                        <option value="Checked-in">চেক-ইন</option>
                                        <option value="In Progress">চলমান</option>
                                        <option value="Completed">সম্পন্ন</option>
                                        <option value="Cancelled">বাতিল</option>
                                    </select>
                                </div>
                                <div className="flex justify-end space-x-2 mt-4">
                                    <button
                                        type="button"
                                        onClick={() => setIsEditModalOpen(false)}
                                        className="px-4 py-2 bg-slate-200 text-slate-700 rounded-md hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600"
                                    >
                                        বাতিল করুন
                                    </button>
                                    <button
                                        type="submit"
                                        className="px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                                    >
                                        আপডেট করুন
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Confirmation Modal for Cancel/Delete */}
            {isConfirmationModalOpen && modalContent && (
                <ConfirmationModal
                    isOpen={isConfirmationModalOpen}
                    onClose={() => setIsConfirmationModalOpen(false)}
                    onConfirm={modalContent.onConfirm}
                    title={modalContent.title}
                    message={modalContent.message}
                    confirmText={modalContent.confirmText}
                    cancelText="ফিরে যান"
                    variant={modalContent.variant}
                />
            )}
        </div>
    );
};

export default AdminAppointments;
