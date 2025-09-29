

import React, { useMemo, useState, useEffect } from 'react';
import { useAppContext } from '../context/useAppContext';
import { Appointment, Patient, Invoice, InventoryItem, AuditLogEntry } from '../types';
import { IconCalendar, IconUsers, IconXCircle, IconSearch, IconPrinter, IconCheckCircle, IconFileText, IconVolume2, IconStethoscope, IconDollarSign, IconBox, IconShield } from '../components/Icons';
import AppointmentCard from '../components/AppointmentCard';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { translations } from '../lib/translations';
import { useAuth } from '../context/AuthContext';

interface AdminDashboardProps {
    appointments: Appointment[];
    patients: Patient[];
    onSelectPatient: (patientId: string) => void;
    onCheckInPatient: (appointmentId: string) => void;
    onPrintToken: (appointmentId: string) => void;
    onVerifyAppointment: (appointmentId: string) => void;
    onCallNextPatient: () => void;
    onEndOfDay: () => void;
    currentlyCalledPatientId: string | null;
}

interface DashboardModuleCardProps {
    title: string;
    count: number;
    icon: React.ComponentType<{ className?: string }>;
    colorClass: string;
    linkTo: string;
}

const DashboardModuleCard: React.FC<DashboardModuleCardProps> = ({ title, count, icon: Icon, colorClass, linkTo }) => {
    const navigate = useNavigate();
    return (
        <button
            onClick={() => navigate(linkTo)}
            className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 flex items-center hover:-translate-y-1 transition-transform duration-300 w-full text-left"
        >
            <div className={`p-4 bg-gradient-to-br ${colorClass} shadow-lg rounded-xl mr-4`}>
                <Icon className="w-7 h-7 text-white" />
            </div>
            <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">{title}</p>
                <p className="text-2xl font-bold text-slate-800 dark:text-white">{count.toLocaleString('bn-BD')}</p>
            </div>
        </button>
    );
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({ appointments, patients, onSelectPatient, onCheckInPatient, onPrintToken, onVerifyAppointment, onCallNextPatient, onEndOfDay, currentlyCalledPatientId }) => {
    console.log('AdminDashboard props:', { appointments, patients, currentlyCalledPatientId }); // Log props
    const [activeTab, setActiveTab] = useState<'queue' | 'pending' | 'allToday' | 'tomorrow'>('queue');
    const [searchTerm, setSearchTerm] = useState('');
    const { state, dispatch } = useAppContext(); // Access global state for counts
    console.log('AdminDashboard useAppContext state:', state); // Log useAppContext state
    const navigate = useNavigate(); // For navigating to module pages
    const { user } = useAuth();
    console.log('AdminDashboard useAuth user:', user); // Log useAuth user
    const lang = user?.language || 'en';

    const [inventoryCount, setInventoryCount] = useState(0);
    const [financeCount, setFinanceCount] = useState(0);
    const [auditLogCount, setAuditLogCount] = useState(0);

    useEffect(() => {
        const fetchModuleCounts = async () => {
            try {
                const inventoryItems: InventoryItem[] = await api.fetchInventoryItems();
                setInventoryCount(inventoryItems.length);

                const invoices: Invoice[] = await api.fetchInvoices();
                setFinanceCount(invoices.length);

                const auditLogsResponse: { logs: AuditLogEntry[]; total: number } = await api.fetchAuditLogs({ limit: 1 }); // Fetch just one to get total
                setAuditLogCount(auditLogsResponse.total);
            } catch (error) {
                console.error('Failed to fetch module counts:', error);
                // Optionally, dispatch an error toast here
            }
        };
        fetchModuleCounts();
    }, []);

    const { todaysAppointments, tomorrowsAppointments } = useMemo(() => {
        const todayStr = new Date().toDateString();
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = tomorrow.toDateString();
        return {
            todaysAppointments: appointments.filter(app => new Date(app.date).toDateString() === todayStr),
            tomorrowsAppointments: appointments.filter(app => new Date(app.date).toDateString() === tomorrowStr),
        };
    }, [appointments]);

    const checkedInQueue = useMemo(() => todaysAppointments
        .filter(app => app.status === 'Checked-in')
        .sort((a, b) => (a.serialNumber ?? Infinity) - (b.serialNumber ?? Infinity)), [todaysAppointments]);
    
    const pendingVerificationList = useMemo(() => todaysAppointments
        .filter(app => app.status === 'Pending' || app.status === 'Confirmed')
        .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()), [todaysAppointments]);
    
    const nextPatientToCall = useMemo(() => checkedInQueue.find(a => !a.missedTurn), [checkedInQueue]);
    const inProgressAppointment = useMemo(() => todaysAppointments.find(a => a.status === 'In Progress'), [todaysAppointments]);
    const calledAppointment = useMemo(() => currentlyCalledPatientId ? todaysAppointments.find(a => a.patientId === currentlyCalledPatientId) : null, [todaysAppointments, currentlyCalledPatientId]);

    const isCallInProgress = !!calledAppointment || !!inProgressAppointment;

    const currentList = useMemo(() => {
        let list: Appointment[] = [];
        switch (activeTab) {
            case 'queue': list = checkedInQueue; break;
            case 'pending': list = pendingVerificationList; break;
            case 'allToday': list = todaysAppointments; break;
            case 'tomorrow': list = tomorrowsAppointments; break;
        }
        if (!searchTerm.trim()) return list;
        return list.filter(app =>
            app.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            app.patientId.toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [activeTab, searchTerm, checkedInQueue, pendingVerificationList, todaysAppointments, tomorrowsAppointments]);

    const tabData = {
        queue: { title: translations[lang].todaysQueue, count: checkedInQueue.length },
        pending: { title: translations[lang].pendingVerification, count: pendingVerificationList.length },
        allToday: { title: translations[lang].allToday, count: todaysAppointments.length },
        tomorrow: { title: translations[lang].tomorrowsList, count: tomorrowsAppointments.length },
    };

    const TabButton: React.FC<{tabKey: 'queue' | 'pending' | 'allToday' | 'tomorrow'}> = ({ tabKey }) => (
        <button
            onClick={() => setActiveTab(tabKey)}
            className={`px-4 py-3 text-sm font-semibold border-b-2 transition-colors ${
                activeTab === tabKey
                    ? 'border-primary-500 text-primary-600 dark:text-primary-400'
                    : 'border-transparent text-slate-500 hover:border-slate-300 hover:text-slate-700 dark:text-slate-400 dark:hover:border-slate-600 dark:hover:text-slate-200'
            }`}
        >
            {tabData[tabKey].title} <span className="ml-1.5 bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 text-xs font-bold px-2 py-0.5 rounded-full">{tabData[tabKey].count}</span>
        </button>
    );

    return (
        <div className="p-4 sm:p-6"> {/* Added padding to the main div */}
            <h1 className="text-3xl font-bold text-slate-800 dark:text-white mb-6">{translations[lang].adminDashboard}</h1>
            
            {/* New Module Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
                <DashboardModuleCard 
                    title={translations[lang].patients} 
                    count={state.patients.length} 
                    icon={IconUsers} 
                    colorClass="from-blue-500 to-indigo-500" 
                    linkTo="/admin/patients" 
                />
                <DashboardModuleCard 
                    title={translations[lang].appointments} 
                    count={state.appointments.length} 
                    icon={IconCalendar} 
                    colorClass="from-primary-500 to-sky-500" 
                    linkTo="/admin/appointments" 
                />
                <DashboardModuleCard 
                    title={translations[lang].inventory} 
                    count={inventoryCount} 
                    icon={IconBox} 
                    colorClass="from-emerald-500 to-green-500" 
                    linkTo="/inventory" 
                />
                <DashboardModuleCard 
                    title={translations[lang].finance} 
                    count={financeCount} 
                    icon={IconDollarSign} 
                    colorClass="from-amber-500 to-orange-500" 
                    linkTo="/finance" 
                />
                <DashboardModuleCard 
                    title={translations[lang].auditLog} 
                    count={auditLogCount} 
                    icon={IconShield} 
                    colorClass="from-rose-500 to-red-600" 
                    linkTo="/audit-log" 
                />
            </div>

            {/* Existing Dashboard Cards (Today's Appointments, Pending Verification, Checked-in) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 flex items-center hover:-translate-y-1 transition-transform duration-300">
                    <div className="p-4 bg-gradient-to-br from-primary-400 to-primary-600 shadow-lg rounded-xl mr-4">
                        <IconCalendar className="w-7 h-7 text-white" />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{translations[lang].totalAppointmentsToday}</p>
                        <p className="text-2xl font-bold text-slate-800 dark:text-white">{todaysAppointments.length.toLocaleString('bn-BD')}</p>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 flex items-center hover:-translate-y-1 transition-transform duration-300">
                    <div className="p-4 bg-gradient-to-br from-amber-400 to-amber-600 shadow-lg rounded-xl mr-4">
                        <IconUsers className="w-7 h-7 text-white" />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{translations[lang].pendingVerification}</p>
                        <p className="text-2xl font-bold text-slate-800 dark:text-white">{pendingVerificationList.length.toLocaleString('bn-BD')}</p>
                    </div>
                </div>
                <div className="bg-white dark:bg-slate-800/50 p-6 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 flex items-center hover:-translate-y-1 transition-transform duration-300">
                    <div className="p-4 bg-gradient-to-br from-emerald-400 to-emerald-600 shadow-lg rounded-xl mr-4">
                        <IconCheckCircle className="w-7 h-7 text-white" />
                    </div>
                    <div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">{translations[lang].checkedInToday}</p>
                        <p className="text-2xl font-bold text-slate-800 dark:text-white">{checkedInQueue.length.toLocaleString('bn-BD')}</p>
                    </div>
                </div>
            </div>
            
             <div className="bg-white dark:bg-slate-800/50 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50 mb-6">
                <div className="p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                    {calledAppointment ? (
                        <div className="text-center sm:text-left animate-pulse w-full">
                            <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400 flex items-center justify-center sm:justify-start gap-2"><IconVolume2 className="w-6 h-6"/>{translations[lang].callingPatient}</h3>
                            <p className="text-slate-500 dark:text-slate-400">
                                {translations[lang].patient}: <span className="font-semibold">{calledAppointment.patientName}</span> ({translations[lang].serial}: {calledAppointment.serialNumber?.toLocaleString('bn-BD')})
                            </p>
                        </div>
                    ) : inProgressAppointment ? (
                        <div className="text-center sm:text-left w-full">
                            <h3 className="text-lg font-bold text-sky-600 dark:text-sky-400 flex items-center justify-center sm:justify-start gap-2"><IconStethoscope className="w-6 h-6"/>{translations[lang].patientWithPractitioner}</h3>
                            <p className="text-slate-500 dark:text-slate-400">
                                {translations[lang].patient}: <span className="font-semibold">{inProgressAppointment.patientName}</span> ({translations[lang].serial}: {inProgressAppointment.serialNumber?.toLocaleString('bn-BD')})
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="text-center sm:text-left">
                                <h3 className="text-lg font-bold text-slate-800 dark:text-white">{translations[lang].callNextPatient}</h3>
                                {nextPatientToCall ? (
                                    <p className="text-slate-500 dark:text-slate-400">
                                        {translations[lang].nextToCall}: <span className="font-semibold text-primary-600 dark:text-primary-400">{nextPatientToCall.patientName}</span> ({translations[lang].serial}: {nextPatientToCall.serialNumber?.toLocaleString('bn-BD')})
                                    </p>
                                ) : (
                                    <p className="text-center py-12 text-slate-500 dark:text-slate-400">{translations[lang].noPatientsInQueue}</p>
                                )}
                            </div>
                            <button 
                                onClick={onCallNextPatient} 
                                disabled={!nextPatientToCall || isCallInProgress}
                                className="w-full sm:w-auto flex items-center justify-center px-6 py-3 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-700 transition-colors disabled:bg-slate-400 disabled:cursor-not-allowed dark:disabled:bg-slate-600 shadow-lg hover:shadow-emerald-500/30">
                                <IconVolume2 className="w-6 h-6 mr-3"/>
                                {isCallInProgress ? translations[lang].callInProgress : translations[lang].call}
                            </button>
                        </>
                    )}
                </div>
            </div>

            <div className="bg-white dark:bg-slate-800/50 rounded-xl shadow-sm border border-rose-200 dark:border-rose-700/50 mb-6 p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                    <h3 className="text-lg font-bold text-slate-800 dark:text-white">{translations[lang].endOfDayProcess}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {translations[lang].endOfDayDescription}
                    </p>
                </div>
                <button 
                    onClick={onEndOfDay}
                    className="w-full sm:w-auto flex items-center justify-center px-5 py-3 bg-rose-600 text-white font-bold rounded-lg hover:bg-rose-700 dark:bg-rose-500 dark:hover:bg-rose-600 transition-colors shadow-lg hover:shadow-rose-500/30">
                    <IconXCircle className="w-5 h-5 mr-3"/>
                    {translations[lang].endOfDay}
                </button>
            </div>

            <div className="bg-white dark:bg-slate-800/50 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700/50">
                <div className="flex flex-col md:flex-row justify-between items-center p-4 border-b border-slate-200 dark:border-slate-800 gap-4">
                    <div className="flex flex-wrap">
                        <TabButton tabKey="queue" />
                        <TabButton tabKey="pending" />
                        <TabButton tabKey="allToday" />
                        <TabButton tabKey="tomorrow" />
                    </div>
                    <div className="relative w-full md:w-auto md:max-w-xs">
                        <input
                            type="text"
                            placeholder={translations[lang].searchInList}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-slate-300 dark:border-slate-700 rounded-lg bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
                        />
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <IconSearch className="h-5 w-5 text-slate-400" />
                        </div>
                    </div>
                </div>
                <div className="p-4 space-y-3">
                    {currentList.length > 0 ? (
                        currentList.map((app, index) => {
                            const patient = patients.find(p => p.id === app.patientId);
                            const isHighlighted = (calledAppointment && app.id === calledAppointment.id) || (inProgressAppointment && app.id === inProgressAppointment.id);
                            return <AppointmentCard 
                                key={app.id} 
                                appointment={app} 
                                patient={patient} 
                                onVerify={onVerifyAppointment}
                                onCheckIn={onCheckInPatient}
                                onPrint={onPrintToken}
                                onSelectPatient={onSelectPatient}
                                index={index}
                                isHighlighted={isHighlighted}
                            />;
                        })
                    ) : (
                        <p className="text-center py-12 text-slate-500 dark:text-slate-400">{translations[lang].noAppointmentsInList}</p>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
