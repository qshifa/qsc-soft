import React from 'react';
import { Appointment } from '../types';
import { TranslationKeys } from '../lib/translations';

// FIX: Changed function to accept translation object 't' as a parameter.
// This prevents incorrect hook usage in a non-component function.
export const getStatusChip = (status: Appointment['status'], t: TranslationKeys) => {
    const baseClasses = "px-2.5 py-1 text-xs font-semibold rounded-full inline-block";
    switch (status) {
        case 'Confirmed': return <span className={`${baseClasses} bg-emerald-100 text-emerald-800 dark:bg-emerald-500/20 dark:text-emerald-300`}>{t.statusConfirmed}</span>;
        case 'Pending': return <span className={`${baseClasses} bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300`}>{t.statusPending}</span>;
        case 'Verified': return <span className={`${baseClasses} bg-sky-100 text-sky-800 dark:bg-sky-500/20 dark:text-sky-300`}>{t.statusVerified}</span>;
        case 'Checked-in': return <span className={`${baseClasses} bg-blue-100 text-blue-800 dark:bg-blue-500/20 dark:text-blue-300`}>{t.statusCheckedIn}</span>;
        case 'In Progress': return <span className={`${baseClasses} bg-violet-100 text-violet-800 dark:bg-violet-500/20 dark:text-violet-300 animate-pulse`}>{t.statusInProgress}</span>;
        case 'Completed': return <span className={`${baseClasses} bg-slate-200 text-slate-800 dark:bg-slate-700 dark:text-slate-300`}>{t.statusCompleted}</span>;
        case 'Cancelled': return <span className={`${baseClasses} bg-rose-100 text-rose-800 dark:bg-rose-500/20 dark:text-rose-300`}>{t.statusCancelled}</span>;
        default: return null;
    }
};