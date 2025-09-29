import React, { useState, useEffect, useRef } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { UserRole, View, Patient, Appointment, AdditionalMember, User, Task, FormField, FormFieldType, EducationalArticle } from './types';
import PatientRegistration from './pages/PatientRegistration';
import PatientDashboard from './pages/PatientDashboard';
import AdminDashboard from './pages/AdminDashboard';
import ReceptionDashboard from './pages/ReceptionDashboard';
import PractitionerDashboard from './pages/PractitionerDashboard';
import AppointmentBooking from './pages/AppointmentBooking';
import Appointments from './pages/Appointments';
import CheckInVerification from './pages/PatientVerification';
import Login from './pages/Login';
import Registration from './pages/Registration';
import PatientDetails from './pages/PatientDetails';
import { IconSun, IconMoon, IconUser, IconStethoscope, IconCalculator, IconBriefcase, IconShield, IconFontSize, IconClipboardList, IconX, IconDashboard, IconCalendar, IconCheckCircle, IconFileText, IconDollarSign, IconBarChart, IconBox, IconSettings, IconBookOpen } from './components/Icons';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import PatientSidebar from './components/PatientSidebar';
import AdminPatients from './pages/AdminPatients';
import AdminAppointments from './pages/AdminAppointments';
import Finance from './pages/Finance';
import Inventory from './pages/Inventory';
import Reports from './pages/Reports';
import SystemSettings from './pages/SystemSettings';
import AuditLog from './pages/AuditLog';
import DiagnosisForm from './pages/DiagnosisForm';
import PrescriptionGenerator from './pages/PrescriptionGenerator';
import PatientEdit from './pages/PatientEdit';
import PrintToken from './components/PrintToken';
import PractitionerProfile from './pages/PractitionerProfile';
import BottomNavBar from './components/BottomNavBar';
import ConfirmationModal from './components/ConfirmationModal';
import EducationalContent from './pages/EducationalContent';
import ErrorModal from './components/ErrorModal';
import { useAppContext } from './context/useAppContext';
import { useAuth } from './context/AuthContext';
import Toast, { ToastType } from './components/Toast';

interface RoleCardProps {
    role: UserRole;
    title: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    colorClass: string;
    onClick: (role: UserRole) => void;
    enterText: string;
}

const RoleCard: React.FC<RoleCardProps> = ({ role, title, description, icon: Icon, colorClass, onClick, enterText }) => (
    <button
        onClick={() => onClick(role)}
        className={`group relative p-8 w-full text-left bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 overflow-hidden border border-slate-200 dark:border-slate-700/50`}
    >
        <div className={`absolute -top-10 -right-10 w-32 h-32 rounded-full bg-gradient-to-br ${colorClass} opacity-10 dark:opacity-20 group-hover:opacity-20 dark:group-hover:opacity-30 transition-opacity duration-300`}></div>
        <div className="relative z-10 flex flex-col items-start h-full">
            <div className={`p-3 rounded-xl bg-gradient-to-br ${colorClass} text-white shadow-lg`}>
                 <Icon className="w-8 h-8" />
            </div>
            <h2 className="mt-6 text-2xl font-bold text-slate-800 dark:text-white">{title}</h2>
            <p className="mt-2 text-base text-slate-500 dark:text-slate-400 flex-grow">{description}</p>
            <span className="mt-6 text-sm font-bold text-primary-600 dark:text-primary-400 group-hover:underline flex items-center">
                {enterText} <span className="ml-1 transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
            </span>
        </div>
    </button>
);

const SecurityTip: React.FC = () => {
    const { t } = useAppContext();
    const [isVisible, setIsVisible] = useState(true);
    const [isClosing, setIsClosing] = useState(false);
    const [currentIndex, setCurrentIndex] = useState(0);

    const tips = [
        t.securityTip1,
        t.securityTip2,
        t.securityTip3,
    ];

    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => setIsVisible(false), 300); // match animation duration
    };

    const handleNext = () => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % tips.length);
    };

    const handlePrev = () => {
        setCurrentIndex((prevIndex) => (prevIndex - 1 + tips.length) % tips.length);
    };

    if (!isVisible) {
        return null;
    }

    const ChevronLeft = ({ className }: { className?: string }) => (
      <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="15 18 9 12 15 6"></polyline>
      </svg>
    );
    const ChevronRight = ({ className }: { className?: string }) => (
      <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="9 18 15 12 9 6"></polyline>
      </svg>
    );

    return (
        <div className={`fixed bottom-4 right-4 max-w-sm p-4 bg-slate-50 dark:bg-slate-800 border-l-4 border-primary-500 rounded-lg shadow-2xl z-20 ${isClosing ? 'animate-fade-out-down' : 'animate-fade-in-up'}`}>
            <div className="flex">
                <div className="flex-shrink-0">
                    <IconShield className="h-6 w-6 text-primary-500" />
                </div>
                <div className="ml-3 flex-grow">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{t.securityTip}</p>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{tips[currentIndex]}</p>
                </div>
                <div className="ml-4 -mr-1 flex-shrink-0 flex flex-col items-center justify-between">
                    <button onClick={handleClose} className="p-1 rounded-full text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                        <IconX className="w-4 h-4" />
                    </button>
                    <div className="flex items-center mt-2">
                        <button onClick={handlePrev} className="p-1 rounded-full text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button onClick={handleNext} className="p-1 rounded-full text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};


const App = () => {
  const { state, dispatch, t, showToast, onSelectPatient, onSpecialCheckIn } = useAppContext();
  const { user, logout } = useAuth(); // Get user and logout from AuthContext
  const navigate = useNavigate(); // Get react-router-dom's navigate function

  const {
      patients,
      appointments,
      inventory,
      auditLogs,
      users,
      tasks,
      articles,
      practitioners,
      rolePermissions,
      formStructures,
      tokenSettings,
      brandingSettings,
      agreementSettings,
      announcementSettings,
      practitionerInstructions,
      chiefComplaintsList,
      diagnosesList,
      language,
      loading, // Access loading from global state
      toast, // Access toast from global state
  } = state;

  const userRole = user?.role || null; // Derive userRole from AuthContext user
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  const [textSize, setTextSize] = useState(localStorage.getItem('textSize') || 'normal');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(null);
  const [selectedAppointmentId, setSelectedAppointmentId] = useState<string | null>(null);
  const [selectedPractitionerId, setSelectedPractitionerId] = useState<string | null>(null);
  const [currentlyCalledPatientId, setCurrentlyCalledPatientId] = useState<string | null>(null);
  const [audioToPlay, setAudioToPlay] = useState<string | null>(null);
  
  const [callingState, setCallingState] = useState<{ appointmentId: string; timerId: ReturnType<typeof setTimeout>; callCount: 1 | 2; } | null>(null);

  const [appointmentToPrintId, setAppointmentToPrintId] = useState<string | null>(null);

  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
  const [modalContent, setModalContent] = useState<{
      title: string;
      message: React.ReactNode;
      onConfirm: () => void;
      confirmText: string;
      variant?: 'danger' | 'warning';
  } | null>(null);

  const [error, setError] = useState<Error | null>(null);
  const [isErrorModalOpen, setIsErrorModalOpen] = useState(false);

  const cancellationReasonRef = useRef('');

  // Removed currentView state, relying on react-router-dom's location for active view
  
  const openConfirmationModal = (title: string, message: React.ReactNode, onConfirm: () => void, confirmText: string, variant: 'danger' | 'warning' = 'danger') => {
    setModalContent({ title, message, onConfirm, confirmText, variant });
    setIsConfirmationModalOpen(true);
  };
  
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle('text-size-large', textSize === 'large');
    localStorage.setItem('textSize', textSize);
  }, [textSize]);

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem('language', language);
  }, [language]);

  useEffect(() => {
    const handleError = (event: ErrorEvent) => {
      setError(event.error);
      setIsErrorModalOpen(true);
    };

    window.addEventListener('error', handleError);

    return () => {
      window.removeEventListener('error', handleError);
    };
  }, []);

   useEffect(() => {
        const favicon = document.getElementById('favicon');
        if (favicon && brandingSettings.faviconUrl) {
            favicon.setAttribute('href', brandingSettings.faviconUrl);
        }
    }, [brandingSettings.faviconUrl]);

  const toggleTheme = () => {
    setTheme(prevTheme => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const toggleTextSize = () => {
    setTextSize(prevSize => (prevSize === 'normal' ? 'large' : 'normal'));
  };
  
  const toggleLanguage = () => {
    dispatch({ type: 'SET_LANGUAGE', payload: state.language === 'en' ? 'bn' : 'en' });
  };

  const handleNavigate = (view: View) => {
    navigate(viewToPath(view));
  };

  const getAllNavItems = (role: UserRole) => {
    const allNavItems = [
        // Dashboards
        { view: View.ADMIN_DASHBOARD, label: t.dashboard, icon: IconDashboard, roles: [UserRole.ADMIN] },
        { view: View.RECEPTION_DASHBOARD, label: t.dashboard, icon: IconDashboard, roles: [UserRole.RECEPTIONIST, UserRole.ASSISTANT] },
        { view: View.PRACTITIONER_DASHBOARD, label: t.dashboard, icon: IconDashboard, roles: [UserRole.PRACTITIONER] },
        { view: View.PATIENT_DASHBOARD, label: t.dashboard, icon: IconDashboard, roles: [UserRole.PATIENT] },

        // Patient
        { view: View.APPOINTMENT_BOOKING, label: t.appointmentBooking, icon: IconCalendar, roles: [UserRole.PATIENT] },
        { view: View.EDUCATIONAL_CONTENT, label: 'Educational Content', icon: IconBookOpen, roles: [UserRole.PATIENT] },
        
        // Admin & Receptionist
        { view: View.ADMIN_APPOINTMENTS, label: t.appointments, icon: IconCalendar, roles: [UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.ASSISTANT] },
        { view: View.CHECKIN_VERIFICATION, label: t.checkIn, icon: IconCheckCircle, roles: [UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.ASSISTANT] },
        { view: View.ADMIN_PATIENTS, label: t.patients, icon: IconUser, roles: [UserRole.ADMIN, UserRole.RECEPTIONIST, UserRole.ASSISTANT] },
        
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
    return allNavItems.filter(item => item.roles.includes(role));
  };

  // Helper to map View enum to string paths
  const viewToPath = (view: View, id?: string): string => {
    switch (view) {
      case View.PATIENT_DASHBOARD: return '/patient-dashboard';
      case View.RECEPTION_DASHBOARD: return '/reception-dashboard';
      case View.PRACTITIONER_DASHBOARD: return '/practitioner-dashboard';
      case View.ADMIN_DASHBOARD: return '/admin-dashboard';
      case View.FINANCE: return '/finance';
      case View.PATIENT_REGISTRATION: return '/patient-registration';
      case View.APPOINTMENT_BOOKING: return '/appointment-booking';
      case View.APPOINTMENTS: return '/appointments'; // Keep for backward compatibility
      case View.ADMIN_APPOINTMENTS: return '/admin/appointments'; // New route for AdminAppointments
      case View.CHECKIN_VERIFICATION: return '/checkin-verification';
      case View.PATIENT_DETAILS: return id ? `/patient-details/${id}` : '/patient-details';
      case View.PATIENT_MANAGEMENT: return '/patient-management'; // Keep for backward compatibility
      case View.ADMIN_PATIENTS: return '/admin/patients'; // New route for AdminPatients
      case View.INVENTORY: return '/inventory';
      case View.REPORTS: return '/reports';
      case View.SYSTEM_SETTINGS: return '/system-settings';
      case View.AUDIT_LOG: return '/audit-log';
      case View.DIAGNOSIS_FORM: return '/diagnosis-form';
      case View.PRESCRIPTION_GENERATOR: return '/prescription-generator';
      case View.PRACTITIONER_EDIT: return id ? `/practitioner-edit/${id}` : '/practitioner-edit'; // Added for consistency
      case View.PATIENT_EDIT: return id ? `/patient-edit/${id}` : '/patient-edit';
      case View.PRACTITIONER_PROFILE: return id ? `/practitioner-profile/${id}` : '/practitioner-profile';
      case View.EDUCATIONAL_CONTENT: return '/educational-content';
      case View.LOGIN:
      case View.LOGIN_FORM: return '/login';
      default: return '/';
    }
  };

  const handleRoleSelect = (role: UserRole) => {
    // Update the currentUser in AuthContext with the selected role
    if (user) {
      // This would typically involve an API call to update the user's role on the backend
      // and then updating the user object in AuthContext. For now, we'll simulate.
      // In a real app, you might have a `updateUserRole` function in AuthContext.
      // For this task, we'll assume the user object in AuthContext is updated after login
      // and the role is already set. If not, a dispatch to AuthContext would be needed.
      // Since the user object is already in AuthContext, we don't need to update AppContext's currentUser.
      // The `userRole` derived from `useAuth()` will reflect the current user's role.
    } else {
      console.error("handleRoleSelect called but user is null.");
      navigate('/login');
      return;
    }
    // After selecting a role, navigate to the appropriate dashboard using react-router-dom
    if (role === UserRole.PATIENT) {
      navigate(viewToPath(View.PATIENT_DASHBOARD));
    } else if (role === UserRole.RECEPTIONIST || role === UserRole.ASSISTANT) {
      navigate(viewToPath(View.RECEPTION_DASHBOARD));
    } else if (role === UserRole.PRACTITIONER) {
      navigate(viewToPath(View.PRACTITIONER_DASHBOARD));
    } else if (role === UserRole.ADMIN) {
      navigate(viewToPath(View.ADMIN_DASHBOARD));
    } else if (role === UserRole.ACCOUNTANT) {
      navigate(viewToPath(View.FINANCE));
    }
  };
  
  const handleLogout = () => {
    logout(); // Clear authentication token from AuthContext
    navigate('/login'); // Redirect to login page using react-router-dom
  };

  // These functions are now provided by context, but App.tsx still needs to define how they navigate
  const handleSelectPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
    navigate(viewToPath(View.PATIENT_DETAILS, patientId));
  };

  const handleSpecialCheckIn = (patientId: string) => {
    // This will trigger the toast from context, but also needs to handle navigation or modal opening
    onSpecialCheckIn(patientId); // Call the context function
    // Optionally, navigate or open a modal here if needed
  };

  const handleSelectPractitioner = (practitionerId: string) => {
    setSelectedPractitionerId(practitionerId);
    navigate(viewToPath(View.PRACTITIONER_PROFILE, practitionerId));
  };

  const handleStartDiagnosis = (appointmentId: string) => {
    const app = appointments.find(a => a.id === appointmentId);
    if (app) {
        setSelectedAppointmentId(appointmentId);
        setSelectedPatientId(app.patientId); // Keep this for potential future use or consistency
        if (callingState?.appointmentId === appointmentId) {
            clearTimeout(callingState.timerId);
            setCallingState(null);
            setCurrentlyCalledPatientId(null);
        }
        dispatch({ type: 'SET_APPOINTMENTS', payload: state.appointments.map(a => a.id === appointmentId ? { ...app, status: 'In Progress', callCount: 0 } : app) });
        navigate(viewToPath(View.DIAGNOSIS_FORM));
    } else {
        showToast("ত্রুটি: অ্যাপয়েন্টমেন্ট খুঁজে পাওয়া যায়নি。", "error");
    }
  };

  const handleGeneratePrescription = (appointmentId: string) => {
    const app = appointments.find(a => a.id === appointmentId);
    if (app) {
        setSelectedAppointmentId(appointmentId);
        setSelectedPatientId(app.patientId); // Keep this for potential future use or consistency
        navigate(viewToPath(View.PRESCRIPTION_GENERATOR));
    } else {
        showToast("ত্রুটি: অ্যাপয়েন্টমেন্ট খুঁজে পাওয়া যায়নি。", "error");
    }
  };
  
  const handleEditPatient = (patientId: string) => {
    setSelectedPatientId(patientId);
    navigate(viewToPath(View.PATIENT_EDIT, patientId));
  };

  const handleUpdatePatient = (updatedPatient: Patient) => {
    const originalPatient = patients.find(p => p.id === updatedPatient.id);
    if (!originalPatient) {
        showToast("ত্রুটি: রোগীর ডেটা খুঁজে পাওয়া যায়নি。", "error");
        return;
    }

    const contactInfoChanged = originalPatient.mobile !== updatedPatient.mobile || originalPatient.emergencyContact !== updatedPatient.emergencyContact;

    const performUpdate = () => {
        dispatch({
            type: 'SET_PATIENTS',
            payload: state.patients.map(p => (p.id === updatedPatient.id ? updatedPatient : p))
        });
        dispatch({
            type: 'SET_APPOINTMENTS',
            payload: state.appointments.map(app => (app.patientId === updatedPatient.id ? { ...app, patientName: updatedPatient.name } : app))
        });
        showToast('রোগীর তথ্য সফলভাবে আপডেট হয়েছে।', 'success');
        navigate(viewToPath(View.ADMIN_PATIENTS)); // Changed to ADMIN_PATIENTS
    };

    if (contactInfoChanged) {
        openConfirmationModal(
            'যোগাযোগের তথ্য পরিবর্তন নিশ্চিত করুন',
            <>
                <p>আপনি <span className="font-semibold">{originalPatient.name}</span>-এর যোগাযোগের তথ্য পরিবর্তন করছেন।</p>
                <ul className="list-disc list-inside my-2 text-left text-sm bg-slate-100 dark:bg-slate-700 p-2 rounded-md">
                    {originalPatient.mobile !== updatedPatient.mobile && <li>মোবাইল: <span className="line-through">{originalPatient.mobile}</span> &rarr; <span className="font-bold">{updatedPatient.mobile}</span></li>}
                    {originalPatient.emergencyContact !== updatedPatient.emergencyContact && <li>জরুরী যোগাযোগ: <span className="line-through">{originalPatient.emergencyContact}</span> &rarr; <span className="font-bold">{updatedPatient.emergencyContact}</span></li>}
                </ul>
                <p>দয়া করে নিশ্চিত করুন যে এই পরিবর্তনটি সঠিক এবং একটি বিশ্বস্ত উৎস থেকে এসেছে।</p>
            </>,
            performUpdate,
            'হ্যাঁ, নিশ্চিত করুন',
            'warning'
        );
    } else {
        performUpdate();
    }
  };

    const handlePatientCheckIn = (appointmentId: string) => {
        const appointment = appointments.find(a => a.id === appointmentId);
        if (!appointment) {
            showToast("ত্রুটি: অ্যাপয়েন্টমেন্ট খুঁজে পাওয়া যায়নি। চেক-IN ব্যর্থ হয়েছে。", "error");
            return;
        }

        if (appointment.status === 'Checked-in' || appointment.status === 'Completed') {
            showToast(`রোগী '${appointment.patientName}' ইতিমধ্যে চেক-IN করেছেন। সিরিয়াল নম্বর: ${appointment.serialNumber}`, 'error');
            return;
        }

        openConfirmationModal(
            'চেক-ইন নিশ্চিত করুন',
            <>আপনি কি নিশ্চিত যে <span className="font-semibold">{appointment.patientName}</span>-কে চেক-ইন করতে চান? এটি করলে রোগীকে একটি সিরিয়াল নম্বর দেওয়া হবে এবং তিনি অপেক্ষমাণ তালিকায় যুক্ত হবেন।</>,
            () => {
                const isReturningForTreatment = appointment.treatmentStatus === 'Incomplete';
                const today = new Date().toDateString();
                const maxSerialToday = appointments
                    .filter(a => new Date(a.date).toDateString() === today && a.serialNumber)
                    .reduce((max, a) => Math.max(max, a.serialNumber!), 0);
                
                const newSerialNumber = isReturningForTreatment ? undefined : maxSerialToday + 1;

        dispatch({
            type: 'SET_APPOINTMENTS',
            payload: appointments.map(app =>
                app.id === appointmentId
                ? { ...app, status: 'Checked-in', serialNumber: newSerialNumber }
                : app
            )
        });
        if (newSerialNumber) {
            showToast(`রোগী সফলভাবে চেক-IN করেছেন। সিরিয়াল নম্বর: ${newSerialNumber}`, 'success');
        } else {
            showToast(`অসম্পূর্ণ চিকিৎসার জন্য রোগী '${appointment.patientName}' সফলভাবে চেক-IN করেছেন。`, 'success');
        }
    },
    'হ্যাঁ, চেক-IN করুন',
    'warning'
);
};

    const handleAppointmentStatusChange = (appointmentId: string, newStatus: Appointment['status']) => {
        const appointment = appointments.find(a => a.id === appointmentId);
        if (!appointment) {
            showToast("ত্রুটি: অ্যাপয়েন্টমেন্ট খুঁজে পাওয়া যায়নি। স্ট্যাটাস পরিবর্তন ব্যর্থ হয়েছে。", "error");
            return;
        }

        if (newStatus === 'Checked-in') {
            handlePatientCheckIn(appointmentId);
            return;
        }

        const statusTranslations: { [key in Appointment['status']]: string } = {
            'Pending': t.statusPending, 'Confirmed': t.statusConfirmed, 'Verified': t.statusVerified,
            'Checked-in': t.statusCheckedIn, 'Completed': t.statusCompleted, 'Cancelled': t.statusCancelled,
            'In Progress': t.statusInProgress
        };
        const translatedStatus = statusTranslations[newStatus] || newStatus;
        
        let message: React.ReactNode;
        let onConfirmAction: () => void;
        let title = `স্ট্যাটাস পরিবর্তন নিশ্চিত করুন`;
        let confirmText = `হ্যাঁ, পরিবর্তন করুন`;
        let variant: 'danger' | 'warning' = 'warning';

        if (newStatus === 'Cancelled') {
            cancellationReasonRef.current = ''; // Reset ref
            title = 'অ্যাপয়েন্টমেন্ট বাতিল নিশ্চিত করুন';
            confirmText = 'হ্যাঁ, বাতিল করুন';
            variant = 'danger';
            
            message = (
                <div className="space-y-3 text-left">
                    <p>আপনি কি নিশ্চিত যে <span className="font-semibold">{appointment.patientName}</span>-এর অ্যাপয়েন্টমেন্টটি বাতিল করতে চান?</p>
                    <div>
                        <label htmlFor="cancellationReason" className="label-class text-sm !mb-1">বাতিলের কারণ (আবশ্যক)</label>
                        <textarea
                            id="cancellationReason"
                            rows={2}
                            className="input-class w-full"
                            placeholder="e.g., রোগী উপস্থিত হননি"
                            onChange={(e) => (cancellationReasonRef.current = e.target.value)}
                            autoFocus
                        />
                    </div>
                    <p className="text-xs text-slate-500">এই পদক্ষেপটি ফেরানো যাবে না।</p>
                </div>
            );

            onConfirmAction = () => {
                const reason = cancellationReasonRef.current.trim();
                if (!reason) {
                    showToast('বাতিলের কারণ উল্লেখ করা আবশ্যক।', 'error');
                    return; 
                }
                dispatch({
                    type: 'SET_APPOINTMENTS',
                    payload: appointments.map(app => (app.id === appointmentId ? { ...app, status: 'Cancelled', cancellationReason: reason } : app))
                });
                showToast(`অ্যাপয়েন্টমেন্ট সফলভাবে বাতিল করা হয়েছে।`, 'success');
                console.log(`[Email Simulation] Sending cancellation email for appointment ${appointmentId}.`);
            };

        } else {
            message = <>আপনি কি নিশ্চিত যে স্ট্যাটাসটি পরিবর্তন করে '<span className="font-semibold">{translatedStatus}</span>' করতে চান?</>;
            onConfirmAction = () => {
                dispatch({
                    type: 'SET_APPOINTMENTS',
                    payload: appointments.map(app => (app.id === appointmentId ? { ...app, status: newStatus } : app))
                });
                showToast(`স্ট্যাটাস সফলভাবে '${translatedStatus}'-এ পরিবর্তিত হয়েছে।`, 'success');
                if (newStatus === 'Verified' || newStatus === 'Confirmed') {
                    console.log(`[Email Simulation] Sending status update email for appointment ${appointmentId} to status ${newStatus}.`);
                }
            };
        }
        
        openConfirmationModal(
            title, 
            message,
            onConfirmAction,
            confirmText,
            variant
        );
    };

    const handleAcceptPayment = (appointmentId: string) => {
        const appointment = appointments.find(a => a.id === appointmentId);
        if (!appointment) {
            showToast("ত্রুটি: অ্যাপয়েন্টমেন্ট খুঁজে পাওয়া যায়নি। পেমেন্ট গ্রহণ ব্যর্থ হয়েছে。", "error");
            return;
        }
        const totalFee = (appointment.consultationFee || 0) + (appointment.treatmentFee || 0);

        openConfirmationModal(
            'পেমেন্ট গ্রহণ নিশ্চিত করুন',
            <>আপনি কি নিশ্চিত যে <span className="font-semibold">{appointment.patientName}</span>-এর থেকে <span className="font-semibold">৳{totalFee.toLocaleString(language === 'bn' ? 'bn-BD' : 'en-US')}</span> পেমেন্ট গ্রহণ করতে চান?</>,
            () => {
                let respondedToCall = false;
                if (callingState && callingState.appointmentId === appointmentId) {
                    clearTimeout(callingState.timerId);
                    setCallingState(null);
                    setCurrentlyCalledPatientId(null);
                    showToast(`'${appointment.patientName}' ডাকে সাড়া দিয়েছেন এবং পেমেন্ট করেছেন।`, 'success');
                    respondedToCall = true;
                } else {
                    showToast('পেমেন্ট সফলভাবে গ্রহণ করা হয়েছে।', 'success');
                }
                
                dispatch({
                    type: 'SET_APPOINTMENTS',
                    payload: appointments.map(app => (app.id === appointmentId ? { 
                        ...app, 
                        paymentStatus: 'Paid', 
                        amountPaid: totalFee,
                        ...(respondedToCall && { callCount: 0 }) 
                    } : app))
                });
            },
            'হ্যাঁ, গ্রহণ করুন',
            'warning'
        );
    };


    const handleBookAppointment = (newAppointmentData: Omit<Appointment, 'id' | 'patientName' | 'qrCodeData'>): Appointment | undefined => {
        const patient = patients.find(p => p.id === newAppointmentData.patientId);
        if (!patient) {
            showToast("ত্রুটি: রোগী খুঁজে পাওয়া যায়নি!", 'error');
            return;
        }
        
        if (patient.missedAppointmentCount && patient.missedAppointmentCount > 0 && !newAppointmentData.reasonForRebooking) {
             showToast("পূর্ববর্তী অ্যাপয়েন্টমেন্ট অনুপস্থিতির জন্য কারণ উল্লেখ করুন。", 'error');
            return;
        }

        const newId = `APP-${Date.now()}`;
        const consultationFee = 500 + (newAppointmentData.additionalMembers?.length || 0) * 500;

        const newAppointment: Appointment = {
            ...newAppointmentData,
            id: newId,
            patientName: patient.name,
            qrCodeData: JSON.stringify({ appointmentId: newId, patientId: patient.id }),
            paymentStatus: 'Pending',
            consultationFee: consultationFee,
            treatmentStatus: 'Not Required',
            selectedChiefComplaints: newAppointmentData.selectedChiefComplaints,
        };

        dispatch({ type: 'SET_APPOINTMENTS', payload: [...appointments, newAppointment] });
        return newAppointment;
    };

  const handleUpdateAppointmentNotes = (appointmentId: string, newNotes: string) => {
        dispatch({
            type: 'SET_APPOINTMENTS',
            payload: appointments.map(app => (app.id === appointmentId ? { ...app, notes: newNotes } : app))
        });
        showToast('নোট সফলভাবে সংরক্ষণ করা হয়েছে。', 'success');
    };

    const handleAddNewPatient = () => {
        navigate(viewToPath(View.PATIENT_REGISTRATION));
    };

    const handleRequestPrintToken = (appointmentId: string) => {
        setAppointmentToPrintId(appointmentId);
    };

const handleUpdateAttendeeStatus = (appointmentId: string, memberId: string, newStatus: AdditionalMember['status']) => {
const appointment = appointments.find(a => a.id === appointmentId);
const member = appointment?.additionalMembers?.find(m => m.id === memberId);
if (!appointment || !member) {
    showToast("ত্রুটি: অ্যাপয়েন্টমেন্ট বা সদস্য খুঁজে পাওয়া যায়নি。", "error");
    return;
}

const actionText = newStatus === 'Approved' ? 'অনুমোদন' : 'বাতিল';
const message = newStatus === 'Approved'
    ? <>আপনি কি নিশ্চিত যে <span className="font-semibold">{member.name}</span>-কে অনুমোদন করতে চান? এটি করলে মোট কনসাল্টেশন ফি আপডেট করা হবে।</>
    : <>আপনি কি নিশ্চিত যে <span className="font-semibold">{member.name}</span>-কে বাতিল করতে চান?</>;

openConfirmationModal(
    `সদস্যের স্ট্যাটাস পরিবর্তন নিশ্চিত করুন`,
    message,
    () => {
        dispatch({
            type: 'SET_APPOINTMENTS',
            payload: appointments.map(app => {
                if (app.id === appointmentId && app.additionalMembers) {
                    const updatedMembers = app.additionalMembers.map(m => 
                        m.id === memberId ? { ...m, status: newStatus } : m
                    );
                    const approvedCount = updatedMembers.filter(m => m.status === 'Approved').length;
                    const newFee = 500 * (1 + approvedCount);
                    return { ...app, additionalMembers: updatedMembers, consultationFee: newFee };
                }
                return app;
            })
        });
        showToast('সদস্যের স্ট্যাটাস সফলভাবে আপডেট করা হয়েছে。', 'success');
    },
    `হ্যাঁ, ${actionText} করুন`,
    newStatus === 'Rejected' ? 'danger' : 'warning'
);
};

const handleSaveDiagnosis = (data: {
    appointmentId: string;
    chiefComplaints: string;
    diagnosis: string;
    instructions: string[];
    treatmentStatus: Appointment['treatmentStatus'];
    treatmentFee?: number;
    amountPaidToday?: number;
}) => {
const actionText = data.treatmentStatus === 'Completed' ? 'সম্পন্ন' : 'অসম্পূর্ণ';
openConfirmationModal(
    'ডায়াগনোসিস সংরক্ষণ নিশ্চিত করুন',
    <>আপনি কি নিশ্চিত যে আপনি এই ডায়াগনোসিসটি সংরক্ষণ করতে চান? একবার সংরক্ষণ করা হলে, এটি রোগীর রেকর্ডের অংশ হয়ে যাবে। চিকিৎসার স্ট্যাটাস হিসেবে '<span className="font-semibold">{actionText}</span>' সেট করা হবে।</>,
    () => {
        dispatch({
            type: 'SET_APPOINTMENTS',
            payload: appointments.map(app => {
                if (app.id === data.appointmentId) {
                    const existingPaidAmount = app.amountPaid || 0;
                    const newPaidAmount = existingPaidAmount + (data.amountPaidToday || 0);

                    const totalFee = (app.consultationFee || 0) + (data.treatmentFee || 0);
                    const paymentStatus = newPaidAmount >= totalFee ? 'Paid' : newPaidAmount > 0 ? 'Partial' : 'Pending';

                    return {
                        ...app,
                        chiefComplaints: data.chiefComplaints,
                        diagnosis: data.diagnosis,
                        practitionerInstructions: data.instructions,
                        treatmentStatus: data.treatmentStatus,
                        treatmentFee: data.treatmentFee,
                        amountPaid: newPaidAmount,
                        paymentStatus: paymentStatus,
                        status: data.treatmentStatus === 'Completed' ? 'Completed' : app.status,
                    };
                }
                return app;
            })
        });
        navigate(viewToPath(View.PRACTITIONER_DASHBOARD));
        showToast('ডায়াগনোসিস সফলভাবে সংরক্ষণ করা হয়েছে。', 'success');
    },
    'হ্যাঁ, সংরক্ষণ করুন',
    'warning'
);
};

const handleSavePrescription = (updatedAppointment: Appointment) => {
dispatch({ type: 'SET_APPOINTMENTS', payload: appointments.map(app => app.id === updatedAppointment.id ? updatedAppointment : app) });
navigate(viewToPath(View.PRACTITIONER_DASHBOARD));
showToast('প্রেসক্রিপশন সফলভাবে সংরক্ষণ করা হয়েছে。', 'success');
}

const handleAddUser = (newUser: Omit<User, 'id'>) => {
const user: User = { ...newUser, id: `usr_${Date.now()}` };
dispatch({ type: 'SET_USERS', payload: [...users, user] });
showToast('ব্যবহারকারী সফলভাবে তৈরি হয়েছে。', 'success');
};

const handleUpdateUser = (updatedUser: User) => {
dispatch({ type: 'SET_USERS', payload: users.map(u => u.id === updatedUser.id ? updatedUser : u) });
showToast('ব্যবহারকারীর তথ্য সফলভাবে আপডেট হয়েছে。', 'success');
};

const handleDeleteUser = (userId: string) => {
const user = users.find(u => u.id === userId);
if (!user) {
    showToast("ত্রুটি: ব্যবহারকারী খুঁজে পাওয়া যায়নি。", "error");
    return;
}

openConfirmationModal(
    'ব্যবহারকারী মুছুন',
    <>আপনি কি নিশ্চিত যে আপনি <span className="font-semibold">{user.name}</span> নামের ব্যবহারকারীকে মুছে ফেলতে চান? এই পদক্ষেপটি ফেরানো যাবে না。</>,
    () => {
        dispatch({ type: 'SET_USERS', payload: users.filter(u => u.id !== userId) });
        showToast('ব্যবহারকারী সফলভাবে মুছে ফেলা হয়েছে。', 'success');
    },
    'হ্যাঁ, মুছে ফেলুন',
    'danger'
);
};

const handleResetUserPassword = (userId: string) => {
const user = users.find(u => u.id === userId);
if (!user) {
    showToast("ত্রুটি: ব্যবহারকারী খুঁজে পাওয়া যায়নি。", "error");
    return;
}

openConfirmationModal(
    'পাসওয়ার্ড রিসeট নিশ্চিত করুন',
    <>আপনি কি নিশ্চিত যে <span className="font-semibold">{user.name}</span>-এর পাসওয়ার্ড রিসeট করতে চান? একটি রিসeট লিঙ্ক তার ইমেইলে পাঠানো হবে。</>,
    () => {
        console.log(`[Simulation] Password reset for user ${userId}. An email would be sent.`);
        showToast('ব্যবহারকারীর ইমেইলে পাসওয়ার্ড রিসেট লিঙ্ক পাঠানো হয়েছে。', 'success');
    },
    'হ্যাঁ, রিসেট লিঙ্ক পাঠান',
    'warning'
);
};

const handleAddTask = (text: string, role: UserRole.PRACTITIONER | UserRole.RECEPTIONIST) => {
const newTask: Task = {
    id: `T-${Date.now()}`,
    text,
    isCompleted: false,
    role,
    createdAt: new Date(),
};
dispatch({ type: 'SET_TASKS', payload: [...tasks, newTask].sort((a,b) => Number(a.isCompleted) - Number(b.isCompleted)) });
showToast('নতুন কাজ যোগ করা হয়েছে。', 'success');
};

const handleToggleTask = (taskId: string) => {
    let isNowCompleted = false;
    const updatedTasks = tasks.map(task => {
        if (task.id === taskId) {
            isNowCompleted = !task.isCompleted;
            return { ...task, isCompleted: !task.isCompleted };
        }
        return task;
    }).sort((a,b) => Number(a.isCompleted) - Number(b.isCompleted));

    dispatch({ type: 'SET_TASKS', payload: updatedTasks });

    const message = isNowCompleted ? 'কাজটি সম্পন্ন হিসেবে চিহ্নিত করা হয়েছে।' : 'কাজটি অসম্পন্ন হিসেবে চিহ্নিত করা হয়েছে。';
    showToast(message, 'success');
};

const handleReorderTasks = (reorderedTasks: Task[]) => {
    dispatch({ type: 'SET_TASKS', payload: reorderedTasks });
    showToast('কাজের তালিকা আপডেট করা হয়েছে。', 'success');
};

const handlePatientNoShow = (appointmentId: string, callCount: 1 | 2) => {
    if (callCount === 1) {
        // This is the first miss, so call again
        showToast('রোগী উপস্থিত হননি。 দ্বিতীয়বার কল করা হচ্ছে。', 'warning');
        handleCallNextPatient(appointmentId); // Call the same patient again
    } else {
        // This is the second miss
        showToast('রোগী দ্বিতীয়বারও উপস্থিত হননি。 সিরিয়াল দিনের শেষে যুক্ত করা হয়েছে。', 'error');
        dispatch({
            type: 'SET_APPOINTMENTS',
            payload: appointments.map(app => app.id === appointmentId ? { ...app, missedTurn: true, callCount: 0 } : app)
        });
    }
    setCallingState(null);
    setCurrentlyCalledPatientId(null);
};

const handleCallNextPatient = (specificAppointmentId?: string) => {
    if (callingState) {
        showToast(`ইতিমধ্যে ${appointments.find(a => a.id === callingState.appointmentId)?.patientName}-কে কল করা হচ্ছে。`, 'warning');
        return;
    }

    const todayStr = new Date().toDateString();
    const queue = appointments
        .filter(a => new Date(a.date).toDateString() === todayStr && a.status === 'Checked-in' && !a.missedTurn)
        .sort((a, b) => (a.serialNumber ?? Infinity) - (b.serialNumber ?? Infinity));

    const nextPatientAppointment = specificAppointmentId ? appointments.find(a => a.id === specificAppointmentId) : queue[0];

    if (nextPatientAppointment) {
        const patient = patients.find(p => p.id === nextPatientAppointment.patientId);
        if (!patient) {
            showToast("ডেটা অসঙ্গতি: অ্যাপয়েন্টমেন্টের জন্য রোগী খুঁজে পাওয়া যায়নি。", "error");
            return;
        }
        
        const newCallCount = (nextPatientAppointment.callCount === 1 ? 2 : 1) as 1 | 2;
        showToast(`রোগী '${patient.name}' (সিরিয়াল নং ${nextPatientAppointment.serialNumber})-কে ডাকা হয়েছে (${newCallCount}/2)。`, 'success');
        
        dispatch({
            type: 'SET_APPOINTMENTS',
            payload: appointments.map(a => a.id === nextPatientAppointment.id ? {...a, callCount: newCallCount} : a)
        });

        // In a real app, you would also trigger backend events for push notifications and public displays.
        console.log(`[Simulation] Calling patient ${patient.name}. Push notification sent. Voice announcement triggered.`);
        setCurrentlyCalledPatientId(nextPatientAppointment.patientId);

        // Set a 3-minute timer for no-show. 180000 ms = 3 minutes
        const timerId = setTimeout(() => handlePatientNoShow(nextPatientAppointment.id, newCallCount), 180000);
        setCallingState({ appointmentId: nextPatientAppointment.id, timerId, callCount: newCallCount });

    } else {
        showToast('কল করার জন্য কোনো রোগী অপেক্ষমাণ নেই。', 'error');
    }
};

const handleEndOfDayProcessing = () => {
    openConfirmationModal(
        'দিনের কার্যপ্রক্রিয়া শেষ করুন',
        <>আপনি কি নিশ্চিত যে আপনি দিনের কার্যপ্রক্রিয়া শেষ করতে চান? সকল অনুপস্থিত ('No-show') রোগীর অ্যাপয়েন্টমেন্ট স্বয়ংক্রিয়ভাবে <b>বাতিল</b> করা হবে এবং তাদের অনুপস্থিতির সংখ্যা বাড়ানো হবে। এই পদক্ষেপটি ফেরানো যাবে না。</>,
        () => {
            let updatedPatients = [...patients];
            const updatedAppointments: Appointment[] = appointments.map(app => {
                if (app.missedTurn && new Date(app.date).toDateString() === new Date().toDateString()) {
                    updatedPatients = updatedPatients.map(p => {
                        if (p.id === app.patientId) {
                            return { ...p, missedAppointmentCount: (p.missedAppointmentCount || 0) + 1 };
                        }
                        return p;
                    });
                    return { ...app, status: 'Cancelled', cancellationReason: 'No-show' as const };
                }
                return app;
            });
            dispatch({ type: 'SET_APPOINTMENTS', payload: updatedAppointments });
            dispatch({ type: 'SET_PATIENTS', payload: updatedPatients });
            showToast('দিনের কার্যপ্রক্রিয়া সম্পন্ন হয়েছে。 অনুপস্থিত অ্যাপয়েন্টমেন্ট বাতিল করা হয়েছে。', 'success');
        },
        'হ্যাঁ, নিশ্চিত করুন',
        'danger'
    );
};

const handleGeneralAnnouncement = (type: 'prayer' | 'break') => {
    const message = type === 'prayer' ? 'নামাজের বিরতি চলছে。' : 'একটি সাধারণ বিরতি চলছে。';
    showToast(message, 'success');

    if (announcementSettings.enableVoice) {
        if (type === 'prayer' && announcementSettings.prayerBreakVoiceUrl) {
            setAudioToPlay(announcementSettings.prayerBreakVoiceUrl);
        } else if (type === 'break' && announcementSettings.generalBreakVoiceUrl) {
            setAudioToPlay(announcementSettings.generalBreakVoiceUrl);
        }
    }

    console.log(`[Simulation] Announcing: ${message}. Voice announcement triggered on public displays.`);
};

const handleAddArticle = (newArticle: Omit<EducationalArticle, 'id'>) => {
    const article: EducationalArticle = { ...newArticle, id: `A-${Date.now()}` };
    dispatch({ type: 'SET_ARTICLES', payload: [...articles, article] });
    showToast('Article added successfully。', 'success');
};

  const renderAuthenticatedRoutes = () => {
    if (!userRole) {
        // If authenticated but no role selected, show role selection
        return (
            <div className="min-h-screen bg-slate-100 dark:bg-slate-900 flex flex-col items-center justify-center p-4">
                <div className="absolute top-4 right-4 flex items-center space-x-2">
                    <button
                        onClick={toggleLanguage}
                        className="p-3 rounded-full text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-slate-900/50 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors font-semibold"
                        aria-label="Toggle language"
                    >
                        {language === 'bn' ? 'EN' : 'বাংলা'}
                    </button>
                    <button
                        onClick={toggleTextSize}
                        className="p-3 rounded-full text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-slate-900/50 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                        title={textSize === 'normal' ? t.fontLarge : t.fontNormal}
                        aria-label="Toggle text size"
                    >
                        <IconFontSize className="w-6 h-6" />
                    </button>
                    <button
                        onClick={toggleTheme}
                        className="p-3 rounded-full text-slate-500 dark:text-slate-400 bg-white/50 dark:bg-slate-900/50 hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors"
                        aria-label="Toggle theme"
                        title={theme === 'light' ? t.darkTheme : t.lightTheme}
                    >
                        {theme === 'light' ? <IconMoon className="w-6 h-6" /> : <IconSun className="w-6 h-6" />}
                    </button>
                </div>
                <div className="w-full max-w-5xl mx-auto">
                    <div className="text-center mb-12">
                        {brandingSettings.loginLogoUrl && <img src={brandingSettings.loginLogoUrl} alt="Center Logo" className="mx-auto h-24 w-auto mb-4 object-contain" />}
                        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white">{t.welcomeToShifaERP}</h1>
                        <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">{t.pleaseSelectRole}</p>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        <RoleCard role={UserRole.PATIENT} title={t.rolePatient} description={t.rolePatientDesc} icon={IconUser} colorClass="from-primary-500 to-sky-500" onClick={handleRoleSelect} enterText={t.enter} />
                        <RoleCard role={UserRole.RECEPTIONIST} title={t.roleReceptionist} description={t.roleReceptionistDesc} icon={IconBriefcase} colorClass="from-violet-500 to-purple-500" onClick={handleRoleSelect} enterText={t.enter} />
                        <RoleCard role={UserRole.PRACTITIONER} title={t.rolePractitioner} description={t.rolePractitionerDesc} icon={IconStethoscope} colorClass="from-emerald-500 to-green-500" onClick={handleRoleSelect} enterText={t.enter} />
                        <RoleCard role={UserRole.ACCOUNTANT} title={t.roleAccountant} description={t.roleAccountantDesc} icon={IconCalculator} colorClass="from-amber-500 to-orange-500" onClick={handleRoleSelect} enterText={t.enter} />
                        <RoleCard role={UserRole.ASSISTANT} title={t.roleAssistant} description={t.roleAssistantDesc} icon={IconClipboardList} colorClass="from-blue-500 to-indigo-500" onClick={handleRoleSelect} enterText={t.enter} />
                        <RoleCard role={UserRole.ADMIN} title={t.roleAdmin} description={t.roleAdminDesc} icon={IconShield} colorClass="from-rose-500 to-red-600" onClick={handleRoleSelect} enterText={t.enter} />
                    </div>
                </div>
                <SecurityTip />
            </div>
        );
    }

    const commonProps = { showToast, navigate }; // Pass navigate and showToast to all pages

    if (userRole === UserRole.PATIENT) {
        // Defensive check: if user is null, we can't find a patient by ID
        const currentPatient = user && patients ? patients.find(p => p.id === user?.id) : undefined;

        // If currentPatient is still undefined after the find, or if user is null,
        // we might want to render a loading state or redirect, but for now, proceed defensively.
        if (!user) {
            // This scenario should ideally be caught earlier, but as a safeguard:
            return <Navigate to="/login" replace />;
        }

        return (
            <>
                <div className="flex h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200">
                    <PatientSidebar 
                        patient={currentPatient} // currentPatient might be undefined if no match, components should handle this
                        navItems={getAllNavItems(userRole)}
                        navigate={handleNavigate} 
                        toggleTheme={toggleTheme} 
                        theme={theme} 
                        handleLogout={handleLogout} 
                        toggleTextSize={toggleTextSize} 
                        textSize={textSize} 
                        softwareLogoUrl={brandingSettings.softwareLogoUrl} 
                    />
                    <div className="flex-1 flex flex-col overflow-hidden md:ml-64">
                        <Topbar toggleTheme={toggleTheme} theme={theme} handleLogout={handleLogout} toggleTextSize={toggleTextSize} textSize={textSize} userRole={userRole} />
                        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-100 dark:bg-slate-900 p-4 sm:p-6 pb-28 md:pb-6 animate-fade-in-up">
                            <Routes>
                                <Route path="/patient-dashboard" element={<PatientDashboard appointments={appointments.filter(a => a.patientId === user?.id)} patient={currentPatient} currentlyCalledPatientId={currentlyCalledPatientId} />} />
                                <Route path="/educational-content" element={<EducationalContent articles={articles} />} />
                                <Route path="/appointment-booking" element={<AppointmentBooking onBookAppointment={handleBookAppointment} patientId={user?.id} patients={patients} termsAndConditions={agreementSettings.termsAndConditions} showToast={showToast} chiefComplaintsList={chiefComplaintsList} navigate={navigate} />} />
                                <Route path="*" element={<Navigate to="/patient-dashboard" replace />} />
                            </Routes>
                        </main>
                    </div>
                </div>
                <BottomNavBar
                    navItems={getAllNavItems(userRole).slice(0, 4)}
                    moreMenuItems={getAllNavItems(userRole).slice(4)}
                    navigate={handleNavigate}
                    userRole={userRole}
                    handleLogout={handleLogout}
                    toggleTheme={toggleTheme}
                    theme={theme}
                    toggleTextSize={toggleTextSize} 
                    textSize={textSize}
                    onSelectPractitioner={handleSelectPractitioner}
                />
            </>
        );
    }

    return (
        <div className="flex h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200">
            <Sidebar navigate={handleNavigate} userRole={userRole} softwareLogoUrl={brandingSettings.softwareLogoUrl} />
            <div className="flex-1 flex flex-col overflow-hidden md:ml-64">
                <Topbar toggleTheme={toggleTheme} theme={theme} handleLogout={handleLogout} toggleTextSize={toggleTextSize} textSize={textSize} userRole={userRole} />
                <main className="flex-1 overflow-x-hidden overflow-y-auto bg-slate-100 dark:bg-slate-900 p-4 sm:p-6 pb-28 md:pb-6 animate-fade-in-up"> {/* Removed key={currentView} */}
                    <Routes>
                        {/* Admin Dashboard - Accessible to ADMIN role */}
                        {userRole === UserRole.ADMIN && (
                            <Route path="/admin-dashboard" element={<AdminDashboard appointments={appointments} patients={patients} onSelectPatient={handleSelectPatient} onCheckInPatient={handlePatientCheckIn} onPrintToken={handleRequestPrintToken} onVerifyAppointment={(appointmentId) => handleAppointmentStatusChange(appointmentId, 'Verified')} onCallNextPatient={() => handleCallNextPatient()} onEndOfDay={handleEndOfDayProcessing} currentlyCalledPatientId={currentlyCalledPatientId} />} />
                        )}
                        {(userRole === UserRole.ADMIN || userRole === UserRole.RECEPTIONIST || userRole === UserRole.ASSISTANT) && (
                            <Route path="/reception-dashboard" element={<ReceptionDashboard appointments={appointments} patients={patients} onSelectPatient={handleSelectPatient} onCheckInPatient={handlePatientCheckIn} onPrintToken={handleRequestPrintToken} onVerifyAppointment={(appointmentId) => handleAppointmentStatusChange(appointmentId, 'Verified')} tasks={tasks.filter(t => t.role === UserRole.RECEPTIONIST)} onAddTask={(text) => handleAddTask(text, UserRole.RECEPTIONIST)} onToggleTask={handleToggleTask} onReorderTasks={handleReorderTasks} onCallNextPatient={() => handleCallNextPatient()} onEndOfDay={handleEndOfDayProcessing} showToast={showToast} />} />
                        )}
                        {userRole === UserRole.PRACTITIONER && (
                            <Route path="/practitioner-dashboard" element={<PractitionerDashboard appointments={appointments} practitioners={practitioners || []} onStartDiagnosis={handleStartDiagnosis} onSelectPractitioner={handleSelectPractitioner} onGeneratePrescription={handleGeneratePrescription} tasks={tasks.filter(t => t.role === UserRole.PRACTITIONER)} onAddTask={(text) => handleAddTask(text, UserRole.PRACTITIONER)} onToggleTask={handleToggleTask} onReorderTasks={handleReorderTasks} />} />
                        )}
                        
                        <Route path="/patient-registration" element={<PatientRegistration showToast={showToast} navigate={navigate} />} />
                        
                        {(userRole === UserRole.ADMIN || userRole === UserRole.RECEPTIONIST || userRole === UserRole.ASSISTANT) && (
                            <Route path="/admin/appointments" element={<AdminAppointments />} />
                        )}
                        <Route path="/appointments" element={<Appointments appointments={appointments} onSelectPatient={handleSelectPatient} onUpdateAppointmentStatus={handleAppointmentStatusChange} onUpdateAppointmentNotes={handleUpdateAppointmentNotes} onUpdateAttendeeStatus={handleUpdateAttendeeStatus} />} />
                        
                        {(userRole === UserRole.ADMIN || userRole === UserRole.RECEPTIONIST || userRole === UserRole.ASSISTANT) && (
                            <Route path="/checkin-verification" element={<CheckInVerification appointments={appointments} onSelectPatient={handleSelectPatient} onCheckIn={handlePatientCheckIn} onVerify={(appointmentId) => handleAppointmentStatusChange(appointmentId, 'Verified')} />} />
                        )}
                        <Route path="/patient-details/:id" element={<PatientDetails patients={patients} appointments={appointments} navigate={navigate} />} />
                        
                        {(userRole === UserRole.ADMIN || userRole === UserRole.RECEPTIONIST || userRole === UserRole.ASSISTANT) && (
                            <Route path="/admin/patients" element={<AdminPatients />} />
                        )}
                        <Route path="/patient-management" element={<AdminPatients />} />
                        
                        {(userRole === UserRole.ADMIN || userRole === UserRole.ACCOUNTANT) && (
                            <Route path="/finance" element={<Finance />} />
                        )}
                        
                        {userRole === UserRole.ADMIN && (
                            <Route path="/inventory" element={<Inventory />} />
                        )}
                        
                        {(userRole === UserRole.ADMIN || userRole === UserRole.ACCOUNTANT) && (
                            <Route path="/reports" element={<Reports appointments={appointments} patients={patients} inventoryItems={inventory} />} />
                        )}
                        
                        {userRole === UserRole.ADMIN && (
                            <Route path="/system-settings" element={<SystemSettings tokenSettings={tokenSettings} onUpdateTokenSettings={(settings) => dispatch({ type: 'SET_TOKEN_SETTINGS', payload: settings })} brandingSettings={brandingSettings} onUpdateBrandingSettings={(settings) => dispatch({ type: 'SET_BRANDING_SETTINGS', payload: settings })} practitionerInstructions={practitionerInstructions} onUpdateInstructions={(instructions) => dispatch({ type: 'SET_PRACTITIONER_INSTRUCTIONS', payload: instructions })} chiefComplaintsList={chiefComplaintsList} onUpdateChiefComplaints={(complaints) => dispatch({ type: 'SET_CHIEF_COMPLAINTS_LIST', payload: complaints })} diagnosesList={diagnosesList} onUpdateDiagnoses={(diagnoses) => dispatch({ type: 'SET_DIAGNOSES_LIST', payload: diagnoses })} agreementSettings={agreementSettings} onUpdateAgreementSettings={(settings) => dispatch({ type: 'SET_AGREEMENT_SETTINGS', payload: settings })} users={users} onAddUser={handleAddUser} onUpdateUser={handleUpdateUser} onDeleteUser={handleDeleteUser} onResetPassword={handleResetUserPassword} announcementSettings={announcementSettings} onUpdateAnnouncementSettings={(settings) => dispatch({ type: 'SET_ANNOUNCEMENT_SETTINGS', payload: settings })} onGeneralAnnouncement={handleGeneralAnnouncement} articles={articles} onAddArticle={handleAddArticle} showToast={showToast} rolePermissions={rolePermissions} onUpdateRolePermissions={(permissions) => dispatch({ type: 'SET_ROLE_PERMISSIONS', payload: permissions })} formStructures={formStructures} onUpdateFormStructures={(structures) => dispatch({ type: 'SET_FORM_STRUCTURES', payload: structures })} />} />
                            )}
                            
                            {userRole === UserRole.ADMIN && (
                                <Route path="/audit-log" element={<AuditLog />} />
                            )}
                            
                            {userRole === UserRole.PRACTITIONER && (
                                <>
                                    <Route path="/diagnosis-form" element={<DiagnosisForm appointment={appointments.find(a => a.id === selectedAppointmentId)} patient={patients.find(p => p.id === appointments.find(a => a.id === selectedAppointmentId)?.patientId)} instructionsList={practitionerInstructions} chiefComplaintsList={chiefComplaintsList} diagnosesList={diagnosesList} onSave={handleSaveDiagnosis} navigate={navigate} />} />
                                    <Route path="/prescription-generator" element={<PrescriptionGenerator appointment={appointments.find(a => a.id === selectedAppointmentId)} patient={patients.find(p => p.id === appointments.find(a => a.id === selectedAppointmentId)?.patientId)} practitioner={(practitioners || []).find(p => p.id === appointments.find(a => a.id === selectedAppointmentId)?.practitionerId) || (practitioners || [])[0]} onSave={handleSavePrescription} navigate={navigate} showToast={showToast} />} />
                                </>
                            )}
                            
                            {(userRole === UserRole.ADMIN || userRole === UserRole.RECEPTIONIST || userRole === UserRole.ASSISTANT) && (
                                <Route path="/patient-edit/:id" element={<PatientEdit patient={patients.find(p => p.id === selectedPatientId)} onUpdatePatient={handleUpdatePatient} navigate={navigate} />} />
                            )}
                            
                            {userRole === UserRole.PRACTITIONER && (
                                <Route path="/practitioner-profile/:id" element={<PractitionerProfile practitioner={(practitioners || []).find(p => p.id === selectedPractitionerId)} appointments={appointments.filter(a => a.practitionerId === selectedPractitionerId)} navigate={navigate} />} />
                            )}
                            
                            <Route path="*" element={userRole === UserRole.ADMIN ? <Navigate to="/admin-dashboard" replace /> : <Navigate to="/login" replace />} />
                        </Routes>
                    </main>
                </div>
                <BottomNavBar
                    navItems={getAllNavItems(userRole)}
                    moreMenuItems={[]}
                    navigate={handleNavigate}
                    userRole={userRole}
                    // Removed currentView prop
                    handleLogout={handleLogout}
                    toggleTheme={toggleTheme}
                    theme={theme}
                    toggleTextSize={toggleTextSize}
                    textSize={textSize}
                    onSelectPractitioner={handleSelectPractitioner}
                />
            
        </div>
    );
  };

  const appointmentToPrint = appointmentToPrintId ? appointments.find(a => a.id === appointmentToPrintId) : null;
  const patientForToken = appointmentToPrint ? patients.find(p => p.id === appointmentToPrint?.patientId) : null; // Corrected patientForToken logic

  // Define renderAppContent as a nested function within the App component's render
  return (
    <>
      <ErrorModal
        isOpen={isErrorModalOpen}
        onClose={() => setIsErrorModalOpen(false)}
        error={error}
      />
      {state.toast && <Toast message={state.toast.message} type={state.toast.type} onClose={() => dispatch({ type: 'CLEAR_TOAST' })} />}
       <ConfirmationModal
          isOpen={isConfirmationModalOpen}
          onClose={() => setIsConfirmationModalOpen(false)}
          onConfirm={() => {
              if (modalContent?.onConfirm) {
                  modalContent.onConfirm();
              }
              if(!cancellationReasonRef.current.trim() && modalContent?.title.includes('বাতিল')) {
              } else {
                 setIsConfirmationModalOpen(false);
              }
          }}
          title={modalContent?.title || ''}
          message={modalContent?.message || ''}
          confirmText={modalContent?.confirmText || 'Confirm'}
          cancelText={t.goBack}
          variant={modalContent?.variant}
      />
      {audioToPlay && (
          <audio
            src={audioToPlay}
            autoPlay
            onEnded={() => setAudioToPlay(null)}
            onError={(e) => {
                console.error("Error playing audio:", e);
                setAudioToPlay(null);
            }}
          />
      )}
      {appointmentToPrint && patientForToken ? (
        <PrintToken appointment={appointmentToPrint} patient={patientForToken} settings={tokenSettings} onClose={() => setAppointmentToPrintId(null)} showToast={showToast} />
      ) : (
        <Routes>
          <Route path="/login" element={<Login showToast={showToast} />} />
          <Route path="/register" element={<Registration showToast={showToast} navigate={navigate} />} />
          <Route
            path="/*"
            element={
              user?.isAuthenticated ? (
                renderAuthenticatedRoutes() // If authenticated, render the authenticated routes logic
              ) : (
                <Navigate to="/login" replace /> // If not authenticated, redirect to login
              )
            }
          />
        </Routes>
      )}
    </>
  );
};

export default App;
