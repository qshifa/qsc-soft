import React, { useState, Fragment } from 'react';
import { View } from '../types';
import { IconDashboard, IconCalendar, IconUser, IconBookOpen, IconSun, IconMoon, IconLogOut, IconMenu, IconFontSize, IconX, IconSettings } from './Icons';
import { useAppContext } from '../context/useAppContext';

interface PatientHeaderProps {
    navigate: (view: View) => void;
    currentView: View;
    toggleTheme: () => void;
    theme: string;
    handleLogout: () => void;
    toggleTextSize: () => void;
    textSize: string;
    softwareLogoUrl?: string;
}


const PatientHeader: React.FC<PatientHeaderProps> = ({ navigate, currentView, toggleTheme, theme, handleLogout, toggleTextSize, textSize, softwareLogoUrl }) => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { state, dispatch, t } = useAppContext();
    const { language } = state;
    
    const toggleLanguage = () => {
        dispatch({ type: 'SET_LANGUAGE', payload: state.language === 'en' ? 'bn' : 'en' });
    };

    const desktopNavItems = [
        { view: View.PATIENT_DASHBOARD, label: t.dashboard },
        { view: View.APPOINTMENT_BOOKING, label: t.appointmentBooking },
        { view: View.PATIENT_PROFILE, label: t.patient }, // TODO: Add to translations
        { view: View.EDUCATIONAL_CONTENT, label: 'শিক্ষামূলক উপকরণ' }, // TODO: Add to translations
    ];

    const mobileNavItems = [
        { view: View.PATIENT_DASHBOARD, label: t.dashboard, icon: IconDashboard },
        { view: View.APPOINTMENT_BOOKING, label: t.appointmentBooking, icon: IconCalendar },
        { view: View.PATIENT_PROFILE, label: t.patient, icon: IconUser },
    ];

    const NavButton = ({ item, isMobile = false }: { item: { view: View; label: string; icon: React.FC<{className?: string}> }, isMobile?: boolean }) => {
        const isActive = currentView === item.view;
        return (
             <button
                onClick={() => navigate(item.view)}
                className={`flex flex-col items-center justify-center flex-1 h-full transition-colors duration-200 group ${
                    isActive ? 'text-primary-600 dark:text-primary-400' : 'text-slate-500 dark:text-slate-400 hover:text-primary-600 dark:hover:text-primary-400'
                }`}
            >
                <div className={`flex flex-col items-center justify-center p-2 rounded-xl transition-colors duration-200 ${isActive ? 'bg-primary-500/10' : ''}`}>
                    <item.icon className="w-6 h-6 mb-1" />
                    <span className="text-xs font-bold">{item.label}</span>
                </div>
            </button>
        );
    };

    return (
        <Fragment>
            {/* Desktop Header */}
            <header className="hidden md:flex bg-white/50 dark:bg-slate-900/50 backdrop-blur-lg shadow-sm sticky top-0 z-20 border-b border-slate-200/80 dark:border-slate-800/80">
                <div className="container mx-auto px-4 sm:px-6 py-4 flex justify-between items-center">
                    {softwareLogoUrl ? (
                        <img src={softwareLogoUrl} alt="Logo" className="h-10 object-contain" />
                    ) : (
                        <h1 className="text-xl font-bold text-primary-600 dark:text-primary-400">শিফা সেন্টার</h1>
                    )}
                    
                    <nav className="flex items-center space-x-6">
                        {desktopNavItems.map(item => (
                             <a 
                                key={item.label} 
                                href="#" 
                                onClick={(e) => {e.preventDefault(); navigate(item.view)}} 
                                className={`font-medium transition-colors ${currentView === item.view ? 'text-primary-600 dark:text-primary-400' : 'text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400'}`}
                            >
                               {item.label}
                             </a>
                        ))}
                        <div className="flex items-center space-x-1">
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
                         <button onClick={handleLogout} className="flex items-center text-slate-600 dark:text-slate-300 hover:text-primary-600 dark:hover:text-primary-400 transition-colors font-medium">
                            <IconLogOut className="w-5 h-5 mr-1" />
                            {t.logout}
                        </button>
                    </nav>
                </div>
            </header>
            
            {/* Mobile Bottom Navigation */}
             <div className="md:hidden fixed bottom-4 left-4 right-4 z-30 h-20">
                <nav className="relative h-full bg-slate-50/80 dark:bg-slate-950/80 backdrop-blur-xl rounded-2xl shadow-2xl shadow-slate-400/20 dark:shadow-black/50 border border-white/50 dark:border-slate-800/50">
                    <div className="flex justify-around items-center h-full px-2">
                        {mobileNavItems.map((item, index) => (
                           <Fragment key={item.view}>
                                <NavButton item={item} isMobile />
                                {index < mobileNavItems.length - 1 && <div className="w-px h-10 bg-slate-200 dark:bg-slate-700/50 rounded-full"></div>}
                           </Fragment>
                        ))}
                        <div className="w-px h-10 bg-slate-200 dark:bg-slate-700/50 rounded-full"></div>
                        <button
                            onClick={() => setMobileMenuOpen(true)}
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
                className={`md:hidden fixed inset-0 z-40 transition-all duration-300 ease-in-out ${mobileMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
                role="dialog" 
                aria-modal="true"
                aria-hidden={!mobileMenuOpen}
            >
                {/* Backdrop */}
                <div 
                    className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ease-in-out ${mobileMenuOpen ? 'opacity-100' : 'opacity-0'}`}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-hidden="true"
                ></div>

                {/* Panel */}
                <div 
                    className={`fixed inset-y-0 right-0 w-full max-w-xs bg-slate-100/80 dark:bg-slate-900/80 backdrop-blur-xl p-6 shadow-xl transition-transform duration-300 ease-in-out flex flex-col ${mobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}
                >
                    <div className="flex items-center justify-between mb-8">
                        <h2 className="text-lg font-bold text-slate-800 dark:text-white">{t.menu}</h2>
                        <button onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-full text-slate-500 hover:bg-slate-200 dark:text-slate-400 dark:hover:bg-slate-700">
                            <IconX className="w-6 h-6" />
                            <span className="sr-only">{t.closeMenu}</span>
                        </button>
                    </div>
                    
                    <nav className="flex-grow flex flex-col">
                        <div className="flex-grow space-y-1">
                            <a href="#" onClick={(e) => {e.preventDefault(); navigate(View.PATIENT_PROFILE); setMobileMenuOpen(false);}} className="flex items-center p-3 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800">
                                <IconUser className="w-6 h-6 mr-4 text-primary-500"/>
                                <span className="font-semibold text-base">{t.patient}</span>
                            </a>
                            <a href="#" onClick={(e) => {e.preventDefault(); navigate(View.EDUCATIONAL_CONTENT); setMobileMenuOpen(false);}} className="flex items-center p-3 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800">
                                <IconBookOpen className="w-6 h-6 mr-4 text-primary-500"/>
                                <span className="font-semibold text-base">শিক্ষামূলক</span>
                            </a>

                            <div className="pt-4 mt-2 border-t border-slate-200 dark:border-slate-700">
                                <h3 className="px-3 pb-2 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">ডিসপ্লে</h3>
                                <div className="space-y-1">
                                    <button onClick={toggleLanguage} className="w-full flex items-center p-3 rounded-lg text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800">
                                        <span className="w-6 h-6 mr-4 text-slate-500 font-bold">{language === 'bn' ? 'EN' : 'BN'}</span>
                                        <span className="font-semibold text-base">{language === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন'}</span>
                                    </button>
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

export default PatientHeader;
