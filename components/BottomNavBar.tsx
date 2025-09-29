import React, { useState, Fragment } from 'react';
import { View, UserRole } from '../types';
import { IconDashboard, IconCalendar, IconUsers, IconSettings, IconMenu, IconLogOut, IconCheckCircle, IconX, IconBarChart, IconUser, IconSun, IconMoon, IconFontSize, IconDollarSign, IconBox, IconShield } from './Icons';
import { useAppContext } from '../context/useAppContext';

interface NavItem {
    view: View;
    label: string;
    icon: React.FC<{ className?: string }>;
}

interface BottomNavBarProps {
    navItems: NavItem[];
    moreMenuItems: NavItem[];
    navigate: (view: View) => void;
    userRole: UserRole;
    currentView: View;
    handleLogout: () => void;
    toggleTheme: () => void;
    theme: string;
    toggleTextSize: () => void;
    textSize: string;
    onSelectPractitioner: (practitionerId: string) => void;
}

const NavButton: React.FC<{
    item: NavItem;
    isActive: boolean;
    onClick: () => void;
}> = ({ item, isActive, onClick }) => (
    <button
        onClick={onClick}
        className={`flex flex-col items-center justify-center flex-1 h-full transition-colors duration-200 group ${
            isActive ? 'text-primary-600 dark:text-primary-400' : 'text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400'
        }`}
    >
        <div className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors duration-200 ${isActive ? 'bg-primary-500/10' : ''}`}>
            <item.icon className="w-6 h-6 mb-1" />
            <span className={`text-xs font-bold`}>{item.label}</span>
        </div>
    </button>
);

const BottomNavBar: React.FC<BottomNavBarProps> = ({ navItems, moreMenuItems, navigate, userRole, currentView, handleLogout, toggleTheme, theme, toggleTextSize, textSize, onSelectPractitioner }) => {
    const [isMoreMenuOpen, setMoreMenuOpen] = useState(false);
    const { t } = useAppContext();

    const handleProfileClick = () => {
        // A mock ID for the currently logged-in practitioner.
        // In a real app, this would come from user context/state.
        const currentPractitionerId = 'PR001'; 
        onSelectPractitioner(currentPractitionerId);
        setMoreMenuOpen(false);
    };

    return (
        <Fragment>
            <div className="md:hidden fixed bottom-4 left-4 right-4 z-30 h-20">
                <nav className="relative h-full bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-xl rounded-2xl shadow-2xl shadow-slate-400/20 dark:shadow-black/50 border border-white/50 dark:border-slate-800/50">
                    <div className="flex justify-around items-center h-full px-2">
                        {navItems.slice(0, 4).map((item, index) => (
                           <Fragment key={item.view}>
                             <NavButton item={item} isActive={currentView === item.view} onClick={() => navigate(item.view)} />
                             {index < navItems.slice(0, 4).length - 1 && <div className="w-px h-10 bg-slate-200 dark:bg-slate-700/50 rounded-full"></div>}
                           </Fragment>
                        ))}
                        
                        {(moreMenuItems.length > 0 || userRole === UserRole.PRACTITIONER) && navItems.length > 0 && (
                            <div className="w-px h-10 bg-slate-200 dark:bg-slate-700/50 rounded-full"></div>
                        )}

                        <button
                            onClick={() => setMoreMenuOpen(true)}
                            className="flex flex-col items-center justify-center flex-1 h-full text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400 transition-colors"
                        >
                           <div className="flex flex-col items-center justify-center p-2 rounded-xl">
                                <IconMenu className="w-6 h-6 mb-1" />
                                <span className="text-xs font-bold">{t.more}</span>
                           </div>
                        </button>
                    </div>
                </nav>
            </div>

            {/* Mobile "More" Menu Slide-over */}
            <div 
                className={`md:hidden fixed inset-0 z-40 transition-all duration-300 ease-in-out ${isMoreMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
                role="dialog" 
                aria-modal="true"
                aria-hidden={!isMoreMenuOpen}
            >
                {/* Backdrop */}
                <div 
                    className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ease-in-out ${isMoreMenuOpen ? 'opacity-100' : 'opacity-0'}`}
                    onClick={() => setMoreMenuOpen(false)}
                    aria-hidden="true"
                ></div>

                {/* Panel */}
                <div 
                    className={`fixed inset-y-0 right-0 w-full max-w-xs bg-slate-100/80 dark:bg-slate-900/80 backdrop-blur-xl p-6 shadow-xl transition-transform duration-300 ease-in-out flex flex-col ${isMoreMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}
                >
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-lg font-bold text-slate-800 dark:text-white">{t.menu}</h2>
                        <button onClick={() => setMoreMenuOpen(false)} className="p-2 rounded-full text-slate-500 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-700">
                            <IconX className="w-6 h-6" />
                            <span className="sr-only">{t.closeMenu}</span>
                        </button>
                    </div>
                    
                    <nav className="flex-grow flex flex-col">
                        <div className="flex-grow space-y-1">
                            {moreMenuItems.map(item => (
                                <a href="#" key={item.view} onClick={(e) => {e.preventDefault(); navigate(item.view); setMoreMenuOpen(false);}} className="flex items-center p-3 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800">
                                    <item.icon className="w-6 h-6 mr-4 text-primary-500"/>
                                    <span className="font-semibold text-base">{item.label}</span>
                                </a>
                            ))}

                            {userRole === UserRole.PRACTITIONER && (
                                <a href="#" onClick={(e) => { e.preventDefault(); handleProfileClick(); }} className="flex items-center p-3 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800">
                                    <IconUser className="w-6 h-6 mr-4 text-primary-500"/>
                                    <span className="font-semibold text-base">প্রোফাইল</span>
                                </a>
                            )}

                            <div className="pt-4 mt-2 border-t border-slate-200 dark:border-slate-700">
                                <h3 className="px-3 pb-2 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">ডিসপ্লে</h3>
                                <div className="space-y-1">
                                    <button onClick={toggleTheme} className="w-full flex items-center p-3 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800">
                                        {theme === 'light' ? <IconMoon className="w-6 h-6 mr-4 text-sky-400"/> : <IconSun className="w-6 h-6 mr-4 text-amber-500"/>}
                                        <span className="font-semibold text-base">{theme === 'light' ? t.darkTheme : t.lightTheme}</span>
                                    </button>
                                    <button onClick={toggleTextSize} className="w-full flex items-center p-3 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800">
                                        <IconFontSize className="w-6 h-6 mr-4 text-slate-500"/>
                                        <span className="font-semibold text-base">{textSize === 'normal' ? t.fontLarge : t.fontNormal}</span>
                                    </button>
                                </div>
                            </div>
                        </div>
                        
                        <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
                             <button onClick={handleLogout} className="w-full flex items-center p-3 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/50">
                                <IconLogOut className="w-6 h-6 mr-4"/>
                                <span className="font-semibold text-base">{t.logout}</span>
                            </button>
                        </div>
                    </nav>
                </div>
            </div>
        </Fragment>
    );
};

export default BottomNavBar;
