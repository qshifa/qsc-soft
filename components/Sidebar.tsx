import React from 'react';
import { View, UserRole } from '../types';
import { IconDashboard, IconCalendar, IconUsers, IconDollarSign, IconBox, IconBarChart, IconSettings, IconCheckCircle, IconShield, IconFileText } from './Icons';
import { useAppContext } from '../context/useAppContext';

interface SidebarProps {
    navigate: (view: View) => void;
    userRole: UserRole;
    softwareLogoUrl?: string;
}

const Sidebar: React.FC<SidebarProps> = ({ navigate, userRole, softwareLogoUrl }) => {
    const { t } = useAppContext();

    const allNavItems = [
        // Dashboards
        { view: View.ADMIN_DASHBOARD, label: t.dashboard, icon: IconDashboard, roles: [UserRole.ADMIN] },
        { view: View.RECEPTION_DASHBOARD, label: t.dashboard, icon: IconDashboard, roles: [UserRole.RECEPTIONIST, UserRole.ASSISTANT] },
        { view: View.PRACTITIONER_DASHBOARD, label: t.dashboard, icon: IconDashboard, roles: [UserRole.PRACTITIONER] },
        
        // Admin & Receptionist
        { view: View.APPOINTMENTS, label: t.appointments, icon: IconCalendar, roles: [UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.ASSISTANT] },
        { view: View.CHECKIN_VERIFICATION, label: t.checkIn, icon: IconCheckCircle, roles: [UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.ASSISTANT] },
        { view: View.PATIENT_MANAGEMENT, label: t.patients, icon: IconUsers, roles: [UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.ASSISTANT] },
        
        // Practitioner
        { view: View.DIAGNOSIS_FORM, label: t.diagnose, icon: IconFileText, roles: [UserRole.PRACTITIONER] },
        { view: View.PRESCRIPTION_GENERATOR, label: t.prescription, icon: IconFileText, roles: [UserRole.PRACTITIONER] },
        
        // Admin & Accountant
        { view: View.FINANCE, label: t.finance, icon: IconDollarSign, roles: [UserRole.ADMIN, UserRole.ACCOUNTANT] },
        
        // Admin & Accountant (Reports)
        { view: View.REPORTS, label: t.reports, icon: IconBarChart, roles: [UserRole.ADMIN, UserRole.ACCOUNTANT] },

        // Admin Only
        { view: View.INVENTORY, label: t.inventory, icon: IconBox, roles: [UserRole.ADMIN] },
        { view: View.SYSTEM_SETTINGS, label: t.settings, icon: IconSettings, roles: [UserRole.ADMIN] },
        { view: View.AUDIT_LOG, label: t.auditLog, icon: IconShield, roles: [UserRole.ADMIN] },
    ];

    const navItems = allNavItems.filter(item => item.roles.includes(userRole));

    return (
        <aside className="hidden md:block w-64 bg-white/60 dark:bg-slate-950/70 backdrop-blur-2xl border-r border-slate-200/80 dark:border-slate-800/80 flex-shrink-0 fixed h-full z-30">
            <div className="flex items-center justify-center h-16 border-b border-slate-200/80 dark:border-slate-800/80 px-4">
                 {softwareLogoUrl ? (
                    <img src={softwareLogoUrl} alt="Logo" className="h-10 max-w-full object-contain" />
                ) : (
                    <h1 className="text-2xl font-bold text-primary-600 dark:text-primary-400">শিফা ERP</h1>
                )}
            </div>
            <nav className="mt-4">
                <ul>
                    {navItems.map((item) => (
                        <li key={`${item.label}-${item.view}`} className="px-4 py-1">
                            <a
                                href="#"
                                onClick={(e) => {
                                    e.preventDefault();
                                    navigate(item.view);
                                }}
                                className="flex items-center px-4 py-2 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                                <item.icon className="w-5 h-5 mr-3" />
                                <span>{item.label}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>
        </aside>
    );
};

export default Sidebar;
