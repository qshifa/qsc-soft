import React, { createContext, useReducer, useEffect, ReactNode, useCallback } from 'react';
import {
    Patient, Appointment, InventoryItem, AuditLogEntry, User, Task, EducationalArticle,
    Practitioner, UserRole, TokenSettings, BrandingSettings, AnnouncementSettings, FormField,
    Invoice, PaymentRecord
} from '../types.ts';
import { api, setAuthToken as setApiAuthToken } from '../lib/api';
import { translations, TranslationKeys } from '../lib/translations';
import Toast from '../components/Toast';
import { ToastType } from '../components/Toast';
import { useAuth } from './AuthContext';

// Define the shape of the application state
interface AppState {
    patients: Patient[];
    appointments: Appointment[];
    inventory: InventoryItem[];
    invoices: Invoice[];
    paymentRecords: PaymentRecord[];
    auditLogs: AuditLogEntry[];
    users: User[];
    tasks: Task[];
    articles: EducationalArticle[];
    practitioners: Practitioner[];
    language: 'bn' | 'en';
    rolePermissions: any;
    formStructures: { local: FormField[], abroad: FormField[] };
    tokenSettings: TokenSettings;
    brandingSettings: BrandingSettings;
    agreementSettings: { termsAndConditions: string };
    announcementSettings: AnnouncementSettings;
    practitionerInstructions: string[];
    chiefComplaintsList: string[];
    diagnosesList: string[];
    loading: boolean;
    toast: { message: string; type: ToastType } | null;
    currentUser: User | null; // Added currentUser to AppState
    isAuthenticated: boolean; // Added isAuthenticated to AppState
}

// Define action types
type AppAction =
    | { type: 'SET_LOADING'; payload: boolean }
    | { type: 'SET_PATIENTS'; payload: Patient[] }
    | { type: 'SET_APPOINTMENTS'; payload: Appointment[] }
    | { type: 'SET_INVENTORY'; payload: InventoryItem[] }
    | { type: 'ADD_INVENTORY_ITEM'; payload: InventoryItem }
    | { type: 'UPDATE_INVENTORY_ITEM'; payload: InventoryItem }
    | { type: 'DELETE_INVENTORY_ITEM'; payload: string }
    | { type: 'SET_INVOICES'; payload: Invoice[] }
    | { type: 'ADD_INVOICE'; payload: Invoice }
    | { type: 'UPDATE_INVOICE'; payload: Invoice }
    | { type: 'DELETE_INVOICE'; payload: string }
    | { type: 'ADD_PAYMENT_RECORD'; payload: PaymentRecord }
    | { type: 'UPDATE_PAYMENT_RECORD'; payload: PaymentRecord }
    | { type: 'DELETE_PAYMENT_RECORD'; payload: string }
    | { type: 'SET_AUDIT_LOGS'; payload: AuditLogEntry[] }
    | { type: 'SET_USERS'; payload: User[] }
    | { type: 'SET_TASKS'; payload: Task[] }
    | { type: 'SET_ARTICLES'; payload: EducationalArticle[] }
    | { type: 'SET_PRACTITIONERS'; payload: Practitioner[] }
    | { type: 'SET_LANGUAGE'; payload: 'bn' | 'en' }
    | { type: 'SET_ROLE_PERMISSIONS'; payload: any }
    | { type: 'SET_FORM_STRUCTURES'; payload: { local: FormField[]; abroad: FormField[] } }
    | { type: 'SET_TOKEN_SETTINGS'; payload: TokenSettings }
    | { type: 'SET_BRANDING_SETTINGS'; payload: BrandingSettings }
    | { type: 'SET_AGREEMENT_SETTINGS'; payload: { termsAndConditions: string } }
    | { type: 'SET_ANNOUNCEMENT_SETTINGS'; payload: AnnouncementSettings }
    | { type: 'SET_PRACTITIONER_INSTRUCTIONS'; payload: string[] }
    | { type: 'SET_CHIEF_COMPLAINTS_LIST'; payload: string[] }
    | { type: 'SET_DIAGNOSES_LIST'; payload: string[] }
    | { type: 'SHOW_TOAST'; payload: { message: string; type: ToastType } }
    | { type: 'CLEAR_TOAST' }
    | { type: 'SET_CURRENT_USER'; payload: User | null } // Added
    | { type: 'SET_IS_AUTHENTICATED'; payload: boolean } // Added
    | { type: 'SET_APPOINTMENTS_DATA'; payload: Appointment[] } // Added
    | { type: 'SET_PATIENTS_DATA'; payload: Patient[] }; // Added

// Define the shape of the context value
export interface AppContextType {
    state: AppState;
    dispatch: React.Dispatch<AppAction>;
    t: TranslationKeys;
    showToast: (message: string, type: ToastType) => void;
    onSelectPatient: (patientId: string) => void;
    onSpecialCheckIn: (patientId: string) => void;
    getAvailableSlots: (date: string, practitionerId?: string) => Promise<{ date: string; availableSlots: string[] }>;
    createAppointment: (appointmentData: Omit<Appointment, 'id' | 'patientName' | 'qrCodeData'>) => Promise<Appointment>;
    setCurrentUser: React.Dispatch<React.SetStateAction<User | null>>; // Updated type
    setAppointments: React.Dispatch<React.SetStateAction<Appointment[]>>; // Updated type
    setPatients: React.Dispatch<React.SetStateAction<Patient[]>>; // Updated type
    setLanguage: React.Dispatch<React.SetStateAction<'bn' | 'en'>>; // Added
}

export const AppContext = createContext<AppContextType | undefined>(undefined);

// Initial State values
const initialRolePermissions = {
    [UserRole.RECEPTIONIST]: {
        createAppointment: true, cancelAppointment: true, editAppointment: true, verifyPatient: true, editPatientProfile: true, viewPatientHistory: true, specialCheckIn: true, accessFinanceModule: false, acceptPayment: false, accessReports: false, manageUsers: false, accessSystemSettings: false, usePatientCalling: false,
    },
    [UserRole.ASSISTANT]: {
        createAppointment: false, cancelAppointment: false, editAppointment: false, verifyPatient: true, editPatientProfile: false, viewPatientHistory: true, specialCheckIn: false, accessFinanceModule: false, acceptPayment: false, accessReports: false, manageUsers: false, accessSystemSettings: false, usePatientCalling: true,
    },
    [UserRole.PRACTITIONER]: {
        createAppointment: false, cancelAppointment: false, editAppointment: false, verifyPatient: false, editPatientProfile: false, viewPatientHistory: true, specialCheckIn: false, accessFinanceModule: false, acceptPayment: false, accessReports: false, manageUsers: false, accessSystemSettings: false, usePatientCalling: false,
    },
    [UserRole.ACCOUNTANT]: {
        createAppointment: false, cancelAppointment: false, editAppointment: false, verifyPatient: false, editPatientProfile: false, viewPatientHistory: false, specialCheckIn: false, accessFinanceModule: true, acceptPayment: true, accessReports: true, manageUsers: false, accessSystemSettings: false, usePatientCalling: false,
    },
    [UserRole.ADMIN]: {
        createAppointment: true, cancelAppointment: true, editAppointment: true, verifyPatient: true, editPatientProfile: true, viewPatientHistory: true, specialCheckIn: true, accessFinanceModule: true, acceptPayment: true, accessReports: true, manageUsers: true, accessSystemSettings: true, usePatientCalling: true,
    }
};
const initialLocalFields: FormField[] = [
    { id: 'h-main', type: 'heading', label: 'মৌলিক তথ্য' },
    { id: 'f-name', type: 'text', label: 'রোগীর নাম', placeholder: 'সম্পূর্ণ নাম লিখুন', required: true },
    { id: 'f-age', type: 'number', label: 'বয়স', placeholder: 'e.g., 35', required: true },
    { id: 'f-gender', type: 'select', label: 'লিঙ্গ', required: true, options: [{id: 'g1', label: 'Male'}, {id: 'g2', label: 'Female'}, {id: 'g3', label: 'Other'}] },
    { id: 'h-contact', type: 'heading', label: 'যোগাযোগের তথ্য' },
    { id: 'f-mobile', type: 'phone', label: 'মোবাইল নম্বর', placeholder: '01xxxxxxxxx', required: true },
    { id: 'f-emergency', type: 'phone', label: 'জরুরি যোগাযোগের নম্বর', placeholder: '01xxxxxxxxx', required: false },
    { id: 'f-address', type: 'textarea', label: 'ঠিকানা', placeholder: 'বাড়ির ঠিকানা লিখুন', required: true },
    { id: 'h-history', type: 'heading', label: 'পূর্ববর্তী চিকিৎসার ইতিহাস' },
    { id: 'f-ruqyah', type: 'radio', label: 'পূর্বে রুকইয়াহ করেছেন?', required: true, options: [{id: 'r1', label: 'হ্যাঁ'}, {id: 'r2', label: 'না'}]},
    { id: 'f-experience', type: 'textarea', label: 'পূর্ব অভিজ্ঞতা', placeholder: 'অভিজ্ঞতা সম্পর্কে লিখুন (যদি থাকে)', required: false },
];
const initialAbroadFields: FormField[] = [
    { id: 'h-main-a', type: 'heading', label: 'মৌলিক তথ্য' },
    { id: 'f-name-a', type: 'text', label: 'রোগীর নাম', placeholder: 'সম্পূর্ণ নাম লিখুন', required: true },
    { id: 'f-age-a', type: 'number', label: 'বয়স', placeholder: 'e.g., 35', required: true },
    { id: 'f-gender-a', type: 'select', label: 'লিঙ্গ', required: true, options: [{id: 'ga1', label: 'Male'}, {id: 'ga2', label: 'Female'}, {id: 'ga3', label: 'Other'}] },
    { id: 'f-passport-a', type: 'text', label: 'পাসপোর্ট নম্বর', required: true },
    { id: 'f-email-a', type: 'email', label: 'ইমেইল', placeholder: 'example@email.com', required: true },
    { id: 'h-rep-a', type: 'heading', label: 'প্রতিনিধির বিবরণ (বাংলাদেশ)' },
    { id: 'f-repname-a', type: 'text', label: 'প্রতিনিধির নাম', required: true },
    { id: 'f-reprel-a', type: 'text', label: 'রোগীর সাথে সম্পর্ক', required: true },
    { id: 'f-repmobile-a', type: 'phone', label: 'প্রতিনিধির মোবাইল', placeholder: '01xxxxxxxxx', required: true },
    { id: 'h-history-a', type: 'heading', label: 'পূর্ববর্তী চিকিৎসার ইতিহাস' },
    { id: 'f-ruqyah-a', type: 'radio', label: 'পূর্বে রুকইয়াহ করেছেন?', required: true, options: [{id: 'ra1', label: 'হ্যাঁ'}, {id: 'ra2', label: 'না'}]},
    { id: 'f-experience-a', type: 'textarea', label: 'পূর্ব অভিজ্ঞতা', placeholder: 'অভিজ্ঞতা সম্পর্কে লিখুন (যদি থাকে)', required: false },
];

const initialTokenSettings: TokenSettings = {
    headerColor: '#78350f', serialColor: '#d97706', fontFamily: 'sans-serif', baseFontSize: 16, serialFontSize: 96,
    serialFontWeight: 'bold', borderWidth: 1, borderStyle: 'solid', borderColor: '#000000', borderRadius: 8,
    textAlign: 'center', logoUrl: 'https://i.imgur.com/2s0aY2s.png', logoWidth: 64,
    layout: [
        { id: 'logo_1', type: 'logo', enabled: true },
        { id: 'header_1', type: 'header', enabled: true, text: 'কুরআনিক শিফা সেন্টার', fontSize: 20, fontWeight: 'bold' },
        { id: 'divider_1', type: 'divider', enabled: true, style: 'dashed' },
        { id: 'serialNumber_1', type: 'serialNumber', enabled: true },
    ], paperWidth: 80, marginTop: 5, marginBottom: 5, marginLeft: 5, marginRight: 5, printScale: 1,
};

const initialBrandingSettings: BrandingSettings = {
    softwareLogoUrl: 'https://i.imgur.com/22ZUe74.png',
    loginLogoUrl: 'https://i.imgur.com/22ZUe74.png',
    faviconUrl: '/vite.svg',
};

const initialAgreementSettings = {
    termsAndConditions: `১. অ্যাপয়েন্টমেন্টের সময়সূচী পরিবর্তন বা বাতিল করার অধিকার কর্তৃপক্ষ সংরক্ষণ করে।`
};

const initialAnnouncementSettings: AnnouncementSettings = {
    enablePush: true, enableVoice: true, enablePublicDisplay: true,
    callNextVoiceUrl: '', prayerBreakVoiceUrl: '', generalBreakVoiceUrl: '',
};

const initialChiefComplaintsList: string[] = [
    'মাথাব্যথা', 'অনিদ্রা', 'শারীরিক দুর্বলতা', 'বুক ধড়ফড় করা', 'দুঃস্বপ্ন দেখা', 'পারিবারিক অশান্তি',
];

const initialDiagnosesList: string[] = [
    'সাধারণ দুর্বলতা', 'বদ নজর (Evil Eye)', 'যাদু (Sihr)', 'জিন সংক্রান্ত সমস্যা', 'মানসিক চাপ',
];

// Initial state for the reducer (updated)
const initialAppState: AppState = {
    patients: [],
    appointments: [],
    inventory: [],
    invoices: [],
    paymentRecords: [],
    auditLogs: [],
    users: [],
    tasks: [],
    articles: [],
    practitioners: [],
    language: (localStorage.getItem('language') as 'bn' | 'en') || 'bn',
    rolePermissions: initialRolePermissions,
    formStructures: { local: initialLocalFields, abroad: initialAbroadFields },
    tokenSettings: initialTokenSettings,
    brandingSettings: initialBrandingSettings,
    agreementSettings: initialAgreementSettings,
    announcementSettings: initialAnnouncementSettings,
    practitionerInstructions: ['প্রতিদিন সকালে কালোজিরা তেল খাবেন।'],
    chiefComplaintsList: initialChiefComplaintsList,
    diagnosesList: initialDiagnosesList,
    loading: true,
    toast: null,
    currentUser: null, // Initialized
    isAuthenticated: false, // Initialized
};

// Reducer function (unchanged, except SET_AUTH_STATE removed)
const appReducer = (state: AppState, action: AppAction): AppState => {
    switch (action.type) {
        case 'SET_LOADING':
            return { ...state, loading: action.payload };
        case 'SET_PATIENTS':
            return { ...state, patients: action.payload };
        case 'SET_APPOINTMENTS':
            return { ...state, appointments: action.payload };
        case 'SET_INVENTORY':
            return { ...state, inventory: action.payload };
        case 'ADD_INVENTORY_ITEM':
            return { ...state, inventory: [...state.inventory, action.payload] };
        case 'UPDATE_INVENTORY_ITEM':
            return {
                ...state,
                inventory: state.inventory.map(item =>
                    item.id === action.payload.id ? action.payload : item
                ),
            };
        case 'DELETE_INVENTORY_ITEM':
            return {
                ...state,
                inventory: state.inventory.filter(item => item.id !== action.payload),
            };
        case 'SET_INVOICES':
            return { ...state, invoices: action.payload };
        case 'ADD_INVOICE':
            return { ...state, invoices: [...state.invoices, action.payload] };
        case 'UPDATE_INVOICE':
            return {
                ...state,
                invoices: state.invoices.map(invoice =>
                    invoice.id === action.payload.id ? action.payload : invoice
                ),
            };
        case 'DELETE_INVOICE':
            return {
                ...state,
                invoices: state.invoices.filter(invoice => invoice.id !== action.payload),
            };
        case 'ADD_PAYMENT_RECORD':
            return { ...state, paymentRecords: [...state.paymentRecords, action.payload] };
        case 'UPDATE_PAYMENT_RECORD':
            return {
                ...state,
                paymentRecords: state.paymentRecords.map(payment =>
                    payment.id === action.payload.id ? action.payload : payment
                ),
            };
        case 'DELETE_PAYMENT_RECORD':
            return {
                ...state,
                paymentRecords: state.paymentRecords.filter(payment => payment.id !== action.payload),
            };
        case 'SET_AUDIT_LOGS':
            return { ...state, auditLogs: action.payload };
        case 'SET_USERS':
            return { ...state, users: action.payload };
        case 'SET_TASKS':
            return { ...state, tasks: action.payload };
        case 'SET_ARTICLES':
            return { ...state, articles: action.payload };
        case 'SET_PRACTITIONERS':
            return { ...state, practitioners: action.payload };
        case 'SET_LANGUAGE':
            localStorage.setItem('language', action.payload);
            return { ...state, language: action.payload };
        case 'SET_ROLE_PERMISSIONS':
            return { ...state, rolePermissions: action.payload };
        case 'SET_FORM_STRUCTURES':
            return { ...state, formStructures: action.payload };
        case 'SET_TOKEN_SETTINGS':
            return { ...state, tokenSettings: action.payload };
        case 'SET_BRANDING_SETTINGS':
            return { ...state, brandingSettings: action.payload };
        case 'SET_AGREEMENT_SETTINGS':
            return { ...state, agreementSettings: action.payload };
        case 'SET_ANNOUNCEMENT_SETTINGS':
            return { ...state, announcementSettings: action.payload };
        case 'SET_PRACTITIONER_INSTRUCTIONS':
            return { ...state, practitionerInstructions: action.payload };
        case 'SET_CHIEF_COMPLAINTS_LIST':
            return { ...state, chiefComplaintsList: action.payload };
        case 'SET_DIAGNOSES_LIST':
            return { ...state, diagnosesList: action.payload };
        case 'SHOW_TOAST':
            return { ...state, toast: action.payload };
        case 'CLEAR_TOAST':
            return { ...state, toast: null };
        case 'SET_CURRENT_USER':
            return { ...state, currentUser: action.payload };
        case 'SET_IS_AUTHENTICATED':
            return { ...state, isAuthenticated: action.payload };
        case 'SET_APPOINTMENTS_DATA':
            return { ...state, appointments: action.payload };
        case 'SET_PATIENTS_DATA':
            return { ...state, patients: action.payload };
        default:
            return state;
    }
};

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [state, dispatch] = useReducer(appReducer, initialAppState);
    const t = translations[state.language];
    const { isAuthenticated, token, logout, user: authUser } = useAuth();

    const showToast = useCallback((message: string, type: ToastType) => {
        dispatch({ type: 'SHOW_TOAST', payload: { message, type } });
        setTimeout(() => {
            dispatch({ type: 'CLEAR_TOAST' });
        }, 3000);
    }, [dispatch]);

    const onSelectPatient = useCallback((patientId: string) => {
        console.log(`Patient ${patientId} selected. Navigation to details page would occur in App.tsx.`);
    }, []);

    const onSpecialCheckIn = useCallback((patientId: string) => {
        showToast(`Special check-in for patient ${patientId} initiated.`, 'success');
    }, [showToast]);

    useEffect(() => {
        const loadData = async () => {
            if (!isAuthenticated) {
                dispatch({ type: 'SET_LOADING', payload: false });
                return;
            }
            try {
                dispatch({ type: 'SET_LOADING', payload: true });
                setApiAuthToken(token);
                const data = await api.fetchAllData();
                console.log("Data fetched from backend:", data);
                dispatch({ type: 'SET_PATIENTS', payload: data.patients });
                dispatch({ type: 'SET_APPOINTMENTS', payload: data.appointments });
                dispatch({ type: 'SET_INVENTORY', payload: data.inventory });
                dispatch({ type: 'SET_AUDIT_LOGS', payload: data.auditLogs });
                dispatch({ type: 'SET_USERS', payload: data.users });
                dispatch({ type: 'SET_TASKS', payload: data.tasks });
                dispatch({ type: 'SET_ARTICLES', payload: data.articles });
                dispatch({ type: 'SET_PRACTITIONERS', payload: data.practitioners });

                // Conditionally fetch invoices based on user role
                if (authUser?.role === UserRole.ADMIN || authUser?.role === UserRole.ACCOUNTANT) {
                    const invoices = await api.fetchInvoices();
                    dispatch({ type: 'SET_INVOICES', payload: invoices });
                } else {
                    dispatch({ type: 'SET_INVOICES', payload: [] }); // Clear invoices if not authorized
                }
            } catch (error: any) {
                console.error("Failed to fetch initial data", error);
                // If the error is a 403 or 401 for specific data, don't log out the user
                // but handle it gracefully. For general data fetching errors, logout.
                if (error.response && (error.response.status === 403 || error.response.status === 401)) {
                    showToast(`Access denied to some data: ${error.response.data.message}`, 'warning');
                } else {
                    logout();
                    showToast('Failed to load initial data. Please log in again.', 'error');
                }
            } finally {
                dispatch({ type: 'SET_LOADING', payload: false });
            }
        };
        loadData();
    }, [isAuthenticated, token, dispatch, logout, showToast, authUser]); // Add authUser to dependencies

    const setCurrentUser = useCallback((user: User | null) => {
        dispatch({ type: 'SET_CURRENT_USER', payload: user });
    }, [dispatch]);

    const setAppointments = useCallback((appointments: Appointment[]) => {
        dispatch({ type: 'SET_APPOINTMENTS_DATA', payload: appointments });
    }, [dispatch]);

    const setPatients = useCallback((patients: Patient[]) => {
        dispatch({ type: 'SET_PATIENTS_DATA', payload: patients });
    }, [dispatch]);

    const value: AppContextType = {
        state,
        dispatch,
        t,
        showToast,
        onSelectPatient,
        onSpecialCheckIn,
        getAvailableSlots: api.getAvailableSlots,
        createAppointment: api.createAppointment,
        setCurrentUser, // Provided implementation
        setAppointments, // Provided implementation
        setPatients, // Provided implementation
        setLanguage: useCallback((lang: 'bn' | 'en') => {
            dispatch({ type: 'SET_LANGUAGE', payload: lang });
        }, [dispatch]),
    };

    return (
        <AppContext.Provider value={value}>
            {children}
            {state.toast && <Toast message={state.toast.message} type={state.toast.type} />}
        </AppContext.Provider>
    );
};
