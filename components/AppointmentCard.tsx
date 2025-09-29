import React from 'react';
import { Appointment, Patient } from '../types';
import { getStatusChip } from './utils';
import { IconPrinter, IconCheckCircle, IconFileText } from './Icons';
import { useAppContext } from '../context/useAppContext';

interface AppointmentCardProps {
    appointment: Appointment;
    patient?: Patient;
    onVerify: (id: string) => void;
    onCheckIn: (id: string) => void;
    onPrint: (id: string) => void;
    onSelectPatient: (id: string) => void;
    index: number;
    isHighlighted?: boolean;
}

const AppointmentCard: React.FC<AppointmentCardProps> = ({ appointment, patient, onVerify, onCheckIn, onPrint, onSelectPatient, index, isHighlighted }) => {
    const { t, state } = useAppContext();
    const { language } = state;
    const baseBtnClass = "px-3 py-1.5 text-xs font-semibold rounded-md flex items-center gap-1.5 justify-center transition-all duration-200 ease-in-out transform hover:scale-105";
    
    return (
        <div 
            className={`bg-slate-50 dark:bg-slate-800/50 p-4 rounded-xl shadow-sm border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:shadow-md transition-all duration-300 animate-fade-in-up ${isHighlighted ? 'border-primary-500 ring-2 ring-primary-300 dark:ring-primary-500/50' : 'border-slate-200 dark:border-slate-700/50 hover:border-primary-400 dark:hover:border-primary-500'}`}
            style={{ animationDelay: `${index * 50}ms` }}
        >
            <div className="flex items-center gap-4 w-full sm:w-auto">
                <img src={patient?.profilePictureUrl || 'https://i.pravatar.cc/150'} alt={patient?.name} className="w-12 h-12 rounded-full object-cover"/>
                <div>
                    <button onClick={() => onSelectPatient(appointment.patientId)} className="font-bold text-slate-800 dark:text-white hover:underline text-left">{appointment.patientName}</button>
                    <p className="text-sm text-slate-500 dark:text-slate-400">{appointment.patientId}</p>
                </div>
            </div>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6 w-full sm:w-auto">
                 <div className="flex items-center gap-4">
                    <div className="text-sm text-center">
                        <p className="font-semibold text-slate-700 dark:text-slate-300">{appointment.time}</p>
                        {appointment.serialNumber && <p className="text-xs text-slate-500">{t.serial}: {appointment.serialNumber.toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US')}</p>}
                    </div>
                    {/* FIX: Pass the translation object 't' to getStatusChip to align with its updated signature. */}
                    {getStatusChip(appointment.status, t)}
                </div>
                <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                     {(appointment.status === 'Pending' || appointment.status === 'Confirmed') && (
                        <button onClick={() => onVerify(appointment.id)} className={`${baseBtnClass} text-sky-700 bg-sky-100 hover:bg-sky-200 dark:bg-sky-500/20 dark:text-sky-300 dark:hover:bg-sky-500/40`}>
                            <IconCheckCircle className="w-4 h-4" /> ভেরিফাই
                        </button>
                    )}
                    {appointment.status === 'Verified' && (
                        <button onClick={() => onCheckIn(appointment.id)} className={`${baseBtnClass} text-emerald-700 bg-emerald-100 hover:bg-emerald-200 dark:bg-emerald-500/20 dark:text-emerald-300 dark:hover:bg-emerald-500/40`}>
                            <IconCheckCircle className="w-4 h-4" /> {t.checkIn}
                        </button>
                    )}
                     {(appointment.status === 'Checked-in' || appointment.status === 'Completed' || appointment.status === 'In Progress') && appointment.serialNumber && (
                        <button onClick={() => onPrint(appointment.id)} className={`${baseBtnClass} text-primary-700 bg-primary-100 hover:bg-primary-200 dark:bg-primary-500/20 dark:text-primary-300 dark:hover:bg-primary-500/40`}>
                            <IconPrinter className="w-4 h-4" /> টোকেন
                        </button>
                    )}
                    <button onClick={() => onSelectPatient(appointment.patientId)} className={`${baseBtnClass} text-slate-700 bg-slate-200 hover:bg-slate-300 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600`}>
                        <IconFileText className="w-4 h-4" /> {t.details}
                    </button>
                </div>
            </div>
        </div>
    )
};

export default AppointmentCard;
