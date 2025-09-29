import React, { useMemo } from 'react';
import { Appointment, Practitioner, Task } from '../types';
import { IconCalendar, IconUsers, IconStethoscope, IconFileText } from '../components/Icons';
// FIX: Changed to a named import to resolve module resolution error.
import { TaskList } from '../components/TaskList';

interface PractitionerDashboardProps {
    appointments: Appointment[];
    practitioners: Practitioner[];
    onStartDiagnosis: (appointmentId: string) => void;
    onSelectPractitioner: (practitionerId: string) => void;
    onGeneratePrescription: (appointmentId: string) => void;
    tasks: Task[];
    onAddTask: (text: string) => void;
    onToggleTask: (taskId: string) => void;
    onReorderTasks: (reorderedTasks: Task[]) => void;
}

const PractitionerDashboard: React.FC<PractitionerDashboardProps> = ({ appointments, practitioners, onStartDiagnosis, onSelectPractitioner, onGeneratePrescription, tasks, onAddTask, onToggleTask, onReorderTasks }) => {
    const todaysQueue = useMemo(() => appointments
        .filter(a => new Date(a.date).toDateString() === new Date().toDateString() && (a.status === 'Checked-in' || a.treatmentStatus === 'Incomplete' || a.status === 'Completed'))
        .sort((a, b) => (a.serialNumber ?? Infinity) - (b.serialNumber ?? Infinity)), [appointments]);

    const todaysPerformance = useMemo(() => {
        const todayStr = new Date().toDateString();
        
        const completedToday = appointments.filter(a => 
            a.status === 'Completed' && 
            new Date(a.date).toDateString() === todayStr
        );

        const performanceByPractitioner = practitioners.map(practitioner => {
            const count = completedToday.filter(a => a.practitionerId === practitioner.id).length;
            return {
                ...practitioner,
                completedCount: count
            };
        }).filter(p => p.completedCount > 0); // Only show practitioners with completed appointments

        return {
            total: completedToday.length,
            breakdown: performanceByPractitioner,
        };

    }, [appointments, practitioners]);

    return (
        <div>
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">প্র্যাকটিশনার ড্যাশবোর্ড</h1>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 flex items-center hover:-translate-y-1 transition-transform duration-300">
                    <div className="p-4 bg-gradient-to-br from-blue-500 to-blue-600 shadow-lg rounded-xl mr-4">
                        <IconUsers className="w-7 h-7 text-white" />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">আজকের অপেক্ষমাণ রোগী</p>
                        <p className="text-2xl font-bold text-slate-800 dark:text-white">{todaysQueue.filter(a => a.status === 'Checked-in' && a.treatmentStatus !== 'Incomplete').length}</p>
                    </div>
                </div>

                <div className="bg-white dark:bg-slate-900 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800 md:col-span-2 hover:-translate-y-1 transition-transform duration-300">
                    <div className="flex justify-between items-start">
                        <div>
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">আজকের পারফরম্যান্স</h3>
                             <p className="text-sm text-slate-500 dark:text-slate-400">মোট সম্পন্ন অ্যাপয়েন্টমেন্ট: <span className="font-bold text-primary-600 dark:text-primary-400 text-base">{todaysPerformance.total.toLocaleString('bn-BD')}</span></p>
                        </div>
                        <div className="p-4 bg-gradient-to-br from-emerald-500 to-emerald-600 shadow-lg rounded-xl">
                            <IconCalendar className="w-7 h-7 text-white" />
                        </div>
                    </div>
                    {todaysPerformance.breakdown.length > 0 ? (
                        <ul className="mt-4 space-y-2">
                            {todaysPerformance.breakdown.map(p => (
                                <li key={p.id} className="flex justify-between items-center text-sm p-2 rounded-md bg-slate-50 dark:bg-slate-800/50">
                                    <button onClick={() => onSelectPractitioner(p.id)} className="text-left text-slate-700 dark:text-slate-300 hover:underline">
                                        {p.name}
                                    </button>
                                    <span className="font-bold text-slate-900 dark:text-white">{p.completedCount.toLocaleString('bn-BD')}</span>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p className="mt-4 text-center text-sm text-slate-500 dark:text-slate-400">আজ কোনো অ্যাপয়েন্টমেন্ট সম্পন্ন হয়নি।</p>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-slate-200 dark:border-slate-800">
                    <h2 className="text-xl font-bold text-slate-800 dark:text-white p-6 border-b border-slate-200 dark:border-slate-800">আজকের রোগী তালিকা (কিউ)</h2>
                    <div className="p-4">
                        {todaysQueue.length > 0 ? (
                            <ul className="space-y-3">
                                {todaysQueue.map((app, index) => (
                                    <li 
                                        key={app.id} 
                                        className="p-4 border rounded-lg border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-50 dark:bg-slate-800/50 gap-4 animate-fade-in-up"
                                        style={{ animationDelay: `${index * 70}ms` }}
                                    >
                                        <div className="flex items-center">
                                            <div className="flex flex-col items-center justify-center w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/50 mr-4">
                                                <span className="text-xs font-medium text-primary-700 dark:text-primary-300">সিরিয়াল</span>
                                                <span className="text-2xl font-bold text-primary-600 dark:text-primary-400">{app.serialNumber?.toLocaleString('bn-BD')}</span>
                                            </div>
                                            <div>
                                                 <div className="flex items-center gap-2">
                                                    <p className="font-semibold text-slate-800 dark:text-slate-200">{app.patientName}</p>
                                                    {app.treatmentStatus === 'Incomplete' && (
                                                        <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                                                            Follow-up
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm text-slate-500 dark:text-slate-400">{app.patientId}</p>
                                            </div>
                                        </div>
                                        <div className="w-full sm:w-auto flex flex-col sm:flex-row gap-2">
                                            {app.status !== 'Completed' && (
                                                <button 
                                                    onClick={() => onStartDiagnosis(app.id)}
                                                    className="flex items-center justify-center px-4 py-2 bg-emerald-600 text-white font-semibold rounded-lg hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 transition-colors">
                                                    <IconStethoscope className="w-5 h-5 mr-2" />
                                                    ডায়াগনোসিস
                                                </button>
                                            )}
                                            {(app.treatmentStatus === 'Completed' || app.treatmentStatus === 'Incomplete' || app.status === 'Completed') && (
                                                <button 
                                                    onClick={() => onGeneratePrescription(app.id)}
                                                    className="flex items-center justify-center px-4 py-2 bg-sky-600 text-white font-semibold rounded-lg hover:bg-sky-700 dark:bg-sky-500 dark:hover:bg-sky-600 transition-colors">
                                                    <IconFileText className="w-5 h-5 mr-2" />
                                                    প্রেসক্রিপশন
                                                </button>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        ) : (
                            <p className="text-center py-8 text-slate-500 dark:text-slate-400">আজকের জন্য কোনো রোগী অপেক্ষমাণ নেই।</p>
                        )}
                    </div>
                </div>

                 <TaskList 
                    title="আজকের করণীয়"
                    tasks={tasks}
                    onAddTask={onAddTask}
                    onToggleTask={onToggleTask}
                    onReorderTasks={onReorderTasks}
                />
            </div>
        </div>
    );
};

export default PractitionerDashboard;