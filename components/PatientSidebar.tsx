import React from 'react';
import { View, Patient } from '../types';
import { IconDashboard, IconCalendar, IconUser, IconBookOpen, IconSun, IconMoon, IconLogOut, IconFontSize } from './Icons';
import { useAppContext } from '../context/useAppContext';

interface NavItem {
    view: View;
    label: string;
    icon: React.FC<{ className?: string }>;
}

interface PatientSidebarProps {
    patient?: Patient;
    navItems: NavItem[];
    navigate: (view: View) => void;
    currentView: View;
    toggleTheme: () => void;
    theme: string;
    handleLogout: () => void;
    toggleTextSize: () => void;
    textSize: string;
    softwareLogoUrl?: string;
}

const PatientSidebar: React.FC<PatientSidebarProps> = ({ patient, navItems, navigate, currentView, toggleTheme, theme, handleLogout, toggleTextSize, textSize, softwareLogoUrl }) => {
    const { state, setLanguage, t } = useAppContext();
    const { language } = state;

    const toggleLanguage = () => {
        setLanguage(language === 'en' ? 'bn' : 'en');
    };

    return (
        <aside className="hidden md:flex flex-col w-64 bg-white/60 dark:bg-slate-950/70 backdrop-blur-2xl border-r border-slate-200/80 dark:border-slate-800/80 flex-shrink-0 fixed h-full z-30">
            <div className="flex items-center justify-center h-16 border-b border-slate-200/80 dark:border-slate-800/80 px-4">
                 {softwareLogoUrl ? (
                    <img src={softwareLogoUrl} alt="Logo" className="h-10 max-w-full object-contain" />
                ) : (
                    <h1 className="text-2xl font-bold text-primary-600 dark:text-primary-400">শিফা ERP</h1>
                )}
            </div>

            {patient && (
                <div className="flex flex-col items-center p-4 border-b border-slate-200/80 dark:border-slate-800/80">
                    <img src={patient.profilePictureUrl} alt="Patient" className="w-24 h-24 rounded-full mb-4 border-4 border-primary-300"/>
                    <h2 className="text-xl font-bold text-slate-900 dark:text-white">{patient.name}</h2>
                    <p className="text-slate-500 dark:text-slate-400">{t.patient_id_label}: {patient.id}</p>
                </div>
            )}

            <nav className="mt-4 flex-grow">
                <ul>
                    {navItems.map((item) => (
                        <li key={`${item.label}-${item.view}`} className="px-4 py-1">
                            <a
                                href="#"
                                onClick={(e) => {
                                    e.preventDefault();
                                    navigate(item.view);
                                }}
                                className={`flex items-center px-4 py-2 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors ${currentView === item.view ? 'bg-slate-100 dark:bg-slate-800' : ''}`}
                            >
                                <item.icon className="w-5 h-5 mr-3" />
                                <span>{item.label}</span>
                            </a>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="border-t border-slate-200/80 dark:border-slate-800/80 p-4">
                <div className="flex items-center justify-around">
                    <button
                        onClick={toggleLanguage}
                        className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 font-semibold"
                        aria-label="Toggle language"
                    >
                        {language === 'bn' ? 'EN' : 'বাংলা'}
                    </button>
                    <button 
                        onClick={toggleTextSize} 
                        className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
                        title={textSize === 'normal' ? t.fontLarge : t.fontNormal}
                        aria-label="Toggle text size"
                    >
                        <IconFontSize className="w-5 h-5" />
                    </button>
                    <button 
                        onClick={toggleTheme} 
                        className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800"
                        aria-label="Toggle theme"
                        title={theme === 'light' ? t.darkTheme : t.lightTheme}
                    >
                        {theme === 'light' ? <IconMoon className="w-5 h-5" /> : <IconSun className="w-5 h-5" />}
                    </button>
                </div>
                <button onClick={handleLogout} className="w-full mt-4 flex items-center justify-center px-4 py-2 text-slate-600 dark:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors font-medium">
                    <IconLogOut className="w-5 h-5 mr-2" />
                    {t.logout}
                </button>
            </div>
        </aside>
    );
};

export default PatientSidebar;
