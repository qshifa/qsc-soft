

import React, { useState, useMemo, useEffect } from 'react';
import { Appointment, AdditionalMember } from '../types';
import { IconSearch, IconChevronDown, IconXCircle, IconCheckCircle, IconUser, IconSpinner, IconArrowDownUp, IconAlertTriangle } from '../components/Icons';
import { scanTextForSuspiciousUrls } from '../types';
import { getStatusChip } from '../components/utils';
import { useAppContext } from '../context/useAppContext';

interface AppointmentsProps {
    appointments: Appointment[];
    onSelectPatient: (patientId: string) => void;
    onUpdateAppointmentStatus: (appointmentId: string, newStatus: Appointment['status']) => void;
    onUpdateAppointmentNotes: (appointmentId: string, newNotes: string) => void;
    onUpdateAttendeeStatus: (appointmentId: string, memberId: string, newStatus: AdditionalMember['status']) => void;
}

const AppointmentStatusChanger: React.FC<{ 
    appointment: Appointment; 
    onStatusChange: (id: string, status: Appointment['status']) => void;
}> = ({ appointment, onStatusChange }) => {
    const [isOpen, setIsOpen] = useState(false);
    const statuses: Appointment['status'][] = ['Pending', 'Confirmed', 'Verified', 'Checked-in', 'In Progress', 'Completed', 'Cancelled'];

    const statusTranslations: { [key in Appointment['status']]: string } = {
        'Pending': 'পেন্ডিং',
        'Confirmed': 'কনফার্মড',
        'Verified': 'ভেরিফাইড',
        'Checked-in': 'চেকড-ইন',
        'In Progress': 'প্রসেসিং',
        'Completed': 'সম্পন্ন',
        'Cancelled': 'বাতিল',
    };

    return (
        <div className="relative inline-block text-left">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="inline-flex justify-center w-full rounded-md border border-slate-300 dark:border-slate-700 shadow-sm px-4 py-2 bg-white dark:bg-slate-800 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-100 dark:focus:ring-offset-slate-900 focus:ring-primary-500"
            >
                স্ট্যাটাস পরিবর্তন
                <IconChevronDown className="-mr-1 ml-2 h-5 w-5" />
            </button>

            {isOpen && (
                <div
                    onMouseLeave={() => setIsOpen(false)} 
                    className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-white dark:bg-slate-800 ring-1 ring-black ring-opacity-5 focus:outline-none z-10 border dark:border-slate-700"
                >
                    <div className="py-1">
                        {statuses.map(status => (
                            <button
                                key={status}
                                onClick={() => {
                                    setIsOpen(false);
                                    if (appointment.status !== status) {
                                        onStatusChange(appointment.id, status);
                                    }
                                }}
                                className={`w-full text-left block px-4 py-2 text-sm ${appointment.status === status ? 'bg-slate-100 dark:bg-slate-700 text-slate-900 dark:text-white' : 'text-slate-700 dark:text-slate-300'} hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white`}
                            >
                                {statusTranslations[status]}
                            </button>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};


const Appointments: React.FC<AppointmentsProps> = ({ appointments, onSelectPatient, onUpdateAppointmentStatus, onUpdateAppointmentNotes, onUpdateAttendeeStatus }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
    const [filterDate, setFilterDate] = useState('');
    const [filterStatus, setFilterStatus] = useState<'All' | Appointment['status']>('All');
    const [sortConfig, setSortConfig] = useState<{ key: 'patientName' | 'date' | 'status'; direction: 'ascending' | 'descending' }>({ key: 'date', direction: 'descending' });
    const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
    const [editingNotes, setEditingNotes] = useState<{ [key: string]: string }>({});
    
    const [isLoading, setIsLoading] = useState(true);
    const [filteredAppointmentsList, setFilteredAppointmentsList] = useState<Appointment[]>([]);
    const { t } = useAppContext();

    useEffect(() => {
        const timerId = setTimeout(() => {
            setDebouncedSearchTerm(searchTerm);
        }, 300);

        return () => {
            clearTimeout(timerId);
        };
    }, [searchTerm]);

    useEffect(() => {
        setIsLoading(true);
        // Simulate async filtering
        const filterTimer = setTimeout(() => {
            let filtered = [...appointments];

            // Filter logic
            filtered = filtered.filter(app => {
                const lowerCaseSearchTerm = debouncedSearchTerm.toLowerCase();
                const matchesSearch = debouncedSearchTerm === '' || 
                    app.patientName.toLowerCase().includes(lowerCaseSearchTerm) || 
                    app.patientId.toLowerCase().includes(lowerCaseSearchTerm);
                
                const matchesStatus = filterStatus === 'All' || app.status === filterStatus;

                if (!filterDate) {
                    return matchesSearch && matchesStatus;
                }

                const appointmentDate = new Date(app.date);
                const year = appointmentDate.getFullYear();
                const month = String(appointmentDate.getMonth() + 1).padStart(2, '0');
                const day = String(appointmentDate.getDate()).padStart(2, '0');
                const localAppointmentDateString = `${year}-${month}-${day}`;
                
                const matchesDate = localAppointmentDateString === filterDate;

                return matchesDate && matchesSearch && matchesStatus;
            });

            // Sorting logic
            const statusOrder: { [key in Appointment['status']]: number } = {
                'Pending': 1, 'Confirmed': 2, 'Verified': 3, 'Checked-in': 4, 'In Progress': 5, 'Completed': 6, 'Cancelled': 7,
            };

            filtered.sort((a, b) => {
                let comparison = 0;
                if (sortConfig.key === 'patientName') {
                    comparison = a.patientName.localeCompare(b.patientName);
                } else if (sortConfig.key === 'date') {
                    comparison = new Date(a.date).getTime() - new Date(b.date).getTime();
                } else if (sortConfig.key === 'status') {
                    comparison = (statusOrder[a.status] || 99) - (statusOrder[b.status] || 99);
                }
                return sortConfig.direction === 'ascending' ? comparison : -comparison;
            });

            setFilteredAppointmentsList(filtered);
            setIsLoading(false);
        }, 400);

        return () => clearTimeout(filterTimer);
    }, [appointments, debouncedSearchTerm, filterDate, filterStatus, sortConfig]);
    
    const requestSort = (key: 'patientName' | 'date' | 'status') => {
        let direction: 'ascending' | 'descending' = 'ascending';
        if (sortConfig.key === key && sortConfig.direction === 'ascending') {
            direction = 'descending';
        }
        setSortConfig({ key, direction });
    };

    const SortableHeader: React.FC<{ columnKey: 'patientName' | 'date' | 'status'; title: string; className?: string }> = ({ columnKey, title, className = '' }) => {
        const isSorted = sortConfig.key === columnKey;
        return (
            <th scope="col" className={`px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider ${className}`}>
                <button onClick={() => requestSort(columnKey)} className="flex items-center gap-2 group">
                    {title}
                    <IconArrowDownUp className={`w-4 h-4 transition-colors ${isSorted ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`} />
                </button>
            </th>
        );
    };


    const handleToggleExpand = (appointmentId: string) => {
        if (expandedRowId === appointmentId) {
            setExpandedRowId(null);
        } else {
            const appointment = appointments.find(a => a.id === appointmentId);
            setEditingNotes(prev => ({ ...prev, [appointmentId]: appointment?.notes || '' }));
            setExpandedRowId(appointmentId);
        }
    };

    const suspiciousUrls = expandedRowId ? scanTextForSuspiciousUrls(editingNotes[expandedRowId] || '') : [];

    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">অ্যাপয়েন্টমেন্ট ব্যবস্থাপনা</h1>

            {/* Filters */}
            <div className="mb-6 p-4 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-1">
                    <label htmlFor="search-patient" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">রোগী খুঁজুন</label>
                    <div className="relative">
                        <input
                            type="text"
                            id="search-patient"
                            placeholder="নাম, আইডি বা মোবাইল..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <IconSearch className="h-5 w-5 text-slate-400" />
                        </div>
                    </div>
                </div>
                <div>
                     <label htmlFor="filter-date" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">তারিখ</label>
                     <input
                        type="date"
                        id="filter-date"
                        value={filterDate}
                        onChange={(e) => setFilterDate(e.target.value)}
                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                     />
                </div>
                 <div>
                    <label htmlFor="filter-status" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">স্ট্যাটাস</label>
                    <select
                        id="filter-status"
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value as 'All' | Appointment['status'])}
                        className="w-full px-4 py-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                        <option value="All">সকল স্ট্যাটাস</option>
                        <option value="Pending">পেন্ডিং</option>
                        <option value="Confirmed">কনফার্মড</option>
                        <option value="Verified">ভেরিফাইড</option>
                        <option value="Checked-in">চেকড-ইন</option>
                        <option value="In Progress">প্রসেসিং</option>
                        <option value="Completed">সম্পন্ন</option>
                        <option value="Cancelled">বাতিল</option>
                    </select>
                </div>
            </div>

            {/* Appointments Table */}
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                <div className="px-6 py-3 text-sm font-medium text-slate-600 dark:text-slate-400 bg-slate-50 dark:bg-slate-800/50">
                    {filteredAppointmentsList.length}টি অ্যাপয়েন্টমেন্ট পাওয়া গেছে।
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                        <thead className="bg-slate-50 dark:bg-slate-800">
                            <tr>
                                <SortableHeader columnKey="patientName" title="রোগীর নাম" />
                                <SortableHeader columnKey="date" title="তারিখ ও সময়" />
                                <SortableHeader columnKey="status" title="স্ট্যাটাস" />
                                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">অ্যাকশন</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={4} className="text-center py-12">
                                        <div className="flex justify-center items-center">
                                            <IconSpinner className="w-8 h-8 text-primary-600"/>
                                            <span className="ml-3 text-slate-500 dark:text-slate-400">অ্যাপয়েন্টমেন্ট লোড হচ্ছে...</span>
                                        </div>
                                    </td>
                                </tr>
                            ) : filteredAppointmentsList.length > 0 ? (
                                filteredAppointmentsList.map(appointment => (
                                    <React.Fragment key={appointment.id}>
                                        <tr>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center">
                                                    <button onClick={() => onSelectPatient(appointment.patientId)} className="text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline text-left">
                                                      {appointment.patientName}
                                                    </button>
                                                    {(appointment.additionalMembers && appointment.additionalMembers.length > 0) && (
                                                        <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">
                                                            <IconUser className="w-3 h-3 mr-1" /> গ্রুপ
                                                        </span>
                                                    )}
                                                </div>
                                                 <span className="text-sm text-slate-500 dark:text-slate-400">({appointment.patientId})</span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                                <div>{new Intl.DateTimeFormat('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(appointment.date))}</div>
                                                <div>{appointment.time}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {/* The call to getStatusChip is now correct after updating the function signature. */}
                                                {getStatusChip(appointment.status, t)}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <div className="flex items-center justify-end space-x-2">
                                                    <AppointmentStatusChanger 
                                                        appointment={appointment} 
                                                        onStatusChange={onUpdateAppointmentStatus} 
                                                    />
                                                    <button
                                                        onClick={() => onUpdateAppointmentStatus(appointment.id, 'Cancelled')}
                                                        disabled={appointment.status === 'Cancelled' || appointment.status === 'Completed'}
                                                        className="px-3 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 justify-center transition-colors duration-200 text-rose-700 bg-rose-100 hover:bg-rose-200 dark:bg-rose-500/20 dark:text-rose-300 dark:hover:bg-rose-500/40 disabled:bg-slate-100 dark:disabled:bg-slate-800 disabled:text-slate-400 dark:disabled:text-slate-600 disabled:cursor-not-allowed"
                                                        title="অ্যাপয়েন্টমেন্ট বাতিল করুন"
                                                    >
                                                        <IconXCircle className="w-4 h-4" />
                                                        বাতিল
                                                    </button>
                                                    <button
                                                        onClick={() => handleToggleExpand(appointment.id)}
                                                        className="p-2 text-slate-500 rounded-full hover:bg-slate-100 dark:hover:bg-slate-700 focus:outline-none"
                                                        aria-expanded={expandedRowId === appointment.id}
                                                        aria-label="View details"
                                                    >
                                                        <IconChevronDown className={`w-5 h-5 transition-transform duration-200 ${expandedRowId === appointment.id ? 'transform rotate-180' : ''}`} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                        {expandedRowId === appointment.id && (
                                            <tr className="bg-slate-50 dark:bg-slate-800/50">
                                                <td colSpan={4} className="px-6 py-4">
                                                    <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300">
                                                         {appointment.isAbroadPatient && (
                                                            <div>
                                                                <h4 className="font-bold mb-2">প্রতিনিধির বিবরণ</h4>
                                                                <div className="p-2 bg-white dark:bg-slate-700/50 rounded-md space-y-1">
                                                                    <p><strong>নাম:</strong> {appointment.representativeName}</p>
                                                                    <p><strong>সম্পর্ক:</strong> {appointment.representativeRelation}</p>
                                                                    <p><strong>মোবাইল:</strong> {appointment.representativeMobile}</p>
                                                                </div>
                                                            </div>
                                                         )}
                                                         {appointment.additionalMembers && appointment.additionalMembers.length > 0 && (
                                                            <div>
                                                                <h4 className="font-bold mb-2">পরিবারের অতিরিক্ত সদস্য</h4>
                                                                <ul className="space-y-2">
                                                                    {appointment.additionalMembers.map(member => (
                                                                        <li key={member.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-2 bg-white dark:bg-slate-700/50 rounded-md">
                                                                            <span>{member.name} (বয়স: {member.age}, সম্পর্ক: {member.relation})</span>
                                                                            <div className="flex items-center space-x-2 mt-2 sm:mt-0">
                                                                                {member.status === 'Pending' && (
                                                                                    <>
                                                                                        <button onClick={() => onUpdateAttendeeStatus(appointment.id, member.id, 'Approved')} className="px-2 py-1 text-xs font-semibold text-emerald-700 bg-emerald-100 rounded-md hover:bg-emerald-200">অনুমোদন</button>
                                                                                        <button onClick={() => onUpdateAttendeeStatus(appointment.id, member.id, 'Rejected')} className="px-2 py-1 text-xs font-semibold text-rose-700 bg-rose-100 rounded-md hover:bg-rose-200">বাতিল</button>
                                                                                    </>
                                                                                )}
                                                                                {member.status === 'Approved' && <span className="flex items-center text-xs text-emerald-600"><IconCheckCircle className="w-4 h-4 mr-1"/>অনুমোদিত</span>}
                                                                                {member.status === 'Rejected' && <span className="flex items-center text-xs text-rose-600"><IconXCircle className="w-4 h-4 mr-1"/>বাতিল</span>}
                                                                            </div>
                                                                        </li>
                                                                    ))}
                                                                </ul>
                                                            </div>
                                                         )}
                                                         <p><strong>কনসাল্টেশন ফি:</strong> ৳{appointment.consultationFee?.toLocaleString('bn-BD') || 500}</p>
                                                         <div>
                                                            <label htmlFor={`notes-${appointment.id}`} className="block font-bold mb-2">বিশেষ নোট:</label>
                                                            <textarea
                                                                id={`notes-${appointment.id}`}
                                                                rows={3}
                                                                className="w-full p-2 border border-slate-300 dark:border-slate-700 rounded-md bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-primary-500"
                                                                value={editingNotes[appointment.id] || ''}
                                                                onChange={(e) => setEditingNotes(prev => ({ ...prev, [appointment.id]: e.target.value }))}
                                                                placeholder="এখানে নোট লিখুন..."
                                                            />
                                                            {suspiciousUrls.length > 0 && (
                                                                <div className="mt-2 p-3 bg-amber-50 dark:bg-amber-900/50 border-l-4 border-amber-400 text-amber-800 dark:text-amber-300">
                                                                    <div className="flex">
                                                                        <div className="flex-shrink-0">
                                                                            <IconAlertTriangle className="h-5 w-5" />
                                                                        </div>
                                                                        <div className="ml-3">
                                                                            <p className="text-sm font-semibold">সতর্কতা: সন্দেহজনক লিঙ্ক সনাক্ত হয়েছে!</p>
                                                                            <ul className="text-xs list-disc list-inside mt-1">
                                                                                {suspiciousUrls.map((url, index) => <li key={index} className="truncate font-mono">{url}</li>)}
                                                                            </ul>
                                                                            <p className="text-xs mt-1">অপরিচিত লিঙ্কগুলিতে ক্লিক করা থেকে বিরত থাকুন।</p>
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div className="text-right">
                                                            <button
                                                                onClick={() => {
                                                                    onUpdateAppointmentNotes(appointment.id, editingNotes[appointment.id] || '');
                                                                    setExpandedRowId(null);
                                                                }}
                                                                className="px-4 py-2 bg-primary-600 text-white font-semibold rounded-lg hover:bg-primary-700 dark:bg-primary-500 dark:hover:bg-primary-600 transition-colors flex items-center gap-2"
                                                            >
                                                                <IconCheckCircle className="w-5 h-5" />
                                                                নোট সংরক্ষণ করুন
                                                            </button>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </React.Fragment>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={4} className="text-center py-10 text-slate-500 dark:text-slate-400">
                                        কোনো অ্যাপয়েন্টমেন্ট পাওয়া যায়নি।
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

export default Appointments;
