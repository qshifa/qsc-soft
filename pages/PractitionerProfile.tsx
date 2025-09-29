import React from 'react';
import { Practitioner, Appointment, View } from '../types';
import { IconArrowLeft, IconStethoscope, IconMail, IconPhone, IconCalendar } from '../components/Icons';
import { getStatusChip } from '../components/utils';
import { useAppContext } from '../context/useAppContext';

interface PractitionerProfileProps {
    practitioner: Practitioner;
    appointments: Appointment[];
    navigate: (view: View) => void;
}

const PractitionerProfile: React.FC<PractitionerProfileProps> = ({ practitioner, appointments, navigate }) => {
    const { t } = useAppContext();
    const sortedAppointments = [...appointments].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return (
        <div>
            <div className="mb-6">
                 <button onClick={() => navigate(View.PRACTITIONER_DASHBOARD)} className="flex items-center text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">
                    <IconArrowLeft className="w-4 h-4 mr-2" />
                    ড্যাশবোর্ডে ফিরে যান
                </button>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Practitioner Information */}
                <div className="lg:col-span-1">
                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 text-center">
                        <img src={practitioner.profilePictureUrl} alt={practitioner.name} className="w-28 h-28 rounded-full border-4 border-primary-300 dark:border-primary-500 object-cover mx-auto mb-4" />
                        <h1 className="text-2xl font-bold text-slate-800 dark:text-white">{practitioner.name}</h1>
                        <p className="text-md text-slate-500 dark:text-slate-400 flex items-center justify-center">
                            <IconStethoscope className="w-4 h-4 mr-2" />
                            {practitioner.specialty}
                        </p>
                    </div>

                    <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6 mt-6">
                        <h2 className="text-lg font-bold text-slate-800 dark:text-white mb-4 border-b pb-2 dark:border-slate-700">যোগাযোগের তথ্য</h2>
                        <div className="space-y-4 text-sm text-slate-700 dark:text-slate-300">
                           <div className="flex items-center">
                                <IconMail className="w-5 h-5 mr-3 text-slate-400" />
                                <span>{practitioner.email}</span>
                           </div>
                           <div className="flex items-center">
                                <IconPhone className="w-5 h-5 mr-3 text-slate-400" />
                                <span>{practitioner.phone}</span>
                           </div>
                        </div>
                    </div>
                </div>

                {/* Appointment History */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                    <div className="flex items-center p-6 border-b border-slate-200 dark:border-slate-700">
                        <IconCalendar className="w-6 h-6 mr-3 text-primary-500"/>
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white">অ্যাপয়েন্টমেন্ট ইতিহাস ({sortedAppointments.length})</h2>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800">
                            <thead className="bg-slate-50 dark:bg-slate-800/50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">রোগী</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">তারিখ</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wider">স্ট্যাটাস</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white dark:bg-slate-900 divide-y divide-slate-200 dark:divide-slate-800">
                                {sortedAppointments.length > 0 ? (
                                    sortedAppointments.map(app => (
                                        <tr key={app.id}>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-sm font-medium text-slate-900 dark:text-white">{app.patientName}</div>
                                                <div className="text-sm text-slate-500 dark:text-slate-400">{app.patientId}</div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">
                                                {new Intl.DateTimeFormat('bn-BD', { month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(app.date))}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                {/* The call to getStatusChip is now correct after updating the function signature. */}
                                                {getStatusChip(app.status, t)}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan={3} className="text-center py-10 text-slate-500 dark:text-slate-400">
                                            এই প্র্যাকটিশনারের জন্য কোনো অ্যাপয়েন্টমেন্ট পাওয়া যায়নি।
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PractitionerProfile;
