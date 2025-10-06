import React from 'react';
import { Patient, Appointment, View } from '../types.ts';
import { IconArrowLeft, IconCheckCircle, IconXCircle, IconUser, IconPhone, IconMail, IconCalendar, IconClipboardList, IconAlertTriangle } from '../components/Icons';
import { getStatusChip } from '../components/utils';
import { useAppContext } from '../context/useAppContext';

interface PatientDetailsProps {
    patientId: string;
    patients: Patient[];
    appointments: Appointment[];
    navigate: (view: View) => void;
}

const InfoItem: React.FC<{ icon: React.FC<{className?: string}>, label: string, children: React.ReactNode }> = ({ icon: Icon, label, children }) => (
    <div>
        <dt className="text-sm font-medium text-slate-500 dark:text-slate-400 flex items-center">
            <Icon className="w-4 h-4 mr-2" />
            <span>{label}</span>
        </dt>
        <dd className="mt-1 text-base font-semibold text-slate-800 dark:text-slate-200">
            {children}
        </dd>
    </div>
);

const PatientDetails: React.FC<PatientDetailsProps> = ({ patientId, patients, appointments, navigate }) => {
    const { t } = useAppContext();
    const patient = patients.find(p => p.id === patientId);
    const patientAppointments = appointments
        .filter(a => a.patientId === patientId)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (!patient) {
        return (
            <div className="text-center text-slate-600 dark:text-slate-400">
                <h1 className="text-2xl font-bold">রোগী পাওয়া যায়নি</h1>
                <button onClick={() => navigate(View.APPOINTMENTS)} className="mt-4 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700">
                    অ্যাপয়েন্টমেন্ট তালিকায় ফিরে যান
                </button>
            </div>
        );
    }
    
    const isVerified = patientAppointments.some(app => 
        app.status === 'Verified' || 
        app.status === 'Checked-in' || 
        app.status === 'Completed'
    );

    return (
        <div>
            <div className="mb-6">
                 <button onClick={() => navigate(View.PATIENT_MANAGEMENT)} className="flex items-center text-sm font-medium text-primary-600 dark:text-primary-400 hover:underline">
                    <IconArrowLeft className="w-4 h-4 mr-2" />
                    রোগী ব্যবস্থাপনায় ফিরে যান
                </button>
            </div>
            
            <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 p-6">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
                    <img src={patient.profilePictureUrl} alt={patient.name} className="w-28 h-28 flex-shrink-0 rounded-full border-4 border-primary-300 dark:border-primary-500 object-cover" />
                    <div className="text-center sm:text-left">
                        <h1 className="text-3xl font-bold text-slate-800 dark:text-white">{patient.name}</h1>
                        <p className="text-base text-slate-500 dark:text-slate-400">ID: {patient.id}</p>
                        <div className={`mt-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold ${isVerified ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-300' : 'bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300'}`}>
                            {isVerified ? <IconCheckCircle className="w-5 h-5"/> : <IconXCircle className="w-5 h-5"/>}
                            {isVerified ? 'ভেরিফাইড' : 'ভেরিফাইড নয়'}
                        </div>
                    </div>
                </div>
                <div className="mt-6 pt-6 border-t border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <InfoItem icon={IconUser} label="বয়স ও লিঙ্গ">
                        {patient.age} বছর, {patient.gender === 'Male' ? 'পুরুষ' : 'মহিলা'}
                    </InfoItem>
                    <InfoItem icon={IconPhone} label="মোবাইল">
                        {patient.mobile}
                    </InfoItem>
                     <InfoItem icon={IconPhone} label="জরুরী যোগাযোগ">
                        {patient.emergencyContact || 'N/A'}
                    </InfoItem>
                    <InfoItem icon={IconMail} label="ইমেইল">
                        {patient.email || 'N/A'}
                    </InfoItem>
                    <InfoItem icon={IconMail} label="ঠিকানা">
                        {patient.address}, {patient.country}
                    </InfoItem>
                    {patient.missedAppointmentCount && patient.missedAppointmentCount > 0 && (
                        <InfoItem icon={IconAlertTriangle} label="অ্যাপয়েন্টমেন্ট অনুপস্থিত">
                             <span className="text-rose-600 dark:text-rose-400">{patient.missedAppointmentCount} বার</span>
                        </InfoItem>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                     <div className="flex items-center p-6 border-b border-slate-200 dark:border-slate-700">
                        <IconClipboardList className="w-6 h-6 mr-3 text-primary-500"/>
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white">পূর্ববর্তী চিকিৎসার ইতিহাস</h2>
                    </div>
                    <div className="p-6 space-y-4">
                        <div className="flex items-center text-base">
                            <span className="w-48 text-slate-500 dark:text-slate-400">পূর্বে রুকইয়াহ করেছেন?</span>
                            {patient.hasPreviousRuqyah ? (
                                <span className="font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-2"><IconCheckCircle className="w-5 h-5"/> হ্যাঁ</span>
                            ) : (
                                <span className="font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-2"><IconXCircle className="w-5 h-5"/> না</span>
                            )}
                        </div>
                        {patient.previousExperience && (
                            <div>
                                <h3 className="text-base text-slate-500 dark:text-slate-400 mb-2">পূর্ব অভিজ্ঞতা সম্পর্কে রোগীর নোট:</h3>
                                <p className="text-base text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-md border border-slate-200 dark:border-slate-700 whitespace-pre-wrap">{patient.previousExperience}</p>
                            </div>
                        )}
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                     <div className="flex items-center p-6 border-b border-slate-200 dark:border-slate-700">
                        <IconCalendar className="w-6 h-6 mr-3 text-primary-500"/>
                        <h2 className="text-xl font-bold text-slate-800 dark:text-white">অ্যাপয়েন্টমেন্ট ইতিহাস ({patientAppointments.length})</h2>
                    </div>
                    <div className="p-4 space-y-3 max-h-[60vh] overflow-y-auto">
                        {patientAppointments.length > 0 ? (
                            patientAppointments.map(app => (
                                <div key={app.id} className="p-4 border rounded-lg dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 flex flex-col sm:flex-row justify-between items-start gap-3">
                                    <div className="flex-grow">
                                        <p className="text-base font-semibold text-slate-800 dark:text-slate-200">{new Intl.DateTimeFormat('bn-BD', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(app.date))}</p>
                                        <p className="text-sm text-slate-500 dark:text-slate-400">সময়: {app.time}</p>
                                        {app.serialNumber && (
                                            <p className="text-sm mt-1">
                                                <span className="font-semibold text-slate-700 dark:text-slate-300">সিরিয়াল:</span> 
                                                <span className="font-bold text-primary-600 dark:text-primary-400 ml-1">{app.serialNumber}</span>
                                            </p>
                                        )}
                                         {app.practitionerName && (
                                            <p className="text-sm text-slate-500 dark:text-slate-400">
                                               প্র্যাকটিশনার: {app.practitionerName}
                                            </p>
                                        )}
                                    </div>
                                    <div className="flex-shrink-0 self-start">{getStatusChip(app.status, t)}</div>
                                </div>
                            ))
                        ) : (
                            <p className="text-center py-10 text-slate-500 dark:text-slate-400">এই রোগীর জন্য কোনো অ্যাপয়েন্টমেন্টের ইতিহাস নেই।</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PatientDetails;
