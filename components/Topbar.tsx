import React, { useState, useEffect } from 'react';
import { IconBell, IconSun, IconMoon, IconLogOut, IconFontSize } from './Icons';
import { UserRole } from '../types';
import { useAppContext } from '../context/useAppContext';

interface TopbarProps {
    toggleTheme: () => void;
    theme: string;
    handleLogout: () => void;
    toggleTextSize: () => void;
    textSize: string;
    userRole: UserRole;
}

const Topbar: React.FC<TopbarProps> = ({ toggleTheme, theme, handleLogout, toggleTextSize, textSize, userRole }) => {
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const { state, setLanguage, t } = useAppContext();
    const { language } = state;

    const toggleLanguage = () => {
        setLanguage(prev => prev === 'en' ? 'bn' : 'en');
    };

    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentTime(new Date());
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    const getRolePanelName = (role: UserRole) => {
        switch (role) {
            case UserRole.ADMIN: return t.roleAdmin;
            case UserRole.RECEPTIONIST: return t.roleReceptionist;
            case UserRole.PRACTITIONER: return t.rolePractitioner;
            case UserRole.ACCOUNTANT: return t.roleAccountant;
            case UserRole.ASSISTANT: return t.roleAssistant;
            default: return 'User';
        }
    };

    return (
        <header className="hidden md:flex relative z-10 items-center justify-between h-16 bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg border-b border-slate-200/80 dark:border-slate-800/80 px-4 sm:px-6 flex-shrink-0">
            <div className="flex items-center">
                <h1 className="text-xl font-semibold text-slate-800 dark:text-slate-200">{getRolePanelName(userRole)} Panel</h1>
            </div>

            <div className="flex items-center space-x-2 sm:space-x-4">
                <div className="text-sm font-medium text-slate-600 dark:text-slate-300">
                    {currentTime.toLocaleDateString(language === 'bn' ? 'bn-BD' : 'en-US', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                    })}
                    {' | '}
                    {currentTime.toLocaleTimeString(language === 'bn' ? 'bn-BD' : 'en-US')}
                </div>
                <button
                    onClick={toggleLanguage}
                    className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-transform hover:scale-110 font-semibold"
                    aria-label="Toggle language"
                >
                    {language === 'bn' ? 'EN' : 'বাংলা'}
                </button>
                <button 
                    onClick={toggleTextSize} 
                    className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-transform hover:scale-110"
                    title={textSize === 'normal' ? t.fontLarge : t.fontNormal}
                    aria-label="Toggle text size"
                >
                    <IconFontSize className="w-6 h-6" />
                </button>
                <button 
                    onClick={toggleTheme} 
                    className="p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-transform hover:scale-110"
                    aria-label="Toggle theme"
                    title={theme === 'light' ? t.darkTheme : t.lightTheme}
                >
                    {theme === 'light' ? <IconMoon className="w-6 h-6" /> : <IconSun className="w-6 h-6" />}
                </button>
                
                {/* Notifications */}
                <div className="relative">
                     <button onClick={() => setNotificationsOpen(!notificationsOpen)} className="relative p-2 rounded-full text-slate-500 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-800 transition-transform hover:scale-110">
                        <IconBell className="w-6 h-6" />
                        <span className="absolute top-1 right-1 h-2.5 w-2.5 bg-red-500 rounded-full border-2 border-white dark:border-slate-900/70"></span>
                    </button>
                    {notificationsOpen && (
                        <div className="absolute right-0 w-80 mt-2 py-2 bg-white dark:bg-slate-800 rounded-lg shadow-xl border dark:border-slate-700" onMouseLeave={() => setNotificationsOpen(false)}>
                            <div className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200">Notifications</div>
                            <div className="divide-y divide-slate-100 dark:divide-slate-700">
                                <a href="#" className="block px-4 py-3 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">New appointment request received.</a>
                                <a href="#" className="block px-4 py-3 text-sm text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">Patient #123 has checked in.</a>
                            </div>
                        </div>
                    )}
                </div>

                {/* Profile Dropdown */}
                <div className="relative">
                    <button onClick={() => setDropdownOpen(!dropdownOpen)} className="flex items-center space-x-2">
                        <img className="h-9 w-9 rounded-full object-cover ring-2 ring-offset-2 ring-offset-white dark:ring-offset-slate-900/70 ring-primary-500" src="https://i.pravatar.cc/150?u=admin" alt="User avatar" />
                        <span className="hidden sm:block font-medium text-slate-700 dark:text-slate-300">Admin User</span>
                    </button>
                    {dropdownOpen && (
                        <div className="absolute right-0 w-48 mt-2 py-2 bg-white dark:bg-slate-800 rounded-lg shadow-xl border dark:border-slate-700" onMouseLeave={() => setDropdownOpen(false)}>
                            <a href="#" className="block px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">Profile</a>
                            <button onClick={handleLogout} className="w-full text-left flex items-center px-4 py-2 text-sm text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700">
                                <IconLogOut className="w-4 h-4 mr-2" />
                                {t.logout}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Topbar;
